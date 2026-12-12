import { MARK_PATH, MARK_VIEWBOX } from "@/components/brand/logo-paths";

/**
 * The pendant seal: the foot of a sealed instrument, standing in the band of the page's own ivory that
 * the hero carries below the regions and above About us (below 1024px, where that band exists).
 *
 * A consul's authority was never asserted, it was AUTHENTICATED. So the sheet is ruled to its margins,
 * two slits are cut in it, a cord is threaded through them and the seal is pressed at its foot —
 * sigillum pendens, the seal that hangs. That division is the whole piece: above the rule the written
 * instrument, in ink; below it the impression, which carries NO ink at all. The seal is a blind emboss —
 * the Ventrion star as the device, a legend in small tracked capitals (VENTRION, and INTER PARTES,
 * "between the parties", which is the consul's office exactly), concentric rules, and a rim with the
 * small nick the matrix left as it lifted. Ink for what is written, light and shade for what is sworn.
 *
 * COMPOSED FOR THE GLASS. At landing, most of this band sits behind Safari's translucent bottom bar, so
 * the piece is built in two registers. The rules, the cut slits, the cord and its red binding stand well
 * above the bar and read at once. The seal is pitched so its crown clears even a fully expanded bar
 * (its top is 64px down a 192px band): at rest you see the rim, the device and VENTRION in the open with
 * the foot of the medallion dissolving into frost, and the deeper the bar the more of it is ghost. The
 * bar then retracts and the fine register resolves — the lower legend, the off-centre strike, the nick.
 * Discretion, then disclosure, and the browser's own chrome does the reveal with no script involved.
 * The broad tones (the domed wax, the pillow of paper pressed up around it) are what survive the blur;
 * the hairlines are what reward the open state. Neither state is left with nothing to look at.
 *
 * One accent only: the cord is bound in Ventrion Red, as the most solemn instruments were corded in red
 * silk. Everything else is Ventrion Green and Graphite Grey at a whisper on the page ivory.
 *
 * Decorative throughout: aria-hidden, nothing focusable, no text read out, no pointer target.
 */
export function PendantSeal({ className = "", id = "pendant-seal" }: { className?: string; id?: string }) {
  /** The seal, in the pendant's own units (1 unit renders as 1px): centre and radius of the wax. */
  const C = 60;
  const CY = 97;
  const R = 45;
  /** The device, and the aspect of the star's own artwork. */
  const STAR = 38;
  const STAR_H = (STAR * 767) / 759;
  /** A hand-struck matrix never lands quite concentric with the wax. The field is set a hair off. */
  const STRIKE = "translate(0.5 -0.45)";

  return (
    <div aria-hidden="true" className={`pointer-events-none relative h-full min-h-48 w-full select-none overflow-hidden ${className}`}>
      <style>{`
@keyframes vps-hang { 0%{transform:rotate(0deg)} 25%{transform:rotate(0.3deg)} 50%{transform:rotate(0deg)} 75%{transform:rotate(-0.3deg)} 100%{transform:rotate(0deg)} }
.vps-hang { transform-origin: 50% 0; animation: vps-hang 19s ease-in-out infinite; will-change: transform; }
.vps-relief { filter: drop-shadow(-0.55px -0.55px 0.4px var(--emboss-light)) drop-shadow(0.6px 0.75px 0.5px var(--emboss-shade)) drop-shadow(0 0.8px 1.6px rgb(18 58 47 / 0.07)); }
.vps-pillow { filter: drop-shadow(0 1.7px 3.4px rgb(18 58 47 / 0.15)) drop-shadow(0 0.4px 0.7px rgb(18 58 47 / 0.12)); }
@media (prefers-reduced-motion: reduce) { .vps-hang { animation: none; transform: none; } }
`}</style>

      {/* The pendant: the cord and the seal, pivoting in the slits as a hung seal does. One small
          composited element, 19s and a third of a degree each way — under the threshold of reading as
          motion, and still for reduced motion. Delete the class and nothing else changes. */}
      <div className="absolute left-1/2 top-[12px] -translate-x-1/2">
        <div className="vps-hang">
          <svg viewBox="0 0 120 150" width={120} height={150} aria-hidden="true" className="block overflow-visible">
            <defs>
              {/* the wax, domed and lit from the upper left, as the relief is */}
              <radialGradient id={`${id}-wax`} cx="0.5" cy="0.5" r="0.74" fx="0.37" fy="0.32">
                <stop offset="0%" stopColor="#ffffff" stopOpacity={0.24} />
                <stop offset="52%" stopColor="#ffffff" stopOpacity={0.077} />
                <stop offset="84%" stopColor="#123a2f" stopOpacity={0.05} />
                <stop offset="100%" stopColor="#123a2f" stopOpacity={0.14} />
              </radialGradient>
              {/* the legend's two arcs: the upper grows outward from its baseline, the lower inward, so
                  both stand in one annulus and both read the right way up */}
              <path id={`${id}-upper`} d={`M ${C - 35.5} ${CY} A 35.5 35.5 0 0 1 ${C + 35.5} ${CY}`} fill="none" />
              <path id={`${id}-lower`} d={`M ${C - 41.4} ${CY} A 41.4 41.4 0 0 0 ${C + 41.4} ${CY}`} fill="none" />
            </defs>

            {/* the cord: two strands drawn straight by the weight below them, in Graphite Grey */}
            <g fill="none" stroke="#626a67" strokeOpacity={0.5} strokeWidth={1.1} strokeLinecap="round">
              <path d="M 49 0 C 48.4 15 55.2 40 58.4 56" />
              <path d="M 71 0 C 71.6 15 64.8 40 61.6 56" />
            </g>
            {/* bound in red where it enters the wax: the one accent on the piece */}
            <rect x={55.5} y={46.9} width={9} height={1.7} rx={0.85} fill="#b32638" />

            {/* The impression. This first disc is the page's own colour, so it draws nothing — it is
                here only to cast the pillow of paper pushed up around a raised boss. */}
            <circle className="vps-pillow" cx={C} cy={CY} r={R} fill="#f4f0e6" />
            <circle cx={C} cy={CY} r={R} fill={`url(#${id}-wax)`} />

            {/* Everything from here is blind: the house green at a whisper, drawn by light and shade. */}
            <g className="vps-relief">
              {/* the rim, and the small nick the matrix left as it lifted, at seven o'clock */}
              <circle cx={C} cy={CY} r={43.6} fill="none" stroke="#123a2f" strokeOpacity={0.17} strokeWidth={1.1} pathLength={274} strokeDasharray="103 3 168" />
              <circle cx={C} cy={CY} r={42} fill="none" stroke="#123a2f" strokeOpacity={0.1} strokeWidth={0.45} />

              {/* the legend, in the house's small tracked capitals (Manrope 500, as the navigation is) */}
              <g className="font-sans" fill="#123a2f" fillOpacity={0.19} fontWeight={500}>
                <text fontSize={5.9} letterSpacing={2.35} textAnchor="middle" dx={1.18}>
                  <textPath href={`#${id}-upper`} startOffset="50%">
                    VENTRION
                  </textPath>
                </text>
                <text fontSize={5.3} letterSpacing={1.65} textAnchor="middle" dx={0.83}>
                  <textPath href={`#${id}-lower`} startOffset="50%">
                    INTER PARTES
                  </textPath>
                </text>
                {/* a lozenge closing the legend at either side */}
                {[C - 38.5, C + 38.5].map((x) => (
                  <path key={x} d={`M ${x} ${CY - 1.25} L ${x + 1.25} ${CY} L ${x} ${CY + 1.25} L ${x - 1.25} ${CY} Z`} fillOpacity={0.26} />
                ))}
              </g>

              {/* the field, struck a hair off centre: two more rules, and the device filling them */}
              <g transform={STRIKE}>
                <circle cx={C} cy={CY} r={33.8} fill="none" stroke="#123a2f" strokeOpacity={0.145} strokeWidth={0.85} />
                <circle cx={C} cy={CY} r={31.7} fill="none" stroke="#123a2f" strokeOpacity={0.09} strokeWidth={0.4} />
                <svg x={C - STAR / 2} y={CY - STAR_H / 2} width={STAR} height={STAR_H} viewBox={MARK_VIEWBOX} overflow="visible">
                  <path d={MARK_PATH} fill="#123a2f" fillOpacity={0.155} fillRule="evenodd" />
                </svg>
              </g>
            </g>
          </svg>
        </div>
      </div>

      {/* The sheet: ruled to its margins, and cut. This layer stands over the cord, so the strands pass
          behind the paper and the ruled lines break at each slit, which is what makes the threading read. */}
      <div className="absolute inset-x-0 top-0 px-[var(--gutter,1.25rem)]">
        <div className="relative">
          <span className="absolute inset-x-0 top-[16px] block h-px bg-mark/[0.18]" />
          <span className="absolute left-0 top-[16px] block h-[4px] w-px bg-mark/[0.18]" />
          <span className="absolute right-0 top-[16px] block h-[4px] w-px bg-mark/[0.18]" />
          <span className="absolute inset-x-[14%] top-[20px] block h-px bg-mark/[0.1]" />
          {/* the two slits: a chip of the page's own colour where the sheet is cut, the cut a hairline in it */}
          {[-11, 11].map((dx) => (
            <span key={dx} className="absolute top-[12px] block h-[12px] w-[5px] bg-ink" style={{ left: `calc(50% + ${dx}px)`, transform: "translateX(-50%)" }}>
              <span className="absolute left-1/2 top-0 block h-full w-px -translate-x-1/2 bg-mark/[0.45]" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
