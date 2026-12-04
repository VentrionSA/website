import { EDGE } from "@/lib/content";
import { Emphasis } from "@/components/ui/Emphasis";
import { Reveal } from "@/components/ui/Reveal";

/**
 * What sets Ventrion apart, in the plain burgundy band of "About us": the statement in
 * the display serif, its key words in champagne.
 */
export function EdgeBand() {
  return (
    <div className="edge-band relative isolate mt-10 sm:mt-[clamp(4rem,8vw,7rem)] overflow-hidden bg-burgundy text-paper">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-burgundy" />

      <div className="shell py-[clamp(1.25rem,3vw,2.25rem)]">
        <Reveal stagger={0.12}>
          <p data-reveal className="max-w-[18ch] text-balance font-serif text-[clamp(2.3rem,4.6vw,4.4rem)] font-medium leading-[1.04] tracking-[-0.01em] text-paper">
            <Emphasis text={EDGE.statement} className="text-[#f6dcb0]" />
          </p>
          <p data-reveal className="mt-5 max-w-[38rem] font-serif text-[1.2rem] italic leading-snug text-paper/90 sm:text-[1.45rem]">
            {EDGE.body}
          </p>
        </Reveal>
      </div>
    </div>
  );
}
