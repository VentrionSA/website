"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { DISTANCE, MARKETS, REGIONS } from "@/lib/content";
import { useGraphicsTier, useInViewport, useNearViewport, usePrefersReducedMotion } from "@/lib/device";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Reveal } from "@/components/ui/Reveal";
import Image from "next/image";
import { BACKDROPS } from "@/lib/backdrops";
import { Drift } from "@/components/ui/Drift";
import { Emphasis } from "@/components/ui/Emphasis";
import shipInFog from "@/assets/images/principles/ship-in-fog.jpg";
import spectrum from "@/assets/images/art/spectrum.jpg";
import { MarketTicker } from "./network/MarketTicker";
import { NetworkBand } from "./network/NetworkBand";
import { LogoMark } from "@/components/brand/Logo";

const loadGlobe = () => import("@/components/three/GlobeCanvas");
const GlobeCanvas = dynamic(loadGlobe, { ssr: false });
// Only for devices without WebGL: loaded, with the country outlines, when it is needed.
const FlatMap = dynamic(() => import("./network/FlatMap").then((m) => m.FlatMap), { ssr: false });

/** The globe's stage: as large as the screen allows, the whole sphere always in view. */
const STAGE = "w-[min(100%,calc(100svh-6.5rem),62rem)]";

function CornerFrame() {
  const corner = "absolute h-5 w-5 border-mark/35";
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-3 inset-y-0 sm:inset-x-0">
      <span className={`${corner} left-0 top-0 border-l border-t`} />
      <span className={`${corner} right-0 top-0 border-r border-t`} />
      <span className={`${corner} bottom-0 left-0 border-b border-l`} />
      <span className={`${corner} bottom-0 right-0 border-b border-r`} />
    </div>
  );
}

export function Network() {
  const globeBox = useRef<HTMLDivElement>(null);
  const near = useNearViewport(globeBox, "900px 0px");
  const inView = useInViewport(globeBox);
  // Reduced-motion visitors still get the 3D globe, with ambient motion stilled.
  const tier = useGraphicsTier({ allowReducedMotion: true });
  const reduce = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [listHover, setListHover] = useState<number | null>(null);
  const lastInteraction = useRef(0);
  const hoverRef = useRef<number | null>(null);
  // Highlighted in burgundy: anything hovered, otherwise the selection.
  const focus = hover ?? active;
  // Faced by the globe: the selection, or a name hovered in the list. Hovering a
  // marker on the globe itself only highlights it, so the globe never moves under the pointer.
  const orient = listHover ?? active;

  useEffect(() => {
    hoverRef.current = hover;
  }, [hover]);

  // Warm the 3D bundle shortly after load so the globe is ready before it is reached.
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    const run = () => void loadGlobe();
    if (w.requestIdleCallback) w.requestIdleCallback(run);
    else window.setTimeout(run, 1500);
  }, []);

  // Gently cycle through markets while the globe is on screen and idle.
  useEffect(() => {
    if (!inView || reduce) return;
    const id = window.setInterval(() => {
      if (hoverRef.current !== null || Date.now() - lastInteraction.current < 12000) return;
      setActive((a) => (a + 1) % MARKETS.length);
    }, 4600);
    return () => window.clearInterval(id);
  }, [inView, reduce]);

  const select = useCallback((index: number) => {
    lastInteraction.current = Date.now();
    setActive(index);
  }, []);

  const hoverMarket = useCallback((index: number | null) => {
    lastInteraction.current = Date.now();
    setHover(index);
  }, []);

  const hoverListItem = useCallback((index: number | null) => {
    lastInteraction.current = Date.now();
    setHover(index);
    setListHover(index);
  }, []);

  // Dragging the globe hands it to the visitor: the tour stays paused for half a minute.
  const interact = useCallback(() => {
    lastInteraction.current = Date.now() + 18_000;
  }, []);

  return (
    <section id="reach" aria-labelledby="network-title" className="relative isolate overflow-clip bg-ink pb-[clamp(3.5rem,7vw,6rem)]">
      <MarketTicker />

      {/* The opening of the section and the globe, over a Gulf city at sunset. The photograph
          holds still in the viewport while the section passes over it (a sticky layer, so it is
          never stretched), melts into the page at the top and bottom (a mask), and an ivory wash
          keeps the words clear. */}
      <div className="relative isolate pb-[clamp(3.5rem,7vw,6rem)]">
        <div aria-hidden="true" className="reach-sky pointer-events-none absolute inset-0 -z-10">
          <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
            <Drift className="absolute inset-x-0 -top-[6%] bottom-0" distance={4} scale={1.03}>
              <Image
                src={BACKDROPS.reach}
                alt=""
                fill
                sizes="100vw"
                quality={82}
                placeholder="blur"
                className="object-cover object-[46%_100%] md:object-[50%_100%]"
                style={{ filter: "saturate(0.92)" }}
              />
            </Drift>
            <div className="absolute inset-0 bg-ink/[0.66] md:bg-ink/[0.5]" />
          </div>
        </div>

        <div className="shell relative pt-[clamp(4.5rem,9vw,8rem)] max-sm:text-center">
          <Eyebrow index="02">Our reach</Eyebrow>
          <SplitHeading id="network-title" className="display-xl mt-8 max-w-[14ch] text-balance text-ivory max-sm:mx-auto">
            Built on knowing <em className="text-burgundy">the right people.</em>
          </SplitHeading>
        </div>

        {/* The globe, as large as the screen allows: edge to edge on phones */}
        <div className="relative mt-[clamp(3rem,6vw,5rem)]">
          <div ref={globeBox} className={`relative mx-auto aspect-square ${STAGE}`}>
            <CornerFrame />
            {/* a soft shadow grounding the globe */}
            {tier === "none" ? null : (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-[93%] h-[7%] w-[60%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(10,36,29,0.24),transparent)] blur-md"
              />
            )}
            {tier === "none" ? (
              <div className="absolute inset-0">
                <FlatMap focusIndex={focus} onHover={hoverMarket} onSelect={select} />
              </div>
            ) : (
              /* wider than the stage, so the orbits round the globe can reach beyond it; the globe
                 is framed by the canvas height, so its size does not change */
              <div className="absolute inset-y-0 -inset-x-[16%]">
                {tier !== "pending" && near ? (
                  <GlobeCanvas
                    focusIndex={focus}
                    orientIndex={orient}
                    onHover={hoverMarket}
                    onSelect={select}
                    onInteract={interact}
                    tier={tier}
                    calm={reduce}
                  />
                ) : null}
              </div>
            )}
          </div>

          <div className={`mx-auto mt-5 flex items-center justify-between gap-4 px-5 sm:px-0 ${STAGE}`}>
            <p className="eyebrow flex items-center gap-3 text-[9.5px] text-mist sm:text-[10px]">
              <span aria-hidden="true" className="relative flex h-2 w-2">
                {reduce ? null : <span className="absolute inset-0 animate-ping rounded-full bg-burgundy/50" />}
                <span className="relative h-2 w-2 rounded-full bg-burgundy" />
              </span>
              <span>
                <span className="hidden sm:inline">Now highlighting </span>
                <span className="text-ivory sm:ml-1">{MARKETS[focus].name}</span>
              </span>
            </p>
            <p className="eyebrow text-right text-[9.5px] text-mist/80 sm:text-[10px]">
              {tier === "none" ? (
                "Select a market"
              ) : (
                <>
                  Drag to rotate<span className="hidden sm:inline"> · Select a market</span>
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* the markets, by region, right under the globe */}
      <div className="shell relative pb-[clamp(3.5rem,7vw,6rem)]">
        <div>
          <div>
            {/* The markets, by region: hover, tab to or tap a name to bring it forward on the globe */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
              {REGIONS.map((region) => (
                <div key={region} className={region === "Middle East" ? "row-span-2 sm:row-span-1" : ""}>
                  <p className="eyebrow text-[10px] text-mist">{region}</p>
                  <ul className="mt-3 space-y-2">
                    {MARKETS.map((market, i) =>
                      market.region === region ? (
                        <li key={market.id}>
                          <button
                            type="button"
                            onClick={() => select(i)}
                            onMouseEnter={() => hoverListItem(i)}
                            onMouseLeave={() => hoverListItem(null)}
                            onFocus={() => hoverListItem(i)}
                            onBlur={() => hoverListItem(null)}
                            aria-pressed={i === active}
                            className={`group flex items-center gap-2.5 text-left font-serif text-[1.15rem] leading-tight text-ivory transition-opacity duration-500 sm:text-[1.25rem] ${
                              i === focus ? "italic" : "opacity-80 hover:opacity-100"
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 shrink-0 rounded-full bg-burgundy transition-transform duration-500 ${
                                i === focus ? "scale-100" : "scale-0 group-hover:scale-100"
                              }`}
                            />
                            {market.name}
                          </button>
                        </li>
                      ) : null,
                    )}
                  </ul>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* the promise at the heart of the network: the section's green band */}
      <NetworkBand />

      <div className="shell relative">
        {/* Distance changes nothing: the ship on a calm sea, the full width of the section at the
            photograph's own proportions, the words set in the haze above the water */}
        <Reveal className="mt-[clamp(3.5rem,7vw,6rem)]">
          {/* edge to edge on phones; within the frame from 640px up */}
          <figure className="relative -mx-[clamp(1.25rem,4.6vw,5rem)] sm:mx-0">
            <span aria-hidden="true" className="pointer-events-none absolute -inset-3 hidden border border-mark/20 sm:block" />
            <div className="relative aspect-[3/2] overflow-hidden">
              <Drift className="absolute inset-x-0 -inset-y-[5%]" distance={5} scale={1.04}>
                <Image
                  src={shipInFog}
                  alt="A ship crossing a calm sea at dawn, a bank of fog on the horizon."
                  fill
                  sizes="(min-width: 1440px) 1310px, 92vw"
                  quality={84}
                  placeholder="blur"
                  className="object-cover"
                />
              </Drift>
              {/* a soft wash behind the words, in the haze */}
              <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[52%] bg-[linear-gradient(180deg,rgba(244,240,230,0.6),rgba(244,240,230,0.25)_60%,transparent)] sm:h-[46%]" />
              <figcaption className="absolute inset-x-[5%] top-[7%] text-center sm:left-[6%] sm:right-auto sm:top-[9%] sm:max-w-[60%] sm:text-left">
                <h3 className="font-serif text-[clamp(1.6rem,4.4vw,4.4rem)] font-medium leading-[1.02] tracking-[-0.01em] text-ivory">
                  <Emphasis text={DISTANCE.title} />
                </h3>
                <p className="mt-1.5 font-serif text-[clamp(1rem,2vw,1.8rem)] italic leading-snug text-ivory/85 sm:mt-3">{DISTANCE.lead}</p>
              </figcaption>
            </div>
          </figure>
        </Reveal>

        {/* how Ventrion works with its clients: a call-out under the Ventrion star */}
        <Reveal className="mt-[clamp(3.5rem,7vw,6rem)]">
          <aside className="callout relative mx-auto max-w-[52rem] overflow-hidden border border-mark/15 bg-white/50 px-6 py-8 sm:px-12 sm:py-11">
            <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[3px] bg-burgundy" />
            <span aria-hidden="true" className="callout-glow pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(181,35,54,0.14),transparent)]" />
            <LogoMark className="callout-star h-9 w-auto text-mark" />
            <p className="mt-6 font-serif text-[clamp(1.35rem,2.2vw,1.75rem)] leading-[1.35] text-ivory">
              We value our clients&rsquo; time as much as they do, and we stay direct with them at every stage of the relationship.
            </p>
            <p className="mt-4 text-[16px] leading-[1.8] text-mist sm:text-[17px]">
              We work only with principals and with counterparts who meet our standards. Every counterpart is qualified before we bring
              them to the table, so our clients meet only parties who are serious and ready to do business.
            </p>
          </aside>
        </Reveal>

        {/* standing on its own: the spectrum of markets the network covers */}
        <Reveal className="mt-[clamp(3.5rem,7vw,6rem)] -mx-[clamp(1.25rem,4.6vw,5rem)]">
          <figure className="relative w-full">
            <Image
              src={spectrum}
              alt="Ribbons of blue, green, red and yellow light flowing across a dark field, over the words: We’re covering the spectrum."
              sizes="100vw"
              quality={86}
              placeholder="blur"
              className="block h-auto w-full"
            />
          </figure>
        </Reveal>

      </div>
    </section>
  );
}
