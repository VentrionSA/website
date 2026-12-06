"use client";

import { Eyebrow } from "@/components/ui/Eyebrow";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Callout } from "@/components/ui/Callout";
import { Reveal } from "@/components/ui/Reveal";
import { EdgeBand } from "./about/EdgeBand";
import { EmblemOutline } from "@/components/brand/Emblem";
import { WhisperRoom } from "./about/WhisperRoom";

export function Introduction() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative isolate overflow-clip bg-ink pt-[clamp(1.75rem,3vw,2.75rem)]">
      <div className="shell flex flex-col items-center text-center">
        <Eyebrow index="01" align="center">
          About us
        </Eyebrow>
        <EmblemOutline className="pointer-events-none absolute left-1/2 top-[clamp(2rem,4vw,3rem)] -z-10 w-[min(34rem,92vw)] -translate-x-1/2 sm:w-[min(24rem,52vw)] lg:w-[min(30rem,32vw)] text-mark/[0.05]" strokeWidth={0.8} />
        <SplitHeading id="about-title" className="display-lg mt-8 max-w-[13ch] text-ivory">
          The network for <em className="text-burgundy">trusted trade.</em>
        </SplitHeading>
        <Reveal stagger={0.12} className="mt-8 flex max-w-[44rem] flex-col items-center gap-5">
          <p data-reveal className="max-w-[40rem] text-balance font-text text-[16px] leading-[1.75] text-mist md:text-[17px]">
            Ventrion is an independent trade facilitation house in Saudi Arabia. We create opportunities for offtakers and distributors across Asia,
            Central Asia and the Middle East. We bring together the insight, relationships and judgement that turn sound opportunities
            into exceptional results.
          </p>
          {/* the promise, set as a card under the Ventrion seal */}
          <div data-reveal className="mt-4 w-full max-w-[42rem]">
            <Callout id="seal-reliable" as="div" align="center" spine={false}>
              <p className="display-sm mx-auto mt-6 max-w-[30ch] text-balance text-ivory">
                Ventrion endeavours to be a <em className="text-ivory">reliable business partner</em> to all of its commercial counterparts.
              </p>
            </Callout>
          </div>
        </Reveal>
      </div>

      {/* the whispering room: the open market, the room Ventrion closes, and the word carried to one ear */}
      <WhisperRoom />

      {/* what sets Ventrion apart */}
      <EdgeBand />
    </section>
  );
}
