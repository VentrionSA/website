"use client";

import Image, { type StaticImageData } from "next/image";
import { useId, useRef, useState} from "react";
import missionExcavator from "@/assets/images/industries/mining-excavator.webp";
import visionRefinery from "@/assets/images/industries/chemical-refinery.jpg";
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

type Photo = { src: StaticImageData; alt: string };

/** Ventrion's photographs for mission and vision. */
const PHOTOS: Record<"mission" | "vision", Photo> = {
  mission: { src: missionExcavator, alt: "An excavator breaking rock on the terraced face of a quarry." },
  vision: { src: visionRefinery, alt: "A refinery under a blue sky, its towers and pipe racks in the sun." },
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

/**
 * Mission and vision fold away behind their names: each name is a large card-button (a
 * burgundy disc with a plus that turns to a minus), and opening it reveals the statement,
 * the support line and the photograph.
 */
function Panel({ label, content, photo, className = "" }: { label: string; content: Statement; photo: Photo; className?: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <article className={`py-6 sm:py-8 ${className}`}>
      <Reveal>
        <h3>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen((o) => !o)}
            className={`group flex w-full items-center justify-between gap-6 border px-6 py-6 text-left transition-colors duration-500 sm:px-8 sm:py-7 ${
              open ? "border-burgundy/40 bg-white/60" : "border-mark/20 bg-white/30 hover:border-burgundy/40 hover:bg-white/60"
            }`}
          >
            <span>
              <span className="block font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-mist">{open ? "Tap to close" : "Tap to read"}</span>
              <span className="mt-2 block font-serif text-[clamp(2rem,3.4vw,2.9rem)] font-medium leading-none text-ivory">{label}</span>
            </span>
            <span aria-hidden="true" className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-colors duration-500 sm:h-14 sm:w-14 ${open ? "bg-burgundy" : "bg-burgundy/90 group-hover:bg-burgundy"}`}>
              <span className="absolute h-[1.5px] w-5 bg-paper" />
              <span className={`absolute h-5 w-[1.5px] bg-paper transition-transform duration-500 ${open ? "scale-y-0" : ""}`} />
            </span>
          </button>
        </h3>
      </Reveal>
      <div id={id} className={`grid transition-[grid-template-rows] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden" inert={!open}>
          <div className="px-2 pb-4 pt-8">
            <p className={STATEMENT.replace("mt-6 ", "")}>
              <Emphasis text={content.statement} />
            </p>
            {content.support ? <p className="mt-6 max-w-[32rem] text-[16px] leading-[1.75] text-mist">{content.support}</p> : null}
            <div className="mt-8">
              <FramedPhoto photo={photo} />
            </div>
          </div>
        </div>
      </div>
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
    <section ref={root} id="mission" aria-labelledby="mission-title" className="relative isolate overflow-clip bg-ink pt-[clamp(2.5rem,5vw,4.5rem)]">
      <div className="shell relative">
        <Ornament />
        <div className="mt-[clamp(3.5rem,7vw,6rem)] flex flex-col items-center text-center">
          <Eyebrow as="h2" id="mission-title" index="03" align="center">
            Mission, Vision &amp; Values
          </Eyebrow>
        </div>

        <Gate />

        <div className="mt-12 grid border-t border-line lg:mt-16 lg:grid-cols-2 lg:items-start">
          <Panel label="Our mission" content={MISSION} photo={PHOTOS.mission} className="pt-10 lg:pr-4 lg:pt-12" />
          <Panel
            label="Our vision"
            content={VISION}
            photo={PHOTOS.vision}
            className="pb-10 lg:pl-4 lg:pt-12 lg:pb-12"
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
