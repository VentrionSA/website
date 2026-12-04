import { cookies } from "next/headers";
import { DOC_STAGES, type DocStage } from "@/lib/client-portal";
import { CONTROL_COOKIE, verifySessionToken } from "@/lib/control/auth";
import { clientByKey, refOf, removeDocument, serveDocument, storeDocument } from "@/lib/portal-server";
import { storeAvailable } from "@/lib/store";

/**
 * Supporting documents in the client portal, from the Staff Portal. Signed-in staff only.
 *   GET    ?key&ref&stage          open one (as the client sees it)
 *   POST   form: key, ref, stage, file   put a document in a stage's slot (replaces it)
 *   DELETE ?key&ref&stage          take it out
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function authorised() {
  return verifySessionToken((await cookies()).get(CONTROL_COOKIE)?.value);
}

function slot(key: string | null, ref: string | null, stage: string | null) {
  if (!key || !ref || !DOC_STAGES.includes(stage as DocStage)) return null;
  const client = clientByKey(key);
  if (!client) return null;
  const entry = client.record.pipeline?.find((e, i) => refOf(e, i) === ref);
  return entry ? { key, ref, stage: stage as DocStage, entry } : null;
}

export async function GET(request: Request) {
  if (!(await authorised())) return new Response("Please sign in to the Staff Portal.", { status: 401 });
  const url = new URL(request.url);
  const found = slot(url.searchParams.get("key"), url.searchParams.get("ref"), url.searchParams.get("stage"));
  if (!found) return new Response("Not found.", { status: 404 });
  return serveDocument(found.key, found.ref, found.stage, found.entry);
}

export async function POST(request: Request) {
  if (!(await authorised())) return Response.json({ status: "denied" }, { status: 401 });
  if (!storeAvailable()) return Response.json({ status: "unavailable" }, { status: 503 });
  const form = await request.formData();
  const found = slot(String(form.get("key") ?? ""), String(form.get("ref") ?? ""), String(form.get("stage") ?? ""));
  const file = form.get("file");
  if (!found || !(file instanceof File) || !file.size) return Response.json({ status: "invalid" }, { status: 400 });
  try {
    await storeDocument(found.key, found.ref, found.stage, file);
  } catch (error) {
    if (error instanceof Error && error.message === "too-large") return Response.json({ status: "too-large" }, { status: 413 });
    console.error("Could not store a document", error);
    return Response.json({ status: "error" }, { status: 500 });
  }
  return Response.json({ status: "ok", date: new Date().toISOString().slice(0, 10) });
}

export async function DELETE(request: Request) {
  if (!(await authorised())) return Response.json({ status: "denied" }, { status: 401 });
  const url = new URL(request.url);
  const found = slot(url.searchParams.get("key"), url.searchParams.get("ref"), url.searchParams.get("stage"));
  if (!found) return Response.json({ status: "invalid" }, { status: 400 });
  await removeDocument(found.key, found.ref, found.stage);
  return Response.json({ status: "ok" });
}
