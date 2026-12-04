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

const entrySchema = z.object({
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
  welcome: z.object({ title: text(160).optional(), paragraphs: z.array(text(1200)).min(1).max(8) }).optional(),
  status: z.string().min(1).max(160),
  stage: text(200).optional(),
  updated: text(40).optional(),
  note: text(1200).optional(),
  timeline: z.array(z.object({ date: text(40).optional(), label: z.string().min(1).max(200), done: z.boolean().optional() })).max(24).optional(),
  pipeline: z.array(entrySchema).max(40).optional(),
});

const registrySchema = z.record(z.string().regex(FINGERPRINT_PATTERN), recordSchema);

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
  const source = JSON.stringify(sources);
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
