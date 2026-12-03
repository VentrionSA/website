"use client";

import { useEffect, useMemo, useRef } from "react";
import { MARK_PATH, MARK_VIEWBOX } from "@/components/brand/logo-paths";

/**
 * The courier: Ventrion's key, carried by Ventrion's tank, along the line from the
 * Ventrion star to the trade-ready counterpart, and back.
 *
 * What it says, in one loop:
 *   1. The gate turns. Ventrion's star turns a quarter and the tank rolls out of it,
 *      carrying the key with a red ember in its bow: Ventrion's mandate.
 *   2. Out. The tank crosses the whole line, laying a red lane behind it. The counterpart
 *      waits as a lock: a keyhole in the red node.
 *   3. The key fits. It goes in, turns full circle, and the lock opens: the node blooms champagne, the
 *      ember passes into it, and the counterpart's own light (their commitment) rides back
 *      into the key's bow.
 *   4. About turn. Diligence works both ways: the tank turns in place and comes home,
 *      laying a champagne lane beside the red one. One road, two directions.
 *   5. Home. The same key turns Ventrion's star, the commitment passes into it, and the
 *      tank rolls back inside the gate. Two lights cross the line, one each way, and the
 *      loop begins again.
 *
 * Engineering: every moving part is animated with the Web Animations API on transform and
 * opacity only, so the whole sequence runs on the compositor (the graphics thread) at the
 * display's refresh rate, untouched by work on the main thread. Positions are percentages
 * of the drawing's own box, so it stays exact at every size without measuring. The wheels
 * turn by exactly the distance travelled (no skidding), the hull pitches as it accelerates
 * and brakes, and the tank turns about in 3D. It pauses when off screen.
 */

export type CourierGeometry = {
  /** The drawing's viewBox width and height, in its own units. */
  w: number;
  h: number;
  /** The star's centre and the radius of its disc. */
  cx: number;
  cy: number;
  r0: number;
  /** The counterpart node's centre x and the radius of its core. */
  node: number;
  nodeR: number;
  compact: boolean;
};

/* ── The tank, redrawn from the supplied artwork in its own 670 × 470 frame ──────── */

const TW = 670;
const TH = 470;
const MID = TW / 2;
/** The key's long axis (it turns about this line), its tip, and the hull's rearmost point. */
const AXIS = 106.5;
const TIP = 652;
const REAR = 5;
const HOLE = { x: 266, y: 110, r: 33 };
const WHEELS = [
  [94, 366],
  [204, 392],
  [326, 392],
  [451, 392],
  [571, 366],
] as const;
const WHEEL_R = 36;

const HULL = "M26,306 L643,306 Q662,306 657,326 L621,430 Q615,446 597,446 L76,446 Q58,446 52,430 L9,326 Q5,306 26,306 Z";
const TURRET =
  "M140,103 L199,103 L260,210 L330,215 L386,172 L444,172 Q450,172 451,178 L474,286 Q476,297 464,297 L105,297 Q93,297 95,286 L134,110 Q135,103 140,103 Z";
const SHAFT = "M380,62 L624,62 L652,107 L621,151 L546,151 L527,121 L508,151 L489,151 L469,121 L450,151 L380,151 Z";
const KEY =
  "M389.3,62 L624,62 L652,107 L621,151 L546,151 L527,121 L508,151 L489,151 L469,121 L450,151 L389.8,151 A100,100 0 1 1 389.3,62 Z";

function TankBody() {
  return (
    <svg viewBox={`0 0 ${TW} ${TH}`} className="absolute inset-0 h-full w-full overflow-visible">
      <defs>
        <linearGradient id="kt-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#eceef2" />
          <stop offset="1" stopColor="#a5a8b1" />
        </linearGradient>
        <linearGradient id="kt-sheen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="kt-socket" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.8" stopColor="#ffffff" />
          <stop offset="1" stopColor="#979aa3" />
        </radialGradient>
        <radialGradient id="kt-face" cx="0.42" cy="0.36" r="0.66">
          <stop offset="0" stopColor="#373842" />
          <stop offset="1" stopColor="#020203" />
        </radialGradient>
        <clipPath id="kt-hull-clip">
          <path d={HULL} />
        </clipPath>
        <clipPath id="kt-turret-clip">
          <path d={TURRET} />
        </clipPath>
      </defs>

      {/* the hull: its dark underside, the metal, an inner bevel, the outline */}
      <path d={HULL} transform="translate(-4 13)" fill="#040405" />
      <path d={HULL} fill="url(#kt-metal)" />
      <g clipPath="url(#kt-hull-clip)" fill="none">
        <path d={HULL} stroke="#8e9199" strokeOpacity={0.55} strokeWidth={22} />
        <path d={HULL} stroke="#ffffff" strokeWidth={15} />
        <rect x={0} y={306} width={TW} height={56} fill="url(#kt-sheen)" opacity={0.6} />
      </g>
      <path d={HULL} fill="none" stroke="#0b0b0e" strokeWidth={7} strokeLinejoin="round" />
      {WHEELS.map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r={41} fill="url(#kt-socket)" stroke="#62656d" strokeWidth={1.5} />
          <circle cx={x} cy={y} r={WHEEL_R} fill="#020203" />
        </g>
      ))}

      {/* the turret */}
      <path d={TURRET} transform="translate(-4 7)" fill="#040405" />
      <path d={TURRET} fill="url(#kt-metal)" />
      <g clipPath="url(#kt-turret-clip)" fill="none">
        <path d={TURRET} stroke="#8e9199" strokeOpacity={0.55} strokeWidth={22} />
        <path d={TURRET} stroke="#ffffff" strokeWidth={15} />
        <path d="M152,124 L122,280" stroke="#ffffff" strokeOpacity={0.85} strokeWidth={14} strokeLinecap="round" />
        <circle cx={295} cy={135} r={100} stroke="#ffffff" strokeWidth={4} />
      </g>
      <path d={TURRET} fill="none" stroke="#0b0b0e" strokeWidth={7} strokeLinejoin="round" />
    </svg>
  );
}

/** The cradle the key rests in: its shadow on the turret, and under the shaft. Fades while the key turns. */
function CradleShadow() {
  return (
    <svg viewBox={`0 0 ${TW} ${TH}`} className="absolute inset-0 h-full w-full overflow-visible">
      <circle cx={295} cy={131} r={100} fill="#040405" />
      <path d={SHAFT} transform="translate(-2 17)" fill="#040405" />
    </svg>
  );
}

function KeyArt() {
  return (
    <svg viewBox={`0 0 ${TW} ${TH}`} className="absolute inset-0 h-full w-full overflow-visible">
      <defs>
        <linearGradient id="kt-key" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#eef0f3" />
          <stop offset="1" stopColor="#b7bac2" />
        </linearGradient>
        <clipPath id="kt-key-clip">
          <path d={KEY} />
        </clipPath>
      </defs>
      <path d={KEY} fill="url(#kt-key)" />
      <g clipPath="url(#kt-key-clip)" fill="none">
        <path d={KEY} stroke="#8e9199" strokeOpacity={0.5} strokeWidth={20} />
        <path d={KEY} stroke="#ffffff" strokeWidth={13} />
      </g>
      <path d={KEY} fill="none" stroke="#0b0b0e" strokeWidth={6.5} strokeLinejoin="round" />
      <circle cx={HOLE.x} cy={HOLE.y} r={38} fill="#ffffff" stroke="#7e8189" strokeWidth={2} />
      <circle cx={HOLE.x} cy={HOLE.y} r={HOLE.r} fill="url(#kt-face)" stroke="#0b0b0e" strokeWidth={3} />
      <rect x={404} y={80} width={188} height={18} rx={9} fill="#040405" stroke="#a3a6ae" strokeWidth={2} />
    </svg>
  );
}

/** A wheel's face: bolts and a hub, so its turning shows. */
function WheelFace() {
  return (
    <svg viewBox="-36 -36 72 72" className="block h-full w-full">
      <circle r={35} fill="url(#kt-face)" />
      <circle r={26} fill="none" stroke="#4a4c55" strokeWidth={2.4} />
      {[0, 90, 180, 270].map((a) => (
        <circle key={a} cx={18} cy={0} r={4.8} fill="#a3a6af" transform={`rotate(${a})`} />
      ))}
      <circle r={9} fill="#2c2d34" stroke="#8b8e97" strokeWidth={2} />
    </svg>
  );
}

/* ── Timing ────────────────────────────────────────────────────────────────────── */

const E_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
const E_INOUT = "cubic-bezier(0.65, 0, 0.35, 1)";
/** A heavy vehicle: an unhurried start, a long glide, a soft stop. */
const E_DRIVE = "cubic-bezier(0.45, 0, 0.2, 1)";
const E_IN = "cubic-bezier(0.5, 0, 0.75, 0)";
const E_RISE = "cubic-bezier(0.1, 0.7, 0.3, 1)";
const E_FALL = "cubic-bezier(0.55, 0, 0.9, 0.45)";

/**
 * The beats, in milliseconds: rest, deploy, out, insert, turn, receive, about turn, back,
 * insert, turn, deliver, dock, afterglow. B[i] is the moment beat i begins.
 */
function beats(compact: boolean) {
  const run = compact ? 2400 : 3200;
  const lengths = [500, 1100, run, 380, 560, 820, 780, run, 380, 560, 720, 900, 1500];
  const B = [0];
  for (const ms of lengths) B.push(B[B.length - 1] + ms);
  return { B, D: B[B.length - 1], run };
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

function createAnimations(g: CourierGeometry, els: Els): Animation[] {
  const { B, D, run } = beats(g.compact);
  const T = g.compact ? 84 : 120;
  const Th = (T * TH) / TW;
  const front = ((TIP - MID) / TW) * T;
  const rear = ((MID - REAR) / TW) * T;
  const ringEdge = g.cx + g.r0;
  const nodeEdge = g.node - g.nodeR;
  const len = nodeEdge - ringEdge;
  const x1 = ringEdge + rear + 4;
  // the key never leaves its mount: the tank itself drives the last stretch so the key's tip
  // enters the lock (and, at home, Ventrion's star)
  const INS = 6;
  const insert = (INS / 100) * T;
  const x2 = nodeEdge - front - 1 + insert;
  const x3 = ringEdge + 2 + front - insert;
  const px = (u: number) => (u / g.w) * 100;
  const py = (u: number) => (u / g.h) * 100;

  // wheels turn by exactly the distance travelled
  const rw = (WHEEL_R / TW) * T;
  const deg = (d: number) => (d / rw) * (180 / Math.PI);
  const a1 = deg(x1 - g.cx);
  const a2 = a1 + deg(x2 - x1);
  const a3 = a2 + deg(x2 - x3);
  const a4 = a3 + deg(x3 - g.cx);

  // where the key's bow (its hole) is when the light passes in and out of it; the key's
  // axis rides the line, so the light travels along the key itself
  const holeIn = {
    x: x2 - T / 2 + (HOLE.x / TW) * T,
    y: g.cy + ((HOLE.y - AXIS) / TH) * Th,
  };
  const holeOut = {
    x: x3 - T / 2 + ((TW - HOLE.x) / TW) * T,
    y: g.cy + ((HOLE.y - AXIS) / TH) * Th,
  };

  const laneOut = (x: number) => Math.min(1, Math.max(0, (x - ringEdge) / len));
  const laneIn = (x: number) => Math.min(1, Math.max(0, (nodeEdge - x) / len));

  const anims: Animation[] = [];
  const play = (key: string, points: Point[], map: (v: number[]) => Keyframe) => {
    const el = els[key];
    if (!el) return;
    const anim = el.animate(frames(points, D, map), { duration: D, iterations: Infinity, fill: "both" });
    anim.id = `courier-${key}`;
    anims.push(anim);
  };
  const scaleOpacity = (v: number[]) => ({ transform: `scale(${v[0]})`, opacity: v[1] });

  /* the tank's journey */
  play(
    "carriage",
    [
      [0, [g.cx]],
      [B[1], [g.cx], E_OUT],
      [B[2], [x1], E_DRIVE],
      [B[3], [x2]],
      [B[7], [x2], E_DRIVE],
      [B[8], [x3]],
      [B[11], [x3], E_IN],
      [B[12], [g.cx]],
    ],
    (v) => ({ transform: `translate3d(${px(v[0])}%,0,0)` }),
  );
  play(
    "pose",
    [
      [0, [0.55, 0]],
      [B[1], [0.55, 0], E_OUT],
      [B[2], [1, 0]],
      [B[6], [1, 0], E_OUT],
      [B[6] + 240, [1, -9], E_INOUT],
      [B[7], [1, 0]],
      [B[11], [1, 0], E_IN],
      [B[12], [0.55, 0]],
    ],
    (v) => ({ transform: `translate3d(0,${v[1]}%,0) scale(${v[0]})` }),
  );
  play(
    "poseFade",
    [
      [0, [0]],
      [B[1], [0]],
      [B[1] + 200, [1]],
      [B[12] - 160, [1]],
      [B[12], [0]],
    ],
    (v) => ({ opacity: v[0] }),
  );
  // the hull pitches about its rear (at the key's height) as it accelerates and brakes, both ways
  const pv = 49;
  play(
    "pitch",
    [
      [0, [-pv, 0]],
      [B[2], [-pv, 0], E_INOUT],
      [B[2] + run * 0.14, [-pv, -1.6], E_INOUT],
      [B[2] + run * 0.42, [-pv, 0], E_INOUT],
      [B[2] + run * 0.8, [-pv, 1.2], E_INOUT],
      [B[3], [-pv, 0.45], E_INOUT],
      [B[3] + 200, [-pv, -0.2], E_INOUT],
      [B[4], [-pv, 0]],
      [B[6], [-pv, 0], E_INOUT],
      [B[7], [pv, 0], E_INOUT],
      [B[7] + run * 0.14, [pv, 1.6], E_INOUT],
      [B[7] + run * 0.42, [pv, 0], E_INOUT],
      [B[7] + run * 0.8, [pv, -1.2], E_INOUT],
      [B[8], [pv, -0.45], E_INOUT],
      [B[8] + 200, [pv, 0.2], E_INOUT],
      [B[9], [pv, 0]],
    ],
    (v) => ({ transform: `translate(${v[0]}%,0) rotate(${v[1]}deg) translate(${-v[0]}%,0)` }),
  );
  play(
    "aura",
    [
      [0, [1, 0.75]],
      [B[6], [1, 0.75], E_OUT],
      [B[6] + 330, [1.35, 1], E_INOUT],
      [B[7] + 120, [1, 0.75]],
    ],
    scaleOpacity,
  );
  play(
    "turn",
    [
      [0, [0]],
      [B[6], [0], E_INOUT],
      [B[7], [180]],
    ],
    (v) => ({ transform: `perspective(380px) rotateY(${v[0]}deg)` }),
  );
  WHEELS.forEach((_, i) =>
    play(
      `wheel${i}`,
      [
        [0, [0]],
        [B[1], [0], E_OUT],
        [B[2], [a1], E_DRIVE],
        [B[3], [a2]],
        [B[7], [a2], E_DRIVE],
        [B[8], [a3]],
        [B[11], [a3], E_IN],
        [B[12], [a4]],
      ],
      (v) => ({ transform: `rotate(${v[0]}deg)` }),
    ),
  );

  /* the key: it stays mounted and turns in place, once in the counterpart's lock and once at home */
  play(
    "key",
    [
      [0, [0, 0]],
      [B[3], [0, 0], E_INOUT],
      [B[4], [INS, 0], E_INOUT],
      [B[5], [INS, 360]],
      [B[5] + 560, [INS, 360], E_INOUT],
      [B[6], [0, 360]],
      [B[8], [0, 360], E_INOUT],
      [B[9], [INS, 360], E_INOUT],
      [B[10], [INS, 720]],
      [B[10] + 200, [INS, 720], E_INOUT],
      [B[11], [0, 720]],
    ],
    (v) => ({ transform: `perspective(420px) rotateX(${v[1]}deg)` }),
  );
  play(
    "cradle",
    [
      [0, [1]],
      [B[4], [1], E_INOUT],
      [B[4] + 110, [0]],
      [B[5] - 110, [0], E_INOUT],
      [B[5], [1]],
      [B[9], [1], E_INOUT],
      [B[9] + 110, [0]],
      [B[10] - 110, [0], E_INOUT],
      [B[10], [1]],
    ],
    (v) => ({ opacity: v[0] }),
  );
  play(
    "emberRed",
    [
      [0, [1]],
      [B[4], [1], E_INOUT],
      [B[5], [0]],
      [B[12], [0]],
      [D, [1]],
    ],
    (v) => ({ opacity: v[0] }),
  );
  play(
    "emberGold",
    [
      [0, [0]],
      [B[5] + 420, [0], E_OUT],
      [B[5] + 560, [1]],
      [B[10], [1], E_OUT],
      [B[10] + 180, [0]],
    ],
    (v) => ({ opacity: v[0] }),
  );

  /* the counterpart's lock */
  play(
    "keyhole",
    [
      [0, [0]],
      [B[1], [0], E_INOUT],
      [B[2], [1]],
      [B[5] - 120, [1], E_INOUT],
      [B[5] + 120, [0]],
    ],
    (v) => ({ opacity: v[0] }),
  );
  play(
    "keyholeTurn",
    [
      [0, [0]],
      [B[4], [0], E_INOUT],
      [B[5], [90]],
    ],
    (v) => ({ transform: `rotate(${v[0]}deg)` }),
  );
  play(
    "nodeGold",
    [
      [0, [0.5, 0]],
      [B[5] - 90, [0.5, 0], E_OUT],
      [B[5] + 220, [1.25, 1], E_INOUT],
      [B[5] + 520, [1, 1]],
      [B[12] + 200, [1, 1], E_INOUT],
      [D, [1, 0]],
    ],
    scaleOpacity,
  );
  play(
    "nodeShock",
    [
      [0, [0.6, 0]],
      [B[5], [0.6, 0], E_OUT],
      [B[5] + 60, [0.75, 0.9], E_OUT],
      [B[5] + 760, [3.4, 0]],
    ],
    scaleOpacity,
  );
  const r0 = g.compact ? 7 : 10;
  const r1 = g.compact ? 19 : 27;
  for (let i = 0; i < 8; i++)
    play(
      `spark${i}`,
      [
        [0, [r0, 0, 0]],
        [B[5], [r0, 0, 0], E_OUT],
        [B[5] + 90, [r0 + 2, 1, 1], E_OUT],
        [B[5] + 580, [r1, 0.2, 0]],
      ],
      (v) => ({ transform: `translate3d(${v[0]}px,0,0) scaleX(${v[1]})`, opacity: v[2] }),
    );

  /* the commitment: from the counterpart into the key, and from the key into Ventrion */
  play(
    "orbInX",
    [
      [0, [g.node]],
      [B[5], [g.node], E_INOUT],
      [B[5] + 520, [holeIn.x]],
    ],
    (v) => ({ transform: `translate3d(${px(v[0])}%,0,0)` }),
  );
  play(
    "orbInY",
    [
      [0, [g.cy]],
      [B[5], [g.cy], E_RISE],
      [B[5] + 520, [holeIn.y]],
    ],
    (v) => ({ transform: `translate3d(0,${py(v[0])}%,0)` }),
  );
  play(
    "orbIn",
    [
      [0, [0.3, 0]],
      [B[5], [0.3, 0], E_OUT],
      [B[5] + 110, [1.25, 1]],
      [B[5] + 430, [0.9, 1], E_IN],
      [B[5] + 560, [0.2, 0]],
    ],
    scaleOpacity,
  );
  play(
    "orbHomeX",
    [
      [0, [holeOut.x]],
      [B[10], [holeOut.x], E_INOUT],
      [B[11], [g.cx]],
    ],
    (v) => ({ transform: `translate3d(${px(v[0])}%,0,0)` }),
  );
  play(
    "orbHomeY",
    [
      [0, [holeOut.y]],
      [B[10], [holeOut.y], E_FALL],
      [B[11], [g.cy]],
    ],
    (v) => ({ transform: `translate3d(0,${py(v[0])}%,0)` }),
  );
  play(
    "orbHome",
    [
      [0, [0.3, 0]],
      [B[10], [0.3, 0], E_OUT],
      [B[10] + 120, [1.2, 1]],
      [B[11] - 140, [0.9, 1], E_IN],
      [B[11], [0.2, 0]],
    ],
    scaleOpacity,
  );

  /* Ventrion's gate: the star turns a quarter to send, and a quarter to receive */
  play(
    "star",
    [
      [0, [0]],
      [B[1], [0], E_INOUT],
      [B[1] + 800, [90]],
      [B[9], [90], E_INOUT],
      [B[10], [180]],
    ],
    (v) => ({ transform: `rotate(${v[0]}deg)` }),
  );
  play(
    "flareRed",
    [
      [0, [0.6, 0]],
      [B[1], [0.6, 0], E_OUT],
      [B[1] + 260, [1.15, 0.85], E_INOUT],
      [B[2] + 300, [1.6, 0]],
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
      [B[11] - 60, [1, 0.35], E_OUT],
      [B[11] + 250, [1.35, 0.95], E_INOUT],
      [B[12] + 500, [1.7, 0]],
    ],
    scaleOpacity,
  );
  play(
    "shockGold",
    [
      [0, [0.9, 0]],
      [B[11], [0.9, 0], E_OUT],
      [B[11] + 80, [1, 0.8], E_OUT],
      [B[11] + 950, [2.6, 0]],
    ],
    scaleOpacity,
  );

  /* the two lanes: red going out, champagne coming home */
  const laneFade: Point[] = [
    [0, [0.85]],
    [B[12], [0.85], E_INOUT],
    [B[12] + 350, [1], E_INOUT],
    [D, [0]],
  ];
  play(
    "laneOut",
    [
      [0, [0]],
      [B[1], [0], E_OUT],
      [B[2], [laneOut(x1)], E_DRIVE],
      [B[3], [laneOut(x2)]],
      [B[5], [laneOut(x2)], E_INOUT],
      [B[6], [1]],
    ],
    (v) => ({ transform: `scaleX(${v[0]})` }),
  );
  play("laneOutFade", laneFade, (v) => ({ opacity: v[0] }));
  play(
    "laneIn",
    [
      [0, [0]],
      [B[6], [0], E_INOUT],
      [B[7], [laneIn(x2)], E_DRIVE],
      [B[8], [laneIn(x3)]],
      [B[11], [laneIn(x3)], E_IN],
      [B[12], [1]],
    ],
    (v) => ({ transform: `scaleX(${v[0]})` }),
  );
  play("laneInFade", laneFade, (v) => ({ opacity: v[0] }));

  /* the handshake: one light each way along the line */
  const cross = (from: number, to: number): Point[] => [
    [0, [from]],
    [B[12], [from], E_INOUT],
    [B[12] + 1100, [to]],
  ];
  const crossFade: Point[] = [
    [0, [0]],
    [B[12], [0]],
    [B[12] + 160, [1]],
    [B[12] + 940, [1]],
    [B[12] + 1100, [0]],
  ];
  play("handOutX", cross(ringEdge, nodeEdge), (v) => ({ transform: `translate3d(${px(v[0])}%,0,0)` }));
  play("handOut", crossFade, (v) => ({ opacity: v[0] }));
  play("handInX", cross(nodeEdge, ringEdge), (v) => ({ transform: `translate3d(${px(v[0])}%,0,0)` }));
  play("handIn", crossFade, (v) => ({ opacity: v[0] }));

  return anims;
}

/* ── The component ─────────────────────────────────────────────────────────────── */

export function KeyCourier({ g, armed }: { g: CourierGeometry; armed: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const els = useRef<Els>({});
  const set = (key: string) => (el: HTMLElement | null) => {
    els.current[key] = el;
  };

  const d = useMemo(() => {
    const T = g.compact ? 84 : 120;
    const px = (u: number) => `${(u / g.w) * 100}%`;
    const py = (u: number) => `${(u / g.h) * 100}%`;
    const ringEdge = g.cx + g.r0;
    const nodeEdge = g.node - g.nodeR;
    return {
      T,
      px,
      py,
      ringEdge,
      nodeEdge,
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

  const { T, px, py, ringEdge, nodeEdge } = d;
  const axisPct = (AXIS / TH) * 100;
  const at = (x: number, y: number) => ({ left: px(x), top: py(y) });
  const centred = "absolute -translate-x-1/2 -translate-y-1/2";

  return (
    <div ref={box} aria-hidden="true" className="pointer-events-none absolute inset-0">
      {/* the lanes: red laid going out, champagne coming home */}
      <span
        ref={set("laneOutFade")}
        className="absolute block h-0"
        style={{ left: px(ringEdge), width: px(nodeEdge - ringEdge), top: `calc(${py(g.cy)} - 3.5px)` }}
      >
        <span
          ref={set("laneOut")}
          className="absolute inset-x-0 top-0 block h-[2px] origin-left rounded-full bg-[linear-gradient(90deg,#ff5a6e,#ffc2ca)] shadow-[0_0_9px_rgba(255,90,110,0.9)]"
          style={{ transform: "scaleX(0)" }}
        />
      </span>
      <span
        ref={set("laneInFade")}
        className="absolute block h-0"
        style={{ left: px(ringEdge), width: px(nodeEdge - ringEdge), top: `calc(${py(g.cy)} + 1.5px)` }}
      >
        <span
          ref={set("laneIn")}
          className="absolute inset-x-0 top-0 block h-[2px] origin-right rounded-full bg-[linear-gradient(90deg,#fff1dc,#f6dcb0)] shadow-[0_0_9px_rgba(246,220,176,0.9)]"
          style={{ transform: "scaleX(0)" }}
        />
      </span>

      {/* the handshake lights */}
      <span ref={set("handOutX")} className="absolute left-0 block h-0 w-full" style={{ top: `calc(${py(g.cy)} - 2.5px)` }}>
        <span
          ref={set("handOut")}
          className="absolute left-0 top-0 block h-[6px] w-[6px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ffe3e7] shadow-[0_0_12px_4px_rgba(255,90,110,0.85)]"
          style={{ opacity: 0 }}
        />
      </span>
      <span ref={set("handInX")} className="absolute left-0 block h-0 w-full" style={{ top: `calc(${py(g.cy)} + 2.5px)` }}>
        <span
          ref={set("handIn")}
          className="absolute left-0 top-0 block h-[6px] w-[6px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fff6e8] shadow-[0_0_12px_4px_rgba(246,220,176,0.85)]"
          style={{ opacity: 0 }}
        />
      </span>

      {/* the courier */}
      <div ref={set("carriage")} className="absolute left-0 h-0 w-full" style={{ top: py(g.cy), transform: `translate3d(${px(g.cx)},0,0)` }}>
        {/* the tank hangs from its key: the key's axis rides the line, so the key travels the keyway */}
        <div
          ref={set("poseFade")}
          className="absolute left-0 top-0"
          style={{ width: px(T), aspectRatio: `${TW} / ${TH}`, translate: `-50% -${axisPct}%`, opacity: 0 }}
        >
          <div ref={set("pose")} className="absolute inset-0" style={{ transformOrigin: `50% ${axisPct}%` }}>
            {/* light round it, so the metal reads against the dark */}
            <span
              ref={set("aura")}
              className="absolute left-1/2 top-1/2 block h-[125%] w-[140%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(246,220,176,0.28),rgba(246,220,176,0.07)_60%,transparent)]"
              style={{ opacity: 0.75 }}
            />
            <div ref={set("pitch")} className="absolute inset-0" style={{ transformOrigin: `50% ${axisPct}%` }}>
              <div ref={set("turn")} className="absolute inset-0">
                <TankBody />
                <div ref={set("cradle")} className="absolute inset-0">
                  <CradleShadow />
                </div>
                {WHEELS.map(([x, y], i) => (
                  <div
                    key={x}
                    ref={set(`wheel${i}`)}
                    className="absolute"
                    style={{
                      left: `${((x - WHEEL_R) / TW) * 100}%`,
                      top: `${((y - WHEEL_R) / TH) * 100}%`,
                      width: `${((2 * WHEEL_R) / TW) * 100}%`,
                      height: `${((2 * WHEEL_R) / TH) * 100}%`,
                    }}
                  >
                    <WheelFace />
                  </div>
                ))}
                <div ref={set("key")} className="absolute inset-0" style={{ transformOrigin: `50% ${axisPct}%` }}>
                  <KeyArt />
                  {/* the light in the key's bow: Ventrion's mandate going out, the counterpart's commitment coming home */}
                  {(["emberRed", "emberGold"] as const).map((k) => (
                    <span
                      key={k}
                      ref={set(k)}
                      className={`absolute block rounded-full ${
                        k === "emberRed"
                          ? "bg-[radial-gradient(closest-side,#ffe3e7_0%,#ff5a6e_45%,rgba(255,90,110,0)_100%)]"
                          : "bg-[radial-gradient(closest-side,#fffaf0_0%,#f6dcb0_45%,rgba(246,220,176,0)_100%)]"
                      }`}
                      style={{
                        left: `${((HOLE.x - HOLE.r * 1.15) / TW) * 100}%`,
                        top: `${((HOLE.y - HOLE.r * 1.15) / TH) * 100}%`,
                        width: `${((HOLE.r * 2.3) / TW) * 100}%`,
                        height: `${((HOLE.r * 2.3) / TH) * 100}%`,
                        opacity: k === "emberRed" ? 1 : 0,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ventrion's gate: the disc the tank rolls out of, its flares, and the star. Each piece the
          intro animates sits inside a wrapper that does the centring, so the intro (which writes its
          own transform) never moves it off centre. */}
      <span className={`${centred} block`} style={{ ...at(g.cx, g.cy), width: px(2 * g.r0), aspectRatio: "1" }}>
        <span data-flow-rings className="block h-full w-full rounded-full bg-[#0b1226] ring-1 ring-[#f6dcb0]/55" />
      </span>
      {(["flareRed", "flareGold"] as const).map((k) => (
        <span
          key={k}
          ref={set(k)}
          className={`${centred} block rounded-full ${
            k === "flareRed"
              ? "bg-[radial-gradient(closest-side,rgba(255,90,110,0.55),rgba(255,90,110,0.12)_60%,transparent)]"
              : "bg-[radial-gradient(closest-side,rgba(246,220,176,0.6),rgba(246,220,176,0.14)_60%,transparent)]"
          }`}
          style={{ ...at(g.cx, g.cy), width: px(3 * g.r0), aspectRatio: "1", opacity: 0 }}
        />
      ))}
      {(["shockRed", "shockGold"] as const).map((k) => (
        <span
          key={k}
          ref={set(k)}
          className={`${centred} block rounded-full border ${k === "shockRed" ? "border-[#ff7a8a]" : "border-[#f6dcb0]"}`}
          style={{ ...at(g.cx, g.cy), width: px(2 * g.r0), aspectRatio: "1", opacity: 0 }}
        />
      ))}
      <div className={centred} style={{ ...at(g.cx, g.cy), width: px(d.star), aspectRatio: "759 / 767" }}>
        <div data-flow-star className="h-full w-full">
          <div ref={set("star")} className="h-full w-full">
            <svg viewBox={MARK_VIEWBOX} className="block h-full w-full" overflow="visible">
              <path d={MARK_PATH} fill="#f4f0e6" fillRule="evenodd" />
            </svg>
          </div>
        </div>
      </div>

      {/* the counterpart's lock, in front of the key: its red core and keyhole, then the bloom when the key turns */}
      <span className={`${centred} block`} style={{ ...at(g.node, g.cy), width: px(2 * g.nodeR), aspectRatio: "1" }}>
        <span data-flow-node className="block h-full w-full rounded-full bg-[#e0384d] ring-[2px] ring-[#f4f0e6]" />
      </span>
      <span ref={set("nodeShock")} className={`${centred} block rounded-full border border-[#f6dcb0]`} style={{ ...at(g.node, g.cy), width: px(4 * g.nodeR), aspectRatio: "1", opacity: 0 }} />
      <span
        ref={set("nodeGold")}
        className={`${centred} block rounded-full bg-[radial-gradient(closest-side,#fffaf0_0%,#f6dcb0_55%,#e9b877_100%)] shadow-[0_0_14px_4px_rgba(246,220,176,0.55)]`}
        style={{ ...at(g.node, g.cy), width: px(2.3 * g.nodeR), aspectRatio: "1", opacity: 0 }}
      />
      <span ref={set("keyhole")} className={`${centred} block`} style={{ ...at(g.node, g.cy), width: px(1.25 * g.nodeR), aspectRatio: "10 / 14", opacity: 0 }}>
        <span ref={set("keyholeTurn")} className="block h-full w-full">
          <svg viewBox="0 0 10 14" className="block h-full w-full">
            <circle cx={5} cy={4.6} r={3.1} fill="#3a0812" />
            <path d="M3.7,6.4 L2.7,12.6 L7.3,12.6 L6.3,6.4 Z" fill="#3a0812" />
          </svg>
        </span>
      </span>
      {Array.from({ length: 8 }, (_, i) => (
        <span key={i} className="absolute block h-0 w-0" style={{ ...at(g.node, g.cy), transform: `rotate(${i * 45 + 22.5}deg)` }}>
          <span
            ref={set(`spark${i}`)}
            className="absolute left-0 top-0 block h-[1.5px] origin-left -translate-y-1/2 rounded-full bg-[#f6dcb0] shadow-[0_0_6px_rgba(246,220,176,0.9)]"
            style={{ width: d.spark, opacity: 0 }}
          />
        </span>
      ))}

      {/* the commitment, travelling: into the key, then into Ventrion */}
      {(["orbIn", "orbHome"] as const).map((k) => (
        <span key={k} ref={set(`${k}X`)} className="absolute left-0 top-0 block h-0 w-full">
          <span ref={set(`${k}Y`)} className="absolute left-0 top-0 block w-0" style={{ paddingTop: `${(g.h / g.w) * 100}%` }}>
            <span
              ref={set(k)}
              className="absolute left-0 top-0 block -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,#fffaf0,#f6dcb0_55%,rgba(246,220,176,0))] shadow-[0_0_14px_5px_rgba(246,220,176,0.6)]"
              style={{ width: d.orb, height: d.orb, opacity: 0 }}
            />
          </span>
        </span>
      ))}
    </div>
  );
}
