"use client";

import Image, { type StaticImageData } from "next/image";
import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import { Pause, Play } from "lucide-react";
import { gsap, MOTION_QUERIES, useGSAP } from "@/lib/gsap";
import { BACKDROPS, type HeroVideoSlide } from "@/lib/backdrops";
import { HERO_REGIONS } from "@/lib/content";
import { LogoMark } from "@/components/brand/Logo";
import { BandSeat } from "@/components/brand/BandSeat";

/** How long a slide's cross-fade takes; an outgoing film plays on through it. */
const FADE_MS = 1600;


const i = (n: number) => ({ "--i": n }) as CSSProperties;

/** Films only where they will be welcome: not with reduced motion, data saving or a 2G link. */
function useFilmsAllowed() {
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const update = () => setAllowed(!reduce.matches && connection?.saveData !== true && !/(^|-)2g$/.test(connection?.effectiveType ?? ""));
    update();
    reduce.addEventListener("change", update);
    return () => reduce.removeEventListener("change", update);
  }, []);
  return allowed;
}

/** True once the homepage preloader has lifted (at once where there is none). */
function usePreloaderGone() {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!document.getElementById("preloader")) {
      setGone(true);
      return;
    }
    const watch = new MutationObserver(() => {
      if (document.getElementById("preloader")) return;
      setGone(true);
      watch.disconnect();
    });
    watch.observe(document.body, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, []);
  return gone;
}

/**
 * How the pictures sit. On phones (below 768 px) each fills the screen, framed by its slide's
 * `position`, and slowly drifts. From 768 px up each spans the full width, never cropped at the
 * sides: centred in landscape (a tall picture loses a little top and foot), resting on the foot of
 * the frame in portrait, with the rest of the frame the same picture softly blurred, so there are
 * no bars. Next's `fill` sets the image's box inline, hence the important overrides.
 */
const WIDE_IMAGE = "md:!top-1/2 md:!bottom-auto md:!h-auto md:-translate-y-1/2 md:portrait:!top-auto md:portrait:!bottom-0 md:portrait:translate-y-0";
const WIDE_FILM = "md:top-1/2 md:bottom-auto md:h-auto md:-translate-y-1/2 md:portrait:top-auto md:portrait:bottom-0 md:portrait:translate-y-0";
/** A phone held upright asks for a picture as wide as the screen is tall times its own shape. */
const SIZES = "(max-width: 767px) and (orientation: portrait) 200vh, 100vw";

function Backdrop({ image }: { image: StaticImageData }) {
  return (
    <div className="absolute inset-0 hidden md:block">
      <div className="absolute -inset-[6%] bg-cover bg-center blur-2xl brightness-[0.78]" style={{ backgroundImage: `url(${image.blurDataURL})` }} />
      <div className="absolute inset-0 bg-[#0b1d17]/25" />
    </div>
  );
}

/**
 * A film slide: its poster (the film's first frame) shows at once; the film itself is fetched
 * only when its slide is showing or next, plays only while showing, and fades in over the
 * poster once it is actually playing, so the change is invisible.
 */
function HeroFilm({ slide, active, upcoming, allowed, paused, priority }: { slide: HeroVideoSlide; active: boolean; upcoming: boolean; allowed: boolean; paused: boolean; priority: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!allowed || src || !(active || upcoming)) return;
    setSrc(slide.film);
  }, [allowed, src, active, upcoming, slide]);

  useEffect(() => {
    const film = ref.current;
    if (!film || !src) return;
    if (!allowed) {
      // reduced motion switched on mid-visit: back to the still
      film.pause();
      setPlaying(false);
      return;
    }
    if (active && !paused) {
      film.play().catch(() => setPlaying(false));
      return;
    }
    // leaving: play on through the cross-fade, then rest at the start for next time
    const id = window.setTimeout(() => {
      film.pause();
      if (!active) film.currentTime = 0;
    }, active ? 0 : FADE_MS);
    return () => window.clearTimeout(id);
  }, [active, paused, src, allowed]);

  return (
    <>
      <Backdrop image={slide.poster} />
      <div className="absolute inset-0">
        <Image src={slide.poster} alt="" fill priority={priority} placeholder="blur" sizes={SIZES} quality={85} className={`object-cover ${slide.position} ${WIDE_IMAGE}`} />
        {src ? (
          <video
            ref={ref}
            src={src}
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            disableRemotePlayback
            onPlaying={() => setPlaying(true)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${playing ? "opacity-100" : "opacity-0"} ${slide.position} ${WIDE_FILM}`}
          />
        ) : null}
      </div>
    </>
  );
}

/**
 * The opening view: photographs and films that cross-fade one into the next, a faint green
 * gradient keeping the words legible over any of them, a headline, two ways in, and the
 * regions set in a band beneath. Each slide's bar fills while it shows, and the bar's own
 * animation turns the slide, so the hero rests whenever it is off screen or the tab is hidden.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const filmsAllowed = useFilmsAllowed();
  // the opening film buffers behind the preloader but waits for it to lift before it rolls
  const preloaderGone = usePreloaderGone();
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  // the visitor's own pause (the button by the slide bars)
  const [held, setHeld] = useState(false);
  // phones and wide screens each get their own first slide; settled before the preloader lifts
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => {
      setPhone(mq.matches);
      setSlide(0);
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const slides = BACKDROPS.heroSlides.filter((s) => !s.only || s.only === (phone ? "phone" : "desktop"));
  const next = (slide + 1) % slides.length;
  // a slide's picture is fetched once it is showing or next, and kept from then on
  const [seen, setSeen] = useState(() => new Set([0]));
  useEffect(() => {
    setSeen((current) => (current.has(slide) ? current : new Set(current).add(slide)));
  }, [slide]);
  const mounted = (n: number) => seen.has(n) || n === next;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let onScreen = true;
    const update = () => setPaused(!onScreen || document.visibilityState === "hidden");
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_QUERIES.motion, () => {
        const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: true } as const;
        // the photographs are NOT moved or scaled on scroll: a scrubbed yPercent/scale on a
        // full-screen picture repaints the whole layer on every frame and the owner felt it as
        // stutter. Only the copy drifts, which is small and cheap.
        gsap.to("[data-hero-copy]", { yPercent: -8, ease: "none", scrollTrigger: st });
      });
    },
    { scope: root },
  );

  return (
    // the section's own ground is the photograph's dark green, not the page ivory: the stage fills it, but
    // nothing — a slow load, a rubber-band at the top of an iPhone, a sub-pixel seam — may show ivory here.
    // The height is deliberately dumb: one STATIC unit plus one fixed band, and no arithmetic BETWEEN
    // units. `100svh` is the screen with Safari's bar showing, so the photograph and the countries fill
    // what the eye sees at landing; beneath the countries the hero carries 12rem of its own ivory, which
    // is what the bar floats over, so About us is off the screen whether or not the bar is there. 8rem
    // was not enough on a 17 Pro Max: the bar plus the home indicator is more than 128px, and the band
    // has to cover the whole of it, since no CSS unit on that phone reports anything but the VISIBLE
    // height. 12rem clears the widest case (a 113px expanded bar plus a 34px indicator) by 45px. The
    // 12rem is added to the min-height as well as taken as padding, because box-sizing is border-box and
    // the band would otherwise eat into the picture instead of hanging below it. Cleverer versions —
    // subtracting `100dvh` from `100lvh`, then measuring the viewport in JavaScript — were both tried and
    // taken out: the units do not report what they promise on an iPhone, and the owner asked for the
    // simple thing. See the Header bullet in CLAUDE.md before making this clever again.
    <section ref={root} id="top" aria-labelledby="hero-title" className="relative isolate flex min-h-[calc(100svh_+_12rem)] flex-col bg-ink pb-[12rem] lg:min-h-[100svh] lg:pb-0">
      {/* The photographs and films, cross-fading */}
      <div data-nav-dark className="relative isolate flex min-h-[26rem] flex-1 flex-col overflow-hidden bg-[#0b1d17]">
        <div data-hero-media aria-hidden="true" className="absolute inset-0 -z-20">
          {slides.map((s, n) => (
            <div key={n} className={`absolute inset-0 transition-opacity duration-[1600ms] ease-in-out ${n === slide ? "opacity-100" : "opacity-0"}`}>
              {!mounted(n) ? null : s.kind === "video" ? (
                <HeroFilm slide={s} active={n === slide} upcoming={n === next} allowed={filmsAllowed} paused={paused || held || !preloaderGone} priority={n === 0} />
              ) : (
                <>
                  <Backdrop image={s.src} />
                  <div className="absolute inset-0">
                    <Image src={s.src} alt="" fill priority={n === 0} placeholder="blur" sizes={SIZES} quality={85} className={`object-cover ${s.position} ${WIDE_IMAGE}`} />
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
        {/* a faint green gradient from the left and the foot, so the words read over any picture */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(9,24,19,0.44)_0%,rgba(9,24,19,0.6)_32%,rgba(9,24,19,0.46)_56%,rgba(9,24,19,0.3)_78%,rgba(9,24,19,0.44)_100%)] lg:bg-[linear-gradient(90deg,rgba(9,24,19,0.82)_0%,rgba(9,24,19,0.64)_38%,rgba(9,24,19,0.2)_70%,rgba(9,24,19,0.06)_100%),linear-gradient(180deg,transparent_0%,rgba(9,24,19,0.2)_12%,transparent_26%)]"
        />

        <div className="shell relative flex flex-1 flex-col justify-start pb-4 pt-[clamp(6.25rem,14svh,8rem)] lg:justify-center lg:pb-[5vw] lg:pt-[7vw] [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-4 [&_:focus-visible]:outline-paper">
          <div data-hero-copy className="flex max-w-[44rem] flex-col max-sm:flex-1 lg:max-w-none text-paper [text-shadow:0_1px_18px_rgba(9,24,19,0.35)] lg:pl-[0.72vw]">
            {/* the signature mark: the Ventrion star, small, a fine rule running out from it */}
            <span
              aria-hidden="true"
              className="hero-fade order-1 flex items-center self-start text-paper max-sm:mt-[clamp(2.75rem,8svh,4.75rem)] [filter:drop-shadow(0_1px_8px_rgba(9,24,19,0.45))]"
              style={i(0)}
            >
              <LogoMark className="block h-auto w-[clamp(20px,2.05vw,30px)] shrink-0" />
              <span className="hero-rule ml-[clamp(12px,1.2vw,18px)] block h-px w-[clamp(150px,18vw,290px)] bg-[linear-gradient(90deg,rgb(244_240_230/0.8),rgb(244_240_230/0.5)_40%,transparent)]" />
            </span>

            <h1
              id="hero-title"
              className="order-2 mt-6 whitespace-nowrap font-serif text-[min(10.2vw,5.2rem)] font-medium leading-[1.02] tracking-[-0.02em] text-paper lg:mt-7 lg:text-[min(6.3vw,11.5svh)]"
            >
              <span className="line-mask">
                <span className="hero-line" style={i(0)}>
                  Creating opportunities.
                </span>
              </span>
              <span className="line-mask">
                {/* the owner's colourway: the first line ivory, the second in verdigris, which carries its
                    own shade on the glyphs (`.verdigris-on-photo`) so it is not lost in the photograph */}
                <span className="hero-line verdigris-on-photo italic text-celadon" style={i(1)}>
                  In every direction.
                </span>
              </span>
            </h1>

            {/* what Ventrion is, and for whom */}
            <p
              className="hero-fade order-2 mt-[clamp(1.1rem,1.6vw,1.6rem)] max-w-[22rem] font-text text-[clamp(15px,1.25vw,19px)] leading-[1.55] text-paper [text-shadow:0_1px_3px_rgba(9,24,19,0.55),0_2px_18px_rgba(9,24,19,0.7)] sm:max-w-[38rem]"
              style={i(1)}
            >
              An independent trade facilitation house in Saudi Arabia, for principal traders, offtakers, distributors and consumers worldwide.
            </p>

            <div className="hero-fade order-3 mt-12 flex flex-col max-sm:mt-auto max-sm:pt-8 max-sm:[@media(min-height:800px)]:mb-[14svh] items-start gap-3 sm:mt-12 sm:flex-row sm:flex-wrap sm:items-center lg:mt-14" style={i(2)}>
              <a
                href="#about"
                className="inline-flex items-center border border-paper/50 px-6 py-3.5 font-text text-[12.5px] font-medium uppercase tracking-[0.16em] text-paper backdrop-blur-[2px] transition-colors hover:bg-paper/10"
              >
                About us
              </a>
              {/* The hero invites, it does not ask: the meeting is offered at Contact, once the case
                  has been read, and in the header throughout. Here the action colour points at the
                  proof of the headline's claim instead. */}
              <a
                href="#reach"
                className="inline-flex items-center gap-4 border border-transparent bg-burgundy px-8 py-[1.15rem] font-text text-[12.5px] font-medium uppercase tracking-[0.16em] text-paper transition-colors hover:bg-burgundy-hi"
              >
                {/* the action button is the larger of the two. The lettering stays the size of its neighbour's,
                    so the pair still reads as one set; the arrow and the padding carry the extra size. */}
                Our reach <span aria-hidden="true" className="text-[1.8em] leading-none">&rarr;</span>
              </a>
            </div>
          </div>

          {/* which slide is showing: its bar fills while it shows, and turns the slide when full */}
          <div className="-mx-1 mt-auto flex gap-1 pt-6 lg:absolute lg:pt-0 lg:bottom-5 lg:right-[max(1.5rem,4vw)] lg:mx-0 lg:mt-0">
            {slides.map((s, n) => (
              <button
                key={n}
                type="button"
                aria-label={`Show slide ${n + 1} of ${slides.length}`}
                aria-current={n === slide}
                onClick={() => setSlide(n)}
                className="group flex h-11 items-center px-1"
              >
                <span className="relative block h-[2px] w-8 overflow-hidden bg-paper/35 transition-colors duration-500 group-hover:bg-paper/60">
                  {n === slide ? (
                    <span
                      className="hero-progress absolute inset-0 origin-left bg-paper"
                      style={{ animationDuration: `${s.ms}ms`, ...(paused || held ? { animationPlayState: "paused" } : {}) }}
                      onAnimationEnd={(event) => {
                        if (event.target === event.currentTarget) setSlide((current) => (current + 1) % slides.length);
                      }}
                    />
                  ) : null}
                </span>
              </button>
            ))}
            <button
              type="button"
              aria-pressed={held}
              aria-label={held ? "Play the slideshow" : "Pause the slideshow"}
              onClick={() => setHeld((h) => !h)}
              className="flex h-11 w-11 items-center justify-center text-paper/70 transition-colors hover:text-paper motion-reduce:hidden"
            >
              {held ? <Play className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>

      {/* THE SEAT, standing in the band of the page's own ivory that the padding below holds open. It is laid
          OVER that padding rather than put inside it, so the height the band was given — `100svh` plus a
          fixed 12rem, settled after four attempts — is not disturbed by anything in it. Below 1024px only,
          where the band exists. The setting is `components/brand/BandSeat.tsx` and its own header carries
          the full reasoning and every measurement; read it before touching anything here.
          IT IS NOT A DRAWING, AND THAT IS THE WHOLE POINT. TEN ORNAMENTS WERE REFUSED IN THIS BAND BEFORE
          IT — a consul's register, a signature, a split tally, a counterpart cut, a counter-seal (which
          shipped, and which the owner saw on his phone and answered with "What's this?"), a press, a
          passage, a fold, a harbour, a steelyard, a vault, an arcade, a hanging lamp, a light past an edge,
          a parted line, and the house's own name blind-embossed into the paper. Each was drawn with care,
          each was measured, and each, shown cold to independent readers, earned a UNANIMOUS WRONG NOUN
          inside half a second: "the star divider again", "that's a loading bar", "a seesaw", "a rainbow",
          "three headstones", "a Ramadan lantern", "did that not load?". That is not a run of unlucky
          drawings. A small abstract figure in hairlines, alone in a large pale field at phone size, is read
          by pattern-match to the nearest familiar silhouette, and there is always a nearest silhouette:
          refining the figure only changes which one it is. Type is the one material in the house's kit that
          cannot be mis-named, because it says what it says. DO NOT PUT A DRAWING BACK IN THIS BAND.
          THE OLDEST RULE, from the very first death: NO SIMULATED WRITING — no drawn pseudo-letters, no
          fake script, no squiggle standing for a word. That same sentence has always carried its own
          exception, written here and unused for ten rounds: if words are ever wanted in this band they must
          be real type, really set, saying something true. This is that, and the words are the house's own
          seat, already public copy at Contact.
          THE SECOND RULE, which cost a whole round: THE HOUSE'S STAR MAY NOT SIT ON A HORIZONTAL RULE HERE,
          and a loose four-point star anywhere on this ivory reads as the "AI generated" sparkle — five
          readers out of five. The reader meets the real section break — one 18px star between two collinear
          hairlines — about a second's scroll below this band. There is no star and no rule in the band now.
          The top of the band is masked away because the compact bar leaves about 50px of it in the open at
          landing, and the owner asked to see nothing there but the countries on the ivory. So the seat is
          not laid on the page, it RISES out of it as the reader scrolls — which is the page's own idiom,
          and which is also the only motion here: the line itself never moves. That is deliberate. Every one
          of the ten refused figures moved, and the movement is what let a reader assign a mechanism and
          then name it. A mark that performs for you is eager; a mark that waits for you is not. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 hidden h-[12rem] select-none [mask-image:linear-gradient(to_bottom,transparent_0,transparent_28%,#000_41%,#000_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0,transparent_28%,#000_41%,#000_100%)] max-lg:block"
      >
        <BandSeat />
      </div>

      {/* The regions, standing BELOW the photograph rather than over it: the owner asked for them outside
          the picture. The band is the page's own ivory, so the names are set in Ventrion Green as the page is, and the section's box
          holds the whole painted canvas (see above), so About us stays out of sight on landing. */}
      <div className="relative z-10 flex shrink-0 justify-center px-[var(--gutter)] pb-[calc(clamp(1.3rem,3.4svh,2.4rem)+env(safe-area-inset-bottom))] pt-[clamp(1.1rem,3svh,2rem)]">
          {/* from 640px "Middle East" and "Central Asia" sit in equal columns either side of "Asia", so it is on the centre line and the dividers and side rules mirror each other */}
          <p className="flex items-center gap-[clamp(0.85rem,3.8vw,4rem)] sm:grid sm:w-full sm:max-w-[1680px] sm:grid-cols-[auto_1fr_auto_auto_auto_1fr_auto] font-text text-[clamp(11.5px,3.55vw,15px)] font-medium uppercase leading-none tracking-[0.16em] text-ivory sm:text-[15px] lg:text-[clamp(15px,1.66vw,28px)] lg:tracking-[0.145em]">
            <span aria-hidden="true" className="hidden h-px w-[6.9vw] bg-mark/30 sm:block" />
            {HERO_REGIONS.map((region, n) => (
              <Fragment key={region}>
                {n > 0 ? (
                  <>
                    <span aria-hidden="true" className="h-[1.15em] w-px bg-mark/45 lg:h-[1.9vw]" />
                    <span className="sr-only">, </span>
                  </>
                ) : null}
                <span className="-mr-[0.145em] whitespace-nowrap sm:justify-self-center">{region}</span>
              </Fragment>
            ))}
            <span aria-hidden="true" className="hidden h-px w-[6.9vw] bg-mark/30 sm:block" />
          </p>
        </div>
    </section>
  );
}
