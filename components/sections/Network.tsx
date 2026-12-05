"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MARKETS, REGIONS } from "@/lib/content";
import { useInViewport, usePrefersReducedMotion } from "@/lib/device";
import { NetworkMap } from "./network/NetworkMap";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Reveal } from "@/components/ui/Reveal";
import { NetworkBand } from "./network/NetworkBand";
import { LogoMark } from "@/components/brand/Logo";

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
  const mapBox = useRef<HTMLDivElement>(null);
  const inView = useInViewport(mapBox);
  const reduce = usePrefersReducedMotion();
  // The map opens on the whole world, then closes in on the network once it is in view.
  const [zoomed, setZoomed] = useState(false);
  const [active, setActive] = useState(0);
  // the market the visitor last chose (the tour never moves the map; a choice out of view does)
  const [pick, setPick] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const lastInteraction = useRef(0);
  const hoverRef = useRef<number | null>(null);
  // Highlighted in burgundy: anything hovered, otherwise the selection.
  const focus = hover ?? active;

  useEffect(() => {
    hoverRef.current = hover;
  }, [hover]);

  // A moment after the map is well in view, close in on the network.
  useEffect(() => {
    const el = mapBox.current;
    if (!el) return;
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        timer = window.setTimeout(() => setZoomed(true), reduce ? 0 : 900);
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, [reduce]);

  // Gently cycle through markets while the map is on screen and idle.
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
    setPick(index);
  }, []);

  // Dragging, pinching or zooming the map hands it to the visitor: the tour waits half a minute.
  const interact = useCallback(() => {
    lastInteraction.current = Date.now() + 18_000;
  }, []);

  const hoverMarket = useCallback((index: number | null) => {
    lastInteraction.current = Date.now();
    setHover(index);
  }, []);

  const hoverListItem = useCallback((index: number | null) => {
    lastInteraction.current = Date.now();
    setHover(index);
  }, []);

  return (
    <section id="reach" aria-labelledby="network-title" className="relative isolate overflow-clip bg-ink pb-[clamp(3.5rem,7vw,6rem)]">
      {/* The opening of the section and the map */}
      <div className="relative isolate pb-[clamp(3.5rem,7vw,6rem)]">
        <div className="shell relative pt-[clamp(4.5rem,9vw,8rem)] max-sm:text-center">
          <Eyebrow index="02">Our reach</Eyebrow>
          <SplitHeading
            id="network-title"
            className="display-xl mt-8 max-w-[14ch] text-balance text-ivory max-sm:mx-auto max-sm:max-w-none max-sm:text-[11.2vw] max-sm:leading-[1.02]"
          >
            {/* on phones: the first phrase set left, the second right, the two overlapping in the middle to fill the width */}
            <span className="max-sm:block max-sm:whitespace-nowrap max-sm:text-left">Global growth.</span>{" "}
            <em className="text-burgundy max-sm:block max-sm:whitespace-nowrap max-sm:text-right">Expanded possibilities.</em>
          </SplitHeading>
        </div>

        {/* The map, from the spine to the right edge: it opens on the whole world, then closes in on the network */}
        <div className="relative mt-[clamp(3rem,6vw,5rem)] ml-[var(--spine-w,0px)]">
          <div ref={mapBox} className="relative h-[118vw] sm:h-[68vw] lg:h-[min(80svh,52vw)]">
            <CornerFrame />
            <NetworkMap focusIndex={focus} cameraIndex={pick} zoomed={zoomed} onHover={hoverMarket} onSelect={select} onInteract={interact} calm={reduce} />
          </div>
        </div>

        <div className="shell mt-5">
          <div className="mx-auto flex max-w-[62rem] items-center justify-between gap-4">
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
              <span className="sm:hidden">Drag · Pinch to zoom</span>
              <span className="hidden sm:inline">Drag to explore · Pinch or + / − to zoom</span>
            </p>
          </div>

        </div>
      </div>

      {/* the markets, by region, right under the map */}
      <div className="shell relative pb-[clamp(3.5rem,7vw,6rem)]">
        <div>
          <div>
            {/* The markets, by region: hover, tab to or tap a name to bring it forward on the map */}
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

          <p className="mt-8 text-xs leading-relaxed text-mist/70">
            Highlighted markets reflect the reach of our network. They do not indicate office locations.
          </p>
        </div>
      </div>

      {/* the promise at the heart of the network: the section's green band */}
      <NetworkBand />

      <div className="shell relative">
        {/* how Ventrion works with its principal traders: a call-out under the Ventrion star */}
        <Reveal className="mt-[clamp(3.5rem,7vw,6rem)]">
          <aside className="callout relative mx-auto max-w-[52rem] overflow-hidden border border-mark/15 bg-white/50 px-6 py-8 sm:px-12 sm:py-11">
            <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[3px] bg-burgundy" />
            <span aria-hidden="true" className="callout-glow pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(181,35,54,0.14),transparent)]" />
            <LogoMark className="callout-star h-9 w-auto text-mark" />
            <p className="mt-6 font-serif text-[clamp(1.35rem,2.2vw,1.75rem)] leading-[1.35] text-ivory">
              We hold our principal traders&rsquo; time as dearly as our own. Every relationship is attended to personally, directly and with
              discretion, from the first meeting to the last detail.
            </p>
            <p className="mt-4 text-[16px] leading-[1.8] text-mist sm:text-[17px]">
              We work only with principals and with counterparts who meet our standards.
            </p>
            <div className="mt-7 border-t border-mark/15 pt-6">
              <p className="flex items-center gap-3 font-text text-[11.5px] font-medium uppercase tracking-[0.2em] text-burgundy">
                <span aria-hidden="true" className="h-px w-8 bg-burgundy" />
                How we work
              </p>
              <p className="mt-3 font-serif text-[clamp(1.15rem,1.8vw,1.4rem)] leading-[1.4] text-ivory">
                Ventrion operates through <em className="text-burgundy">referral, selectivity, and long-term alignment.</em> Counterparts are scoped
                against compatibility, jurisdiction and industrial maturity.
              </p>
            </div>
          </aside>
        </Reveal>


      </div>
    </section>
  );
}
