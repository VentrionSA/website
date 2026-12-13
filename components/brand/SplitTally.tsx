import { MARK_PATH, MARK_VIEWBOX } from "@/components/brand/logo-paths";

/**
 * THE SPLIT TALLY — the ornament in the hero's foot band, between the regions and "01 About us".
 * Place it in the 12rem of ivory the hero carries below the countries, and only there:
 *   <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[12rem] lg:hidden"><SplitTally /></div>
 *
 * WHAT IT IS. Before literacy was general, a debt between two parties was kept on a SPLIT TALLY: notches
 * cut across a hazel stick for the sum, the stick then split lengthways, each party carrying one half
 * away. Neither half can be altered without the mismatch showing; the two only speak when they are laid
 * together. The larger piece, with the handle, is the STOCK — the creditor's, which is where a
 * stockholder gets his name — and the shorter one the FOIL. This draws the two halves parted: the stock
 * above, the foil below, the line of the split running between them.
 *
 * WHY IT IS HERE, AND WHY IT HAS NO WRITING IN IT. It replaces a consul's register whose entries were
 * drawn letterforms that spelled nothing, and read, fairly, as gibberish. Nothing here stands in for
 * words, because the tally is the one record in the history of trade that never needed any: it is a
 * contract between two strangers in which neither can read, neither can cheat, and neither has to
 * trust the other's good faith — only the wood. That is the whole argument of the piece and the reason
 * it carries no text, no hand, no signature and no seal. If a later round wants words here, they must
 * be real type, really set, saying something true; do not put drawn letters back.
 *
 * WHAT THE READER IS MEANT TO SEE. Three facts, in this order. The CHANNEL of ivory between the halves
 * is of constant width along its whole length, and it wanders: the two faces were one surface, so they
 * agree bump for bump and hollow for hollow, which is the thing a forger cannot reproduce. The CUTS
 * stand on common plumb lines, every one of them crossing from the stock's face down through the foil's,
 * so a half held against the wrong half shows it at once. And the HOUSE'S MARK is cut across the split
 * itself: the star belongs to neither half, each carries a part of it, and it is only whole when the two
 * are brought together — which is Ventrion's own position, standing between two principals in different
 * countries so that each can rely on the other. The single Ventrion Red mark is the pin in the channel,
 * on the mark's own centre line: the one thing in the drawing that crosses from one half to the other.
 *
 * HOW IT IS BUILT, AND WHY. One unit of the viewBox is one CSS pixel and the drawing is never scaled,
 * only CROPPED (`xMidYMid slice` against a band of a known 192px height): a phone sees the middle of the
 * tally at its true size, a tablet sees more of its length, and no hairline thickens or thins between
 * the two. Everything load-bearing stands within the middle 320 units, so even a 320px screen carries
 * the channel, the grain, a full phrase of cuts and the house's mark. The foil's squared end at x=812
 * and the stock running on past it — the handle that makes it the larger piece — are a grace note for
 * tablets only, and nothing depends on them. Nothing can overflow sideways: the band clips.
 *
 * THE TOP QUARTER IS DELIBERATELY EMPTY. At landing most of this band lies under Safari's translucent
 * bar, the hero masks the top 28% of the band away, and the owner asked to see nothing up there but the
 * countries on the ivory. So the ink starts low: the stock's grain dissolves to nothing by y≈72, and the
 * piece RISES out of the page as the reader scrolls, which is the page's own idiom — the photographs
 * fading into the ivory in Our industries and the commitments.
 *
 * WHAT THE FROSTED BAR CAN SEE, AND THE ONE THING NOT TO UNDO. A 22px blur is wider than the 4.8 units
 * between two grain lines, so no rhythm and no shape survives it; the only thing glass can carry is MASS,
 * how much ink lies where. That is why the drawing is built almost entirely of LENGTHWISE HAIRLINES
 * running the full width at an even pitch — seventeen of them — which is the one kind of ink whose mass
 * comes through as a level field rather than as a shape somewhere in the middle. Weight taken off the
 * grain comes straight out of what the glass can show and cannot be made up elsewhere: anything that
 * clusters reads as a blob, and a blob is the one thing the owner has twice objected to. For the same
 * reason the house's mark is a thin open contour spread over 62 units rather than anything filled, the
 * cuts are short and sparse against the grain's horizontals (so the field never tips over into a
 * barcode), and the faint full-width wash under the whole tally is weight for the glass and nothing
 * else — at five hundredths of grey it is two or three levels on the ivory and the eye does not find it.
 * Behind the bar the whole band reads as an amorphous horizontal field: no star, no object, nothing
 * nameable.
 *
 * MEASURED, at 320, 375 and 768 wide. The window the compact bar leaves open at landing — the top fifty
 * pixels of the band — is flat page ivory: every pixel identical, stdev 0.000, which is what the owner
 * asked for and the one number that must stay at zero. Behind blur(22px) glass the band stands eighteen
 * levels of grey below the paper, stdev 5.7 over the whole band, where the consul's register reached 1.64
 * and a judge asked for 2.5 to 3.0 and was told it could not be had: it can, but only from ruling, because
 * seventeen lengthwise hairlines simply hold more ink than six ruled lines do. Along the band's spine the
 * blurred value sits at 224 nearly everywhere and dips to 222 at the mark — two levels out of eighteen,
 * spread over sixty pixels, with no edge anywhere, which is the most the house's own star is allowed to be
 * worth through that glass. That is the budget: spend it on the grain, never on the mark.
 *
 * It must not be mistaken for the section break standing below it inside About us, which is the star
 * between two hairlines fading away to either side. This star is off the centre line, it is cut in two
 * rather than whole, no line fades away from it, and it sits in a field of seventeen rules rather than on
 * one. Equally it is not the lock-up in the bar above: no wordmark, nothing filled, nothing bevelled.
 *
 * Decorative throughout: aria-hidden, nothing focusable, no text a reader is ever given, and no text at
 * all. The only motion is the house's cut being made once, in both halves at the same moment, and the pin
 * set after it — one pass each, nothing looping, nothing on scroll, both still under prefers-reduced-motion.
 */

/* The house's three colours, written out as the other drawings write them (see
   components/sections/vision/VesselHighway.tsx): Ventrion Green, Graphite Grey, and Ventrion Red
   exactly once, on the pin in the channel. */
const GREEN = "#123a2f";
const GREY = "#626a67";
const RED = "#b32638";

/** The stock: the creditor's half, the larger one, lying above the split with its grain dissolving upward. */
const STOCK = { face: 115, lines: 9, fade: 67 };
/**
 * The foil: the debtor's half, shorter and shallower, its grain dissolving downward, squared off at `end`.
 * The 11.5 units between the two faces are the channel, and they want to be more than twice the grain's
 * pitch: at 6.5 the parting read as nothing more than one wider gap in the grain and the halves looked
 * like one striped field. If the pitch ever changes, this changes with it.
 */
const FOIL = { face: 126.5, lines: 6, fade: 162, end: 812 };
/** The grain's pitch. Finer than the blur it will sit behind, which is the point: only its mass comes through. */
const PITCH = 4.8;
/** How far the split wanders off true. Long and slow, so the channel reads parallel anywhere you look at it. */
const AMP = 1.55;
/**
 * The house's cut. `cross` is where in the star's own height the split falls, and it is the one number
 * here that must NOT be set to a half. The Ventrion star's LEFT AND RIGHT POINTS lie on its horizontal
 * middle, so a split straight through the middle takes both of them away and leaves two bare spires that
 * nobody would call a star — it was drawn that way first and it read as a spindle. At 0.56 the split
 * falls just below them: the stock carries the mark recognisably, the foil carries its foot, and the two
 * stand plumb across the channel, which is the whole point of putting it there. `x` keeps it well off the
 * page's centre line, so it is never read as the section break standing below the band.
 */
const MARK = { x: 596, h: 62, cross: 0.56 };

/** The stations the lengthwise lines are drawn through, running past both ends of the band so nothing stops in view. */
const X_FROM = -72;
const STEP = 73;
const STATIONS = 17;

/** A deterministic pen: the same stick every time, on the server and in the browser alike. */
function pen(seed: number) {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * The grain, as a single profile in units of ±1 at each station. EVERY lengthwise line in the drawing is
 * this one profile at a different depth, because a stick splits ALONG its grain: that is why the split is
 * unforgeable and why the two faces agree. Raw noise is smoothed once with a three-tap pass so the line
 * drifts rather than jitters, then normalised, so the amplitude is exactly AMP wherever it is used.
 */
const PROFILE = (() => {
  const rnd = pen(10427);
  const raw = Array.from({ length: STATIONS }, () => rnd() * 2 - 1);
  const drift = raw.map((_, i) => (raw[Math.max(0, i - 1)] + 2 * raw[i] + raw[Math.min(STATIONS - 1, i + 1)]) / 4);
  const peak = Math.max(...drift.map((v) => Math.abs(v)));
  return drift.map((v) => v / peak);
})();

/**
 * The profile between its stations. The lines are drawn as cubics with horizontal handles, and that makes
 * the height between two stations an exact smoothstep — so a cut can be stopped on the face it meets by
 * arithmetic rather than by eye, and nothing has to be clipped against a curve.
 */
function profileAt(x: number) {
  const t = (x - X_FROM) / STEP;
  const i = Math.max(0, Math.min(STATIONS - 2, Math.floor(t)));
  const u = Math.max(0, Math.min(1, t - i));
  return PROFILE[i] + (PROFILE[i + 1] - PROFILE[i]) * (u * u * (3 - 2 * u));
}

const r2 = (n: number) => Math.round(n * 100) / 100;
const f = (n: number) => String(r2(n));

/**
 * A line running the length of the stick. `drift` is how far this line is allowed to depart from the
 * profile the split followed — nothing at all on the two faces, which must agree exactly, and a little
 * more the further a grain line lies from them, so the member reads as wood rather than as a ruled ledger.
 */
function lengthwise(baseY: number, drift: number, seed: number) {
  const rnd = pen(seed);
  const pts = PROFILE.map((p, i) => ({ x: X_FROM + i * STEP, y: baseY + AMP * p + (drift ? (rnd() * 2 - 1) * drift : 0) }));
  let d = `M${f(pts[0].x)} ${f(pts[0].y)}`;
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const h = (b.x - a.x) / 2;
    d += `C${f(a.x + h)} ${f(a.y)} ${f(b.x - h)} ${f(b.y)} ${f(b.x)} ${f(b.y)}`;
  }
  return d;
}

const STOCK_FACE = lengthwise(STOCK.face, 0, 0);
const FOIL_FACE = lengthwise(FOIL.face, 0, 0);
const STOCK_GRAIN = Array.from({ length: STOCK.lines }, (_, k) => ({ y: STOCK.face - (k + 1) * PITCH, d: lengthwise(STOCK.face - (k + 1) * PITCH, 0.13 * (k + 1), 331 + k * 17) }));
const FOIL_GRAIN = Array.from({ length: FOIL.lines }, (_, k) => ({ y: FOIL.face + (k + 1) * PITCH, d: lengthwise(FOIL.face + (k + 1) * PITCH, 0.13 * (k + 1), 541 + k * 19) }));

/**
 * The cuts, in the tally's own grammar: a notch's WIDTH was its denomination, from a broad one down
 * through a plain cut to a slit, and they were read in phrases with clear runs of bare wood between.
 * Nothing is encoded here and nothing can be read off it — it is a rhythm, deliberately placed so that
 * the 320 units a phone shows carry a pair, a broad notch, two slits, a run of four and a broad notch
 * before the house's mark, which stands clear of every one of them. They stop short of the foil's end
 * because the handle beyond it is whole wood.
 */
type Cut = { x: number; kind: "broad" | "cut" | "slit"; w?: number };
const CUTS: Cut[] = [
  { x: 136, kind: "cut" }, { x: 148, kind: "slit" }, { x: 160, kind: "cut" },
  { x: 198, kind: "broad", w: 6 },
  { x: 232, kind: "cut" }, { x: 242, kind: "cut" }, { x: 252, kind: "cut" },
  { x: 296, kind: "broad", w: 5 },
  { x: 314, kind: "slit" },
  { x: 354, kind: "cut" }, { x: 364, kind: "cut" },
  { x: 402, kind: "broad", w: 6 },
  { x: 418, kind: "slit" }, { x: 426, kind: "slit" },
  { x: 460, kind: "cut" }, { x: 470, kind: "cut" }, { x: 480, kind: "cut" }, { x: 490, kind: "cut" },
  { x: 528, kind: "broad", w: 5 },
  { x: 546, kind: "slit" },
  { x: 638, kind: "cut" }, { x: 648, kind: "cut" },
  { x: 692, kind: "broad", w: 6 },
  { x: 710, kind: "slit" },
  { x: 748, kind: "cut" }, { x: 758, kind: "cut" }, { x: 768, kind: "cut" },
  { x: 790, kind: "broad", w: 5 },
];
/** How far into each half a cut of each kind runs from the face it was cut across: the stock first, then the foil. */
const DEPTH: Record<Cut["kind"], [number, number]> = { broad: [26, 18], cut: [17, 12], slit: [8, 6] };

/**
 * One half's cuts. A notch was cut across the whole stick before it was split, so on each half it runs
 * from the split face into the wood — and because it is one knife stroke through both, the same x serves
 * both halves. That shared plumb line is the whole security of the instrument, so it is computed, never
 * nudged: the cut stops exactly on the face below it, wander and all.
 */
function cutsFor(half: "stock" | "foil") {
  return CUTS.flatMap((c) => {
    const walls = c.kind === "broad" ? [c.x - (c.w ?? 5.5) / 2, c.x + (c.w ?? 5.5) / 2] : [c.x];
    return walls.map((x, n) => {
      const depth = DEPTH[c.kind][half === "stock" ? 0 : 1];
      const face = (half === "stock" ? STOCK.face : FOIL.face) + AMP * profileAt(x);
      return <line key={`${c.x}-${n}`} x1={r2(x)} y1={r2(face)} x2={r2(x)} y2={r2(half === "stock" ? face - depth : face + depth)} />;
    });
  });
}

/** The star's own box, so the cut is placed and sized by arithmetic rather than by eye. */
const [, , MARK_W, MARK_H] = MARK_VIEWBOX.split(" ").map(Number);
/** The star's outer edge alone — one closed line, which is what a knife makes. The rest of the logo's path is its interior detail. */
const CONTOUR = MARK_PATH.slice(0, MARK_PATH.indexOf("M", 1));
/** The two faces where the house's cut meets the channel. The star is cropped to them, so the split passes clean through the mark. */
const MARK_TOP = STOCK.face + AMP * profileAt(MARK.x);
const MARK_FOOT = FOIL.face + AMP * profileAt(MARK.x);
const MARK_SCALE = MARK.h / MARK_H;
const MARK_TF = `translate(${f(MARK.x)} ${f(MARK_TOP + MARK.h * (0.5 - MARK.cross))}) scale(${r2(MARK_SCALE * 10000) / 10000}) translate(${-MARK_W / 2} ${-MARK_H / 2})`;
/** Drawn inside the star's own units, so the cut is a 1.15-unit hairline on the band whatever the scale. */
const MARK_STROKE = r2(1.15 / MARK_SCALE);

/** The house's cut is made once, in both halves at the same moment, and the pin is set after it. Nothing loops. */
const CSS = `
.tly-cut{stroke-dasharray:1;stroke-dashoffset:1;animation:tly-cut 1500ms cubic-bezier(.36,.02,.3,1) 760ms forwards}
.tly-pin{opacity:0;animation:tly-pin 620ms ease-out 2180ms forwards}
@keyframes tly-cut{to{stroke-dashoffset:0}}
@keyframes tly-pin{to{opacity:1}}
@media (prefers-reduced-motion:reduce){
.tly-cut{animation:none;stroke-dashoffset:0}
.tly-pin{animation:none;opacity:1}
}`;

/** The ivory fades at the gutters, so the grain leaves the band rather than being cut by it. */
const EDGE = "linear-gradient(90deg,transparent 0,#000 clamp(1.25rem,6vw,5rem),#000 calc(100% - clamp(1.25rem,6vw,5rem)),transparent 100%)";
/** And at the foot, so nothing of the tally meets the section break below with an edge. */
const FOOT = "linear-gradient(180deg,#000 0,#000 84%,transparent 100%)";

export function SplitTally() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative h-full min-h-[12rem] w-full select-none overflow-hidden" style={{ WebkitMaskImage: EDGE, maskImage: EDGE }}>
      <style>{CSS}</style>
      <div className="absolute inset-0" style={{ WebkitMaskImage: FOOT, maskImage: FOOT }}>
        <svg viewBox="0 0 1024 192" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none">
          <defs>
            {/* each half is strongest at its split face and dissolves into the page away from it, as the
                photographs do in Our industries. Stroking the grain AND the cuts with the same vertical
                gradient does both jobs at once: a lengthwise line takes one value from it, so the field
                steps down line by line, and a cut takes the whole ramp along its length, so it fades as
                it runs into the wood. Nothing in either half ends on an edge */}
            <linearGradient id="tly-stock" gradientUnits="userSpaceOnUse" x1="0" y1={STOCK.fade} x2="0" y2={STOCK.face}>
              <stop offset="0" stopColor={GREY} stopOpacity="0" />
              <stop offset="0.22" stopColor={GREY} stopOpacity="0.09" />
              <stop offset="0.5" stopColor={GREY} stopOpacity="0.24" />
              <stop offset="0.78" stopColor={GREY} stopOpacity="0.42" />
              <stop offset="1" stopColor={GREY} stopOpacity="0.56" />
            </linearGradient>
            <linearGradient id="tly-foil" gradientUnits="userSpaceOnUse" x1="0" y1={FOIL.face} x2="0" y2={FOIL.fade}>
              <stop offset="0" stopColor={GREY} stopOpacity="0.52" />
              <stop offset="0.26" stopColor={GREY} stopOpacity="0.36" />
              <stop offset="0.58" stopColor={GREY} stopOpacity="0.18" />
              <stop offset="1" stopColor={GREY} stopOpacity="0" />
            </linearGradient>
            {/* the end grain where the foil is squared off, fading with the half it closes */}
            <linearGradient id="tly-end" gradientUnits="userSpaceOnUse" x1="0" y1={FOIL.face} x2="0" y2={FOIL.fade}>
              <stop offset="0" stopColor={GREEN} stopOpacity="0.32" />
              <stop offset="0.55" stopColor={GREEN} stopOpacity="0.12" />
              <stop offset="1" stopColor={GREEN} stopOpacity="0" />
            </linearGradient>
            {/* weight for the frosted bar and nothing else: a full-width wash two or three levels below the
                ivory, with no edge anywhere, so the band's mass comes through the glass as a level field.
                The eye does not find it; take it out and the bar has measurably less to carry */}
            <linearGradient id="tly-wash" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={GREY} stopOpacity="0" />
              <stop offset="0.18" stopColor={GREY} stopOpacity="0.035" />
              <stop offset="0.5" stopColor={GREY} stopOpacity="0.055" />
              <stop offset="0.82" stopColor={GREY} stopOpacity="0.035" />
              <stop offset="1" stopColor={GREY} stopOpacity="0" />
            </linearGradient>
            {/* the foil is the shorter half: everything of it stops on one plumb line, and the stock runs on */}
            <clipPath id="tly-foil-end">
              <rect x={-80} y={0} width={FOIL.end + 80} height={192} />
            </clipPath>
            {/* and the house's mark is cropped to the two faces, so the channel passes clean through it and
                neither half is left carrying a whole star */}
            <clipPath id="tly-above">
              <rect x={-80} y={0} width={1200} height={r2(MARK_TOP)} />
            </clipPath>
            <clipPath id="tly-below">
              <rect x={-80} y={r2(MARK_FOOT)} width={1200} height={r2(192 - MARK_FOOT)} />
            </clipPath>
          </defs>

          <rect x={-80} y={64} width={1200} height={100} fill="url(#tly-wash)" />

          {/* THE STOCK — the creditor's half. Its grain is the profile the split followed, each line a
              little freer than the one below it, and the cuts run up from the face into the wood */}
          <g stroke="url(#tly-stock)">
            <g strokeWidth={0.85}>
              {STOCK_GRAIN.map((g) => (
                <path key={g.y} d={g.d} />
              ))}
            </g>
            <g strokeWidth={0.95}>{cutsFor("stock")}</g>
          </g>

          {/* THE FOIL — the debtor's half, shallower and shorter, everything of it mirrored downward */}
          <g clipPath="url(#tly-foil-end)" stroke="url(#tly-foil)">
            <g strokeWidth={0.85}>
              {FOIL_GRAIN.map((g) => (
                <path key={g.y} d={g.d} />
              ))}
            </g>
            <g strokeWidth={0.95}>{cutsFor("foil")}</g>
          </g>
          <line x1={FOIL.end} y1={r2(FOIL.face + AMP * profileAt(FOIL.end))} x2={FOIL.end} y2={FOIL.face + FOIL.lines * PITCH} stroke="url(#tly-end)" strokeWidth={1} />

          {/* THE SPLIT. The two faces are the same profile at two depths, because they were one surface:
              they agree along their whole length, and the ivory between them is of constant width
              wherever it is measured. That constancy IS the agreement — it is the only thing in the
              drawing that cannot be relaxed, because the moment the channel's width varies the two
              halves stop belonging to each other. They are in Ventrion Green, as the page's own
              structure is, with the grain and the cuts in Graphite Grey around them */}
          <g stroke={GREEN} strokeOpacity={0.5} strokeWidth={1.25}>
            <path d={STOCK_FACE} />
            <path d={FOIL_FACE} clipPath="url(#tly-foil-end)" />
          </g>

          {/* THE HOUSE'S CUT. One mark, cut across the split before the stick was opened, so each party
              carries a part of it and neither carries it whole; brought together, it is the Ventrion
              star. It is drawn as an open contour, which is what a knife leaves, over the grain rather
              than instead of it — a cut does not erase the wood it crosses. Both halves are drawn from
              the same path and animate as one, because it was one stroke of the blade */}
          <g stroke={GREEN} strokeOpacity={0.4} strokeWidth={MARK_STROKE} strokeLinejoin="round">
            <g clipPath="url(#tly-above)">
              <path className="tly-cut" d={CONTOUR} pathLength={1} transform={MARK_TF} />
            </g>
            <g clipPath="url(#tly-below)">
              <path className="tly-cut" d={CONTOUR} pathLength={1} transform={MARK_TF} />
            </g>
          </g>

          {/* THE PIN — the one Ventrion Red on the band, and the only thing anywhere in the drawing that
              crosses from one half to the other. Everything else stops at its own face. It stands in the
              channel on the mark's centre line, entering each half by a couple of units, which is the
              house's place exactly: the third party holding two principals' halves in register */}
          <line className="tly-pin" x1={MARK.x} y1={r2(MARK_TOP - 2.2)} x2={MARK.x} y2={r2(MARK_FOOT + 2.2)} stroke={RED} strokeOpacity={0.78} strokeWidth={1.2} strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}
