"use client";

import Image from "next/image";
import { useRef, type ReactNode } from "react";
import { gsap, MOTION_QUERIES, useGSAP } from "@/lib/gsap";
import { MISSION, VISION, type Statement } from "@/lib/content";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Emphasis } from "@/components/ui/Emphasis";
import { Ornament } from "@/components/ui/Ornament";
import { Drift } from "@/components/ui/Drift";
import loneTree from "@/assets/images/principles/lone-tree.jpg";
import { Horizon } from "./vision/Horizon";
import { ValuesDial } from "./vision/ValuesDial";
import { ValuesBand } from "./vision/ValuesBand";
import { Compass, COURSE } from "./vision/Compass";

const LABEL = "flex items-center gap-4 font-text text-[12px] font-medium uppercase tracking-[0.2em] text-ivory sm:text-[13px]";
const STATEMENT = "mt-6 max-w-[31ch] text-balance font-serif text-[clamp(1.7rem,2.35vw,2.3rem)] font-medium leading-[1.15] text-ivory";

function Panel({ label, drawing, content, className = "" }: { label: string; drawing: ReactNode; content: Statement; className?: string }) {
  return (
    <article className={`flex flex-col py-12 sm:py-14 lg:py-16 ${className}`}>
      <div className="w-full max-w-[30rem]">{drawing}</div>
      <Reveal stagger={0.1} className="mt-10 lg:mt-12">
        <p data-reveal className={LABEL}>
          <span aria-hidden="true" className="h-px w-10 bg-burgundy sm:w-12" />
          {label}
        </p>
        <p data-reveal className={STATEMENT}>
          <Emphasis text={content.statement} />
        </p>
        {content.support ? (
          <p data-reveal className="mt-6 max-w-[32rem] text-[16px] leading-[1.75] text-mist">
            {content.support}
          </p>
        ) : null}
      </Reveal>
    </article>
  );
}

/**
 * The opening of "Mission, Vision & Values": the mission over a compass with its course
 * laid, then the vision over a horizon with the sun rising (the values follow, in
 * Values.tsx). The drawings stay alive (the course holds with a faint sway, the sea moves
 * and the ship rides it), and as they scroll into view the course swings in and settles
 * and the sun climbs.
 */
export function MissionVision() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_QUERIES.motion, () => {
        gsap.fromTo(
          "[data-vm-sun]",
          { y: 30 },
          { y: 0, ease: "none", scrollTrigger: { trigger: "[data-vm-sun]", start: "top bottom", end: "top 40%", scrub: 0.8 } },
        );
        gsap.fromTo(
          "[data-vm-course]",
          { rotation: COURSE - 58, svgOrigin: "150 104" },
          {
            rotation: COURSE,
            svgOrigin: "150 104",
            duration: 2.6,
            ease: "elastic.out(1, 0.42)",
            scrollTrigger: { trigger: "[data-vm-course]", start: "top 82%", toggleActions: "play none none none" },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="mission" aria-labelledby="mission-title" className="relative isolate overflow-clip bg-ink pt-[clamp(2.5rem,5vw,4.5rem)]">
      {/* behind the heading: a lone tree in still water at dusk, the horizon clear behind it,
          washed into the page and melting away above and below */}
      <div aria-hidden="true" className="mission-sky pointer-events-none absolute inset-x-0 top-0 -z-10 h-[clamp(24rem,40vw,35rem)] overflow-hidden">
        <Drift className="absolute inset-x-0 -inset-y-[8%]" distance={6} scale={1.05}>
          <Image src={loneTree} alt="" fill sizes="100vw" quality={80} placeholder="blur" className="object-cover object-[16%_46%] md:object-[50%_46%]" />
        </Drift>
        <div className="absolute inset-0 bg-ink/[0.58] md:bg-transparent md:bg-[radial-gradient(46%_62%_at_50%_58%,color-mix(in_srgb,var(--color-ink)_82%,transparent)_0%,color-mix(in_srgb,var(--color-ink)_52%,transparent)_60%,color-mix(in_srgb,var(--color-ink)_28%,transparent)_100%)]" />
      </div>
      <div className="shell relative">
        <Ornament />
        <div className="mt-[clamp(3.5rem,7vw,6rem)] flex flex-col items-center text-center">
          <Eyebrow index="03" align="center">
            Mission, Vision &amp; Values
          </Eyebrow>
          <SplitHeading id="mission-title" className="display-lg mt-8 max-w-[16ch] text-balance text-ivory">
            Counterparts aligned. <em className="text-burgundy">Outcomes delivered.</em>
          </SplitHeading>
        </div>

        <div className="mt-14 grid border-t border-line lg:mt-20 lg:grid-cols-2">
          <Panel label="Our mission" drawing={<Compass />} content={MISSION} className="lg:pr-12 xl:pr-16" />
          <Panel
            label="Our vision"
            drawing={<Horizon />}
            content={VISION}
            className="border-t border-line lg:border-l lg:border-t-0 lg:pl-12 xl:pl-16"
          />

          {/* The values: the third panel, across both columns, in orbit round the Ventrion star */}
          <article className="border-t border-line py-12 sm:py-14 lg:col-span-2 lg:py-16">
            <Reveal stagger={0.1}>
              <p data-reveal className={LABEL}>
                <span aria-hidden="true" className="h-px w-10 bg-burgundy sm:w-12" />
                Our values
              </p>
              <p data-reveal className={STATEMENT}>
                <Emphasis text="Three things we hold to, *in everything we facilitate.*" />
              </p>
            </Reveal>
            <ValuesDial />
          </article>
        </div>
      </div>

      {/* what Ventrion values above all: the section's burgundy band */}
      <ValuesBand />
    </section>
  );
}
