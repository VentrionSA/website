"use client";

import Image, { type StaticImageData } from "next/image";
import { useRef, type ReactNode } from "react";
import missionExcavator from "@/assets/images/industries/mining-excavator.webp";
import visionShip from "@/assets/images/principles/ship-in-fog.jpg";
import { gsap, MOTION_QUERIES, useGSAP } from "@/lib/gsap";
import { MISSION, VISION, type Statement } from "@/lib/content";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { Emphasis } from "@/components/ui/Emphasis";
import { Ornament } from "@/components/ui/Ornament";
import { ValuesDial } from "./vision/ValuesDial";
import { ValuesBand } from "./vision/ValuesBand";
import { Compass, COURSE } from "./vision/Compass";
import { Horizon } from "./vision/Horizon";

const LABEL = "flex items-center gap-4 font-text text-[12px] font-medium uppercase tracking-[0.2em] text-ivory sm:text-[13px]";
const STATEMENT = "mt-6 max-w-[31ch] text-balance font-serif text-[clamp(1.7rem,2.35vw,2.3rem)] font-medium leading-[1.15] text-ivory";

type Photo = { src: StaticImageData; alt: string };

/** Ventrion's photographs for mission and vision. */
const PHOTOS: Record<"mission" | "vision", Photo> = {
  mission: { src: missionExcavator, alt: "An excavator breaking rock on the terraced face of a quarry." },
  vision: { src: visionShip, alt: "A cargo ship sailing out through low cloud on a calm sea." },
};

const PHOTO_SIZES = "(min-width: 1024px) 26rem, 92vw";

/** A photograph in a fixed 3:2 frame inside the gate's hairline border, so nothing moves as it loads. */
function FramedPhoto({ photo }: { photo: Photo }) {
  return (
    <figure className="relative w-full max-w-[26rem]">
      <span aria-hidden="true" className="pointer-events-none absolute -inset-2 border border-mark/20" />
      <div className="relative aspect-[3/2] overflow-hidden bg-graphite">
        <Image src={photo.src} alt={photo.alt} fill sizes={PHOTO_SIZES} quality={85} placeholder="blur" className="object-cover" />
      </div>
    </figure>
  );
}

/** A statement under its drawing, with its photograph below; side by side, the two panels' photographs share a baseline. */
function Panel({ label, drawing, content, photo, className = "" }: { label: string; drawing: ReactNode; content: Statement; photo?: Photo; className?: string }) {
  return (
    <article className={`flex flex-col py-12 sm:py-14 lg:py-16 ${className}`}>
      <div className="w-full max-w-[30rem]">{drawing}</div>
      <Reveal stagger={0.1} className="mt-10 flex flex-1 flex-col lg:mt-12">
        <h3 data-reveal className={LABEL}>
          <span aria-hidden="true" className="h-px w-10 bg-burgundy sm:w-12" />
          {label}
        </h3>
        <p data-reveal className={STATEMENT}>
          <Emphasis text={content.statement} />
        </p>
        {content.support ? (
          <p data-reveal className="mt-6 max-w-[32rem] text-[16px] leading-[1.75] text-mist">
            {content.support}
          </p>
        ) : null}
        {photo ? (
          <div className="mt-auto pt-10">
            <FramedPhoto photo={photo} />
          </div>
        ) : null}
      </Reveal>
    </article>
  );
}

/**
 * The opening of "Mission, Vision & Values": the mission over a compass with its course
 * laid, then the vision over a horizon with the sun rising, each with its photograph below
 * (the values follow). The drawings stay alive (the course holds with a faint sway, the sea moves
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
      <div className="shell relative">
        <Ornament />
        <div className="mt-[clamp(3.5rem,7vw,6rem)] flex flex-col items-center text-center">
          <Eyebrow as="h2" id="mission-title" index="03" align="center">
            Mission, Vision &amp; Values
          </Eyebrow>
        </div>


        <div className="mt-12 grid border-t border-line lg:mt-16 lg:grid-cols-2">
          <Panel label="Our mission" drawing={<Compass />} content={MISSION} photo={PHOTOS.mission} className="lg:pr-12 xl:pr-16" />
          <Panel
            label="Our vision"
            drawing={<Horizon />}
            content={VISION}
            photo={PHOTOS.vision}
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

      {/* what Ventrion values above all: the section's burgundy band */}
      <ValuesBand />
    </section>
  );
}
