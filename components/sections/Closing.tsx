"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, MOTION_QUERIES, useGSAP } from "@/lib/gsap";
import { LogoMark } from "@/components/brand/Logo";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Drift } from "@/components/ui/Drift";
import { BACKDROPS } from "@/lib/backdrops";

/**
 * The closing statement, over pack ice breaking into clear blue water, split by the emblem: the
 * relationship stays with Ventrion, and the world comes to the counterparty. A deep green shade
 * gathers behind the words (at the foot on phones, at the left from 1024px) so they read
 * clearly, while the ice and the open water keep their colour on the other side.
 */
export function Closing() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_QUERIES.motion, () => {
        // Upright throughout, exactly as the logo: the star only grows into place.
        gsap.fromTo(
          "[data-closing-star]",
          { scale: 0.7, autoAlpha: 0.4 },
          { scale: 1, autoAlpha: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "center center", scrub: 0.8 } },
        );
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} data-nav-dark id="closing" aria-labelledby="closing-title" className="relative isolate overflow-clip bg-[#0b1d17] text-paper">
      <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
        <Drift className="absolute inset-x-0 -inset-y-[8%]" distance={8} scale={1.06}>
          <Image
            src={BACKDROPS.closing}
            alt=""
            fill
            sizes="100vw"
            quality={84}
            placeholder="blur"
            className="object-cover object-[60%_50%] lg:object-[50%_50%]"
          />
        </Drift>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(9,24,19,0.42)_0%,rgba(9,24,19,0.68)_30%,rgba(9,24,19,0.76)_62%,rgba(9,24,19,0.62)_100%)] lg:bg-[linear-gradient(90deg,rgba(9,24,19,0.92)_0%,rgba(9,24,19,0.86)_32%,rgba(9,24,19,0.72)_56%,rgba(9,24,19,0.5)_76%,rgba(9,24,19,0.2)_100%)]" />
      </div>

      <div className="shell grid min-h-[min(86svh,48rem)] items-center py-[clamp(4rem,10svh,6rem)] lg:grid-cols-12 lg:py-[clamp(5rem,8vw,7rem)]">
        <div className="flex flex-col items-center text-center lg:col-span-12">
          {/* the statement split by the emblem: who deals with whom above it, what Ventrion does for them below.
              It is set in one colour throughout, the page ivory: the two phrases are marked by the italic alone */}
          <SplitHeading id="closing-title" className="max-w-[22ch] text-balance font-serif text-[clamp(2.6rem,6.2vw,6.2rem)] font-medium leading-[1.03] tracking-[-0.01em] text-paper [text-shadow:0_2px_24px_rgba(0,0,0,0.45)] max-sm:max-w-none max-sm:text-[clamp(2.75rem,12.6vw,3.6rem)] max-sm:leading-[1.02]">
            Our <em className="verdigris-on-photo text-verdigris-light">counterparties</em> deal with Ventrion.
          </SplitHeading>
          <span data-closing-star className="my-[clamp(1.5rem,3.5vw,2.5rem)] inline-block text-paper/90">
            <LogoMark className="h-12 w-auto sm:h-14" />
          </span>
          <SplitHeading as="p" delay={0.15} className="max-w-[22ch] text-balance font-serif text-[clamp(2.6rem,6.2vw,6.2rem)] font-medium leading-[1.03] tracking-[-0.01em] text-paper [text-shadow:0_2px_24px_rgba(0,0,0,0.45)] max-sm:max-w-none max-sm:text-[clamp(2.75rem,12.6vw,3.6rem)] max-sm:leading-[1.02]">
            We bring the world <em className="verdigris-on-photo text-verdigris-light">to them.</em>
          </SplitHeading>
        </div>
      </div>
    </section>
  );
}
