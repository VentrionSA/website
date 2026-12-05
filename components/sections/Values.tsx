"use client";

import type { StaticImageData } from "next/image";
import { DUE_DILIGENCE, PRINCIPLES, type PrincipleId } from "@/lib/content";
import { Emphasis } from "@/components/ui/Emphasis";
import { Ornament } from "@/components/ui/Ornament";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { PhotoPrinciple } from "./principles/PhotoPrinciple";
import columns from "@/assets/images/principles/columns.jpg";
import boardroom from "@/assets/images/principles/boardroom.jpg";

const QUALITY_IMAGE = "https://pub-0d530fac6991458aa6853f424f9dee74.r2.dev/KTK/sovereign%20security%20intelligence%20consulting%20strategic%20advisory%20fiduciary%20resilience%20executive%20governance%20business%20continuity%20geopolitical%20awareness%20investigations%20compliance%20family%20office.png";

/**
 * The photographs behind the commitments, graded to the page's ivory: marble columns at
 * the head of a flight of steps, a doorway open between them (our relationships); gold
 * chess pieces, the king and queen in focus (quality, from Ventrion's media host); and two
 * people in conversation in a boardroom at dusk, the sea beyond the glass (due diligence).
 */
const PHOTOS: Record<PrincipleId, { image: StaticImageData | string; side: "left" | "right"; position: string; alt: string }> = {
  principals: {
    image: columns,
    side: "left",
    position: "50% 45%",
    alt: "Marble columns at the top of a broad flight of steps, a doorway open between them in the morning light.",
  },
  quality: {
    image: QUALITY_IMAGE,
    side: "right",
    position: "50% 50%",
    alt: "Gold chess pieces on a gold and ivory board, the king and queen in focus.",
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
      </div>
    </section>
  );
}
