import type { ReactNode } from "react";
import Image, { type StaticImageData } from "next/image";
import { LogoMark } from "@/components/brand/Logo";
import { MARK_PATH, MARK_VIEWBOX } from "@/components/brand/logo-paths";
import { SPINE_BAND, SPINE_PERIOD, SPINE_STAR_PATHS } from "@/components/brand/spine-paths";

/**
 * The Ventrion emblem drawn as nested outlines (the brand's "selected design elements" and their
 * "further explorations"): one star, with motifs built from it: contour echoes, cropped corners,
 * a blind emboss, a repeating pattern (whole or fading), an outline that draws itself in, a
 * watermark, edge peeks, an embossed frame, a window onto a photograph, a contour sweep, a
 * signature seam and a quiet seal. All decorative.
 */
const VB = `-13 -0.6 26 ${SPINE_PERIOD + 1.2}`;
/** The star's centre, in the outline's own units. */
const CENTRE_Y = SPINE_PERIOD / 2;
/** The star's outer contour alone (the first of its outlines). */
const CONTOUR = SPINE_STAR_PATHS[0].split(/(?=M)/)[0];
/** The logo's outer edge, filled: the shape of the window. */
const SILHOUETTE = MARK_PATH.slice(0, MARK_PATH.indexOf("M", 1));
const SILHOUETTE_MASK = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${MARK_VIEWBOX}"><path d="${SILHOUETTE}"/></svg>`)}")`;

/** The emblem in outline. `reveal` draws it in as it scrolls into view (06 Outline reveal); `loop` draws it in and away, again and again (a loader). */
export function EmblemOutline({ className = "", stroke = "currentColor", strokeWidth = 0.32, reveal = false, loop = false }: { className?: string; stroke?: string; strokeWidth?: number; reveal?: boolean; loop?: boolean }) {
  const motion = loop ? "emblem-loop" : reveal ? "emblem-draw" : undefined;
  return (
    <svg viewBox={VB} aria-hidden="true" className={`block ${className}`} fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round">
      {SPINE_STAR_PATHS.map((d) => (
        <path key={d.slice(0, 24)} d={d} pathLength={1} className={motion} />
      ))}
    </svg>
  );
}

/**
 * Cropped corners: two emblems at opposite corners of a block. "less" (03) lets most of each
 * star in; "original" (02) centres them on the corners, so only their outer arcs show.
 */
export function CroppedCorners({ className = "text-mark/25", variant = "less", size = "w-[clamp(9rem,20vw,19rem)]" }: { className?: string; variant?: "less" | "original"; size?: string }) {
  const place = variant === "original" ? ["left-0 top-0 -translate-x-1/2 -translate-y-1/2", "bottom-0 right-0 translate-x-1/2 translate-y-1/2"] : ["-left-[clamp(3rem,7vw,7rem)] -top-[clamp(3rem,7vw,7rem)]", "-bottom-[clamp(3rem,7vw,7rem)] -right-[clamp(3rem,7vw,7rem)]"];
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}>
      <EmblemOutline className={`absolute ${place[0]} ${size}`} />
      <EmblemOutline className={`absolute ${place[1]} ${size}`} />
    </div>
  );
}

/** 05 Emblem pattern: a half-drop repeat of the outline star, as a background. `id` must be unique on the page. */
export function EmblemPattern({ className = "text-paper/[0.08]", size = 120, id = `emblem-pattern-${size}` }: { className?: string; size?: number; id?: string }) {
  return (
    <svg aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 h-full w-full ${className}`}>
      <defs>
        <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
          {[
            [0, 0],
            [size / 2, size / 2],
            [size, 0],
            [0, size],
            [size, size],
          ].map(([x, y]) => (
            <svg key={`${x}-${y}`} x={x - size * 0.22} y={y - size * 0.22} width={size * 0.44} height={size * 0.44} viewBox={VB} overflow="visible">
              <g fill="none" stroke="currentColor" strokeWidth={0.45} strokeLinejoin="round">
                {SPINE_STAR_PATHS.map((d) => (
                  <path key={d.slice(0, 24)} d={d} />
                ))}
              </g>
            </svg>
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Further 05 Fading pattern: the emblem pattern fading away as it falls (a background; `id` must be unique on the page). */
export function FadingPattern({ id, className = "", size = 88 }: { id: string; className?: string; size?: number }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden [mask-image:linear-gradient(180deg,#000_0%,rgba(0,0,0,0.55)_38%,transparent_100%)] ${className}`}>
      <EmblemPattern id={id} size={size} className="text-current" />
    </div>
  );
}

/** 08 Quiet seal: the emblem inside a fine circle, drawing itself in (06 outline reveal). */
export function QuietSeal({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`relative mx-auto aspect-square text-mark ${className}`}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" fill="none" stroke="currentColor" strokeWidth={0.35}>
        <circle cx={50} cy={50} r={49} pathLength={1} className="emblem-draw" />
      </svg>
      <EmblemOutline reveal className="absolute left-1/2 top-1/2 w-[46%] -translate-x-1/2 -translate-y-1/2" />
    </div>
  );
}

/**
 * 07 Signature seam: a vertical hairline parted by the emblem, a short burgundy mark below. `light`
 * draws it in ivory (on dark grounds); `current` in the text colour around it; `compact` is shorter.
 */
export function SignatureSeam({ className = "", light = false, current = false, compact = false }: { className?: string; light?: boolean; current?: boolean; compact?: boolean }) {
  const tone = current ? "" : light ? "text-paper" : "text-mark";
  const line = `${compact ? "h-9" : "h-14"} w-px ${current ? "bg-current/35" : light ? "bg-paper/50" : "bg-mark/40"}`;
  return (
    <div aria-hidden="true" className={`flex flex-col items-center ${tone} ${className}`}>
      <span className={line} />
      <EmblemOutline className={compact ? "my-2.5 w-9" : "my-3 w-12"} />
      <span className={line} />
      <span className={`mt-1 w-[2px] bg-burgundy ${compact ? "h-4" : "h-6"}`} />
    </div>
  );
}

/** 01 Emblem contour echoes: the star's contour repeated inwards about its centre, each echo brighter, the whole emblem at the heart. */
export function ContourEchoes({ className = "", echoes = [1, 0.8, 0.62, 0.46] }: { className?: string; echoes?: number[] }) {
  const about = (scale: number) => `translate(0 ${CENTRE_Y}) scale(${scale}) translate(0 ${-CENTRE_Y})`;
  return (
    <svg viewBox={VB} aria-hidden="true" className={`block overflow-visible ${className}`} fill="none" stroke="currentColor" strokeLinejoin="round">
      {echoes.map((scale, n) => (
        <path key={scale} d={CONTOUR} transform={about(scale)} strokeWidth={1} vectorEffect="non-scaling-stroke" opacity={0.3 + (0.45 * n) / Math.max(1, echoes.length - 1)} />
      ))}
      <g transform={about(0.32)}>
        {SPINE_STAR_PATHS.map((d) => (
          <path key={d.slice(0, 24)} d={d} strokeWidth={1.1} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
    </svg>
  );
}

/**
 * Further 06 Contour sweep: the star's outlines drawn so large that only their sweeping curves cross
 * the box. A background: the parent sets the colour and needs `relative isolate overflow-hidden`.
 */
export function ContourSweep({ className = "" }: { className?: string }) {
  const sweeps = [
    { x: 50, y: 14, scale: 5.6, opacity: 0.7, width: 5 },
    { x: 18, y: 62, scale: 3.2, opacity: 0.4, width: 3 },
  ];
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 h-full w-full ${className}`} fill="none" stroke="currentColor" strokeLinejoin="round">
      {sweeps.map((s) => (
        <g key={s.x} opacity={s.opacity} transform={`translate(${s.x} ${s.y}) scale(${s.scale}) translate(0 ${-CENTRE_Y})`}>
          {SPINE_STAR_PATHS.map((d) => (
            <path key={d.slice(0, 24)} d={d} strokeWidth={s.width} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
      ))}
    </svg>
  );
}

/** Further 02 Edge peeks: the emblem's outline slipping in from the edge of its box (which clips it). */
export function EdgePeek({ className = "", side = "left" }: { className?: string; side?: "left" | "right" }) {
  return <EmblemOutline className={`pointer-events-none absolute top-1/2 -translate-y-1/2 ${side === "left" ? "left-0 -translate-x-[58%]" : "right-0 translate-x-[58%]"} ${className}`} />;
}

/** 04 Blind emboss: the emblem pressed into the page, drawn only by light and shade (globals.css). Give it the ground's colour. */
export function BlindEmboss({ className = "" }: { className?: string }) {
  return <LogoMark className={`blind-emboss ${className}`} />;
}

/**
 * Further 03 Embossed frame: a blind-embossed hairline frame, the emblem pressed into its top edge.
 * `ground` is the colour behind it (the emblem sits on it, parting the frame's line).
 */
export function EmbossedFrame({ className = "", ground = "bg-pbg text-pbg", children }: { className?: string; ground?: string; children: ReactNode }) {
  return (
    <div className={`relative ${className}`}>
      <span aria-hidden="true" className="emboss-frame pointer-events-none absolute inset-0" />
      <span aria-hidden="true" className={`pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 px-3 ${ground}`}>
        <BlindEmboss className="h-14 w-auto" />
      </span>
      {children}
    </div>
  );
}

/**
 * Further 04 Emblem window: a photograph seen through the star, the emblem's own bands and petals
 * laid over it in light, and its edge drawing itself in as it opens.
 */
export function EmblemWindow({ image, className = "", position = "50% 50%", sizes = "200px", priority = false }: { image: StaticImageData; className?: string; position?: string; sizes?: string; priority?: boolean }) {
  return (
    <div aria-hidden="true" className={`relative aspect-[759/767] ${className}`}>
      <div className="absolute inset-0" style={{ WebkitMaskImage: SILHOUETTE_MASK, maskImage: SILHOUETTE_MASK, WebkitMaskSize: "100% 100%", maskSize: "100% 100%", WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat" }}>
        <Image src={image} alt="" fill sizes={sizes} priority={priority} placeholder="blur" className="emblem-window-drift object-cover" style={{ objectPosition: position }} />
        <LogoMark className="absolute inset-0 h-full w-full text-paper/30" />
      </div>
      <svg viewBox={MARK_VIEWBOX} className="absolute inset-0 h-full w-full overflow-visible" fill="none" stroke="currentColor">
        <path d={SILHOUETTE} pathLength={1} strokeWidth={7} className="emblem-draw-now" />
      </svg>
    </div>
  );
}

/**
 * 08 Quiet seal, worn by a client's own mark: a fine circle drawn in around it, starting from the
 * Ventrion emblem clasped at its foot. `ground` is the colour behind it (it parts the circle).
 */
export function SealRing({ className = "", ground = "bg-pbg", children }: { className?: string; ground?: string; children: ReactNode }) {
  return (
    <div className={`relative ${className}`}>
      <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible" fill="none" stroke="currentColor">
        <circle cx={50} cy={50} r={49.5} pathLength={1} strokeWidth={0.9} transform="rotate(90 50 50)" className="emblem-draw-now" />
      </svg>
      <span aria-hidden="true" className={`absolute left-1/2 top-full block -translate-x-1/2 -translate-y-1/2 px-1.5 ${ground}`}>
        <EmblemOutline className="w-[1.35rem]" strokeWidth={0.6} />
      </span>
      <div className="absolute inset-[11%] flex items-center justify-center">{children}</div>
    </div>
  );
}

/**
 * The Ventrion spine as a vertical rule: the star chain running the full height of its box, in
 * the current colour. `id` must be unique on the page (it names the star the chain repeats).
 */
export function SpineStrip({ id, className = "" }: { id: string; className?: string }) {
  const count = 80;
  return (
    <span aria-hidden="true" className={`pointer-events-none absolute inset-y-0 block overflow-hidden ${className}`}>
      <svg viewBox={`${-SPINE_BAND / 2} 0 ${SPINE_BAND} ${count * SPINE_PERIOD}`} className="block h-auto w-full" fill="none" stroke="currentColor" strokeWidth={1.1} strokeLinejoin="round">
        <defs>
          <symbol id={id} overflow="visible">
            {SPINE_STAR_PATHS.map((d) => (
              <path key={d.slice(0, 24)} d={d} />
            ))}
          </symbol>
        </defs>
        {Array.from({ length: count }, (_, n) => (
          <use key={n} href={`#${id}`} y={n * SPINE_PERIOD} />
        ))}
      </svg>
    </span>
  );
}

/**
 * The one decoration on the red and green bands: the Ventrion symbol in outline, large and faint,
 * set into the right-hand edge (further out on phones, so it never sits under the words). It
 * draws itself as the band scrolls into view.
 */
export function BandEmblem({ className = "text-paper/[0.17] max-sm:text-paper/[0.11]" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`pointer-events-none absolute right-[-1%] top-1/2 -z-10 block aspect-[26/26.45] h-[165%] -translate-y-1/2 max-lg:right-[-12%] max-sm:right-[-30%] max-sm:h-[125%] ${className}`}>
      <EmblemOutline reveal className="h-full w-full" strokeWidth={0.22} />
    </span>
  );
}
