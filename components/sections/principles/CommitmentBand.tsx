import Image from "next/image";
import oculus from "@/assets/images/backdrops/sky-oculus.jpg";

/**
 * The green band of "Our commitment": the line Ventrion works by, over a deep green that
 * deepens to one side and a slow spiral of fine lines turning on the other. A soft glow
 * breathes at its centre, where the arms meet.
 */

/** One arm of the spiral: r grows evenly with the angle (an Archimedean spiral). */
function arm(turns: number, start: number) {
  const points: string[] = [];
  const end = turns * Math.PI * 2;
  for (let t = 0; t <= end; t += 0.1) {
    const r = 5 + 9.2 * t;
    const a = t + start;
    points.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
  }
  return `M${points.join(" L")}`;
}

const ARMS = Array.from({ length: 6 }, (_, i) => ({ d: arm(3.2, (i * Math.PI) / 3), opacity: i % 2 ? 0.1 : 0.16 }));
const RINGS = [70, 128, 186, 244];

export function CommitmentBand() {
  return (
    <div className="relative isolate overflow-hidden bg-ivory text-paper">
      {/* depth: deeper green to the left, a little lighter where the spiral turns */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(110deg,#0a241d_0%,#103429_42%,#174536_72%,#1d5141_100%)]" />
      {/* a woven oculus open to the sky, its spiral under the green: the right of the band */}
      <div aria-hidden="true" className="absolute inset-y-0 right-0 -z-10 w-full opacity-45 mix-blend-luminosity [mask-image:linear-gradient(90deg,transparent_0%,#000_55%)] [-webkit-mask-image:linear-gradient(90deg,transparent_0%,#000_55%)] lg:w-[62%]">
        <Image src={oculus} alt="" fill sizes="(min-width: 1024px) 62vw, 100vw" quality={80} className="object-cover object-[50%_45%]" />
      </div>
      <div aria-hidden="true" className="band-glow absolute -right-[8%] top-1/2 -z-10 h-[190%] w-[60%] -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(159,211,189,0.2),rgba(246,220,176,0.06)_55%,transparent)]" />

      {/* the spiral, turning slowly */}
      <svg
        aria-hidden="true"
        viewBox="-260 -260 520 520"
        className="absolute right-[-25rem] top-[88%] -z-10 h-[46rem] w-[46rem] -translate-y-1/2 opacity-80 lg:right-[2%] lg:top-1/2 lg:opacity-100"
      >
        <g fill="none" strokeLinecap="round">
          {RINGS.map((r, i) => (
            <circle key={r} r={r} stroke="#f4f0e6" strokeOpacity={0.07 + i * 0.01} strokeWidth={0.8} strokeDasharray={i % 2 ? "1 7" : undefined} />
          ))}
          <g className="band-spiral">
            {ARMS.map((a, i) => (
              <path key={i} d={a.d} stroke="#f4f0e6" strokeOpacity={a.opacity} strokeWidth={0.9} />
            ))}
          </g>
        </g>
        {/* where the arms meet */}
        <circle r={16} fill="none" stroke="#f6dcb0" strokeOpacity={0.45} strokeWidth={0.8} className="band-ring" />
        <circle r={3.2} fill="#f6dcb0" />
      </svg>

      <div className="shell flex flex-col gap-5 py-[clamp(1.25rem,3vw,2.25rem)] lg:flex-row lg:items-center lg:gap-12">
        <p className="shrink-0 font-text text-[12px] font-medium uppercase tracking-[0.2em] text-[#f6dcb0] sm:text-[13px]">How we see it</p>
        <span aria-hidden="true" className="h-px w-12 shrink-0 bg-burgundy lg:h-16 lg:w-px" />
        <p className="max-w-[22ch] text-balance font-serif text-[clamp(2rem,3.6vw,3.4rem)] font-medium leading-[1.06] text-paper">
          Wherever the deal goes, <em className="text-[#f6dcb0]">we honour our commitments.</em>
        </p>
      </div>
      <p className="absolute bottom-2 right-3 font-sans text-[9px] uppercase tracking-[0.18em] text-paper/35">Photograph: Chris Ruefli</p>
    </div>
  );
}
