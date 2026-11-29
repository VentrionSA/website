/**
 * Website copy and structured content.
 * Edit text here — components read from these exports.
 */

export type NavLink = { href: string; label: string };

export const NAV_LINKS: NavLink[] = [
  { href: "/#about", label: "About us" },
  { href: "/#reach", label: "Our reach" },
  { href: "/#mission", label: "Mission" },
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
  { href: "/#about", label: "About us", index: "01", note: "The network for *trusted trade*.", sections: ["about"] },
  { href: "/#reach", label: "Our reach", index: "02", note: "Middle East · Central Asia · Asia", sections: ["reach"] },
  { href: "/#mission", label: "Mission, Vision & Values", index: "03", note: "A steady course. A clear horizon.", sections: ["mission"] },
  { href: "/#ethos", label: "Our ethos", index: "04", note: "The way we work", sections: ["ethos"] },
  { href: "/#commitment", label: "Our commitment", index: "05", note: "What we commit to, every time.", sections: ["commitment"] },
  { href: "/#contact", label: "Contact us", index: "06", note: "Every engagement begins with a meeting.", sections: ["contact"] },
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

/* ── Vision and mission ────────────────────────────────────────────────── */

export type Statement = {
  /** Set large in the serif. *Starred* words are emphasised. */
  statement: string;
  /** The line beneath it. */
  support: string;
};

export const MISSION: Statement = {
  statement:
    "To take the friction out of global trade: finding *the fairest and best opportunity* for both sides, so that strangers can deal as if they had done business for years.",
  support: "Swiftly, efficiently, and without a minute of anyone’s time wasted.",
};

export const VISION: Statement = {
  statement:
    "To be the *first choice* in global trade facilitation: the company people rely on, known for the opportunities we create, the time we save and the word we keep.",
  support: "From the Middle East, Central Asia and Asia, to wherever our clients need to go.",
};

/* ── Values ────────────────────────────────────────────────────────────── */

export type Value = { name: string; line: string };

export const VALUES: Value[] = [
  { name: "Transparency", line: "Clear expectations and straight answers, at every stage." },
  { name: "Accountability", line: "Our name stands behind everything we facilitate." },
  { name: "Privacy", line: "What our clients share with us stays with us." },
];

/* ── The commitments that put the values into practice ─────────────────── */

export type PrincipleId = "principals" | "quality" | "distance";

export type Principle = {
  id: PrincipleId;
  title: string;
  /** Opening sentence, set in the serif. *Starred* words are emphasised. */
  lead: string;
  body: string[];
  /** Closing line, set in green italic. */
  closing?: string;
};

export const PRINCIPLES: Principle[] = [
  {
    id: "principals",
    title: "Principals With *a Shared History*",
    lead: "We build *direct relationships*, not chains of intermediaries.",
    body: [
      "We work with the principals themselves: the people who make the decisions, whether our client is buying or selling. Many of these relationships have grown over years of working together.",
      "This creates something no chain of intermediaries can match:",
    ],
    closing: "accountability between people who expect to work together again.",
  },
  {
    id: "quality",
    title: "*Quality* Over Quantity",
    lead: "We do not measure our network by the *number of names* in it.",
    body: [
      "A large network has little value if its people are unknown or unreliable. Every counterparty we work with has passed our due diligence and vetting, and meets our standards of communication and conduct.",
    ],
    closing: "Everything we facilitate carries our name.",
  },
  {
    // global reach, personal accountability: said in other words
    id: "distance",
    title: "Distance Changes *Nothing*",
    lead: "However far an engagement reaches, *it stays personal.*",
    body: [
      "Our network spans markets thousands of kilometres apart, yet our clients are never passed from one person to the next. The same Ventrion team stays with them from the first meeting to the last, and is always within reach.",
    ],
    closing: "Wherever the deal goes, we honour our commitments.",
  },
];
