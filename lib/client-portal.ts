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
 *   node scripts/client-id.mjs new "Client name"            (VNR-XXXX-XXXX-XXXX)
 *   node scripts/client-id.mjs new "Client name" --ends 2611  (VNR-XXXX-XXXX-2611)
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
 * A seller (or buyer) following several counterparties has a pipeline instead of, or as
 * well as, a timeline: each counterparty at its stage, what is happening, and why it is
 * pending, for the client to see:
 *       "role": "Seller",
 *       "pipeline": [
 *         { "counterparty": "Name", "stage": "LOI", "status": "Submitted · in review", "tone": "progress",
 *           "detail": "LOI submitted.", "reason": "Why it is pending", "next": "SCO", "updated": "2026-12-02",
 *           "ref": "VNR-2611-04", "eta": "2026-12-10", "company": "Legal name", "country": "Country",
 *           "sector": "Sector", "website": "example.com", "registration": "CR 0000000", "about": "One line",
 *           "side": "Buyer", "contact": { "name": "Name", "title": "Title" }, "verified": true,
 *           "events": [{ "date": "2026-12-02", "label": "LOI submitted" }] }
 *       ]
 */

export const CLIENT_ID_MIN = 6;
export const CLIENT_ID_MAX = 32;

/** Upper case, letters and digits only: "vnr-7kq2 m9xd" and "VNR7KQ2M9XD" are the same ID. */
export function normalizeClientId(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export type ClientTimelineStep = { date?: string; label: string; done?: boolean };

/**
 * The stages of a deal, in order: LOI, SCO, FCO, SPA, ICPO, with a meeting before them
 * where there is one. A counterparty can move straight from any stage to any later one.
 */
export const DEAL_STAGES = ["Meeting", "LOI", "SCO", "FCO", "SPA", "ICPO"] as const;
export type DealStage = (typeof DEAL_STAGES)[number];

/** How a counterparty's current stage stands: moving, waiting on someone, or still to do. */
export type PipelineTone = "progress" | "waiting" | "todo";

export type PipelineEntry = {
  counterparty: string;
  stage: DealStage;
  /** The state of the current stage, in a few words: "Submitted · in review". */
  status: string;
  tone?: PipelineTone;
  /** What is happening now, in a sentence. */
  detail?: string;
  /** Why it is pending, for the client to see. */
  reason?: string;
  /** The stage expected next, when it is not simply the following one (a meeting can lead straight to an ICPO). */
  next?: DealStage;
  /** What they seek, how much, and on what terms: "Sulphur", "50,000 MT", "12-month contract". */
  product?: string;
  quantity?: string;
  term?: string;
  updated?: string;
  /** The trade's reference, shown like a tracking number: "VNR-2611-04". */
  ref?: string;
  /** Expected date of the next stage. */
  eta?: string;
  /** The counterparty's file: legal name, country, sector, website, registration, an outline, and which side it is on. */
  company?: string;
  country?: string;
  sector?: string;
  website?: string;
  registration?: string;
  about?: string;
  side?: string;
  /** The person Ventrion deals with there. */
  contact?: { name: string; title?: string };
  /** Due diligence passed. */
  verified?: boolean;
  /** Every movement, newest shown first. */
  events?: { date?: string; label: string }[];
};

/** After this many days without an update, the client can ask Ventrion to expedite. */
export const EXPEDITE_AFTER_DAYS = 7;

export type ClientRecord = {
  name?: string;
  /** "Seller", "Buyer": shown with the name. */
  role?: string;
  status: string;
  stage?: string;
  updated?: string;
  note?: string;
  timeline?: ClientTimelineStep[];
  pipeline?: PipelineEntry[];
};

export type PortalResponse =
  | { status: "verified"; record: ClientRecord }
  | { status: "unverified" }
  | { status: "limited"; retryAfter: number }
  | { status: "invalid" };

export const FINGERPRINT_PATTERN = /^[a-f0-9]{64}$/;

/** SHA-256 of the normalised ID as lowercase hex (Web Crypto: browsers and Node 20+). */
export async function fingerprintClientId(raw: string): Promise<string> {
  const data = new TextEncoder().encode(normalizeClientId(raw));
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}
