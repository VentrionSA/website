/**
 * Faint line drawings for the coloured bands: a bulk carrier on swell, a stalk of grain
 * with granules, an anchor and a compass rose. Decoration only; hidden from assistive tech
 * and kept to the right half so they never sit under the copy on a phone.
 */

type Kind = "maritime" | "harvest" | "trade";

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

function Ship() {
  return (
    <g {...stroke}>
      <path d="M20 120 L250 120 L232 146 L44 146 Z" />
      <path d="M200 120 V92 H236 V120 M208 92 V80 H228 V92 M214 80 V70" />
      <path d="M52 120 V106 H90 V120 M98 120 V106 H136 V120 M144 120 V106 H182 V120" />
      <path d="M60 106 l14-10 l14 10 M106 106 l14-10 l14 10 M152 106 l14-10 l14 10" />
      <path d="M0 160 q20-8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 M20 176 q20-8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0" />
    </g>
  );
}

function Grain() {
  return (
    <g {...stroke}>
      <path d="M60 190 C62 140 64 90 70 20" />
      {[34, 54, 74, 94, 114].map((y, i) => (
        <g key={y}>
          <path d={`M${67 - i * 0.6} ${y + 6} c-16-2-24-12-26-24 c14 2 24 10 26 24 Z`} />
          <path d={`M${68 - i * 0.6} ${y + 2} c16-2 24-12 26-24 c-14 2-24 10-26 24 Z`} />
        </g>
      ))}
      <path d="M60 150 c-20-6-34-20-40-42 M62 160 c20-8 32-24 36-44" />
      {[[130, 60], [146, 84], [126, 104], [152, 122], [134, 146], [160, 160], [118, 170]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={4.5} />
      ))}
    </g>
  );
}

function Compass() {
  return (
    <g {...stroke}>
      <circle cx="100" cy="100" r="74" />
      <circle cx="100" cy="100" r="60" strokeDasharray="2 6" />
      <path d="M100 14 L112 100 L100 186 L88 100 Z M14 100 L100 88 L186 100 L100 112 Z" />
      <path d="M50 50 L104 96 M150 50 L104 104 M50 150 L96 104 M150 150 L96 96" strokeDasharray="3 5" />
      <path d="M230 40 V170 M206 64 H254 M230 170 c-30 0-46-18-50-40 M230 170 c30 0 46-18 50-40 M180 130 l-8 10 M280 130 l8 10" />
      <circle cx="230" cy="32" r="8" />
    </g>
  );
}

export function BandArt({ kind, className = "" }: { kind: Kind; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox={kind === "harvest" ? "0 0 200 200" : "0 0 300 200"}
      className={`pointer-events-none absolute right-[-2%] top-1/2 -z-[1] h-[150%] w-auto -translate-y-1/2 text-paper opacity-[0.09] max-lg:right-[-18%] max-lg:opacity-[0.06] max-sm:right-[-45%] max-sm:opacity-[0.05] ${className}`}
    >
      {kind === "maritime" ? <Ship /> : kind === "harvest" ? <Grain /> : <Compass />}
    </svg>
  );
}
