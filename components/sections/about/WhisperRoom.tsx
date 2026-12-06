"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { MARK_PATH } from "@/components/brand/logo-paths";
import { ROOM_INTRO_MS, roomBreakpoint, createRoom, type Room, type RoomBreakpoint } from "./room-engine";

declare global {
  interface Window {
    /** QA: show the diagram exactly at ms (0–9400 the opening, beyond it the living loop), frozen. */
    __aboutSeek?: (ms: number) => number;
  }
}

const CAPTIONS = [
  { title: "The open market", eyebrow: "Every word overheard" },
  { title: "At the principal’s side", eyebrow: "Ventrion closes the room" },
  { title: "Only the vetted", eyebrow: "Due diligence, never waived" },
  { title: "For one ear only", eyebrow: "Carried in confidence" },
] as const;

function MarketGlyph() {
  const dashes: [number, number, number, number][] = [
    [1.2, 3.1, 4.8, 4.9],
    [1.2, 18.9, 4.8, 17.1],
    [0.5, 11, 4.5, 11],
    [6.8, 5.0, 10.2, 7.0],
    [6.8, 17.0, 10.2, 15.0],
    [7.5, 11, 11.5, 11],
  ];
  return (
    <svg viewBox="0 0 22 22" className="h-[22px] w-[22px] shrink-0" aria-hidden="true">
      {dashes.map(([x1, y1, x2, y2]) => (
        <line key={`${x1}-${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#184335" strokeWidth={1.1} strokeLinecap="round" strokeOpacity={0.62} />
      ))}
      <circle cx={17} cy={11} r={2.1} fill="#b52336" />
    </svg>
  );
}

function KeeperGlyph() {
  return (
    <svg viewBox="0 0 22 22" className="h-[22px] w-[22px] shrink-0" aria-hidden="true">
      <circle cx={11} cy={11} r={10.2} fill="none" stroke="#b52336" strokeWidth={0.8} strokeOpacity={0.6} />
      <path d={MARK_PATH} fill="#184335" fillRule="evenodd" transform="translate(11 11) scale(0.01695) translate(-379.5 -383.5)" />
    </svg>
  );
}

function RoomGlyph() {
  return (
    <svg viewBox="0 0 30 20" className="h-[20px] w-[30px] shrink-0" aria-hidden="true">
      <ellipse cx={15} cy={10} rx={13.5} ry={8.5} fill="none" stroke="#184335" strokeWidth={0.9} strokeOpacity={0.7} />
      <path d="M23.18 12.76 A3.6 3.6 0 0 1 23.18 7.24" fill="none" stroke="#b52336" strokeWidth={0.7} strokeOpacity={0.65} />
      <path d="M21.51 14.75 A6.2 6.2 0 0 1 21.51 5.25" fill="none" stroke="#b52336" strokeWidth={0.7} strokeOpacity={0.4} />
      <circle cx={4.51} cy={10} r={1.7} fill="#b52336" />
      <circle cx={25.49} cy={10} r={1.7} fill="#b52336" />
    </svg>
  );
}

/**
 * "About us", drawn: the whispering room (room-engine.ts). In the open market every word is overheard;
 * Ventrion, at the principal's side, closes a room round it, vets its one door and admits one counterpart;
 * the principal's word then reaches that counterpart whole, and no one else. It plays as it scrolls into
 * view, then rests in a calm living state; it pauses off screen, and plays again from the start whenever
 * the reader leaves it and comes back. It plays for everyone, reduced-motion settings included: the
 * story is the section's content, and its motion is gentle (no zoom, parallax or flashing).
 */
export function WhisperRoom() {
  const stage = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const caps = useRef<(HTMLParagraphElement | null)[]>([]);
  const keyRef = useRef<HTMLDivElement>(null);
  const phase = useRef<"idle" | "playing" | "done">("idle");
  const [bp, setBp] = useState<RoomBreakpoint | null>(null);

  useEffect(() => {
    const update = () => setBp(roomBreakpoint(window.innerWidth));
    update();
    const queries = ["(min-width: 640px)", "(min-width: 1024px)"].map((q) => window.matchMedia(q));
    queries.forEach((mq) => mq.addEventListener("change", update));
    return () => queries.forEach((mq) => mq.removeEventListener("change", update));
  }, []);

  useEffect(() => {
    const box = stage.current;
    const host = world.current;
    if (!bp || !box || !host) return;
    const room: Room = createRoom(host, caps.current, keyRef.current, bp);
    let clock = 0;
    let visible = true;
    let frozenAt: number | null = null;
    let living: Animation[] = [];

    // contain: the whole world always shows, centred on the ivory
    const fit = () => {
      const k = Math.min(box.clientWidth / room.W, box.clientHeight / room.H);
      host.style.transform = `translate(-50%, -50%) scale(${k})`;
      room.setScale(k);
      room.render(frozenAt ?? (phase.current === "done" ? ROOM_INTRO_MS : clock));
    };

    const tick = (_time: number, delta: number) => {
      if (!visible) return;
      clock += delta;
      if (clock >= ROOM_INTRO_MS) settle();
      else room.render(clock);
    };
    const settle = () => {
      gsap.ticker.remove(tick);
      phase.current = "done";
      clock = ROOM_INTRO_MS;
      room.render(ROOM_INTRO_MS);
      living = room.living();
      if (!visible) living.forEach((a) => a.pause());
    };
    const start = () => {
      if (phase.current !== "idle" || frozenAt !== null) return;
      phase.current = "playing";
      clock = 0;
      gsap.ticker.add(tick);
    };

    // once told, the story waits at its start while the reader is away, and plays again on their return
    const rewind = () => {
      living.forEach((a) => a.cancel());
      living = [];
      gsap.ticker.remove(tick);
      phase.current = "idle";
      clock = 0;
      room.render(0);
    };

    fit();
    if (phase.current === "done") rewind();
    else room.render(0);

    const ro = new ResizeObserver(fit);
    ro.observe(box);
    // the story starts once a good part of the drawing is on screen (40%), measured live by the browser, so it never
    // waits on a scroll position computed before the page above settled; it rests while the drawing is off screen
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        visible = entry.isIntersecting;
        if (frozenAt === null) living.forEach((a) => (visible ? a.play() : a.pause()));
        if (!visible && phase.current === "done" && frozenAt === null) rewind();
        if (entry.intersectionRatio >= 0.4) start();
      },
      { threshold: [0, 0.4, 0.6, 1] },
    );
    io.observe(box);

    window.__aboutSeek = (ms: number) => {
      frozenAt = ms;
      gsap.ticker.remove(tick);
      if (ms <= ROOM_INTRO_MS) {
        living.forEach((a) => a.cancel());
        living = [];
        room.render(ms);
      } else {
        room.render(ROOM_INTRO_MS);
        if (!living.length) living = room.living();
        living.forEach((a) => {
          a.pause();
          a.currentTime = ms - ROOM_INTRO_MS;
        });
      }
      return ms;
    };

    return () => {
      ro.disconnect();
      io.disconnect();
      gsap.ticker.remove(tick);
      living.forEach((a) => a.cancel());
      if (phase.current === "playing") phase.current = "done";
      room.destroy();
      delete window.__aboutSeek;
    };
  }, [bp]);

  return (
    <div className="relative">
      <div ref={stage} data-room-stage="" aria-hidden="true" className="relative mt-6 h-[min(480px,124vw)] overflow-hidden sm:mt-8 sm:h-[clamp(520px,64vw,620px)] lg:mt-10 lg:h-[clamp(600px,46vw,700px)]">
        <div ref={world} className="absolute left-1/2 top-1/2" />
      </div>

      {/* the caption: one line per act while it plays, then the key */}
      <div aria-hidden="true" className="relative px-5">
        {CAPTIONS.map((c, i) => (
          <p
            key={c.title}
            ref={(el) => {
              caps.current[i] = el;
            }}
            className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center opacity-0"
          >
            <span className={`block font-serif italic leading-[1.05] ${i === 3 ? "text-[28px] text-burgundy sm:text-[38px]" : "text-[25px] text-ivory sm:text-[33px]"}`}>{c.title}</span>
            <span className="mt-2.5 block font-sans text-[10px] font-medium uppercase tracking-[0.26em] text-mist sm:text-[11px]">{c.eyebrow}</span>
          </p>
        ))}

        <div ref={keyRef} className="mx-auto flex w-fit flex-col items-start gap-2.5 opacity-0 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-x-8 sm:gap-y-4">
          <div className="flex items-center gap-3">
            <span className="flex w-[30px] shrink-0 justify-center">
              <MarketGlyph />
            </span>
            <p className="text-left">
              <span className="block font-serif text-[19px] italic leading-tight text-ivory sm:text-[21px]">The open market</span>
              <span className="mt-1 block font-sans text-[9.5px] font-medium uppercase tracking-[0.24em] text-mist">Every word overheard</span>
            </p>
          </div>
          <span aria-hidden="true" className="hidden h-8 w-px bg-mark/20 lg:block" />
          <div className="flex items-center gap-3">
            <span className="flex w-[30px] shrink-0 justify-center">
              <KeeperGlyph />
            </span>
            <p className="text-left">
              <span className="block font-serif text-[19px] italic leading-tight text-ivory sm:text-[21px]">Ventrion</span>
              <span className="mt-1 block font-sans text-[9.5px] font-medium uppercase tracking-[0.24em] text-mist">Keeps the room and its door</span>
            </p>
          </div>
          <span aria-hidden="true" className="hidden h-8 w-px bg-mark/20 lg:block" />
          <div className="flex items-center gap-3">
            <span className="flex w-[30px] shrink-0 justify-center">
              <RoomGlyph />
            </span>
            <p className="text-left">
              <span className="block font-serif text-[21px] italic leading-tight text-burgundy sm:text-[24px]">For one ear only</span>
              <span className="mt-1 block font-sans text-[9.5px] font-medium uppercase tracking-[0.24em] text-mist">Principal and counterpart</span>
            </p>
          </div>
        </div>
      </div>

      <p className="sr-only">
        In the open market every word is overheard. Ventrion, at the principal’s side, closes the room and keeps its one door: only a counterpart vetted with due diligence is admitted. The principal’s word is then carried in confidence to that one counterpart, and no one outside hears it.
      </p>
    </div>
  );
}
