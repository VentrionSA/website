import { z } from "zod";
import { FINGERPRINT_PATTERN, type PortalResponse } from "@/lib/client-portal";
import { findClient } from "@/lib/client-registry";
import { clientKey, clientView, isFirstVisit, markWelcomed, recordLogin, visitOrigin } from "@/lib/portal-server";
import { storeAvailable } from "@/lib/store";

/**
 * POST /api/portal  { fingerprint }  — verifies a Client ID for the client portal.
 *
 * The browser sends only the SHA-256 fingerprint of the ID (see lib/client-portal.ts).
 * Records come from the server-side CLIENT_REGISTRY environment variable, merged with
 * any CLIENT_REGISTRY_<NAME> variables; with no registry configured every lookup is
 * answered "unverified". The route never invents a record.
 *
 * A verified sign-in is recorded for the Staff Portal's login history, the first one is
 * marked (the client is welcomed once), and the record is returned with signed links to
 * its supporting documents. `resume: true` is a tab that was already signed in, reloaded.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 1_000;
const MIN_RESPONSE_MS = 900; // uniform timing; also slows guessing
const RATE_LIMIT = { windowMs: 10 * 60 * 1000, max: 8 };

const bodySchema = z.object({ fingerprint: z.string().regex(FINGERPRINT_PATTERN), resume: z.boolean().optional() });

// Best-effort per-instance rate limiting (serverless instances are short-lived).
const hits = new Map<string, number[]>();

function retryAfterSeconds(key: string): number {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < RATE_LIMIT.windowMs);
  if (recent.length >= RATE_LIMIT.max) {
    hits.set(key, recent);
    return Math.ceil((RATE_LIMIT.windowMs - (now - recent[0])) / 1000);
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return 0;
}

async function respond(body: PortalResponse, status: number, started: number) {
  const wait = MIN_RESPONSE_MS - (Date.now() - started);
  if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}

export async function POST(request: Request) {
  const started = Date.now();

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  const retryAfter = retryAfterSeconds(ip);
  if (retryAfter > 0) return respond({ status: "limited", retryAfter }, 429, started);

  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) return respond({ status: "invalid" }, 413, started);

  let json: unknown = null;
  try {
    json = await request.json();
  } catch {
    return respond({ status: "invalid" }, 400, started);
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) return respond({ status: "invalid" }, 400, started);

  const record = findClient(parsed.data.fingerprint);
  if (!record) return respond({ status: "unverified" }, 200, started);

  const key = clientKey(parsed.data.fingerprint);
  let firstVisit = false;
  if (storeAvailable()) {
    try {
      const origin = visitOrigin(request);
      firstVisit = !parsed.data.resume && (await isFirstVisit(key));
      await Promise.all([
        firstVisit ? markWelcomed(key) : null,
        recordLogin({ key, kind: parsed.data.resume ? "return" : "sign-in", ...origin }),
      ]);
    } catch (error) {
      console.error("Could not record a sign-in", error);
    }
  }
  return respond({ status: "verified", record: await clientView(record, key), firstVisit }, 200, started);
}

export function GET() {
  return Response.json({ status: "invalid" } satisfies PortalResponse, { status: 405, headers: { Allow: "POST" } });
}
