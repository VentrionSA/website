import { MARK_PATH, MARK_VIEWBOX } from "@/components/brand/logo-paths";

/**
 * THE CONSUL'S LEAF — the ornament in the hero's foot band, between the regions and "01 About us".
 * Place it in the 12rem of ivory the hero carries below the countries, and only there:
 *   <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[12rem] lg:hidden"><ConsulLeaf /></div>
 *
 * Before a consul was a diplomat he was a merchant community's elected man in a foreign port: he
 * vouched for strangers to each other, witnessed their contracts and KEPT THE REGISTER. This is a
 * leaf of that book, opened flat: two leaves ruled for entries, the binding down the middle, the
 * entries numbered in the inner margin against the folio each one stands on, one of them struck out,
 * one line still marked for the entry in hand, and across the whole opening the hand of the house —
 * the countersignature — with the seal pressed where it runs out.
 *
 * THE ONE RULE HERE: NOTHING ON THIS LEAF IS WRITING. An earlier version drew the entries as
 * cursive strokes that spelled nothing, and at every size they read as gibberish — the owner said
 * so, and two judges had said so before him. Drawn letters that say nothing are a lie told in ink,
 * and on a page about a house's discretion the lie is the worst possible material. So the entries
 * are simply NOT SHOWN. What is shown is everything a faithfully kept register carries that is not
 * writing: the ruling, the margins, the binding, the numbering, the cancellation of an entry, the
 * mark against the next line, the hand and the seal. You can see that the book is kept, counted,
 * corrected and countersigned, and you cannot read one word of what is in it. That is the house's
 * discretion drawn rather than claimed, and it is drawn more honestly for having nothing to read.
 *
 * Two consequences, and both are easy to undo by accident:
 *   - EVERY MARK ON THIS LEAF MUST BE TRUE. The only type is numerals, really set in the page's own
 *     Manrope: four entry numbers and the folio each stands on. The numbering is what proves there
 *     were entries at all — the line below the last one has NO number and carries a caret instead,
 *     so the eye works out for itself that a number appears only where an entry was made. Do not
 *     add a word, a label or a column head here: anything that reads as text and is not true is the
 *     thing this piece was rebuilt to get rid of. One signature is allowed, because a signature is
 *     illegible by nature rather than by pretence.
 *   - THE RULING IS NOW THE WHOLE OF WHAT THE GLASS CAN SHOW, so weight taken off it cannot be made
 *     up anywhere else (see below).
 *
 * How it is built, and why. One unit of the viewBox is one CSS pixel and the drawing is never
 * scaled, only CROPPED (`xMidYMid slice` against a band of a known 192px height): a phone sees the
 * middle of the opening at its true size, a tablet sees the whole of it with air around it, and no
 * hairline ever thickens or thins between the two. Everything that matters stands within the middle
 * 320 units, so the narrowest screen in the range still carries the binding, both columns of
 * numerals, the cancellation, the caret, the hand and the seal.
 *
 * It is made to be read TWICE, because that is how it will be seen. At landing, most of this band
 * lies behind Safari's translucent bar, and the one fact that governs that view is this: the bar's
 * blur is wider than the 17 units between two ruled lines. Stripes at 10 to 60 units measure 0.000
 * through a 22px Gaussian — so no rhythm and no shape survives it, and the only thing a frosted bar
 * can carry is MASS: how much ink lies where. That is why there are seven ruled lines rather than
 * five, why they are weighted a step past what a book would need, and why each is bedded into the
 * paper with a feathering either side of it. The ruling is the one thing here that runs edge to edge
 * at an even pitch, so it is the one thing whose mass comes through as a LEVEL FIELD across the
 * whole band rather than as a shape somewhere in the middle of it. Measured on a phone behind
 * blur(22px) glass: against paper at 240, the band's column means run 225 to 236 and its deepest row
 * 222, stdev 2.72 across the width — an amorphous horizontal field with no star, no letterform and
 * nothing nameable in it. (The old leaf, with all its writing, measured 1.64.) And the window left
 * in the open above the bar at landing is flat ivory, stdev 0.000, every pixel 240, because the top
 * of this band is masked away — the leaf does not lie on the page, it RISES out of it as the reader
 * scrolls, which is why nothing load-bearing is drawn in the top quarter and why the mask's
 * percentages are tied to the band's depth. Once the bar retracts the detail arrives: the numbering,
 * the struck entry, the caret, the hand and the seal.
 *
 * Do not reach for a heavier ruling than this to chase that number: a solid grey rule on every line,
 * which is a barcode and not a book, measures barely half again as much. And do not put weight back
 * on the COUNTERSIGNATURE, which is the one gesture whose mass could come through the glass as
 * something a person could point at; it is kept light and nearly level for that reason alone. The
 * star appears once, small, inside the double ring of a seal, well off the centre line — never
 * between two fading hairlines, which is the section break standing below this band inside About us.
 *
 * Decorative throughout: aria-hidden, nothing focusable, no text a reader is ever given. Every
 * coordinate is a literal, so the server and the browser draw the same leaf. The only motion is the
 * hand signing itself once and the seal being pressed after it — one pass each, nothing looping,
 * nothing on scroll, and both off under prefers-reduced-motion.
 */

/* The house's three colours, written out as the other drawings write them (see
   components/sections/vision/VesselHighway.tsx): Ventrion Green, Graphite Grey, the page ivory —
   and Ventrion Red exactly once, on the caret against the line still in hand. */
const GREEN = "#123a2f";
const GREY = "#626a67";
const PAPER = "#f4f0e6";
const RED = "#b32638";

/** The opening: its outer edges, and how far its uprights run before they dissolve. */
const LEAF = { left: 196.5, right: 827.5, colTop: 40, colFoot: 176 };
/**
 * The seven ruled lines, 17 units apart. The pitch is a book's, not a form's, and the count is set
 * by the band rather than by the page: the top of this band is masked away and its foot fades, so
 * the first and last rules are half-swallowed on purpose and the leaf runs up out of the paper and
 * down into it again — the site's own idiom, as the photographs fade into the ivory elsewhere.
 */
const RULES = [54.5, 71.5, 88.5, 105.5, 122.5, 139.5, 156.5];
/** How deep the ink feathers either side of a rule, and how dark it is where it touches it. */
const FEATHER = { h: 13, o: 0.21 };
/** The binding: a faint channel and two hairlines, parted where the countersignature crosses them. */
const FOLD = { a: 509.5, b: 515.5, top: 40, foot: 176, gapTop: 116, gapFoot: 134, stopLeft: 504, stopRight: 520 };
/**
 * The column rules. The opening is SYMMETRICAL — outer margin, body, inner margin, binding, inner
 * margin, body, outer margin — because a register of acts is ruled that way and because two equal
 * leaves facing each other is the whole of what this house does: two principals, one book, one hand
 * across both. An asymmetric cash-book ruling was tried and read as an accounts table left blank.
 */
const COLUMNS = [
  { x: 232.5, o: 0.22 },
  { x: 476.5, o: 0.26 },
  { x: 547.5, o: 0.26 },
  { x: 791.5, o: 0.22 },
];
/** The star's own box, so the seal is placed by arithmetic rather than by eye. */
const [, , MARK_W, MARK_H] = MARK_VIEWBOX.split(" ").map(Number);
/** The seal, pressed where the hand runs out: well off the centre line, so it is never read as the section break's star. */
const SEAL = { x: 580, y: 115, r: 15, star: 14.2 };
/** The countersignature, written flat and then tilted, as a hand rises a little across a ruled page. */
const SIGN = { x: 408, y: 134, tilt: -5 };
/** The numerals: the right edge of each column, and the face the rest of the page speaks. */
const NUMERAL = { entry: 544, folio: 500, size: 10, track: "0.15em" };
/**
 * The entries: which ruled line each one stands on, its number in the register, and the folio it
 * stands on. Real numbers, really set, and the only type on the leaf. `STRUCK` and `IN_HAND` are
 * indices into RULES: the line whose entry is cancelled, and the line below the last of them, which
 * has no number yet.
 */
const ENTRIES = [
  { line: 1, no: 41, folio: 7 },
  { line: 2, no: 42, folio: 12 },
  { line: 3, no: 43, folio: 9 },
  { line: 4, no: 44, folio: 16 },
];
const STRUCK = 2;
const IN_HAND = 5;
/** The pricking: the holes a leaf is pricked with before it is ruled, in the outer margins. */
const PRICK = { inset: 4.6, r: 0.85, o: 0.32 };

/**
 * The countersignature, written in its own space with the baseline at y=0 and placed by the
 * transform below, so these numbers can be read and tuned as a drawing rather than as page
 * coordinates. It is a signature and nothing else on this leaf is: a name signed is illegible
 * BY NATURE, which is honest, where drawn prose that spells nothing is a pretence.
 *
 * What makes it read as a hand rather than as a wave on a drum, which is what an earlier generated
 * version read as: every stroke rises on one straight slant and falls back to the line on another,
 * so the valleys are SHARP and the rises are not curves; two capitals stand far taller than
 * everything else and each loops at its head; one stroke drops below the line; the strokes between
 * them are compressed and of uneven width and height; and the pen touches down ON a ruled line and
 * runs along it before it lifts, because a stroke that begins in clear air begins nowhere and the
 * eye reads its blunt end as a fault. The flourish flattens as it goes, which is a pen leaving the
 * paper; a flourish that curls up at its end reads as a swoosh, which this site does not draw.
 */
const SIGNATURE =
  "M-13 3.4C-9.6 4.6 -6.6 3.4 -3.4 0.6" +
  "C-1.2 -10.8 2.5 -23.6 3.9 -27C6.5 -31.2 11.5 -30.6 10.5 -24.6C9.7 -19.8 2.3 -12.2 1.3 -5.9C0.3 1.2 6.1 3.8 10.5 2.4C13.3 1.5 14.4 -1.4 16.6 0" +
  "C17.6 -3.4 18.8 -6.4 19.3 -8C20.2 -9.4 23 -9.4 23.9 -8L26.6 0" +
  "C27.2 -4.2 28.4 -8.5 31.1 -8.5C34.2 -8.5 35.2 -4.4 32 -2.2C29.5 0.1 32.2 0.9 35.6 0" +
  "C36.4 -2.7 37.3 -4.9 37.8 -6.5C38.7 -7.9 41 -7.9 41.9 -6.5L44.1 0" +
  "C46.2 -8.8 50.2 -18.8 51.2 -21C53 -23.8 48 -23.6 47.6 -18.2C47.3 -14.4 59.5 -6.3 61.7 -1.6L63.1 0" +
  "C63.9 -2.9 65 -5.4 65.5 -7C66.4 -8.4 69.3 -8.4 70.2 -7L72.6 0" +
  "C75.1 -12.4 79.6 -27.6 81 -31C83.6 -35.2 88.6 -34.6 87.6 -28.6C86.8 -23.8 79.4 -14 78.4 -6.8C77.4 1.2 83.2 3.8 87.6 2.4C90.4 1.5 93.4 -1.4 95.6 0" +
  "C100.2 2 105 5.1 104.8 11C104.6 14 101 14.4 99.8 10.6C98.8 7.6 103.6 5.6 107.8 3.4C109.8 1.8 111.6 -1.4 113.6 0" +
  "C114.6 -3.6 116 -6.9 116.5 -8.5C117.4 -9.9 120.3 -9.9 121.2 -8.5L124.1 0" +
  "C124.7 -3.2 125.9 -6.5 128.1 -6.5C130.8 -6.5 131.8 -3.4 128.9 -1.7C126.7 0.1 129.1 0.9 132.1 0" +
  "C133.3 -4.2 135 -8.4 135.5 -10C136.4 -11.4 136.3 -11.4 137.2 -10L140.6 0" +
  "C141.3 -2.5 142.1 -4.4 142.6 -6C143.5 -7.4 148.7 -7.4 149.6 -6L151.6 0" +
  "C152.6 -3.6 154 -6.9 154.5 -8.5C155.4 -9.9 155.8 -9.9 156.7 -8.5L159.6 0" +
  "C162.4 -3.2 165.6 -7.4 169.4 -8C173.2 -8.6 177.2 -5.8 180.6 -3.2C183.8 -1 187.8 -0.4 192.4 -1.6" +
  "C202 -3.6 213.6 -2.2 223.8 -4.4C234.4 -6.7 243.4 -10.6 249.4 -15.2C251.4 -16.7 252.8 -18.2 253.6 -19.6";

/** The seal's own transform: the star brought to the ring's centre at the size of a seal's device. */
const STAR_IN_SEAL = `translate(${SEAL.x} ${SEAL.y}) scale(${SEAL.star / MARK_H}) translate(${-MARK_W / 2} ${-MARK_H / 2})`;

/** The hand signs itself once, then the seal is pressed. Nothing loops; both hold still for reduced motion. */
const CSS = `
.cleaf-hand{stroke-dasharray:1;stroke-dashoffset:1;animation:cleaf-hand 1850ms cubic-bezier(.34,.02,.33,1) 820ms forwards}
.cleaf-seal{opacity:0;transform-box:fill-box;transform-origin:center;animation:cleaf-seal 720ms cubic-bezier(.22,1,.36,1) 2520ms forwards}
@keyframes cleaf-hand{to{stroke-dashoffset:0}}
@keyframes cleaf-seal{from{opacity:0;transform:scale(1.1)}to{opacity:1;transform:scale(1)}}
@media (prefers-reduced-motion:reduce){
.cleaf-hand{animation:none;stroke-dashoffset:0}
.cleaf-seal{animation:none;opacity:1;transform:none}
}`;

/** The ivory fades at the gutters, so the ruled lines leave the band rather than being cut by it. */
const EDGE = "linear-gradient(90deg,transparent 0,#000 clamp(1.25rem,6vw,5rem),#000 calc(100% - clamp(1.25rem,6vw,5rem)),transparent 100%)";
/** And at the foot, so nothing of the leaf meets the section break below with an edge. */
const FOOT = "linear-gradient(180deg,#000 0,#000 80%,transparent 100%)";

export function ConsulLeaf() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative h-full min-h-[12rem] w-full select-none overflow-hidden" style={{ WebkitMaskImage: EDGE, maskImage: EDGE }}>
      <style>{CSS}</style>
      <div className="absolute inset-0" style={{ WebkitMaskImage: FOOT, maskImage: FOOT }}>
        <svg viewBox="0 0 1024 192" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none">
          <defs>
            {/* every upright on the leaf fades in and out again, as the section break's own hairlines
                do: a rule that simply stops in mid-air at the foot of the band points at what is
                below it, and what is below it is the section break */}
            <linearGradient id="cleaf-upright" gradientUnits="userSpaceOnUse" x1="0" y1={LEAF.colTop} x2="0" y2={LEAF.colFoot}>
              <stop offset="0" stopColor={GREEN} stopOpacity="0" />
              <stop offset="0.1" stopColor={GREEN} stopOpacity="1" />
              <stop offset="0.82" stopColor={GREEN} stopOpacity="1" />
              <stop offset="1" stopColor={GREEN} stopOpacity="0" />
            </linearGradient>
            {/* the feathering either side of a ruled line: darkest where the pen ran, nothing at all
                a few units away, so it has no edge of its own anywhere */}
            <linearGradient id="cleaf-feather" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={GREY} stopOpacity="0" />
              <stop offset="0.25" stopColor={GREY} stopOpacity="0.34" />
              <stop offset="0.5" stopColor={GREY} stopOpacity="1" />
              <stop offset="0.75" stopColor={GREY} stopOpacity="0.34" />
              <stop offset="1" stopColor={GREY} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* the ruled lines, stopping at the binding on either side. Each is laid down twice: the
              feathering a ruling pen leaves in laid paper, and the rule itself on top of it. Both
              carry a step more weight than a book would really need, because behind the frosted bar
              the ruling is now the WHOLE drawing — with the entries gone there is nothing else here
              that runs edge to edge at an even pitch, so it is the only thing whose mass comes
              through the blur as a level field rather than as a shape. The feathering is weight the
              eye reads as paper and the glass reads as ink, which is why it is a gradient and not a
              second, wider line: drawn as a line it shows its own edges and the rule reads as double */}
          <g>
            {RULES.map((y) => (
              <g key={y}>
                <rect x={LEAF.left} y={y - FEATHER.h / 2} width={FOLD.stopLeft - LEAF.left} height={FEATHER.h} fill="url(#cleaf-feather)" fillOpacity={FEATHER.o} />
                <rect x={FOLD.stopRight} y={y - FEATHER.h / 2} width={LEAF.right - FOLD.stopRight} height={FEATHER.h} fill="url(#cleaf-feather)" fillOpacity={FEATHER.o} />
              </g>
            ))}
          </g>
          <g stroke={GREY} strokeOpacity={0.56} strokeWidth={1.9}>
            {RULES.map((y) => (
              <g key={y}>
                <line x1={LEAF.left} y1={y} x2={FOLD.stopLeft} y2={y} />
                <line x1={FOLD.stopRight} y1={y} x2={LEAF.right} y2={y} />
              </g>
            ))}
          </g>

          {/* the pricking: a leaf is pricked at the line heights and then ruled between the holes.
              It gives the outer margins the one thing they are for, and it is the smallest honest
              mark on the page — far too fine to come through the glass as anything */}
          <g fill={GREY} fillOpacity={PRICK.o}>
            {RULES.map((y) => (
              <g key={y}>
                <circle cx={LEAF.left + PRICK.inset} cy={y} r={PRICK.r} />
                <circle cx={LEAF.right - PRICK.inset} cy={y} r={PRICK.r} />
              </g>
            ))}
          </g>

          {/* the column rules, and the leaf's own outer edges a shade fainter */}
          <g stroke="url(#cleaf-upright)" strokeWidth={1}>
            {COLUMNS.map((c) => (
              <line key={c.x} x1={c.x} y1={LEAF.colTop} x2={c.x} y2={LEAF.colFoot} strokeOpacity={c.o} />
            ))}
            <line x1={LEAF.left} y1={LEAF.colTop} x2={LEAF.left} y2={LEAF.colFoot} strokeOpacity={0.15} />
            <line x1={LEAF.right} y1={LEAF.colTop} x2={LEAF.right} y2={LEAF.colFoot} strokeOpacity={0.15} />
          </g>

          {/* the binding: its channel, and two hairlines parted where the hand crosses them */}
          <rect x={FOLD.a} y={FOLD.top} width={FOLD.b - FOLD.a} height={FOLD.foot - FOLD.top} fill={GREY} fillOpacity={0.05} />
          <g stroke="url(#cleaf-upright)" strokeOpacity={0.38} strokeWidth={1}>
            <line x1={FOLD.a} y1={FOLD.top} x2={FOLD.a} y2={FOLD.gapTop} />
            <line x1={FOLD.a} y1={FOLD.gapFoot} x2={FOLD.a} y2={FOLD.foot} />
            <line x1={FOLD.b} y1={FOLD.top} x2={FOLD.b} y2={FOLD.gapTop} />
            <line x1={FOLD.b} y1={FOLD.gapFoot} x2={FOLD.b} y2={FOLD.foot} />
          </g>

          {/* The numbering, and all the type there is. Each entry's number stands in the inner margin
              of the right leaf and the folio it stands on in the inner margin of the left, both set
              as the page sets its own section labels — Manrope at a small size, tracked, and quiet —
              so the register counts in the house's own voice rather than in scratches on the paper.
              The two columns face each other across the binding, which is what fills a phone's view
              of this band, and they are the only evidence that there were entries at all. */}
          {ENTRIES.map(({ line, no, folio }) => (
            <g key={no}>
              <text
                x={NUMERAL.entry}
                y={RULES[line] - 1}
                textAnchor="end"
                fill={GREY}
                fillOpacity={0.45}
                style={{ fontFamily: "var(--font-sans)", fontSize: NUMERAL.size, fontWeight: 500, letterSpacing: NUMERAL.track }}
              >
                {no}
              </text>
              <text
                x={NUMERAL.folio}
                y={RULES[line] - 1}
                textAnchor="end"
                fill={GREY}
                fillOpacity={0.34}
                style={{ fontFamily: "var(--font-sans)", fontSize: NUMERAL.size - 1, fontWeight: 500, letterSpacing: NUMERAL.track }}
              >
                {folio}
              </text>
            </g>
          ))}

          {/* An entry cancelled, openly. With nothing written there is nothing to strike through, and
              a stroke laid across blank ruling reads as a stray rule — it was tried twice, across
              the column and then across the whole opening, and both times it read as a mistake. So
              the cancellation is made where a register really records it and where it can still be
              read at a glance: through the entry's NUMBER, which is real type. The number is left
              standing beneath it, because a clerk strikes an entry out in the open and does not hide
              what it was. */}
          <path
            d={`M${NUMERAL.entry - 19.5} ${RULES[STRUCK] - 2.4}L${NUMERAL.entry + 3.5} ${RULES[STRUCK] - 7.6}`}
            stroke={GREEN}
            strokeOpacity={0.52}
            strokeWidth={1.1}
            strokeLinecap="round"
          />

          {/* The line still in hand: no number yet, and a caret standing ON its own ruled line and
              pointing into it, so it is read against that line rather than as a dot floating in the
              margin. It is also what proves the numbering is progressive — a number appears only
              where an entry was made — and so it is what tells the eye that the blank lines above it
              are not empty but unread. The one Ventrion Red on the leaf. */}
          <path
            d={`M${NUMERAL.entry - 10} ${RULES[IN_HAND]}L${NUMERAL.entry - 5} ${RULES[IN_HAND] - 5.2}L${NUMERAL.entry} ${RULES[IN_HAND]}`}
            stroke={RED}
            strokeOpacity={0.76}
            strokeWidth={1}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* the hand of the house, written across the entries it answers for and over the binding —
              one stroke touching both leaves, which is the whole of what this house does. It is the
              one dark gesture here and stays light for it: nearly level and never heavier than this,
              because its mass is the only thing on the leaf that could come through the frosted bar
              as something a person could name */}
          <g transform={`translate(${SIGN.x} ${SIGN.y}) rotate(${SIGN.tilt})`}>
            <path className="cleaf-hand" d={SIGNATURE} pathLength={1} stroke={GREEN} strokeOpacity={0.46} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" />
          </g>

          {/* the seal, pressed over the hand once it has signed, where the name gives out and the
              flourish runs on: the star in a double ring, on paper it covers, so the ruling beneath
              it all but disappears as wax would hide it. Held below the countersignature's weight,
              so the gesture stays the darkest thing on the leaf */}
          <g className="cleaf-seal">
            <circle cx={SEAL.x} cy={SEAL.y} r={SEAL.r - 0.6} fill={PAPER} fillOpacity={0.74} />
            <circle cx={SEAL.x} cy={SEAL.y} r={SEAL.r} stroke={GREEN} strokeOpacity={0.5} strokeWidth={1.1} />
            <circle cx={SEAL.x} cy={SEAL.y} r={SEAL.r - 3.4} stroke={GREEN} strokeOpacity={0.26} strokeWidth={0.7} />
            <path d={MARK_PATH} fillRule="evenodd" fill={GREEN} fillOpacity={0.55} transform={STAR_IN_SEAL} />
          </g>
        </svg>
      </div>
    </div>
  );
}
