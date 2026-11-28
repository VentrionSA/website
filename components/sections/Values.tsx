"use client";

import type { StaticImageData } from "next/image";
import { PRINCIPLES, type PrincipleId } from "@/lib/content";
import { Reveal } from "@/components/ui/Reveal";
import { Emphasis } from "@/components/ui/Emphasis";
import { Ornament } from "@/components/ui/Ornament";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { TradingHouse } from "./principles/diagrams/TradingHouse";
import { PhotoPrinciple, PRINCIPLE_TITLE } from "./principles/PhotoPrinciple";
import columns from "@/assets/images/principles/columns.jpg";
import wheatField from "@/assets/images/principles/wheat-field.jpg";
import shipInFog from "@/assets/images/principles/ship-in-fog.jpg";

/**
 * Photographs behind two of the principles, graded to the page's ivory: ripe wheat with
 * the nearest ears in focus and the field soft behind them (the few that are chosen), and
 * a ship crossing a calm sea under a dawn sky, a bank of fog beyond (however far it goes).
 * The first principle keeps the trading house, drawn in the colours of the network globe.
 */
const PHOTOS: Partial<Record<PrincipleId, { image: StaticImageData; side: "left" | "right"; position: string; alt: string }>> = {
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

/**
 * "Commitment": the three commitments that put the values into practice, under the line
 * that sums them up.
 */
export function Values() {
  return (
    <section id="commitment" aria-labelledby="commitment-title" className="relative isolate overflow-clip bg-ink pt-[clamp(2.5rem,5vw,4.5rem)]">
      <div className="relative pb-[clamp(2rem,5vw,4rem)]">
        <div className="shell">
          <Ornament />
          <div className="mt-[clamp(3.5rem,7vw,6rem)] flex flex-col items-center text-center">
            <Eyebrow index="05" align="center">
              Commitment
            </Eyebrow>
            <SplitHeading id="commitment-title" className="display-md mt-8 max-w-[22ch] text-balance text-ivory">
              Every counterpart vetted. Every meeting in confidence. <em className="text-burgundy">Every commitment kept.</em>
            </SplitHeading>
            <Reveal className="mt-8 max-w-[38rem]">
              <p className="text-balance text-[17px] leading-[1.8] text-mist">
                We honour our commitments, and we owe every client a duty of care: to their time, their interests and
                their confidence, from the first meeting to the last.
              </p>
            </Reveal>
          </div>
        </div>
        <ul className="mt-10 lg:mt-14">
          {PRINCIPLES.map((principle) => {
            const photo = PHOTOS[principle.id];
            if (photo) {
              return <PhotoPrinciple key={principle.id} principle={principle} {...photo} />;
            }
            return (
              <li key={principle.id} className="shell">
                <div className="grid gap-7 border-y border-line py-[clamp(3rem,6vw,5.5rem)] lg:grid-cols-12 lg:gap-8">
                  <Reveal className="lg:col-span-5">
                    <h3 className={PRINCIPLE_TITLE}>
                      <Emphasis text={principle.title} />
                    </h3>
                    <div className="mt-8 w-full max-w-[28rem] lg:mt-12">
                      <TradingHouse />
                    </div>
                  </Reveal>
                  <Reveal stagger={0.1} className="lg:col-span-6 lg:col-start-7">
                    <p data-reveal className="max-w-[30ch] font-serif text-[1.45rem] leading-snug text-ivory/90 sm:text-[1.6rem]">
                      <Emphasis text={principle.lead} className="text-ivory" />
                    </p>
                    {principle.body.map((paragraph) => (
                      <p key={paragraph.slice(0, 24)} data-reveal className="mt-5 max-w-[34rem] text-[16px] leading-[1.8] text-mist">
                        {paragraph}
                      </p>
                    ))}
                    {principle.closing ? (
                      <p data-reveal className="mt-6 max-w-[28ch] font-serif text-[1.35rem] italic leading-snug text-ivory sm:text-[1.5rem]">
                        {principle.closing}
                      </p>
                    ) : null}
                  </Reveal>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
