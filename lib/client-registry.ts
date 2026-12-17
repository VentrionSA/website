import { z } from "zod";
import { DEAL_STAGES, DOC_STAGES, FINGERPRINT_PATTERN, type ClientRecord } from "@/lib/client-portal";

/** The client registry, from CLIENT_REGISTRY and any CLIENT_REGISTRY_<NAME> variables. Server only. */

const stageSchema = z.enum(DEAL_STAGES);
const text = (max: number) => z.string().max(max);

const specSchema = z.object({
  product: text(120),
  description: text(600).optional(),
  table: z
    .object({
      columns: z.array(text(60)).max(10),
      rows: z.array(z.object({ parameter: text(160), values: z.array(text(120)).max(10) })).max(40),
      highlight: z.number().int().min(0).max(9).optional(),
      caption: text(300).optional(),
    })
    .optional(),
  terms: z.array(z.object({ label: text(80), value: text(400) })).max(30).optional(),
  notes: z.array(text(600)).max(12).optional(),
  source: text(200).optional(),
});

const documentSchema = z.object({
  stage: z.enum(DOC_STAGES),
  title: text(160).optional(),
  date: text(40).optional(),
  source: z.string().url().max(600).optional(),
});

export const entrySchema = z.object({
  ref: text(40).optional(),
  counterparty: z.string().min(1).max(160),
  company: text(200).optional(),
  country: z.string().regex(/^[A-Z]{2}$/).optional(),
  city: text(80).optional(),
  address: text(300).optional(),
  website: text(120).optional(),
  registration: text(80).optional(),
  about: text(600).optional(),
  side: text(40).optional(),
  logo: text(60_000).optional(),
  logoBg: z.string().regex(/^#[0-9a-fA-F]{3,8}$/).optional(),
  products: z.array(z.object({ name: z.string().min(1).max(80), spec: specSchema.optional() })).max(8).optional(),
  product: text(80).optional(),
  quantity: text(120).optional(),
  term: text(120).optional(),
  stage: stageSchema,
  status: z.string().min(1).max(120),
  tone: z.enum(["progress", "waiting", "todo", "prospective", "done"]).optional(),
  detail: text(400).optional(),
  reason: text(400).optional(),
  action: text(200).optional(),
  next: stageSchema.optional(),
  eta: text(40).optional(),
  completed: z.boolean().optional(),
  hidden: z.boolean().optional(),
  contact: z.object({ name: z.string().min(1).max(120), title: text(160).optional() }).optional(),
  verified: z.boolean().optional(),
  documents: z.array(documentSchema).max(10).optional(),
  events: z.array(z.object({ date: text(40).optional(), label: z.string().min(1).max(200) })).max(40).optional(),
  updated: text(40).optional(),
});

const recordSchema: z.ZodType<ClientRecord> = z.object({
  name: text(200).optional(),
  role: text(60).optional(),
  country: z.string().regex(/^[A-Z]{2}$/).optional(),
  city: text(80).optional(),
  logo: text(60_000).optional(),
  quote: text(600).optional(),
  welcome: z
    .object({ title: text(160).optional(), paragraphs: z.array(text(1200)).min(1).max(8), signature: z.object({ name: z.string().min(1).max(120), title: text(160).optional() }).optional() })
    .optional(),
  status: z.string().min(1).max(160),
  stage: text(200).optional(),
  updated: text(40).optional(),
  note: text(1200).optional(),
  timeline: z.array(z.object({ date: text(40).optional(), label: z.string().min(1).max(200), done: z.boolean().optional() })).max(24).optional(),
  pipeline: z.array(entrySchema).max(40).optional(),
});

const registrySchema = z.record(z.string().regex(FINGERPRINT_PATTERN), recordSchema);

/**
 * CLIENT_EDITS: small corrections laid over the records above, so a large record is never retyped
 * for a one-line change. Keyed by fingerprint. A field set to null is removed; "pipeline" holds
 * edits to single trades, keyed by the trade's reference (VNTR-301 and VNR-301 are the same trade):
 *   { "<fingerprint>": { "quote": "A new line", "pipeline": { "VNTR-301": { "status": "Signed", "reason": null } } } }
 * An edited record must still be valid; one that is not is shown as it was, and the error is logged.
 * Further CLIENT_EDITS_<NAME> variables (e.g. CLIENT_EDITS_WELCOME) are laid on after it, in name order,
 * so a new correction never needs the existing ones (a logo, say) retyped.
 */
const editsSchema = z.record(z.string().regex(FINGERPRINT_PATTERN), z.record(z.string(), z.unknown()));

type Fields = Record<string, unknown>;
const sameRef = (a?: string, b?: string) => Boolean(a && b) && a!.replace(/^VNR-/, "VNTR-") === b!.replace(/^VNR-/, "VNTR-");
const isFields = (value: unknown): value is Fields => typeof value === "object" && value !== null && !Array.isArray(value);

function overlay(base: Fields, edit: Fields): Fields {
  const next = { ...base };
  for (const [key, value] of Object.entries(edit)) {
    if (value === null) delete next[key];
    else next[key] = value;
  }
  return next;
}

function applyEdit(record: ClientRecord, edit: Fields): ClientRecord {
  const { pipeline: trades, ...fields } = edit;
  const next = overlay(record as Fields, fields);
  if (isFields(trades) && record.pipeline) {
    next.pipeline = record.pipeline.map((entry) => {
      const change = Object.entries(trades).find(([ref]) => sameRef(ref, entry.ref))?.[1];
      return isFields(change) ? overlay(entry as Fields, change) : entry;
    });
  }
  const parsed = recordSchema.safeParse(next);
  if (parsed.success) return parsed.data;
  console.error("CLIENT_EDITS: an edit does not fit its record, so that record is shown without its edits.");
  return record;
}

/** CLIENT_EDITS, then every CLIENT_EDITS_<NAME>, in that order. */
function editSources(): [string, string][] {
  const extra = Object.keys(process.env)
    .filter((key) => /^CLIENT_EDITS_[A-Z0-9_]+$/.test(key))
    .sort();
  return ["CLIENT_EDITS", ...extra].map((key) => [key, process.env[key]?.trim() ?? ""] as [string, string]).filter(([, value]) => value);
}

function loadEdits(key: string, value: string): Map<string, Fields> {
  try {
    const parsed = editsSchema.safeParse(JSON.parse(value));
    if (parsed.success) return new Map(Object.entries(parsed.data));
    console.error(`${key} is not in the expected format; it is ignored until it is fixed.`);
  } catch {
    console.error(`${key} is not valid JSON; it is ignored until it is fixed.`);
  }
  return new Map();
}

let cache: { source: string; registry: Map<string, ClientRecord> } | null = null;

/** CLIENT_REGISTRY (or, without it, the older INVESTOR_REGISTRY), then every CLIENT_REGISTRY_<NAME>. */
function registrySources(): [string, string][] {
  const main = process.env.CLIENT_REGISTRY !== undefined ? "CLIENT_REGISTRY" : "INVESTOR_REGISTRY";
  const extra = Object.keys(process.env)
    .filter((key) => /^CLIENT_REGISTRY_[A-Z0-9_]+$/.test(key))
    .sort();
  return [main, ...extra].map((key) => [key, process.env[key] ?? ""] as [string, string]).filter(([, value]) => value.trim());
}

function loadRegistry(): Map<string, ClientRecord> {
  const sources = registrySources();
  const edits = editSources();
  const source = JSON.stringify([sources, edits]);
  if (cache && cache.source === source) return cache.registry;
  const registry = new Map<string, ClientRecord>();
  for (const [key, value] of sources) {
    try {
      const parsed = registrySchema.safeParse(JSON.parse(value));
      if (parsed.success) for (const [fingerprint, record] of Object.entries(parsed.data)) registry.set(fingerprint, record);
      else console.error(`${key} is not in the expected format; its clients cannot be verified until it is fixed.`);
    } catch {
      console.error(`${key} is not valid JSON; its clients cannot be verified until it is fixed.`);
    }
  }
  for (const [key, value] of edits) {
    for (const [fingerprint, edit] of loadEdits(key, value)) {
      const record = registry.get(fingerprint);
      if (record) registry.set(fingerprint, applyEdit(record, edit));
    }
  }
  cache = { source, registry };
  return registry;
}

export function findClient(fingerprint: string) {
  return loadRegistry().get(fingerprint);
}

/** Every client in the registry, with its fingerprint. Server only. */
export function listClients(): { fingerprint: string; record: ClientRecord }[] {
  return [...loadRegistry().entries()].map(([fingerprint, record]) => ({ fingerprint, record }));
}
