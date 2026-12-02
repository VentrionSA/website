import Image from "next/image";
import { Reveal } from "@/components/ui/Reveal";
import { Drift } from "@/components/ui/Drift";
import eagles from "@/assets/images/art/trust-eagles.jpg";

/** Where the two eagles' talons meet in the artwork, as a share of its width and height. */
const TALONS = { x: 49.1, y: 56.4 };
/** The leader line from the talons down to the annotation. */
const LEADER = "clamp(3.25rem,12vw,11rem)";

/**
 * Contact us: the eagles, talons locked, spiralling down together. The picture sits on the
 * page itself, its pale sky melting into the ivory on every side, with "A fact of nature"
 * drawn from the clasped talons as on a naturalist's plate. The fact follows in a slim
 * green band of its own.
 */
export function EaglesBand() {
  return (
    <div className="relative">
      {/* the picture, melting into the page */}
      <figure className="eagles-melt relative mx-auto aspect-[4/3] w-full max-w-[72rem] overflow-hidden sm:aspect-[17/10]">
        <Drift className="absolute inset-x-0 -inset-y-[6%]" distance={5} scale={1.04}>
          <Image
            src={eagles}
            alt="Two eagles in flight, talons locked, spiralling down together through the clouds."
            fill
            quality={84}
            placeholder="blur"
            sizes="(min-width: 1152px) 72rem, 100vw"
            className="object-cover"
            style={{ objectPosition: `${TALONS.x}% ${TALONS.y}%` }}
          />
          <figcaption className="pointer-events-none absolute inset-0">
            <span
              aria-hidden="true"
              className="eagles-mark absolute h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#123b30]/60 sm:h-10 sm:w-10"
              style={{ left: `${TALONS.x}%`, top: `${TALONS.y}%` }}
            />
            <span
              aria-hidden="true"
              className="absolute w-px -translate-x-1/2 bg-[linear-gradient(180deg,rgba(18,59,48,0.6),rgba(18,59,48,0.35))]"
              style={{ left: `${TALONS.x}%`, top: `calc(${TALONS.y}% + 1.1rem)`, height: LEADER }}
            />
            <span
              className="absolute -translate-x-1/2 whitespace-nowrap font-sans text-[10px] font-semibold uppercase tracking-[0.3em] text-[#123b30] [text-shadow:0_0_10px_rgba(244,240,230,0.95),0_0_2px_rgba(244,240,230,0.9)] sm:text-[11.5px]"
              style={{ left: `${TALONS.x}%`, top: `calc(${TALONS.y}% + 1.1rem + ${LEADER} + 0.4rem)` }}
            >
              A fact of nature
            </span>
          </figcaption>
        </Drift>
      </figure>

      {/* the fact, in a slim green band */}
      <div className="relative isolate overflow-hidden bg-ivory text-paper">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(110deg,#0a241d_0%,#103429_42%,#174536_72%,#1d5141_100%)]" />
        <div aria-hidden="true" className="band-glow absolute -left-[12%] top-1/2 -z-10 h-[170%] w-[72%] -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(246,220,176,0.13),rgba(159,211,189,0.06)_55%,transparent)]" />
        <Reveal className="shell flex flex-col gap-3 py-[clamp(1.25rem,3vw,2.25rem)] lg:flex-row lg:items-center lg:gap-12">
          <p className="max-w-[34ch] text-balance font-serif text-[clamp(1.35rem,2.3vw,2.1rem)] leading-[1.22] text-paper">
            Eagles lock talons in flight and spiral earthward together, letting go only moments before they reach the ground.
          </p>
          <span aria-hidden="true" className="hidden h-16 w-px shrink-0 bg-[#f6dcb0]/50 lg:block" />
          <p className="max-w-[30rem] font-serif text-[1.15rem] italic leading-snug text-[#f6dcb0] sm:text-[1.35rem]">
            If both sides reach that critical moment, they continue the rest of their lives with one another.
          </p>
        </Reveal>
      </div>
    </div>
  );
}
