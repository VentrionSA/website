"use client";

import { useRef, type ReactNode } from "react";
import { MISSION, VISION, type Statement } from "@/lib/content";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { Emphasis } from "@/components/ui/Emphasis";
import { Ornament } from "@/components/ui/Ornament";
import { Callout } from "@/components/ui/Callout";
import { ValuesDial } from "./vision/ValuesDial";
import { ValuesBand } from "./vision/ValuesBand";
import { ClosedCircle } from "./vision/ClosedCircle";
import { VesselHighway } from "./vision/VesselHighway";

const LABEL = "flex items-center gap-4 font-text text-[12px] font-medium uppercase tracking-[0.2em] text-ivory sm:text-[13px]";
const STATEMENT = "mt-6 max-w-[31ch] text-balance font-serif text-[clamp(1.7rem,2.35vw,2.3rem)] font-medium leading-[1.15] text-ivory";
/** The line on each panel's pearl card. From 1024px it is set to the column, so both cards hold two lines. */
const CARD_LINE = "font-serif text-[1.25rem] italic leading-snug text-ivory/90 text-pretty sm:text-[1.4rem] lg:text-[clamp(0.95rem,1.3vw,1.35rem)]";

/** A statement under its drawing, with anything that goes with it below. */
function Panel({ label, drawing, content, extra, className = "" }: { label: string; drawing: ReactNode; content: Statement; extra?: ReactNode; className?: string }) {
  return (
    <article className={`flex flex-col py-12 sm:py-14 lg:py-16 ${className}`}>
      <div className="w-full max-w-[30rem]">{drawing}</div>
      <Reveal stagger={0.1} className="mt-10 flex flex-1 flex-col lg:mt-12">
        <h3 data-reveal className={LABEL}>
          <span aria-hidden="true" className="h-px w-10 bg-burgundy sm:w-12" />
          {label}
        </h3>
        {/* from 1024px the mission's four lines are held to the height of the vision's six (6.9em: six lines at
            the statement's 1.15 leading, the same count at every width, the measure being set in ch), so the two
            pearl cards below them start on the same line */}
        <p data-reveal className={`${STATEMENT} lg:min-h-[6.9em]`}>
          <Emphasis text={content.statement} />
        </p>
        {extra ? <div data-reveal>{extra}</div> : null}
        {content.support ? (
          <div data-reveal className="mt-8 max-w-[34rem] lg:max-w-none">
            <Callout id={`seal-${label.toLowerCase().replace(/\s+/g, "-")}`} as="div" size="compact" spine={false}>
              {/* from 1024px the type is set to the width of the column, so the longer of the two (the vision's)
                  settles on two lines and the two cards stand the same size */}
              <p className={CARD_LINE}>{content.support}</p>
            </Callout>
          </div>
        ) : null}
      </Reveal>
    </article>
  );
}

/**
 * The opening of "Mission, Vision & Values": the mission over the closed circle made convenient
 * (ClosedCircle), then the vision over a globe whose every continent carries the Ventrion star
 * (EmblemGlobe), with the aspiration on a call-out card below (the values follow).
 */
export function MissionVision() {
  const root = useRef<HTMLElement>(null);

  return (
    <section ref={root} id="mission" aria-labelledby="mission-title" className="relative isolate overflow-clip bg-ink pt-[clamp(2.5rem,5vw,4.5rem)]">
      <div className="shell relative">
        <Ornament />
        <div className="mt-[clamp(3.5rem,7vw,6rem)] flex flex-col items-center text-center">
          <Eyebrow as="h2" id="mission-title" index="03" align="center">
            Mission, Vision &amp; Values
          </Eyebrow>
        </div>


        <div className="mt-12 grid border-t border-line lg:mt-16 lg:grid-cols-2">
          <Panel label="Our mission" drawing={<ClosedCircle />} content={MISSION} className="lg:pr-12 xl:pr-16" />
          <Panel
            label="Our vision"
            drawing={<VesselHighway />}
            content={VISION}
            extra={
              <div className="mt-8 max-w-[34rem] lg:max-w-none">
                <Callout id="seal-aspire" as="div" size="compact" spine={false}>
                  <p className={CARD_LINE}>At Ventrion we aspire to be known for the opportunities we create, the time we save, and the word we keep.</p>
                </Callout>
              </div>
            }
            className="border-t border-line lg:border-l lg:border-t-0 lg:pl-12 xl:pl-16"
          />

          {/* The values: the third panel, across both columns, in orbit round the Ventrion star */}
          <article className="border-t border-line py-12 sm:py-14 lg:col-span-2 lg:py-16">
            <Reveal stagger={0.1}>
              <h3 data-reveal className={LABEL}>
                <span aria-hidden="true" className="h-px w-10 bg-burgundy sm:w-12" />
                Our values
              </h3>
              <p data-reveal className={STATEMENT}>
                <Emphasis text="Three things we hold to, *in everything we facilitate.*" />
              </p>
            </Reveal>
            <ValuesDial />
          </article>
        </div>
      </div>

      {/* what Ventrion values above all: the section's action-colour band */}
      <ValuesBand />
    </section>
  );
}
