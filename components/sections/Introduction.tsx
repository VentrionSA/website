"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { gsap, MOTION_QUERIES, useGSAP } from "@/lib/gsap";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Reveal } from "@/components/ui/Reveal";
import { LogoMark } from "@/components/brand/Logo";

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
const COMPACT: Layout = { w: 640, h: 440, lines: 20, node: 590, c1: 130, c2: 220, rings: [50, 80], stroke: 1.6 };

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
      // one in five is burgundy, and light runs along it toward the centre
      red: i % 5 === 2,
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

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_QUERIES.motion, () => {
        el.classList.remove("is-flowing");
        const tl = gsap.timeline({
          scrollTrigger: { trigger: el, start: "top 78%", toggleActions: "play none none none" },
          onComplete: () => el.classList.add("is-flowing"),
        });
        tl.fromTo(
          "[data-flow-line]",
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut", stagger: { each: 0.03, from: "edges" } },
        )
          .fromTo("[data-flow-rings]", { scale: 0.7, autoAlpha: 0, transformOrigin: "50% 50%" }, { scale: 1, autoAlpha: 1, duration: 1.1, ease: "expo.out" }, 0.7)
          .fromTo("[data-flow-star]", { scale: 0.55, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.1, ease: "expo.out" }, 0.8)
          .fromTo("[data-flow-out]", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: "power2.out" }, 1.45)
          .fromTo("[data-flow-node]", { scale: 0, autoAlpha: 0, transformOrigin: "50% 50%" }, { scale: 1, autoAlpha: 1, duration: 0.7, ease: "back.out(2.2)" }, 2.1)
          .fromTo("[data-flow-label]", { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, ease: "expo.out", stagger: 0.14 }, 1.5);
      });
      mm.add(MOTION_QUERIES.reduce, () => {
        el.classList.remove("is-flowing");
      });
    },
    { scope: root, dependencies: [compact], revertOnUpdate: true },
  );

  return (
    <div ref={root} className="relative mx-auto mt-[clamp(3.5rem,7vw,6rem)] w-full max-w-6xl">
      <div className="relative">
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
                strokeOpacity={line.red ? 0.55 : line.opacity}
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
                  strokeOpacity={0.9}
                  strokeWidth={l.stroke * 1.4}
                  style={{ animationDuration: `${line.speed}s`, animationDelay: `${line.delay}s` }}
                />
              ) : null,
            )}
          </g>

          {/* around the star: two fine rings, the outer one turning slowly */}
          <g data-flow-rings>
            <circle cx={cx} cy={cy} r={l.rings[0]} fill="#f4f0e6" stroke="#184335" strokeOpacity={0.28} strokeWidth={l.stroke} />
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

          {/* one line out: direct, to the right counterpart */}
          <path
            data-flow-out
            d={`M${cx + l.rings[0]},${cy} L${l.node},${cy}`}
            pathLength={1}
            strokeDasharray="1"
            stroke="#b52336"
            strokeWidth={l.stroke * 1.8}
            strokeLinecap="round"
            fill="none"
          />
          <g data-flow-node>
            <circle cx={l.node} cy={cy} r={compact ? 16 : 18} fill="none" stroke="#b52336" strokeOpacity={0.35} strokeWidth={l.stroke} className="flow-node-ring" />
            <circle cx={l.node} cy={cy} r={compact ? 8 : 9} fill="#b52336" stroke="#f4f0e6" strokeWidth={l.stroke * 2} />
          </g>
        </svg>

        {/* the Ventrion star, exactly as the logo: upright, centred on the meeting point */}
        <span
          data-flow-star
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-mark"
          style={{ width: `${((l.rings[0] * 1.25) / l.w) * 100}%` }}
        >
          <LogoMark className="h-auto w-full" />
        </span>
      </div>

      {/* what the drawing says */}
      <div className="mt-6 grid grid-cols-3 gap-3 sm:mt-8">
        <p data-flow-label className="text-left">
          <span className="block font-serif text-[1.05rem] italic leading-tight text-ivory sm:text-[1.45rem]">Many names</span>
          <span className="eyebrow mt-2 block text-[8.5px] text-mist sm:text-[10px]">A crowded market</span>
        </p>
        <p data-flow-label className="text-center">
          <span className="block font-serif text-[1.05rem] italic leading-tight text-ivory sm:text-[1.45rem]">Ventrion</span>
          <span className="eyebrow mt-2 block text-[8.5px] text-mist sm:text-[10px]">Qualifies, then facilitates</span>
        </p>
        <p data-flow-label className="text-right">
          <span className="block font-serif text-[1.05rem] italic leading-tight text-burgundy sm:text-[1.45rem]">The right counterpart</span>
          <span className="eyebrow mt-2 block text-[8.5px] text-mist sm:text-[10px]">Ready to do business</span>
        </p>
      </div>
    </div>
  );
}

/* ── How an engagement works ───────────────────────────────────────────── */

const STEPS = [
  {
    title: "Tell us what you need.",
    body: "One meeting is enough to begin: the product, the volume, the timing, and what matters most to you.",
  },
  {
    title: "We find the right counterpart.",
    body: "We go to the people in our network who can genuinely deliver, and complete our due diligence and vetting before any of your time is spent.",
  },
  {
    title: "We bring both sides together.",
    body: "Personally, with our name behind it. Then we stay close and think it through with you, until the deal is done.",
  },
];

function Steps() {
  return (
    <div className="mx-auto mt-[clamp(4.5rem,9vw,8rem)] w-full max-w-6xl text-left">
      <Reveal>
        <p className="flex items-center gap-4 font-text text-[12px] font-medium uppercase tracking-[0.2em] text-ivory sm:text-[13px]">
          <span aria-hidden="true" className="h-px w-10 bg-burgundy sm:w-12" />
          How we facilitate
        </p>
      </Reveal>
      <Reveal as="ol" stagger={0.14} className="mt-8 grid border-t border-line md:mt-10 md:grid-cols-3">
        {STEPS.map((step, i) => (
          <li
            key={step.title}
            data-reveal
            className={`relative border-b border-line py-8 last:border-b-0 md:border-b-0 md:py-10 ${i > 0 ? "md:border-l md:pl-8 lg:pl-10" : ""} ${i < 2 ? "md:pr-8 lg:pr-10" : ""}`}
          >
            {/* a mark on the rule above each step: the last one in burgundy */}
            <span
              aria-hidden="true"
              className={`absolute -top-[4.5px] left-0 h-2 w-2 rounded-full ${i === 2 ? "bg-burgundy" : "bg-mark"} ${i > 0 ? "md:left-8 lg:left-10" : ""}`}
            />
            <h3 className="font-serif text-[1.6rem] leading-[1.15] text-ivory sm:text-[1.85rem]">{step.title}</h3>
            <p className="mt-4 max-w-[30rem] text-[16px] leading-[1.75] text-mist">{step.body}</p>
          </li>
        ))}
      </Reveal>
    </div>
  );
}

/* ── Two minds: how opportunities are engineered ───────────────────────── */

/** A head in profile, facing right: forehead, brow, nose, lips, chin, neck. */
const PROFILE =
  "M8 250 C4 205 -6 160 -2 108 C2 46 16 6 44 0 C66 10 78 32 80 58 C81 72 78 82 82 90 L100 114 C102 118 98 121 92 122 C94 129 96 133 91 137 C96 141 96 148 89 152 C87 162 91 174 82 182 C74 188 66 192 64 214 L64 250 Z";

/** The thinking, drawn as a constellation inside each head. */
const NODES: [number, number][] = [
  [18, 44],
  [40, 28],
  [58, 50],
  [30, 70],
  [52, 84],
  [16, 98],
];
const LINKS: [number, number][] = [
  [0, 1],
  [1, 2],
  [0, 3],
  [2, 3],
  [3, 4],
  [2, 4],
  [3, 5],
];
const STAR = { x: 240, y: 92 };

function Head({ mirror }: { mirror?: boolean }) {
  const t = mirror ? "translate(430 6) scale(-1 1)" : "translate(50 6)";
  return (
    <g transform={t}>
      <path d={PROFILE} fill="#e3e6dd" stroke="#184335" strokeOpacity={0.55} strokeWidth={1.1} />
      <g stroke="#184335" strokeOpacity={0.4} strokeWidth={0.9}>
        {LINKS.map(([a, b]) => (
          <line key={`${a}-${b}`} x1={NODES[a][0]} y1={NODES[a][1]} x2={NODES[b][0]} y2={NODES[b][1]} />
        ))}
      </g>
      {NODES.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === 2 ? 3.4 : 2.4} fill={i === 2 ? "#b52336" : "#184335"} className={i === 2 ? "mind-node" : undefined} />
      ))}
    </g>
  );
}

/**
 * Two people thinking one problem through: two heads face each other, the thinking in
 * each drawn as a small constellation, and a line runs from each to the Ventrion star
 * that lights between them, the opportunity neither would have found alone.
 */
function TwoMinds() {
  // the brightest node of each head, in drawing coordinates
  const left = { x: 50 + NODES[2][0], y: 6 + NODES[2][1] };
  const right = { x: 430 - NODES[2][0], y: 6 + NODES[2][1] };
  return (
    <svg viewBox="0 0 480 256" className="block h-auto w-full" role="img" aria-label="Two heads in profile face each other; a star lights between them.">
      <Head />
      <Head mirror />
      <g fill="none" stroke="#b52336" strokeWidth={1.2} strokeLinecap="round">
        <path d={`M${left.x} ${left.y} Q${(left.x + STAR.x) / 2} ${STAR.y - 26} ${STAR.x - 16} ${STAR.y}`} strokeDasharray="2 5" className="mind-thread" />
        <path d={`M${right.x} ${right.y} Q${(right.x + STAR.x) / 2} ${STAR.y - 26} ${STAR.x + 16} ${STAR.y}`} strokeDasharray="2 5" className="mind-thread" />
      </g>
      <g className="mind-spark" style={{ transformOrigin: `${STAR.x}px ${STAR.y}px` }}>
        <circle cx={STAR.x} cy={STAR.y} r={22} fill="none" stroke="#b52336" strokeOpacity={0.25} strokeWidth={0.8} />
        <path transform={`translate(${STAR.x} ${STAR.y}) scale(2.3)`} d="M0-6 1.4-1.4 6 0 1.4 1.4 0 6-1.4 1.4-6 0-1.4-1.4Z" fill="#184335" />
      </g>
    </svg>
  );
}

const STORIES = [
  "A client once came to a meeting to discuss a single product. By asking what else their market was short of, we found a second opportunity that neither side had come looking for.",
  "Another deal had stalled over price, with neither side willing to move first. One question moved it forward: what price does the buyer need to make it work? From there, the deal took shape.",
];

function Minds() {
  return (
    <div className="mx-auto mt-[clamp(4.5rem,9vw,8rem)] grid w-full max-w-6xl items-center gap-10 text-left lg:grid-cols-12 lg:gap-8">
      <Reveal className="lg:col-span-6">
        <TwoMinds />
      </Reveal>
      <Reveal stagger={0.1} className="lg:col-span-5 lg:col-start-8">
        <p data-reveal className="flex items-center gap-4 font-text text-[12px] font-medium uppercase tracking-[0.2em] text-ivory sm:text-[13px]">
          <span aria-hidden="true" className="h-px w-10 bg-burgundy sm:w-12" />
          Engineering opportunity
        </p>
        <h3 data-reveal className="mt-6 font-serif text-[clamp(2.1rem,3.6vw,3.2rem)] font-medium leading-[1.05] text-ivory">
          Two minds are <em className="text-burgundy">better than one.</em>
        </h3>
        {STORIES.map((story) => (
          <p key={story.slice(0, 20)} data-reveal className="mt-5 text-[16px] leading-[1.8] text-mist">
            {story}
          </p>
        ))}
        <p data-reveal className="mt-6 font-serif text-[1.3rem] italic leading-snug text-ivory sm:text-[1.45rem]">
          We sit on the same side of the table as our clients, and shape every opportunity with them.
        </p>
      </Reveal>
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
        <SplitHeading id="about-title" className="display-lg mt-8 max-w-[14ch] text-ivory">
          Opportunities are <em className="text-burgundy">created,</em> not found.
        </SplitHeading>
        <Reveal stagger={0.12} className="mt-8 flex max-w-[44rem] flex-col items-center">
          <p data-reveal className="display-sm text-balance text-ivory">
            Ventrion endeavours to be a <em className="text-ivory">reliable business partner</em> to all of its commercial counterparts.
          </p>
          <p data-reveal className="mt-6 max-w-[36rem] text-[17px] leading-[1.8] text-mist">
            Based in the Kingdom of Saudi Arabia, we facilitate trade for buyers and sellers who mean business, and we
            shape each opportunity together with them.
          </p>
        </Reveal>

        <Selection />
        <p className="sr-only">
          Many names in a crowded market; Ventrion qualifies, then facilitates; the right counterpart, ready to do business.
        </p>

        <Minds />

        <Steps />
      </div>

      {/* who is welcome: a burgundy band, the size of the green one in "The way we work" */}
      <div className="mt-[clamp(2rem,4vw,3.5rem)] bg-burgundy text-paper">
        <div className="shell flex flex-col gap-5 py-[clamp(2.25rem,4vw,3.25rem)] lg:flex-row lg:items-center lg:gap-12">
          <p className="shrink-0 font-text text-[12px] font-medium uppercase tracking-[0.2em] text-paper/90 sm:text-[13px]">
            Our door is open
          </p>
          <span aria-hidden="true" className="h-px w-12 shrink-0 bg-paper/60 lg:h-14 lg:w-px" />
          <div>
            <p className="font-text text-[clamp(1.45rem,2.5vw,2.35rem)] leading-[1.2] text-paper">
              Every serious buyer and seller is welcome.
            </p>
            <p className="mt-2 font-text text-[15px] tracking-[0.02em] text-paper/85 sm:text-[17px]">
              All we ask is that they pass our due diligence. It protects them as much as everyone they meet through us.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
