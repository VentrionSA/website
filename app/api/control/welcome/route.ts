import { cookies } from "next/headers";
import { CONTROL_COOKIE, verifySessionToken } from "@/lib/control/auth";
import { clientByKey, resetWelcome } from "@/lib/portal-server";

/**
 * DELETE /api/control/welcome?key=<client key>
 * Shows a client their first-visit welcome again the next time they sign in (for instance
 * after Ventrion has opened their portal to check it). Signed-in staff only.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function DELETE(request: Request) {
  if (!verifySessionToken((await cookies()).get(CONTROL_COOKIE)?.value)) return Response.json({ status: "denied" }, { status: 401 });
  const key = new URL(request.url).searchParams.get("key") ?? "";
  if (!clientByKey(key)) return Response.json({ status: "invalid" }, { status: 400 });
  await resetWelcome(key);
  return Response.json({ status: "ok" });
}
