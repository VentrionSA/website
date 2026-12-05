import { EDGE } from "@/lib/content";
import { Emphasis } from "@/components/ui/Emphasis";
import { Reveal } from "@/components/ui/Reveal";
import { BandArt } from "@/components/ui/BandArt";

/**
 * What sets Ventrion apart, in the burgundy band of "About us": a pretitle (as in the
 * values band), the statement in the display serif with its key words in champagne, and
 * a faint drawing of a carrier on the swell behind it.
 */
export function EdgeBand() {
  return (
    <div className="edge-band relative isolate mt-10 sm:mt-[clamp(4rem,8vw,7rem)] overflow-hidden bg-burgundy text-paper">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-burgundy" />
      <BandArt kind="maritime" />

      <Reveal className="shell flex flex-col gap-5 py-[clamp(1.25rem,3vw,2.25rem)] lg:flex-row lg:items-center lg:gap-12">
        <p className="shrink-0 font-text text-[12px] font-medium uppercase tracking-[0.2em] text-[#f6dcb0] sm:text-[13px]">{EDGE.label}</p>
        <span aria-hidden="true" className="h-px w-12 shrink-0 bg-paper/60 lg:h-16 lg:w-px" />
        <div>
          <p className="max-w-[18ch] text-balance font-serif text-[clamp(2.1rem,4vw,3.8rem)] font-medium leading-[1.04] tracking-[-0.01em] text-paper">
            <Emphasis text={EDGE.statement} className="text-[#f6dcb0]" />
          </p>
          <p className="mt-4 max-w-[38rem] font-serif text-[1.2rem] italic leading-snug text-paper/90 text-pretty sm:text-[1.4rem]">{EDGE.body}</p>
        </div>
      </Reveal>
    </div>
  );
}
