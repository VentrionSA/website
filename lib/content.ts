/**
 * Website copy and structured content.
 * Edit text here — components read from these exports.
 */

export type NavLink = { href: string; label: string };

export const NAV_LINKS: NavLink[] = [
  { href: "/#about", label: "About us" },
  { href: "/#reach", label: "Our reach" },
  { href: "/#mission", label: "Our mission" },
  { href: "/#ethos", label: "Our ethos" },
  { href: "/#commitment", label: "Our commitment" },
  { href: "/#contact", label: "Contact us" },
];

/**
 * The phone menu: every section, numbered as on the page, each with a line of its own.
 * `sections` lists the page sections that count as this entry when marking where the
 * reader is.
 */
export type MenuLink = NavLink & { index: string; note: string; sections: string[] };

export const MENU_LINKS: MenuLink[] = [
  { href: "/#about", label: "About us", index: "01", note: "The network for trusted trade.", sections: ["about"] },
  { href: "/#reach", label: "Our reach", index: "02", note: "Middle East · Central Asia · Asia", sections: ["reach"] },
  { href: "/#mission", label: "Our mission", index: "03", note: "A steady course. A clear horizon.", sections: ["mission"] },
  { href: "/#ethos", label: "Our ethos", index: "04", note: "The way we work.", sections: ["ethos"] },
  { href: "/#commitment", label: "Our commitment", index: "05", note: "Every counterpart vetted. Every commitment kept.", sections: ["commitment"] },
  { href: "/#contact", label: "Contact us", index: "06", note: "Speak with Ventrion directly.", sections: ["contact"] },
];

/** The regions named in the band beneath the hero. */
export const HERO_REGIONS = ["Middle East", "Central Asia", "Asia"] as const;

/* ── Markets (network reach — not office locations) ─────────────────────── */

export type Region = "Middle East" | "Central Asia & Caspian" | "Asia";

export type Market = {
  id: string;
  name: string;
  region: Region;
  /** Representative coordinates used to place the marker on the map. */
  lat: number;
  lon: number;
};

// Ids match NETWORK in scripts/build-globe-map.mjs, which writes the globe's country
// outlines (lib/geo/countries.json); run `npm run build:map` after changing the markets.
export const MARKETS: Market[] = [
  { id: "saudi-arabia", name: "Saudi Arabia", region: "Middle East", lat: 24.2, lon: 45.1 },
  { id: "bahrain", name: "Bahrain", region: "Middle East", lat: 26.07, lon: 50.55 },
  { id: "qatar", name: "Qatar", region: "Middle East", lat: 25.3, lon: 51.2 },
  { id: "united-arab-emirates", name: "United Arab Emirates", region: "Middle East", lat: 24.4, lon: 54.4 },
  { id: "kazakhstan", name: "Kazakhstan", region: "Central Asia & Caspian", lat: 48.0, lon: 67.5 },
  { id: "azerbaijan", name: "Azerbaijan", region: "Central Asia & Caspian", lat: 40.3, lon: 47.7 },
  { id: "china", name: "China", region: "Asia", lat: 34.5, lon: 104.0 },
  { id: "india", name: "India", region: "Asia", lat: 21.5, lon: 78.5 },
  { id: "indonesia", name: "Indonesia", region: "Asia", lat: -2.2, lon: 113.5 },
];

export const REGIONS: Region[] = ["Middle East", "Central Asia & Caspian", "Asia"];

/* ── Mission and vision ────────────────────────────────────────────────── */

export type Statement = {
  /** Set large in the serif. *Starred* words are emphasised. */
  statement: string;
  /** An optional line beneath it. */
  support?: string;
};

export const MISSION: Statement = {
  statement:
    "Our mission is to create opportunities that deliver *the best possible outcomes* for our counterparties through efficient execution, transparent communication, and the peace of mind that comes from knowing every detail is handled with care.",
};

export const VISION: Statement = {
  statement:
    "To be the *first choice* in global trade: the company people rely on, known for the opportunities we create, the time we save and the word we keep.",
};

/* ── Values ────────────────────────────────────────────────────────────── */

export type Value = { name: string; line: string };

export const VALUES: Value[] = [
  { name: "Transparency", line: "Clear expectations and straight answers, at every stage." },
  { name: "Accountability", line: "Everything we facilitate carries our name." },
  { name: "Privacy", line: "What our clients share with us stays with us." },
];

/* ── What sets Ventrion apart: the burgundy band in "About us" ──────────── */

export const EDGE = {
  statement: "Where others see a transaction, *we see the opportunity.*",
  body: "We look beyond the immediate deal, exploring the possibilities with our clients and bringing together the insight, relationships and judgement that turn sound opportunities into exceptional results.",
  pillars: ["Insight", "Relationships", "Judgement"],
};

/* ── Distance: set above the globe in "Our reach" ──────────────────────── */

export const DISTANCE = {
  title: "Distance Changes *Nothing*",
  lead: "However far an engagement reaches, *it stays personal.*",
};

/* ── The commitments that put the values into practice ─────────────────── */

export type PrincipleId = "principals" | "quality";

export type Principle = {
  id: PrincipleId;
  title: string;
  /** Opening sentence, set in the serif. *Starred* words are emphasised. */
  lead?: string;
  body: string[];
  /** Closing line, set in green italic. */
  closing?: string;
};

export const PRINCIPLES: Principle[] = [
  {
    id: "principals",
    title: "Our *Relationships*",
    body: [
      "We work with the principals themselves: the people who make the decisions, whether our client is procuring or distributing. Many of these relationships have grown over years of working together.",
      "This creates something no chain of intermediaries can match:",
    ],
    closing: "accountability between people who expect to work together again.",
  },
  {
    id: "quality",
    title: "*Quality* Over Quantity",
    lead: "Quality runs through *everything we facilitate*: the people, and the product.",
    body: [
      "A large network has little value if its people are unknown or unreliable, so every counterparty we work with has passed our due diligence. And it never stops at the network: the product behind every engagement is held to the highest standard of specification and quality, every time.",
    ],
    closing: "The best counterparts. The best product. Every time.",
  },
];

/* ── Due diligence, and how we treat enquiries: closing "Our commitment" ── */

export const DUE_DILIGENCE = {
  title: "Due *Diligence*",
  lead: "Applied to every party, *without exception.*",
  body: [
    "Every counterparty is subject to Ventrion’s due diligence before any engagement proceeds. It is carried out on every engagement, in line with international compliance standards, and it is never waived.",
    "It protects our clients, our counterparts and our name.",
  ],
  standards: {
    title: "Substance over *speculation.*",
    body: "We reserve the right to decline, discontinue or refrain from responding to any enquiry we consider speculative, unserious, commercially unsubstantiated or inconsistent with our professional standards.",
  },
};
