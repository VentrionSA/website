"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, MOTION_QUERIES, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { SPINE_BAND, SPINE_PERIOD, SPINE_STAR_PATHS } from "@/components/brand/spine-paths";
import { MARK_PATH, MARK_VIEWBOX } from "@/components/brand/logo-paths";

/** How fast the chain of stars travels against the page: a slower, deeper layer. */
const PARALLAX = 0.4;

/**
 * The Ventrion spine, down the left edge of every public page and never broken: a green
 * pinstripe, a burgundy pinstripe and the deep green band carrying the chain of stars (the
 * artwork supplied as "Ventrion Spine" and "Ventrion Spine With Lines"). The page keeps its
 * words clear of it (the shell's padding makes room, see --spine-w); photographs run on beneath.
 *
 * Scroll moves the chain at a fraction of the page's pace (GSAP, scrubbed; the chain is wrapped
 * to one star so it never runs out), and the burgundy pinstripe fills as the reader goes down
 * the page, a small Ventrion star riding its tip. With reduced motion the chain stands still
 * and the pinstripe shows whole.
 */
export function Spine() {
  const root = useRef<HTMLDivElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const chain = useRef<HTMLDivElement>(null);
  const period = useRef(0);
  // enough stars for a tall phone before the band is measured, then exactly enough
  const [count, setCount] = useState(72);

  useEffect(() => {
    const el = band.current;
    if (!el) return;
    const measure = () => {
      const width = el.clientWidth;
      if (!width) return;
      period.current = (width * SPINE_PERIOD) / SPINE_BAND;
      setCount(Math.ceil(window.innerHeight / period.current) + 2);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_QUERIES.motion, () => {
        const page = { start: 0, end: "max", invalidateOnRefresh: true } as const;
        gsap.to(chain.current, {
          y: () => -ScrollTrigger.maxScroll(window) * PARALLAX,
          ease: "none",
          modifiers: { y: (y: string) => `${period.current ? gsap.utils.wrap(-period.current, 0, parseFloat(y)) : 0}px` },
          scrollTrigger: { ...page, scrub: 0.3 },
        });
        gsap.fromTo("[data-spine-fill]", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { ...page, scrub: 0.2 } });
        gsap.fromTo("[data-spine-tip]", { yPercent: 0 }, { yPercent: 100, ease: "none", scrollTrigger: { ...page, scrub: 0.2 } });
        gsap.fromTo("[data-spine-tip] svg", { autoAlpha: 0 }, { autoAlpha: 1, ease: "none", scrollTrigger: { start: 0, end: 120, scrub: true } });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} data-spine aria-hidden="true" className="site-spine pointer-events-none fixed inset-y-0 left-0 z-[65] print:hidden">
      <span className="bg-mark" />
      <span />
      <span className="relative bg-burgundy/[0.16]">
        <span data-spine-fill className="spine-fill absolute inset-0 origin-top bg-burgundy" />
        <span data-spine-tip className="spine-tip absolute inset-0">
          <svg viewBox={MARK_VIEWBOX} className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 overflow-visible">
            <path d={MARK_PATH} fill="#b52336" stroke="#f4f0e6" strokeWidth={80} paintOrder="stroke" fillRule="evenodd" />
          </svg>
        </span>
      </span>
      <span />
      <div ref={band} className="relative overflow-hidden bg-[#123b30]">
        <div ref={chain} className="absolute inset-x-0 top-0 will-change-transform">
          <svg viewBox={`${-SPINE_BAND / 2} 0 ${SPINE_BAND} ${count * SPINE_PERIOD}`} className="block h-auto w-full overflow-visible">
            <defs>
              <symbol id="spine-star" overflow="visible">
                {SPINE_STAR_PATHS.map((d) => (
                  <path key={d.slice(0, 24)} d={d} />
                ))}
              </symbol>
            </defs>
            <g className="spine-chain" fill="none" stroke="#f0ece2" strokeLinejoin="round">
              {Array.from({ length: count }, (_, n) => (
                <use key={n} href="#spine-star" y={n * SPINE_PERIOD} />
              ))}
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
