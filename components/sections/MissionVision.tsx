"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, MOTION_QUERIES, useGSAP } from "@/lib/gsap";
import { MISSION, VISION, type Statement } from "@/lib/content";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { Emphasis } from "@/components/ui/Emphasis";
import { Ornament } from "@/components/ui/Ornament";
import { BACKDROPS } from "@/lib/backdrops";
import { ValuesDial } from "./vision/ValuesDial";
import { ValuesBand } from "./vision/ValuesBand";

const LABEL = "flex items-center gap-4 font-text text-[12px] font-medium uppercase tracking-[0.2em] text-ivory sm:text-[13px]";
const STATEMENT = "mt-6 max-w-[31ch] text-balance font-serif text-[clamp(1.7rem,2.35vw,2.3rem)] font-medium leading-[1.15] text-ivory";

type Photo = { src: string; alt: string };

/** Ventrion's photographs for mission, vision and values, from its media host. */
const PHOTOS: Record<"mission" | "vision" | "values", Photo> = {
  mission: {
    src: "https://pub-0d530fac6991458aa6853f424f9dee74.r2.dev/KTK/strategic%20intelligence%20enterprise%20advisory%20business%20resilience%20executive%20consulting%20cybersecurity%20governance%20geopolitical%20awareness%20fiduciary%20oversight%20investigations%20legal%20office%20family.jpg",
    alt: "A snow-capped mountain framed by red maple leaves against a clear blue sky.",
  },
  vision: {
    src: "https://pub-0d530fac6991458aa6853f424f9dee74.r2.dev/KTK/strategic%20risk%20advisory%20intelligence%20consulting%20executive%20security%20geopolitical%20analysis%20business%20resilience%20fiduciary%20services%20family%20office%20governance%20cybersecurity%20compliance%20enterpris.webp",
    alt: "A river winding through dense green forest, seen from high above.",
  },
  values: {
    src: "https://pub-0d530fac6991458aa6853f424f9dee74.r2.dev/KTK/img-governance-B6GIwJS3.jpg",
    alt: "Planes of brushed gold and clear glass meeting dark navy forms in soft light.",
  },
};

const PHOTO_SIZES = "(min-width: 1024px) 26rem, 92vw";

/** A photograph in a fixed 3:2 frame inside the gate's hairline border, so nothing moves as it loads. */
function FramedPhoto({ photo }: { photo: Photo }) {
  return (
    <figure data-reveal className="relative w-full max-w-[26rem]">
      <span aria-hidden="true" className="pointer-events-none absolute -inset-2 border border-mark/20" />
      <div className="relative aspect-[3/2] overflow-hidden bg-graphite">
        <Image src={photo.src} alt={photo.alt} fill sizes={PHOTO_SIZES} quality={85} className="object-cover" />
      </div>
    </figure>
  );
}

/** Above mission and vision: a wrought-iron gate in a brick gateway, open onto the court beyond. */
function Gate() {
  return (
    <figure className="relative mx-auto mt-14 max-w-[36rem] lg:mt-20">
      <span aria-hidden="true" className="pointer-events-none absolute -inset-2 border border-mark/20" />
      <div className="relative aspect-[968/683] overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={BACKDROPS.gate}
            alt="An ornate wrought-iron gate set in a red-brick gateway, a white cupola and brick hall beyond under a blue sky."
            fill
            sizes="(min-width: 640px) 36rem, 92vw"
            unoptimized
            placeholder="blur"
            className="object-cover"
          />
        </div>
      </div>
    </figure>
  );
}

/** A statement and its photograph; side by side, the two panels' photographs share a baseline. */
function Panel({ label, content, photo, className = "" }: { label: string; content: Statement; photo?: Photo; className?: string }) {
  return (
    <article className={`flex flex-col py-12 sm:py-14 lg:py-16 ${className}`}>
      <Reveal stagger={0.1} className="flex flex-1 flex-col">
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
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="mission" aria-label="Mission, vision and values" className="relative isolate overflow-clip bg-ink pt-[clamp(2.5rem,5vw,4.5rem)]">
      <div className="shell relative">
        <Ornament />
        <div className="mt-[clamp(3.5rem,7vw,6rem)] flex flex-col items-center text-center">
          <Eyebrow index="03" align="center">
            Mission, Vision &amp; Values
          </Eyebrow>
        </div>

        <Gate />

        <div className="mt-12 grid border-t border-line lg:mt-16 lg:grid-cols-2">
          <Panel label="Our mission" content={MISSION} photo={PHOTOS.mission} className="lg:pr-12 xl:pr-16" />
          <Panel
            label="Our vision"
            content={VISION}
            photo={PHOTOS.vision}
            className="border-t border-line lg:border-l lg:border-t-0 lg:pl-12 xl:pl-16"
          />

          {/* The values: the third panel, across both columns, in orbit round the Ventrion star */}
          <article className="border-t border-line py-12 sm:py-14 lg:col-span-2 lg:py-16">
            <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-center lg:gap-16">
              <Reveal stagger={0.1}>
                <p data-reveal className={LABEL}>
                  <span aria-hidden="true" className="h-px w-10 bg-burgundy sm:w-12" />
                  Our values
                </p>
                <p data-reveal className={STATEMENT}>
                  <Emphasis text="Three things we hold to, *in everything we facilitate.*" />
                </p>
              </Reveal>
              <Reveal className="mt-10 lg:mt-0">
                <FramedPhoto photo={PHOTOS.values} />
              </Reveal>
            </div>
            <ValuesDial />
          </article>
        </div>
      </div>

      {/* what Ventrion values above all: the section's burgundy band */}
      <ValuesBand />
    </section>
  );
}
