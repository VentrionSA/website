"use client";

import { useEffect, useState } from "react";
import { MARK_PATH } from "@/components/brand/logo-paths";
import { ACCENT } from "@/lib/palette";

/**
 * The vision, drawn: the global highway. After the owner's photograph — laden vessels holding their
 * lane, seen from above, while a road crosses over them and the lorries run its deck — the sea lane
 * and the road meet at the Ventrion star. The vessels keep coming and the lorries keep running; both
 * hold still for reduced motion. Drawn in the colours of the other drawings.
 */

const LINE = "rgb(24 67 53 / 0.5)";
const GREEN = "#123a2f";
const SAGE = "#5b796c";
const BURGUNDY = ACCENT;
const INK = "#f4f0e6";
const GREY = "#626a67";

/** The deck of the road, and the line down its middle. */
const DECK = { top: 78, bottom: 122, mid: 100 };
/** The sea lane: its centre line and the water either side of a vessel. */
const LANE = { x: 240, half: 22 };
/** A vessel bow to stern, and her beam. The two of them hold the composition of the photograph: one
 *  standing off the road, one through it. They only breathe on the swell; the lorries do the running. */
const SHIP = { length: 72, beam: 30 };
const BOWS = [2, 124];
const STAR = 28;
const STAR_SCALE = STAR / 767;

/** A laden vessel seen from above, her bow at the origin: hull, container stacks, deckhouse, wake. */
function Vessel({ y, seed }: { y: number; seed: number }) {
  const b = SHIP.beam / 2;
  // a long bow taper, as a container vessel has, so she reads as a ship and not a tile
  const hull = `M0 0 C ${b * 0.34} 5, ${b} 12, ${b} 22 L ${b} ${SHIP.length} L ${-b} ${SHIP.length} L ${-b} 22 C ${-b} 12, ${-b * 0.34} 5, 0 0 Z`;
  // the stacks: three abreast, a few of them in the action colour, as the photograph has them
  const palette = [SAGE, BURGUNDY, GREY, SAGE, BURGUNDY, INK, GREY, SAGE, BURGUNDY, GREY, SAGE, INK, BURGUNDY, GREY, SAGE];
  const boxes: { x: number; y: number; fill: string }[] = [];
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      boxes.push({ x: -7.6 + col * 7.6, y: 26 + row * 7.6, fill: palette[(seed * 7 + row * 3 + col) % palette.length] });
    }
  }
  return (
    <g transform={`translate(${LANE.x} ${y})`}>
      <path d={hull} fill="#e3e6dd" fillOpacity={0.85} stroke={GREEN} strokeOpacity={0.8} strokeWidth={0.9} strokeLinejoin="round" />
      {/* the gear on her forecastle */}
      <path d={`M${-b * 0.42} 19 L0 11 L${b * 0.42} 19`} fill="none" stroke={GREEN} strokeOpacity={0.5} strokeWidth={0.7} strokeLinecap="round" />
      {boxes.map((box) => (
        <rect
          key={`${box.x}-${box.y}`}
          x={box.x - 3.5}
          y={box.y}
          width={7}
          height={6.2}
          rx={0.5}
          fill={box.fill}
          fillOpacity={box.fill === INK ? 0.95 : 0.75}
          stroke={GREEN}
          strokeOpacity={0.4}
          strokeWidth={0.35}
        />
      ))}
      {/* the deckhouse at her stern */}
      <rect x={-9} y={SHIP.length - 11} width={18} height={7.5} rx={0.8} fill={INK} stroke={GREEN} strokeOpacity={0.65} strokeWidth={0.8} />
      <line x1={-5.5} y1={SHIP.length - 7.2} x2={5.5} y2={SHIP.length - 7.2} stroke={GREEN} strokeOpacity={0.45} strokeWidth={0.5} />
      {/* her wake, trailing astern */}
      <g fill="none" stroke={LINE} strokeOpacity={0.4} strokeWidth={0.55} strokeLinecap="round">
        <path d={`M${-b * 0.55} ${SHIP.length + 3} C ${-b * 1.1} ${SHIP.length + 14}, ${-b * 0.85} ${SHIP.length + 22}, ${-b * 1.45} ${SHIP.length + 32}`} />
        <path d={`M${b * 0.55} ${SHIP.length + 3} C ${b * 1.1} ${SHIP.length + 14}, ${b * 0.85} ${SHIP.length + 22}, ${b * 1.45} ${SHIP.length + 32}`} />
        <path d={`M0 ${SHIP.length + 5} L0 ${SHIP.length + 28}`} strokeDasharray="2 5" />
      </g>
    </g>
  );
}

/** A lorry on the deck, drawn as the photograph has them: a box and its cab. */
function Lorry({ x, y, fill }: { x: number; y: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={0} y={0} width={26} height={10} rx={1.2} fill={fill} fillOpacity={fill === INK ? 1 : 0.85} stroke={GREEN} strokeOpacity={0.55} strokeWidth={0.6} />
      <rect x={26.8} y={0.9} width={8} height={8.2} rx={1.2} fill={GREY} fillOpacity={0.85} stroke={GREEN} strokeOpacity={0.55} strokeWidth={0.6} />
    </g>
  );
}

export function VesselHighway() {
  const [still, setStill] = useState(false);
  useEffect(() => setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches), []);
  const move = still ? "" : " vh-lane";
  const run = still ? "" : "vh-lorry";
  const runBack = still ? "" : "vh-lorry-back";

  return (
    <svg
      viewBox="0 0 480 200"
      className="block h-auto w-full overflow-visible"
      role="img"
      aria-label="Seen from above: laden container vessels holding a sea lane, a road crossing over them with lorries running its deck, and the Ventrion star where the lane and the road meet."
    >
      <defs>
        <clipPath id="vh-sea">
          <rect x={0} y={0} width={480} height={200} />
        </clipPath>
        <clipPath id="vh-deck">
          <rect x={0} y={DECK.top} width={480} height={DECK.bottom - DECK.top} />
        </clipPath>
      </defs>

      {/* the water, drawn only as the long swell running with the lane */}
      <g stroke={LINE} strokeOpacity={0.16} strokeWidth={0.6} fill="none">
        {[16, 40, 160, 184].map((y) => (
          <path key={y} d={`M10 ${y} C 130 ${y - 3.5}, 350 ${y + 3.5}, 470 ${y}`} />
        ))}
      </g>

      {/* the lane the vessels hold */}
      <g stroke={LINE} strokeOpacity={0.3} strokeWidth={0.6} strokeDasharray="2 5">
        <line x1={LANE.x - LANE.half - 12} y1={0} x2={LANE.x - LANE.half - 12} y2={200} />
        <line x1={LANE.x + LANE.half + 12} y1={0} x2={LANE.x + LANE.half + 12} y2={200} />
      </g>

      {/* the vessels, drawn first so the road crosses over them */}
      <g clipPath="url(#vh-sea)">
        <g className={move.trim()}>
          {BOWS.map((y, i) => (
            <Vessel key={y} y={y} seed={i} />
          ))}
        </g>
      </g>

      {/* the road, carried over the lane */}
      <g>
        <rect x={0} y={DECK.top} width={480} height={DECK.bottom - DECK.top} fill={INK} />
        <line x1={0} y1={DECK.top} x2={480} y2={DECK.top} stroke={GREEN} strokeOpacity={0.75} strokeWidth={1.2} />
        <line x1={0} y1={DECK.bottom} x2={480} y2={DECK.bottom} stroke={GREEN} strokeOpacity={0.75} strokeWidth={1.2} />
        {/* the parapets */}
        <g stroke={LINE} strokeOpacity={0.5} strokeWidth={0.5}>
          {Array.from({ length: 33 }, (_, i) => 5 + i * 15).map((x) => (
            <line key={`p${x}`} x1={x} y1={DECK.top + 0.6} x2={x} y2={DECK.top + 4} />
          ))}
          {Array.from({ length: 33 }, (_, i) => 5 + i * 15).map((x) => (
            <line key={`q${x}`} x1={x} y1={DECK.bottom - 4} x2={x} y2={DECK.bottom - 0.6} />
          ))}
        </g>
        {/* the lane markings, and Ventrion Red down the middle in place of the double yellow */}
        <line x1={0} y1={DECK.top + 11} x2={480} y2={DECK.top + 11} stroke={LINE} strokeOpacity={0.55} strokeWidth={0.8} strokeDasharray="9 10" />
        <line x1={0} y1={DECK.bottom - 11} x2={480} y2={DECK.bottom - 11} stroke={LINE} strokeOpacity={0.55} strokeWidth={0.8} strokeDasharray="9 10" />
        <line x1={0} y1={DECK.mid - 1.2} x2={480} y2={DECK.mid - 1.2} stroke={BURGUNDY} strokeOpacity={0.8} strokeWidth={1} />
        <line x1={0} y1={DECK.mid + 1.2} x2={480} y2={DECK.mid + 1.2} stroke={BURGUNDY} strokeOpacity={0.8} strokeWidth={1} />
      </g>

      {/* the lorries running the deck, each way */}
      <g clipPath="url(#vh-deck)">
        <g className={run}>
          <Lorry x={-44} y={DECK.top + 5.5} fill={BURGUNDY} />
        </g>
        <g className={run} style={still ? undefined : { animationDuration: "21s", animationDelay: "-8s" }}>
          <Lorry x={-44} y={DECK.top + 5.5} fill={SAGE} />
        </g>
        <g className={runBack}>
          <Lorry x={488} y={DECK.mid + 5.5} fill={INK} />
        </g>
      </g>

      {/* the star where the lane and the road meet */}
      <circle cx={LANE.x} cy={DECK.mid} r={STAR / 2 + 6} fill={INK} stroke={LINE} strokeWidth={0.8} />
      <path d={MARK_PATH} fillRule="evenodd" fill={BURGUNDY} transform={`translate(${LANE.x - (759 * STAR_SCALE) / 2} ${DECK.mid - STAR / 2}) scale(${STAR_SCALE})`} />

      <g className="font-serif" fill={GREY} fontSize={14} fontStyle="italic">
        <text x={8} y={DECK.top - 14} fillOpacity={0.85}>
          Principals
        </text>
        <text x={472} y={DECK.bottom + 24} textAnchor="end" fillOpacity={0.85}>
          Counterparties
        </text>
      </g>
    </svg>
  );
}
