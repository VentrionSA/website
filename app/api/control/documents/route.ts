import { cookies } from "next/headers";
import { del, get, list, put } from "@vercel/blob";
import { CONTROL_COOKIE, verifySessionToken } from "@/lib/control/auth";

/**
 * Documents for a Staff Portal profile, kept privately in the Vercel Blob store.
 *   GET    ?profile=<id>          list a profile's documents
 *   GET    ?path=<pathname>       download one
 *   POST   form: profile, file    attach a document
 *   DELETE ?path=<pathname>       remove one
 * Signed-in operators only.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 25 * 1024 * 1024;
const safe = (s: string) => s.replace(/[^a-zA-Z0-9._-]+/g, "-").slice(0, 120);

async function authorised() {
  return verifySessionToken((await cookies()).get(CONTROL_COOKIE)?.value);
}

export async function GET(request: Request) {
  if (!(await authorised())) return Response.json({ status: "denied" }, { status: 401 });
  if (!process.env.BLOB_READ_WRITE_TOKEN) return Response.json({ status: "unavailable", documents: [] });
  const url = new URL(request.url);
  const path = url.searchParams.get("path");
  if (path) {
    if (!path.startsWith("docs/")) return Response.json({ status: "invalid" }, { status: 400 });
    const blob = await get(path, { access: "private" });
    if (!blob || blob.statusCode !== 200) return Response.json({ status: "missing" }, { status: 404 });
    const name = path.split("/").pop() ?? "document";
    return new Response(blob.stream, { headers: { "Content-Disposition": `attachment; filename="${name}"`, "Cache-Control": "no-store" } });
  }
  const profile = safe(url.searchParams.get("profile") ?? "");
  if (!profile) return Response.json({ status: "invalid" }, { status: 400 });
  const { blobs } = await list({ prefix: `docs/${profile}/` });
  return Response.json({
    status: "ok",
    documents: blobs.map((b) => ({ path: b.pathname, name: b.pathname.split("/").pop(), size: b.size, at: b.uploadedAt })),
  });
}

export async function POST(request: Request) {
  if (!(await authorised())) return Response.json({ status: "denied" }, { status: 401 });
  if (!process.env.BLOB_READ_WRITE_TOKEN) return Response.json({ status: "unavailable" }, { status: 503 });
  const form = await request.formData();
  const profile = safe(String(form.get("profile") ?? ""));
  const file = form.get("file");
  if (!profile || !(file instanceof File)) return Response.json({ status: "invalid" }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ status: "too-large" }, { status: 413 });
  await put(`docs/${profile}/${safe(file.name)}`, file, { access: "private", addRandomSuffix: true, contentType: file.type || undefined });
  return Response.json({ status: "ok" });
}

export async function DELETE(request: Request) {
  if (!(await authorised())) return Response.json({ status: "denied" }, { status: 401 });
  const path = new URL(request.url).searchParams.get("path") ?? "";
  if (!path.startsWith("docs/")) return Response.json({ status: "invalid" }, { status: 400 });
  await del(path);
  return Response.json({ status: "ok" });
}
