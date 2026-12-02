import Image from "next/image";
import { Reveal } from "@/components/ui/Reveal";
import { Drift } from "@/components/ui/Drift";
import eagles from "@/assets/images/art/trust-eagles.jpg";

/** Where the two eagles' talons meet in the artwork, as a share of its width and height. */
const TALONS = { x: 49.1, y: 56.4 };
/** The leader line from the talons down to the annotation. */
const LEADER = "clamp(2.25rem,6vw,4.25rem)";

/**
 * The swirl round the plate: the clouds' vortex in the picture carried on beyond its frame,
 * as rings and two arms spiralling in towards the talons. Drawn about the talons, in a box
 * 1000 × 640, tilted a touch as the vortex is.
 */
const TILT = -7;
const SWIRL_RINGS = [
  { rx: 300, opacity: 0.2, flow: false },
  { rx: 380, opacity: 0.16, flow: true },
  { rx: 465, opacity: 0.07, flow: false },
];
const arm = (start: number) =>
  Array.from({ length: 73 }, (_, i) => {
    const t = i / 72;
    const theta = start + 1.3 * Math.PI * t;
    const a = 480 - 195 * t;
    return `${i ? "L" : "M"}${(a * Math.cos(theta)).toFixed(1)},${(a * 0.62 * Math.sin(theta)).toFixed(1)}`;
  }).join(" ");
const ARMS = [arm(-0.35 * Math.PI), arm(0.65 * Math.PI)];

/**
 * The green band of "Contact us": two eagles, talons locked, spiralling down together, set
 * as a plate in a fine champagne frame, with the fact beside it. "A fact of nature" is
 * part of the artwork: an annotation drawn from the clasped talons, as on a naturalist's
 * plate, moving with the picture as it drifts. Round the plate, the clouds' vortex carries
 * on into the band: faint rings, and two arms spiralling in with light travelling along them.
 */
export function EaglesBand() {
  return (
    <div className="relative isolate overflow-hidden bg-ivory text-paper">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(110deg,#0a241d_0%,#103429_42%,#174536_72%,#1d5141_100%)]" />
      <div aria-hidden="true" className="band-glow absolute -left-[12%] top-1/2 -z-10 h-[170%] w-[72%] -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(246,220,176,0.13),rgba(159,211,189,0.06)_55%,transparent)]" />


      <div className="shell grid items-center gap-10 py-[clamp(3rem,6vw,4.75rem)] lg:grid-cols-12 lg:gap-14">
        {/* the plate */}
        <figure className="relative lg:col-span-7">
          {/* the vortex, carried on beyond the frame */}
          <svg
            aria-hidden="true"
            viewBox="-500 -320 1000 640"
            className="pointer-events-none absolute -z-10 w-[210%] -translate-x-1/2 -translate-y-1/2 overflow-visible"
            style={{ left: `${TALONS.x}%`, top: `${TALONS.y}%` }}
          >
            <g transform={`rotate(${TILT})`} fill="none" strokeLinecap="round">
              {SWIRL_RINGS.map((ring) => (
                <ellipse
                  key={ring.rx}
                  rx={ring.rx}
                  ry={ring.rx * 0.62}
                  pathLength={100}
                  stroke={ring.flow ? "#f6dcb0" : "#f4f0e6"}
                  strokeOpacity={ring.opacity}
                  strokeWidth={ring.flow ? 1.1 : 0.9}
                  strokeDasharray={ring.flow ? "0.35 1.65" : undefined}
                  className={ring.flow ? "eagles-swirl" : undefined}
                />
              ))}
              {ARMS.map((d) => (
                <g key={d}>
                  <path d={d} stroke="#f6dcb0" strokeOpacity={0.2} strokeWidth={1} />
                  <path d={d} pathLength={1} stroke="#f6dcb0" strokeOpacity={0.75} strokeWidth={1.4} className="band-route" style={{ animationDuration: "7s" }} />
                </g>
              ))}
            </g>
          </svg>
          <span aria-hidden="true" className="pointer-events-none absolute -inset-2 border border-[#f6dcb0]/35 sm:-inset-3" />
          <div className="relative aspect-[17/10] overflow-hidden bg-[#ece6da]">
            <Drift className="absolute inset-x-0 -inset-y-[6%]" distance={5} scale={1.04}>
              <Image
                src={eagles}
                alt="Two eagles in flight, talons locked, spiralling down together through the clouds."
                fill
                quality={84}
                placeholder="blur"
                sizes="(min-width: 1024px) 56vw, 100vw"
                className="object-cover"
                style={{ objectPosition: `${TALONS.x}% ${TALONS.y}%` }}
              />
              {/* the annotation: a fine ring round the clasped talons, a leader line down to the words */}
              <figcaption className="pointer-events-none absolute inset-0">
                <span
                  aria-hidden="true"
                  className="eagles-mark absolute h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#123b30]/60 sm:h-10 sm:w-10"
                  style={{ left: `${TALONS.x}%`, top: `${TALONS.y}%` }}
                />
                <span
                  aria-hidden="true"
                  className="absolute w-px -translate-x-1/2 bg-[linear-gradient(180deg,rgba(18,59,48,0.6),rgba(18,59,48,0.35))]"
                  style={{ left: `${TALONS.x}%`, top: `calc(${TALONS.y}% + 1.25rem)`, height: LEADER }}
                />
                <span
                  className="absolute -translate-x-1/2 whitespace-nowrap font-sans text-[10px] font-semibold uppercase tracking-[0.3em] text-[#123b30] [text-shadow:0_0_10px_rgba(244,240,230,0.95),0_0_2px_rgba(244,240,230,0.9)] sm:text-[11.5px]"
                  style={{ left: `${TALONS.x}%`, top: `calc(${TALONS.y}% + 1.25rem + ${LEADER} + 0.4rem)` }}
                >
                  A fact of nature
                </span>
              </figcaption>
            </Drift>
          </div>
        </figure>

        {/* the fact */}
        <Reveal className="lg:col-span-5">
          <span aria-hidden="true" className="block h-px w-12 bg-[#f6dcb0]/70" />
          <p className="mt-6 max-w-[24ch] text-balance font-serif text-[clamp(1.6rem,2.5vw,2.3rem)] leading-[1.2] text-paper">
            Eagles lock talons in flight and spiral earthward together, letting go only moments before they reach the
            ground.
          </p>
          <p className="mt-5 max-w-[28rem] font-serif text-[1.25rem] italic leading-snug text-[#f6dcb0] sm:text-[1.4rem]">
            If both sides reach that critical moment, they continue the rest of their lives with one another.
          </p>
        </Reveal>
      </div>
    </div>
  );
}
