"use client";

import type { StaticImageData } from "next/image";
import { DUE_DILIGENCE, PRINCIPLES, type PrincipleId } from "@/lib/content";
import { Emphasis } from "@/components/ui/Emphasis";
import { Callout } from "@/components/ui/Callout";
import { Ornament } from "@/components/ui/Ornament";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { PhotoPrinciple } from "./principles/PhotoPrinciple";
import columns from "@/assets/images/principles/columns.jpg";
import qualityLab from "@/assets/images/principles/quality-lab.webp";
import boardroom from "@/assets/images/principles/boardroom.jpg";

/**
 * The photographs behind the commitments, graded to the page's ivory: marble columns at
 * the head of a flight of steps, a doorway open between them (our relationships); a gloved
 * hand testing seedlings in glass tubes with a pipette (quality); and two people in conversation in a
 * boardroom at dusk, the sea beyond the glass (due diligence).
 */
const PHOTOS: Record<PrincipleId, { image: StaticImageData; side: "left" | "right"; position: string; alt: string; sizes?: string }> = {
  principals: {
    image: columns,
    side: "left",
    position: "50% 45%",
    alt: "Marble columns at the top of a broad flight of steps, a doorway open between them in the morning light.",
  },
  quality: {
    image: qualityLab,
    side: "right",
    position: "55% 45%",
    alt: "A gloved hand lets a drop fall from a pipette beside a seedling growing in a glass tube, more tubes and plants behind it.",
  },
};

/** Each commitment is set as "Our industries" is: its name as the small label, the heading sentence beneath it. */
const LABEL = "mb-7 max-sm:items-start max-sm:text-left";

/** Due diligence: brief and formal, with how Ventrion treats enquiries beneath it. */
function DueDiligence() {
  return (
    <PhotoPrinciple
      principle={{ title: DUE_DILIGENCE.title, body: DUE_DILIGENCE.body }}
      before={<Eyebrow className={LABEL}>{DUE_DILIGENCE.label}</Eyebrow>}
      image={boardroom}
      side="left"
      position="30% 40%"
      alt="Two people in conversation by the windows of a boardroom at dusk, the sea beyond the glass."
      overlap={false}
    >
      <div data-reveal className="mt-10 max-w-[36rem]">
        <Callout id="spine-standards" as="div">
          <p className="mt-6 font-serif text-[clamp(1.5rem,2.2vw,1.8rem)] font-medium leading-tight text-ivory">
            <Emphasis text={DUE_DILIGENCE.standards.title} />
          </p>
          <p className="mt-3 text-[16px] leading-[1.8] text-mist">{DUE_DILIGENCE.standards.body}</p>
        </Callout>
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
            {/* from 1024px each sentence takes a line of its own; below that the three run on and balance */}
            <SplitHeading id="commitment-title" className="display-md mt-8 max-w-[22ch] text-balance text-ivory lg:max-w-none">
              <span className="lg:block">Every counterpart vetted.</span>{" "}
              <span className="lg:block">Every meeting in confidence.</span>{" "}
              <em className="text-damson lg:block">Every commitment kept.</em>
            </SplitHeading>
          </div>
        </div>

        <ul className="mt-[clamp(3rem,6vw,5rem)]">
          {PRINCIPLES.map((principle) => (
            <PhotoPrinciple
              key={principle.id}
              principle={principle}
              before={principle.label ? <Eyebrow className={LABEL}>{principle.label}</Eyebrow> : null}
              {...PHOTOS[principle.id]}
              overlap={false}
            />
          ))}
          <DueDiligence />
        </ul>
      </div>
    </section>
  );
}
