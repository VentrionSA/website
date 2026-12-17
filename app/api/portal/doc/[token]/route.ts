import { liveClientByKey, readDocToken, refOf, serveDocument } from "@/lib/portal-server";

/**
 * GET /api/portal/doc/<signed token>
 * Opens one supporting document in the browser. The token is issued to a verified client
 * with their dashboard and names one client, one trade and one stage; it expires.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const claim = readDocToken(decodeURIComponent(token));
  const client = claim ? await liveClientByKey(claim.key) : null;
  if (!claim || !client) {
    return new Response("This link has expired. Please open the document again from your dashboard.", {
      status: 403,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
    });
  }
  const entry = client.record.pipeline?.find((e, i) => refOf(e, i) === claim.ref);
  // hidden in the Staff Portal: the trade is not in this client's portal, so neither are its documents
  if (entry?.hidden) return new Response("This document is no longer available.", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  return serveDocument(claim.key, claim.ref, claim.stage, entry);
}
