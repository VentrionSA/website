import { MARK_PATH, MARK_VIEWBOX } from "@/components/brand/logo-paths";

/**
 * The radial bloom behind "About us": the engine RadialBloom.tsx drives.
 *
 *   Act I   (0 – 2.4 s)   Many names: a crowded market presses in on the centre from every side.
 *   Act II  (1.3 – 3.5 s) Ventrion: the star resolves; a fine ring closes in like a sieve. The crowd
 *                         it passes settles back as dust; the few qualified names ride it in, a
 *                         burgundy necklace round the star, which turns a quarter, like a key.
 *   Act III (3.5 – 6.6 s) The bloom: one wave leaves the star and the counterparty world opens behind
 *                         it, branch after branch, each counterpart lit as the wave reaches it.
 *
 * Everything in the opening is drawn from one render(t), so any moment can be shown exactly; the
 * living state after it (lights along the branches, an occasional chord, a little twinkle) is Web
 * Animations on transform and opacity, ids prefixed "bloom-". Each breakpoint has its own fixed,
 * seeded layout in design coordinates; the component scales the whole world to the stage.
 */

export type BloomBreakpoint = "desktop" | "tablet" | "phone";
export const BLOOM_INTRO_MS = 6600;
export const BLOOM_LOOP_MS = 9000;

export const bloomBreakpoint = (width: number): BloomBreakpoint => (width >= 1024 ? "desktop" : width >= 640 ? "tablet" : "phone");

export type Bloom = {
  W: number;
  H: number;
  render: (t: number, still?: boolean) => void;
  setScale: (k: number) => void;
  living: () => Animation[];
  destroy: () => void;
};

const TAU = Math.PI * 2;
const COL = { ink: "#f4f0e6", mark: "#184335", burg: "#b52336", deep: "#96192a", champ: "#f6dcb0" };

const TL = {
  noiseIn: [0, 600],
  press: [0, 2400],
  starIn: [1300, 1950],
  net: [1950, 3380],
  turn: [2500, 3420],
  bloom: 3480,
  wave: 2600,
  pull: [3480, 6200],
  caps: [
    { in: [300, 850], out: [1800, 2100] },
    { in: [2000, 2550], out: [3550, 3850] },
    { in: [3850, 4650], out: [5500, 5900] },
  ],
  key: [5700, 6500],
} as const;
const NET_POW = 1.45;
const WAVE_POW = 1.9;
const LIVE = { mote: 3700, chords: [3300, 7800], chordDraw: 900, chordHold: 1000, chordFade: 800 };

type Layout = {
  W: number;
  H: number;
  seed: number;
  chordSeed: number;
  moteSeed: number;
  disc: number;
  markH: number;
  r0: number;
  g0: number;
  gGrow: number;
  spacing: number;
  spacingGrow: number;
  n0: number;
  core: number[];
  flare: number;
  flash: [number, number];
  edgeW: number;
  noiseArea: number;
  noiseLen: [number, number];
  noiseW: number;
  routes: number;
  dustSpacing: number;
  dustSize: [number, number];
};

const LAYOUTS: Record<BloomBreakpoint, Layout> = {
  desktop: {
    W: 1440,
    H: 680,
    seed: 7,
    chordSeed: 23,
    moteSeed: 17,
    disc: 48,
    markH: 70,
    r0: 120,
    g0: 76,
    gGrow: 1.17,
    spacing: 96,
    spacingGrow: 0.14,
    n0: 7,
    core: [4.4, 3.6, 3.1, 2.7, 2.4, 2.2, 2.0, 1.9, 1.9],
    flare: 13,
    flash: [36, 22],
    edgeW: 0.8,
    noiseArea: 440,
    noiseLen: [3, 9],
    noiseW: 1.1,
    routes: 7,
    dustSpacing: 26,
    dustSize: [1.15, 1.6],
  },
  tablet: {
    W: 1024,
    H: 640,
    seed: 13,
    chordSeed: 31,
    moteSeed: 19,
    disc: 42,
    markH: 62,
    r0: 104,
    g0: 66,
    gGrow: 1.17,
    spacing: 86,
    spacingGrow: 0.14,
    n0: 7,
    core: [4.1, 3.4, 2.9, 2.5, 2.3, 2.1, 2.0, 1.9, 1.9],
    flare: 12,
    flash: [32, 21],
    edgeW: 0.8,
    noiseArea: 380,
    noiseLen: [2.8, 8],
    noiseW: 1.05,
    routes: 6,
    dustSpacing: 22,
    dustSize: [1.1, 1.5],
  },
  phone: {
    W: 390,
    H: 560,
    seed: 29,
    chordSeed: 53,
    moteSeed: 41,
    disc: 36,
    markH: 52,
    r0: 74,
    g0: 46,
    gGrow: 1.17,
    spacing: 60,
    spacingGrow: 0.14,
    n0: 6,
    core: [3.7, 3.0, 2.6, 2.3, 2.1, 2.0, 1.9, 1.8, 1.8],
    flare: 10,
    flash: [22, 16],
    edgeW: 0.8,
    noiseArea: 280,
    noiseLen: [2.5, 6.5],
    noiseW: 1,
    routes: 6,
    dustSpacing: 18,
    dustSize: [1.0, 1.35],
  },
};

/* ── helpers ─────────────────────────────────────────────────────────────────── */

const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const eOutCubic = (x: number) => 1 - (1 - x) ** 3;
const eInCubic = (x: number) => x * x * x;
const eInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const eOutBack = (x: number, k = 1.70158) => 1 + (k + 1) * (x - 1) ** 3 + k * (x - 1) ** 2;
const eInOutSine = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2;
const smooth = (x: number) => x * x * (3 - 2 * x);
const f1 = (n: number) => Math.round(n * 10) / 10;
const f3 = (n: number) => Math.round(n * 1000) / 1000;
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
function div(style: Partial<CSSStyleDeclaration>, parent: Element) {
  const n = document.createElement("div");
  Object.assign(n.style, style);
  parent.appendChild(n);
  return n;
}

type Pt = [number, number];
type Node = { id: number; k: number; a: number; r: number; x: number; y: number; parent: number; kids: number[]; inside: boolean; rnd: number; depth: number };
type Edge = { kind: "spoke" | "branch"; to: number; rp: number; rc: number; inside: boolean; route?: boolean; p: Pt; c1: Pt; c2: Pt; c: Pt; d: string };
type Particle = { a: number; r: number; swirl: number; jit: number; w1: number; w2: number; w3: number; p1: number; p2: number; p3: number; th: number; alpha: number; rest: number; gem: boolean; dot: boolean; size: number; tPass: number; aCatch: number };
type Dust = { x: number; y: number; r: number; size: number; alpha: number; tIgn: number };

/* ── the engine ──────────────────────────────────────────────────────────────── */

export function createBloom(world: HTMLElement, captions: (HTMLElement | null)[], key: HTMLElement | null, bp: BloomBreakpoint): Bloom {
  const L = LAYOUTS[bp];
  const { W, H } = L;
  const cx = W / 2;
  const cy = H / 2;
  const D = Math.hypot(cx, cy);
  const rand = rng(L.seed);
  const polar = (r: number, a: number): Pt => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  const isInside = (x: number, y: number) => x > -60 && x < W + 60 && y > -60 && y < H + 60;

  /* the closing ring, and the press of the crowd */
  const Rs = D * 1.04;
  const Re = L.disc + 9;
  const netR = (t: number) => (t <= TL.net[0] ? Rs : lerp(Rs, Re, 1 - (1 - prog(t, TL.net[0], TL.net[1])) ** NET_POW));
  const kP = (t: number) => 1.22 - 0.36 * eInOutSine(prog(t, TL.press[0], TL.press[1]));

  /* the bloom */
  const R0 = L.disc;
  const Rm = D * 1.08;
  const waveR = (t: number) => {
    if (t < TL.bloom) return -1;
    const x = clamp((t - TL.bloom) / TL.wave);
    return R0 + (Rm - R0) * (1 - (1 - x) ** WAVE_POW);
  };
  const igniteAt = (r: number) => {
    const y = (r - R0) / (Rm - R0);
    if (y >= 1) return Infinity;
    return TL.bloom + TL.wave * (1 - (1 - y) ** (1 / WAVE_POW));
  };

  /* rings of counterparts, each a little wider apart than the last, until past the frame */
  const rings: number[] = [];
  for (let r = L.r0, gap = L.g0; ; r += gap, gap *= L.gGrow) {
    rings.push(r);
    if (r >= D * 1.08) break;
  }
  const nodes: Node[] = [];
  const byRing: Node[][] = [];
  rings.forEach((rk, k) => {
    const n = k === 0 ? L.n0 : Math.round((TAU * rk) / (L.spacing * (1 + L.spacingGrow * k)));
    const off = k * 2.39996 + rand() * 0.3;
    const list: Node[] = [];
    for (let i = 0; i < n; i++) {
      const a = off + ((i + (rand() - 0.5) * 0.6) * TAU) / n;
      const rr = rk * (1 + (rand() - 0.5) * (k === 0 ? 0.04 : 0.1));
      const [x, y] = polar(rr, a);
      const node: Node = { id: nodes.length, k, a, r: rr, x, y, parent: -1, kids: [], inside: isInside(x, y), rnd: rand(), depth: 0 };
      nodes.push(node);
      list.push(node);
    }
    byRing.push(list);
  });

  // branches leave each counterpart straight outward and arrive straight outward: a bloom, not a web
  const branch = (rp: number, ap: number, rc: number, ac: number) => {
    const p = polar(rp, ap);
    const rm = (rp + rc) / 2;
    const c1 = polar(rm, ap);
    const c2 = polar(rm, ac);
    const c = polar(rc, ac);
    return { p, c1, c2, c, d: `M${f1(p[0])} ${f1(p[1])}C${f1(c1[0])} ${f1(c1[1])} ${f1(c2[0])} ${f1(c2[1])} ${f1(c[0])} ${f1(c[1])}` };
  };
  const edges: Edge[] = [];
  for (let k = 0; k < rings.length; k++) {
    for (const n of byRing[k]) {
      if (k === 0) {
        edges.push({ kind: "spoke", to: n.id, rp: L.disc + 1, rc: n.r, inside: true, ...branch(L.disc + 1, n.a, n.r, n.a) });
        continue;
      }
      let best = byRing[k - 1][0];
      for (const p of byRing[k - 1]) if (angDist(p.a, n.a) < angDist(best.a, n.a)) best = p;
      n.parent = best.id;
      best.kids.push(n.id);
      // children fan out round their parent's ray: a bloom opening, not threads wandering sideways
      n.a = best.a + Math.atan2(Math.sin(n.a - best.a), Math.cos(n.a - best.a)) * 0.55;
      [n.x, n.y] = polar(n.r, n.a);
      n.inside = isInside(n.x, n.y);
      edges.push({ kind: "branch", to: n.id, rp: best.r, rc: n.r, inside: best.inside || n.inside, ...branch(best.r, best.a, n.r, n.a) });
    }
  }

  /* routes for the living lights: star → a first-ring counterpart → outward, off the edge */
  for (let i = nodes.length - 1; i >= 0; i--) {
    const n = nodes[i];
    n.depth = 0;
    for (const c of n.kids) n.depth = Math.max(n.depth, nodes[c].depth + 1);
  }
  const edgeTo = new Map(edges.map((e) => [e.to, e]));
  const routes = byRing[0].slice(0, L.routes).map((s0) => {
    const segs = [edgeTo.get(s0.id)!];
    let cur = s0;
    while (cur.kids.length) {
      const next = cur.kids.map((id) => nodes[id]).sort((a, b) => b.depth - a.depth || a.rnd - b.rnd)[0];
      segs.push(edgeTo.get(next.id)!);
      cur = next;
    }
    segs.forEach((e) => (e.route = true));
    const pts: [number, number, number][] = [];
    let len = 0;
    let last: Pt | null = null;
    for (const e of segs) {
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const v = 1 - u;
        const x = v * v * v * e.p[0] + 3 * v * v * u * e.c1[0] + 3 * v * u * u * e.c2[0] + u * u * u * e.c[0];
        const y = v * v * v * e.p[1] + 3 * v * v * u * e.c1[1] + 3 * v * u * u * e.c2[1] + u * u * u * e.c[1];
        if (last) len += Math.hypot(x - last[0], y - last[1]);
        pts.push([x, y, len]);
        last = [x, y];
      }
    }
    return { pts, len };
  });
  const along = (rt: (typeof routes)[number], f: number): Pt => {
    const target = f * rt.len;
    const pts = rt.pts;
    let lo = 0;
    let hi = pts.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (pts[mid][2] < target) lo = mid;
      else hi = mid;
    }
    const a = pts[lo];
    const b = pts[hi];
    const u = b[2] > a[2] ? (target - a[2]) / (b[2] - a[2]) : 0;
    return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  };

  /* the wider world: many more counterparts along each ring, with no lines of their own */
  const dust: Dust[] = [];
  for (let k = 1; k < rings.length - 1; k++) {
    const rk = rings[k];
    const n = Math.round((TAU * rk) / (L.dustSpacing * (1 + 0.08 * k)));
    for (let i = 0; i < n; i++) {
      const a = ((i + (rand() - 0.5) * 0.7) * TAU) / n + k * 0.7;
      const rr = rk * (1 + (rand() - 0.5) * 0.035);
      const [x, y] = polar(rr, a);
      if (x < -10 || x > W + 10 || y < -10 || y > H + 10) continue;
      if (byRing[k].some((nd) => Math.hypot(nd.x - x, nd.y - y) < 10)) continue;
      dust.push({ x, y, r: rr, size: L.dustSize[0] + rand() * (L.dustSize[1] - L.dustSize[0]), alpha: lerp(0.34, 0.18, k / rings.length) * (0.75 + rand() * 0.5), tIgn: igniteAt(rr) });
    }
  }

  /* chords: two counterparts on the same ring, facilitated; a fine arc that follows the ring outward */
  const cr = rng(L.chordSeed);
  const pool = nodes.filter((n) => n.inside && n.k >= 1 && n.k <= 2 && n.y > H * 0.14 && n.y < H * 0.86 && n.x > 24 && n.x < W - 24);
  const chords: { a: Node; b: Node; start: number; d: string }[] = [];
  for (let j = 0; j < LIVE.chords.length && pool.length > 4; j++) {
    const want = (j / LIVE.chords.length) * TAU + 0.9;
    const cand = pool.filter((n) => angDist(n.a, want) < 1.0).sort(() => cr() - 0.5);
    let pick: [Node, Node] | null = null;
    for (const a of cand) {
      const sib = byRing[a.k].filter((n) => n !== a && n.inside && pool.includes(n));
      const b = sib.sort((p, q) => Math.abs(angDist(p.a, a.a) - 0.5) - Math.abs(angDist(q.a, a.a) - 0.5))[0];
      if (!b || angDist(b.a, a.a) < 0.3 || angDist(b.a, a.a) > 0.8) continue;
      const dd = Math.atan2(Math.sin(b.a - a.a), Math.cos(b.a - a.a));
      const qq = polar(((a.r + b.r) / 2 / Math.cos(Math.abs(dd) / 2)) * 1.07, a.a + dd / 2);
      let clear = true;
      for (let i = 1; i < 20 && clear; i++) {
        const u = i / 20;
        const v = 1 - u;
        const x = v * v * a.x + 2 * v * u * qq[0] + u * u * b.x;
        const y = v * v * a.y + 2 * v * u * qq[1] + u * u * b.y;
        for (const n of nodes) if (n !== a && n !== b && n.inside && Math.hypot(n.x - x, n.y - y) < 16) clear = false;
      }
      if (clear) {
        pick = [a, b];
        break;
      }
    }
    if (!pick) continue;
    const [a, b] = pick;
    const da = Math.atan2(Math.sin(b.a - a.a), Math.cos(b.a - a.a));
    const q = polar(((a.r + b.r) / 2 / Math.cos(Math.abs(da) / 2)) * 1.07, a.a + da / 2);
    chords.push({ a, b, start: LIVE.chords[j], d: `M${f1(a.x)} ${f1(a.y)}Q${f1(q[0])} ${f1(q[1])} ${f1(b.x)} ${f1(b.y)}` });
  }

  /* the crowded market: many small marks, densest close in, pressing on the centre */
  const angleAt = (p: Particle, t: number) => p.a + (p.swirl * t) / 1000 + 0.05 * Math.sin(t * 0.0007 + p.p3);
  const rin = (L.disc * 1.45) / 0.86;
  const rmax = D * 1.15;
  const crowd: Particle[] = [];
  const gems: Particle[] = [];
  const N = Math.round((W * H) / L.noiseArea);
  for (let i = 0; i < N; i++) {
    const rn = rin + (rmax - rin) * rand() ** 1.7;
    const kind = rand();
    const p: Particle = {
      a: rand() * TAU,
      r: rn,
      swirl: (rand() - 0.5) * 0.14,
      jit: 1.2 + rand() * 2.6,
      w1: 0.0012 + rand() * 0.0035,
      w2: 0.0012 + rand() * 0.0035,
      w3: 0.002 + rand() * 0.004,
      p1: rand() * TAU,
      p2: rand() * TAU,
      p3: rand() * TAU,
      th: rand() * Math.PI,
      alpha: (0.16 + 0.5 * rand() ** 1.2) * lerp(1, 0.5, clamp((rn - rin) / (D * 0.8))),
      // at rest the crowd stays as dust, thinned close to the star so the network's heart stays clear
      rest: (0.1 + 0.08 * rand()) * lerp(0.18, 1, smooth(clamp((rn - rin) / (D * 0.55)))),
      gem: kind < 0.018,
      dot: kind >= 0.018 && kind < 0.26,
      size: 0,
      tPass: 0,
      aCatch: 0,
    };
    p.size = p.gem ? 1.7 + rand() * 0.6 : p.dot ? 0.7 + rand() * 0.8 : L.noiseLen[0] + rand() * (L.noiseLen[1] - L.noiseLen[0]);
    // the moment the closing ring reaches it
    let lo: number = TL.net[0];
    let hi: number = TL.net[1];
    if (netR(lo) <= p.r * kP(lo)) hi = lo;
    else
      for (let it = 0; it < 22; it++) {
        const mid = (lo + hi) / 2;
        if (netR(mid) > p.r * kP(mid)) lo = mid;
        else hi = mid;
      }
    p.tPass = hi;
    if (p.gem) {
      p.aCatch = angleAt(p, p.tPass);
      gems.push(p);
    } else crowd.push(p);
  }

  /* ── DOM ── */
  Object.assign(world.style, { width: `${W}px`, height: `${H}px` });
  const glow = div({ position: "absolute", left: `${cx}px`, top: `${cy}px`, width: "0", height: "0" }, world);
  const disc = (rad: number) => ({ position: "absolute", left: `${-rad}px`, top: `${-rad}px`, width: `${2 * rad}px`, height: `${2 * rad}px`, borderRadius: "50%" });
  const halo = div({ ...disc(L.disc * 2.7), background: "radial-gradient(circle closest-side, rgba(246,220,176,.9) 0%, rgba(246,220,176,.5) 38%, rgba(246,220,176,0) 100%)", opacity: "0" }, glow);
  const flash = div({ ...disc(L.disc * (bp === "phone" ? 5.4 : 6.2)), background: "radial-gradient(circle closest-side, rgba(246,220,176,.95) 0%, rgba(246,220,176,.5) 46%, rgba(246,220,176,0) 100%)", opacity: "0" }, glow);

  const canvas = document.createElement("canvas");
  Object.assign(canvas.style, { position: "absolute", left: "0", top: "0", width: `${W}px`, height: `${H}px` });
  world.appendChild(canvas);
  const ctx = canvas.getContext("2d")!;
  let S = 1;
  let canvasAt = -1;

  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H }, world) as SVGSVGElement;
  Object.assign(svg.style, { position: "absolute", left: "0", top: "0", overflow: "visible" });

  const star = div({ position: "absolute", left: `${cx}px`, top: `${cy}px`, width: "0", height: "0" }, world);
  const discEl = div({ ...disc(L.disc), background: "#f6f1e6", boxShadow: "0 0 0 1px rgba(24,67,53,.26), 0 0 0 7px rgba(244,240,230,.6), 0 10px 30px -12px rgba(18,59,48,.28)", opacity: "0" }, star);
  // the light behind the star's cut-outs, which glows from within at the burst
  const inner = div({ ...disc(L.markH * 0.5), background: "radial-gradient(circle closest-side, rgba(246,220,176,1) 0%, rgba(246,220,176,.75) 45%, rgba(246,220,176,0) 100%)", opacity: "0" }, star);
  const mw = (L.markH * 759) / 767;
  const markSvg = svgEl("svg", { viewBox: MARK_VIEWBOX }, star) as SVGSVGElement;
  Object.assign(markSvg.style, { position: "absolute", width: `${mw}px`, height: `${L.markH}px`, left: `${-mw / 2}px`, top: `${-L.markH / 2}px`, overflow: "visible", opacity: "0" });
  svgEl("path", { d: MARK_PATH, fill: COL.mark, "fill-rule": "evenodd" }, markSvg);

  const beads = div({ position: "absolute", left: "0", top: "0", width: `${W}px`, height: `${H}px` }, world);

  const defs = svgEl("defs", {}, svg);
  const radial = (id: string, stops: [number, string, number][], attrs: Record<string, string | number> = {}) => {
    const gr = svgEl("radialGradient", { id, ...attrs }, defs);
    for (const [o, c, a] of stops) svgEl("stop", { offset: o, "stop-color": c, "stop-opacity": a }, gr);
  };
  const uid = `bloom-${bp}`;
  radial(`${uid}-halo`, [
    [0, COL.champ, 0.95],
    [0.45, COL.champ, 0.5],
    [1, COL.champ, 0],
  ]);
  // the branches fade with distance from Ventrion: firm near the star, airy at the edges
  radial(
    `${uid}-edge`,
    [
      [0, COL.mark, 0.46],
      [0.2, COL.mark, 0.38],
      [0.45, COL.mark, 0.25],
      [0.75, COL.mark, 0.14],
      [1, COL.mark, 0.08],
    ],
    { gradientUnits: "userSpaceOnUse", cx, cy, r: f1(D * 1.05) },
  );
  // Ventrion's own threads, carried out towards the edge of the world
  radial(
    `${uid}-route`,
    [
      [0, COL.deep, 0.7],
      [0.28, COL.deep, 0.6],
      [0.62, COL.deep, 0.38],
      [1, COL.deep, 0.2],
    ],
    { gradientUnits: "userSpaceOnUse", cx, cy, r: f1(D * 1.05) },
  );

  const gNet = svgEl("g", { fill: "none" }, svg);
  const gBloom = svgEl("g", {}, svg);
  const gLines = svgEl("g", { fill: "none", "stroke-linecap": "round" }, gBloom);
  const gChords = svgEl("g", { fill: "none", "stroke-linecap": "round" }, gBloom);
  const gFronts = svgEl("g", { fill: "none" }, gBloom);
  const gHalos = svgEl("g", {}, gBloom);
  const gNodes = svgEl("g", {}, gBloom);

  const net = {
    wide: svgEl("circle", { cx, cy, r: 1, stroke: COL.champ, "stroke-width": 34, opacity: 0 }, gNet),
    soft: svgEl("circle", { cx, cy, r: 1, stroke: COL.champ, "stroke-width": 12, opacity: 0 }, gNet),
    line: svgEl("circle", { cx, cy, r: 1, stroke: COL.burg, "stroke-width": 1.2, opacity: 0 }, gNet),
  };

  const edgeEls = edges
    .filter((e) => e.inside)
    .sort((a, b) => Number(a.kind === "spoke" || !!a.route) - Number(b.kind === "spoke" || !!b.route))
    .map((e) => {
      const red = e.kind === "spoke" || !!e.route;
      const el = svgEl(
        "path",
        {
          d: e.d,
          pathLength: 1,
          "stroke-dasharray": "1 2",
          "stroke-dashoffset": 1,
          stroke: red ? `url(#${uid}-route)` : `url(#${uid}-edge)`,
          "stroke-width": f3(L.edgeW * (e.kind === "spoke" ? 1.15 : red ? 0.95 : 0.9)),
        },
        gLines,
      );
      return { el, rp: e.rp, rc: e.rc };
    });

  const ring = (attrs: Record<string, string | number>) => svgEl("circle", { cx, cy, r: 1, opacity: 0, ...attrs }, gFronts);
  const front = { line: ring({ stroke: COL.burg, "stroke-width": 1 }), e1: ring({ stroke: COL.burg, "stroke-width": 0.8 }), e2: ring({ stroke: COL.mark, "stroke-width": 0.7 }) };

  const chordEls = chords.map((c) => ({ ...c, el: svgEl("path", { d: c.d, stroke: COL.deep, "stroke-opacity": 0.65, "stroke-width": 0.9, opacity: 0 }, gChords) }));

  // each counterpart: a grey candidate dot, its burgundy core (the two cross-fade), the hairline
  // flash ring of the moment it lights, and a champagne halo that flares and settles
  const nodeEls = nodes
    .filter((n) => n.inside)
    .map((n) => {
      const core = L.core[Math.min(n.k, L.core.length - 1)];
      const halo = svgEl("circle", { cx: f1(n.x), cy: f1(n.y), r: f1(L.flare * Math.max(0.6, 1 - 0.06 * n.k)), fill: `url(#${uid}-halo)`, opacity: 0 }, gHalos);
      const flashRing = svgEl("circle", { cx: f1(n.x), cy: f1(n.y), r: f3(core), fill: "none", stroke: COL.burg, "stroke-width": 0.75, opacity: 0 }, gHalos);
      const grey = svgEl("circle", { cx: f1(n.x), cy: f1(n.y), r: f3(core * 0.8), fill: COL.mark, opacity: 0 }, gNodes);
      const g = svgEl("g", { opacity: 0 }, gNodes);
      if (n.k <= 1) svgEl("circle", { r: f1(core * 2.4), fill: "none", stroke: COL.burg, "stroke-opacity": 0.3, "stroke-width": 0.8 }, g);
      svgEl("circle", { r: f3(core), fill: COL.burg, stroke: COL.ink, "stroke-width": 0.9 }, g);
      const restHalo = n.k === 0 ? 0.3 : n.k === 1 ? 0.14 : 0;
      const flashR = lerp(L.flash[0], L.flash[1], clamp(n.k / 4));
      return { n, halo, flashRing, grey, g, core, flashR, restHalo, op: Math.max(0.55, 1 - 0.06 * n.k), tIgn: igniteAt(n.r) };
    });
  const nodeById = new Map(nodeEls.map((ne) => [ne.n.id, ne]));

  const cache: Record<string, string> = {};
  const setA = (keyName: string, node: Element, name: string, value: string | number) => {
    const v = String(value);
    if (cache[keyName] !== v) {
      cache[keyName] = v;
      node.setAttribute(name, v);
    }
  };

  /* ── drawing ── */

  function drawCrowd(t: number) {
    const fin = eOutCubic(prog(t, TL.noiseIn[0], TL.noiseIn[1]));
    ctx.lineCap = "round";
    ctx.strokeStyle = COL.mark;
    ctx.fillStyle = COL.mark;
    ctx.lineWidth = L.noiseW;
    for (const p of crowd) {
      let a = p.alpha * fin;
      let push = 0;
      let sink = 0;
      let tt = t;
      if (t >= p.tPass) {
        // passed by the ring: a brief catch of light, then it slows and settles back as dust
        const q = clamp((t - p.tPass) / 700);
        const e = eOutCubic(q);
        a = lerp(p.alpha * (1 + 1.3 * Math.exp(-q * 8)), p.rest, e);
        push = 14 * e;
        sink = 5 * e;
        tt = p.tPass + 350 * (1 - (1 - q) ** 2);
      }
      if (a < 0.004) continue;
      const ang = angleAt(p, tt);
      const r = p.r * kP(tt) + push;
      const x = cx + r * Math.sin(ang) + p.jit * Math.sin(tt * p.w1 + p.p1);
      const y = cy - r * Math.cos(ang) + p.jit * Math.cos(tt * p.w2 + p.p2) + sink;
      ctx.globalAlpha = a > 1 ? 1 : a;
      ctx.beginPath();
      if (p.dot) {
        ctx.arc(x, y, p.size, 0, TAU);
        ctx.fill();
      } else {
        const th = p.th + 0.5 * Math.sin(tt * p.w3 + p.p3);
        const dx = (Math.cos(th) * p.size) / 2;
        const dy = (Math.sin(th) * p.size) / 2;
        ctx.moveTo(x - dx, y - dy);
        ctx.lineTo(x + dx, y + dy);
        ctx.stroke();
      }
    }

    // the few that qualify: burgundy in the crowd; caught by the ring, they ride it in
    ctx.fillStyle = COL.burg;
    for (const p of gems) {
      if (t > TL.bloom) break;
      let x: number;
      let y: number;
      let alpha = 0.78 * fin;
      let rad = p.size;
      if (t < p.tPass) {
        const ang = angleAt(p, t);
        const r = p.r * kP(t);
        x = cx + r * Math.sin(ang) + p.jit * Math.sin(t * p.w1 + p.p1);
        y = cy - r * Math.cos(ang) + p.jit * Math.cos(t * p.w2 + p.p2);
      } else {
        const caught = clamp((t - p.tPass) / 240);
        alpha = lerp(0.78, 1, caught);
        rad = p.size * (1 + 0.35 * caught);
        let r = netR(t);
        if (t > TL.net[1]) {
          const q = eInCubic(prog(t, TL.net[1], TL.bloom));
          r = lerp(Re, L.disc * 0.3, q);
          alpha *= 1 - q;
        }
        x = cx + r * Math.sin(p.aCatch);
        y = cy - r * Math.cos(p.aCatch);
        ctx.globalAlpha = 0.12 * alpha;
        ctx.fillStyle = COL.champ;
        ctx.beginPath();
        ctx.arc(x, y, rad * 2.8, 0, TAU);
        ctx.fill();
        ctx.fillStyle = COL.burg;
      }
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawDust(t: number, k: number) {
    ctx.save();
    ctx.translate(cx * (1 - k), cy * (1 - k));
    ctx.scale(k, k);
    for (const d of dust) {
      const tau = t - d.tIgn;
      if (tau < 0) continue;
      let a = d.alpha;
      let size = d.size;
      if (tau < 650) {
        // the moment it lights: a little warm light, then it settles
        const q = tau / 650;
        ctx.globalAlpha = 0.5 * (1 - q);
        ctx.fillStyle = COL.champ;
        ctx.beginPath();
        ctx.arc(d.x, d.y, size * (2.4 + 3 * q), 0, TAU);
        ctx.fill();
        a = lerp(0.9, d.alpha, eOutCubic(q));
        size *= 1 + 0.7 * (1 - q);
      }
      ctx.globalAlpha = a > 1 ? 1 : a;
      ctx.fillStyle = COL.burg;
      ctx.beginPath();
      ctx.arc(d.x, d.y, size, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawCanvas(t: number, k: number) {
    // once everything on it has settled the canvas is a still picture, drawn once
    const at = t >= BLOOM_INTRO_MS ? BLOOM_INTRO_MS : t;
    if (at === canvasAt) return;
    canvasAt = at;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(S, 0, 0, S, 0, 0);
    drawCrowd(at);
    if (at >= TL.bloom) drawDust(at, k);
  }

  function renderNet(t: number) {
    const R = netR(t);
    const on = t >= TL.net[0] && t <= TL.net[1] + 60 ? clamp((R - L.disc) / 14) * clamp((t - TL.net[0]) / 120) : 0;
    setA("netOn", net.line, "opacity", f3(0.85 * on));
    setA("netSoft", net.soft, "opacity", f3(0.3 * on));
    setA("netWide", net.wide, "opacity", f3(0.15 * on));
    if (on > 0) {
      net.line.setAttribute("r", String(f1(R)));
      net.soft.setAttribute("r", String(f1(R + 6)));
      net.wide.setAttribute("r", String(f1(R + 17)));
    }
  }

  function renderStar(t: number) {
    const appear = prog(t, TL.starIn[0], TL.starIn[1]);
    const ap = eOutBack(appear, 1.5);
    const base = lerp(0.58, 1, ap);
    const fade = eOutCubic(prog(t, 0, 500));
    const inhale = eInOutSine(prog(t, TL.net[1] - 500, TL.bloom));
    const sc = t < TL.bloom ? base * (1 - 0.07 * inhale) : lerp(0.93, 1, eOutBack(prog(t, TL.bloom, TL.bloom + 700), 2.6));
    const rot = 90 * eInOutCubic(prog(t, TL.turn[0], TL.turn[1]));
    markSvg.style.transform = `rotate(${f3(rot)}deg) scale(${f3(sc)})`;
    markSvg.style.opacity = String(f3(lerp(0.5, 1, clamp(ap)) * fade));
    discEl.style.transform = `scale(${f3(lerp(0.55, 1, ap) * (t < TL.bloom ? 1 - 0.04 * inhale : 1))})`;
    discEl.style.opacity = String(f3(clamp(appear * 1.6)));

    // the warm light beneath the star: it gathers as the ring closes, then settles
    let h = 0.5 * eOutCubic(appear) + 0.45 * inhale;
    if (t >= TL.bloom) h = lerp(0.95, 0.55, eInOutSine(prog(t, TL.bloom, TL.bloom + 1400)));
    halo.style.opacity = String(f3(clamp(h)));
    halo.style.transform = `scale(${f3(0.9 + 0.2 * clamp(h))})`;

    const tau = t - TL.bloom;
    if (tau >= 0) {
      const x = clamp(tau / 1300);
      flash.style.opacity = String(f3(Math.min(1, tau / 70) * lerp(1, 0.3, eOutCubic(x))));
      flash.style.transform = `scale(${f3(lerp(0.12, 1.2, eOutCubic(clamp(tau / 1100))))})`;
      // the cut-outs glow from within for a moment, then settle
      const glowIn = clamp(tau / 120);
      const glowOut = eInOutSine(prog(tau, 450, 1100));
      inner.style.opacity = String(f3(glowIn * lerp(1, 0.14, glowOut)));
    } else {
      flash.style.opacity = "0";
      inner.style.opacity = "0";
    }
  }

  function renderNetwork(t: number, k: number) {
    const Rf = waveR(t);
    const done = t >= TL.bloom + TL.wave;
    setA("pull", gBloom, "transform", k === 1 ? "" : `translate(${f1(cx)} ${f1(cy)}) scale(${f3(k)}) translate(${f1(-cx)} ${f1(-cy)})`);

    edgeEls.forEach((e, i) => {
      const v = Rf < 0 ? 0 : done ? 1 : clamp((Rf - e.rp) / (e.rc - e.rp));
      setA(`edge${i}`, e.el, "stroke-dashoffset", f3(1 - v));
    });

    nodeEls.forEach((ne, i) => {
      const tau = t - ne.tIgn;
      const greyOp = tau < -300 ? 0 : tau < 0 ? 0.5 * ((tau + 300) / 300) : 0.5 * (1 - clamp(tau / 260));
      setA(`grey${i}`, ne.grey, "opacity", f3(greyOp));
      if (tau < 0) {
        setA(`nop${i}`, ne.g, "opacity", 0);
        setA(`hop${i}`, ne.halo, "opacity", 0);
        setA(`rop${i}`, ne.flashRing, "opacity", 0);
        return;
      }
      const { x, y } = ne.n;
      const pop = tau < 360 ? eOutBack(tau / 360, 2.6) : 1;
      setA(`nop${i}`, ne.g, "opacity", f3(ne.op * clamp(tau / 120)));
      setA(`ntf${i}`, ne.g, "transform", `translate(${f1(x)} ${f1(y)}) scale(${f3(pop)})`);
      const fr = clamp(tau / 650);
      setA(`rop${i}`, ne.flashRing, "opacity", f3(fr >= 1 ? 0 : 0.45 * (1 - fr) ** 1.3));
      if (fr < 1) setA(`rr${i}`, ne.flashRing, "r", f1(lerp(ne.core, ne.flashR, eOutCubic(fr))));
      const hq = clamp(tau / 850);
      setA(`hop${i}`, ne.halo, "opacity", f3(lerp(0.9, ne.restHalo, eOutCubic(hq))));
      setA(`htf${i}`, ne.halo, "transform", hq >= 1 ? "" : `translate(${f1(x)} ${f1(y)}) scale(${f3(0.6 + 0.4 * eOutCubic(hq))}) translate(${f1(-x)} ${f1(-y)})`);
    });

    // the opening wave and its echoes: soft, and gone before it grows large
    const fadeR = (R: number) => clamp(1 - (R - D * 0.32) / (D * 0.42));
    if (Rf >= 0 && !done) {
      const x = clamp((t - TL.bloom) / TL.wave);
      front.line.setAttribute("r", String(f1(Rf)));
      front.line.setAttribute("opacity", String(f3(0.42 * (1 - x) ** 0.6 * fadeR(Rf) ** 1.5)));
      const r1 = waveR(t - 170);
      const r2 = waveR(t - 400);
      front.e1.setAttribute("r", String(f1(Math.max(1, r1))));
      front.e1.setAttribute("opacity", String(r1 > 0 ? f3(0.16 * fadeR(r1) ** 1.5) : 0));
      front.e2.setAttribute("r", String(f1(Math.max(1, r2))));
      front.e2.setAttribute("opacity", String(r2 > 0 ? f3(0.1 * fadeR(r2) ** 1.5) : 0));
    } else for (const el of Object.values(front)) setA(`front${el === front.line ? 0 : el === front.e1 ? 1 : 2}`, el, "opacity", 0);
  }

  function renderCaptions(t: number, still: boolean) {
    TL.caps.forEach((cp, i) => {
      const el = captions[i];
      if (!el) return;
      const a = still ? 0 : eOutCubic(prog(t, cp.in[0], cp.in[1]));
      const b = eInOutSine(prog(t, cp.out[0], cp.out[1]));
      el.style.opacity = String(f3(a * (1 - b)));
      el.style.transform = `translate3d(0, ${f3((1 - a) * 14 - b * 10)}px, 0)`;
    });
    if (key) {
      const a = still ? 1 : eOutCubic(prog(t, TL.key[0], TL.key[1]));
      key.style.opacity = String(f3(a));
      key.style.transform = `translate3d(0, ${f3((1 - a) * 10)}px, 0)`;
    }
  }

  function render(t: number, still = false) {
    const k = lerp(0.9, 1, eOutCubic(prog(t, TL.pull[0], TL.pull[1])));
    drawCanvas(t, k);
    renderNet(t);
    renderStar(t);
    renderNetwork(t, k);
    renderCaptions(t, still);
  }

  function setScale(k: number) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    S = Math.min(2, k * dpr);
    canvas.width = Math.round(W * S);
    canvas.height = Math.round(H * S);
    canvasAt = -1;
  }

  /* ── the living state: Web Animations on transform and opacity only ── */
  function living() {
    const anims: Animation[] = [];
    const run = (el: Element, keyframes: Keyframe[], opts: KeyframeAnimationOptions, id: string) => {
      const a = el.animate(keyframes, { duration: BLOOM_LOOP_MS, iterations: Infinity, fill: "both", ...opts });
      a.id = `bloom-${id}`;
      anims.push(a);
    };
    const used = new Set<number>();

    // chords: business facilitated between two counterparts; each end flares as the chord reaches it
    const span = LIVE.chordDraw + LIVE.chordHold + LIVE.chordFade;
    chordEls.forEach((c, i) => {
      const o1 = LIVE.chordDraw / BLOOM_LOOP_MS;
      const o2 = (LIVE.chordDraw + LIVE.chordHold) / BLOOM_LOOP_MS;
      const o3 = span / BLOOM_LOOP_MS;
      run(c.el, [{ opacity: 0, offset: 0 }, { opacity: 1, offset: o1, easing: "ease-in-out" }, { opacity: 1, offset: o2, easing: "ease-in-out" }, { opacity: 0, offset: o3 }, { opacity: 0, offset: 1 }], { delay: c.start }, `chord-${i}`);
      ([
        [c.a, c.start],
        [c.b, c.start + LIVE.chordDraw],
      ] as const).forEach(([end, at], j) => {
        const ne = nodeById.get(end.id);
        if (!ne || used.has(end.id)) return;
        used.add(end.id);
        const rest = ne.restHalo;
        run(ne.halo, [{ opacity: rest, offset: 0 }, { opacity: 0.8, offset: 0.025, easing: "ease-out" }, { opacity: rest, offset: 0.13 }, { opacity: rest, offset: 1 }], { delay: at }, `chord-${i}-end-${j}`);
      });
    });

    // a little twinkle on a few counterparts near the star, never more than a tenth
    nodeEls
      .filter((ne) => ne.n.k <= 2 && !used.has(ne.n.id))
      .slice(0, 9)
      .forEach((ne, i) => {
        run(ne.halo, [{ opacity: ne.restHalo }, { opacity: ne.restHalo + 0.1 }], { duration: 2600 + ((i * 577) % 1900), direction: "alternate", easing: "ease-in-out", delay: (i * 811) % 2400 }, `twinkle-${i}`);
      });

    // the light beneath the star breathes, faintly
    run(halo, [{ opacity: 0.55 }, { opacity: 0.63 }], { duration: 5200, direction: "alternate", easing: "ease-in-out" }, "halo");

    // lights travelling out from Ventrion along its own threads
    const mr = rng(L.moteSeed);
    routes.forEach((rt, j) => {
      const bead = div({ position: "absolute", left: "0", top: "0", width: "16px", height: "16px", marginLeft: "-8px", marginTop: "-8px", borderRadius: "50%", background: "radial-gradient(circle closest-side, rgba(246,220,176,.85) 0%, rgba(246,220,176,0) 100%)", opacity: "0", willChange: "transform, opacity" }, beads);
      div({ position: "absolute", left: "2.8px", top: "2.8px", width: "10.4px", height: "10.4px", borderRadius: "50%", boxShadow: "inset 0 0 0 0.8px rgba(181,35,54,.35)" }, bead);
      div({ position: "absolute", left: "5.5px", top: "5.5px", width: "5px", height: "5px", borderRadius: "50%", background: COL.burg, boxShadow: `0 0 0 0.8px ${COL.ink}` }, bead);
      const share = LIVE.mote / BLOOM_LOOP_MS;
      const frames: Keyframe[] = [];
      for (let i = 0; i <= 24; i++) {
        const x = i / 24;
        const [px, py] = along(rt, 0.5 * (x + eInOutSine(x)));
        frames.push({ transform: `translate3d(${f1(px)}px, ${f1(py)}px, 0)`, opacity: f3(Math.min(1, x / 0.08) * Math.min(1, (1 - x) / 0.22)), offset: f3(x * share) });
      }
      frames.push({ transform: frames[frames.length - 1].transform, opacity: 0, offset: 1 });
      run(bead, frames, { delay: ((j * 3) % routes.length) * (BLOOM_LOOP_MS / routes.length) + mr() * 300 }, `bead-${j}`);
    });

    return anims;
  }

  function destroy() {
    world.replaceChildren();
  }

  setScale(1);
  return { W, H, render, setScale, living, destroy };
}
