import { MARK_PATH, MARK_VIEWBOX } from "@/components/brand/logo-paths";

/**
 * THE CONSUL'S REGISTER — the ornament in the hero's foot band, between the regions and "01 About us".
 * Place it in the 12rem of ivory the hero carries below the countries, and only there:
 *   <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[12rem] lg:hidden"><ConsulRegister /></div>
 *
 * Before a consul was a diplomat he was a merchant community's elected man in a foreign port: he
 * vouched for strangers to each other, witnessed their contracts and KEPT THE REGISTER. This is that
 * book, opened flat: a leaf ruled for entries, the binding down the middle, index marks in the inner
 * margin, one entry struck through, one still in hand, and across the whole page the hand of the
 * house — the countersignature — with the seal pressed where it crosses.
 *
 * The one thing to understand about it: the writing is unreadable, and deliberately so. You can see
 * that the register is faithfully kept, ruled, numbered, corrected and witnessed, and you cannot read
 * a single word of what is in it. That is the house's discretion drawn rather than claimed.
 *
 * How it is built, and why. One unit of the viewBox is one CSS pixel and the drawing is never scaled,
 * only CROPPED (`xMidYMid slice` against a band of a known 192px height): a phone sees the middle of
 * the leaf at its true size, a tablet sees the whole leaf with air around it, and no hairline ever
 * thickens or thins between the two. Everything that matters stands within the middle 320 units, so
 * the narrowest screen in the range still carries the fold, the index marks, the struck entry, the
 * countersignature and the seal. Nothing can overflow sideways: the band clips.
 *
 * It is made to be read TWICE, because that is how it will be seen. At landing, most of this band lies
 * under Safari's translucent bar, so the piece is carried by its masses — the head rule, six ruled
 * lines, the parted binding, the column rules and the dark diagonal of the signature — which survive
 * the frosted glass as a page plainly being kept. Once the bar retracts the detail arrives: the hands,
 * the tally numbers, the cancellation, the red mark against the entry in hand, and the seal.
 *
 * It must not read as the section break standing immediately below it inside About us, so there is no
 * star between two fading hairlines anywhere here: the star appears once, small, inside the double
 * ring of a seal, off the centre line, pressed over the writing.
 *
 * Decorative throughout: aria-hidden, no text, nothing focusable. The only motion is the hand signing
 * itself once and the seal being pressed after it — one pass each, nothing looping, nothing on scroll,
 * and both off under prefers-reduced-motion.
 */

/* The house's three colours, written out as the other drawings write them (see
   components/sections/vision/VesselHighway.tsx): Ventrion Green, Graphite Grey, the page ivory —
   and Ventrion Red exactly once, on the mark against the entry in hand. */
const GREEN = "#123a2f";
const GREY = "#626a67";
const PAPER = "#f4f0e6";
const RED = "#b32638";

/** The leaf: its head rule, its outer margins, and how far its column rules run before they dissolve. */
const LEAF = { left: 196.5, right: 827.5, head: 12.5, headUnder: 16.5, colTop: 24, colFoot: 176 };
/** The six ruled lines the entries are written on, 20 units apart. */
const RULES = [40.5, 60.5, 80.5, 100.5, 120.5, 140.5];
/** The binding: a faint channel and two hairlines, parted where the countersignature crosses them. */
const FOLD = { a: 509.5, b: 515.5, top: 24, foot: 180, gapTop: 101, gapFoot: 120, stopLeft: 504, stopRight: 520 };
/** The column rules, leaf by leaf: folio, entry, reference || index, entry, note, witness. */
const COLUMNS = [
  { x: 232.5, o: 0.22 },
  { x: 476.5, o: 0.22 },
  { x: 547.5, o: 0.22 },
  { x: 700.5, o: 0.19 },
  { x: 760.5, o: 0.17 },
];
/** The star's own box, so the seal is placed by arithmetic rather than by eye. */
const [, , MARK_W, MARK_H] = MARK_VIEWBOX.split(" ").map(Number);
/** The seal, pressed over the hand: off the centre line, so it is never read as the section break's star. */
const SEAL = { x: 568, y: 96, r: 15, star: 14.2 };
/** The countersignature, written flat and then tilted, as a hand rises across a ruled page. */
const SIGN = { x: 392, y: 130, tilt: -9.5 };

/**
 * The entries, line by line, and the only numbers worth tuning: how far each hand runs on the left
 * leaf, where it runs on the right, the widths of its folio, reference, note and witness marks, and
 * its tally in the inner margin — `tally: 0` is the entry in hand, which takes the red mark instead
 * of a number. Lines three and four begin further right because the seal stands over their inner
 * half, as nobody writes under a seal; the last entry breaks off unfinished, unnoted and unwitnessed.
 */
const ROWS: { end: number; right: [number, number] | null; folio: number; ref: number; note: number; witness: number; tally: number; struck?: boolean }[] = [
  { end: 462, right: [552, 694], folio: 13, ref: 19, note: 22, witness: 30, tally: 1 },
  { end: 448, right: [552, 646], folio: 11, ref: 14, note: 18, witness: 24, tally: 2, struck: true },
  { end: 470, right: [592, 692], folio: 14, ref: 21, note: 24, witness: 34, tally: 3 },
  { end: 440, right: [592, 660], folio: 12, ref: 12, note: 20, witness: 20, tally: 4 },
  { end: 468, right: [552, 684], folio: 13, ref: 17, note: 23, witness: 28, tally: 5 },
  { end: 424, right: [552, 598], folio: 12, ref: 0, note: 0, witness: 0, tally: 0 },
];

/** A deterministic pen: the same hand every time, on the server and in the browser alike. */
function pen(seed: number) {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const f = (n: number) => String(Math.round(n * 100) / 100);

/**
 * A line of the register's hand: one cursive stroke on the baseline `y`, running from `x` for `width`,
 * slanted forward, lifting between words, with an ascender or a descender now and then. It is writing,
 * and it says nothing. `run` writes a single unbroken word of that many letters (the signature).
 */
function hand({ x, y, width, seed, size = 1, run = 0, free = false }: { x: number; y: number; width: number; seed: number; size?: number; run?: number; free?: boolean }) {
  const rnd = pen(seed);
  const slant = 1.15 * size;
  // a hand holds its x-height and its advance steady; only the ascenders and the tails leave the band,
  // and that steadiness is the whole difference between writing and a zigzag
  const bodyOf = (3.3 + rnd() * 0.9) * size;
  const advOf = (5.2 + rnd() * 1.6) * size;
  let d = "";
  let px = x;
  let left = 0;
  let down = false;
  while (px < x + width - advOf) {
    if (left <= 0) {
      if (down) px += (2.4 + rnd() * 2.2) * size; // the pen lifts between words
      left = run || 2 + Math.floor(rnd() * 6);
      down = false;
    }
    // the entries are written in a clerk's steady hand; the countersignature (`free`) is not
    const a = advOf * (free ? 0.76 + rnd() * 0.6 : 0.88 + rnd() * 0.24);
    const b = bodyOf * (free ? 0.74 + rnd() * 0.8 : 0.94 + rnd() * 0.13);
    const roll = rnd();
    const asc = roll < (free ? 0.26 : 0.17) ? (3.4 + rnd() * (free ? 6.5 : 3.8)) * size : 0;
    const desc = !asc && roll > (free ? 0.76 : 0.85) ? (2.3 + rnd() * (free ? 3.4 : 1.9)) * size : 0;
    if (!down) {
      d += `M${f(px)} ${f(y)}`;
      down = true;
    }
    if (asc) {
      // a tall letter: up on the slant, a narrow loop at its head, and down to the line again
      const top = y - b - asc;
      d += `C${f(px + a * 0.06)} ${f(y - b * 0.8)} ${f(px + a * 0.08 + slant * 2.1)} ${f(top + b * 0.5)} ${f(px + a * 0.28 + slant * 2.3)} ${f(top)}`;
      d += `C${f(px + a * 0.46 + slant * 1.9)} ${f(top - b * 0.12)} ${f(px + a * 0.46 + slant)} ${f(y - b * 0.95)} ${f(px + a * 0.52 + slant * 0.6)} ${f(y - b * 0.5)}`;
      d += `C${f(px + a * 0.6)} ${f(y - b * 0.14)} ${f(px + a * 0.8)} ${f(y + 0.25 * size)} ${f(px + a)} ${f(y)}`;
    } else {
      // the workhorse arch: up, over a rounded head, and down to the line, with a tail now and then
      d += `C${f(px + a * 0.12)} ${f(y - b * 0.78)} ${f(px + a * 0.3 + slant)} ${f(y - b * 1.04)} ${f(px + a * 0.5 + slant)} ${f(y - b)}`;
      if (desc) {
        d += `C${f(px + a * 0.68 + slant * 0.7)} ${f(y - b * 0.95)} ${f(px + a * 0.78)} ${f(y + desc)} ${f(px + a * 0.89)} ${f(y + desc)}`;
        d += `C${f(px + a * 0.98)} ${f(y + desc * 0.92)} ${f(px + a)} ${f(y + desc * 0.3)} ${f(px + a)} ${f(y)}`;
      } else {
        d += `C${f(px + a * 0.68 + slant * 0.7)} ${f(y - b * 0.97)} ${f(px + a * 0.74)} ${f(y - b * 0.28)} ${f(px + a)} ${f(y)}`;
      }
    }
    px += a;
    left -= 1;
  }
  return { d, x: px };
}

/** The countersignature: a capital and its loop, a long run of hand, and a flourish beyond the seal. */
const SIGNATURE = (() => {
  const body = hand({ x: 409, y: SIGN.y, width: 190, seed: 409, size: 1.7, run: 60, free: true });
  const bx = body.x;
  const by = SIGN.y;
  return (
    // the capital: a rising stroke, a narrow loop at its head, and down into the line of the hand
    `M390 135C393 127 398.5 114 403 105.5C406.5 99 412.5 100.5 411 108C409.5 115.5 403 120 400.5 126.5C398.5 131.5 404 133 409 ${f(SIGN.y)}` +
    body.d +
    // and the flourish: one long sweep up and away from the seal, lifting at its end
    `C${f(bx + 15)} ${f(by - 2.5)} ${f(bx + 31)} ${f(by - 6.5)} ${f(bx + 44)} ${f(by - 8.5)}` +
    `C${f(bx + 52)} ${f(by - 9.8)} ${f(bx + 58)} ${f(by - 12)} ${f(bx + 60)} ${f(by - 16.5)}`
  );
})();

/** The seal's own transform: the star brought to the ring's centre at the size of a seal's device. */
const STAR_IN_SEAL = `translate(${SEAL.x} ${SEAL.y}) scale(${SEAL.star / MARK_H}) translate(${-MARK_W / 2} ${-MARK_H / 2})`;

/** The hand signs itself once, then the seal is pressed. Nothing loops; both hold still for reduced motion. */
const CSS = `
.cnsl-hand{stroke-dasharray:1;stroke-dashoffset:1;animation:cnsl-hand 1850ms cubic-bezier(.34,.02,.33,1) 820ms forwards}
.cnsl-seal{opacity:0;transform-box:fill-box;transform-origin:center;animation:cnsl-seal 720ms cubic-bezier(.22,1,.36,1) 2520ms forwards}
@keyframes cnsl-hand{to{stroke-dashoffset:0}}
@keyframes cnsl-seal{from{opacity:0;transform:scale(1.1)}to{opacity:1;transform:scale(1)}}
@media (prefers-reduced-motion:reduce){
.cnsl-hand{animation:none;stroke-dashoffset:0}
.cnsl-seal{animation:none;opacity:1;transform:none}
}`;

/** The ivory fades at the gutters, so the ruled lines leave the band rather than being cut by it. */
const EDGE = "linear-gradient(90deg,transparent 0,#000 clamp(1.25rem,6vw,5rem),#000 calc(100% - clamp(1.25rem,6vw,5rem)),transparent 100%)";
/** And at the foot, so the columns run on and dissolve well above the section break below. */
const FOOT = "linear-gradient(180deg,#000 0,#000 78%,transparent 100%)";

export function ConsulRegister() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative h-full min-h-[12rem] w-full select-none overflow-hidden" style={{ WebkitMaskImage: EDGE, maskImage: EDGE }}>
      <style>{CSS}</style>
      <div className="absolute inset-0" style={{ WebkitMaskImage: FOOT, maskImage: FOOT }}>
        <svg viewBox="0 0 1024 192" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none">
          {/* the head of the leaf: a thick and a thin, as a ruled book has them */}
          <g stroke={GREEN}>
            <line x1={LEAF.left} y1={LEAF.head} x2={LEAF.right} y2={LEAF.head} strokeOpacity={0.44} strokeWidth={1} />
            <line x1={LEAF.left} y1={LEAF.headUnder} x2={LEAF.right} y2={LEAF.headUnder} strokeOpacity={0.2} strokeWidth={1} />
          </g>

          {/* the ruled lines, stopping at the binding on either side */}
          <g stroke={GREY} strokeOpacity={0.3} strokeWidth={1}>
            {RULES.map((y) => (
              <g key={y}>
                <line x1={LEAF.left} y1={y} x2={FOLD.stopLeft} y2={y} />
                <line x1={FOLD.stopRight} y1={y} x2={LEAF.right} y2={y} />
              </g>
            ))}
          </g>

          {/* the column rules, and the leaf's own outer edges a shade fainter */}
          <g stroke={GREEN} strokeWidth={1}>
            {COLUMNS.map((c) => (
              <line key={c.x} x1={c.x} y1={FOLD.top} x2={c.x} y2={LEAF.colFoot} strokeOpacity={c.o} />
            ))}
            <line x1={LEAF.left} y1={FOLD.top} x2={LEAF.left} y2={LEAF.colFoot} strokeOpacity={0.13} />
            <line x1={LEAF.right} y1={FOLD.top} x2={LEAF.right} y2={LEAF.colFoot} strokeOpacity={0.13} />
          </g>

          {/* the binding: its channel, and two hairlines parted where the hand crosses them */}
          <rect x={FOLD.a} y={FOLD.top} width={FOLD.b - FOLD.a} height={FOLD.foot - FOLD.top} fill={GREY} fillOpacity={0.042} />
          <g stroke={GREEN} strokeOpacity={0.34} strokeWidth={1}>
            <line x1={FOLD.a} y1={FOLD.top} x2={FOLD.a} y2={FOLD.gapTop} />
            <line x1={FOLD.a} y1={FOLD.gapFoot} x2={FOLD.a} y2={FOLD.foot} />
            <line x1={FOLD.b} y1={FOLD.top} x2={FOLD.b} y2={FOLD.gapTop} />
            <line x1={FOLD.b} y1={FOLD.gapFoot} x2={FOLD.b} y2={FOLD.foot} />
          </g>

          {/* the entries themselves: the hand on both leaves, the reference and witness marks,
              the tally numbers in the inner margin, the cancellation, and the entry in hand */}
          {ROWS.map((row, n) => {
            const y = RULES[n];
            return (
              <g key={y}>
                <g stroke={GREY} strokeOpacity={0.47} strokeWidth={0.9} strokeLinecap="round">
                  <path d={hand({ x: 240, y, width: row.end - 240, seed: 17 + n * 31 }).d} />
                  {row.right ? <path d={hand({ x: row.right[0], y, width: row.right[1] - row.right[0], seed: 211 + n * 47 }).d} /> : null}
                  {row.folio ? <path d={hand({ x: 204, y, width: row.folio, seed: 409 + n * 23, size: 0.84 }).d} /> : null}
                  {row.ref ? <path d={hand({ x: 481, y, width: row.ref, seed: 613 + n * 29, size: 0.86 }).d} /> : null}
                  {row.note ? <path d={hand({ x: 706, y, width: row.note, seed: 1021 + n * 37, size: 0.88 }).d} /> : null}
                  {row.witness ? <path d={hand({ x: 766, y, width: row.witness, seed: 877 + n * 53, size: 0.9 }).d} /> : null}
                </g>

                {/* the tally: I, II, III, IIII, IIIII, as a register numbers its entries in its inner margin */}
                {row.tally > 0 ? (
                  <g stroke={GREY} strokeOpacity={0.6} strokeWidth={1}>
                    {Array.from({ length: row.tally }, (_, t) => (
                      <line key={t} x1={522 + t * 2.7} y1={y - 7.5} x2={522 + t * 2.7} y2={y - 0.5} />
                    ))}
                  </g>
                ) : null}

                {/* the entry in hand, marked in the margin: the one place Ventrion Red appears */}
                {row.tally === 0 ? <path d={`M524 ${f(y - 7)}L527.3 ${f(y - 3.8)}L524 ${f(y - 0.6)}L520.7 ${f(y - 3.8)}Z`} fill={RED} fillOpacity={0.92} /> : null}

                {/* an entry struck through: the correction openly made, the entry left legible beneath
                    it, and the officer's initials set after it, as a register requires */}
                {row.struck ? (
                  <g stroke={GREY} strokeLinecap="round">
                    <path d={`M540 ${f(y - 4.2)}L652 ${f(y - 5.6)}`} strokeOpacity={0.55} strokeWidth={1} />
                    <path d={hand({ x: 657, y, width: 14, seed: 7331, size: 0.95 }).d} strokeOpacity={0.5} strokeWidth={0.9} />
                  </g>
                ) : null}
              </g>
            );
          })}

          {/* the hand of the house, written across the entries it answers for and over the binding */}
          <g transform={`rotate(${SIGN.tilt} ${SIGN.x} ${SIGN.y})`}>
            <path className="cnsl-hand" d={SIGNATURE} pathLength={1} stroke={GREEN} strokeOpacity={0.66} strokeWidth={1.35} strokeLinecap="round" />
          </g>

          {/* the seal, pressed over the hand once it has signed: the star in a double ring, on paper
              it covers, so the ruling beneath it all but disappears as wax would hide it */}
          <g className="cnsl-seal">
            <circle cx={SEAL.x} cy={SEAL.y} r={SEAL.r - 0.6} fill={PAPER} fillOpacity={0.74} />
            <circle cx={SEAL.x} cy={SEAL.y} r={SEAL.r} stroke={GREEN} strokeOpacity={0.6} strokeWidth={1.1} />
            <circle cx={SEAL.x} cy={SEAL.y} r={SEAL.r - 3.4} stroke={GREEN} strokeOpacity={0.3} strokeWidth={0.7} />
            <path d={MARK_PATH} fillRule="evenodd" fill={GREEN} fillOpacity={0.68} transform={STAR_IN_SEAL} />
          </g>
        </svg>
      </div>
    </div>
  );
}
