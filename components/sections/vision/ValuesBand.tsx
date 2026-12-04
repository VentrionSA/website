import { VALUES_STATEMENT } from "@/lib/content";
import { Emphasis } from "@/components/ui/Emphasis";
import { Reveal } from "@/components/ui/Reveal";
import { BandArt } from "@/components/ui/BandArt";

/**
 * The plain burgundy band closing "Mission, Vision & Values": what Ventrion values above all.
 */

export function ValuesBand() {
  return (
    <div className="relative isolate overflow-hidden bg-burgundy text-paper">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-burgundy" />
      <BandArt kind="harvest" />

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
