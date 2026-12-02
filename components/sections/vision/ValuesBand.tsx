import { VALUES_STATEMENT } from "@/lib/content";
import { Emphasis } from "@/components/ui/Emphasis";
import { Reveal } from "@/components/ui/Reveal";

/**
 * The burgundy band closing "Mission, Vision & Values": what Ventrion values above all,
 * over a deep burgundy with two great rings on the right that meet and overlap, the
 * shared interest between them lit and a light breathing at its heart, and a warm glow.
 */

/** Two rings of radius R, their centres 2 × D apart; they cross at (0, ±MEET). */
const R = 176;
const D = 78;
const MEET = Math.sqrt(R * R - D * D);

export function ValuesBand() {
  return (
    <div className="relative isolate overflow-hidden bg-burgundy text-paper">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(115deg,#7d1323_0%,#a01d30_40%,#b52336_66%,#c3324a_100%)]" />
      <div aria-hidden="true" className="band-glow absolute -right-[8%] top-1/2 -z-10 h-[190%] w-[60%] -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,214,170,0.3),rgba(255,190,160,0.08)_55%,transparent)]" />

      {/* two rings meeting: the shared interest */}
      <svg
        aria-hidden="true"
        viewBox="-300 -215 600 430"
        className="absolute right-[-15rem] top-[86%] -z-10 h-[28rem] w-[39rem] -translate-y-1/2 opacity-70 lg:right-[-10%] lg:top-1/2 lg:h-[26rem] lg:w-[36rem] lg:opacity-100 xl:right-[-5%] xl:h-[30rem] xl:w-[42rem]"
      >
        <defs>
          <clipPath id="values-band-lens">
            <circle cx={-D} r={R} />
          </clipPath>
        </defs>
        <circle cx={D} r={R} clipPath="url(#values-band-lens)" fill="#f6dcb0" fillOpacity={0.09} />
        <g fill="none" strokeWidth={0.9}>
          <circle cx={-D} r={R} stroke="#f4f0e6" strokeOpacity={0.26} />
          <circle cx={D} r={R} stroke="#f6dcb0" strokeOpacity={0.36} strokeDasharray="2 7" className="values-band-ring" />
          <circle cx={-D} r={R + 22} stroke="#f4f0e6" strokeOpacity={0.09} />
          <circle cx={D} r={R + 22} stroke="#f4f0e6" strokeOpacity={0.09} />
        </g>
        <line x1={0} y1={-MEET} x2={0} y2={MEET} stroke="#f6dcb0" strokeOpacity={0.2} strokeWidth={0.8} strokeDasharray="1 5" />
        <circle cy={-MEET} r={3} fill="#f6dcb0" fillOpacity={0.75} />
        <circle cy={MEET} r={3} fill="#f6dcb0" fillOpacity={0.75} />
        <circle r={14} fill="none" stroke="#f6dcb0" strokeOpacity={0.5} strokeWidth={0.8} className="band-ring" />
        <circle r={3.6} fill="#f6dcb0" />
      </svg>

      <Reveal className="shell flex flex-col gap-5 py-[clamp(1.25rem,3vw,2.25rem)] lg:flex-row lg:items-center lg:gap-12">
        <p className="shrink-0 font-text text-[12px] font-medium uppercase tracking-[0.2em] text-[#f6dcb0] sm:text-[13px]">{VALUES_STATEMENT.label}</p>
        <span aria-hidden="true" className="h-px w-12 shrink-0 bg-paper/60 lg:h-16 lg:w-px" />
        <div>
          <p className="max-w-[22ch] text-balance font-serif text-[clamp(2rem,3.6vw,3.3rem)] font-medium leading-[1.06] text-paper">
            <Emphasis text={VALUES_STATEMENT.statement} className="text-[#f6dcb0]" />
          </p>
          <p className="mt-4 max-w-[33rem] font-serif text-[1.2rem] italic leading-snug text-[#f6dcb0] sm:text-[1.4rem]">{VALUES_STATEMENT.support}</p>
        </div>
      </Reveal>
    </div>
  );
}
