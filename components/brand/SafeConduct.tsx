import { Fragment } from "react";
import { LogoMark } from "@/components/brand/Logo";

/**
 * The safe-conduct: the band of ivory the hero carries below the countries, set as the head of an
 * engraved instrument.
 *
 * Before a consul was a diplomat he was a merchant community's own man in a foreign port: he held the
 * register, witnessed the contracts, and issued the safe-conducts that let a stranger trade on his word.
 * That is the office Ventrion keeps, so the ornament is not a crest but the DOCUMENT — the ruled head of
 * a letter patent or a bill of exchange, printed from a steel plate: two bands of lathe-work running the
 * full width and off both edges, a ruled channel between them carrying a single red line, and the whole
 * broken at the centre by a chamfered cartouche with a guilloché rosette and the Ventrion star reserved
 * at its heart. The two bands come in from either side and are held in the middle, which is the business.
 *
 * It is drawn as an engraver draws: tone comes from the DENSITY of hairlines, never from a grey fill.
 * That is what makes the piece work in both of the states it is seen in. At landing most of this band
 * lies under Safari's translucent bar, where fine detail is lost to the frosting, and what survives is
 * mass: two dark ribbons, a pale panel reserved between them, a medallion at its centre. As the reader
 * scrolls and the bar retracts, the same masses resolve into the lines they are made of — the braid, the
 * lathe rose, the pearl rules, the net underprint. A ghost behind glass, then a finished thing.
 *
 * Geometry, not drawing. Every curve is an even function of x anchored at the sheet's centre (a cosine,
 * never a sine), so the plate is mirror-symmetric about the cartouche at any width. The lathe runs at a
 * FIXED pitch, as a real lathe does: the sheet gets wider and the pattern repeats more, it does not
 * stretch. One bundle of nine hairlines is emitted once and used six times — mirrored for the braid's
 * second family, and a half-period along for the lower band, so the two bands interleave rather than march.
 *
 * NOTHING MOVES, and that is deliberate: this is a page where a scrubbed parallax and a Ken Burns loop
 * were both built and taken out for reading as stutter, and it sits exactly where the reader's first
 * scroll begins. A steel engraving holds still. There is therefore nothing to turn off under
 * prefers-reduced-motion. Decorative throughout: aria-hidden, no text, nothing focusable.
 *
 * It lives only below 1024px, where the hero carries its 12rem of ivory (`lg:pb-0` on the section).
 */

const TAU = Math.PI * 2;

/* ── The lathe ──────────────────────────────────────────────────────────────────────────────────── */
/** The lathe's period, in px. Fixed: the plate's pitch is the plate's pitch, whatever the sheet. */
const PITCH = 60;
/** Hairlines in one bundle, and the gap between them where the bundle pinches. */
const STRANDS = 9;
const GAP = 1.05;
/** The swing. Kept near a sixth of the pitch — any more and the braid reads as a waveform. */
const AMP = 5.6;
/** Each band's own axis, measured from the ribbon's centre line. */
const BRAID = 16;
/** The pattern tile's height, and the ribbon's; the channel's centre line sits halfway down it. */
const BAND = 56;
const AXIS = BAND / 2;

/**
 * One hairline of a bundle, drawn about y = 0 over a single period. A cosine with a third harmonic:
 * odd harmonics keep the curve antisymmetric across the half-period, so the eyes of the braid stay
 * even, and keep it EVEN in x, so the two halves of the sheet mirror each other. Its slope is zero at
 * both ends of the tile, so the repeat is seamless. Amplitude falls across the bundle while the offsets
 * rise, which is what makes the strands cross one another instead of running in parallel.
 */
function strand(n: number): string {
  const offset = (n - (STRANDS - 1) / 2) * GAP;
  const amp = (AMP * (1 - n * 0.045)) / 1.14;
  const points: string[] = [];
  for (let x = 0; x <= PITCH; x += 2.5) {
    const t = (TAU * x) / PITCH;
    points.push(`${x} ${(offset + amp * (Math.cos(t) + 0.14 * Math.cos(3 * t))).toFixed(2)}`);
  }
  return `M${points[0]}L${points.slice(1).join(" ")}`;
}

const BUNDLE = Array.from({ length: STRANDS }, (_, n) => strand(n));

/* ── The rosette ────────────────────────────────────────────────────────────────────────────────── */
/** A geometric lathe: a pen set `PEN` off the centre of a wheel of radius 3 rolling inside a ring of 8.
 *  WHEEL is the difference of those two radii and RATIO their quotient, which is what the figure wants.
 *  Eight is chosen over seven so the rosette mirrors about the vertical as well as the horizontal. */
const WHEEL = 5;
const PEN = 2.2;
const RATIO = 5 / 3;
/** The figure's widest reach is WHEEL + PEN; this seats it on a radius of 40 in the medallion's box. */
const FIT = 40 / (WHEEL + PEN);

/**
 * Half the figure — the rose is symmetric about its own horizontal axis, so the plate is cut once and
 * the other half is the same cut turned over. It closes after three turns of the wheel.
 */
function roseHalf(): string {
  const points: string[] = [];
  for (let i = 0; i <= 280; i++) {
    const t = (3 * Math.PI * i) / 280;
    points.push(`${(50 + FIT * (WHEEL * Math.cos(t) + PEN * Math.cos(RATIO * t))).toFixed(2)} ${(50 + FIT * (WHEEL * Math.sin(t) - PEN * Math.sin(RATIO * t))).toFixed(2)}`);
  }
  return `M${points[0]}L${points.slice(1).join(" ")}`;
}

const ROSE = roseHalf();
/** Six passes of the lathe, stepped evenly across one petal (45°) and balanced about zero, so the set is symmetric. */
const TURNS = [-18, -10.8, -3.6, 3.6, 10.8, 18];

/* ── Ink ────────────────────────────────────────────────────────────────────────────────────────── */
/** The three inks, taken from the tokens rather than written out: Ventrion Green, Graphite Grey, and one line of Ventrion Red. */
const green = (strength: number) => `color-mix(in srgb, var(--color-mark) ${strength}%, transparent)`;
const wine = (strength: number) => `color-mix(in srgb, var(--color-burgundy) ${strength}%, transparent)`;
/** The plate is an extract, cut from a longer one: every rule dies away before it reaches the trim. */
const cutAt = (pc: number) => `linear-gradient(90deg, transparent, #000 ${pc}%, #000 ${100 - pc}%, transparent)`;
/** The cartouche's corners, taken off at 45° as an engraver takes them. */
const chamfer = (c: number) => `polygon(${c}px 0, calc(100% - ${c}px) 0, 100% ${c}px, 100% calc(100% - ${c}px), calc(100% - ${c}px) 100%, ${c}px 100%, 0 calc(100% - ${c}px), 0 ${c}px)`;

/** A ruled line of the border, held `at` px from the band's centre line and fading out at both ends. */
function Rule({ at, weight, ink, cut }: { at: number; weight: number; ink: string; cut: number }) {
  return <span className="absolute inset-x-0" style={{ top: `calc(50% + ${at}px)`, height: weight, transform: "translateY(-50%)", backgroundImage: `linear-gradient(90deg, transparent, ${ink} ${cut}%, ${ink} ${100 - cut}%, transparent)` }} />;
}

/** A pearl rule: the row of fine dots that frames a printed instrument, and never a hairline — the section break below this one is hairlines, and two of those in a row would read as a mistake. */
function Pearl({ at, ink, cut }: { at: number; ink: string; cut: number }) {
  return <span className="absolute inset-x-0" style={{ top: `calc(50% + ${at}px)`, height: 1.2, transform: "translateY(-50%)", backgroundImage: `repeating-linear-gradient(90deg, ${ink} 0 1.2px, transparent 1.2px 4.4px)`, maskImage: cutAt(cut), WebkitMaskImage: cutAt(cut) }} />;
}

/** The whole plate. Fills its box; everything is anchored to the box's centre, so any height will do. */
export function SafeConduct({ className = "", id = "safe-conduct" }: { className?: string; /** unique on the page: it names the plate's patterns */ id?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none relative h-full w-full overflow-hidden ${className}`}>
      {/* The net underprint: the paper the instrument is printed on, pooled under the middle of the plate */}
      <span className="absolute inset-0 text-grey">
        <svg className="block h-full w-full">
          <defs>
            <pattern id={`${id}-net`} width={9} height={9} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <path d="M0 0V9M0 0H9" fill="none" stroke="currentColor" strokeWidth={0.55} strokeOpacity={0.18} />
            </pattern>
            <radialGradient id={`${id}-pool`} r="0.44">
              <stop offset="0" stopColor="#fff" stopOpacity="1" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.76" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
            <mask id={`${id}-tint`}>
              <rect width="100%" height="100%" fill={`url(#${id}-pool)`} />
            </mask>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${id}-net)`} mask={`url(#${id}-tint)`} />
        </svg>
      </span>

      {/* The outer frame: a pearl rule over a whisper of a rule, both running past the cartouche */}
      <Pearl at={-66} ink={green(34)} cut={17} />
      <Pearl at={66} ink={green(34)} cut={17} />
      <Rule at={-71} weight={0.6} ink={green(14)} cut={30} />
      <Rule at={71} weight={0.6} ink={green(14)} cut={30} />

      {/* The inner frame: the engraver's thick-and-thin pair, which the cartouche breaks */}
      <Rule at={-33} weight={0.55} ink={green(26)} cut={13} />
      <Rule at={33} weight={0.55} ink={green(26)} cut={13} />
      <Rule at={-29.5} weight={1.25} ink={green(50)} cut={11} />
      <Rule at={29.5} weight={1.25} ink={green(50)} cut={11} />

      {/* The two bands of lathe-work */}
      <span className="absolute inset-x-0 top-1/2 text-mark" style={{ height: BAND, transform: "translateY(-50%)" }}>
        <svg className="block h-full w-full">
          <defs>
            <linearGradient id={`${id}-ends`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.12" stopColor="#fff" stopOpacity="1" />
              <stop offset="0.88" stopColor="#fff" stopOpacity="1" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <mask id={`${id}-trim`}>
              <rect width="100%" height="100%" fill={`url(#${id}-ends)`} />
            </mask>
            <g id={`${id}-bundle`} fill="none" stroke="currentColor" strokeWidth={0.9} strokeOpacity={0.44}>
              {BUNDLE.map((d, n) => (
                <path key={n} d={d} />
              ))}
            </g>
            {/* x="50%" sets the tile's origin on the sheet's centre line, which is what makes the two halves mirror */}
            <pattern id={`${id}-lathe`} x="50%" width={PITCH} height={BAND} patternUnits="userSpaceOnUse">
              <g transform={`translate(0 ${AXIS - BRAID})`}>
                <use href={`#${id}-bundle`} />
                <use href={`#${id}-bundle`} transform="scale(1 -1)" />
              </g>
              {/* the lower band runs half a period behind, so the eyes interleave; drawn twice because the
                  tile clips, and the two copies meet exactly, the curve being periodic */}
              {[-PITCH / 2, PITCH / 2].map((shift) => (
                <g key={shift} transform={`translate(${shift} ${AXIS + BRAID})`}>
                  <use href={`#${id}-bundle`} />
                  <use href={`#${id}-bundle`} transform="scale(1 -1)" />
                </g>
              ))}
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${id}-lathe)`} mask={`url(#${id}-trim)`} />
        </svg>
      </span>

      {/* The one warm line on the sheet: the red ruling of the register, run down the channel and under the seal */}
      <span className="absolute inset-x-0" style={{ top: "calc(50% - 0.35px)", height: 0.7, background: wine(32), maskImage: cutAt(19), WebkitMaskImage: cutAt(19) }} />

      {/* The cartouche: a reserve in the page's own ivory, so the lathe stops dead at its edge */}
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ width: "clamp(9.5rem, 42vw, 17rem)", height: 104 }}>
        <span className="absolute inset-0" style={{ clipPath: chamfer(11), background: green(36) }} />
        <span className="absolute inset-[1.2px] bg-ink" style={{ clipPath: chamfer(9.8) }} />
        <span className="absolute inset-[4.6px]" style={{ clipPath: chamfer(6.4), background: green(20) }} />
        <span className="absolute inset-[5.3px] bg-ink" style={{ clipPath: chamfer(5.7) }} />

        {/* The medallion: two ruled circles, the lathe rose between them, a reserve at the heart */}
        <svg viewBox="0 0 100 100" className="absolute left-1/2 top-1/2 h-[5.25rem] w-[5.25rem] -translate-x-1/2 -translate-y-1/2 text-mark" fill="none" stroke="currentColor">
          <defs>
            <path id={`${id}-rose`} d={ROSE} strokeWidth={0.5} strokeOpacity={0.34} vectorEffect="non-scaling-stroke" />
          </defs>
          <circle cx={50} cy={50} r={46.6} strokeWidth={0.95} strokeOpacity={0.42} vectorEffect="non-scaling-stroke" />
          <circle cx={50} cy={50} r={43.4} strokeWidth={0.5} strokeOpacity={0.22} vectorEffect="non-scaling-stroke" />
          {TURNS.map((turn) => (
            <Fragment key={turn}>
              <use href={`#${id}-rose`} transform={`rotate(${turn} 50 50)`} />
              <use href={`#${id}-rose`} transform={`rotate(${turn} 50 50) translate(0 100) scale(1 -1)`} />
            </Fragment>
          ))}
          <circle cx={50} cy={50} r={15} className="fill-ink" strokeWidth={0.8} strokeOpacity={0.34} vectorEffect="non-scaling-stroke" />
          <circle cx={50} cy={50} r={12.8} strokeWidth={0.45} strokeOpacity={0.22} vectorEffect="non-scaling-stroke" />
        </svg>

        {/* The house's mark, once, where the authority sits */}
        <LogoMark className="absolute left-1/2 top-1/2 h-[0.96rem] w-auto -translate-x-1/2 -translate-y-1/2 text-mark/90" />
      </span>
    </div>
  );
}
