import { cookies } from "next/headers";
import { CONTROL_COOKIE, verifySessionToken } from "@/lib/control/auth";
import { clientByKey, removeLogo, storeLogo } from "@/lib/portal-server";
import { storeAvailable } from "@/lib/store";

/**
 * Logos in the client portal, from the Staff Portal. Signed-in staff only.
 *   POST   form: key, [ref], file   a client's logo (no ref) or a counterparty's (with ref)
 *   DELETE ?key&[ref]               back to the monogram
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function authorised() {
  return verifySessionToken((await cookies()).get(CONTROL_COOKIE)?.value);
}

export async function POST(request: Request) {
  if (!(await authorised())) return Response.json({ status: "denied" }, { status: 401 });
  if (!storeAvailable()) return Response.json({ status: "unavailable" }, { status: 503 });
  const form = await request.formData();
  const key = String(form.get("key") ?? "");
  const ref = String(form.get("ref") ?? "") || undefined;
  const file = form.get("file");
  if (!clientByKey(key) || !(file instanceof File) || !file.size) return Response.json({ status: "invalid" }, { status: 400 });
  try {
    await storeLogo(key, ref, file);
  } catch (error) {
    const reason = error instanceof Error ? error.message : "error";
    if (reason === "too-large" || reason === "not-an-image") return Response.json({ status: reason }, { status: 400 });
    console.error("Could not store a logo", error);
    return Response.json({ status: "error" }, { status: 500 });
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  return Response.json({ status: "ok", logo: `data:${file.type};base64,${bytes.toString("base64")}` });
}

export async function DELETE(request: Request) {
  if (!(await authorised())) return Response.json({ status: "denied" }, { status: 401 });
  const url = new URL(request.url);
  const key = url.searchParams.get("key") ?? "";
  if (!clientByKey(key)) return Response.json({ status: "invalid" }, { status: 400 });
  await removeLogo(key, url.searchParams.get("ref") || undefined);
  return Response.json({ status: "ok" });
}
