"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { gsap, MOTION_QUERIES, useGSAP } from "@/lib/gsap";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Reveal } from "@/components/ui/Reveal";
import { EdgeBand } from "./about/EdgeBand";
import { ShipCourier, laneExit, type CourierGeometry } from "./about/ShipCourier";

/* ── The selection: many names in, the right counterpart out ─────────── */

type Layout = {
  w: number;
  h: number;
  lines: number;
  /** where the outgoing line ends: the right counterpart */
  node: number;
  /** control points of the incoming curves, as x positions */
  c1: number;
  c2: number;
  rings: [number, number];
  stroke: number;
};

const WIDE: Layout = { w: 1200, h: 460, lines: 28, node: 1090, c1: 270, c2: 440, rings: [62, 98], stroke: 1.15 };
const COMPACT: Layout = { w: 640, h: 520, lines: 20, node: 596, c1: 130, c2: 220, rings: [62, 98], stroke: 1.6 };

/** A small seeded random, so the lines fall the same way on every visit. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function flowLines(l: Layout) {
  const rand = seeded(7);
  const cx = l.w / 2;
  const cy = l.h / 2;
  return Array.from({ length: l.lines }, (_, i) => {
    const t = i / (l.lines - 1);
    const y = 14 + t * (l.h - 28) + (rand() - 0.5) * 10;
    const pull = 0.04 + rand() * 0.1;
    const x0 = rand() * l.w * 0.06;
    return {
      d: `M${x0.toFixed(1)},${y.toFixed(1)} C${l.c1},${y.toFixed(1)} ${l.c2},${(cy + (y - cy) * pull).toFixed(1)} ${cx},${cy}`,
      opacity: 0.16 + rand() * 0.3,
      // one strand in five is burgundy, and a light runs along it toward the centre
      // three strands in red, spread across the market
      red: [0.2, 0.5, 0.8].some((f) => i === Math.round((l.lines - 1) * f)),
      delay: -(rand() * 4).toFixed(2),
      speed: (3.2 + rand() * 2.4).toFixed(2),
    };
  });
}

function useCompact() {
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setCompact(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return compact;
}

/**
 * Ventrion's role, drawn: the many names of a crowded market flow in from the left and
 * converge on the Ventrion star; a single burgundy line leaves it, straight to the one
 * counterpart that is right for the client. It draws itself once as it comes into view,
 * then light keeps moving through it.
 */
function Selection() {
  const root = useRef<HTMLDivElement>(null);
  const compact = useCompact();
  const l = compact ? COMPACT : WIDE;
  const lines = useMemo(() => flowLines(l), [l]);
  const cx = l.w / 2;
  const cy = l.h / 2;
  // the courier sets off once the drawing has drawn itself
  const [armed, setArmed] = useState(false);
  const courier = useMemo<CourierGeometry>(
    () => {
      // three lanes out of the star, a little apart: one ship and one counterpart on each
      const gap = l.rings[0] * (compact ? 0.9 : 0.95);
      const lanes = [l.h / 2 - gap, l.h / 2, l.h / 2 + gap];
      return { w: l.w, h: l.h, cx: l.w / 2, cy: l.h / 2, r0: l.rings[0], node: l.node, nodeR: compact ? 8 : 9, lanes, compact };
    },
    [l, compact],
  );

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_QUERIES.motion, () => {
        el.classList.remove("is-flowing");
        const tl = gsap.timeline({
          scrollTrigger: { trigger: el.querySelector(".flow-tilt") ?? el, start: "top 80%", toggleActions: "play none none none" },
          onComplete: () => {
            el.classList.add("is-flowing");
            setArmed(true);
          },
        });
        tl.fromTo(
          "[data-flow-line]",
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut", stagger: { each: 0.03, from: "edges" } },
        )
          .fromTo("[data-flow-rings]", { scale: 0.7, autoAlpha: 0, transformOrigin: "50% 50%" }, { scale: 1, autoAlpha: 1, duration: 1.1, ease: "expo.out" }, 0.7)
          .fromTo("[data-flow-star]", { scale: 0.55, autoAlpha: 0, transformOrigin: "50% 50%" }, { scale: 1, autoAlpha: 1, duration: 1.1, ease: "expo.out" }, 0.8)
          .fromTo("[data-flow-out]", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: "power2.out" }, 1.45)
          .fromTo("[data-flow-node]", { scale: 0, autoAlpha: 0, transformOrigin: "50% 50%" }, { scale: 1, autoAlpha: 1, duration: 0.7, ease: "back.out(2.2)" }, 2.1)
          .fromTo("[data-flow-label]", { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, ease: "expo.out", stagger: 0.14 }, 1.5);
      });
      mm.add(MOTION_QUERIES.reduce, () => {
        el.classList.remove("is-flowing");
        setArmed(true);
      });
    },
    { scope: root, dependencies: [compact], revertOnUpdate: true },
  );

  return (
    <div
      ref={root}
      className="flow-stage relative mt-2 flex min-h-[min(56.25vw,100svh)] w-screen max-w-none items-center overflow-hidden pb-2 pt-4 sm:mt-[clamp(3.5rem,7vw,6rem)] sm:py-14"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--tx", String((e.clientX - r.left) / r.width - 0.5));
        e.currentTarget.style.setProperty("--ty", String((e.clientY - r.top) / r.height - 0.5));
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.setProperty("--tx", "0");
        e.currentTarget.style.setProperty("--ty", "0");
      }}
    >
      <div className="relative mx-auto w-full max-w-6xl px-4 sm:px-8">
        <div className="flow-tilt relative">
          <svg viewBox={`0 0 ${l.w} ${l.h}`} className="block h-auto w-full overflow-visible" aria-hidden="true">
            {/* the market: many lines, converging on Ventrion */}
            <g fill="none" strokeLinecap="round">
              {lines.map((line, i) => (
                <path
                  key={`l${i}`}
                  data-flow-line
                  d={line.d}
                  pathLength={1}
                  strokeDasharray="1"
                  stroke={line.red ? "#b52336" : "#184335"}
                  strokeOpacity={line.red ? 0.7 : line.opacity}
                  strokeWidth={l.stroke}
                />
              ))}
              {lines.map((line, i) =>
                line.red ? (
                  <path
                    key={`p${i}`}
                    d={line.d}
                    pathLength={1}
                    className="flow-pulse"
                    stroke="#b52336"
                    strokeOpacity={1}
                    strokeWidth={l.stroke * 1.4}
                    style={{ animationDuration: `${line.speed}s`, animationDelay: `${line.delay}s` }}
                  />
                ) : null,
              )}
            </g>

            {/* Ventrion's key, carried along each red strand into the star */}
            {lines.map((line, i) =>
              line.red ? (
                <g key={`k${i}`} className="flow-key">
                  <g transform={`scale(${compact ? 1.4 : 1.7})`}>
                    <g transform="translate(-9,-4)" fill="none" stroke="#b52336" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
                      <circle cx={4} cy={4} r={3.2} fill="#f4f0e6" />
                      <path d="M7.2 4 H18 M14 4 V7 M16.5 4 V6.2" />
                    </g>
                  </g>
                  <animateMotion dur={`${(Number(line.speed) * 1.8).toFixed(2)}s`} begin={`${line.delay}s`} repeatCount="indefinite" rotate="auto" path={line.d} />
                </g>
              ) : null,
            )}

            {/* around the star: two fine rings, the outer one turning slowly */}
            <g data-flow-rings>
              <circle
                cx={cx}
                cy={cy}
                r={l.rings[1]}
                fill="none"
                stroke="#184335"
                strokeOpacity={0.3}
                strokeWidth={l.stroke}
                strokeDasharray={compact ? "2 7" : "2 9"}
                className="flow-ring"
              />
            </g>

            {/* three lanes out: direct, each to a trade-ready counterpart */}
            {courier.lanes.map((y) => (
              <g key={y}>
                <path
                  data-flow-out
                  d={`M${laneExit(courier, y)},${y} L${l.node},${y}`}
                  pathLength={1}
                  strokeDasharray="1"
                  stroke="#b52336"
                  strokeWidth={l.stroke * 2}
                  strokeLinecap="round"
                  fill="none"
                />
                <g data-flow-node>
                  <circle cx={l.node} cy={y} r={compact ? 16 : 18} fill="none" stroke="#b52336" strokeOpacity={0.35} strokeWidth={l.stroke} className="flow-node-ring" />
                  <circle cx={l.node} cy={y} r={compact ? 8 : 9} fill="#b52336" stroke="#f4f0e6" strokeWidth={l.stroke * 2} />
                </g>
              </g>
            ))}
          </svg>

          {/* the fleet: Ventrion's ships, out to each counterpart and home again; with the
              star and its disc above the ships, so they sail out of Ventrion's gate */}
          <ShipCourier g={courier} armed={armed} />
        </div>

        {/* what the drawing says */}
        <div className="relative mt-6 grid grid-cols-3 gap-3 sm:mt-8">
          <p data-flow-label className="text-left">
            <span className="block font-serif text-[1.05rem] italic leading-tight text-ivory sm:text-[1.45rem]">Many names</span>
            <span className="eyebrow mt-2 block text-[8.5px] text-mist sm:text-[10px]">A crowded market</span>
          </p>
          <p data-flow-label className="text-center">
            <span className="block font-serif text-[1.05rem] italic leading-tight text-ivory sm:text-[1.45rem]">Ventrion</span>
            <span className="eyebrow mt-2 block text-[8.5px] text-mist sm:text-[10px]">Qualifies, then facilitates</span>
          </p>
          <p data-flow-label className="text-right">
            <span className="block font-serif text-[1.05rem] italic leading-tight text-burgundy sm:text-[1.45rem]">The trade-ready counterparts</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export function Introduction() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative isolate overflow-clip bg-ink pt-[clamp(1.75rem,3vw,2.75rem)]">
      <div className="shell flex flex-col items-center text-center">
        <Eyebrow index="01" align="center">
          About us
        </Eyebrow>
        <SplitHeading id="about-title" className="display-lg mt-8 max-w-[13ch] text-ivory">
          The network for <em className="text-burgundy">trusted trade.</em>
        </SplitHeading>
        <Reveal stagger={0.12} className="mt-8 flex max-w-[44rem] flex-col items-center gap-5">
          <p data-reveal className="display-sm text-balance text-ivory">
            Ventrion endeavours to be a <em className="text-ivory">reliable business partner</em> to all of its commercial counterparts.
          </p>
          <p data-reveal className="max-w-[40rem] text-balance font-text text-[16px] leading-[1.75] text-mist md:text-[17px]">
            Ventrion is an independent trade facilitation house in Saudi Arabia. We create opportunities for offtakers and distributors across Asia,
            Central Asia and the Middle East. We bring together the insight, relationships and judgement that turn sound opportunities
            into exceptional results.
          </p>
        </Reveal>

        <Selection />
        <p className="sr-only">
          Many names in a crowded market; Ventrion qualifies, then facilitates; the trade-ready counterparts.
        </p>
      </div>

      {/* what sets Ventrion apart */}
      <EdgeBand />
    </section>
  );
}
