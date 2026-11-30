"use client";

import type { StaticImageData } from "next/image";
import { DUE_DILIGENCE, PRINCIPLES, type PrincipleId } from "@/lib/content";
import { Reveal } from "@/components/ui/Reveal";
import { Emphasis } from "@/components/ui/Emphasis";
import { Ornament } from "@/components/ui/Ornament";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { PhotoPrinciple } from "./principles/PhotoPrinciple";
import columns from "@/assets/images/principles/columns.jpg";
import wheatField from "@/assets/images/principles/wheat-field.jpg";
import shipInFog from "@/assets/images/principles/ship-in-fog.jpg";

/**
 * The photographs behind the three commitments, graded to the page's ivory: marble columns
 * at the head of a flight of steps, a doorway open between them (our relationships); ripe
 * wheat with the nearest ears in focus and the field soft behind them (the few that are
 * chosen); and a ship crossing a calm sea under a dawn sky (however far it goes).
 */
const PHOTOS: Record<PrincipleId, { image: StaticImageData; side: "left" | "right"; position: string; alt: string }> = {
  principals: {
    image: columns,
    side: "left",
    position: "50% 45%",
    alt: "Marble columns at the top of a broad flight of steps, a doorway open between them in the morning light.",
  },
  quality: {
    image: wheatField,
    side: "right",
    position: "62% 62%",
    alt: "Ripe wheat against a pale sky, the nearest ears in sharp focus.",
  },
  distance: {
    image: shipInFog,
    side: "left",
    position: "24% 58%",
    alt: "A ship crossing a calm sea at dawn, a bank of fog on the horizon.",
  },
};

const LABEL = "flex items-center gap-4 font-text text-[12px] font-medium uppercase tracking-[0.2em] text-ivory sm:text-[13px]";

/** What every party is checked for before a meeting is arranged: set out plainly, four checks. */
function DueDiligence() {
  return (
    <div className="shell mt-[clamp(3.5rem,7vw,6rem)]">
      <div className="grid gap-10 border-t border-line pt-10 lg:grid-cols-12 lg:gap-8 lg:pt-14">
        <Reveal stagger={0.1} className="lg:col-span-5">
          <p data-reveal className={LABEL}>
            <span aria-hidden="true" className="h-px w-10 bg-burgundy sm:w-12" />
            Due diligence
          </p>
          <h3 data-reveal className="mt-6 max-w-[14ch] font-serif text-[clamp(2.2rem,3.8vw,3.4rem)] font-medium leading-[1.04] text-ivory">
            <Emphasis text={DUE_DILIGENCE.title} />
          </h3>
          <p data-reveal className="mt-6 max-w-[30rem] text-[16px] leading-[1.8] text-mist">
            {DUE_DILIGENCE.lead}
          </p>
        </Reveal>

        <div className="lg:col-span-6 lg:col-start-7">
          <Reveal as="ol" stagger={0.1} className="grid border-t border-line sm:grid-cols-2 lg:border-t-0">
            {DUE_DILIGENCE.checks.map((check, i) => (
              <li
                key={check.title}
                data-reveal
                className={`border-b border-line py-6 sm:py-7 ${i % 2 === 1 ? "sm:border-l sm:pl-7 lg:pl-8" : "sm:pr-7 lg:pr-8"} ${i < 2 ? "lg:pt-0" : ""}`}
              >
                <p className="font-sans text-[12px] font-medium tracking-[0.2em] text-burgundy tabular-nums">0{i + 1}</p>
                <p className="mt-2 font-serif text-[1.5rem] leading-tight text-ivory sm:text-[1.6rem]">{check.title}</p>
                <p className="mt-2 text-[15px] leading-[1.65] text-mist">{check.line}</p>
              </li>
            ))}
          </Reveal>
          <Reveal>
            <p className="mt-8 flex items-center gap-4 font-serif text-[1.4rem] italic leading-snug text-burgundy sm:text-[1.6rem]">
              <svg viewBox="-6 -6 12 12" aria-hidden="true" className="h-4 w-4 shrink-0">
                <path d="M0-6 1.4-1.4 6 0 1.4 1.4 0 6-1.4 1.4-6 0-1.4-1.4Z" fill="currentColor" />
              </svg>
              {DUE_DILIGENCE.closing}
            </p>
          </Reveal>
        </div>
      </div>
    </div>
  );
}

/**
 * "Our commitment" (05): the line that sums it up, how every party is checked, and the
 * three commitments that put the values into practice.
 */
export function Values() {
  return (
    <section id="commitment" aria-labelledby="commitment-title" className="relative isolate overflow-clip bg-ink pt-[clamp(2.5rem,5vw,4.5rem)]">
      <div className="relative pb-[clamp(1rem,3vw,2.5rem)]">
        <div className="shell">
          <Ornament />
          <div className="mt-[clamp(3.5rem,7vw,6rem)] flex flex-col items-center text-center">
            <Eyebrow index="05" align="center">
              Our commitment
            </Eyebrow>
            <SplitHeading id="commitment-title" className="display-md mt-8 max-w-[22ch] text-balance text-ivory">
              Every counterpart vetted. Every meeting in confidence. <em className="text-burgundy">Every commitment kept.</em>
            </SplitHeading>
          </div>
        </div>

        <DueDiligence />

        <ul className="mt-[clamp(3.5rem,7vw,6rem)]">
          {PRINCIPLES.map((principle) => (
            <PhotoPrinciple key={principle.id} principle={principle} {...PHOTOS[principle.id]} />
          ))}
        </ul>
      </div>
    </section>
  );
}
