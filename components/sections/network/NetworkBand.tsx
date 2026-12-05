import { Reveal } from "@/components/ui/Reveal";
import { BandArt } from "@/components/ui/BandArt";
import { CroppedCorners } from "@/components/brand/Emblem";

/**
 * The green band of "Our reach": "One meeting with Ventrion. The entire network, unlocked.", over a deep green
 * with a wireframe globe on the right, routes running out from one point across it, and
 * light travelling along them, as on the globe above.
 */

export function NetworkBand() {
  return (
    <div className="relative isolate overflow-hidden bg-ivory text-paper">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(110deg,#0a241d_0%,#103429_44%,#174536_74%,#1d5141_100%)]" />
      <CroppedCorners variant="original" className="text-paper/[0.22]" size="w-[clamp(16rem,30vw,26rem)]" />
      <BandArt kind="trade" />

      <Reveal className="shell flex flex-col gap-5 py-[clamp(1.25rem,3vw,2.25rem)] lg:flex-row lg:items-center lg:gap-12">
        <p className="shrink-0 font-text text-[12px] font-medium uppercase tracking-[0.2em] text-[#f6dcb0] sm:text-[13px]">How we see it</p>
        <span aria-hidden="true" className="h-px w-12 shrink-0 bg-burgundy lg:h-16 lg:w-px" />
        <p className="max-w-[20ch] text-balance font-serif text-[clamp(2.1rem,3.9vw,3.6rem)] font-medium leading-[1.04] text-paper">
          Wherever the deal goes, <em className="text-[#f6dcb0]">we honour our commitments.</em>
        </p>
      </Reveal>
    </div>
  );
}
