"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { MARK_PATH, MARK_VIEWBOX } from "@/components/brand/logo-paths";
import { SpineStrip } from "@/components/brand/Emblem";

/**
 * The Ventrion seal: the star in green enamel, sunk into a pearl medallion, inside a fine pearl ring
 * that breathes while a burgundy current runs round it. `id` names the star's gradient.
 */
function Seal({ id, compact }: { id: string; compact: boolean }) {
  return (
    <span aria-hidden="true" className={`vcard-seal-wrap ${compact ? "h-11 w-11 sm:h-12 sm:w-12" : "h-[3.25rem] w-[3.25rem] sm:h-14 sm:w-14"}`}>
      <span className="vcard-ripple" />
      <span className="vcard-halo">
        <span className="vcard-orbit-glow">
          <span />
        </span>
        <span className="vcard-orbit" />
      </span>
      <span className="vcard-seal">
        <svg viewBox={MARK_VIEWBOX} className="vcard-star">
          <defs>
            <linearGradient id={`${id}-enamel`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#2f6a56" />
              <stop offset="0.45" stopColor="#184335" />
              <stop offset="1" stopColor="#0c271f" />
            </linearGradient>
          </defs>
          <path d={MARK_PATH} fillRule="evenodd" fill={`url(#${id}-enamel)`} />
        </svg>
      </span>
    </span>
  );
}

/** The card's corner radius (as in .vcard), the comet's length in px and its pace in px a second. */
const RADIUS = 3;
const COMET = { default: 160, compact: 96 };
const PACE = { default: 150, compact: 100 };
const LAYERS = 22;
const PEARL = [255, 249, 242];
const ROSE = [226, 158, 170];
const WINE = [181, 35, 54];
const mix = (a: number[], b: number[], f: number) => `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * f)).join(" ")})`;
/** How strong the light is a fraction `s` of the way from the tail's end to the head. */
const glow = (s: number) => 0.92 * s ** 1.6;

/**
 * The comet's tail, as fractions of its length. Every layer starts at the head and the longest is
 * drawn first, so the layers pile up toward the head; each one's opacity is solved so that the light
 * builds evenly along the tail (glow), from pearl at its end through rose to burgundy at the head.
 */
const TAIL = Array.from({ length: LAYERS }, (_, i) => {
  const s = (i + 0.5) / LAYERS;
  const below = i === 0 ? 0 : glow(i / LAYERS);
  return {
    part: 1 - i / LAYERS,
    stroke: s < 0.5 ? mix(PEARL, ROSE, s * 2) : mix(ROSE, WINE, (s - 0.5) * 2),
    opacity: +(1 - (1 - glow((i + 1) / LAYERS)) / (1 - below)).toFixed(4),
  };
});

/** Its head: soft washes of light under a small burgundy bead (dash length, stroke width, opacity). */
const HEAD = [
  { dash: 4, width: 16, opacity: 0.03 },
  { dash: 4, width: 11, opacity: 0.045 },
  { dash: 4, width: 7, opacity: 0.07 },
] as const;

/**
 * The current round the card's edge: a comet of light, a burgundy bead with a pearl tail, running the
 * perimeter clockwise at an even pace and breathing as it goes. Its stroke sits on the edge with the
 * outer half clipped away, so a fine line of light runs just inside the metallic border.
 *
 * The perimeter is measured in px (on mount and on resize of the card only; nothing runs per frame), so the comet
 * keeps one length on every card and the dash pattern repeats exactly once round it. Each dash starts
 * at the head and the pattern moves backward along the path, so no zero-length dash is drawn and the
 * round caps stay clean; the drawing is mirrored so that backward runs clockwise. The svg carries the
 * one animation (stroke-dashoffset is inherited by its rects), and it, with the card's other motion,
 * runs only while the card is on screen.
 */
function Current({ compact }: { compact: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const probe = useRef<SVGRectElement>(null);
  const [length, setLength] = useState(0);

  useEffect(() => {
    const svg = ref.current;
    const card = svg?.parentElement;
    if (!svg || !card) return;
    // the browser's own length of the edge path (the one its dashes follow), else the rounded rectangle's
    const measure = () => {
      let len = 0;
      try {
        len = probe.current?.getTotalLength() ?? 0;
      } catch {}
      if (!(len > 0) && svg.clientWidth > 0 && svg.clientHeight > 0) len = 2 * (svg.clientWidth + svg.clientHeight) - (8 - 2 * Math.PI) * RADIUS;
      setLength(len > 0 ? +len.toFixed(2) : 0);
    };
    const size = new ResizeObserver(measure);
    const seen = new IntersectionObserver(([entry]) => card.toggleAttribute("data-live", entry.isIntersecting), { rootMargin: "120px 0px" });
    size.observe(card);
    seen.observe(card);
    return () => {
      size.disconnect();
      seen.disconnect();
      card.removeAttribute("data-live");
    };
  }, []);

  const comet = Math.min(compact ? COMET.compact : COMET.default, length * 0.25);
  const lap = Math.min(24, Math.max(9, length / (compact ? PACE.compact : PACE.default)));
  const rect = { width: "100%", height: "100%", rx: RADIUS } as const;
  const dash = (len: number) => `${+len.toFixed(2)} ${+(length - len).toFixed(2)}`;

  return (
    <svg
      ref={ref}
      aria-hidden="true"
      className="vcard-current"
      data-ready={length > 0 ? "" : undefined}
      style={length > 0 ? ({ "--vcard-len": `${length}px`, "--vcard-lap": `${lap.toFixed(2)}s` } as CSSProperties) : undefined}
    >
      <rect ref={probe} {...rect} stroke="none" />
      {length > 0 ? (
        <>
          {HEAD.map((h) => (
            <rect key={h.width} {...rect} strokeDasharray={dash(h.dash)} stroke="#b52336" strokeOpacity={h.opacity} strokeWidth={h.width} />
          ))}
          {TAIL.map((layer) => (
            <rect key={layer.part} {...rect} strokeDasharray={dash(comet * layer.part)} stroke={layer.stroke} strokeOpacity={layer.opacity} />
          ))}
          <rect {...rect} className="vcard-core" strokeDasharray={dash(3)} />
        </>
      ) : null}
    </svg>
  );
}

/**
 * The site's call-out card: buttery cream with a pearl lacquer sheen, lit from the top left under a
 * fine metallic edge; a slow band of light sweeps across it, a current circles its edge, and the
 * Ventrion seal sits at its head. With `spine`, the Ventrion spine runs in burgundy down its left edge
 * (`id` names the spine's star and the seal's gradient, and must be unique on the page).
 * `size="compact"` sets the seal beside a single line and is the quietest; `align="center"` centres the
 * seal and copy.
 */
export function Callout({
  id,
  as: Tag = "aside",
  size = "default",
  align = "start",
  spine = true,
  className = "",
  children,
}: {
  id: string;
  as?: "aside" | "div";
  size?: "default" | "compact";
  align?: "start" | "center";
  spine?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const compact = size === "compact";
  const center = align === "center";
  const pad = compact
    ? `py-5 pr-6 sm:py-6 sm:pr-9 ${spine ? "pl-10 sm:pl-14" : "pl-6 sm:pl-8"}`
    : `py-9 pr-6 sm:py-12 sm:pr-12 ${spine ? "pl-11 sm:pl-[4.5rem]" : "pl-6 sm:pl-12"}`;

  return (
    <Tag className={`vcard ${compact ? "vcard-compact" : ""} ${spine ? "vcard-spined" : ""} ${pad} ${center ? "text-center" : ""} ${className}`}>
      <span aria-hidden="true" className="vcard-light">
        <span className="vcard-sheen" />
      </span>
      {spine ? (
        <span aria-hidden="true" className="vcard-spine">
          <SpineStrip id={id} className="inset-x-0 text-burgundy" />
        </span>
      ) : null}
      <Current compact={compact} />
      {compact ? (
        <div className={`relative flex items-center gap-5 sm:gap-6 ${center ? "justify-center" : "text-left"}`}>
          <Seal id={id} compact />
          <div className={center ? "min-w-0" : "min-w-0 flex-1"}>{children}</div>
        </div>
      ) : (
        <div className="relative">
          <div className={`flex items-center gap-4 ${center ? "justify-center" : ""}`}>
            {center ? <span aria-hidden="true" className="vcard-rule-in h-px w-12 sm:w-20" /> : null}
            <Seal id={id} compact={false} />
            <span aria-hidden="true" className={`vcard-rule h-px ${center ? "w-12 sm:w-20" : "flex-1"}`} />
          </div>
          {children}
        </div>
      )}
    </Tag>
  );
}
