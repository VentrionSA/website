import { z } from "zod";
import { FINGERPRINT_PATTERN } from "@/lib/client-portal";
import { clientKey, liveClient, refOf, saveNotice } from "@/lib/portal-server";
import { storeAvailable } from "@/lib/store";

/**
 * POST /api/portal/meeting  { fingerprint, ref }
 * A verified client asks for a meeting with one of their counterparties. The request
 * appears in the Staff Portal's notifications. Limited to a few a day per address.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({ fingerprint: z.string().regex(FINGERPRINT_PATTERN), ref: z.string().min(1).max(40) });
const hits = new Map<string, number[]>();
const LIMIT = { windowMs: 24 * 60 * 60 * 1000, max: 12 };

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < LIMIT.windowMs);
  if (recent.length >= LIMIT.max) return Response.json({ status: "limited" }, { status: 429 });
  hits.set(ip, [...recent, now]);

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ status: "invalid" }, { status: 400 });
  const record = await liveClient(parsed.data.fingerprint);
  const index = record?.pipeline?.findIndex((e, i) => refOf(e, i) === parsed.data.ref) ?? -1;
  const entry = index >= 0 ? record?.pipeline?.[index] : undefined;
  // a trade hidden in the Staff Portal is not in this client's portal at all, so it cannot be asked about
  if (!record || !entry || entry.hidden) return Response.json({ status: "invalid" }, { status: 404 });
  if (!storeAvailable()) return Response.json({ status: "unavailable" }, { status: 503 });

  try {
    await saveNotice({ kind: "meeting", key: clientKey(parsed.data.fingerprint), ref: parsed.data.ref, counterparty: entry.company ?? entry.counterparty, stage: entry.stage });
  } catch (error) {
    console.error("Could not save a meeting request", error);
    return Response.json({ status: "unavailable" }, { status: 503 });
  }
  return Response.json({ status: "sent" }, { headers: { "Cache-Control": "no-store" } });
}
