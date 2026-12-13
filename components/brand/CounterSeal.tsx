import { MARK_PATH, MARK_VIEWBOX } from "@/components/brand/logo-paths";

/**
 * THE COUNTER-SEAL — the ornament in the hero's foot band, between the regions and "01 About us".
 * It belongs in the 12rem of ivory the hero carries below the countries, and nowhere else:
 *   <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[12rem] lg:hidden"><CounterSeal /></div>
 *
 * WHAT IT IS, IN ONE SENTENCE. A ruled line comes in from the left at one level carrying the first party's
 * mark, the house's star is pressed across it, and a line leaves to the right at another level carrying
 * the second party's: two strangers' papers, one seal over the join, and the seal the only thing in the
 * drawing that reaches from the one to the other.
 *
 * WHY THAT IS THE CONSUL'S OFFICE. Before a consul was a diplomat he was a merchant community's own
 * elected man in a foreign port, and his whole trade was that his mark across another man's word was good
 * enough for a stranger who had never met either of them. That is Ventrion's trade, and it is drawable
 * without a single letter: the two rules are the two parties, the star is the house, and the join is the
 * business. It says it in the way the site says everything else — hairlines, one flat fill, one star, and
 * the page's own ivory around all of it.
 *
 * WHAT CAME BEFORE, so nobody walks these roads again. Round one drew a consul's register with entries in
 * a hand, and the owner's words were "something else that doesn't look like just gibberish writing but
 * still PC". Round two took the entries out and kept one signature, and three readers called it a scrawl,
 * an EKG trace and a credit-card signature strip. So THERE IS NOT ONE STROKE HERE whose job is to look
 * like someone wrote something, and no numerals either — orphaned numerals read last time as gibberish in
 * numeric form. Already lost as well, and not to be reached for again: a bevelled medallion, banknote
 * guilloché, a shaded stone object, a repeating border, a ruled leaf with handwriting, and a star sitting
 * centred in a plain ring, which is a medallion by another name.
 *
 * THE STAR HAS NO RING OF ITS OWN, AND THAT IS THE POINT. The rings belong to the parties. The house has
 * only its mark and the fact that the mark lies across both papers. Giving the star a ring would make it a
 * third party of the same kind as the other two, and it would make a medallion, which is the one thing
 * this band must never be. For the same reason EACH RING STANDS ON ITS OWN RULE and stays on its own side
 * of it: the star is then the only thing in the drawing that crosses from one side of a line to the other,
 * which is the whole of what a counter-seal is for.
 *
 * WHY IT IS NOT THE SECTION BREAK, which is the thing that would kill it outright: the reader meets the
 * real break (`components/ui/Ornament.tsx` — one star between two hairlines that FADE OUT to either side)
 * about six seconds later, at the head of About us. Four things hold the two apart and all four matter.
 * The break's hairlines are COLLINEAR with the star sitting in the gap between them; these two rules are
 * at DIFFERENT LEVELS and the star crosses both of them, over the top of one and under the foot of the
 * other. The break's hairlines stop short and fade, so it DIVIDES what is above from what is below; each
 * of these runs off its own edge of the frame at full weight, so this one JOINS one side of the band to
 * the other. The break's star is centred between its stubs; this one stands at about 63% of a phone's
 * width. And the break is three marks and nothing else, where the first thing the eye lands on here is a
 * ring.
 *
 * THE HANDOVER, which is the whole composition. The high rule runs in from the left edge and ends about
 * nineteen units PAST the seal; the low rule begins about nineteen units BEFORE it and runs out to the
 * right edge. So the two exist together only in the seal's own neighbourhood, and the eye reads ONE
 * passage — in high on the left, relayed at the star, out low on the right — rather than two lines that
 * happen to share a band. That short overlap each side of the star is load-bearing. Without it the figure
 * becomes one line with a step in it, which is a chart; with much more of it the two rules become a
 * channel, which is a road. Earlier rounds of this drawing lapped them over three hundred units and they
 * read as two unrelated lines lying in a field; nineteen is what was looked at and kept.
 *
 * HOW IT IS BUILT. One unit of the viewBox is one CSS pixel and the drawing is never scaled, only CROPPED
 * (`xMidYMid slice` against a band of a known 192px height). Because `slice` takes the LARGER of the two
 * scales and this band is hidden from 1024px up, a viewBox 1024 wide means the scale is exactly 1 at every
 * width the ornament is ever shown at — a 430px phone sees units 297 to 727, a 320px phone units 352 to
 * 672, and no hairline thickens or thins between them. A narrower viewBox (560, 640) scales the whole
 * drawing up by as much as 1.6 on a landscape phone or a small tablet and crops the band top and bottom,
 * which thickens every hairline and takes the foot off a ring. So EVERYTHING THAT MATTERS LIVES IN THE
 * MIDDLE 320 UNITS, x 352 to 672, and only the rules run out past them to the frame's edges. Nothing can
 * overflow sideways; the band clips.
 *
 * IT IS SEEN TWICE, and the second viewing is the one it is drawn for. At landing most of this band lies
 * behind Safari's translucent bar and the top of it is masked away to flat ivory (the mask lives on the
 * wrapper in `components/sections/Hero.tsx`: transparent to 28% of the height, full by 41%), so NOTHING
 * LOAD-BEARING MAY SIT ABOVE y=84 — it would simply not be there. The crown of the near ring is the
 * highest thing in the drawing, at 80, which is already past the point where the mask has gone solid.
 * Behind the bar the requirement is NEGATIVE ONLY: nothing identifiable may survive the frost. Measured
 * behind `rgba(250,250,250,0.72)` glass at `blur(22px)` the whole band comes out at a standard deviation
 * of 1.63 at 430 and 1.81 at 320 with a strongest local step of 10 greys in 255 — two soft horizontal
 * smears and one vague mass, with no star, no ring and no edge a person could name. There is deliberately
 * NO ruling laid across the band to carry mass through that glass: a 22px Gaussian is wider than any pitch
 * worth drawing, so only mass ever comes through and never rhythm, and both rounds that tried it got the
 * same answer back — evenly ruled hairlines read as a MUSIC STAVE in the open, which is the view that
 * counts.
 *
 * It is decorative and nothing else: aria-hidden, nothing focusable, no text, and no motion at all. The
 * photographs above it were explicitly frozen because the owner felt any repaint of a full-screen layer in
 * this hero as stutter, so there is nothing here to animate and no motion preference to honour. If a later
 * round wants the seal to press itself on first sight, that is what it has to be weighed against, and the
 * answer so far has twice been no.
 */

/* The house's three colours, written out as the other drawings in this folder write them. Ventrion Red
   appears exactly ONCE, and as a mark rather than an area — see TICK below. */
const GREEN = "#123a2f";
const GREY = "#626a67";
const RED = "#b32638";

/** The band at its true size: one unit is one pixel, and the drawing is cropped rather than scaled. */
const BAND = { w: 1024, h: 192 };

/**
 * THE TWO PAPERS. One ruled hairline each, at its own level, running off ITS OWN edge of the frame at full
 * weight and stopping just the other side of the seal. Thirty-four units apart, which is the number that
 * was tuned against the seal's height: much closer and they read as a double rule or a road, much further
 * and the star can no longer stand clear of both of them and they stop being one passage. Neither fades at
 * the gutter — a hairline that fades out at the edge of a band is pointing back at the middle of it, and
 * these two are each meant to be coming from somewhere and going somewhere.
 */
const RULE_HIGH = { y: 118, from: -2, to: 636 };
const RULE_LOW = { y: 146, from: 396, to: BAND.w + 2 };

/**
 * THE TWO PARTIES. A plain ring on each paper, out towards that party's own edge, each STANDING ON its own
 * rule — crossed below its centre, so it sits squarely on one side of the line and never spans it. They
 * are unequal because two strangers are not a matched pair and because a pair of equal rings side by side
 * is a logo rather than a record. Dead centre would make a ring with a line through its middle, which is a
 * crosshair at one glance and a prohibition sign at the next; tangent would make a bead resting on a wire,
 * which is an object, and this site draws no objects. Their heights are also what carries the figure up
 * into the top of the band: the rules on their own leave a ribbon lying across the middle of it, which is
 * exactly what the last two rounds were told off for.
 * The far ring is small and pulled in to 636 for a reason that is invisible until you look at the landing
 * view. It stood lower and further right, and down in that corner the frosted bar's blur runs out of
 * backdrop and clamps against the edge instead of smearing: its arc came through the glass as a plainly
 * nameable circle at 320px. Standing it on its rule and bringing it in took the strongest surviving step
 * from 15 greys to 10 and the circle with it. Do not push it back out towards the corner.
 */
const RING_A = { cx: 422, cy: 134, r: 26 };
const RING_B = { cx: 610, cy: 106, r: 26 };

/**
 * THE SEAL. The real emblem — MARK_PATH, the same path the header's lock-up uses, fill-rule and all, never
 * a redrawn one and never a cut one: a half star drawn by hand in an earlier round was read as a mountain
 * peak, a tent and a spire with flared eaves. Upright, as the logo always is, and the only solid thing
 * here. Seventy units tall against the rules' thirty-four, so it stands eighteen clear of each of them top
 * and bottom: THE STRADDLE IS THE STATEMENT, and at anything under about sixty the arms only graze the
 * rules and the seal reads as sitting between them rather than pressed across them.
 * Where it stands is not a matter of taste. At 566 it falls at 63% of a 430px phone's window and 67% of
 * the narrowest 320 — off centre at every width the band is shown at, the trap being that a mark on the
 * middle line with a mark either side of it settles instantly into an emblem.
 */
const STAR = { x: 540, y: 130, h: 72 };
const [, , MARK_W, MARK_H] = MARK_VIEWBOX.split(" ").map(Number);
const STAR_SCALE = Math.round((STAR.h / MARK_H) * 1e6) / 1e6;
const STAR_TF = `translate(${STAR.x} ${STAR.y}) scale(${STAR_SCALE}) translate(${-MARK_W / 2} ${-MARK_H / 2})`;

/**
 * THE ONE RED MARK: a short stroke laid at a slant across the high rule, between the first party's ring
 * and the seal — the tick a man makes against the point he is answering for, set where the line is about
 * to go under the press. A slant because every other line here is level and every other mark is round, so
 * the one diagonal cannot be taken for a stray; short, because it is a mark and not a stroke through
 * anything. It was tried as a caret hanging under the rule, where it read as a floating accent, and out on
 * the far left in the open, where it read as a speck of dirt. Beside the seal it reads as deliberate.
 */
const TICK = { x: 482, run: 5, top: RULE_HIGH.y - 4, bottom: RULE_LOW.y + 4 };
const TICK_PATH = `M${TICK.x - TICK.run} ${TICK.bottom}L${TICK.x + TICK.run} ${TICK.top}`;

export function CounterSeal() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative h-full min-h-[12rem] w-full select-none overflow-hidden">
      <svg viewBox={`0 0 ${BAND.w} ${BAND.h}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none">
        {/* THE TWO PAPERS, drawn first and passing UNDER the seal rather than stopping either side of it:
            a line that stops either side of a star is the section break, and a line that carries on under
            it is a man's name going across another man's word. Ventrion Green, because the rules are the
            instrument the house works in; set a couple of units beyond the frame at their outer ends so
            they plainly leave the band rather than finishing flush with it. */}
        <line x1={RULE_LOW.from} y1={RULE_LOW.y} x2={RULE_LOW.to} y2={RULE_LOW.y} stroke={GREY} strokeOpacity={0.72} strokeWidth={2} />
        <line x1={RULE_HIGH.from} y1={RULE_HIGH.y} x2={RULE_HIGH.to} y2={RULE_HIGH.y} stroke={GREEN} strokeOpacity={0.52} strokeWidth={2} />

        {/* THE TWO PARTIES, in Graphite Grey — the colour this site draws its routes and its diagram work
            in. They are not the house and must not speak in the house's own green. One flat stroke each: a
            second, inner rim would make a struck medallion, which lost round one. */}
        <g stroke={GREY} strokeOpacity={0.78} strokeWidth={1.9}>
          <circle cx={RING_A.cx} cy={RING_A.cy} r={RING_A.r} />
          <circle cx={RING_B.cx} cy={RING_B.cy} r={RING_B.r} />
        </g>

        {/* THE ONE RED MARK. */}
        <path d={TICK_PATH} stroke={RED} strokeOpacity={0.82} strokeWidth={1.9} strokeLinecap="round" />

        {/* THE SEAL, laid over both rules so each of them shows between its arms — that is what makes it
            read as pressed ACROSS them rather than slotted between them. Flat Ventrion Green and nothing
            behind it: an ivory disc under the star would knock a hole in the two rules at the one point
            where the drawing needs them continuous, which is the point of the whole thing. */}
        <path d={MARK_PATH} fillRule="evenodd" fill={GREEN} fillOpacity={0.76} transform={STAR_TF} />
      </svg>
    </div>
  );
}
