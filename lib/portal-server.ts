import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { DOC_STAGES, type ClientRecord, type DocStage, type PipelineEntry, type PortalDocument } from "@/lib/client-portal";
import { listClients } from "@/lib/client-registry";
import { readTradeEdits, sameRef, withTradeEdits } from "@/lib/control/trade-edits";
import { exists, getObject, listObjects, putObject, removeObjects, safeSegment, storeAvailable } from "@/lib/store";

/**
 * The client portal's server side, shared by its routes and the Staff Portal. Server only.
 *
 * - Clients are known by a key derived from their fingerprint (never the fingerprint itself,
 *   which would let anyone who saw it open the portal).
 * - Supporting documents open through signed links that name one client, one trade and one
 *   stage, and expire. A document is served from the private store; one that is listed in
 *   the registry with a `source` link is fetched from there the first time it is opened and
 *   kept in the store after that.
 * - Every sign-in is recorded (when, roughly where, on what device) for the Staff Portal, and
 *   the first one is marked, so the welcome is shown once.
 * - Meeting and expedite requests become notifications in the Staff Portal.
 */

/* ── keys and signed links ───────────────────────────────────────────────────── */

export const clientKey = (fingerprint: string) => createHash("sha256").update(`ventrion-client:${fingerprint}`).digest("hex").slice(0, 20);

const secret = () => process.env.PORTAL_SECRET || process.env.CONTROL_SECRET || "ventrion-portal-default-signing-key";

function equal(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

const DOC_LINK_DAYS = 14;

export function signDocToken(key: string, ref: string, stage: DocStage, now = Date.now()) {
  const payload = Buffer.from(JSON.stringify({ k: key, r: ref, s: stage, e: Math.floor(now / 1000) + DOC_LINK_DAYS * 86_400 })).toString("base64url");
  const signature = createHmac("sha256", secret()).update(`doc:${payload}`).digest("base64url");
  return `${payload}.${signature}`;
}

export function readDocToken(token: string, now = Date.now()): { key: string; ref: string; stage: DocStage } | null {
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = createHmac("sha256", secret()).update(`doc:${payload}`).digest("base64url");
  if (!equal(signature, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { k?: string; r?: string; s?: string; e?: number };
    if (typeof data.e !== "number" || data.e < Math.floor(now / 1000)) return null;
    if (!data.k || !data.r || !DOC_STAGES.includes(data.s as DocStage)) return null;
    return { key: data.k, ref: data.r, stage: data.s as DocStage };
  } catch {
    return null;
  }
}

/**
 * The client a key belongs to, as the REGISTRY has them: without the Staff Portal's own edits laid
 * over the trades. This is the base an edit is measured against, so it is what the Staff Portal's
 * own routes work from; anything shown to a client goes through `liveClients` below instead.
 */
export function clientByKey(key: string) {
  for (const { fingerprint, record } of listClients()) if (clientKey(fingerprint) === key) return { fingerprint, record };
  return null;
}

/** Every client with the Staff Portal's counterparty edits laid over their trades. */
export async function liveClients() {
  const edits = await readTradeEdits();
  return listClients().map(({ fingerprint, record }) => ({ fingerprint, record: withTradeEdits(record, edits[fingerprint]) }));
}

/** One client by fingerprint, with those edits. */
export async function liveClient(fingerprint: string) {
  const edits = await readTradeEdits();
  const found = listClients().find((c) => c.fingerprint === fingerprint);
  return found ? withTradeEdits(found.record, edits[fingerprint]) : null;
}

/** One client by key, with those edits. */
export async function liveClientByKey(key: string) {
  for (const { fingerprint, record } of await liveClients()) if (clientKey(fingerprint) === key) return { fingerprint, record };
  return null;
}

/** A trade's reference: its own, or one made from its position. */
export const refOf = (entry: PipelineEntry, index: number) => (entry.ref || `TRADE-${index + 1}`).replace(/^VNR-/, "VNTR-");

/* ── where a visit comes from ────────────────────────────────────────────────── */

export function visitOrigin(request: Request) {
  const h = request.headers;
  const city = h.get("x-vercel-ip-city");
  const ua = h.get("user-agent") ?? "";
  const os = /iPhone/.test(ua)
    ? "iPhone"
    : /iPad/.test(ua)
      ? "iPad"
      : /Android/.test(ua)
        ? "Android"
        : /Macintosh|Mac OS X/.test(ua)
          ? "Mac"
          : /Windows/.test(ua)
            ? "Windows"
            : /Linux/.test(ua)
              ? "Linux"
              : "";
  const browser = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox" : /CriOS|Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "";
  return {
    country: h.get("x-vercel-ip-country") ?? undefined,
    city: city ? decodeURIComponent(city) : undefined,
    device: [os, browser].filter(Boolean).join(" · ") || undefined,
  };
}

/* ── activity: sign-ins, the first visit, notifications ─────────────────────── */

const pack = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
function unpack<T>(value: string): T | null {
  try {
    return JSON.parse(Buffer.from(value, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

export type LoginRecord = { at: string; key: string; kind: "sign-in" | "return"; country?: string; city?: string; device?: string };

/** One sign-in, kept in its pathname so the history can be read with a single listing. */
export async function recordLogin(entry: Omit<LoginRecord, "at">) {
  const extra = pack({ k: entry.kind, c: entry.country, t: entry.city, d: entry.device });
  await putObject(`activity/logins/${Date.now()}.${entry.key}.${extra}`, "1", "text/plain");
}

export async function listLogins(limit = 300): Promise<LoginRecord[]> {
  if (!storeAvailable()) return [];
  const items = await listObjects("activity/logins/", limit);
  return items
    .map((item): LoginRecord | null => {
      const [ms, key, extra] = item.pathname.slice("activity/logins/".length).split(".");
      const data = unpack<{ k?: LoginRecord["kind"]; c?: string; t?: string; d?: string }>(extra ?? "");
      if (!ms || !key || !data) return null;
      return { at: new Date(Number(ms)).toISOString(), key, kind: data.k ?? "sign-in", country: data.c, city: data.t, device: data.d };
    })
    .filter((x): x is LoginRecord => x !== null);
}

export async function isFirstVisit(key: string) {
  return !(await exists(`activity/welcome/${key}`));
}

export async function markWelcomed(key: string) {
  await putObject(`activity/welcome/${key}`, new Date().toISOString(), "text/plain");
}

/** When each client's welcome was shown. */
export async function welcomedAt(): Promise<Record<string, string>> {
  if (!storeAvailable()) return {};
  const items = await listObjects("activity/welcome/");
  return Object.fromEntries(items.map((i) => [i.pathname.slice("activity/welcome/".length), i.uploadedAt.toISOString()]));
}

export async function resetWelcome(key: string) {
  await removeObjects([`activity/welcome/${safeSegment(key)}`]);
}

export type NoticeKind = "meeting" | "expedite";
export type Notice = { id: string; at: string; kind: NoticeKind; key: string; ref?: string; counterparty?: string; stage?: string; days?: number };

export async function saveNotice(notice: Omit<Notice, "id" | "at">) {
  const extra = pack({ r: notice.ref, c: notice.counterparty, s: notice.stage, d: notice.days });
  await putObject(`activity/notices/${Date.now()}.${notice.kind}.${notice.key}.${extra}`, "1", "text/plain");
}

export async function listNotices(limit = 150): Promise<Notice[]> {
  if (!storeAvailable()) return [];
  const items = await listObjects("activity/notices/", limit);
  return items
    .map((item): Notice | null => {
      const id = item.pathname.slice("activity/notices/".length);
      const [ms, kind, key, extra] = id.split(".");
      const data = unpack<{ r?: string; c?: string; s?: string; d?: number }>(extra ?? "");
      if (!ms || (kind !== "meeting" && kind !== "expedite") || !key || !data) return null;
      return { id, at: new Date(Number(ms)).toISOString(), kind, key, ref: data.r, counterparty: data.c, stage: data.s, days: data.d };
    })
    .filter((x): x is Notice => x !== null);
}

/* ── supporting documents ───────────────────────────────────────────────────── */

const docPrefix = (key: string, ref: string, stage: DocStage) => `portal-docs/${safeSegment(key)}/${safeSegment(ref)}/${stage}/`;
const MAX_DOC_BYTES = 25 * 1024 * 1024;

export type StoredDoc = { pathname: string; uploadedAt: string };

/** The latest stored document for each client, trade and stage: "key|ref|stage" → document. */
export async function storedDocuments(key?: string): Promise<Map<string, StoredDoc>> {
  const map = new Map<string, StoredDoc>();
  if (!storeAvailable()) return map;
  try {
    const items = await listObjects(key ? `portal-docs/${safeSegment(key)}/` : "portal-docs/");
    for (const item of items) {
      const [, k, ref, stage] = item.pathname.split("/");
      const id = `${k}|${ref}|${stage}`;
      if (!map.has(id)) map.set(id, { pathname: item.pathname, uploadedAt: item.uploadedAt.toISOString() });
    }
  } catch (error) {
    console.error("Could not list supporting documents", error);
  }
  return map;
}

/** Saves a document in a stage's slot, replacing what was there. */
export async function storeDocument(key: string, ref: string, stage: DocStage, file: File) {
  if (file.size > MAX_DOC_BYTES) throw new Error("too-large");
  const prefix = docPrefix(key, ref, stage);
  const old = await listObjects(prefix);
  const name = safeSegment(file.name || `${stage}.pdf`, 100);
  await putObject(`${prefix}${name}`, await file.arrayBuffer(), file.type || "application/octet-stream");
  await removeObjects(old.map((o) => o.pathname).filter((p) => p !== `${prefix}${name}`));
}

export async function removeDocument(key: string, ref: string, stage: DocStage) {
  const old = await listObjects(docPrefix(key, ref, stage));
  await removeObjects(old.map((o) => o.pathname));
}

/** A Google Drive sharing link, turned into a direct download. */
function directLink(url: string) {
  const id = url.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/)?.[1] ?? (/google\.com/.test(url) ? url.match(/[?&]id=([A-Za-z0-9_-]+)/)?.[1] : undefined);
  return id ? `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t` : url;
}

const isPdf = (bytes: Uint8Array) => bytes.length > 4 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;

function page(title: string, line: string, status: number) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} · Ventrion</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b231c;color:#f4f0e6;font:16px/1.6 Georgia,serif}main{max-width:30rem;padding:2rem;text-align:center}h1{font-weight:400;font-size:1.9rem;margin:0 0 .5rem}p{opacity:.75;margin:0}</style></head>
<body><main><h1>${title}</h1><p>${line}</p></main></body></html>`;
  return new Response(html, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}

/**
 * Opens one supporting document: from the store, or, the first time, from the link the
 * registry gives for it (kept in the store after that). Inline, so it opens in the browser.
 */
export async function serveDocument(key: string, ref: string, stage: DocStage, entry: PipelineEntry | undefined): Promise<Response> {
  const fileName = `${safeSegment(ref)}-${stage}`;
  const headers = (type: string, size?: number) => {
    const h = new Headers({
      "Content-Type": type,
      "Content-Disposition": `inline; filename="${fileName}${type === "application/pdf" ? ".pdf" : ""}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    });
    if (size) h.set("Content-Length", String(size));
    return h;
  };

  if (storeAvailable()) {
    try {
      const stored = await listObjects(docPrefix(key, ref, stage), 5);
      if (stored[0]) {
        const file = await getObject(stored[0].pathname);
        if (file) return new Response(file.body, { headers: headers(file.contentType, file.size) });
      }
    } catch (error) {
      console.error("Could not read a supporting document", error);
    }
  }

  const listed = entry?.documents?.find((d) => d.stage === stage);
  if (listed?.source) {
    try {
      const response = await fetch(directLink(listed.source), {
        redirect: "follow",
        headers: { "User-Agent": "Mozilla/5.0 (compatible; VentrionPortal/1.0)" },
        signal: AbortSignal.timeout(20_000),
      });
      const bytes = new Uint8Array(await response.arrayBuffer());
      if (response.ok && bytes.length <= MAX_DOC_BYTES && isPdf(bytes)) {
        if (storeAvailable()) {
          putObject(`${docPrefix(key, ref, stage)}${fileName}.pdf`, bytes, "application/pdf").catch((error) => console.error("Could not keep a document", error));
        }
        return new Response(bytes, { headers: headers("application/pdf", bytes.length) });
      }
      console.error(`A document link did not return a PDF (${response.status}, ${response.headers.get("content-type")}).`);
    } catch (error) {
      console.error("Could not fetch a document from its link", error);
    }
    return page("Document unavailable", "This document could not be opened just now. Please try again shortly, or contact Ventrion.", 502);
  }
  return page("Not yet available", "This document has not been added yet. It will appear here as soon as it is.", 404);
}

/* ── logos ──────────────────────────────────────────────────────────────────── */

const MAX_LOGO_BYTES = 400 * 1024;
const logoPath = (key: string, ref?: string) => (ref ? `logos/${safeSegment(key)}/${safeSegment(ref)}` : `logos/${safeSegment(key)}/client`);

export async function storeLogo(key: string, ref: string | undefined, file: File) {
  if (file.size > MAX_LOGO_BYTES) throw new Error("too-large");
  if (!/^image\/(png|jpeg|webp|svg\+xml|gif)$/.test(file.type)) throw new Error("not-an-image");
  await putObject(logoPath(key, ref), await file.arrayBuffer(), file.type);
}

export async function removeLogo(key: string, ref?: string) {
  await removeObjects([logoPath(key, ref)]);
}

/** Uploaded logos, as data URIs: "key" → client logo, "key|ref" → counterparty logo. */
async function storedLogos(key?: string): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  if (!storeAvailable()) return map;
  try {
    const items = await listObjects(key ? `logos/${safeSegment(key)}/` : "logos/");
    await Promise.all(
      items.map(async (item) => {
        const [, k, which] = item.pathname.split("/");
        const file = await getObject(item.pathname);
        if (!file) return;
        const bytes = Buffer.from(await new Response(file.body).arrayBuffer());
        map.set(which === "client" ? k : `${k}|${which}`, `data:${file.contentType};base64,${bytes.toString("base64")}`);
      }),
    );
  } catch (error) {
    console.error("Could not read logos", error);
  }
  return map;
}

/* ── shaping a record for the browser ───────────────────────────────────────── */

type Shape = { key: string; docs: Map<string, StoredDoc>; logos: Map<string, string>; link: (ref: string, stage: DocStage) => string };

function shape(record: ClientRecord, { key, docs, logos, link }: Shape): ClientRecord {
  return {
    ...record,
    logo: logos.get(key) ?? record.logo,
    pipeline: record.pipeline?.map((entry, index) => {
      const ref = refOf(entry, index);
      const documents: PortalDocument[] = DOC_STAGES.flatMap((stage) => {
        const listed = entry.documents?.find((d) => d.stage === stage);
        const stored = docs.get(`${safeSegment(key)}|${safeSegment(ref)}|${stage}`);
        if (!listed && !stored) return [];
        return [{ stage, title: listed?.title, date: listed?.date ?? stored?.uploadedAt.slice(0, 10), available: true, href: link(ref, stage) }];
      });
      return { ...entry, ref, logo: logos.get(`${key}|${safeSegment(ref)}`) ?? entry.logo, documents };
    }),
  };
}

/**
 * What a signed-in client receives: their record, with signed document links and no source links.
 * A trade a staff member has hidden is taken out here, after the references have been settled, so
 * it leaves no gap and no trace: the client's counts, stages and documents are all worked out from
 * what is left. The record must already carry the Staff Portal's edits (see `liveClient`).
 */
export async function clientView(record: ClientRecord, key: string): Promise<ClientRecord> {
  const [docs, logos] = await Promise.all([storedDocuments(key), storedLogos(key)]);
  const shaped = shape(record, { key, docs, logos, link: (ref, stage) => `/api/portal/doc/${signDocToken(key, ref, stage)}` });
  return shaped.pipeline ? { ...shaped, pipeline: shaped.pipeline.filter((entry) => !entry.hidden) } : shaped;
}

/** What the Staff Portal receives for each client: the same view, with links through the staff session. */
export async function staffViews(): Promise<{ key: string; record: ClientRecord; edited: string[] }[]> {
  const [docs, logos, edits] = await Promise.all([storedDocuments(), storedLogos(), readTradeEdits()]);
  return listClients().map(({ fingerprint, record }) => {
    const key = clientKey(fingerprint);
    const forClient = edits[fingerprint] ?? {};
    const shaped = shape(withTradeEdits(record, forClient), {
      key,
      docs,
      logos,
      link: (ref, stage) => `/api/control/portal-docs?key=${key}&ref=${encodeURIComponent(ref)}&stage=${stage}`,
    });
    // which trades carry an edit of their own, so the portal can offer to put one back as the registry has it
    const kept = Object.keys(forClient);
    const edited = (shaped.pipeline ?? []).filter((entry) => kept.some((r) => sameRef(r, entry.ref))).map((entry) => entry.ref!);
    return { key, record: shaped, edited };
  });
}
