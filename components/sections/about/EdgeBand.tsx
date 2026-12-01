import { EDGE } from "@/lib/content";
import { Emphasis } from "@/components/ui/Emphasis";
import { Reveal } from "@/components/ui/Reveal";

/** A small seeded random, so the lines fall the same way on every visit. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const W = 1600;
const H = 640;
/** Where the many lines meet: the middle of the band's right edge, past the words. */
const FOCUS = { x: W, y: H / 2 };

/** Many fine lines sweeping in from the left and drawing together on one point. */
const LINES = (() => {
  const rand = seeded(19);
  return Array.from({ length: 22 }, (_, i) => {
    const y = -60 + (i / 21) * (H + 120) + (rand() - 0.5) * 18;
    const c1 = 320 + rand() * 260;
    const c2 = 760 + rand() * 220;
    return {
      d: `M-40,${y.toFixed(1)} C${c1.toFixed(0)},${y.toFixed(1)} ${c2.toFixed(0)},${(FOCUS.y + (y - FOCUS.y) * 0.18).toFixed(1)} ${FOCUS.x},${FOCUS.y}`,
      opacity: 0.06 + rand() * 0.1,
      // a few of them brighten and fade in turn
      pulse: i % 4 === 1,
      delay: -(rand() * 7).toFixed(2),
      speed: (5 + rand() * 3).toFixed(2),
    };
  });
})();

/**
 * What sets Ventrion apart, in the burgundy band of "About us": many fine lines drawing
 * together on one point (the many possibilities, brought to one opportunity), a few of
 * them brightening in turn, a warm glow that drifts, and a slow sheen across it all.
 * The statement in the display serif, its key words in champagne, and the three things
 * Ventrion brings set beside it.
 */
export function EdgeBand() {
  return (
    <div className="edge-band relative isolate mt-[clamp(4rem,8vw,7rem)] overflow-hidden bg-burgundy text-paper">
      {/* depth: a deeper burgundy below, a warm glow that drifts above */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(115deg,#7d1323_0%,#a01d30_38%,#b52336_62%,#c3324a_100%)]" />
      <div aria-hidden="true" className="edge-glow absolute -right-[12%] -top-[40%] -z-10 h-[150%] w-[70%] rounded-full bg-[radial-gradient(closest-side,rgba(255,214,170,0.32),rgba(255,190,160,0.1)_55%,transparent)]" />

      {/* the lines: stretched to the band at any size (their strokes stay hairline-thin) */}
      <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 -z-10 h-full w-full opacity-45 sm:opacity-100">
        <g fill="none" stroke="#f4f0e6" strokeLinecap="round">
          {LINES.map((line, i) => (
            <path
              key={i}
              d={line.d}
              strokeOpacity={line.opacity}
              strokeWidth={line.pulse ? 1.2 : 1}
              vectorEffect="non-scaling-stroke"
              className={line.pulse ? "edge-line" : undefined}
              style={line.pulse ? { animationDuration: `${line.speed}s`, animationDelay: `${line.delay}s` } : undefined}
            />
          ))}
        </g>
      </svg>

      {/* a slow sheen across the band */}
      <div aria-hidden="true" className="edge-sheen pointer-events-none absolute inset-y-0 -left-1/3 -z-10 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(255,236,214,0.12),transparent)]" />

      <div className="shell grid gap-10 py-[clamp(3.5rem,7vw,6rem)] lg:grid-cols-12 lg:items-center lg:gap-8">
        <Reveal stagger={0.12} className="lg:col-span-8">
          <p data-reveal className="max-w-[18ch] text-balance font-serif text-[clamp(2.3rem,4.6vw,4.4rem)] font-medium leading-[1.04] tracking-[-0.01em] text-paper">
            <Emphasis text={EDGE.statement} className="text-[#f6dcb0]" />
          </p>
          <p data-reveal className="mt-6 max-w-[38rem] text-[16px] leading-[1.8] text-paper/85 sm:text-[17px]">
            {EDGE.body}
          </p>
        </Reveal>

        {/* the three things Ventrion brings */}
        <Reveal as="ul" stagger={0.12} className="grid grid-cols-3 border-t border-paper/25 lg:col-span-3 lg:col-start-10 lg:grid-cols-1 lg:border-l lg:border-t-0">
          {EDGE.pillars.map((pillar, i) => (
            <li
              key={pillar}
              data-reveal
              className={`flex flex-col gap-2 pt-5 lg:flex-row lg:items-center lg:gap-4 lg:py-5 lg:pl-7 ${i > 0 ? "border-l border-paper/25 pl-3 sm:pl-5 lg:border-l-0 lg:border-t" : ""}`}
            >
              <span className="font-sans text-[11px] font-medium tracking-[0.2em] text-[#f6dcb0] tabular-nums">0{i + 1}</span>
              <span className="font-serif text-[1.08rem] italic leading-none text-paper min-[400px]:text-[1.2rem] sm:text-[1.6rem] lg:text-[1.85rem]">{pillar}</span>
            </li>
          ))}
        </Reveal>
      </div>
    </div>
  );
}
