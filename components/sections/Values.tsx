"use client";

import type { StaticImageData } from "next/image";
import { DUE_DILIGENCE, PRINCIPLES, type PrincipleId } from "@/lib/content";
import { Emphasis } from "@/components/ui/Emphasis";
import { Ornament } from "@/components/ui/Ornament";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { PhotoPrinciple } from "./principles/PhotoPrinciple";
import columns from "@/assets/images/principles/columns.jpg";
import wheatField from "@/assets/images/principles/wheat-field.jpg";
import boardroom from "@/assets/images/principles/boardroom.jpg";

/**
 * The photographs behind the commitments, graded to the page's ivory: marble columns at
 * the head of a flight of steps, a doorway open between them (our relationships); ripe
 * wheat with the nearest ears in focus and the field soft behind them (quality); and two
 * people in conversation in a boardroom at dusk, the sea beyond the glass (due diligence).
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
};

/** Due diligence: brief and formal, with how Ventrion treats enquiries beneath it. */
function DueDiligence() {
  return (
    <PhotoPrinciple
      principle={{ title: DUE_DILIGENCE.title, lead: DUE_DILIGENCE.lead, body: DUE_DILIGENCE.body }}
      image={boardroom}
      side="left"
      position="30% 40%"
      alt="Two people in conversation by the windows of a boardroom at dusk, the sea beyond the glass."
      overlap={false}
    >
      <div data-reveal className="mt-9 max-w-[34rem] border-l-2 border-burgundy pl-6">
        <p className="font-serif text-[1.5rem] font-medium leading-tight text-ivory sm:text-[1.7rem]">
          <Emphasis text={DUE_DILIGENCE.standards.title} />
        </p>
        <p className="mt-3 text-[15px] leading-[1.75] text-mist">{DUE_DILIGENCE.standards.body}</p>
      </div>
    </PhotoPrinciple>
  );
}

/**
 * "Our commitment" (05): the line that sums it up, the commitments that put the values into
 * practice, and the due diligence every engagement rests on.
 */
export function Values() {
  return (
    <section id="commitment" aria-labelledby="commitment-title" className="relative isolate overflow-clip bg-ink pt-[clamp(2.5rem,5vw,4.5rem)]">
      <div className="relative">
        <div className="shell">
          <Ornament />
          <div className="mt-[clamp(3.5rem,7vw,6rem)] flex flex-col items-center text-center">
            <Eyebrow index="04" align="center">
              Our commitment
            </Eyebrow>
            <SplitHeading id="commitment-title" className="display-md mt-8 max-w-[22ch] text-balance text-ivory">
              Every counterpart vetted. Every meeting in confidence. <em className="text-burgundy">Every commitment kept.</em>
            </SplitHeading>
          </div>
        </div>

        <ul className="mt-[clamp(3rem,6vw,5rem)]">
          {PRINCIPLES.map((principle) => (
            <PhotoPrinciple key={principle.id} principle={principle} {...PHOTOS[principle.id]} />
          ))}
          <DueDiligence />
        </ul>

        {/* the line Ventrion works by, closing the section */}
        <div className="shell pb-[clamp(3.5rem,7vw,6rem)] pt-[clamp(2.5rem,5vw,4rem)]">
          <div className="mx-auto flex max-w-[46rem] flex-col items-center text-center">
            <p className="flex items-center gap-4 font-text text-[12px] font-medium uppercase tracking-[0.2em] text-ivory sm:text-[13px]">
              <span aria-hidden="true" className="h-px w-10 bg-burgundy" />
              How we see it
              <span aria-hidden="true" className="h-px w-10 bg-burgundy" />
            </p>
            <p className="mt-6 text-balance font-serif text-[clamp(2rem,3.6vw,3.2rem)] font-medium leading-[1.08] text-ivory">
              Wherever the deal goes, <em className="text-burgundy">we honour our commitments.</em>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
