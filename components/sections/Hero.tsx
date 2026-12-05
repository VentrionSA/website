"use client";

import Image from "next/image";
import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import { gsap, MOTION_QUERIES, useGSAP } from "@/lib/gsap";
import { BACKDROPS } from "@/lib/backdrops";
import { HERO_REGIONS } from "@/lib/content";
import { usePrefersReducedMotion } from "@/lib/device";

const SLIDE_MS = 6500;

const i = (n: number) => ({ "--i": n }) as CSSProperties;

/**
 * The opening view: photographs that cross-fade one into the next, a faint green gradient
 * keeping the words legible over any of them, a headline and a short statement of what
 * Ventrion is, two ways in, and the regions set in a band beneath.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const reduce = usePrefersReducedMotion();
  const [slide, setSlide] = useState(0);
  const slides = BACKDROPS.heroSlides;

  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setSlide((n) => (n + 1) % slides.length), SLIDE_MS);
    return () => window.clearInterval(id);
  }, [reduce, slides.length]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_QUERIES.motion, () => {
        const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: true } as const;
        gsap.to("[data-hero-media]", { yPercent: 9, scale: 1.04, ease: "none", scrollTrigger: st });
        gsap.to("[data-hero-copy]", { yPercent: -12, autoAlpha: 0.15, ease: "none", scrollTrigger: st });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="top" aria-labelledby="hero-title" className="relative isolate flex min-h-[100lvh] flex-col bg-ink lg:min-h-[100svh]">
      {/* The photographs, cross-fading */}
      <div className="relative isolate flex min-h-[36rem] flex-1 flex-col overflow-hidden bg-[#0b1d17]">
        <div data-hero-media aria-hidden="true" className="absolute inset-0 -z-20 origin-top will-change-transform">
          {slides.map((s, n) => (
            <div key={n} className={`absolute inset-0 transition-opacity duration-[1600ms] ease-in-out ${n === slide ? "opacity-100" : "opacity-0"}`}>
              <div className="hero-drift absolute inset-0">
                {"video" in s ? (
                  <video
                    src={s.video}
                    autoPlay
                    muted
                    loop
                    playsInline
                    className={`absolute inset-0 h-full w-full object-cover ${s.position}`}
                  />
                ) : (
                  <Image
                    src={s.src}
                    alt=""
                    fill
                    priority={n === 0}
                    unoptimized
                    placeholder="blur"
                    sizes="100vw"
                    className={`object-cover ${s.position}`}
                  />
                )}
              </div>
            </div>
          ))}
        </div>
        {/* a faint green gradient from the left and the foot, so the words read over any picture */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(9,24,19,0.42)_0%,rgba(9,24,19,0.5)_40%,rgba(9,24,19,0.62)_70%,rgba(9,24,19,0.82)_100%)] lg:bg-[linear-gradient(90deg,rgba(9,24,19,0.78)_0%,rgba(9,24,19,0.55)_38%,rgba(9,24,19,0.12)_70%,rgba(9,24,19,0.05)_100%),linear-gradient(180deg,rgba(9,24,19,0.3)_0%,transparent_30%)]"
        />

        <div className="shell relative flex flex-1 flex-col justify-end pb-14 pt-[clamp(7.5rem,19svh,10.5rem)] lg:justify-center lg:pb-[5vw] lg:pt-[7vw]">
          <div data-hero-copy className="max-w-[44rem] lg:max-w-none text-paper [text-shadow:0_1px_18px_rgba(9,24,19,0.35)] lg:pl-[0.72vw]">
            <p
              className="hero-fade flex items-center gap-4 font-text text-[11.5px] font-medium uppercase leading-none tracking-[0.2em] text-[#f6dcb0] md:text-[13px]"
              style={i(0)}
            >
              <span aria-hidden="true" className="h-px w-10 bg-[#f6dcb0]/70" />
              Independent trade facilitation
            </p>

            <h1
              id="hero-title"
              className="mt-5 whitespace-nowrap font-serif text-[min(9.1vw,4.4rem)] font-medium leading-[1.02] tracking-[-0.02em] text-paper sm:mt-6 lg:mt-8 lg:text-[min(5.4vw,10svh)]"
            >
              <span className="line-mask">
                <span className="hero-line" style={i(0)}>
                  Creating opportunities.
                </span>
              </span>
              <span className="line-mask">
                <span className="hero-line italic text-[#f6dcb0]" style={i(1)}>
                  In every direction.
                </span>
              </span>
            </h1>

            <p
              className="hero-fade mt-6 max-w-[36rem] font-text text-[16px] leading-[1.6] text-paper/90 md:text-[18px] lg:mt-8"
              style={i(2)}
            >
              Ventrion is an independent trade facilitation house in Saudi Arabia. We create opportunities for offtakers and distributors across Asia,
              Central Asia and the Middle East. We bring together the insight, relationships and judgement that turn sound opportunities
              into exceptional results.
            </p>

            <div className="hero-fade mt-8 flex flex-wrap gap-3 lg:mt-10" style={i(3)}>
              <a
                href="#about"
                className="inline-flex items-center border border-paper/50 px-6 py-3.5 font-text text-[12.5px] font-medium uppercase tracking-[0.16em] text-paper backdrop-blur-[2px] transition-colors hover:bg-paper/10"
              >
                About Ventrion
              </a>
              <a
                href="#contact"
                className="inline-flex items-center gap-3 bg-burgundy px-6 py-3.5 font-text text-[12.5px] font-medium uppercase tracking-[0.16em] text-paper transition-colors hover:bg-[#c3324a]"
              >
                Arrange a meeting <span aria-hidden="true">&rarr;</span>
              </a>
            </div>
          </div>

          {/* which picture is showing */}
          <div className="mt-10 flex gap-2 lg:absolute lg:bottom-8 lg:right-[max(1.5rem,4vw)] lg:mt-0">
            {slides.map((_, n) => (
              <button
                key={n}
                type="button"
                aria-label={`Show picture ${n + 1}`}
                aria-current={n === slide}
                onClick={() => setSlide(n)}
                className="group py-2"
              >
                <span className={`block h-[2px] w-8 transition-colors duration-500 ${n === slide ? "bg-paper" : "bg-paper/35 group-hover:bg-paper/60"}`} />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* The regions, in a band beneath the photograph */}
      <div className="relative flex h-[clamp(4.25rem,9svh,6rem)] items-center justify-center bg-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.7)]">
        <p className="flex items-center gap-[clamp(0.85rem,3.8vw,4rem)] font-text text-[11.5px] font-medium uppercase leading-none tracking-[0.16em] text-ivory sm:text-[13px] lg:text-[clamp(14px,1.473vw,25px)] lg:tracking-[0.145em]">
          <span aria-hidden="true" className="hidden h-px w-[6.9vw] bg-mark/45 sm:block" />
          {HERO_REGIONS.map((region, n) => (
            <Fragment key={region}>
              {n > 0 ? (
                <>
                  <span aria-hidden="true" className="h-4 w-px bg-mark/70 lg:h-[1.8vw]" />
                  <span className="sr-only">, </span>
                </>
              ) : null}
              <span className="-mr-[0.145em] whitespace-nowrap">{region}</span>
            </Fragment>
          ))}
          <span aria-hidden="true" className="hidden h-px w-[6.9vw] bg-mark/45 sm:block" />
        </p>
      </div>
    </section>
  );
}
