"use client";

import { useEffect, useState } from "react";
import { MARK_PATH } from "@/components/brand/logo-paths";
import { ACCENT } from "@/lib/palette";

/**
 * The mission, drawn: the closed circle of the trade kept closed, its members around the ring.
 * Inside it the old way winds from the first meeting to the outcome, stopping and doubling back;
 * Ventrion's course runs straight through the star instead, each stage marked as it passes, and
 * arrives at the best possible outcome. A light travels the course again and again (still for
 * reduced motion).
 */

const LINE = "rgb(24 67 53 / 0.5)";
const GREEN = "#184335";
const BURGUNDY = ACCENT;
const INK = "#f4f0e6";

const C = { x: 226, y: 100 };
const RING = 82;
const STAR = 34;
const STAR_SCALE = STAR / 767;

const A = { x: C.x - RING, y: C.y };
const B = { x: C.x + RING, y: C.y };
const MEMBERS = Array.from({ length: 14 }, (_, i) => (i * 360) / 14).filter((d) => d !== 0 && d !== 180 && Math.round(d) !== 180);

/** The old way: long, wandering, doubling back. */
const WINDING = `M${A.x} ${A.y} C ${A.x + 20} ${A.y - 60}, ${C.x - 40} ${C.y - 70}, ${C.x - 10} ${C.y - 38} S ${C.x - 70} ${C.y + 10}, ${C.x - 30} ${C.y + 46} S ${C.x + 30} ${C.y + 70}, ${C.x + 22} ${C.y + 20} S ${C.x + 70} ${C.y - 66}, ${C.x + 50} ${C.y - 24} S ${B.x - 6} ${B.y + 40}, ${B.x} ${B.y}`;
/** Ventrion's course: straight through the star. */
const COURSE = `M${A.x} ${A.y} L${B.x} ${B.y}`;
const STAGES = [A.x + 22, A.x + 44, B.x - 44, B.x - 22];

export function ClosedCircle() {
  const [still, setStill] = useState(false);
  useEffect(() => setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches), []);

  return (
    <svg viewBox="0 0 480 200" className="block h-auto w-full overflow-visible" role="img" aria-label="A closed circle of counterparts. Inside it a long winding route gives way to a straight course through the Ventrion star, from the first meeting to the best possible outcome.">
      {/* the circle, kept closed */}
      <circle cx={C.x} cy={C.y} r={RING} fill="#e3e6dd" fillOpacity={0.55} stroke={GREEN} strokeOpacity={0.7} strokeWidth={1.1} />
      <circle cx={C.x} cy={C.y} r={RING + 9} fill="none" stroke={LINE} strokeOpacity={0.5} strokeWidth={0.6} strokeDasharray="2 5" />
      {MEMBERS.map((deg) => {
        const a = (deg * Math.PI) / 180;
        return <circle key={deg} cx={C.x + RING * Math.cos(a)} cy={C.y + RING * Math.sin(a)} r={3.2} fill={INK} stroke={GREEN} strokeWidth={1} />;
      })}

      {/* the old way */}
      <path d={WINDING} fill="none" stroke={LINE} strokeWidth={0.9} strokeDasharray="2.5 4" strokeLinecap="round" />

      {/* Ventrion's course and its stages */}
      <path d={COURSE} fill="none" stroke={BURGUNDY} strokeWidth={1.5} strokeLinecap="round" className="vm-course-draw" pathLength={1} />
      {STAGES.map((x) => (
        <circle key={x} cx={x} cy={C.y} r={2.4} fill={BURGUNDY} stroke={INK} strokeWidth={1} />
      ))}

      {/* the star at the centre */}
      <circle cx={C.x} cy={C.y} r={STAR / 2 + 7} fill={INK} stroke={LINE} strokeWidth={0.8} />
      <path d={MARK_PATH} fillRule="evenodd" fill={GREEN} transform={`translate(${C.x - (759 * STAR_SCALE) / 2} ${C.y - STAR / 2}) scale(${STAR_SCALE})`} />

      {/* the first meeting and the best possible outcome */}
      <circle cx={A.x} cy={A.y} r={5} fill={GREEN} stroke={INK} strokeWidth={1.6} />
      <circle cx={B.x} cy={B.y} r={13} fill="none" stroke={BURGUNDY} strokeOpacity={0.4} strokeWidth={0.9} className="flow-node-ring" />
      <circle cx={B.x} cy={B.y} r={6} fill={BURGUNDY} stroke={INK} strokeWidth={2} />

      {still ? null : (
        <g>
          <circle r={7} fill={BURGUNDY} fillOpacity={0.18}>
            <animateMotion dur="3.6s" repeatCount="indefinite" path={COURSE} keyPoints="0;1;1" keyTimes="0;0.8;1" calcMode="linear" />
          </circle>
          <circle r={3} fill={BURGUNDY}>
            <animateMotion dur="3.6s" repeatCount="indefinite" path={COURSE} keyPoints="0;1;1" keyTimes="0;0.8;1" calcMode="linear" />
          </circle>
        </g>
      )}

      <g className="font-serif" fill={GREEN} fontSize={14} fontStyle="italic">
        <text x={A.x - 14} y={A.y + 4} textAnchor="end" fillOpacity={0.8}>
          The first meeting
        </text>
        <text x={B.x + 20} y={B.y + 4} fill={BURGUNDY}>
          The best possible outcome
        </text>
      </g>
    </svg>
  );
}
