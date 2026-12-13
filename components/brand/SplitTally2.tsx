import { MARK_PATH } from "@/components/brand/logo-paths";

/**
 * THE SPLIT TALLY — the ornament in the hero's foot band, between the regions and "01 About us".
 * It belongs in the 12rem of ivory the hero carries below the countries, and nowhere else:
 *   <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[12rem] lg:hidden"><SplitTally2 /></div>
 *
 * WHAT IT IS. Before literacy was general, a debt between two parties was notched across a hazel stick and
 * the stick was then SPLIT LENGTHWAYS, each party carrying one half away. Neither half can be altered
 * without the mismatch showing, and the two only speak when they are laid back together. It is the oldest
 * instrument of vouching between strangers anybody ever made, and it needs no writing at all — which is
 * exactly why it is here. The owner looked at a drawing of a consul's register and said, of its entries,
 * "something else that doesn't look like just gibberish writing but still PC". The tally is the answer: the
 * one record in the history of trade in which neither party can read, neither can cheat, and neither has to
 * trust the other's good faith, only the wood. That is Ventrion's own position — a third party standing
 * between two principals who have never met — and it is why there is not one letter in it. If a later round
 * wants words here they must be real type, really set, saying something true. Do not put drawn letterforms
 * back: that road has been walked twice and ended in the same word both times.
 *
 * THE FOUR THINGS THE READER IS MEANT TO SEE, in this order.
 *  1. ONE OBJECT PARTED. A member running off both ends of the frame at full weight, split lengthways, the
 *     two halves held apart by a hairline of ivory. The channel is THREE UNITS, which with a face line
 *     drawn on each side of it leaves about a pixel and a half of ivory showing on a phone, because the
 *     whole argument depends on the eye CLOSING it: at six or eight the halves read as two separate rules
 *     with ornament between them and the severed mark never comes together. The two faces follow one
 *     profile at two depths, so the channel is of constant width wherever it is measured,
 *     and it WANDERS, because the two were one surface. That constancy is the thing a forger cannot
 *     reproduce and it is the only line here that cannot be relaxed.
 *  2. THE HOUSE'S MARK, SEVERED. The real emblem — MARK_PATH, the same path the header's lock-up draws,
 *     fill rule and all — cut through its exact middle and the halves drawn apart by the channel's own
 *     width. It is PARTED, never clipped: no geometry is thrown away, so the long thin horizontal arms
 *     still run out to their points along the channel instead of being shortened into a tent. Each half is
 *     exactly as tall as the other, which is what makes the eye read a split rather than a summit with its
 *     reflection in water.
 *  3. THE NOTCHES, cut into the member's OUTER edges, which is where a knife reaches them. In the tally's
 *     own grammar the notch's WIDTH was its denomination — a broad cut for the large sum, a plain cut, a
 *     slit for the small — and they were cut in phrases with clear runs of bare wood between. A cut made
 *     BEFORE the stick was opened went right through and so shows on BOTH halves at the same station: that
 *     correspondence, found down the length rather than handed over as a grid, is the security of the
 *     instrument. A few show on one edge only, which is a mark made after the parting, and those are the
 *     ones the eye catches. Nothing is encoded and nothing can be read off any of it.
 *  4. THE CROSSING. One Ventrion Red stroke laid at a slant across both faces and the channel, and the only
 *     thing in the drawing that belongs to both halves — every notch stops in its own wood. A slant because
 *     everything else here runs with the member or across it, so the one diagonal cannot be taken for a
 *     stray tick; red because this is the house's second colour and this is the house's own job, a third
 *     party putting his name across two principals' halves so that each can rely on the other. Its centre
 *     stands a hundred and thirty units from the mark's, so the two are read one after the other and never
 *     against each other — the last tally put the red directly beneath the star, where it was both invisible
 *     and in the way.
 *
 * WHAT THE SECOND ROUND GOT WRONG, SO IT IS NOT DONE AGAIN, AND WHAT THIS ROUND TRIED AND THREW OUT.
 * The second tally was a thin ribbon lying in the middle of the band with a hand's width of empty ivory
 * above and below; its mark was cut at 0.56 of its height so the top rose to a peak and the bottom only
 * dented, and three readers all saw a MOUNTAIN WITH ITS REFLECTION; its channel was wide enough that the
 * eye never closed it; its notches were evenly spaced and of one depth, which reads as a ruler, a chart
 * axis or a barcode; it carried seventeen faint lengthwise hairlines of "grain", which is tonal modelling
 * of an object and which two readers independently called a MUSIC STAVE; and its one red mark sat under the
 * star where nobody saw it. Then, building this one, the notches were first cut into the two SPLIT faces,
 * as deep V excursions of the face line itself — and rendered at size that is an EKG TRACE, which is the
 * very word an earlier candidate was killed with. Shallower and wider did not save it: ivory wedges biting
 * into the seam from both sides read as a PERFORATED STRIP, a sheet of stamps, a zip. The cure was to put
 * the notches where a knife actually reaches them, on the outer edges, which leaves the split itself a
 * clean parted hairline and gives the member a notched silhouette — the one profile nobody mistakes for a
 * signal, a scale or a seam. If a later round is tempted to move the notches back onto the split, these two
 * renders are the reason not to.
 *
 * HOW IT IS BUILT. One unit of the viewBox is one CSS pixel and the drawing is never scaled, only CROPPED
 * (`xMidYMid slice` against a band of a known 192px height): a 430px phone sees units 65 to 495 and a 320px
 * phone units 120 to 440, both at true size, so no hairline thickens or thins between them. The mark, the
 * crossing and fifteen notches all stand inside the middle 320 units; what is out at the ends is for the
 * wider phone and for the crop, and nothing depends on it. There is NO side mask: the member leaves the
 * frame at full weight at both ends, because the thing has to behave like a BAND and not like a motif on a
 * certificate — the previous two both failed on exactly that.
 *
 * THE TOP QUARTER IS EMPTY ON PURPOSE. At landing most of this band lies under Safari's translucent bar,
 * the hero masks its top 28% away, and the owner asked to see nothing up there but the countries on the
 * ivory. The member's top edge wanders between y=66 and y=74 and every notch bites DOWNWARD from it, so no
 * ink of any kind stands above 66 — comfortably below the 54 where the mask is still fully transparent.
 * Measured at 430 and at 320: the fifty rows the compact bar leaves open at landing are flat page ivory,
 * every pixel identical, standard deviation 0.000, which is what the owner asked for and the one number
 * here that must stay at zero. The piece RISES out of the page as the reader scrolls, which is this page's
 * own idiom — the photographs fading into the ivory in Our industries and the commitments. Below that line
 * it uses the band it was given: about 112 of the 192 units, back to back, which is as deep as anything can
 * be here and still clear the section break below.
 *
 * WHAT THE FROSTED BAR CAN SEE. Only MASS, never rhythm: a 22px blur is wider than anything drawn here, so
 * no star, no notch and no edge survives it. Measured behind backdrop-filter blur(22px) on a 72% white
 * panel, the whole band below the bar swings fourteen levels of grey from end to end with a standard
 * deviation near three and no edge anywhere in it — a soft oval of weight where the mark is, a fainter one
 * at the crossing, and nothing a person could point at and name. There is deliberately NO evenly-ruled
 * hairline laid across the band to feed the glass; that ruling is what made the last one read as a music
 * stave in the OPEN, and the open view is the one that matters. If a later reader measures the blur and
 * finds it faint, that is correct and must not be "fixed".
 *
 * WHY IT IS NOT THE SECTION BREAK. Ornament.tsx is a small whole star centred between two hairlines fading
 * away to either side. This star is large, cut in two, off the centre line, sunk in a parted member whose
 * lines run off both edges at full weight, and nothing fades. Nor is it the lock-up in the bar above: no
 * wordmark, nothing bevelled, nothing modelled, no grain and no shading anywhere — flat line and flat fill
 * only, in the house's three colours with the red used exactly once.
 *
 * Decorative throughout: aria-hidden, nothing focusable, no text, and NO MOTION. Motion was twice felt as
 * stutter in this hero and the photographs above were frozen for that reason; a drawing seen for a second
 * and a half, at a foot away, while the reader scrolls past, has nothing to gain from it.
 */

/* The house's three colours, written out as the other drawings write them (see
   components/sections/vision/VesselHighway.tsx). Ventrion Red appears exactly once, on the crossing. */
const GREEN = "#123a2f";
const GREY = "#626a67";
const RED = "#b32638";

/** The frame. Wider than 430:192 so the narrow phone crops the ends rather than shrinking the drawing. */
const VB_W = 560;
const VB_H = 192;
/** The member runs well past both ends of the frame, so no part of it stops in view. */
const X0 = -40;
const X1 = 600;

/**
 * The split. MID is the centre line of the channel; GAP is the channel, and three units is a decision, not
 * a default — at six the halves read as two rules and the severed mark never closes in the eye, at two the
 * parting disappears and the thing reads as one bar with a crack in it. DEPTH is how far each half runs
 * from its own split face out to its back: 52 either side puts the member's edges at about 69 and 177 of
 * 192, which fills the band below the masked top and still leaves the section break below it clear.
 */
const MID = 123;
const GAP = 3;
const DEPTH = 52;
const FACE_UP = MID - GAP / 2;
const FACE_DN = MID + GAP / 2;

/** Where the house's mark is cut, well off the page's centre line so it is never read as the section break. */
const STAR_X = 230;
/** Its full height across both halves. 84 of 192 makes it the anchor of the drawing, which is its job; it
    was 92 and came down because the lower point then reached into the last few pixels of the band, where a
    blurred bar has the least backdrop to work with and the one shape in the piece a reader could NAME was
    beginning to show through. Do not take it back up. */
const STAR_H = 84;
/** And where the one red stroke crosses, far enough from the mark that the two are read one after the other. */
const CROSS_X = 360;

/**
 * THE PROFILE THE SPLIT FOLLOWED. Both faces take it, so the channel is of constant width along its whole
 * length; the outer edges take it too, with one slow term of their own, because the stick bends as a whole.
 * It is written about the mark's own x, in cosines, for one small-looking but load-bearing reason: a cosine
 * is STATIONARY at its origin, so the profile is flat where the mark is cut and the mark's long straight
 * severed edge lies true along a face that is wandering everywhere else. Across the mark's full width the
 * face departs from it by less than half a line's width. The third term is a sine of long period, there
 * only to stop the profile being mirror-symmetric about the mark, which it would otherwise be; its slope at
 * the mark costs a tenth of a unit across the whole star. No random number generator anywhere in this file:
 * the server render and the hydrated render are the same bytes because every number here is either written
 * down below or computed from these three terms.
 */
function wander(x: number) {
  const d = x - STAR_X;
  return 1.9 * Math.cos(d / 88) + 0.6 * Math.cos(d / 46) + 0.5 * Math.sin(d / 151);
}
/** The outer edges, which drift a little on their own so the member is not of machined depth. */
function edgeDrift(x: number) {
  return 1.4 * Math.sin((x - STAR_X + 33) / 61);
}

type Half = "up" | "dn";
const dirOf = (h: Half) => (h === "up" ? -1 : 1);
const faceBase = (h: Half) => (h === "up" ? FACE_UP : FACE_DN);
/** The split face of one half at x, wander and all. Everything that must meet the split is computed here. */
const faceY = (x: number, h: Half) => faceBase(h) + wander(x);
/** And its outer edge, DEPTH away. */
const edgeY = (x: number, h: Half) => faceBase(h) + dirOf(h) * (DEPTH + edgeDrift(x)) + wander(x);

/**
 * THE NOTCHES, cut into the member's OUTER edges, which is where a blade reaches them. `w` is the mouth —
 * the denomination, in the tally's own grammar, four of them: 13 units for the broad cut, 8 for the
 * middling, 5 for the plain cut, 2.5 for the slit. `up` and `dn` are how far the cut runs in from each
 * edge, and the two differ on purpose, because one stroke across a round stick does not reach equally into
 * the two halves it is later split into; 0 means the cut is not on that edge at all, which is true of seven
 * of them and is what gives the eye something to FIND rather than a matched grid it is handed. `stop` is
 * which side the blade came up against; the slits have none, and are symmetrical little nicks.
 *
 * THE DEPTHS MATTER AS MUCH AS THE SPACING, and they are the hardest thing here to get right. Most run 4
 * to 19 of the 52 units a half carries — under two fifths of it — so the edges read as a long straight
 * stick with cuts in it, which is what a tally is. They were first drawn at 30 and more and the member came
 * out crenellated like a castle wall, or a key's teeth, or a city skyline, every time. But five of them do
 * run to 25 or 29, spread far apart, because a length of wood whose cuts are all of one size is a SCALE and
 * nothing else. Even the deepest stops well short of the split: the channel is the one thing in the drawing
 * that stays whole from end to end, and the one red stroke is the only thing that ever crosses it.
 *
 * Placed by hand in clusters with long bare runs between, no two gaps the same, because evenly spaced marks
 * of one depth read as a ruler, a chart axis, a barcode or an editing timeline — which is exactly what the
 * last one did. Keep the span 178 to 282 clear — that is the mark's — and a dozen units either side of 360
 * — that is the crossing's.
 */
type Notch = { x: number; w: number; up: number; dn: number; stop?: -1 | 1 };
const NOTCHES: Notch[] = [
  { x: -36, w: 13, up: 17, dn: 25, stop: 1 },
  { x: -22, w: 5, up: 7, dn: 9, stop: -1 },
  { x: -15, w: 2.5, up: 4, dn: 0 },
  { x: -9, w: 5, up: 8, dn: 6, stop: 1 },
  { x: 20, w: 8, up: 11, dn: 14, stop: -1 },
  { x: 30, w: 2.5, up: 5, dn: 4 },
  { x: 60, w: 13, up: 28, dn: 14, stop: -1 },
  { x: 74, w: 5, up: 7, dn: 9, stop: 1 },
  { x: 81, w: 2.5, up: 4, dn: 0 },
  { x: 112, w: 8, up: 12, dn: 9, stop: 1 },
  { x: 121, w: 2.5, up: 5, dn: 6 },
  { x: 140, w: 13, up: 26, dn: 19, stop: 1 },
  { x: 154, w: 5, up: 8, dn: 6, stop: -1 },
  { x: 161, w: 2.5, up: 4, dn: 5 },
  { x: 167, w: 5, up: 7, dn: 0, stop: 1 },
  /* — the mark is cut across the split here — */
  { x: 290, w: 13, up: 17, dn: 13, stop: -1 },
  { x: 303, w: 2.5, up: 0, dn: 5 },
  { x: 309, w: 5, up: 8, dn: 6, stop: 1 },
  { x: 332, w: 13, up: 12, dn: 26, stop: 1 },
  { x: 346, w: 2.5, up: 4, dn: 0 },
  /* — the crossing is laid across the split here — */
  { x: 378, w: 5, up: 7, dn: 9, stop: -1 },
  { x: 385, w: 2.5, up: 4, dn: 5 },
  { x: 391, w: 5, up: 8, dn: 6, stop: 1 },
  { x: 416, w: 13, up: 18, dn: 14, stop: -1 },
  { x: 430, w: 8, up: 11, dn: 13, stop: 1 },
  { x: 456, w: 2.5, up: 5, dn: 0 },
  { x: 462, w: 5, up: 7, dn: 9, stop: -1 },
  { x: 488, w: 13, up: 29, dn: 19, stop: 1 },
  { x: 502, w: 5, up: 8, dn: 6, stop: -1 },
  { x: 509, w: 2.5, up: 4, dn: 5 },
  { x: 536, w: 8, up: 12, dn: 9, stop: -1 },
  { x: 546, w: 2.5, up: 5, dn: 6 },
  { x: 570, w: 13, up: 17, dn: 13, stop: 1 },
  { x: 584, w: 5, up: 7, dn: 0, stop: -1 },
];

const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * One half's OUTER edge, left to right: the drifting line of the back of the member, dropping into each
 * notch it meets and coming back out. Edge and notches are ONE polyline, so the silhouette and the line
 * that draws it can never disagree, and so no notch is ever a stroke standing by itself in the wood.
 */
const STATION = 9;
function edgeSeq(h: Half): [number, number][] {
  const dir = dirOf(h);
  const out: [number, number][] = [];
  let x = X0;
  for (const n of NOTCHES) {
    const d = h === "up" ? n.up : n.dn;
    if (d <= 0) continue;
    const l = n.x - n.w / 2;
    const r = n.x + n.w / 2;
    while (x < l - 1) {
      out.push([x, edgeY(x, h)]);
      x += STATION;
    }
    /* a knife notch is not a symmetrical valley: the blade enters on a long slope and comes up short
       against a vertical stop. Which side the stop falls on alternates down the length, because a run of
       them all facing one way is a saw blade or a ratchet, and a run of symmetrical V's is terrain */
    if (n.stop === 1) out.push([l, edgeY(l, h)], [r, edgeY(r, h) - dir * d], [r, edgeY(r, h)]);
    else if (n.stop === -1) out.push([l, edgeY(l, h)], [l, edgeY(l, h) - dir * d], [r, edgeY(r, h)]);
    else out.push([l, edgeY(l, h)], [n.x, edgeY(n.x, h) - dir * d], [r, edgeY(r, h)]);
    x = Math.ceil((r + 2) / STATION) * STATION;
  }
  while (x < X1) {
    out.push([x, edgeY(x, h)]);
    x += STATION;
  }
  out.push([X1, edgeY(X1, h)]);
  return out;
}

/** The split face: the same wander, unbroken from one end to the other, because nothing is cut into it. */
function faceSeq(h: Half): [number, number][] {
  const out: [number, number][] = [];
  for (let x = X0; x < X1; x += STATION) out.push([x, faceY(x, h)]);
  out.push([X1, faceY(X1, h)]);
  return out;
}

const toPath = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${r2(x)} ${r2(y)}`).join("");

/** The body of one half: its notched outer edge, closed back along its split face. A flat fill, no gradient. */
function bodyPath(h: Half) {
  const face = faceSeq(h);
  let d = toPath(edgeSeq(h));
  for (let i = face.length - 1; i >= 0; i -= 1) d += `L${r2(face[i][0])} ${r2(face[i][1])}`;
  return `${d}Z`;
}

const EDGE_UP_D = toPath(edgeSeq("up"));
const EDGE_DN_D = toPath(edgeSeq("dn"));
const FACE_UP_D = toPath(faceSeq("up"));
const FACE_DN_D = toPath(faceSeq("dn"));
const BODY_UP_D = bodyPath("up");
const BODY_DN_D = bodyPath("dn");

/**
 * THE MARK, SEVERED. The emblem's own path and its own fill rule, so this is the star from the header and
 * not a drawn approximation of it — an earlier attempt drew its own half-star and a reader called it a
 * mountain peak, a tent and a spire with flared eaves, which is what happens when the real geometry is not
 * used. The path's box is 759 by 767 and its ink sits a fraction inside that, so the centre is taken from
 * the measured contour rather than from the box.
 *
 * Each half is placed with the mark's own middle ON its split face and then CLIPPED AT THAT FACE — so the
 * upper keeps everything above the mark's centre and the lower everything below, and the two are drawn
 * apart by the channel. Nothing is thrown away: the horizontal arms, which lie exactly on the mark's centre
 * line and are razor thin at their points, run out to their tips along the channel. Cutting the star at the
 * two faces instead would shorten those arms by three quarters of their length and leave two bare spires —
 * that was tried, it is what "the mountain" was, and it must not come back.
 */
const STAR_CX = 379.03;
const STAR_CY = 382.84;
const STAR_SCALE = STAR_H / 765.08;
const STAR_FY_UP = FACE_UP + wander(STAR_X);
const STAR_FY_DN = FACE_DN + wander(STAR_X);
const starTF = (y: number) => `translate(${STAR_X} ${r2(y)}) scale(${r2(STAR_SCALE * 10000) / 10000}) translate(${-STAR_CX} ${-STAR_CY})`;

export function SplitTally2() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative h-full min-h-[12rem] w-full select-none overflow-hidden">
      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none">
        <defs>
          {/* the two halves of the mark are held apart by the channel: each is cut at its own face, and
              because the mark's middle sits ON that face neither half loses anything */}
          <clipPath id="tly2-above">
            <rect x={X0} y={-20} width={X1 - X0} height={r2(STAR_FY_UP + 20)} />
          </clipPath>
          <clipPath id="tly2-below">
            <rect x={X0} y={r2(STAR_FY_DN)} width={X1 - X0} height={r2(VB_H + 20 - STAR_FY_DN)} />
          </clipPath>
        </defs>

        {/* THE TWO BODIES. Flat Ventrion Green at a tenth, nothing graded: this site models nothing, and the
            moment the fill takes a gradient away from the face it starts to read as a rounded object
            sitting in light, which is the idiom that lost the first round. The fill is here so the thing is
            one PARTED MEMBER rather than two rules with ornament between them, and so a notch is seen as a
            bite taken out of wood rather than as a tick standing in empty ivory */}
        <g fill={GREEN} fillOpacity={0.09}>
          <path d={BODY_UP_D} />
          <path d={BODY_DN_D} />
        </g>

        {/* THE HOUSE'S MARK, cut across the split before the stick was opened, so each party carries a part
            of it and neither carries it whole; brought together, it is the Ventrion star. Solid, as the mark
            is in the header, and the strongest thing on the band — the drawing has no anchor without it */}
        <g fill={GREEN} fillOpacity={0.8} fillRule="evenodd">
          <g clipPath="url(#tly2-above)">
            <path d={MARK_PATH} transform={starTF(STAR_FY_UP)} />
          </g>
          <g clipPath="url(#tly2-below)">
            <path d={MARK_PATH} transform={starTF(STAR_FY_DN)} />
          </g>
        </g>

        {/* THE OUTER EDGES, carrying the notches. Both are drawn at one weight and one colour: a heavier
            line on top and a lighter one beneath would read as an object and its shadow, which is the trap
            this whole piece is built to avoid */}
        <g stroke={GREY} strokeOpacity={0.58} strokeWidth={1.3} strokeLinejoin="round" strokeLinecap="round">
          <path d={EDGE_UP_D} />
          <path d={EDGE_DN_D} />
        </g>

        {/* THE TWO SPLIT FACES, drawn last and in the house green so the parting is the crispest thing on
            the band after the mark. They run unbroken from end to end at a constant three units apart */}
        <g stroke={GREEN} strokeOpacity={0.68} strokeWidth={1.45} strokeLinecap="round">
          <path d={FACE_UP_D} />
          <path d={FACE_DN_D} />
        </g>

        {/* THE CROSSING — the one Ventrion Red on the band, and the only thing anywhere in the drawing that
            belongs to both halves; every notch stops in its own wood */}
        <line
          x1={CROSS_X - 9}
          y1={r2(faceY(CROSS_X, "up") - 14)}
          x2={CROSS_X + 9}
          y2={r2(faceY(CROSS_X, "dn") + 14)}
          stroke={RED}
          strokeOpacity={0.92}
          strokeWidth={2}
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
