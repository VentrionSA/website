import { MARK_PATH } from "@/components/brand/logo-paths";

/**
 * The whispering room behind "About us": the engine WhisperRoom.tsx drives.
 *
 *   Act I   (0 – 2.05 s)  The open market: the principal speaks and every head in the market turns to it.
 *   Act II  (1.95 – 4.8 s) At the principal's side: the principal sends a bead to its shoulder, where the star
 *                          blooms; the star walks and inks a closed elliptical room round the principal, sweeping
 *                          the crowd out into a moat, and stops one door short.
 *   Act III (4.75 – 6.6 s) Only the vetted: three marks step up to the door; two measure short and back away,
 *                          one closes its ring, earns the star's nod and is admitted to the room's second focus.
 *                          The star turns a quarter like a key, the door draws shut and the latch ticks.
 *   Act IV  (6.6 – 9.4 s)  For one ear only: the principal speaks again; the word passes Ventrion's ear first and
 *                          the room's own geometry carries it whole to the one counterpart, while the market
 *                          outside does not stir. The conversation prints inside the walls as a faint engraving.
 *
 * The room is an ellipse with the two parties at its foci: every front leaving one focus reflects off the
 * wall onto the other, so the word arrives there whole and nowhere else. Everything in the opening is drawn
 * from one render(t), a pure function of t, so any moment can be shown exactly. The living loop after it is
 * Web Animations (ids prefixed "bloom-"); the fronts in the loop follow a WAAPI clock, "bloom-clock". Each
 * breakpoint has its own fixed, seeded layout in design coordinates; the component fits the world to the stage.
 */

export type RoomBreakpoint = "desktop" | "tablet" | "phone";
export const ROOM_INTRO_MS = 9400;
export const ROOM_LOOP_MS = 12000;

export const roomBreakpoint = (width: number): RoomBreakpoint => (width >= 1024 ? "desktop" : width >= 640 ? "tablet" : "phone");

export type Room = {
  W: number;
  H: number;
  render: (t: number, still?: boolean) => void;
  setScale: (k: number) => void;
  living: () => Animation[];
  destroy: () => void;
};

const TAU = Math.PI * 2;
const COL = { ink: "#f4f0e6", mark: "#184335", burg: "#b52336", deep: "#96192a" };

const TL = {
  caps: [
    { in: [200, 700], out: [1750, 2050] },
    { in: [2250, 2750], out: [4500, 4800] },
    { in: [4800, 5250], out: [6300, 6600] },
    { in: [6800, 7300], out: [8450, 8750] },
  ],
  key: [8800, 9400],
  canvasEnd: 5600,
  /* Act III, one verdict after another: c0 stops short, then c2, then c1 closes (to 5760) and the star nods */
  decline: [5000, 5200],
  admit: 5350,
} as const;
const MEAS_OP = 0.8;
const NOD = 0.12;

/* the word, as spoken in the opening (Act I in the open, Act IV in the room) and in the loop */
const OPEN = { te: [600, 720, 840], w: [0.42, 0.22, 0.12] };
const ROOM_WORD = { te: [6900, 7030, 7160], w: [0.45, 0.25, 0.14], kk: [1, 0.6, 0.35], g: 0.9 };
const LOOP_W = [0.36, 0.2];
const LOOP_KK = [0.85, 0.5];
const LOOP_F2 = 1400;
const LOOP_F1 = 6400;

type Layout = {
  W: number;
  H: number;
  frame: "h" | "v";
  cx: number;
  cy: number;
  a: number;
  b: number;
  wallIn: number;
  wallOut: number;
  wallOff: number;
  door: number;
  jamb: number;
  latch: number;
  markH: number;
  ko: number;
  sOff: [number, number];
  coreP: number;
  ringP: number;
  coreA: number;
  ringA: number;
  measR: number;
  Lc: number;
  cW: number;
  wN: number;
  wS: number;
  inN: number;
  e1: number;
  e2: number;
  candN: [number, number];
  candT: number;
  N: number;
  A: number;
  B: number;
  dash: [number, number];
  dashW: number;
  dot: [number, number];
  sp: number;
  engW: number;
  frontW: [number, number, number];
  glintDot: number;
  glintRing: number;
  beadR: number;
  earR: number;
  seed: number;
  pickSeed: number;
};

const LAYOUTS: Record<RoomBreakpoint, Layout> = {
  desktop: {
    W: 1200,
    H: 640,
    frame: "h",
    cx: 600,
    cy: 320,
    a: 300,
    b: 188,
    wallIn: 1.2,
    wallOut: 0.6,
    wallOff: 6,
    door: 48,
    jamb: 6,
    latch: 10,
    markH: 48,
    ko: 29,
    sOff: [14, -60],
    coreP: 4.6,
    ringP: 11,
    coreA: 3.0,
    ringA: 7,
    measR: 13,
    Lc: 9,
    cW: 1.1,
    wN: 32,
    wS: 34,
    inN: 24,
    e1: 90,
    e2: 220,
    candN: [40, 120],
    candT: 60,
    N: 1700,
    A: 575,
    B: 302,
    dash: [3, 8],
    dashW: 1.0,
    dot: [0.7, 1.3],
    sp: 15,
    engW: 0.5,
    frontW: [1.0, 0.8, 0.7],
    glintDot: 1.8,
    glintRing: 5,
    beadR: 2.2,
    earR: 1.8,
    seed: 7,
    pickSeed: 23,
  },
  tablet: {
    W: 900,
    H: 600,
    frame: "h",
    cx: 450,
    cy: 300,
    a: 240,
    b: 152,
    wallIn: 1.1,
    wallOut: 0.6,
    wallOff: 6,
    door: 42,
    jamb: 6,
    latch: 9,
    markH: 42,
    ko: 26,
    sOff: [12, -54],
    coreP: 4.3,
    ringP: 10,
    coreA: 2.8,
    ringA: 6.5,
    measR: 12,
    Lc: 8.5,
    cW: 1.05,
    wN: 28,
    wS: 31,
    inN: 20,
    e1: 78,
    e2: 190,
    candN: [34, 110],
    candT: 60,
    N: 1150,
    A: 430,
    B: 285,
    dash: [3, 7.5],
    dashW: 1.0,
    dot: [0.7, 1.3],
    sp: 15,
    engW: 0.5,
    frontW: [1.0, 0.8, 0.7],
    glintDot: 1.7,
    glintRing: 4.6,
    beadR: 2.1,
    earR: 1.7,
    seed: 13,
    pickSeed: 31,
  },
  phone: {
    W: 390,
    H: 480,
    frame: "v",
    cx: 195,
    cy: 240,
    a: 180,
    b: 124,
    wallIn: 1.0,
    wallOut: 0.55,
    wallOff: 5,
    door: 34,
    jamb: 5,
    latch: 7,
    markH: 34,
    ko: 21,
    sOff: [10, -44],
    coreP: 3.8,
    ringP: 8.5,
    coreA: 2.4,
    ringA: 5.5,
    measR: 10,
    Lc: 7,
    cW: 1.0,
    wN: 22,
    wS: 26,
    inN: 18,
    e1: 66,
    e2: 150,
    candN: [26, 80],
    candT: 40,
    N: 580,
    A: 238,
    B: 188,
    dash: [2.5, 6],
    dashW: 0.95,
    dot: [0.6, 1.2],
    sp: 16,
    engW: 0.45,
    frontW: [0.9, 0.75, 0.65],
    glintDot: 1.5,
    glintRing: 4,
    beadR: 1.8,
    earR: 1.5,
    seed: 29,
    pickSeed: 53,
  },
};

/* ── helpers ─────────────────────────────────────────────────────────────────── */

const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const eOutCubic = (x: number) => 1 - (1 - x) ** 3;
const eInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const eOutBack = (x: number, k = 1.70158) => 1 + (k + 1) * (x - 1) ** 3 + k * (x - 1) ** 2;
const eInOutSine = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2;
const smooth = (x: number) => x * x * (3 - 2 * x);
const bump = (x: number) => Math.sin(Math.PI * clamp(x));
const f2 = (n: number) => Math.round(n * 100) / 100;
const f3 = (n: number) => Math.round(n * 1000) / 1000;
const f4 = (n: number) => Math.round(n * 10000) / 10000;
const deg = (r: number) => (r * 180) / Math.PI;
/** the shortest rotation from a to b, mod π: a dash looks the same either way round */
const shortPi = (a: number, b: number) => {
  let d = (b - a) % Math.PI;
  if (d > Math.PI / 2) d -= Math.PI;
  else if (d < -Math.PI / 2) d += Math.PI;
  return d;
};
const angDist = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const NS = "http://www.w3.org/2000/svg";
function svgEl(tag: string, attrs: Record<string, string | number>, parent?: Element) {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, String(attrs[k]));
  if (parent) parent.appendChild(n);
  return n;
}

type Pt = [number, number];
const dist = (p: Pt, q: Pt) => Math.hypot(p[0] - q[0], p[1] - q[1]);

/** a point along a sampled polyline, by its share s of the whole length */
function alongPoly(poly: Pt[], cum: number[], s: number): Pt {
  const target = clamp(s) * cum[cum.length - 1];
  let lo = 0;
  let hi = cum.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (cum[mid] < target) lo = mid;
    else hi = mid;
  }
  const u = cum[hi] > cum[lo] ? (target - cum[lo]) / (cum[hi] - cum[lo]) : 0;
  return [lerp(poly[lo][0], poly[hi][0], u), lerp(poly[lo][1], poly[hi][1], u)];
}

type Mark = {
  dot: boolean;
  size: number;
  th0: number;
  a0: number;
  d: number;
  J: number;
  w1: number;
  w2: number;
  p1: number;
  p2: number;
  p0: Pt;
  pL: Pt;
  pA: Pt;
  pB: Pt;
  tHit: number;
  tSwing: number;
  tPush: number;
  d1: number;
  d2: number;
  d3: number;
};

type Word = { src: 0 | 1; te: readonly number[]; w: readonly number[]; kk: readonly number[]; g: number };
type Land = { tl: number; ring: number; w: number; pop: number };

/* ── the engine ──────────────────────────────────────────────────────────────── */

export function createRoom(world: HTMLElement, captions: (HTMLElement | null)[], key: HTMLElement | null, bp: RoomBreakpoint): Room {
  const L = LAYOUTS[bp];
  const { W, H, a, b, cx, cy } = L;
  const f = Math.sqrt(a * a - b * b);
  const F1: Pt = [-f, 0];
  const F2: Pt = [f, 0];
  const FOC = [F1, F2];
  const S: Pt = [F1[0] + L.sOff[0], F1[1] + L.sOff[1]];
  const dSF = dist(S, F1);
  const frameRot = L.frame === "v" ? 90 : 0;

  /* the wall: φ runs clockwise from the room's local top */
  const P = (ph: number, ra = a, rb = b): Pt => [ra * Math.sin(ph), -rb * Math.cos(ph)];
  const nrm = (ph: number): Pt => {
    const [x, y] = P(ph);
    const nx = x / (a * a);
    const ny = y / (b * b);
    const m = Math.hypot(nx, ny);
    return [nx / m, ny / m];
  };
  const tan = (ph: number): Pt => {
    const x = a * Math.cos(ph);
    const y = b * Math.sin(ph);
    const m = Math.hypot(x, y);
    return [x / m, y / m];
  };
  const phiD = -0.62;
  const del = L.door / 2 / Math.hypot(a * Math.cos(phiD), b * Math.sin(phiD));
  const phiJ1 = phiD + del;
  const phiJ2 = phiD - del;
  const Dp = P(phiD);
  const J1 = P(phiJ1);
  const J2 = P(phiJ2);
  const nD = nrm(phiD);
  const tD = tan(phiD);
  const thOut = Math.atan2(nD[1], nD[0]);
  const WALK = TAU - 2 * del;

  // arc length from φJ1, clockwise, as a share of the perimeter
  const arcTable = (ra: number, rb: number) => {
    const tbl = new Float64Array(721);
    let prev = P(phiJ1, ra, rb);
    for (let i = 1; i <= 720; i++) {
      const p = P(phiJ1 + (i / 720) * TAU, ra, rb);
      tbl[i] = tbl[i - 1] + dist(p, prev);
      prev = p;
    }
    for (let i = 1; i <= 720; i++) tbl[i] /= tbl[720];
    return tbl;
  };
  const arcIn = arcTable(a, b);
  const arcOut = arcTable(a + L.wallOff, b + L.wallOff);
  const arcFrac = (tbl: Float64Array, ph: number) => {
    const x = clamp(((ph - phiJ1) / TAU) * 720, 0, 720);
    const i = Math.min(719, Math.floor(x));
    return lerp(tbl[i], tbl[i + 1], x - i);
  };

  const phiStar = (t: number) => phiJ1 + WALK * eInOutSine(prog(t, 3250, 4800));
  const tStar = (ph: number) => {
    const x = (((ph - phiJ1) % TAU) + TAU) % TAU;
    const y = clamp(x / WALK);
    return 3250 + (1550 * Math.acos(1 - 2 * y)) / Math.PI;
  };
  const qKey = (t: number) => eInOutCubic(prog(t, 6150, 6450));
  const sWall = (t: number, tbl: Float64Array) => {
    if (t < 3250) return 0;
    if (t <= 4800) return arcFrac(tbl, phiStar(t));
    const s0 = arcFrac(tbl, phiJ1 + WALK);
    return s0 + (1 - s0) * qKey(t);
  };

  /* speeds: the open market's front reaches its farthest mark in 1.1 s; the room's crosses it (2a) in 1.2 s */
  let Dmax = 0;
  for (let i = 0; i < 3600; i++) {
    const th = (i / 3600) * TAU;
    Dmax = Math.max(Dmax, Math.hypot(L.A * Math.cos(th) - F1[0], L.B * Math.sin(th) - F1[1]));
  }
  const vI = Dmax / 1100;
  const v = (2 * a) / 1200;
  const tHear = ROOM_WORD.te[0] + dSF / v;
  const RA = 0.32 * a;
  const Mid: Pt = [(F1[0] + S[0]) / 2, (F1[1] + S[1]) / 2];

  /* ── the market ── */
  const edgeAt = (x: number, y: number) => 1 - smooth(clamp((Math.hypot(x / L.A, y / L.B) - 0.66) / 0.34));
  const settle = (m: Mark) => {
    const [u, w] = m.p0;
    m.tHit = 600 + dist(m.p0, F1) / vI;
    m.d1 = shortPi(m.th0, Math.atan2(F1[1] - w, F1[0] - u));
    m.pL = [F1[0] + (u - F1[0]) * 0.96, F1[1] + (w - F1[1]) * 0.96];
    // the step back from principal and star: area-preserving, so nothing piles up
    const dx = m.pL[0] - Mid[0];
    const dy = m.pL[1] - Mid[1];
    const dd = Math.hypot(dx, dy);
    const kA = dd < 1e-6 ? 0 : Math.sqrt(dd * dd + RA * RA) / dd;
    m.pA = dd < 1e-6 ? [Mid[0], Mid[1] - RA] : [Mid[0] + dx * kA, Mid[1] + dy * kA];
    // the moat: swept out of the room in room-normalised coordinates, area-preserving again
    const nu = m.pA[0] / a;
    const nv = m.pA[1] / b;
    const rho = Math.hypot(nu, nv);
    if (rho < 1e-3) m.pB = [0, -1.16 * b];
    else {
      const kB = Math.sqrt(rho * rho + 1.16 * 1.16) / rho;
      m.pB = [nu * kB * a, nv * kB * b];
    }
    m.tSwing = 2250 + (300 * dist(m.p0, S)) / Dmax;
    m.d2 = shortPi(m.th0 + m.d1, Math.atan2(S[1] - m.pL[1], S[0] - m.pL[0]));
    m.tPush = Math.max(3150, tStar(Math.atan2(m.pA[0] / a, -m.pA[1] / b)) - 150);
    m.d3 = shortPi(m.th0 + m.d1 + m.d2, m.th0);
  };
  const blank = (): Mark => ({ dot: false, size: 0, th0: 0, a0: 0, d: 0, J: 0, w1: 0, w2: 0, p1: 0, p2: 0, p0: [0, 0], pL: [0, 0], pA: [0, 0], pB: [0, 0], tHit: 0, tSwing: 0, tPush: 0, d1: 0, d2: 0, d3: 0 });

  const rand = rng(L.seed);
  const all: Mark[] = [];
  while (all.length < L.N) {
    const u = (rand() * 2 - 1) * L.A;
    const w = (rand() * 2 - 1) * L.B;
    if ((u / L.A) ** 2 + (w / L.B) ** 2 > 1) continue;
    const m = blank();
    m.p0 = [u, w];
    m.dot = rand() < 0.2;
    m.size = m.dot ? lerp(L.dot[0], L.dot[1], rand()) : lerp(L.dash[0], L.dash[1], rand());
    m.th0 = rand() * Math.PI;
    m.a0 = 0.16 + 0.4 * rand() ** 1.2;
    m.d = rand() * 150;
    m.J = lerp(0.8, 2.2, rand());
    m.w1 = lerp(0.0011, 0.0026, rand());
    m.w2 = lerp(0.0011, 0.0026, rand());
    m.p1 = rand() * TAU;
    m.p2 = rand() * TAU;
    settle(m);
    all.push(m);
  }

  // the crowd state of one mark at t, closed form (the canvas and the SVG picks share it)
  const st = { x: 0, y: 0, th: 0, al: 0 };
  const crowd = (m: Mark, t: number) => {
    let x: number;
    let y: number;
    if (t >= m.tPush) {
      const q = eOutCubic(prog(t, m.tPush, m.tPush + 500));
      x = lerp(m.pA[0], m.pB[0], q);
      y = lerp(m.pA[1], m.pB[1], q);
    } else if (t >= 2600) {
      const q = eOutCubic(prog(t, 2600, 3100));
      x = lerp(m.pL[0], m.pA[0], q);
      y = lerp(m.pL[1], m.pA[1], q);
    } else {
      const q = eOutCubic(prog(t, m.tHit, m.tHit + 900));
      x = lerp(m.p0[0], m.pL[0], q);
      y = lerp(m.p0[1], m.pL[1], q);
    }
    const jit = m.J * (1 - smooth(prog(t, 4600, 5600)));
    if (jit > 0) {
      x += jit * Math.sin(m.w1 * t + m.p1);
      y += jit * Math.cos(m.w2 * t + m.p2);
    }
    const qBack = eInOutSine(prog(t, m.tPush + 200, m.tPush + 900));
    st.x = x;
    st.y = y;
    st.th = m.th0 + m.d1 * eOutBack(prog(t, m.tHit, m.tHit + 380), 1.4) + m.d2 * eInOutSine(prog(t, m.tSwing, m.tSwing + 400)) + m.d3 * qBack;
    const h = t < m.tHit ? 1 : 1.3 + 0.6 * Math.exp(-(t - m.tHit) / 250);
    const s = 0.25 * bump(prog(t, m.tSwing, m.tSwing + 400));
    st.al = Math.min(1, m.a0 * eOutCubic(prog(t, m.d, m.d + 350)) * lerp(h + s, 0.72, qBack) * edgeAt(x, y));
    return st;
  };

  /* the picks, drawn in SVG and never on the canvas: chosen by their settled place */
  const prand = rng(L.pickSeed);
  const relD = (m: Mark) => {
    const rx = m.pB[0] - Dp[0];
    const ry = m.pB[1] - Dp[1];
    return { n: rx * nD[0] + ry * nD[1], t: rx * tD[0] + ry * tD[1] };
  };
  const taken = new Set<Mark>();
  const synth = (at: Pt): Mark => {
    const m = blank();
    m.p0 = [at[0], at[1]];
    m.size = lerp(L.dash[0], L.dash[1], 0.3 + 0.5 * prand());
    m.th0 = prand() * Math.PI;
    m.a0 = 0.34 + 0.12 * prand();
    m.d = prand() * 150;
    m.J = lerp(0.8, 2.2, prand());
    m.w1 = lerp(0.0011, 0.0026, prand());
    m.w2 = lerp(0.0011, 0.0026, prand());
    m.p1 = prand() * TAU;
    m.p2 = prand() * TAU;
    settle(m);
    m.pL = [at[0], at[1]];
    m.pA = [at[0], at[1]];
    m.pB = [at[0], at[1]];
    return m;
  };
  const pick = (ok: (m: Mark) => boolean, score: (m: Mark) => number, fallback: Pt) => {
    let best: Mark | null = null;
    let bs = Infinity;
    for (const m of all) {
      if (m.dot || m.a0 < 0.3 || taken.has(m) || !ok(m)) continue;
      const sc = score(m);
      if (sc < bs) {
        bs = sc;
        best = m;
      }
    }
    const m = best ?? synth(fallback);
    taken.add(m);
    return m;
  };
  const spot = (nOff: number, tOff: number): Pt => [Dp[0] + nOff * nD[0] + tOff * tD[0], Dp[1] + nOff * nD[1] + tOff * tD[1]];
  const candMarks = [-L.wS, 0, L.wS].map((tt) =>
    pick(
      (m) => {
        const r = relD(m);
        return r.n >= L.candN[0] && r.n <= L.candN[1] && Math.abs(r.t) <= L.candT;
      },
      (m) => Math.abs(relD(m).t - tt),
      spot((L.candN[0] + L.candN[1]) / 2, tt),
    ),
  );
  const strangerMark = pick(
    (m) => {
      const r = relD(m);
      return r.n >= 45 && r.n <= 70 && Math.abs(r.t) <= 30;
    },
    (m) => {
      const r = relD(m);
      return Math.abs(r.t) + 0.5 * Math.abs(r.n - 57);
    },
    spot(57, 0),
  );
  const glanceMarks = [1.4, 3.0, 4.4].map((phi) =>
    pick(
      (m) => {
        const rho = Math.hypot(m.pB[0] / a, m.pB[1] / b);
        return rho >= 1.25 && rho <= 1.5 && Math.hypot(m.pB[0] / L.A, m.pB[1] / L.B) <= 0.85;
      },
      (m) => angDist(Math.atan2(m.pB[0] / a, -m.pB[1] / b), phi),
      P(phi, a * 1.38, b * 1.38),
    ),
  );
  const marks = all.filter((m) => !taken.has(m));

  /* the counterpart's way in: straight through the door, then a long curve across the room to F2 */
  const W1 = spot(L.wN, 0);
  const E0 = spot(-L.inN, 0);
  const E1 = spot(-L.e1, 0);
  const E2: Pt = [F2[0] - L.e2, 0];
  const path: Pt[] = [];
  for (let i = 0; i < 8; i++) path.push([lerp(W1[0], E0[0], i / 8), lerp(W1[1], E0[1], i / 8)]);
  for (let i = 0; i <= 55; i++) {
    const s = i / 55;
    const r = 1 - s;
    path.push([r * r * r * E0[0] + 3 * r * r * s * E1[0] + 3 * r * s * s * E2[0] + s * s * s * F2[0], r * r * r * E0[1] + 3 * r * r * s * E1[1] + 3 * r * s * s * E2[1] + s * s * s * F2[1]]);
  }
  const cum = [0];
  for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + dist(path[i], path[i - 1]));

  /* ── DOM ── */
  Object.assign(world.style, { width: `${W}px`, height: `${H}px` });

  const canvas = document.createElement("canvas");
  Object.assign(canvas.style, { position: "absolute", left: "0", top: "0", width: `${W}px`, height: `${H}px` });
  world.appendChild(canvas);
  const ctx = canvas.getContext("2d")!;
  let SC = 1;
  let canvasAt = -1;

  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H }, world) as SVGSVGElement;
  Object.assign(svg.style, { position: "absolute", left: "0", top: "0", overflow: "visible" });
  const defs = svgEl("defs", {}, svg);
  const clip = svgEl("clipPath", { id: "vr-room" }, defs);
  svgEl("ellipse", { cx: 0, cy: 0, rx: a - 0.6, ry: b - 0.6 }, clip);
  const gF = svgEl("g", { transform: L.frame === "h" ? `translate(${cx} ${cy})` : `translate(${cx} ${cy}) rotate(90)` }, svg);

  // b. the engraving: two families of concentric hairlines, one about each focus
  const gEng = svgEl("g", { "clip-path": "url(#vr-room)", fill: "none" }, gF);
  const famF1 = svgEl("g", { stroke: COL.mark, "stroke-width": L.engW, opacity: 0.85 }, gEng);
  const famF2 = svgEl("g", { stroke: COL.burg, "stroke-width": L.engW, opacity: 0.85 }, gEng);
  const eng: { el: Element; r: number; peak: number }[] = [];
  const nEng = Math.floor((a + f) / L.sp);
  for (const [fam, F, peak] of [
    [famF1, F1, 0.115],
    [famF2, F2, 0.095],
  ] as const)
    for (let j = 2; j <= nEng; j++) eng.push({ el: svgEl("circle", { cx: f2(F[0]), cy: 0, r: j * L.sp, opacity: 0 }, fam), r: j * L.sp, peak });

  // c. the room's fronts, clipped to the room: three direct, three reflected
  const gRoomFr = svgEl("g", { "clip-path": "url(#vr-room)", fill: "none", stroke: COL.burg }, gF);
  const direct = L.frontW.map((sw) => svgEl("circle", { cx: 0, cy: 0, r: 1, "stroke-width": sw, opacity: 0 }, gRoomFr));
  const reflected = L.frontW.map((sw) => svgEl("circle", { cx: 0, cy: 0, r: 1, "stroke-width": sw, opacity: 0 }, gRoomFr));

  // d. the open market's fronts: they reach as far as the market does and fade out with it (the same falloff as
  // the marks, edgeAt), so no front is ever cut by the stage. The gradient only shapes the mask; it is never painted.
  const fade = svgEl("radialGradient", { id: "vr-open-fade" }, defs);
  for (let i = 0; i <= 8; i++) {
    const s = i / 8;
    svgEl("stop", { offset: f4(0.66 + 0.34 * s), "stop-color": "#fff", "stop-opacity": f3(1 - smooth(s)) }, fade);
  }
  const openMask = svgEl("mask", { id: "vr-open", maskUnits: "userSpaceOnUse", x: -L.A, y: -L.B, width: 2 * L.A, height: 2 * L.B }, defs);
  svgEl("ellipse", { cx: 0, cy: 0, rx: L.A, ry: L.B, fill: "url(#vr-open-fade)" }, openMask);
  const gOpen = svgEl("g", { fill: "none", stroke: COL.burg, mask: "url(#vr-open)", display: "none" }, gF);
  const openFr = L.frontW.map((sw) => svgEl("circle", { cx: f2(F1[0]), cy: 0, r: 1, "stroke-width": sw, opacity: 0 }, gOpen));

  // e. the wall: an inner line and an outer hairline, drawn from the door's far jamb, clockwise
  const gWall = svgEl("g", { fill: "none" }, gF);
  const wallD = (ra: number, rb: number) => {
    const pts = [0, 1, 2, 3].map((k) => P(phiJ1 + (k * TAU) / 3, ra, rb));
    // closed, so the finished wall has a true join at J1 rather than two butt ends meeting
    return `M${f2(pts[0][0])} ${f2(pts[0][1])}` + pts.slice(1).map((p) => `A${ra} ${rb} 0 0 1 ${f2(p[0])} ${f2(p[1])}`).join("") + "Z";
  };
  const wallOut = svgEl("path", { d: wallD(a + L.wallOff, b + L.wallOff), stroke: COL.mark, "stroke-width": L.wallOut, opacity: 0.3, pathLength: 1, "stroke-dasharray": "1 1", "stroke-dashoffset": 1, "stroke-linecap": "butt" }, gWall);
  const wallIn = svgEl("path", { d: wallD(a, b), stroke: COL.mark, "stroke-width": L.wallIn, opacity: 0.72, pathLength: 1, "stroke-dasharray": "1 1", "stroke-dashoffset": 1, "stroke-linecap": "butt" }, gWall);
  const tick = (p: Pt, n: Pt, len: number, attrs: Record<string, string | number>) => svgEl("line", { x1: f2(p[0] - (n[0] * len) / 2), y1: f2(p[1] - (n[1] * len) / 2), x2: f2(p[0] + (n[0] * len) / 2), y2: f2(p[1] + (n[1] * len) / 2), ...attrs }, gWall);
  const jambs = [
    [J1, phiJ1],
    [J2, phiJ2],
  ].map(([p, ph]) => tick(p as Pt, nrm(ph as number), L.jamb, { stroke: COL.mark, "stroke-width": 1, "stroke-linecap": "round", opacity: 0 }));
  const latch = tick(Dp, nD, L.latch, { stroke: COL.burg, "stroke-width": 1.2, "stroke-linecap": "butt", opacity: 0 });

  // f. the glints that run along the wall with the lead front
  const gGlints = svgEl("g", {}, gF);
  const glints = [0, 1].map(() => {
    const g = svgEl("g", { opacity: 0 }, gGlints);
    svgEl("circle", { r: L.glintRing, fill: "none", stroke: COL.burg, "stroke-width": 0.6, opacity: 0.5 }, g);
    svgEl("circle", { r: L.glintDot, fill: COL.burg }, g);
    return g;
  });

  // g. the picked marks: three candidates, three glancers and a stranger
  const gMarks = svgEl("g", {}, gF);
  const ringRot = f2(deg(thOut) + 63);
  const cands = candMarks.map((m, k) => {
    const g = svgEl("g", {}, gMarks);
    const line = svgEl("line", { stroke: COL.mark, "stroke-linecap": "round", opacity: 0 }, g);
    const ring = svgEl("circle", { r: L.measR, fill: "none", stroke: COL.mark, "stroke-width": 1, opacity: 0, pathLength: 1, "stroke-dasharray": "1 1", "stroke-dashoffset": 1, transform: `rotate(${ringRot})` }, g);
    const Wk = spot(L.wN, [-L.wS, 0, L.wS][k]);
    const t0 = 4750 + 50 * k;
    const thBase = crowd(m, t0).th;
    const thD = Math.atan2(Dp[1] - Wk[1], Dp[0] - Wk[0]);
    const dIn = shortPi(thBase, thD);
    const thIn = thBase + dIn;
    const side = k === 0 ? -1 : 1;
    const out: Pt = [Wk[0] + 22 * nD[0] + side * 8 * tD[0], Wk[1] + 22 * nD[1] + side * 8 * tD[1]];
    return { m, k, g, line, ring, Wk, t0, thBase, dIn, thIn, dOut: shortPi(thIn, m.th0), out, aOut: 0.72 * m.a0 * edgeAt(out[0], out[1]) };
  });
  const c1 = cands[1];
  const twin = svgEl("circle", { r: L.measR, fill: "none", stroke: COL.burg, "stroke-width": 0.8, opacity: 0 }, c1.g);
  const cFlash = [0, 1, 2].map(() => svgEl("circle", { r: L.coreA, fill: "none", stroke: COL.burg, "stroke-width": 0.8, opacity: 0 }, c1.g));
  const cCore = svgEl("circle", { r: 0, fill: COL.burg, stroke: COL.ink, "stroke-width": 0.9 }, c1.g);

  const glancers = glanceMarks.map((m) => ({ m, line: svgEl("line", { stroke: COL.mark, "stroke-linecap": "round", "stroke-width": L.dashW, opacity: 0 }, gMarks) }));
  const gStranger = svgEl("g", {}, gMarks);
  const stranger = { m: strangerMark, line: svgEl("line", { stroke: COL.mark, "stroke-linecap": "round", "stroke-width": L.dashW, opacity: 0 }, gStranger) };
  const sRest: Pt = [strangerMark.pB[0], strangerMark.pB[1]];
  const sRing = svgEl("circle", { r: L.measR, fill: "none", stroke: COL.mark, "stroke-width": 1, opacity: 0, pathLength: 1, "stroke-dasharray": "0.65 0.35", transform: `translate(${f2(sRest[0])} ${f2(sRest[1])}) rotate(${ringRot})` }, gStranger);

  // h. the beads: the principal's summons, and (in the loop) Ventrion's word in the principal's ear
  const gBeads = svgEl("g", { fill: COL.burg }, gF);
  const bead = svgEl("circle", { cx: 0, cy: 0, r: L.beadR, opacity: 0 }, gBeads);
  const earBead = svgEl("circle", { cx: 0, cy: 0, r: L.earR, opacity: 0 }, gBeads);
  const dirSF: Pt = [(S[0] - F1[0]) / dSF, (S[1] - F1[1]) / dSF];

  // i. the principal at F1
  const gPrin = svgEl("g", { transform: `translate(${f2(F1[0])} 0)`, opacity: 0 }, gF);
  const pFlash = [0, 1, 2].map(() => svgEl("circle", { r: L.coreP, fill: "none", stroke: COL.burg, "stroke-width": 0.8, opacity: 0 }, gPrin));
  const pRing = svgEl("circle", { r: L.ringP, fill: "none", stroke: COL.burg, "stroke-width": 0.8, opacity: 0.32 }, gPrin);
  const pCore = svgEl("circle", { r: L.coreP, fill: COL.burg, stroke: COL.ink, "stroke-width": 0.9 }, gPrin);

  // j. the star, on its ivory knockout, with the seal rim it draws as the door shuts
  const gStar = svgEl("g", { opacity: 0 }, gF);
  const gStarLoop = svgEl("g", {}, gStar) as SVGGElement;
  svgEl("circle", { r: L.ko, fill: COL.ink }, gStarLoop);
  const rim = svgEl("circle", { r: L.ko, fill: "none", stroke: COL.burg, "stroke-width": 0.9, pathLength: 1, "stroke-dasharray": "1 1", "stroke-dashoffset": 1, transform: "rotate(-90)", opacity: 0.6 }, gStarLoop);
  svgEl("path", { d: MARK_PATH, fill: COL.mark, "fill-rule": "evenodd", transform: `scale(${f4(L.markH / 767)}) translate(-379.5 -383.5)` }, gStarLoop);

  const cache = new WeakMap<Element, Map<string, string>>();
  const setA = (node: Element, name: string, value: string | number) => {
    const s = String(value);
    let m = cache.get(node);
    if (!m) cache.set(node, (m = new Map()));
    if (m.get(name) !== s) {
      m.set(name, s);
      node.setAttribute(name, s);
    }
  };
  const setLine = (el: Element, x: number, y: number, th: number, len: number) => {
    const dx = (Math.cos(th) * len) / 2;
    const dy = (Math.sin(th) * len) / 2;
    setA(el, "x1", f2(x - dx));
    setA(el, "y1", f2(y - dy));
    setA(el, "x2", f2(x + dx));
    setA(el, "y2", f2(y + dy));
  };

  /* ── drawing ── */

  const bucket = new Uint8Array(marks.length);
  const mx = new Float32Array(marks.length);
  const my = new Float32Array(marks.length);
  const mth = new Float32Array(marks.length);
  const counts = new Uint16Array(25);

  function drawCanvas(t: number) {
    // once the market is still (5.6 s) the canvas is a still picture, drawn once
    const tc = Math.min(t, TL.canvasEnd);
    if (tc === canvasAt) return;
    canvasAt = tc;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(SC, 0, 0, SC, SC * cx, SC * cy);
    if (L.frame === "v") ctx.rotate(Math.PI / 2);
    counts.fill(0);
    for (let i = 0; i < marks.length; i++) {
      const s = crowd(marks[i], tc);
      const bk = s.al < 0.01 ? 0 : Math.max(1, Math.min(24, Math.round(s.al * 24)));
      bucket[i] = bk;
      counts[bk]++;
      mx[i] = s.x;
      my[i] = s.y;
      mth[i] = s.th;
    }
    ctx.lineCap = "round";
    ctx.lineWidth = L.dashW;
    ctx.strokeStyle = COL.mark;
    ctx.fillStyle = COL.mark;
    for (let bk = 1; bk <= 24; bk++) {
      if (!counts[bk]) continue;
      ctx.globalAlpha = bk / 24;
      let dots = false;
      ctx.beginPath();
      for (let i = 0; i < marks.length; i++) {
        if (bucket[i] !== bk) continue;
        const m = marks[i];
        if (m.dot) {
          dots = true;
          continue;
        }
        const dx = (Math.cos(mth[i]) * m.size) / 2;
        const dy = (Math.sin(mth[i]) * m.size) / 2;
        ctx.moveTo(mx[i] - dx, my[i] - dy);
        ctx.lineTo(mx[i] + dx, my[i] + dy);
      }
      ctx.stroke();
      if (!dots) continue;
      ctx.beginPath();
      for (let i = 0; i < marks.length; i++) {
        const m = marks[i];
        if (bucket[i] !== bk || !m.dot) continue;
        ctx.moveTo(mx[i] + m.size, my[i]);
        ctx.arc(mx[i], my[i], m.size, 0, TAU);
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /** one word in the room: direct fronts from its source focus, reflected fronts closing on the other, glints on the wall */
  function fronts(wd: Word | null, tt: number) {
    for (let i = 0; i < 3; i++) {
      const on = !!wd && i < wd.te.length;
      const r = on ? v * (tt - wd!.te[i]) : -1;
      if (on && r > 0 && r < a + f) {
        setA(direct[i], "cx", f2(FOC[wd!.src][0]));
        setA(direct[i], "r", f2(r));
        setA(direct[i], "opacity", f3(wd!.w[i] * (1 - r / (a + f)) ** 0.5));
      } else setA(direct[i], "opacity", 0);
      if (on && r >= a - f && r < 2 * a) {
        const R = 2 * a - r;
        setA(reflected[i], "cx", f2(FOC[1 - wd!.src][0]));
        setA(reflected[i], "r", f2(R));
        setA(reflected[i], "opacity", f3(wd!.kk[i] * (0.18 + 0.5 * (1 - R / (a + f)) ** 1.5) * smooth(clamp(R / 12))));
      } else setA(reflected[i], "opacity", 0);
    }
    const r0 = wd ? v * (tt - wd.te[0]) : -1;
    if (wd && r0 >= a - f && r0 <= a + f) {
      const c = ((wd.src === 0 ? 1 : -1) * (r0 - a)) / f;
      const x = a * c;
      const y = b * Math.sqrt(Math.max(0, 1 - c * c));
      const op = f3(wd.g * bump((r0 - a + f) / (2 * f)));
      setA(glints[0], "transform", `translate(${f2(x)} ${f2(-y)})`);
      setA(glints[1], "transform", `translate(${f2(x)} ${f2(y)})`);
      setA(glints[0], "opacity", op);
      setA(glints[1], "opacity", op);
    } else {
      setA(glints[0], "opacity", 0);
      setA(glints[1], "opacity", 0);
    }
  }

  /** a party's core and flash rings: it speaks (pulse), and words land on it (flash ring and pop) */
  function party(core: Element, flash: Element[], t: number, coreR: number, base: number, speak: number[], lands: Land[]) {
    let pulse = 1;
    for (const s of speak) pulse += 0.3 * bump(prog(t, s, s + 300));
    let pop = 0;
    const fq = [-1, -1, -1];
    const fw = [0, 0, 0];
    for (const ld of lands) {
      if (t > ld.tl && t < ld.tl + 550) {
        fq[ld.ring] = (t - ld.tl) / 550;
        fw[ld.ring] = ld.w;
      }
      pop = Math.max(pop, ld.pop * bump(prog(t, ld.tl, ld.tl + 300)));
    }
    for (let i = 0; i < 3; i++) {
      if (fq[i] >= 0) {
        setA(flash[i], "r", f2(lerp(coreR, 4.5 * L.coreP, eOutCubic(fq[i]))));
        setA(flash[i], "opacity", f3(0.55 * (1 - fq[i]) ** 1.3 * fw[i]));
      } else setA(flash[i], "opacity", 0);
    }
    setA(core, "transform", `scale(${f3(base * pulse * (1 + 0.3 * pop))})`);
  }

  const OPEN_LANDS: Land[] = [
    { tl: 6600, ring: 0, w: 1, pop: 0 },
    ...ROOM_WORD.te.map((te, i) => ({ tl: te + 1200, ring: i, w: ROOM_WORD.kk[i], pop: ROOM_WORD.kk[i] })),
  ];
  const ROOM: Word = { src: 0, ...ROOM_WORD };

  function renderMarket(t: number) {
    drawCanvas(t);
    for (const gl of [...glancers, stranger]) {
      const s = crowd(gl.m, t);
      setLine(gl.line, s.x, s.y, s.th, gl.m.size);
      setA(gl.line, "opacity", f3(s.al));
    }
    for (const c of cands) {
      const m = c.m;
      const s = crowd(m, t);
      let x = s.x;
      let y = s.y;
      let th = s.th;
      let al = s.al;
      let len = m.size;
      let sw = L.dashW;
      if (t > c.t0) {
        // step out of the crowd into the moat, and face the door
        const qo = eOutCubic(prog(t, c.t0, c.t0 + 350));
        x = lerp(s.x, c.Wk[0], qo);
        y = lerp(s.y, c.Wk[1], qo);
        th = c.thBase + c.dIn * eInOutSine(prog(t, c.t0, c.t0 + 350));
        al = lerp(s.al, 0.85, qo);
        len = lerp(m.size, L.Lc, qo);
        sw = lerp(L.dashW, L.cW, qo);
      }
      if (c.k !== 1) {
        // declined: the ring stops short, and the mark backs out through its gap into the crowd
        const td = TL.decline[c.k === 0 ? 0 : 1];
        setA(c.ring, "stroke-dashoffset", f3(1 - 0.65 * eOutCubic(prog(t, td, td + 345))));
        setA(c.ring, "opacity", t < td ? 0 : f3(MEAS_OP * (1 - prog(t, td + 400, td + 700))));
        const qb = eOutCubic(prog(t, td + 420, td + 940));
        if (qb > 0) {
          x = lerp(c.Wk[0], c.out[0], qb);
          y = lerp(c.Wk[1], c.out[1], qb);
          th = c.thIn + c.dOut * qb;
          len = lerp(L.Lc, m.size, qb);
          sw = lerp(L.cW, L.dashW, qb);
          al = lerp(0.85, c.aOut, qb);
        }
      } else {
        // admitted: the ring closes, the star nods, and the mark becomes the counterpart
        setA(c.ring, "stroke-dashoffset", f3(1 - eInOutSine(prog(t, TL.admit, 5760))));
        const qx = prog(t, 5760, 5910);
        setA(c.ring, "opacity", t < TL.admit ? 0 : f3(MEAS_OP * (1 - qx)));
        len *= 1 - qx;
        al *= 1 - qx;
        const qe = eOutBack(prog(t, 6600, 7000), 1.4);
        if (t < 6600) {
          setA(twin, "opacity", f3(0.5 * qx));
          setA(twin, "r", f2(lerp(L.measR, L.ringA, eInOutCubic(prog(t, 5760, 6100)))));
        } else {
          setA(twin, "opacity", f3(lerp(0.5, 0.32, qe)));
          setA(twin, "r", f2(lerp(L.ringA, L.ringP, qe)));
        }
        const coreR = t < 6600 ? L.coreA * eOutBack(prog(t, 5760, 5980), 1.6) : lerp(L.coreA, L.coreP, qe);
        setA(cCore, "r", f2(Math.max(0, coreR)));
        party(cCore, cFlash, t, coreR, 1, [], OPEN_LANDS);
        if (t > 5900) [x, y] = alongPoly(path, cum, eInOutCubic(prog(t, 5900, 6600)));
      }
      setA(c.g, "transform", `translate(${f2(x)} ${f2(y)})`);
      setLine(c.line, 0, 0, th, len);
      setA(c.line, "stroke-width", f3(sw));
      setA(c.line, "opacity", f3(al));
    }
  }

  function renderRoom(t: number) {
    // the open market's word (its masked group is only displayed while a front is out)
    let openOn = false;
    OPEN.te.forEach((te, i) => {
      const r = vI * (t - te);
      if (r > 0 && r < Dmax) {
        openOn = true;
        setA(openFr[i], "r", f2(r));
        setA(openFr[i], "opacity", f3(OPEN.w[i] * (1 - r / Dmax) ** 0.8));
      } else setA(openFr[i], "opacity", 0);
    });
    setA(gOpen, "display", openOn ? "inline" : "none");

    // the summons: a bead from the principal's ring to its shoulder, where the star blooms out of it
    if (t > 1950 && t < 2200) {
      const q = eInOutSine(prog(t, 1950, 2150));
      setA(bead, "cx", f2(lerp(F1[0] + L.ringP * dirSF[0], S[0], q)));
      setA(bead, "cy", f2(lerp(F1[1] + L.ringP * dirSF[1], S[1], q)));
      setA(bead, "opacity", f3(prog(t, 1950, 2010) * (1 - prog(t, 2120, 2200))));
    } else setA(bead, "opacity", 0);

    // the principal
    const app = lerp(0.6, 1, eOutBack(prog(t, 120, 520), 1.6));
    setA(gPrin, "opacity", f3(prog(t, 120, 320)));
    setA(pRing, "transform", `scale(${f3(app)})`);
    party(pCore, pFlash, t, L.coreP, app, [600, ROOM_WORD.te[0]], []);

    // the star
    let pos: Pt;
    if (t < 3000) pos = S;
    else if (t < 3250) {
      const q = eInOutCubic(prog(t, 3000, 3250));
      pos = [lerp(S[0], J1[0], q), lerp(S[1], J1[1], q)];
    } else if (t < 4800) pos = P(phiStar(t));
    else if (t < 5000) {
      const q = eInOutCubic(prog(t, 4800, 5000));
      pos = [lerp(J2[0], S[0], q), lerp(J2[1], S[1], q)];
    } else pos = S;
    const qK = qKey(t);
    const sc = (eOutBack(prog(t, 2150, 2500), 1.5) * 0.4 + 0.6) * (1 + NOD * bump(prog(t, 5760, 5980))) * (1 + 0.04 * bump(prog(t, tHear, tHear + 300)));
    setA(gStar, "transform", `translate(${f2(pos[0])} ${f2(pos[1])}) rotate(${f2(90 * qK - frameRot)}) scale(${f3(sc)})`);
    setA(gStar, "opacity", f3(prog(t, 2150, 2350)));
    setA(rim, "stroke-dashoffset", f3(1 - qK));
    setA(rim, "stroke-dasharray", qK >= 1 ? "none" : "1 1");
    setA(rim, "opacity", f3(0.6 + 0.4 * bump(prog(t, tHear - 50, tHear + 350))));

    // the wall, inked behind the star; then the door drawn shut in lockstep with the key
    const hold = bump(prog(t, 6450, 6800));
    setA(gWall, "transform", `scale(${f4(1 - 0.015 * hold)})`);
    const sIn = sWall(t, arcIn);
    const sOut = sWall(t - 80, arcOut);
    setA(wallIn, "stroke-dashoffset", f4(1 - sIn));
    setA(wallOut, "stroke-dashoffset", f4(1 - sOut));
    // once a stroke is whole its dash is dropped, so the closed path joins at J1 instead of two butt ends meeting
    setA(wallIn, "stroke-dasharray", sIn >= 1 - 1e-9 ? "none" : "1 1");
    setA(wallOut, "stroke-dasharray", sOut >= 1 - 1e-9 ? "none" : "1 1");
    setA(wallIn, "opacity", f3(0.72 * (1 + 0.3 * hold)));
    setA(wallOut, "opacity", f3(0.3 * (1 + 0.3 * hold)));
    const jo = f3(0.6 * eOutCubic(prog(t, 4800, 4950)) * (1 - prog(t, 6300, 6450)));
    for (const j of jambs) setA(j, "opacity", jo);
    setA(latch, "transform", `translate(${f2(Dp[0])} ${f2(Dp[1])}) scale(${f3(eOutBack(prog(t, 6450, 6600), 2.2))}) translate(${f2(-Dp[0])} ${f2(-Dp[1])})`);
    setA(latch, "opacity", t < 6450 ? 0 : f3(lerp(0.95, 0.65, eOutCubic(prog(t, 6600, 6900)))));

    // the word in the room
    fronts(ROOM, t);
  }

  let engAt = -1;
  function renderEngraving(t: number) {
    const te = clamp(t, 8099, 9100);
    if (te === engAt) return;
    engAt = te;
    for (const e of eng) {
      const x = e.r / (a + f);
      setA(e.el, "opacity", f4(e.peak * Math.sin(Math.PI * x) ** 0.9 * eOutCubic(prog(te, 8100 + 700 * x, 8100 + 700 * x + 300))));
    }
  }

  function renderCaptions(t: number, still: boolean) {
    TL.caps.forEach((cp, i) => {
      const el = captions[i];
      if (!el) return;
      const ai = still ? 0 : eOutCubic(prog(t, cp.in[0], cp.in[1]));
      const bo = eInOutSine(prog(t, cp.out[0], cp.out[1]));
      el.style.opacity = String(f3(ai * (1 - bo)));
      el.style.transform = `translate3d(0, ${f3((1 - ai) * 14 - bo * 10)}px, 0)`;
    });
    if (key) {
      const ak = still ? 1 : eOutCubic(prog(t, TL.key[0], TL.key[1]));
      key.style.opacity = String(f3(ak));
      key.style.transform = `translate3d(0, ${f3((1 - ak) * 10)}px, 0)`;
    }
  }

  let lastLt = NaN;
  function render(t: number, still = false) {
    lastLt = NaN;
    renderMarket(t);
    renderRoom(t);
    renderEngraving(t);
    renderCaptions(t, still);
  }

  function setScale(k: number) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    SC = Math.min(2, k * dpr);
    canvas.width = Math.round(W * SC);
    canvas.height = Math.round(H * SC);
    canvasAt = -1;
  }

  /* ── the living state ── */

  const F2_WORD: Word = { src: 1, te: [LOOP_F2, LOOP_F2 + 130], w: LOOP_W, kk: LOOP_KK, g: 0.75 };
  const F1_WORD: Word = { src: 0, te: [LOOP_F1, LOOP_F1 + 130], w: LOOP_W, kk: LOOP_KK, g: 0.75 };
  const landsAt = (t0: number): Land[] => LOOP_KK.map((kk, i) => ({ tl: t0 + 130 * i + 1200, ring: i, w: kk, pop: kk }));
  const P_LANDS = landsAt(LOOP_F2);
  const C_LANDS = landsAt(LOOP_F1);
  function loopFx(lt: number) {
    fronts(lt >= LOOP_F2 && lt < LOOP_F2 + 1500 ? F2_WORD : lt >= LOOP_F1 && lt < LOOP_F1 + 1500 ? F1_WORD : null, lt);
    party(pCore, pFlash, lt, L.coreP, 1, [LOOP_F1], P_LANDS);
    party(cCore, cFlash, lt, L.coreP, 1, [LOOP_F2], C_LANDS);
  }

  let raf = 0;
  function living() {
    cancelAnimationFrame(raf);
    const anims: Animation[] = [];
    const run = (el: Element, frames: Keyframe[], opts: KeyframeAnimationOptions, id: string) => {
      const an = el.animate(frames, { duration: ROOM_LOOP_MS, iterations: Infinity, fill: "both", ...opts });
      an.id = `bloom-${id}`;
      anims.push(an);
      return an;
    };
    const at = (ms: number) => f4(ms / ROOM_LOOP_MS);
    // a property at rest, with events: [ms, value, easing of the segment that follows]
    const track = (prop: string, rest: string | number, events: [number, string | number, string?][]): Keyframe[] => [
      { [prop]: rest, offset: 0 },
      ...events.map(([ms, val, easing]) => ({ [prop]: val, offset: at(ms), ...(easing ? { easing } : {}) })),
      { [prop]: rest, offset: 1 },
    ];
    const pulse = (t0: number, dur: number, rest: string | number, peak: string | number): [number, string | number, string?][] => [
      [t0, rest, "ease-in-out"],
      [t0 + dur / 2, peak, "ease-in-out"],
      [t0 + dur, rest],
    ];
    const fillBox = (el: Element) => Object.assign((el as SVGElement).style, { transformBox: "fill-box", transformOrigin: "50% 50%" });

    // the clock the fronts, glints, flash rings and core pulses follow
    const clock = run(gRoomFr, [{ opacity: 1 }, { opacity: 1 }], {}, "clock");

    // Ventrion hears each word first: the reply as it converges on the principal, the principal's word as it leaves
    const hear = [LOOP_F2 + (2 * a - dSF) / v, LOOP_F1 + dSF / v];
    run(rim, track("opacity", 0.6, [...pulse(hear[0] - 50, 400, 0.6, 1), ...pulse(hear[1] - 50, 400, 0.6, 1)]), {}, "seal-hear");
    fillBox(gStarLoop);
    run(gStarLoop, track("transform", "scale(1)", [...pulse(hear[0], 300, "scale(1)", "scale(1.04)"), ...pulse(hear[1], 300, "scale(1)", "scale(1.04)")]), {}, "star-nod");

    // each voice lifts its own family of the engraving while it speaks
    run(famF2, track("opacity", 0.85, pulse(LOOP_F2, 1600, 0.85, 1)), {}, "voice-f2");
    run(famF1, track("opacity", 0.85, pulse(LOOP_F1, 1600, 0.85, 1)), {}, "voice-f1");

    // Ventrion's word in the principal's ear: a bead from the star's rim to the principal's ring, on a slight curve
    const e0: Pt = [S[0] - L.ko * dirSF[0], S[1] - L.ko * dirSF[1]];
    const e2: Pt = [F1[0] + L.ringP * dirSF[0], F1[1] + L.ringP * dirSF[1]];
    const bow = L.frame === "v" ? 5 : 6;
    const e1: Pt = [(e0[0] + e2[0]) / 2 - dirSF[1] * bow, (e0[1] + e2[1]) / 2 + dirSF[0] * bow];
    const beadAt = (x: number): string => {
      const r = 1 - x;
      return `translate(${f2(r * r * e0[0] + 2 * r * x * e1[0] + x * x * e2[0])}px, ${f2(r * r * e0[1] + 2 * r * x * e1[1] + x * x * e2[1])}px)`;
    };
    const earFrames: Keyframe[] = [{ transform: beadAt(0), opacity: 0, offset: 0 }];
    for (let i = 0; i <= 8; i++) {
      const x = i / 8;
      earFrames.push({ transform: beadAt(eInOutSine(x)), opacity: f3(0.9 * bump(x)), offset: at(4300 + 600 * x) });
    }
    earFrames.push({ transform: beadAt(1), opacity: 0, offset: 1 });
    run(earBead, earFrames, {}, "ear-bead");
    run(pRing, track("opacity", 0.32, pulse(4850, 450, 0.32, 0.7)), {}, "ear-ring");

    // a stranger tries the door: it drifts toward it, measures short, and drifts back; the latch glints; the door holds
    const toD: Pt = [Dp[0] - sRest[0], Dp[1] - sRest[1]];
    const dl = Math.hypot(toD[0], toD[1]) || 1;
    const near = `translate(${f2((14 * toD[0]) / dl)}px, ${f2((14 * toD[1]) / dl)}px)`;
    run(
      gStranger,
      track("transform", "translate(0px, 0px)", [
        [8800, "translate(0px, 0px)", "ease-out"],
        [9900, near],
        [10500, near, "ease-in-out"],
        [11800, "translate(0px, 0px)"],
      ]),
      {},
      "stranger",
    );
    run(
      sRing,
      track("opacity", 0, [
        [9900, 0, "ease-out"],
        [10200, 0.55, "ease-in-out"],
        [10600, 0],
      ]),
      {},
      "stranger-ring",
    );
    run(latch, track("opacity", 0.65, pulse(10000, 500, 0.65, 0.95)), {}, "latch");

    // glancers: while words pass, a few heads outside turn to the room, and learn nothing
    glancers.forEach((gl, i) => {
      const s = crowd(gl.m, ROOM_INTRO_MS);
      const turn = f2(deg(shortPi(s.th, Math.atan2(-s.y, -s.x))));
      const t0 = [1500, 4500, 6600][i];
      fillBox(gl.line);
      run(
        gl.line,
        track("transform", "rotate(0deg)", [
          [t0, "rotate(0deg)", "ease-in-out"],
          [t0 + 900, `rotate(${turn}deg)`],
          [t0 + 2300, `rotate(${turn}deg)`, "ease-in-out"],
          [t0 + 3400, "rotate(0deg)"],
        ]),
        {},
        `glance-${i}`,
      );
    });

    // the market outside drifts by a hair
    run(canvas, [{ transform: "translate(0px, 0px)" }, { transform: "translate(1.5px, -1px)" }], { duration: 14000, direction: "alternate", easing: "ease-in-out" }, "market");

    // the clock's own frame loop: idle or unchanged, it does nothing
    lastLt = NaN;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (clock.playState === "idle") return;
      const ct = clock.currentTime;
      if (typeof ct !== "number") return;
      const lt = ((ct % ROOM_LOOP_MS) + ROOM_LOOP_MS) % ROOM_LOOP_MS;
      if (lt === lastLt) return;
      lastLt = lt;
      loopFx(lt);
    };
    raf = requestAnimationFrame(loop);
    return anims;
  }

  function destroy() {
    cancelAnimationFrame(raf);
    world.replaceChildren();
  }

  setScale(1);
  return { W, H, render, setScale, living, destroy };
}
