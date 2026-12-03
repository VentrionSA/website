import { z } from "zod";
import { DEAL_STAGES, FINGERPRINT_PATTERN, type ClientRecord } from "@/lib/client-portal";

/** The client registry, from CLIENT_REGISTRY and any CLIENT_REGISTRY_<NAME> variables. Server only. */

const stageSchema = z.enum(DEAL_STAGES);

const recordSchema: z.ZodType<ClientRecord> = z.object({
  name: z.string().max(200).optional(),
  role: z.string().max(60).optional(),
  status: z.string().min(1).max(120),
  stage: z.string().max(200).optional(),
  updated: z.string().max(40).optional(),
  note: z.string().max(1200).optional(),
  timeline: z
    .array(z.object({ date: z.string().max(40).optional(), label: z.string().min(1).max(200), done: z.boolean().optional() }))
    .max(24)
    .optional(),
  pipeline: z
    .array(
      z.object({
        counterparty: z.string().min(1).max(120),
        stage: stageSchema,
        status: z.string().min(1).max(120),
        tone: z.enum(["progress", "waiting", "todo"]).optional(),
        detail: z.string().max(400).optional(),
        reason: z.string().max(400).optional(),
        next: stageSchema.optional(),
        product: z.string().max(80).optional(),
        quantity: z.string().max(80).optional(),
        term: z.string().max(80).optional(),
        updated: z.string().max(40).optional(),
        ref: z.string().max(40).optional(),
        eta: z.string().max(40).optional(),
        company: z.string().max(160).optional(),
        country: z.string().max(80).optional(),
        sector: z.string().max(80).optional(),
        website: z.string().max(120).optional(),
        registration: z.string().max(80).optional(),
        about: z.string().max(400).optional(),
        side: z.string().max(40).optional(),
        contact: z.object({ name: z.string().min(1).max(120), title: z.string().max(120).optional() }).optional(),
        verified: z.boolean().optional(),
        events: z.array(z.object({ date: z.string().max(40).optional(), label: z.string().min(1).max(200) })).max(40).optional(),
      }),
    )
    .max(40)
    .optional(),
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
