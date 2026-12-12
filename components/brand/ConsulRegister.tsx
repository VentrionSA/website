import { MARK_PATH, MARK_VIEWBOX } from "@/components/brand/logo-paths";

/**
 * THE CONSUL'S REGISTER — the ornament in the hero's foot band, between the regions and "01 About us".
 * Place it in the 12rem of ivory the hero carries below the countries, and only there:
 *   <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[12rem] lg:hidden"><ConsulRegister /></div>
 *
 * Before a consul was a diplomat he was a merchant community's elected man in a foreign port: he
 * vouched for strangers to each other, witnessed their contracts and KEPT THE REGISTER. This is that
 * book, opened flat: a leaf ruled for entries, the binding down the middle, the entries numbered in
 * the inner margin, one entry struck through, one still in hand, and across the whole page the hand
 * of the house — the countersignature — with the seal pressed where it crosses.
 *
 * The one thing to understand about it: the writing is unreadable, and deliberately so. You can see
 * that the register is faithfully kept, ruled, numbered, corrected and witnessed, and you cannot read
 * a single word of what is in it. That is the house's discretion drawn rather than claimed.
 *
 * How it is built, and why. One unit of the viewBox is one CSS pixel and the drawing is never scaled,
 * only CROPPED (`xMidYMid slice` against a band of a known 192px height): a phone sees the middle of
 * the leaf at its true size, a tablet sees the whole leaf with air around it, and no hairline ever
 * thickens or thins between the two. Everything that matters stands within the middle 320 units, so
 * the narrowest screen in the range still carries the fold, the numbers, the struck entry, the
 * countersignature and the seal. Nothing can overflow sideways: the band clips.
 *
 * It is made to be read TWICE, because that is how it will be seen. At landing, most of this band
 * lies under Safari's translucent bar, and the one fact that governs everything about that view is
 * this: the bar's blur is wider than the 20 units between two ruled lines. A blur of 22px flattens
 * any stripe finer than about 60 units to nothing at all — measured, not assumed — so NO rhythm and
 * no shape survives it. The only thing a frosted bar can carry is MASS: how much ink lies where.
 * That is why the ruling is weighted a step past what a book would need and why each rule is bedded
 * into the paper with a feathering either side of it. The ruling is the one thing here that runs edge
 * to edge at an even pitch, so it is the one thing whose mass comes through as a LEVEL FIELD across
 * the whole band rather than as a shape somewhere in the middle of it. Behind that glass the band now
 * stands about three levels of grey below the paper above and below it, flat across a hundred units,
 * where it stood one and a half before and sagged to one side. Once the bar retracts the detail
 * arrives: the hands, the numbers, the cancellation, the mark against the entry in hand, and the seal.
 *
 * Two things follow, and both are easy to undo by accident. Weight taken off the RULING comes straight
 * out of what the glass can show, and there is no making it up elsewhere — writing clusters, and
 * anything that clusters reads as a blob. Weight put back on the COUNTERSIGNATURE puts its diagonal
 * back into the blur, and that diagonal was the one mass that used to survive as something a person
 * could point at and ask about; it is the best thing on the leaf and it is kept light for that reason
 * alone. Do not reach for a heavier ruling than this to chase the number, either: a solid grey rule
 * on every line, which is a barcode and not a book, measures barely half again as much. And the star
 * appears only once, small, inside the double ring of a seal, off the centre line, pressed over the
 * writing — never between two fading hairlines, which is the section break standing below this band
 * inside About us.
 *
 * Decorative throughout: aria-hidden, nothing focusable, no text a reader is ever given. The only
 * motion is the hand signing itself once and the seal being pressed after it — one pass each, nothing
 * looping, nothing on scroll, and both off under prefers-reduced-motion.
 */

/* The house's three colours, written out as the other drawings write them (see
   components/sections/vision/VesselHighway.tsx): Ventrion Green, Graphite Grey, the page ivory —
   and Ventrion Red exactly once, on the mark against the entry in hand. */
const GREEN = "#123a2f";
const GREY = "#626a67";
const PAPER = "#f4f0e6";
const RED = "#b32638";

/** The leaf: its head rule, its outer margins, and how far its uprights run before they dissolve. */
const LEAF = { left: 196.5, right: 827.5, head: 12.5, headUnder: 16.5, colTop: 24, colFoot: 180 };
/** The six ruled lines the entries are written on, 20 units apart. */
const RULES = [40.5, 60.5, 80.5, 100.5, 120.5, 140.5];
/** How deep the ink feathers either side of a rule, and how dark it is where it touches it. */
const FEATHER = { h: 11, o: 0.19 };
/** The binding: a faint channel and two hairlines, parted where the countersignature crosses them. */
const FOLD = { a: 509.5, b: 515.5, top: 24, foot: 180, gapTop: 101, gapFoot: 120, stopLeft: 504, stopRight: 520 };
/** The column rules, leaf by leaf: folio, entry, reference || number, entry, note, witness. */
const COLUMNS = [
  { x: 232.5, o: 0.26 },
  { x: 476.5, o: 0.26 },
  { x: 547.5, o: 0.26 },
  { x: 700.5, o: 0.22 },
  { x: 760.5, o: 0.2 },
];
/** The star's own box, so the seal is placed by arithmetic rather than by eye. */
const [, , MARK_W, MARK_H] = MARK_VIEWBOX.split(" ").map(Number);
/** The seal, pressed over the hand: off the centre line, so it is never read as the section break's star. */
const SEAL = { x: 568, y: 96, r: 15, star: 14.2 };
/** The countersignature, written flat and then tilted, as a hand rises across a ruled page. */
const SIGN = { x: 392, y: 130, tilt: -9.5 };
/** The numbers in the inner margin: their right edge, and the face the rest of the page speaks. */
const NUMERAL = { right: 545, size: 10, track: "0.15em" };

/**
 * The entries, line by line, and the only numbers worth tuning: how much room each hand is ALLOWED on
 * the left leaf (it will stop short of it by whatever its own words needed), where it runs on the
 * right, the widths of its folio, reference, note and witness marks, and its number in the inner
 * margin — `no: 0` is the entry in hand, which has not been numbered yet and carries the red mark in
 * that place instead. Lines three and four begin further right because the seal stands over their
 * inner half, as nobody writes under a seal; the last entry breaks off unfinished, unnoted and
 * unwitnessed.
 */
const ROWS: { end: number; right: [number, number] | null; folio: number; ref: number; note: number; witness: number; no: number; struck?: boolean }[] = [
  { end: 474, right: [552, 696], folio: 13, ref: 19, note: 22, witness: 30, no: 41 },
  { end: 466, right: [552, 648], folio: 11, ref: 14, note: 18, witness: 24, no: 42, struck: true },
  { end: 472, right: [592, 694], folio: 14, ref: 21, note: 24, witness: 34, no: 43 },
  { end: 452, right: [592, 662], folio: 12, ref: 12, note: 20, witness: 20, no: 44 },
  { end: 470, right: [552, 686], folio: 13, ref: 17, note: 23, witness: 28, no: 45 },
  { end: 438, right: [552, 600], folio: 12, ref: 0, note: 0, witness: 0, no: 0 },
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
 * A line of the register's hand: cursive strokes on the baseline `y`, running from `x` and ALLOWED
 * `width` before the column rule stops them. It is writing, and it says nothing.
 *
 * What makes it writing rather than a trace on a drum is that almost nothing here is constant. The
 * line's slope, its x-height, its advance, the width of its word spaces and how far down the line it
 * runs are all drawn ONCE, from the line's own seed, so no two entries share a rhythm. Inside the
 * line the hand breaks into three to six words of uneven length with a real lift between them, each
 * word written a little larger or smaller than its neighbour and sitting a touch above or on the
 * line, with tall letters opening most words and tails dropping below now and then. And an entry
 * stops where its words stopped: short of the rule, by a different amount every time.
 *
 * `run` writes a single unbroken word of that many letters, which is what a signature is; `free`
 * loosens the hand, which is what a signature is too.
 */
function hand({ x, y, width, seed, size = 1, run = 0, free = false }: { x: number; y: number; width: number; seed: number; size?: number; run?: number; free?: boolean }) {
  const rnd = pen(seed);
  // the line's own hand, settled before the first letter is put down and not touched again
  const slant = (0.8 + rnd() * 0.85) * size;
  const bodyOf = (2.7 + rnd() * 1.7) * size;
  const advOf = (4.2 + rnd() * 2.2) * size;
  const space = (1.4 + rnd() * 1.15) * advOf; // a word space, wide enough that the eye reads a gap
  const span = width * (run ? 1 : 0.7 + rnd() * 0.28);

  // the words: three to six where there is room, and one in the narrow columns, where a reference
  // number or a pair of initials is the whole of what is written
  const most = Math.max(1, Math.floor((span + space) / (advOf * 2.6 + space)));
  const n = run ? 1 : most >= 3 ? 3 + Math.floor(rnd() * Math.min(4, most - 2)) : most;
  const budget = Math.max(n, Math.round((span - space * (n - 1)) / advOf));
  const words: number[] = [];
  if (run) {
    words.push(run);
  } else {
    const least = budget >= n * 2 ? 2 : 1;
    let rest = budget;
    for (let i = n; i > 1; i -= 1) {
      const take = Math.max(least, Math.min(rest - least * (i - 1), Math.round((rest / i) * (0.6 + rnd() * 0.95))));
      words.push(take);
      rest -= take;
    }
    words.push(Math.max(1, rest));
  }

  let d = "";
  let px = x;
  let end = x;
  let full = false;
  const stop = x + width; // the column rule, which the hand never crosses
  for (const w of words) {
    if (full) break;
    const wf = 0.86 + rnd() * 0.34; // the word's own size
    const by = y - rnd() * 0.9 * size; // and whether it sits on the line or a hair above it
    let down = false;
    for (let k = 0; k < w; k += 1) {
      const a = advOf * wf * (0.82 + rnd() * 0.36);
      const b = bodyOf * wf * (0.72 + rnd() * 0.52);
      if (px + a > stop) {
        full = true;
        break;
      }
      const roll = rnd();
      // a word tends to open on a tall letter; inside it the hand runs through arches, round letters
      // and the odd pointed one. Four shapes and not one is what stops a line becoming a single
      // motif repeated — which is the whole difference between a hand and a trace on a drum
      const rise = k === 0 && !run ? 0.5 : free ? 0.26 : 0.13;
      if (!down) {
        d += `M${f(px)} ${f(by)}`;
        down = true;
      }
      if (roll < rise) {
        // a tall letter: up on the slant, a narrow loop at its head, and down to the line again
        const asc = (3 + rnd() * (free ? 6.4 : 4.4)) * size * wf;
        const top = by - b - asc;
        d += `C${f(px + a * 0.06)} ${f(by - b * 0.8)} ${f(px + a * 0.08 + slant * 2.1)} ${f(top + b * 0.5)} ${f(px + a * 0.28 + slant * 2.3)} ${f(top)}`;
        d += `C${f(px + a * 0.46 + slant * 1.9)} ${f(top - b * 0.12)} ${f(px + a * 0.46 + slant)} ${f(by - b * 0.95)} ${f(px + a * 0.52 + slant * 0.6)} ${f(by - b * 0.5)}`;
        d += `C${f(px + a * 0.6)} ${f(by - b * 0.14)} ${f(px + a * 0.8)} ${f(by + 0.25 * size)} ${f(px + a)} ${f(by)}`;
      } else if (roll < rise + 0.24) {
        // a round letter: up and over, back down the inside of its own stroke, and out along the line
        d += `C${f(px + a * 0.08)} ${f(by - b * 0.82)} ${f(px + a * 0.14 + slant)} ${f(by - b * 1.06)} ${f(px + a * 0.42 + slant)} ${f(by - b)}`;
        d += `C${f(px + a * 0.64 + slant * 0.9)} ${f(by - b * 0.93)} ${f(px + a * 0.56)} ${f(by - b * 0.44)} ${f(px + a * 0.36)} ${f(by - b * 0.28)}`;
        d += `C${f(px + a * 0.5)} ${f(by - b * 0.1)} ${f(px + a * 0.78)} ${f(by - b * 0.05)} ${f(px + a)} ${f(by)}`;
      } else if (roll < rise + 0.35) {
        // a pointed letter: straight up, a corner, and straight down, as a hurried hand makes them
        d += `L${f(px + a * 0.44 + slant)} ${f(by - b)}L${f(px + a)} ${f(by)}`;
      } else {
        // the workhorse arch: up, over a rounded head, and down to the line, with a tail now and then
        const desc = rnd() < (free ? 0.3 : 0.22) ? (2.2 + rnd() * (free ? 3.4 : 2.3)) * size * wf : 0;
        d += `C${f(px + a * 0.12)} ${f(by - b * 0.78)} ${f(px + a * 0.3 + slant)} ${f(by - b * 1.04)} ${f(px + a * 0.5 + slant)} ${f(by - b)}`;
        if (desc) {
          d += `C${f(px + a * 0.68 + slant * 0.7)} ${f(by - b * 0.95)} ${f(px + a * 0.78)} ${f(by + desc)} ${f(px + a * 0.89)} ${f(by + desc)}`;
          d += `C${f(px + a * 0.98)} ${f(by + desc * 0.92)} ${f(px + a)} ${f(by + desc * 0.3)} ${f(px + a)} ${f(by)}`;
        } else {
          d += `C${f(px + a * 0.68 + slant * 0.7)} ${f(by - b * 0.97)} ${f(px + a * 0.74)} ${f(by - b * 0.28)} ${f(px + a)} ${f(by)}`;
        }
      }
      px += a;
      end = px;
    }
    px += space * (0.72 + rnd() * 0.62); // the pen lifts, and comes down again a word away
  }
  return { d, x: end };
}

/**
 * The countersignature: a long shallow approach along the line, a capital and its loop, a run of
 * hand, and a flourish beyond the seal. The approach matters — a pen arrives on the paper from
 * somewhere, and without it the stroke simply began in mid-air.
 */
const SIGNATURE = (() => {
  const body = hand({ x: 409, y: SIGN.y, width: 190, seed: 409, size: 1.7, run: 60, free: true });
  const bx = body.x;
  const by = SIGN.y;
  return (
    // the pen touches down ON the last ruled line, runs along it, and lifts into the capital. The
    // first point is placed so that the TILTED stroke starts on that rule: a signature that begins
    // in clear air begins nowhere, and the eye reads the blunt end of the stroke as a fault
    `M370 136.9C374.4 137.7 377.6 138.7 380.4 139.5C384.2 140.5 388.2 138.8 390 135` +
    // the capital: a rising stroke, a narrow loop at its head, and down into the line of the hand
    `C393 127 398.5 114 403 105.5C406.5 99 412.5 100.5 411 108C409.5 115.5 403 120 400.5 126.5C398.5 131.5 404 133 409 ${f(SIGN.y)}` +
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
/** And at the foot, so nothing of the leaf meets the section break below with an edge. */
const FOOT = "linear-gradient(180deg,#000 0,#000 78%,transparent 100%)";

export function ConsulRegister() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative h-full min-h-[12rem] w-full select-none overflow-hidden" style={{ WebkitMaskImage: EDGE, maskImage: EDGE }}>
      <style>{CSS}</style>
      <div className="absolute inset-0" style={{ WebkitMaskImage: FOOT, maskImage: FOOT }}>
        <svg viewBox="0 0 1024 192" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none">
          <defs>
            {/* every upright on the leaf fades in and out again, as the section break's own hairlines
                do: a rule that simply stops in mid-air at the foot of the band points at what is
                below it, and what is below it is the section break */}
            <linearGradient id="cnsl-upright" gradientUnits="userSpaceOnUse" x1="0" y1={LEAF.colTop} x2="0" y2={LEAF.colFoot}>
              <stop offset="0" stopColor={GREEN} stopOpacity="0" />
              <stop offset="0.11" stopColor={GREEN} stopOpacity="1" />
              <stop offset="0.78" stopColor={GREEN} stopOpacity="1" />
              <stop offset="1" stopColor={GREEN} stopOpacity="0" />
            </linearGradient>
            {/* the feathering either side of a ruled line: darkest where the pen ran, nothing at all
                a few units away, so it has no edge of its own anywhere */}
            <linearGradient id="cnsl-feather" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={GREY} stopOpacity="0" />
              <stop offset="0.25" stopColor={GREY} stopOpacity="0.34" />
              <stop offset="0.5" stopColor={GREY} stopOpacity="1" />
              <stop offset="0.75" stopColor={GREY} stopOpacity="0.34" />
              <stop offset="1" stopColor={GREY} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* the head of the leaf: a thick and a thin, as a ruled book has them */}
          <g stroke={GREEN}>
            <line x1={LEAF.left} y1={LEAF.head} x2={LEAF.right} y2={LEAF.head} strokeOpacity={0.5} strokeWidth={1.15} />
            <line x1={LEAF.left} y1={LEAF.headUnder} x2={LEAF.right} y2={LEAF.headUnder} strokeOpacity={0.24} strokeWidth={1} />
          </g>

          {/* the ruled lines, stopping at the binding on either side. Each is laid down twice: the
              feathering a ruling pen leaves in laid paper, and the rule itself on top of it. Both
              carry a step more weight than a book would really need, because behind the frosted bar
              the ruling is the whole drawing — it is the only thing here that runs edge to edge at an
              even pitch, so it is the only thing whose mass comes through the blur as a level field
              rather than as a shape. The feathering is weight the eye reads as paper and the glass reads as
              ink, which is why it is a gradient and not a second, wider line: drawn as a line it
              shows its own edges and the rule reads as double */}
          <g>
            {RULES.map((y) => (
              <g key={y}>
                <rect x={LEAF.left} y={y - FEATHER.h / 2} width={FOLD.stopLeft - LEAF.left} height={FEATHER.h} fill="url(#cnsl-feather)" fillOpacity={FEATHER.o} />
                <rect x={FOLD.stopRight} y={y - FEATHER.h / 2} width={LEAF.right - FOLD.stopRight} height={FEATHER.h} fill="url(#cnsl-feather)" fillOpacity={FEATHER.o} />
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

          {/* the column rules, and the leaf's own outer edges a shade fainter */}
          <g stroke="url(#cnsl-upright)" strokeWidth={1}>
            {COLUMNS.map((c) => (
              <line key={c.x} x1={c.x} y1={LEAF.colTop} x2={c.x} y2={LEAF.colFoot} strokeOpacity={c.o} />
            ))}
            <line x1={LEAF.left} y1={LEAF.colTop} x2={LEAF.left} y2={LEAF.colFoot} strokeOpacity={0.15} />
            <line x1={LEAF.right} y1={LEAF.colTop} x2={LEAF.right} y2={LEAF.colFoot} strokeOpacity={0.15} />
          </g>

          {/* the binding: its channel, and two hairlines parted where the hand crosses them */}
          <rect x={FOLD.a} y={FOLD.top} width={FOLD.b - FOLD.a} height={FOLD.foot - FOLD.top} fill={GREY} fillOpacity={0.05} />
          <g stroke="url(#cnsl-upright)" strokeOpacity={0.38} strokeWidth={1}>
            <line x1={FOLD.a} y1={FOLD.top} x2={FOLD.a} y2={FOLD.gapTop} />
            <line x1={FOLD.a} y1={FOLD.gapFoot} x2={FOLD.a} y2={FOLD.foot} />
            <line x1={FOLD.b} y1={FOLD.top} x2={FOLD.b} y2={FOLD.gapTop} />
            <line x1={FOLD.b} y1={FOLD.gapFoot} x2={FOLD.b} y2={FOLD.foot} />
          </g>

          {/* the entries themselves: the hand on both leaves, the reference and witness marks,
              the numbers in the inner margin, the cancellation, and the entry in hand */}
          {ROWS.map((row, n) => {
            const y = RULES[n];
            // the right-hand entry is drawn once and kept, because the cancellation has to know
            // exactly where the words it strikes begin and end
            const from = row.right ? row.right[0] : 0;
            const right = row.right ? hand({ x: from, y, width: row.right[1] - from, seed: 211 + n * 47 }) : null;
            return (
              <g key={y}>
                <g stroke={GREY} strokeOpacity={0.47} strokeWidth={0.9} strokeLinecap="round">
                  <path d={hand({ x: 240, y, width: row.end - 240, seed: 17 + n * 31 }).d} />
                  {right ? <path d={right.d} /> : null}
                  {row.folio ? <path d={hand({ x: 204, y, width: row.folio, seed: 409 + n * 23, size: 0.84 }).d} /> : null}
                  {row.ref ? <path d={hand({ x: 481, y, width: row.ref, seed: 613 + n * 29, size: 0.86 }).d} /> : null}
                  {row.note ? <path d={hand({ x: 706, y, width: row.note, seed: 1021 + n * 37, size: 0.88 }).d} /> : null}
                  {row.witness ? <path d={hand({ x: 766, y, width: row.witness, seed: 877 + n * 53, size: 0.9 }).d} /> : null}
                </g>

                {/* the entry's number in the inner margin, set as the page sets its own section
                    labels — Manrope at a small size, tracked, and quiet — so the register counts
                    its entries in the house's own voice rather than in scratches on the paper */}
                {row.no ? (
                  <text
                    x={NUMERAL.right}
                    y={y - 1}
                    textAnchor="end"
                    fill={GREY}
                    fillOpacity={0.45}
                    style={{ fontFamily: "var(--font-sans)", fontSize: NUMERAL.size, fontWeight: 500, letterSpacing: NUMERAL.track }}
                  >
                    {row.no}
                  </text>
                ) : null}

                {/* the entry in hand has no number yet, and carries a mark in its place: a caret
                    standing ON its own ruled line and pointing into it, so it is read against that
                    entry rather than as a dot floating in the margin. The one Ventrion Red here */}
                {row.no === 0 ? (
                  <path d={`M537.2 ${f(y)}L541.1 ${f(y - 6)}L545 ${f(y)}`} stroke={RED} strokeOpacity={0.76} strokeWidth={1} strokeLinecap="round" strokeLinejoin="round" />
                ) : null}

                {/* an entry struck through: the correction openly made, the entry left legible beneath
                    it, and the officer's initials set after it, as a register requires. The rule runs
                    from just before the first word to just past the last, because a clerk strikes what
                    is written and not the blank paper in front of it */}
                {row.struck && right ? (
                  <g stroke={GREY} strokeLinecap="round">
                    <path d={`M${f(from - 2.5)} ${f(y - 4.2)}L${f(right.x + 2.5)} ${f(y - 5.4)}`} strokeOpacity={0.55} strokeWidth={1} />
                    <path d={hand({ x: right.x + 9, y, width: 14, seed: 7331, size: 0.95 }).d} strokeOpacity={0.5} strokeWidth={0.9} />
                  </g>
                ) : null}
              </g>
            );
          })}

          {/* the hand of the house, written across the entries it answers for and over the binding.
              It is the one dark gesture on the leaf and stays so — but a third lighter than it was,
              because behind the frosted bar its single irregular mass was the one thing that survived
              as something a person could point at, and nothing here is allowed to be nameable */}
          <g transform={`rotate(${SIGN.tilt} ${SIGN.x} ${SIGN.y})`}>
            <path className="cnsl-hand" d={SIGNATURE} pathLength={1} stroke={GREEN} strokeOpacity={0.46} strokeWidth={1.25} strokeLinecap="round" />
          </g>

          {/* the seal, pressed over the hand once it has signed: the star in a double ring, on paper
              it covers, so the ruling beneath it all but disappears as wax would hide it. Held below
              the countersignature's weight, so the gesture stays the darkest thing on the leaf */}
          <g className="cnsl-seal">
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
