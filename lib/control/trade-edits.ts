import { entrySchema } from "@/lib/client-registry";
import type { ClientRecord, PipelineEntry } from "@/lib/client-portal";
import { getText, putObject, storeAvailable } from "@/lib/store";

/**
 * Counterparty edits made in the Staff Portal. Server only.
 *
 * The client records themselves live in the CLIENT_REGISTRY environment variables and are never in
 * this repository, which is public. CLIENT_EDITS lays small corrections over them by hand. THIS file
 * is the same idea made self-service: a staff member edits a counterparty in the portal, and the
 * change is kept in the private Vercel Blob store (the one that already holds the supporting
 * documents and the logos) and laid over the record on every read, AFTER the CLIENT_EDITS variables,
 * so the portal always wins over a hand-written correction.
 *
 * The shape on disk is the same as CLIENT_EDITS' own "pipeline" object, one step further nested:
 *
 *   { "<fingerprint>": { "VNTR-301": { "status": "Signed", "reason": null, "hidden": true } } }
 *
 * A field set to null is removed, so an edit can take a line back out as well as put one in. Only the
 * fields in FIELDS below can be written, and a patched entry must still satisfy the registry's own
 * schema before it is saved, so a bad edit cannot break a record or smuggle anything into one.
 */

export const EDITS_PATH = "control/trade-edits.json";

/** One trade's edits: a field set to a value, or to null to take it out. */
export type TradePatch = Record<string, unknown>;
/** Every client's edits, by fingerprint and then by the trade's reference. */
export type TradeEdits = Record<string, Record<string, TradePatch>>;

/**
 * What a staff member may change. The rest of a record — the logo, the supporting documents, the
 * product specifications, the movement log — has its own tools in the portal, or is only set in the
 * registry itself, and is deliberately not writable from here.
 */
export const FIELDS = [
  "counterparty",
  "company",
  "country",
  "city",
  "address",
  "website",
  "registration",
  "about",
  "side",
  "products",
  "product",
  "quantity",
  "term",
  "stage",
  "status",
  "tone",
  "detail",
  "reason",
  "action",
  "next",
  "eta",
  "completed",
  "verified",
  "hidden",
  "updated",
  "contact",
] as const;

export type Field = (typeof FIELDS)[number];
const WRITABLE = new Set<string>(FIELDS);

/** VNR-301 and VNTR-301 are the same trade; references are compared in the longer spelling. */
export const sameRef = (a?: string, b?: string) => Boolean(a && b) && a!.replace(/^VNR-/, "VNTR-") === b!.replace(/^VNR-/, "VNTR-");

/* ── reading ─────────────────────────────────────────────────────────────────── */

/**
 * The whole file, cached for a moment. The cache is what keeps a page that reads the registry several
 * times in one request from fetching the same object several times; two seconds is short enough that
 * a staff member who saves an edit and reloads sees it, and long enough to be worth having.
 */
let cache: { at: number; edits: TradeEdits } | null = null;
const TTL = 2_000;

function parse(raw: string | null): TradeEdits {
  if (!raw) return {};
  try {
    const value = JSON.parse(raw) as unknown;
    return value && typeof value === "object" && !Array.isArray(value) ? (value as TradeEdits) : {};
  } catch {
    console.error("The Staff Portal's counterparty edits are not valid JSON; they are ignored until they are fixed.");
    return {};
  }
}

export async function readTradeEdits(now = Date.now()): Promise<TradeEdits> {
  if (cache && now - cache.at < TTL) return cache.edits;
  if (!storeAvailable()) return {};
  let edits: TradeEdits = {};
  try {
    edits = parse(await getText(EDITS_PATH));
  } catch (error) {
    console.error("Could not read the Staff Portal's counterparty edits", error);
    return cache?.edits ?? {};
  }
  cache = { at: now, edits };
  return edits;
}

/* ── laying them over a record ───────────────────────────────────────────────── */

type Fields = Record<string, unknown>;

function overlay(base: Fields, patch: TradePatch): Fields {
  const next = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    if (!WRITABLE.has(key)) continue;
    if (value === null) delete next[key];
    else next[key] = value;
  }
  return next;
}

/** One trade with its staff edits laid over it; the trade as it was if the result would not be valid. */
export function withPatch(entry: PipelineEntry, patch: TradePatch | undefined): PipelineEntry {
  if (!patch || !Object.keys(patch).length) return entry;
  const parsed = entrySchema.safeParse(overlay(entry as Fields, patch));
  if (parsed.success) return parsed.data as PipelineEntry;
  console.error("A Staff Portal edit does not fit its trade, so that trade is shown without it.");
  return entry;
}

/** A client's record with the Staff Portal's edits laid over every trade in it. */
export function withTradeEdits(record: ClientRecord, forClient: Record<string, TradePatch> | undefined): ClientRecord {
  if (!forClient || !record.pipeline?.length) return record;
  return {
    ...record,
    pipeline: record.pipeline.map((entry) => {
      const patch = Object.entries(forClient).find(([ref]) => sameRef(ref, entry.ref))?.[1];
      return withPatch(entry, patch);
    }),
  };
}

/* ── writing ─────────────────────────────────────────────────────────────────── */

/** Only the writable fields of a patch, with anything undefined dropped. */
export function cleanPatch(patch: unknown): TradePatch {
  if (!patch || typeof patch !== "object" || Array.isArray(patch)) return {};
  const out: TradePatch = {};
  for (const [key, value] of Object.entries(patch as Fields)) {
    if (WRITABLE.has(key) && value !== undefined) out[key] = value;
  }
  return out;
}

/**
 * Saves one trade's edits. The patch given REPLACES whatever was kept for that trade, because the
 * caller has already worked out the whole list of differences from the registry's own version (see
 * app/api/control/trade/route.ts); passing null, or a patch with nothing in it, takes the trade's
 * edits away altogether, so a trade that has been put back leaves no trace behind. The file is read,
 * changed and written whole: it is a few kilobytes and there is one operator at a time.
 */
export async function saveTradeEdit(fingerprint: string, ref: string, patch: TradePatch | null): Promise<TradeEdits> {
  const current = await readTradeEdits(0);
  const forClient = { ...(current[fingerprint] ?? {}) };
  const existingRef = Object.keys(forClient).find((r) => sameRef(r, ref)) ?? ref;

  if (patch && Object.keys(patch).length) forClient[existingRef] = patch;
  else delete forClient[existingRef];

  const next: TradeEdits = { ...current };
  if (Object.keys(forClient).length) next[fingerprint] = forClient;
  else delete next[fingerprint];

  await putObject(EDITS_PATH, JSON.stringify(next, null, 2), "application/json");
  cache = { at: Date.now(), edits: next };
  return next;
}
