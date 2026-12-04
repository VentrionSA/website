"use client";

import { useEffect, useMemo, useRef } from "react";
import { MARK_PATH, MARK_VIEWBOX } from "@/components/brand/logo-paths";

/**
 * The fleet: three of Ventrion's cargo ships, each carrying Ventrion's key mounted on its
 * foredeck, sail from the Ventrion star along three lanes to three trade-ready
 * counterparts, and home again.
 *
 * What it says, in one loop (the three ships a beat apart, top to bottom):
 *   1. The gate turns. Ventrion's star turns a quarter and the ships sail out of it, each
 *      with a red ember in its key's bow: Ventrion's mandate.
 *   2. Out. Each ship crosses its whole lane, lighting it red behind it. The counterpart
 *      waits as a lock: a keyhole in the red node.
 *   3. The key turns. Berthed at the lock, the ship's key turns full circle on its mount; the
 *      keyhole turns with it and the lock opens: the node blooms champagne, and the
 *      counterpart's own light (their commitment) passes into the key's bow.
 *   4. About turn. Diligence works both ways: the ship comes about and sails home, lighting a
 *      champagne lane beside the red one. One lane, two directions.
 *   5. Home. The key turns again, the commitment passes into Ventrion's star, which turns,
 *      and the ships berth inside the gate. Lights cross every lane, one each way, and the
 *      loop begins again.
 *
 * Engineering: every moving part is animated with the Web Animations API on transform and
 * opacity only, so the whole sequence runs on the compositor (the graphics thread) at the
 * display's refresh rate. Positions are percentages of the drawing's own box, so it stays
 * exact at every size without measuring. It pauses when off screen.
 */

export type CourierGeometry = {
  /** The drawing's viewBox width and height, in its own units. */
  w: number;
  h: number;
  /** The star's centre and the radius of its disc. */
  cx: number;
  cy: number;
  r0: number;
  /** The counterpart nodes' centre x, the radius of their core, and each lane's height. */
  node: number;
  nodeR: number;
  lanes: number[];
  compact: boolean;
};

/** Where a lane at height y leaves the star's disc. */
export function laneExit(g: Pick<CourierGeometry, "cx" | "cy" | "r0">, y: number) {
  const dy = y - g.cy;
  return g.cx + Math.sqrt(Math.max(0, g.r0 * g.r0 - dy * dy));
}

/* ── The ship, in its own 640 × 300 frame, the waterline at y = 250 ──────────────── */

const SW = 640;
const SH = 300;
const WL = 250;
const MID = SW / 2;
const BOW = 614;
const STERN = 28;
/** The key on the foredeck: its box in the ship's frame, and its bow (the hole) within that box. */
const KEYBOX = { x: 455, y: 86, w: 150, h: (150 * 212) / 470 };
const KEYHOLE = { x: (266 - 190) / 470, y: 110 / 212, r: 33 };
const HOLE = { x: KEYBOX.x + KEYHOLE.x * KEYBOX.w, y: KEYBOX.y + KEYHOLE.y * KEYBOX.h };
const KEY_AXIS = 106.5 / 212;

const HULL = "M28,176 L592,166 Q616,165 612,180 L594,246 Q584,272 554,274 L82,274 Q58,274 52,262 L30,190 Q27,176 28,176 Z";
const BRIDGE = "M40,176 L40,98 Q40,92 46,92 L130,92 Q136,92 136,98 L136,176 Z";
const FUNNEL = "M98,86 L102,50 L128,50 L130,86 Z";
const PEDESTAL = "M476,171 L488,140 L528,140 L540,171 Z";
const BOTTOM_TIER = ["#b52336", "#e9c891", "#2f6b55", "#ece6d6", "#1f3a5a", "#b52336", "#e9c891"];
const TOP_TIER = ["#2f6b55", "#b52336", null, "#e9c891", "#b52336", "#ece6d6", null];

function Container({ x, y, fill }: { x: number; y: number; fill: string }) {
  return (
    <g>
      <rect x={x} y={y} width={42} height={28} fill={fill} stroke="#0b0b0e" strokeWidth={2.2} />
      <rect x={x + 1.5} y={y + 1.5} width={39} height={4} fill="#ffffff" fillOpacity={0.28} />
      {[10.5, 21, 31.5].map((dx) => (
        <line key={dx} x1={x + dx} y1={y + 6} x2={x + dx} y2={y + 25} stroke="#000000" strokeOpacity={0.22} strokeWidth={1.4} />
      ))}
    </g>
  );
}

function ShipArt() {
  return (
    <svg viewBox={`0 0 ${SW} ${SH}`} className="absolute inset-0 h-full w-full overflow-visible">
      <defs>
        <linearGradient id="sc-hull" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#ecebe6" />
          <stop offset="1" stopColor="#b8b5ad" />
        </linearGradient>
        <linearGradient id="sc-ivory" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d9d5cb" />
        </linearGradient>
        <linearGradient id="sc-below" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#060816" stopOpacity={0} />
          <stop offset="1" stopColor="#060816" stopOpacity={0.55} />
        </linearGradient>
        <clipPath id="sc-hull-clip">
          <path d={HULL} />
        </clipPath>
      </defs>

      {/* the bridge, its funnel (with Ventrion's red band) and the mast, at the stern */}
      <line x1={66} y1={88} x2={66} y2={58} stroke="#0b0b0e" strokeWidth={2.5} />
      <circle cx={66} cy={57} r={3.4} fill="#ffd7a8" />
      <path d={FUNNEL} fill="#f6dcb0" stroke="#0b0b0e" strokeWidth={2.5} strokeLinejoin="round" />
      <rect x={101} y={58} width={28} height={9} fill="#b52336" />
      <rect x={99} y={45} width={32} height={7} rx={2} fill="#1a1a1f" />
      <path d={BRIDGE} fill="url(#sc-ivory)" stroke="#0b0b0e" strokeWidth={3} strokeLinejoin="round" />
      <rect x={32} y={86} width={112} height={8} rx={3} fill="#ece6d6" stroke="#0b0b0e" strokeWidth={2.5} />
      <rect x={46} y={100} width={84} height={11} rx={2.5} fill="#13202b" />
      <rect x={52} y={102} width={22} height={3} rx={1.5} fill="#ffffff" fillOpacity={0.35} />
      {[0, 1, 2, 3, 4].map((n) => (
        <rect key={n} x={50 + n * 16} y={124} width={10} height={7} rx={1.5} fill="#13202b" />
      ))}

      {/* the cargo */}
      {BOTTOM_TIER.map((fill, n) => (
        <Container key={`b${n}`} x={148 + n * 42} y={143} fill={fill} />
      ))}
      {TOP_TIER.map((fill, n) => (fill ? <Container key={`t${n}`} x={148 + n * 42} y={115} fill={fill} /> : null))}

      {/* the key's mount on the foredeck */}
      <path d={PEDESTAL} fill="url(#sc-hull)" stroke="#0b0b0e" strokeWidth={3} strokeLinejoin="round" />

      {/* the hull: light metal, a champagne boot stripe, Ventrion red below the waterline, the star on the bow */}
      <path d={HULL} fill="url(#sc-hull)" />
      <g clipPath="url(#sc-hull-clip)">
        <path d={HULL} fill="none" stroke="#ffffff" strokeOpacity={0.75} strokeWidth={12} />
        <rect x={0} y={242} width={SW} height={8} fill="#e9c891" />
        <rect x={0} y={WL} width={SW} height={30} fill="#b52336" />
        <rect x={0} y={WL} width={SW} height={30} fill="url(#sc-below)" />
      </g>
      <svg x={548} y={188} width={30} height={30} viewBox={MARK_VIEWBOX} overflow="visible">
        <path d={MARK_PATH} fill="#b52336" fillRule="evenodd" />
      </svg>
      <path d={HULL} fill="none" stroke="#0b0b0e" strokeWidth={5} strokeLinejoin="round" />
    </svg>
  );
}

/* The key, as supplied, in its own frame (cropped to the key) */
const KEY =
  "M389.3,62 L624,62 L652,107 L621,151 L546,151 L527,121 L508,151 L489,151 L469,121 L450,151 L389.8,151 A100,100 0 1 1 389.3,62 Z";

function KeyArt() {
  return (
    <svg viewBox="190 0 470 212" className="absolute inset-0 h-full w-full overflow-visible">
      <defs>
        <linearGradient id="sc-key" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#eef0f3" />
          <stop offset="1" stopColor="#b7bac2" />
        </linearGradient>
        <radialGradient id="sc-face" cx="0.42" cy="0.36" r="0.66">
          <stop offset="0" stopColor="#373842" />
          <stop offset="1" stopColor="#020203" />
        </radialGradient>
        <clipPath id="sc-key-clip">
          <path d={KEY} />
        </clipPath>
      </defs>
      <path d={KEY} fill="url(#sc-key)" />
      <g clipPath="url(#sc-key-clip)" fill="none">
        <path d={KEY} stroke="#8e9199" strokeOpacity={0.5} strokeWidth={20} />
        <path d={KEY} stroke="#ffffff" strokeWidth={13} />
      </g>
      <path d={KEY} fill="none" stroke="#0b0b0e" strokeWidth={8} strokeLinejoin="round" />
      <circle cx={266} cy={110} r={38} fill="#ffffff" stroke="#7e8189" strokeWidth={2} />
      <circle cx={266} cy={110} r={KEYHOLE.r} fill="url(#sc-face)" stroke="#0b0b0e" strokeWidth={3} />
      <rect x={404} y={80} width={188} height={18} rx={9} fill="#040405" stroke="#a3a6ae" strokeWidth={2} />
    </svg>
  );
}

/* ── Timing ────────────────────────────────────────────────────────────────────── */

const E_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
const E_INOUT = "cubic-bezier(0.65, 0, 0.35, 1)";
/** A laden ship: an unhurried start, a long glide, a soft stop. */
const E_SAIL = "cubic-bezier(0.45, 0, 0.2, 1)";
const E_IN = "cubic-bezier(0.5, 0, 0.75, 0)";
const E_RISE = "cubic-bezier(0.1, 0.7, 0.3, 1)";
const E_FALL = "cubic-bezier(0.55, 0, 0.9, 0.45)";

/** Each ship sets off this long after the one above it. */
const STAGGER = 280;

/**
 * The beats, in milliseconds: rest, deploy, out, berth, turn, receive, about turn, back,
 * berth, turn, deliver, dock, afterglow. B[i] is the moment beat i begins; the loop runs on
 * until the last ship's afterglow is done.
 */
function beats(compact: boolean, ships: number) {
  const run = compact ? 2600 : 3400;
  const lengths = [500, 1100, run, 420, 620, 820, 900, run, 420, 620, 720, 900, 1500];
  const B = [0];
  for (const ms of lengths) B.push(B[B.length - 1] + ms);
  const oMax = (ships - 1) * STAGGER;
  return { B, D: B[B.length - 1] + oMax, run, oMax };
}

type Point = [t: number, v: number[], ease?: string];

/** Points in time to keyframes: each point's easing runs to the next point. */
function frames(points: Point[], D: number, map: (v: number[]) => Keyframe): Keyframe[] {
  const pts = points.slice();
  if (pts[0][0] !== 0) pts.unshift([0, pts[0][1]]);
  if (pts[pts.length - 1][0] !== D) pts.push([D, pts[pts.length - 1][1]]);
  return pts.map(([t, v, ease]) => ({ ...map(v), offset: Math.min(1, Math.max(0, t / D)), easing: ease ?? "linear" }));
}

type Els = Record<string, HTMLElement | null>;

const shipWidth = (compact: boolean) => (compact ? 114 : 148);

function createAnimations(g: CourierGeometry, els: Els): Animation[] {
  const { B, D, run, oMax } = beats(g.compact, g.lanes.length);
  const T = shipWidth(g.compact);
  const front = ((BOW - MID) / SW) * T;
  const rear = ((MID - STERN) / SW) * T;
  const hx = ((HOLE.x - MID) / SW) * T;
  const hy = ((HOLE.y - WL) / SW) * T;
  const nodeEdge = g.node - g.nodeR;
  const px = (u: number) => (u / g.w) * 100;
  const py = (u: number) => (u / g.h) * 100;

  const anims: Animation[] = [];
  const play = (key: string, points: Point[], map: (v: number[]) => Keyframe) => {
    const el = els[key];
    if (!el) return;
    const anim = el.animate(frames(points, D, map), { duration: D, iterations: Infinity, fill: "both" });
    anim.id = `courier-${key}`;
    anims.push(anim);
  };
  const scaleOpacity = (v: number[]) => ({ transform: `scale(${v[0]})`, opacity: v[1] });
  const tx = (v: number[]) => ({ transform: `translate3d(${px(v[0])}%,0,0)` });

  /* each ship, on its own lane, a beat after the one above */
  g.lanes.forEach((Y, i) => {
    const o = i * STAGGER;
    const t = (ms: number) => ms + o;
    const k = (name: string) => `${name}${i}`;
    const exit = laneExit(g, Y);
    const len = nodeEdge - exit;
    const x0 = exit - rear * 0.35;
    const x1 = exit + rear + 3;
    const x2 = nodeEdge - front - 7;
    const x3 = exit + front + 3;
    const laneOut = (x: number) => Math.min(1, Math.max(0, (x - exit) / len));
    const laneIn = (x: number) => Math.min(1, Math.max(0, (nodeEdge - x) / len));

    // the voyage
    play(
      k("carriage"),
      [
        [0, [x0]],
        [t(B[1]), [x0], E_OUT],
        [t(B[2]), [x1], E_SAIL],
        [t(B[3]), [x2]],
        [t(B[7]), [x2], E_SAIL],
        [t(B[8]), [x3]],
        [t(B[11]), [x3], E_IN],
        [t(B[12]), [x0]],
      ],
      tx,
    );
    play(
      k("pose"),
      [
        [0, [0.5, 0]],
        [t(B[1]), [0.5, 0], E_OUT],
        [t(B[2]), [1, 0]],
        [t(B[6]), [1, 0], E_OUT],
        [t(B[6]) + 300, [1, -3], E_INOUT],
        [t(B[7]), [1, 0]],
        [t(B[11]), [1, 0], E_IN],
        [t(B[12]), [0.5, 0]],
      ],
      (v) => ({ transform: `translate3d(0,${v[1]}%,0) scale(${v[0]})` }),
    );
    play(
      k("poseFade"),
      [
        [0, [0]],
        [t(B[1]), [0]],
        [t(B[1]) + 280, [1]],
        [t(B[12]) - 220, [1]],
        [t(B[12]), [0]],
      ],
      (v) => ({ opacity: v[0] }),
    );
    // the bow lifts as she gathers way and settles as she slows, both ways
    play(
      k("pitch"),
      [
        [0, [0]],
        [t(B[2]), [0], E_INOUT],
        [t(B[2]) + run * 0.16, [-1.3], E_INOUT],
        [t(B[2]) + run * 0.45, [0], E_INOUT],
        [t(B[2]) + run * 0.82, [0.9], E_INOUT],
        [t(B[3]) + 200, [0]],
        [t(B[7]), [0], E_INOUT],
        [t(B[7]) + run * 0.16, [1.3], E_INOUT],
        [t(B[7]) + run * 0.45, [0], E_INOUT],
        [t(B[7]) + run * 0.82, [-0.9], E_INOUT],
        [t(B[8]) + 200, [0]],
      ],
      (v) => ({ transform: `rotate(${v[0]}deg)` }),
    );
    // she comes about in place
    play(
      k("turn"),
      [
        [0, [0]],
        [t(B[6]), [0], E_INOUT],
        [t(B[7]), [180]],
      ],
      (v) => ({ transform: `perspective(520px) rotateY(${v[0]}deg)` }),
    );
    // her wake and bow wave, while she makes way
    play(
      k("wake"),
      [
        [0, [0]],
        [t(B[1]) + 300, [0], E_OUT],
        [t(B[2]) + 500, [1]],
        [t(B[3]) - 500, [1], E_INOUT],
        [t(B[3]) + 100, [0]],
        [t(B[7]), [0], E_OUT],
        [t(B[7]) + 600, [1]],
        [t(B[8]) - 500, [1], E_INOUT],
        [t(B[8]) + 100, [0]],
      ],
      (v) => ({ opacity: v[0] }),
    );

    // the key turns full circle on its mount: once at the counterpart's lock, once at home
    play(
      k("key"),
      [
        [0, [0]],
        [t(B[4]), [0], E_INOUT],
        [t(B[5]), [360]],
        [t(B[9]), [360], E_INOUT],
        [t(B[10]), [720]],
      ],
      (v) => ({ transform: `perspective(420px) rotateX(${v[0]}deg)` }),
    );
    play(
      k("emberRed"),
      [
        [0, [1]],
        [t(B[4]), [1], E_INOUT],
        [t(B[5]), [0]],
        [t(B[12]), [0]],
        [D, [1]],
      ],
      (v) => ({ opacity: v[0] }),
    );
    play(
      k("emberGold"),
      [
        [0, [0]],
        [t(B[5]) + 420, [0], E_OUT],
        [t(B[5]) + 560, [1]],
        [t(B[10]), [1], E_OUT],
        [t(B[10]) + 180, [0]],
      ],
      (v) => ({ opacity: v[0] }),
    );

    // the counterpart's lock
    play(
      k("keyhole"),
      [
        [0, [0]],
        [t(B[1]), [0], E_INOUT],
        [t(B[2]), [1]],
        [t(B[5]) - 120, [1], E_INOUT],
        [t(B[5]) + 120, [0]],
      ],
      (v) => ({ opacity: v[0] }),
    );
    play(
      k("keyholeTurn"),
      [
        [0, [0]],
        [t(B[4]), [0], E_INOUT],
        [t(B[5]), [90]],
      ],
      (v) => ({ transform: `rotate(${v[0]}deg)` }),
    );
    play(
      k("nodeGold"),
      [
        [0, [0.5, 0]],
        [t(B[5]) - 90, [0.5, 0], E_OUT],
        [t(B[5]) + 220, [1.25, 1], E_INOUT],
        [t(B[5]) + 520, [1, 1]],
        [t(B[12]) + 200, [1, 1], E_INOUT],
        [D, [1, 0]],
      ],
      scaleOpacity,
    );
    play(
      k("nodeShock"),
      [
        [0, [0.6, 0]],
        [t(B[5]), [0.6, 0], E_OUT],
        [t(B[5]) + 60, [0.75, 0.9], E_OUT],
        [t(B[5]) + 760, [3.4, 0]],
      ],
      scaleOpacity,
    );
    const r0 = g.compact ? 7 : 10;
    const r1 = g.compact ? 19 : 27;
    for (let s = 0; s < 8; s++)
      play(
        `spark${i}-${s}`,
        [
          [0, [r0, 0, 0]],
          [t(B[5]), [r0, 0, 0], E_OUT],
          [t(B[5]) + 90, [r0 + 2, 1, 1], E_OUT],
          [t(B[5]) + 580, [r1, 0.2, 0]],
        ],
        (v) => ({ transform: `translate3d(${v[0]}px,0,0) scaleX(${v[1]})`, opacity: v[2] }),
      );

    // the commitment: from the counterpart into the key, and from the key into Ventrion
    const holeIn = { x: x2 + hx, y: Y + hy };
    const holeOut = { x: x3 - hx, y: Y + hy };
    play(k("orbInX"), [[0, [g.node]], [t(B[5]), [g.node], E_INOUT], [t(B[5]) + 520, [holeIn.x]]], tx);
    play(k("orbInY"), [[0, [Y]], [t(B[5]), [Y], E_RISE], [t(B[5]) + 520, [holeIn.y]]], (v) => ({ transform: `translate3d(0,${py(v[0])}%,0)` }));
    play(
      k("orbIn"),
      [
        [0, [0.3, 0]],
        [t(B[5]), [0.3, 0], E_OUT],
        [t(B[5]) + 110, [1.25, 1]],
        [t(B[5]) + 430, [0.9, 1], E_IN],
        [t(B[5]) + 560, [0.2, 0]],
      ],
      scaleOpacity,
    );
    play(k("orbHomeX"), [[0, [holeOut.x]], [t(B[10]), [holeOut.x], E_INOUT], [t(B[11]), [g.cx]]], tx);
    play(k("orbHomeY"), [[0, [holeOut.y]], [t(B[10]), [holeOut.y], E_FALL], [t(B[11]), [g.cy]]], (v) => ({ transform: `translate3d(0,${py(v[0])}%,0)` }));
    play(
      k("orbHome"),
      [
        [0, [0.3, 0]],
        [t(B[10]), [0.3, 0], E_OUT],
        [t(B[10]) + 120, [1.2, 1]],
        [t(B[11]) - 140, [0.9, 1], E_IN],
        [t(B[11]), [0.2, 0]],
      ],
      scaleOpacity,
    );
    play(
      k("shockGold"),
      [
        [0, [0.9, 0]],
        [t(B[11]), [0.9, 0], E_OUT],
        [t(B[11]) + 80, [1, 0.75], E_OUT],
        [t(B[11]) + 900, [2.5, 0]],
      ],
      scaleOpacity,
    );

    // the lane: red going out, champagne coming home
    const laneFade: Point[] = [
      [0, [0.85]],
      [t(B[12]), [0.85], E_INOUT],
      [t(B[12]) + 350, [1], E_INOUT],
      [D, [0]],
    ];
    play(
      k("laneOut"),
      [
        [0, [0]],
        [t(B[1]), [0], E_OUT],
        [t(B[2]), [laneOut(x1)], E_SAIL],
        [t(B[3]), [laneOut(x2)]],
        [t(B[5]), [laneOut(x2)], E_INOUT],
        [t(B[6]), [1]],
      ],
      (v) => ({ transform: `scaleX(${v[0]})` }),
    );
    play(k("laneOutFade"), laneFade, (v) => ({ opacity: v[0] }));
    play(
      k("laneIn"),
      [
        [0, [0]],
        [t(B[6]), [0], E_INOUT],
        [t(B[7]), [laneIn(x2)], E_SAIL],
        [t(B[8]), [laneIn(x3)]],
        [t(B[11]), [laneIn(x3)], E_IN],
        [t(B[12]), [1]],
      ],
      (v) => ({ transform: `scaleX(${v[0]})` }),
    );
    play(k("laneInFade"), laneFade, (v) => ({ opacity: v[0] }));

    // the handshake: one light each way along the lane
    const cross = (from: number, to: number): Point[] => [
      [0, [from]],
      [t(B[12]), [from], E_INOUT],
      [t(B[12]) + 1100, [to]],
    ];
    const crossFade: Point[] = [
      [0, [0]],
      [t(B[12]), [0]],
      [t(B[12]) + 160, [1]],
      [t(B[12]) + 940, [1]],
      [t(B[12]) + 1100, [0]],
    ];
    play(k("handOutX"), cross(exit, nodeEdge), tx);
    play(k("handOut"), crossFade, (v) => ({ opacity: v[0] }));
    play(k("handInX"), cross(nodeEdge, exit), tx);
    play(k("handIn"), crossFade, (v) => ({ opacity: v[0] }));

    // the ship rides a gentle swell the whole time, each at her own pace
    const bob = els[k("bob")];
    if (bob) {
      const anim = bob.animate(
        [
          { transform: "translate3d(0,0,0) rotate(-0.5deg)" },
          { transform: "translate3d(0,-1.6%,0) rotate(0.6deg)" },
        ],
        { duration: 1500 + i * 230, iterations: Infinity, direction: "alternate", easing: "ease-in-out" },
      );
      anim.id = `courier-${k("bob")}`;
      anims.push(anim);
    }
  });

  /* Ventrion's gate: the star turns a quarter to send, and a quarter to receive */
  play(
    "star",
    [
      [0, [0]],
      [B[1], [0], E_INOUT],
      [B[1] + 900, [90]],
      [B[10], [90], E_INOUT],
      [B[11] + oMax, [180]],
    ],
    (v) => ({ transform: `rotate(${v[0]}deg)` }),
  );
  play(
    "flareRed",
    [
      [0, [0.6, 0]],
      [B[1], [0.6, 0], E_OUT],
      [B[1] + 260, [1.15, 0.85], E_INOUT],
      [B[2] + oMax + 300, [1.6, 0]],
    ],
    scaleOpacity,
  );
  play(
    "shockRed",
    [
      [0, [0.9, 0]],
      [B[1], [0.9, 0], E_OUT],
      [B[1] + 80, [1, 0.75], E_OUT],
      [B[1] + 900, [2.4, 0]],
    ],
    scaleOpacity,
  );
  play(
    "flareGold",
    [
      [0, [0.6, 0]],
      [B[9] + 150, [0.6, 0], E_OUT],
      [B[10], [1.1, 0.55], E_INOUT],
      [B[11] + oMax - 60, [1, 0.4], E_OUT],
      [B[11] + oMax + 250, [1.35, 0.95], E_INOUT],
      [B[12] + oMax + 500, [1.7, 0]],
    ],
    scaleOpacity,
  );

  return anims;
}

/* ── The component ─────────────────────────────────────────────────────────────── */

export function ShipCourier({ g, armed }: { g: CourierGeometry; armed: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const els = useRef<Els>({});
  const set = (key: string) => (el: HTMLElement | null) => {
    els.current[key] = el;
  };

  const d = useMemo(() => {
    const px = (u: number) => `${(u / g.w) * 100}%`;
    const py = (u: number) => `${(u / g.h) * 100}%`;
    return {
      T: shipWidth(g.compact),
      px,
      py,
      nodeEdge: g.node - g.nodeR,
      star: (g.r0 * 1.72 * 759) / 767,
      orb: g.compact ? 7 : 10,
      spark: g.compact ? 6 : 9,
    };
  }, [g]);

  useEffect(() => {
    if (!armed) return;
    const root = box.current;
    if (!root) return;
    let anims: Animation[] = [];
    let visible = true;
    let width = root.getBoundingClientRect().width;

    const build = (at?: number) => {
      anims.forEach((a) => a.cancel());
      anims = createAnimations(g, els.current);
      // one clock for every part
      const now = document.timeline.currentTime;
      anims.forEach((a) => {
        if (at !== undefined) a.currentTime = at;
        else if (typeof now === "number") a.startTime = now;
        if (!visible) a.pause();
      });
    };
    build();

    // a new size re-resolves the percentages, keeping the place in the story
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      if (Math.abs(w - width) < 1) return;
      width = w;
      const t = anims[0]?.currentTime;
      build(typeof t === "number" ? t : undefined);
    });
    ro.observe(root);

    // rest when off screen
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      anims.forEach((a) => (visible ? a.play() : a.pause()));
    });
    io.observe(root);

    return () => {
      ro.disconnect();
      io.disconnect();
      anims.forEach((a) => a.cancel());
    };
  }, [armed, g]);

  const { T, px, py, nodeEdge } = d;
  const at = (x: number, y: number) => ({ left: px(x), top: py(y) });
  const centred = "absolute -translate-x-1/2 -translate-y-1/2";
  const wlPct = (WL / SH) * 100;

  return (
    <div ref={box} aria-hidden="true" className="pointer-events-none absolute inset-0">
      {g.lanes.map((Y, i) => {
        const exit = laneExit(g, Y);
        const k = (name: string) => `${name}${i}`;
        return (
          <div key={`lane${i}`}>
            {/* the lane lit: red going out, champagne coming home */}
            <span ref={set(k("laneOutFade"))} className="absolute block h-0" style={{ left: px(exit), width: px(nodeEdge - exit), top: `calc(${py(Y)} - 3.5px)` }}>
              <span
                ref={set(k("laneOut"))}
                className="absolute inset-x-0 top-0 block h-[2px] origin-left rounded-full bg-[linear-gradient(90deg,#ff5a6e,#ffc2ca)] shadow-[0_0_9px_rgba(255,90,110,0.9)]"
                style={{ transform: "scaleX(0)" }}
              />
            </span>
            <span ref={set(k("laneInFade"))} className="absolute block h-0" style={{ left: px(exit), width: px(nodeEdge - exit), top: `calc(${py(Y)} + 1.5px)` }}>
              <span
                ref={set(k("laneIn"))}
                className="absolute inset-x-0 top-0 block h-[2px] origin-right rounded-full bg-[linear-gradient(90deg,#fff1dc,#f6dcb0)] shadow-[0_0_9px_rgba(246,220,176,0.9)]"
                style={{ transform: "scaleX(0)" }}
              />
            </span>

            {/* the handshake lights */}
            <span ref={set(k("handOutX"))} className="absolute left-0 block h-0 w-full" style={{ top: `calc(${py(Y)} - 2.5px)` }}>
              <span
                ref={set(k("handOut"))}
                className="absolute left-0 top-0 block h-[6px] w-[6px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ffe3e7] shadow-[0_0_12px_4px_rgba(255,90,110,0.85)]"
                style={{ opacity: 0 }}
              />
            </span>
            <span ref={set(k("handInX"))} className="absolute left-0 block h-0 w-full" style={{ top: `calc(${py(Y)} + 2.5px)` }}>
              <span
                ref={set(k("handIn"))}
                className="absolute left-0 top-0 block h-[6px] w-[6px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fff6e8] shadow-[0_0_12px_4px_rgba(246,220,176,0.85)]"
                style={{ opacity: 0 }}
              />
            </span>

            {/* the ship: her waterline rides the lane */}
            <div ref={set(k("carriage"))} className="absolute left-0 h-0 w-full" style={{ top: py(Y), transform: `translate3d(${px(exit)},0,0)` }}>
              <div
                ref={set(k("poseFade"))}
                className="absolute left-0 top-0"
                style={{ width: px(T), aspectRatio: `${SW} / ${SH}`, translate: `-50% -${wlPct}%`, opacity: 0 }}
              >
                <div ref={set(k("pose"))} className="absolute inset-0" style={{ transformOrigin: `50% ${wlPct}%` }}>
                  {/* light round her, so she reads against the silk */}
                  <span className="absolute left-1/2 top-[52%] block h-[150%] w-[125%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(246,220,176,0.24),rgba(246,220,176,0.06)_60%,transparent)]" />
                  <div ref={set(k("pitch"))} className="absolute inset-0" style={{ transformOrigin: `50% ${wlPct}%` }}>
                    <div ref={set(k("bob"))} className="absolute inset-0" style={{ transformOrigin: `50% ${wlPct}%` }}>
                      <div ref={set(k("turn"))} className="absolute inset-0">
                        {/* her wake and bow wave */}
                        <span ref={set(k("wake"))} className="absolute block" style={{ left: "-62%", width: "68%", top: `${wlPct - 2.2}%`, height: "4.4%", opacity: 0 }}>
                          <span className="absolute inset-0 rounded-full bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.18)_45%,rgba(255,250,240,0.85))] blur-[0.5px]" />
                          <span className="absolute inset-x-[30%] -inset-y-full rounded-full bg-[linear-gradient(90deg,transparent,rgba(246,220,176,0.22))]" />
                          <span
                            className="absolute block rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.9),transparent)]"
                            style={{ left: "155%", width: "12%", top: "-60%", height: "220%" }}
                          />
                        </span>
                        <ShipArt />
                        <div
                          ref={set(k("key"))}
                          className="absolute"
                          style={{
                            left: `${(KEYBOX.x / SW) * 100}%`,
                            top: `${(KEYBOX.y / SH) * 100}%`,
                            width: `${(KEYBOX.w / SW) * 100}%`,
                            height: `${(KEYBOX.h / SH) * 100}%`,
                            transformOrigin: `50% ${KEY_AXIS * 100}%`,
                          }}
                        >
                          <KeyArt />
                          {/* the light in the key's bow: Ventrion's mandate going out, the counterpart's commitment coming home */}
                          {(["emberRed", "emberGold"] as const).map((e) => (
                            <span
                              key={e}
                              ref={set(k(e))}
                              className={`absolute block rounded-full ${
                                e === "emberRed"
                                  ? "bg-[radial-gradient(closest-side,#ffe3e7_0%,#ff5a6e_45%,rgba(255,90,110,0)_100%)]"
                                  : "bg-[radial-gradient(closest-side,#fffaf0_0%,#f6dcb0_45%,rgba(246,220,176,0)_100%)]"
                              }`}
                              style={{
                                left: `${(KEYHOLE.x - (KEYHOLE.r * 1.15) / 470) * 100}%`,
                                top: `${(KEYHOLE.y - (KEYHOLE.r * 1.15) / 212) * 100}%`,
                                width: `${((KEYHOLE.r * 2.3) / 470) * 100}%`,
                                height: `${((KEYHOLE.r * 2.3) / 212) * 100}%`,
                                opacity: e === "emberRed" ? 1 : 0,
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Ventrion's gate: the disc the ships sail out of, its flares, and the star. Each piece the
          intro animates sits inside a wrapper that does the centring, so the intro (which writes its
          own transform) never moves it off centre. */}
      <span className={`${centred} block`} style={{ ...at(g.cx, g.cy), width: px(2 * g.r0), aspectRatio: "1" }}>
        <span data-flow-rings className="block h-full w-full rounded-full bg-[#f4f0e6] ring-1 ring-[#184335]/30" />
      </span>
      {(["flareRed", "flareGold"] as const).map((f) => (
        <span
          key={f}
          ref={set(f)}
          className={`${centred} block rounded-full ${
            f === "flareRed"
              ? "bg-[radial-gradient(closest-side,rgba(255,90,110,0.55),rgba(255,90,110,0.12)_60%,transparent)]"
              : "bg-[radial-gradient(closest-side,rgba(246,220,176,0.6),rgba(246,220,176,0.14)_60%,transparent)]"
          }`}
          style={{ ...at(g.cx, g.cy), width: px(3 * g.r0), aspectRatio: "1", opacity: 0 }}
        />
      ))}
      <span ref={set("shockRed")} className={`${centred} block rounded-full border border-[#ff7a8a]`} style={{ ...at(g.cx, g.cy), width: px(2 * g.r0), aspectRatio: "1", opacity: 0 }} />
      {g.lanes.map((_, i) => (
        <span
          key={`sg${i}`}
          ref={set(`shockGold${i}`)}
          className={`${centred} block rounded-full border border-[#f6dcb0]`}
          style={{ ...at(g.cx, g.cy), width: px(2 * g.r0), aspectRatio: "1", opacity: 0 }}
        />
      ))}
      <div className={centred} style={{ ...at(g.cx, g.cy), width: px(d.star), aspectRatio: "759 / 767" }}>
        <div data-flow-star className="h-full w-full">
          <div ref={set("star")} className="h-full w-full">
            <svg viewBox={MARK_VIEWBOX} className="block h-full w-full" overflow="visible">
              <path d={MARK_PATH} fill="#184335" fillRule="evenodd" />
            </svg>
          </div>
        </div>
      </div>

      {/* the counterparts' locks: each a red core and keyhole, then the bloom when the key turns */}
      {g.lanes.map((Y, i) => (
        <div key={`lock${i}`}>
          <span className={`${centred} block`} style={{ ...at(g.node, Y), width: px(2 * g.nodeR), aspectRatio: "1" }}>
            <span data-flow-node className="block h-full w-full rounded-full bg-[#b52336] ring-[2px] ring-[#f4f0e6]" />
          </span>
          <span ref={set(`nodeShock${i}`)} className={`${centred} block rounded-full border border-[#f6dcb0]`} style={{ ...at(g.node, Y), width: px(4 * g.nodeR), aspectRatio: "1", opacity: 0 }} />
          <span
            ref={set(`nodeGold${i}`)}
            className={`${centred} block rounded-full bg-[radial-gradient(closest-side,#fffaf0_0%,#f6dcb0_55%,#e9b877_100%)] shadow-[0_0_14px_4px_rgba(246,220,176,0.55)]`}
            style={{ ...at(g.node, Y), width: px(2.3 * g.nodeR), aspectRatio: "1", opacity: 0 }}
          />
          <span ref={set(`keyhole${i}`)} className={`${centred} block`} style={{ ...at(g.node, Y), width: px(1.25 * g.nodeR), aspectRatio: "10 / 14", opacity: 0 }}>
            <span ref={set(`keyholeTurn${i}`)} className="block h-full w-full">
              <svg viewBox="0 0 10 14" className="block h-full w-full">
                <circle cx={5} cy={4.6} r={3.1} fill="#3a0812" />
                <path d="M3.7,6.4 L2.7,12.6 L7.3,12.6 L6.3,6.4 Z" fill="#3a0812" />
              </svg>
            </span>
          </span>
          {Array.from({ length: 8 }, (_, s) => (
            <span key={s} className="absolute block h-0 w-0" style={{ ...at(g.node, Y), transform: `rotate(${s * 45 + 22.5}deg)` }}>
              <span
                ref={set(`spark${i}-${s}`)}
                className="absolute left-0 top-0 block h-[1.5px] origin-left -translate-y-1/2 rounded-full bg-[#f6dcb0] shadow-[0_0_6px_rgba(246,220,176,0.9)]"
                style={{ width: d.spark, opacity: 0 }}
              />
            </span>
          ))}
        </div>
      ))}

      {/* the commitments, travelling: into each key, then into Ventrion */}
      {g.lanes.map((_, i) =>
        (["orbIn", "orbHome"] as const).map((o) => (
          <span key={`${o}${i}`} ref={set(`${o}X${i}`)} className="absolute left-0 top-0 block h-0 w-full">
            <span ref={set(`${o}Y${i}`)} className="absolute left-0 top-0 block w-0" style={{ paddingTop: `${(g.h / g.w) * 100}%` }}>
              <span
                ref={set(`${o}${i}`)}
                className="absolute left-0 top-0 block -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,#fffaf0,#f6dcb0_55%,rgba(246,220,176,0))] shadow-[0_0_14px_5px_rgba(246,220,176,0.6)]"
                style={{ width: d.orb, height: d.orb, opacity: 0 }}
              />
            </span>
          </span>
        )),
      )}
    </div>
  );
}
