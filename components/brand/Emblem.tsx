import { SPINE_BAND, SPINE_PERIOD, SPINE_STAR_PATHS } from "@/components/brand/spine-paths";

/**
 * The Ventrion emblem drawn as nested outlines (the brand's "selected design elements"): one
 * star, with motifs built from it: cropped corners, a repeating pattern, a quiet seal and a
 * signature seam. All decorative.
 */
const VB = `-13 -0.6 26 ${SPINE_PERIOD + 1.2}`;

export function EmblemOutline({ className = "", stroke = "currentColor", strokeWidth = 0.32, reveal = false }: { className?: string; stroke?: string; strokeWidth?: number; reveal?: boolean }) {
  return (
    <svg viewBox={VB} aria-hidden="true" className={`block ${className}`} fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round">
      {SPINE_STAR_PATHS.map((d) => (
        <path key={d.slice(0, 24)} d={d} pathLength={1} className={reveal ? "emblem-draw" : undefined} />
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

/** 05 Emblem pattern: a half-drop repeat of the outline star, as a background. */
export function EmblemPattern({ className = "text-paper/[0.08]", size = 120 }: { className?: string; size?: number }) {
  const id = `emblem-pattern-${size}`;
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

/** 07 Signature seam: a vertical hairline parted by the emblem, a short burgundy mark below. */
export function SignatureSeam({ className = "", light = false }: { className?: string; light?: boolean }) {
  return (
    <div aria-hidden="true" className={`flex flex-col items-center ${light ? "text-paper" : "text-mark"} ${className}`}>
      <span className={`h-14 w-px ${light ? "bg-paper/50" : "bg-mark/40"}`} />
      <EmblemOutline className="my-3 w-12" />
      <span className={`h-14 w-px ${light ? "bg-paper/50" : "bg-mark/40"}`} />
      <span className="mt-1 h-6 w-[2px] bg-burgundy" />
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
