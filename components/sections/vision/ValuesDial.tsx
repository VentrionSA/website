"use client";

import { useEffect, useRef, useState } from "react";
import { VALUES } from "@/lib/content";
import { useInViewport, usePrefersReducedMotion } from "@/lib/device";
import { MARK_PATH, MARK_VIEWBOX } from "@/components/brand/logo-paths";

/**
 * The three values as the rings of a dial turning round the Ventrion star, like the rete
 * of an astrolabe: each value lettered round its own ring, each ring turning at its own
 * pace (the middle one against the other two). One value at a time is lit, its ring and
 * its lettering in burgundy and its words brought forward in the list, moving on every
 * few seconds; pointing at, focusing or tapping a value lights it and holds it there. The
 * rings draw themselves in as the block arrives. Still for reduced motion.
 */

/** Each value's ring, in the order of VALUES: radius, seconds per turn, and direction. Just inside
 *  each one runs a second, finer ring carrying that value's line, turning with it. */
const RINGS = [
  { r: 184, dur: 160, reverse: false },
  { r: 142, dur: 120, reverse: true },
  { r: 100, dur: 90, reverse: false },
];
/** How far inside its value's ring the line ring sits, and the size of its lettering. */
const LINE_INSET = 22;
const LINE_FONT = 6.6;
/** The line's lettering size on a ring of radius r: as large as LINE_FONT, smaller only where the words would run past once round. */
const lineFont = (line: string, r: number) => Math.min(LINE_FONT, (2 * Math.PI * r * 0.9) / line.length / 0.95);
/** Half the width of a ring's band, the size of its lettering, and the letter spacing. */
const BAND = 11;
const FONT = 9.5;
const TRACK = 2.4;
/** A generous advance per letter (Manrope capitals at this size, with the spacing), so a word never overruns its slot. */
const ADVANCE = FONT * 0.8 + TRACK;
/** Room left between one word and the next, for the dot. */
const GAP = 22;
const STAR = 64;
const CYCLE_MS = 3800;

/** The ticks of the fixed bezel outside the rings: every 3 degrees, longer every 30. */
const TICKS = Array.from({ length: 120 }, (_, i) => {
  const a = (i * 3 * Math.PI) / 180;
  const long = i % 10 === 0;
  const r1 = 200;
  const r2 = long ? 208 : 204;
  return { x1: Math.cos(a) * r1, y1: Math.sin(a) * r1, x2: Math.cos(a) * r2, y2: Math.sin(a) * r2, long };
});

/** A circle drawn clockwise from its lowest point, so a line centred on it sits at the top with room either side. */
const circleFromFoot = (r: number) => `M0,${r} A${r},${r} 0 1,1 0,${-r} A${r},${r} 0 1,1 0,${r}`;

/** A circle drawn clockwise from its leftmost point, for lettering to follow. */
const circlePath = (r: number) => `M${-r},0 A${r},${r} 0 1,1 ${r},0 A${r},${r} 0 1,1 ${-r},0`;

/**
 * The lettering for one ring: its value's name, set whole in each of several equal slots
 * round the circle (each centred in its slot, a dot between slots), so every word is
 * complete and evenly spaced in any browser.
 */
function lettering(name: string, r: number) {
  const baseline = r - FONT * 0.36;
  const length = 2 * Math.PI * baseline;
  const word = name.toUpperCase();
  const times = Math.max(1, Math.floor(length / (word.length * ADVANCE + GAP)));
  // the path starts at the circle's leftmost point and runs clockwise
  const dots = Array.from({ length: times }, (_, k) => {
    const a = Math.PI + (k / times) * Math.PI * 2;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r };
  });
  return { baseline, word, times, dots };
}

export function ValuesDial() {
  const root = useRef<HTMLDivElement>(null);
  const inView = useInViewport(root, "-10% 0px");
  const reduce = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  const [drawn, setDrawn] = useState(false);
  const heldUntil = useRef(0);

  useEffect(() => {
    if (inView) setDrawn(true);
  }, [inView]);

  // move on to the next value every few seconds while the block is on screen
  useEffect(() => {
    if (!inView || reduce) return;
    const id = window.setInterval(() => {
      if (Date.now() < heldUntil.current) return;
      setActive((a) => (a + 1) % VALUES.length);
    }, CYCLE_MS);
    return () => window.clearInterval(id);
  }, [inView, reduce]);

  const choose = (i: number) => {
    heldUntil.current = Date.now() + 9000;
    setActive(i);
  };

  return (
    <div ref={root} className={`values-dial mt-10 ${drawn ? "is-drawn" : ""}`}>
      <div className="mx-auto w-full max-w-[24rem] sm:max-w-[34rem] lg:max-w-[38rem]">
        <svg viewBox="-215 -215 430 430" className="block h-auto w-full overflow-visible" role="img" aria-labelledby="values-dial-title">
          <title id="values-dial-title">{VALUES.map((v) => `${v.name}: ${v.line}`).join(" ")}</title>
          <defs>
            {RINGS.map((ring, i) => (
              <path key={ring.r} id={`values-dial-${i}`} d={circlePath(lettering(VALUES[i].name, ring.r).baseline)} />
            ))}
            {RINGS.map((ring, i) => (
              <path key={`l${ring.r}`} id={`values-line-${i}`} d={circleFromFoot(ring.r - LINE_INSET - lineFont(VALUES[i].line, ring.r - LINE_INSET) * 0.36)} />
            ))}
          </defs>

          {/* the fixed bezel */}
          <g stroke="#184335" strokeLinecap="round">
            {TICKS.map((t, i) => (
              <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} strokeOpacity={t.long ? 0.42 : 0.18} strokeWidth={t.long ? 1 : 0.7} />
            ))}
          </g>

          {/* the rings, each lettered with its value and, just inside, its line; each pair turning at its own pace */}
          {RINGS.map((ring, i) => {
            const lit = i === active;
            const { word, times, dots } = lettering(VALUES[i].name, ring.r);
            const lr = ring.r - LINE_INSET;
            return (
              <g
                key={ring.r}
                className="values-dial-ring"
                onMouseEnter={() => choose(i)}
                onClick={() => choose(i)}
                style={{ animationDuration: `${ring.dur}s`, animationDirection: ring.reverse ? "reverse" : "normal", cursor: "pointer" }}
              >
                {/* the band, washed in burgundy when lit */}
                <circle
                  r={ring.r}
                  fill="none"
                  stroke="#b52336"
                  strokeWidth={BAND * 2}
                  strokeOpacity={lit ? 0.07 : 0}
                  className="transition-[stroke-opacity] duration-700"
                />
                {[ring.r - BAND, ring.r + BAND].map((edge, k) => (
                  <circle
                    key={edge}
                    r={edge}
                    pathLength={1}
                    fill="none"
                    stroke={lit ? "#b52336" : "#184335"}
                    strokeOpacity={lit ? 0.7 : 0.24}
                    strokeWidth={lit ? 1.1 : 0.8}
                    className="values-dial-path"
                    style={{ transitionDelay: `${i * 0.2 + k * 0.1}s, 0s, 0s, 0s` }}
                  />
                ))}
                <g className="values-dial-letters" fill={lit ? "#b52336" : "#184335"} fillOpacity={lit ? 0.95 : 0.45}>
                  {Array.from({ length: times }, (_, k) => (
                    <text key={k} className="font-sans" fontSize={FONT} fontWeight={600} letterSpacing={TRACK} textAnchor="middle">
                      <textPath href={`#values-dial-${i}`} startOffset={`${((k + 0.5) / times) * 100}%`}>
                        {word}
                      </textPath>
                    </text>
                  ))}
                  {dots.map((d, k) => (
                    <circle key={k} cx={d.x} cy={d.y} r={1.6} />
                  ))}
                </g>
                {/* the line ring: the value's words, once round, in the blank ring beside it */}
                <circle r={lr - BAND + 2} fill="none" stroke="#184335" strokeOpacity={0.1} strokeWidth={0.6} className="values-dial-path" />
                <g className="values-dial-letters" fill={lit ? "#123b30" : "#184335"} fillOpacity={lit ? 0.92 : 0.5}>
                  <text className="font-sans" fontSize={lineFont(VALUES[i].line, lr)} fontWeight={500} letterSpacing={0.5} textAnchor="middle">
                    <textPath href={`#values-line-${i}`} startOffset="50%">
                      {VALUES[i].line.replace(/\.$/, "")}
                    </textPath>
                  </text>
                </g>
              </g>
            );
          })}

          {/* the Ventrion star at the centre */}
          <circle r={46} fill="#e3e6dd" fillOpacity={0.5} stroke="#184335" strokeOpacity={0.14} strokeWidth={0.8} />
          <svg x={-STAR / 2} y={-STAR / 2} width={STAR} height={STAR} viewBox={MARK_VIEWBOX} overflow="visible">
            <path d={MARK_PATH} fill="#184335" fillRule="evenodd" />
          </svg>
        </svg>
      </div>
    </div>
  );
}
