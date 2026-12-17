/**
 * Client portal ("Track your investment") — shared by the browser and the API route.
 *
 * Security model
 * - A Client ID never leaves the visitor's device in readable form. The browser
 *   normalises it (upper case, letters and digits only) and sends only its SHA-256
 *   fingerprint, over HTTPS.
 * - The server looks the fingerprint up in CLIENT_REGISTRY, a server-side
 *   environment variable (JSON, set in Vercel → Settings → Environment Variables),
 *   and in any further CLIENT_REGISTRY_<NAME> variables (e.g. CLIENT_REGISTRY_SELLERS),
 *   which are merged with it. Client records are never stored in this repository or in
 *   the browser.
 * - Lookups are rate limited and answered no faster than a fixed minimum time.
 *
 * Issue a new Client ID and its registry entry with:
 *   node scripts/client-id.mjs new "Client name"            (VNTR-XXXX-XXXX-XXXX)
 *   node scripts/client-id.mjs new "Client name" --ends 4821  (VNTR-XXXX-XXXX-4821)
 *
 * CLIENT_REGISTRY format (keys are fingerprints):
 *   {
 *     "<64-character SHA-256 fingerprint>": {
 *       "name": "Client or engagement name",
 *       "status": "In progress",
 *       "stage": "Counterparty qualified",
 *       "updated": "2026-11-24",
 *       "note": "Optional message for the client",
 *       "timeline": [{ "date": "2026-11-02", "label": "Engagement opened", "done": true }]
 *     }
 *   }
 *
 * Small corrections go in CLIENT_EDITS rather than into these records (see lib/client-registry.ts),
 * so a large record is never retyped for a one-line change.
 *
 * A seller (or buyer) following several counterparties has a pipeline instead of, or as
 * well as, a timeline: each counterparty at its stage, what is happening, and why it is
 * pending, for the client to see:
 *       "role": "Seller",
 *       "pipeline": [
 *         { "counterparty": "Name", "stage": "LOI", "status": "Submitted · in review", "tone": "progress",
 *           "detail": "LOI submitted.", "reason": "Why it is pending", "next": "SCO", "updated": "2026-12-02",
 *           "ref": "VNTR-4821-04", "eta": "2026-12-10", "company": "Legal name", "country": "Country",
 *           "sector": "Sector", "website": "example.com", "registration": "CR 0000000", "about": "One line",
 *           "side": "Buyer", "contact": { "name": "Name", "title": "Title" }, "verified": true,
 *           "events": [{ "date": "2026-12-02", "label": "LOI submitted" }] }
 *       ]
 */

export const CLIENT_ID_MIN = 6;
export const CLIENT_ID_MAX = 32;

/** Upper case, letters and digits only: "vntr-7kq2 m9xd" and "VNTR7KQ2M9XD" are the same ID. */
export function normalizeClientId(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^VNTR/, "VNR");
}

export type ClientTimelineStep = { date?: string; label: string; done?: boolean };

/**
 * The stages of a deal, in order. "Prospective" comes first: enquiries and preliminary
 * discussions, before a meeting is fixed. A counterparty can move straight from any
 * stage to any later one.
 */
export const DEAL_STAGES = ["Prospective", "Meeting", "LOI", "SCO", "FCO", "SPA", "ICPO"] as const;
export type DealStage = (typeof DEAL_STAGES)[number];

/** The stages that carry a document, each with a slot in "Documents". */
export const DOC_STAGES = ["LOI", "SCO", "FCO", "SPA", "ICPO"] as const;
export type DocStage = (typeof DOC_STAGES)[number];

/** How a counterparty's current stage stands. */
export type PipelineTone = "progress" | "waiting" | "todo" | "prospective" | "done";

/**
 * A product specification, set out in Ventrion's own structure (never the sender's
 * branding): a table of parameters, the commercial terms, and notes. The table has as
 * many value columns as the specification needs; `highlight` marks the one that matters.
 */
export type SpecSheet = {
  product: string;
  description?: string;
  table?: { columns: string[]; rows: { parameter: string; values: string[] }[]; highlight?: number; caption?: string };
  terms?: { label: string; value: string }[];
  notes?: string[];
  source?: string;
};

export type Product = { name: string; spec?: SpecSheet };

/**
 * A supporting document for one stage. `source` (a link to import it from) is read on the
 * server only and never sent to the browser; `href` is the signed link the server adds.
 */
export type PortalDocument = { stage: DocStage; title?: string; date?: string; source?: string; href?: string; available?: boolean };

export type PipelineEntry = {
  /** The trade's reference: VNTR-101, VNTR-102 ... */
  ref?: string;
  counterparty: string;
  /** Full legal name, shown as the card's title when given. */
  company?: string;
  /** ISO 3166-1 alpha-2 country code: the flag and the country name. */
  country?: string;
  city?: string;
  address?: string;
  website?: string;
  registration?: string;
  about?: string;
  side?: string;
  /** A logo (data URI or https URL); a monogram stands in until there is one. */
  logo?: string;
  /** Background colour of the logo circle, e.g. "#ffffff" or "#006b3c". Defaults to transparent. */
  logoBg?: string;
  /** What they are procuring; each product opens its specification when it has one. */
  products?: Product[];
  /** Older records: a single product name. */
  product?: string;
  quantity?: string;
  term?: string;
  stage: DealStage;
  /** The state of the current stage, in a few words. */
  status: string;
  tone?: PipelineTone;
  /** What is happening now, in a sentence. */
  detail?: string;
  /** Why it is pending, for the client to see. */
  reason?: string;
  /** Something needed to move it on: counted as "action needed". */
  action?: string;
  /** The stage expected next, when it is not simply the following one. */
  next?: DealStage;
  eta?: string;
  completed?: boolean;
  /** Set in the Staff Portal: the trade is kept out of the client's own portal, and shown to staff only. */
  hidden?: boolean;
  /** The person at the counterparty the client deals with (their name and title). */
  contact?: { name: string; title?: string };
  verified?: boolean;
  documents?: PortalDocument[];
  events?: { date?: string; label: string }[];
  updated?: string;
};

/** After this many days without an update, the client can ask Ventrion to expedite. */
export const EXPEDITE_AFTER_DAYS = 7;

export type ClientRecord = {
  name?: string;
  role?: string;
  /** Where they are based (ISO code), for the flag; left out, no flag is shown. */
  country?: string;
  city?: string;
  /** Their logo (data URI or https URL); a monogram stands in until there is one. */
  logo?: string;
  /** The line Ventrion writes to them, shown on their dashboard as a quote. */
  quote?: string;
  /** The welcome shown the first time they sign in: a title, paragraphs and, if given, who signs it. */
  welcome?: { title?: string; paragraphs: string[]; signature?: { name: string; title?: string } };
  status: string;
  stage?: string;
  updated?: string;
  note?: string;
  timeline?: ClientTimelineStep[];
  pipeline?: PipelineEntry[];
};

export type PortalResponse =
  | { status: "verified"; record: ClientRecord; firstVisit?: boolean }
  | { status: "unverified" }
  | { status: "limited"; retryAfter: number }
  | { status: "invalid" };

/** A trade that has closed. */
export const isCompleted = (p: PipelineEntry) => Boolean(p.completed || p.tone === "done");

/** An open trade waiting on something from the client: counted as "action needed". */
export const needsAction = (p: PipelineEntry) => !isCompleted(p) && Boolean(p.action || p.tone === "todo");

/** The trades in progress, those needing action, and those completed. */
export function tradeSummary(pipeline: PipelineEntry[]) {
  const completed = pipeline.filter(isCompleted).length;
  return { inProgress: pipeline.length - completed, actionNeeded: pipeline.filter(needsAction).length, completed };
}

/** The stages a trade's rail shows: from where it stands (or LOI, if later) to ICPO. */
export function railStages(stage: DealStage): DealStage[] {
  const from = Math.min(DEAL_STAGES.indexOf(stage), DEAL_STAGES.indexOf("LOI"));
  return DEAL_STAGES.slice(Math.max(0, from));
}

export const FINGERPRINT_PATTERN = /^[a-f0-9]{64}$/;

/** SHA-256 of the normalised ID as lowercase hex (Web Crypto: browsers and Node 20+). */
export async function fingerprintClientId(raw: string): Promise<string> {
  const data = new TextEncoder().encode(normalizeClientId(raw));
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}
