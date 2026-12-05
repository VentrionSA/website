"use client";

import Image from "next/image";
import terminalNight from "@/assets/images/backdrops/bloom-terminal-night.jpg";
import { useEffect, useRef, useState } from "react";
import { gsap, MOTION_QUERIES, ScrollTrigger } from "@/lib/gsap";
import { MARK_PATH, MARK_VIEWBOX } from "@/components/brand/logo-paths";
import { BLOOM_INTRO_MS, bloomBreakpoint, createBloom, type Bloom, type BloomBreakpoint } from "./bloom-engine";

declare global {
  interface Window {
    /** QA: show the diagram exactly at ms (0–6600 the opening, beyond it the living loop), frozen. */
    __aboutSeek?: (ms: number) => number;
  }
}

const CAPTIONS = [
  { title: "Many names", eyebrow: "A crowded market" },
  { title: "Ventrion", eyebrow: "Qualifies, then facilitates" },
  { title: "The trade-ready counterparts", eyebrow: null },
] as const;

function DustGlyph() {
  const dots: [number, number, number][] = [
    [4, 6, 0.9],
    [10, 3, 0.7],
    [17, 7, 0.8],
    [7, 12, 0.6],
    [14, 13, 0.9],
    [20, 12, 0.6],
    [3, 18, 0.7],
    [11, 19, 0.8],
    [18, 18, 0.6],
  ];
  return (
    <svg viewBox="0 0 22 22" className="h-[22px] w-[22px] shrink-0" aria-hidden="true">
      {dots.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#184335" fillOpacity={0.62} />
      ))}
    </svg>
  );
}

function StarGlyph() {
  return (
    <svg viewBox={MARK_VIEWBOX} className="h-[20px] w-[20px] shrink-0" aria-hidden="true">
      <path d={MARK_PATH} fill="#184335" fillRule="evenodd" />
    </svg>
  );
}

function NodeGlyph() {
  return (
    <svg viewBox="0 0 22 22" className="h-[22px] w-[22px] shrink-0" aria-hidden="true">
      <circle cx={11} cy={11} r={10} fill="#f6dcb0" fillOpacity={0.55} />
      <circle cx={11} cy={11} r={6.6} fill="none" stroke="#b52336" strokeOpacity={0.35} strokeWidth={0.8} />
      <circle cx={11} cy={11} r={3.2} fill="#b52336" stroke="#f4f0e6" strokeWidth={0.9} />
    </svg>
  );
}

/**
 * "About us", drawn: a crowded market, Ventrion qualifying it, and the counterparty world opening
 * in every direction (bloom-engine.ts). It plays once as it scrolls into view, then rests in a calm
 * living state; it pauses off screen, and with reduced motion shows its final picture, still.
 */
export function RadialBloom() {
  const stage = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const caps = useRef<(HTMLParagraphElement | null)[]>([]);
  const keyRef = useRef<HTMLDivElement>(null);
  const phase = useRef<"idle" | "playing" | "done">("idle");
  const [bp, setBp] = useState<BloomBreakpoint | null>(null);

  useEffect(() => {
    const update = () => setBp(bloomBreakpoint(window.innerWidth));
    update();
    const queries = ["(min-width: 640px)", "(min-width: 1024px)"].map((q) => window.matchMedia(q));
    queries.forEach((mq) => mq.addEventListener("change", update));
    return () => queries.forEach((mq) => mq.removeEventListener("change", update));
  }, []);

  useEffect(() => {
    const box = stage.current;
    const host = world.current;
    if (!bp || !box || !host) return;
    const bloom: Bloom = createBloom(host, caps.current, keyRef.current, bp);
    const reduce = window.matchMedia(MOTION_QUERIES.reduce).matches;
    let clock = 0;
    let visible = true;
    let frozenAt: number | null = null;
    let living: Animation[] = [];

    const fit = () => {
      const k = Math.max(box.clientWidth / bloom.W, box.clientHeight / bloom.H);
      host.style.transform = `translate(-50%, -50%) scale(${k})`;
      bloom.setScale(k);
      bloom.render(frozenAt ?? (phase.current === "done" ? BLOOM_INTRO_MS : clock), reduce);
    };

    const tick = (_time: number, delta: number) => {
      if (!visible) return;
      clock += delta;
      if (clock >= BLOOM_INTRO_MS) settle();
      else bloom.render(clock);
    };
    const settle = () => {
      gsap.ticker.remove(tick);
      phase.current = "done";
      clock = BLOOM_INTRO_MS;
      bloom.render(BLOOM_INTRO_MS, reduce);
      if (reduce) return;
      living = bloom.living();
      if (!visible) living.forEach((a) => a.pause());
    };
    const start = () => {
      if (phase.current !== "idle" || frozenAt !== null) return;
      if (reduce) return settle();
      phase.current = "playing";
      clock = 0;
      gsap.ticker.add(tick);
    };

    fit();
    if (phase.current !== "idle" || reduce) settle();
    else bloom.render(0);

    const ro = new ResizeObserver(fit);
    ro.observe(box);
    const trigger = ScrollTrigger.create({ trigger: box, start: "top 65%", onEnter: start, onEnterBack: start });
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (frozenAt === null) living.forEach((a) => (visible ? a.play() : a.pause()));
    });
    io.observe(box);

    window.__aboutSeek = (ms: number) => {
      frozenAt = ms;
      gsap.ticker.remove(tick);
      if (ms <= BLOOM_INTRO_MS) {
        living.forEach((a) => a.cancel());
        living = [];
        bloom.render(ms);
      } else {
        bloom.render(BLOOM_INTRO_MS);
        if (!living.length) living = bloom.living();
        living.forEach((a) => {
          a.pause();
          a.currentTime = ms - BLOOM_INTRO_MS;
        });
      }
      return ms;
    };

    return () => {
      ro.disconnect();
      io.disconnect();
      trigger.kill();
      gsap.ticker.remove(tick);
      living.forEach((a) => a.cancel());
      if (phase.current === "playing") phase.current = "done";
      bloom.destroy();
      delete window.__aboutSeek;
    };
  }, [bp]);

  return (
    <div className="relative isolate">
      {/* behind the diagram only: a bulk terminal lit at night, washed in the page's ivory and faded
          into the page above and below, so every mark of the diagram reads over it */}
      <div aria-hidden="true" className="bloom-backdrop pointer-events-none absolute inset-x-0 -bottom-6 top-0 -z-10 overflow-hidden">
        <Image src={terminalNight} alt="" fill sizes="100vw" quality={80} placeholder="blur" className="object-cover object-[50%_60%]" />
        <div className="absolute inset-0 bg-ink/[0.42]" />
      </div>
      <div
        ref={stage}
        aria-hidden="true"
        className="bloom-stage relative mt-6 h-[560px] overflow-hidden sm:mt-8 sm:h-[clamp(520px,64vw,620px)] lg:mt-10 lg:h-[clamp(600px,46vw,700px)]"
      >
        <div ref={world} className="absolute left-1/2 top-1/2" />
      </div>

      {/* the caption: one line per act while it plays, then the key */}
      <div aria-hidden="true" className="relative mt-2 px-5 sm:mt-0">
        {CAPTIONS.map((c, i) => (
          <p
            key={c.title}
            ref={(el) => {
              caps.current[i] = el;
            }}
            className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center opacity-0"
          >
            <span className={`block font-serif italic leading-[1.05] ${i === 2 ? "text-[28px] text-burgundy sm:text-[38px]" : "text-[25px] text-ivory sm:text-[33px]"}`}>{c.title}</span>
            {c.eyebrow ? <span className="mt-2.5 block font-sans text-[10px] font-medium uppercase tracking-[0.26em] text-mist sm:text-[11px]">{c.eyebrow}</span> : null}
          </p>
        ))}

        <div ref={keyRef} className="mx-auto flex w-fit flex-col items-start gap-4 opacity-0 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-x-8 sm:gap-y-4">
          <div className="flex items-center gap-3">
            <DustGlyph />
            <p className="text-left">
              <span className="block font-serif text-[19px] italic leading-tight text-ivory sm:text-[21px]">Many names</span>
              <span className="mt-1 block font-sans text-[9.5px] font-medium uppercase tracking-[0.24em] text-mist">A crowded market</span>
            </p>
          </div>
          <span aria-hidden="true" className="hidden h-8 w-px bg-mark/20 lg:block" />
          <div className="flex items-center gap-3">
            <StarGlyph />
            <p className="text-left">
              <span className="block font-serif text-[19px] italic leading-tight text-ivory sm:text-[21px]">Ventrion</span>
              <span className="mt-1 block font-sans text-[9.5px] font-medium uppercase tracking-[0.24em] text-mist">Qualifies, then facilitates</span>
            </p>
          </div>
          <span aria-hidden="true" className="hidden h-8 w-px bg-mark/20 lg:block" />
          <div className="flex items-center gap-3">
            <NodeGlyph />
            <p className="font-serif text-[21px] italic leading-tight text-burgundy sm:text-[24px]">The trade-ready counterparts</p>
          </div>
        </div>
      </div>

      <p className="sr-only">Many names in a crowded market; Ventrion qualifies, then facilitates; the trade-ready counterparts.</p>
    </div>
  );
}
