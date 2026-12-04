import { promises as fs } from "node:fs";
import path from "node:path";
import { del, get, head, list, put } from "@vercel/blob";

/**
 * Private storage for the portals: login history, notifications, the first-visit marker,
 * client logos and supporting documents. Server only.
 *
 * In production it is the private Vercel Blob store (BLOB_READ_WRITE_TOKEN). For testing
 * on a machine without it, LOCAL_STORE_DIR points it at a folder instead. Nothing here is
 * ever public: files are read back only through the portals' own signed or signed-in routes.
 */

export type StoredItem = { pathname: string; uploadedAt: Date; size: number };
export type StoredFile = { body: ReadableStream<Uint8Array>; contentType: string; size: number; uploadedAt: Date };

const localDir = () => process.env.LOCAL_STORE_DIR || "";
export const storeAvailable = () => Boolean(localDir() || process.env.BLOB_READ_WRITE_TOKEN);

/** Keeps pathnames to plain, safe characters. */
export function safeSegment(value: string, max = 80) {
  return value.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, max) || "x";
}

/* ── the local folder (testing only) ─────────────────────────────────────────── */

const META = ".__meta.json";
const localPath = (pathname: string) => path.join(localDir(), ...pathname.split("/"));

async function walk(dir: string, base: string, out: string[]) {
  let entries: import("node:fs").Dirent[] = [];
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    const rel = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) await walk(full, rel, out);
    else if (!entry.name.endsWith(META)) out.push(rel);
  }
}

/* ── the store ───────────────────────────────────────────────────────────────── */

export async function putObject(pathname: string, body: string | Uint8Array | ArrayBuffer | Blob, contentType: string) {
  if (localDir()) {
    const file = localPath(pathname);
    await fs.mkdir(path.dirname(file), { recursive: true });
    const bytes =
      typeof body === "string" ? Buffer.from(body) : body instanceof Blob ? Buffer.from(await body.arrayBuffer()) : Buffer.from(body as ArrayBuffer);
    await fs.writeFile(file, bytes);
    await fs.writeFile(file + META, JSON.stringify({ contentType, uploadedAt: new Date().toISOString() }));
    return;
  }
  await put(pathname, body instanceof Uint8Array ? Buffer.from(body) : body, {
    access: "private",
    contentType,
    addRandomSuffix: false,
    allowOverwrite: true,
  });
}

export async function getObject(pathname: string): Promise<StoredFile | null> {
  if (localDir()) {
    try {
      const file = localPath(pathname);
      const bytes = await fs.readFile(file);
      const meta = JSON.parse(await fs.readFile(file + META, "utf8").catch(() => "{}")) as { contentType?: string; uploadedAt?: string };
      return {
        body: new Response(bytes).body!,
        contentType: meta.contentType ?? "application/octet-stream",
        size: bytes.length,
        uploadedAt: new Date(meta.uploadedAt ?? Date.now()),
      };
    } catch {
      return null;
    }
  }
  try {
    const result = await get(pathname, { access: "private" });
    if (!result || result.statusCode !== 200) return null;
    return { body: result.stream, contentType: result.blob.contentType, size: result.blob.size, uploadedAt: result.blob.uploadedAt };
  } catch {
    return null;
  }
}

export async function getText(pathname: string): Promise<string | null> {
  const file = await getObject(pathname);
  return file ? new Response(file.body).text() : null;
}

export async function exists(pathname: string): Promise<boolean> {
  if (localDir()) {
    try {
      await fs.access(localPath(pathname));
      return true;
    } catch {
      return false;
    }
  }
  try {
    await head(pathname);
    return true;
  } catch {
    return false;
  }
}

/** Everything under a prefix, newest first. */
export async function listObjects(prefix: string, limit = 1000): Promise<StoredItem[]> {
  if (localDir()) {
    const names: string[] = [];
    await walk(localDir(), "", names);
    const items = await Promise.all(
      names
        .filter((n) => n.startsWith(prefix))
        .map(async (pathname) => {
          const stat = await fs.stat(localPath(pathname));
          return { pathname, uploadedAt: stat.mtime, size: stat.size };
        }),
    );
    return items.sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime()).slice(0, limit);
  }
  const items: StoredItem[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix, limit: Math.min(1000, limit - items.length), cursor });
    items.push(...page.blobs.map((b) => ({ pathname: b.pathname, uploadedAt: b.uploadedAt, size: b.size })));
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor && items.length < limit);
  return items.sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime());
}

export async function removeObjects(pathnames: string[]) {
  if (!pathnames.length) return;
  if (localDir()) {
    await Promise.all(pathnames.flatMap((p) => [fs.rm(localPath(p), { force: true }), fs.rm(localPath(p) + META, { force: true })]));
    return;
  }
  await del(pathnames);
}
