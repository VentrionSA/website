import { z } from "zod";
import { FINGERPRINT_PATTERN } from "@/lib/client-portal";
import { findClient } from "@/lib/client-registry";
import { pingsAvailable, savePing } from "@/lib/pings";

/**
 * POST /api/portal/expedite  { fingerprint, counterparty }
 * A verified client asks Ventrion to follow up a counterparty whose stage has not moved.
 * The request lands in the Staff Portal. Limited to a few a day per address.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({ fingerprint: z.string().regex(FINGERPRINT_PATTERN), counterparty: z.string().min(1).max(120) });
const hits = new Map<string, number[]>();
const LIMIT = { windowMs: 24 * 60 * 60 * 1000, max: 6 };

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < LIMIT.windowMs);
  if (recent.length >= LIMIT.max) return Response.json({ status: "limited" }, { status: 429 });
  hits.set(ip, [...recent, now]);

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ status: "invalid" }, { status: 400 });
  const record = findClient(parsed.data.fingerprint);
  const entry = record?.pipeline?.find((p) => p.counterparty === parsed.data.counterparty);
  if (!record || !entry) return Response.json({ status: "invalid" }, { status: 404 });
  if (!pingsAvailable()) return Response.json({ status: "unavailable" }, { status: 503 });

  const updated = entry.updated ? Date.parse(entry.updated) : NaN;
  await savePing({
    at: new Date().toISOString(),
    client: record.name ?? "Client",
    counterparty: entry.counterparty,
    stage: entry.stage,
    daysWaiting: Number.isFinite(updated) ? Math.floor((now - updated) / 86_400_000) : 0,
  });
  return Response.json({ status: "sent" }, { headers: { "Cache-Control": "no-store" } });
}
