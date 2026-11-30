import { z } from "zod";
import { CONTROL_COOKIE, CONTROL_SESSION_SECONDS, checkCredentials, createSessionToken } from "@/lib/control/auth";

/**
 * POST   /api/control/session  { operator, digest }  — signs in to Ventrion Control
 * DELETE /api/control/session                         — signs out
 *
 * `digest` is the SHA-256 (hex) of the passphrase, computed in the browser. Answers take
 * at least a second either way, and attempts are rate limited per address.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIN_RESPONSE_MS = 1000;
const RATE_LIMIT = { windowMs: 10 * 60 * 1000, max: 10 };
const bodySchema = z.object({
  operator: z.string().min(1).max(64),
  digest: z.string().regex(/^[a-f0-9]{64}$/i),
});

type Answer = { status: "granted" } | { status: "denied" } | { status: "limited"; retryAfter: number } | { status: "invalid" };

const hits = new Map<string, number[]>();

function retryAfterSeconds(key: string) {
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

const HEADERS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

async function respond(body: Answer, status: number, started: number, cookie?: string) {
  const wait = MIN_RESPONSE_MS - (Date.now() - started);
  if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
  const headers = new Headers(HEADERS);
  if (cookie) headers.append("Set-Cookie", cookie);
  return Response.json(body, { status, headers });
}

function sessionCookie(value: string, maxAge: number) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${CONTROL_COOKIE}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Strict${secure}`;
}

export async function POST(request: Request) {
  const started = Date.now();
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  const retryAfter = retryAfterSeconds(ip);
  if (retryAfter > 0) return respond({ status: "limited", retryAfter }, 429, started);

  let json: unknown = null;
  try {
    json = await request.json();
  } catch {
    return respond({ status: "invalid" }, 400, started);
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) return respond({ status: "invalid" }, 400, started);

  if (!checkCredentials(parsed.data.operator, parsed.data.digest)) return respond({ status: "denied" }, 401, started);
  return respond({ status: "granted" }, 200, started, sessionCookie(createSessionToken(), CONTROL_SESSION_SECONDS));
}

export function DELETE() {
  const headers = new Headers(HEADERS);
  headers.append("Set-Cookie", sessionCookie("", 0));
  return Response.json({ status: "signed-out" }, { headers });
}
