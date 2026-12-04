import { createHash } from "node:crypto";
import { z } from "zod";
import { DEAL_STAGES, TIERS, type Profile } from "./profiles";

/**
 * The Staff Portal's records. Server only.
 *
 * They come from the server-side CONTROL_DATA environment variable (Vercel → Settings →
 * Environment Variables), as JSON: { "profiles": [ ...Profile ] } (see lib/control/profiles.ts).
 * They are read on the server and sent only to a signed-in operator; nothing confidential
 * is kept in this repository, which is public. Changes made in the portal are kept on the
 * device that made them until shared storage is connected.
 */

const contact = z.object({ name: z.string().max(120), role: z.string().max(120).optional() });

const profileSchema = z.object({
  id: z.string().min(1).max(64),
  name: z.string().min(1).max(160),
  tier: z.enum(TIERS),
  kind: z.enum(["company", "person"]),
  role: z.string().max(160).optional(),
  market: z.string().max(80).optional(),
  known: z.array(contact).max(40).default([]),
  introducedBy: z
    .object({ name: z.string().max(160), side: z.enum(["inside", "outside", "unknown"]) })
    .default({ name: "", side: "unknown" }),
  stage: z.enum(DEAL_STAGES).optional(),
  currentStep: z.string().max(600).default(""),
  nextStep: z.string().max(600).default(""),
  clientReason: z.string().max(400).optional(),
  trackedBy: z.string().max(120).optional(),
  portalId: z.string().max(40).optional(),
  ref: z.string().max(40).optional(),
  product: z.string().max(80).optional(),
  quantity: z.string().max(80).optional(),
  term: z.string().max(80).optional(),
  diligence: z.enum(["pending", "passed", "failed"]).default("pending"),
  manual: z.number().int().min(-5).max(5).default(0),
  events: z
    .array(z.object({ id: z.string().max(64), at: z.string().max(40), text: z.string().max(600), outcome: z.enum(["positive", "neutral", "negative"]) }))
    .max(400)
    .default([]),
  notes: z.string().max(8000).default(""),
  reports: z.array(z.object({ at: z.string().max(40), channel: z.string().max(120) })).max(40).default([]),
});

const recordsSchema = z.object({ profiles: z.array(profileSchema).max(400) });

export type Records = { profiles: Profile[]; version: string; problem?: string };

export function loadRecords(): Records {
  const source = process.env.CONTROL_DATA ?? "";
  const version = createHash("sha256").update(source).digest("hex").slice(0, 16);
  if (!source.trim()) return { profiles: [], version, problem: "No records are configured yet (CONTROL_DATA)." };
  try {
    const parsed = recordsSchema.safeParse(JSON.parse(source));
    if (parsed.success) return { profiles: parsed.data.profiles, version };
    return { profiles: [], version, problem: "The records (CONTROL_DATA) are not in the expected format." };
  } catch {
    return { profiles: [], version, problem: "The records (CONTROL_DATA) are not valid JSON." };
  }
}
