import { DEAL_STAGES, type DealStage } from "@/lib/client-portal";

/**
 * Ventrion's Staff Portal: the shape of a profile, and how its priority is worked out.
 * Shared by the server (which reads the records) and the browser (which shows and edits
 * them). The records themselves are never in this repository: they come from the
 * server-side CONTROL_DATA environment variable (see lib/control/records.ts).
 */

export { DEAL_STAGES, type DealStage };

/** Active: serious and moving. Prospective: known first-hand, no company yet. Radar: at the back of the mind. */
export const TIERS = ["active", "prospective", "radar"] as const;
export type Tier = (typeof TIERS)[number];

export const TIER_COPY: Record<Tier, { label: string; short: string; hint: string }> = {
  active: { label: "Active", short: "Active", hint: "The serious ones: engaged, and moving through the stages." },
  prospective: {
    label: "Prospective",
    short: "Prospective",
    hint: "People we know first-hand, before there is a company or a deal. “We’ll see.”",
  },
  radar: {
    label: "On the radar",
    short: "Radar",
    hint: "Not serious yet, but kept at the back of the mind. Internal only.",
  },
};

/** The products a counterparty can seek; anything else is typed in. */
export const PRODUCTS = ["Sulphur", "Urea"] as const;

export type Outcome = "positive" | "neutral" | "negative";
export type Diligence = "pending" | "passed" | "failed";

export type Contact = { name: string; role?: string };
export type LogEvent = { id: string; at: string; text: string; outcome: Outcome };
export type Report = { at: string; channel: string };

export type Profile = {
  id: string;
  name: string;
  tier: Tier;
  kind: "company" | "person";
  /** Their part in it: "Seller · our client", "Counterparty", "Investor". */
  role?: string;
  market?: string;
  /** Who we know there (at a company, perhaps its chairman). */
  known: Contact[];
  /** Who brought the connection, and whether from inside or outside the organisation. */
  introducedBy: { name: string; side: "inside" | "outside" | "unknown" };
  /** Where the deal stands: Prospective, Meeting, then LOI, SCO, FCO, SPA, ICPO. Any stage can follow any earlier one. */
  stage?: DealStage;
  currentStep: string;
  nextStep: string;
  /** The reason for a delay, as the client following this counterparty sees it in the client portal. */
  clientReason?: string;
  /** The client who follows this counterparty in the client portal. */
  trackedBy?: string;
  /** The client's own portal ID, masked: "VNTR-••••-••••-4821". */
  portalId?: string;
  /** The trade this profile is in the client portal (VNTR-101 ...), so the two are shown together. */
  ref?: string;
  /** What they seek, how much, and on what terms. */
  product?: string;
  quantity?: string;
  term?: string;
  diligence: Diligence;
  /** Priority set by hand, in steps up (+) or down (−); each step is worth 10 points. */
  manual: number;
  events: LogEvent[];
  /** Internal notes: never shown until asked for. */
  notes: string;
  reports: Report[];
};

export type Priority = { score: number; level: "High" | "Medium" | "Low"; factors: { label: string; points: number }[] };

/** Where a profile starts, by its stage (or, before there is one, by its tier). */
const STAGE_BASE: Record<DealStage, number> = { Prospective: 30, Meeting: 36, LOI: 44, SCO: 54, FCO: 64, SPA: 74, ICPO: 84 };
const TIER_BASE: Record<Tier, number> = { active: 40, prospective: 22, radar: 8 };

/**
 * The priority, worked out afresh from the profile every time, so it moves on its own:
 * the stage sets where it starts; the outcomes of the latest events lift it or pull it down
 * (a setback weighs more than progress); a long silence lowers it; due diligence passed
 * raises it, failed sinks it, and a report to the authorities sends it to the bottom. The
 * steps set by hand are added on top.
 */
export function priorityOf(profile: Profile, now = Date.now()): Priority {
  const factors: Priority["factors"] = [];
  const base = profile.tier === "active" && profile.stage ? STAGE_BASE[profile.stage] : TIER_BASE[profile.tier];
  factors.push({ label: profile.tier === "active" && profile.stage ? `Stage: ${profile.stage}` : TIER_COPY[profile.tier].label, points: base });

  const recent = [...profile.events].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5);
  let lift = 0;
  let setback = 0;
  recent.forEach((event, i) => {
    const weight = 1 - i * 0.15;
    if (event.outcome === "positive") lift += 6 * weight;
    if (event.outcome === "negative") setback += 14 * weight;
  });
  if (lift >= 1) factors.push({ label: "Recent progress", points: Math.round(lift) });
  if (setback >= 1) factors.push({ label: "Recent setbacks", points: -Math.round(setback) });

  const last = recent[0] ? Date.parse(recent[0].at) : NaN;
  if (Number.isFinite(last) && profile.tier !== "radar") {
    const days = Math.floor((now - last) / 86_400_000);
    if (days > 30) factors.push({ label: `Quiet for ${days} days`, points: -10 });
    else if (days > 14) factors.push({ label: `Quiet for ${days} days`, points: -5 });
  }

  if (profile.diligence === "passed") factors.push({ label: "Due diligence passed", points: 8 });
  if (profile.diligence === "failed") factors.push({ label: "Due diligence failed", points: -30 });
  if (profile.reports.length) factors.push({ label: "Reported to the authorities", points: -60 });
  if (profile.manual) factors.push({ label: profile.manual > 0 ? "Raised by hand" : "Lowered by hand", points: profile.manual * 10 });

  const score = Math.max(0, Math.min(100, Math.round(factors.reduce((sum, f) => sum + f.points, 0))));
  return { score, level: score >= 70 ? "High" : score >= 40 ? "Medium" : "Low", factors };
}

/** A blank profile, for adding someone new. */
export function blankProfile(id: string, name: string, tier: Tier): Profile {
  return {
    id,
    name,
    tier,
    kind: tier === "prospective" || tier === "radar" ? "person" : "company",
    known: [],
    introducedBy: { name: "", side: "unknown" },
    stage: tier === "active" ? "Meeting" : undefined,
    currentStep: "",
    nextStep: "",
    diligence: "pending",
    manual: 0,
    events: [],
    notes: "",
    reports: [],
  };
}
