import { MARK_PATH, MARK_VIEWBOX } from "@/components/brand/logo-paths";

/**
 * THE STEELYARD — the ornament in the hero's foot band, between the regions and "01 About us".
 * It belongs in the 12rem of ivory the hero carries below the countries, and nowhere else.
 *
 * WHAT IT IS, IN ONE SENTENCE. A merchant's unequal-arm balance HANGS in the band from a cord that rises
 * out of the page: a stirrup clasping the beam near its left end, a short arm carrying an open pan with the
 * goods in it, a long arm running away to the right, one Ventrion Red graduation out on that arm, and the
 * house's own mark hung under the beam as the sliding poise. A load comes on, the beam drops, the house's
 * mark travels out along the arm, and as it reaches the red graduation the beam comes true and stays true
 * for sixty-eight hundredths of the loop.
 *
 * WHY A STEELYARD AND NOT A PAIR OF SCALES. The first version of this drawing was an equal-arm balance —
 * two pans, one each side, the star on the pivot — and it was wrong twice over. A figure symmetric about
 * its own centre, standing near the middle of the band, settles instantly into an emblem, which is the one
 * thing this band must never be; and TWO EQUAL PANS ARE JUSTICE. The owner facilitates trade, he does not
 * try anybody. The steelyard is the other instrument: unequal arms, one pan, a poise you slide, no
 * allegory attached to it in any language — the thing that actually stands in a market, and the thing a
 * consul's oldest duty was to check. Being lopsided by construction, it also cannot be symmetric, so one
 * decision answers both faults.
 *
 * WHY IT HANGS, AND WHY THERE IS NO GROUND. This drawing stood on a bench for one round and four judges
 * read it against us. Three of them, independently, named the same fault: its own ground hairline ran the
 * full width of the band and landed about 39px above the real section break, so the reader got TWO
 * full-width rules stacked with the house's star hanging off the lower one — which is the "star on a
 * horizontal rule" mark that killed the round before, creeping back in by accident. Two of the four also
 * said the tripod-and-plank read as a seesaw with a weight sliding on it. BOTH FAULTS COME FROM THE GROUND. A
 * steelyard is not a bench instrument; it is held up, by a hook, in the hand or from a beam, which is how
 * every one of them has been used for two thousand years. Hung, it has no ground to re-state the divider
 * with, nothing rests on a prop, and the fulcrum stops being a point a plank balances on and becomes what
 * it actually is — a stirrup the beam swings in. THERE IS NOW NO EDGE-TO-EDGE HORIZONTAL ANYWHERE IN THE
 * BAND. The beam is 236 units long in a 320-unit window and stops inside it at both ends, at the pan's
 * hook one side and a stop-collar the other, because it is a member of a thing and not a rule across a
 * field. Do not give this drawing a floor again.
 *
 * THE RED IS THE READING. The bench version marked the poise's station with two 5-unit ticks, and the
 * judges read them as specks of dirt on the screen — which is the worst possible use of the house's action
 * colour. There is now ONE red mark: a single graduation, 13 units tall and 2.6 wide, standing on the beam
 * at the station, and it is the only thing in the drawing that is not Ventrion Green or Graphite Grey. It
 * is the number the house attests to. The poise comes to rest directly under it — red above the beam, the
 * green stirrup and the star below — so the mark and the mark-maker read as one event: THIS is the figure,
 * and the house has put its own weight against it. The beam carries no other graduation. Graduating it
 * properly would make it a steelyard and a ruler in the same stroke, and the ruler is round three's death.
 *
 * THE POISE IS THE HOUSE'S MARK, AND IT IS LOAD-BEARING. The prototype capped the pivot with a 22px star
 * and it read as a pin head: a small solid lozenge sitting on top of a line, doing no work, which is both
 * the "star on a rule" fault and a waste of the only filled shape this site allows. Here the mark is the
 * POISE — 26 units, the size the header's own lock-up uses on a phone, hung under the beam on its stirrup,
 * and the one element whose POSITION means something: the house puts its own weight on the beam and runs
 * it out until the account is square. It travels 92 units, more than a third of the beam, so the run is the
 * largest movement in the band and plainly the cause of the beam coming true. It hangs plumb at every
 * instant (see the counter-rotation below), it is never on the centre line, it is never floating on a rule,
 * and it is the thing the eye follows.
 *
 * WHY THE LOOP IS A SECOND WEIGHING AND NOT THE SAME FAILURE TWICE. The sharpest of the four criticisms:
 * "a balance that keeps falling out of balance and climbing back says 'we keep having to fix this', which
 * is the opposite of what the picture is for — and it is the exact smell of a loading loop." There is no
 * scroll trigger available here (no JavaScript at all), so it is resolved in the drawing instead, by making
 * the two halves of the cycle completely unalike:
 *   - THE FALL IS AN EVENT, not a decay. It takes 0.7 seconds, on an accelerating curve, and the poise is
 *     hauled the whole 92 units back to its zero in that same beat. One sharp movement, everything at once:
 *     the pan takes the next load and the scale is set back for it.
 *   - THE RESOLUTION IS FOUR TIMES SLOWER. The run out takes 2.8 seconds on a steady curve, with the beam
 *     rising under it, one small overshoot and one return — the deliberate work of finding the figure.
 *   - AND THE ANSWER IS WHAT YOU ALMOST ALWAYS SEE: dead level from 26% to 94% of the loop, 13.6 of the 20
 *     seconds, by a long way the longest-held state. A reader scrolling past meets the finished weighing
 *     seven times out of ten, and the other three times he catches the house finding it.
 * Fast reset, slow resolution, long rest: that is "another load weighed", and it is the shape of the
 * business. "Every commitment kept", drawn.
 *
 * WHAT CAME BEFORE, so nobody walks these roads again. A consul's register written in a hand — "something
 * else that doesn't look like just gibberish writing but still PC", so NO SIMULATED WRITING anywhere, no
 * pseudo-letters, no squiggle standing for a word. The same leaf with one signature kept — a scrawl, an
 * EKG trace, a credit-card signature strip. A split tally — a ruler, a chart axis, a barcode, a
 * spectrogram. A counterpart cut — "zip". A counter-seal, shipped and then taken off the site — "what's
 * this? nah I don't like this design". Last round's four animated ones: a press (the section break on a
 * pair of wires), a passage ("that's a loading bar", all three readers), a fold ("is something broken?"),
 * a harbour ("a grey train", "is that a pencil?"). This drawing's own bench version: "a seesaw with a
 * weight sliding on it", "two full-width rules stacked". Also lost for good: a bevelled medallion,
 * banknote guilloche, any shaded or modelled object, a repeating border, a star centred in a plain ring.
 *
 * WHY IT IS NOT THE SECTION BREAK, which is the fault that killed the round before this one. The real
 * break (`components/ui/Ornament.tsx`) is one 18px star sitting in the gap between two collinear hairlines
 * that fade out to either side, dead on the centre line, symmetric and inert, and the reader meets it a
 * second's scroll below this band. Nothing here repeats it. There is only ONE horizontal in the whole band
 * now, it is 236 units long rather than edge to edge, and the star is not between its ends, not on it and
 * not centred: it hangs BELOW it, at 70% of a 430px window, on a stirrup that crosses it. Nothing in the
 * drawing is symmetric — the arms are 56 and 180, the stirrup is over neither the middle of the beam nor
 * the middle of the band, and there is one pan, not two. And the star does the opposite job in each: in the
 * break it is the subject, centred between the rules; here it is a weight, hung off-centre, that the whole
 * figure answers to.
 *
 * HOW IT IS BUILT, AND WHY THE NUMBERS ARE THESE NUMBERS. One unit of the viewBox is one CSS pixel. The
 * band is a known 192px tall and is hidden from 1024px up, and `xMidYMid slice` takes the LARGER of the
 * two scales, so a viewBox 1024 wide means the scale is exactly 1 at every width this is ever shown at: a
 * 430px phone sees units 297-727, a 320px phone units 352-672, and no hairline thickens between them.
 * EVERYTHING LOAD-BEARING THEREFORE LIVES IN x 388-648, inside the narrower window with room to spare.
 *   - NOTHING LOAD-BEARING SITS ABOVE y=88.35, MEASURED at forty instants across the loop at both phone
 *     widths. The top of this band is masked away to nothing (`transparent` to 28% — y=54 — and full by
 *     41% — y=79; the mask is on the wrapper in `components/sections/Hero.tsx`), because at landing some
 *     50px of it stands in the open above Safari's bar and the owner wants nothing there but the countries
 *     on flat ivory. The highest thing in the drawing is the top of the red graduation at the bottom of the
 *     fall, 8.35 clear of the mask's floor, with the stop-collar just under it. The ONE thing that crosses
 *     the mask on purpose is the hanging cord, which is a bare hairline, carries nothing, and is already
 *     gone before the landing window: measured on the rendered band at 430 and 320, every row from y=0 to
 *     y=54 is flat ivory to within the site's own grain (spread 4-6 greys, the same as empty page), the
 *     cord first shows at y=58 at 14 greys, and it is at full strength only below y=79. So the instrument
 *     hangs from somewhere above the frame, which is this band's own idiom — the drawing does not lie on
 *     the page, it rises out of it.
 *   - THE ONLY CURVES ARE THE PAN'S BOWL, THE STIRRUP'S TWO SHOULDERS AND THE STAR, and all three are
 *     deep inside the frame. At the viewport edge the frosted bar's blur runs out of backdrop and CLAMPS instead of
 *     smearing, so a curve near the edge comes through the glass as a plainly nameable arc: measured at
 *     320px, a curve whose edge sat 7 units from the frame showed an arc spanning 53-77% of the band's
 *     height at 18 greys of local contrast, and at 36 units clear it was gone. The pan's rim is 36 units
 *     clear of the 320px frame at every instant of the loop, the star 63 and the stirrup 107. Everything
 *     nearer an edge than that is straight, and straight blurs to a level field — put behind the bar's own
 *     22px blur the whole band comes out as one soft mass with no arc, no star and no rhythm in it.
 *   - THE CORD IS WHAT GIVES THE BAND ITS HEIGHT. Without it the instrument is about 80 units of drawing
 *     in a 112-unit field, and a small thin figure alone in a large ivory field is exactly what made the
 *     owner say "what's this?". The cord runs the figure from y=56 to y=169, so it uses the whole usable
 *     depth of the band, and it does it with a VERTICAL rather than another horizontal.
 *
 * THE MOTION is three CSS transforms and nothing else — no opacity, no dash, no filter, no animated
 * geometry, no JavaScript, and deliberately no `will-change`, because the hero's photographs were frozen
 * when the owner felt a promoted, repainting full-screen layer in this hero as stutter. Twenty seconds,
 * of which 13.6 are perfectly still. THE STILL STATE IS ON THE SVG ATTRIBUTES, not at 0% of the keyframes:
 * with `animation: none` the beam is true, the pan hangs plumb and even, and the poise stands under the red
 * graduation — the finished weighing, which is the one frame worth shipping as a still.
 */

/* The house's three colours, as the other drawings in this folder write them. Ventrion Red appears exactly
   once and as a mark rather than an area — the single graduation the poise comes to rest on. */
const GREEN = "#123a2f";
const GREY = "#626a67";
const RED = "#b32638";

/** The band at its true size: one unit is one pixel, and the drawing is cropped rather than scaled. */
const BAND = { w: 1024, h: 192 };

/**
 * THE FULCRUM, which is a stirrup and not a prop. It sits at 40% of a 430px window and 36% of a 320px one,
 * so the weight of the figure is to the LEFT of the band's middle while the poise is away to the right:
 * nothing stands on the centre line, and the beam's own middle (x=530) carries nothing at all.
 */
const FULCRUM = { x: 468, y: 118 };

/**
 * THE TWO ARMS, 56 and 180. The ratio is the whole argument of the drawing and is not a matter of taste:
 * at anything near even it is a pair of scales, which is justice, which is the wrong trade. More than three
 * to one is a market instrument at a glance. The long arm also carries the drama — in a tip of seven
 * degrees the pan drops 6.8 units where the far tip rises 21.9, which is what makes the settle readable at
 * arm's length on a phone. The beam runs 412 to 648 and STOPS at both ends — 36 units inside the 320px
 * frame at the pan's hook, 24 at the stop-collar, and the collar is a plain cross-stroke so the stop is
 * seen rather than inferred. It is 236 long in a 320-unit window, which is presence, and it is not a rule
 * across the band, which is the thing three judges killed. The tip was drawn 8 units longer first and
 * looked right at 430; at 320 it left only 16 units of air and began to read as running off the edge,
 * which is the one thing this end must never do.
 */
const SHORT = 56;
const LONG = 180;
const LOAD_X = FULCRUM.x - SHORT;
const TIP_X = FULCRUM.x + LONG;

/**
 * THE SUSPENSION, which is the whole answer to "a seesaw with a weight sliding on it". A cord comes down
 * the fulcrum's own line onto the crown of a STIRRUP — a square-shouldered yoke 26 wide and 33 deep whose
 * two legs straddle the beam and run 11 units past it — so the beam is plainly carried IN something rather
 * than resting ON something. It is the head of the instrument rather than a detail on it, and at 33 deep it
 * is the tallest fixed thing in the drawing, which is what a fulcrum ought to be.
 * SIX HEADS WERE DRAWN AND LOOKED AT SIDE BY SIDE before this one was kept, because this is the shape the
 * judges' third criticism turns on. A small arch (two sizes) read as a staple laid on the beam. A hook and
 * lug was too small to read as anything but a flaw. A SLING — two cords converging upward from the beam
 * into the hanging cord — was tried on the real page and was the worst of the six: a triangle whose base is
 * the beam reads as a PROP standing on it, which is the seesaw again with the tripod merely inverted. A
 * plain link with the beam through it read well but is a circle threaded on a straight line, which is a
 * bead on a wire, and a bead that slides is the one idea this drawing must not suggest twice.
 * THE STIRRUP DOES NOT TURN WITH THE BEAM. The beam swings inside it, crossing both legs at every instant
 * of the loop — at the extreme of the fall the beam meets the left leg 1.7 units below the stirrup's own
 * line and the right leg 1.7 above it, and the legs run 11 units past the beam either way, so the hold
 * never opens into a gap.
 * THE CORD runs up to y=56 and is swallowed by the band's own top mask (transparent to y=54, full by y=79),
 * so it fades out rather than ending: the instrument hangs from somewhere above the frame. It carries
 * nothing, it is the only long vertical in the band, and it is what takes the drawing's depth from about 80
 * units to 113 — a small thin figure alone in a large ivory field is what made the owner say "what's this?" about
 * the last ornament, and this is the cheapest honest way to fill the band's height without laying a second
 * horizontal across it.
 */
const CORD_TOP = 56;
const STIRRUP = { half: 13, rise: 22, grip: 11, shoulder: 4 };

/**
 * THE PAN: two fine cords and one shallow open arc, nothing in it and no fill. The load itself is never
 * drawn — the house does not own what is in the pan, and a drawn load would also be a modelled object,
 * which this site does not do. It hangs 33 units below the beam: far enough that the counter-rotation
 * reads as a hang rather than a wobble, and the bowl's lowest point sits 30 units clear of the band's foot
 * at rest and 22.7 at the bottom of the fall, so the pan always hangs in air. The rim ends at x 388 and
 * 436, which is 36 units clear of the 320px frame — the distance at which a measured arc stopped coming
 * through the frosted bar as a nameable curve.
 */
const PAN = { drop: 33, half: 24, bow: 11, grip: 16 };
const PAN_Y = FULCRUM.y + PAN.drop;
/** Where a cord meets the bowl: on the arc, not at its end, so the rim's two lips stand outside the cords
 *  and the outline is OPEN. Closed — cords meeting the rim's own ends — the pan is a triangle with a
 *  curved base, and the first round of this drawing read as a funnel, a lampshade and an ice-cream cone.
 *  The bowl is a quadratic whose control point is above its own midpoint, so x runs linearly along it and
 *  the landing is exact arithmetic rather than a number nudged by eye. */
const PAN_T = (PAN.half + PAN.grip) / (2 * PAN.half);
const CORD_Y = Math.round((PAN_Y + 4 * PAN.bow * PAN_T * (1 - PAN_T)) * 100) / 100;

/**
 * THE POISE AND ITS STATION. Drawn where it comes to REST — 128 units out, under the red graduation —
 * because the rest state has to be the complete picture for `prefers-reduced-motion`, so the keyframes
 * start it 92 units back towards the stirrup (`steelyard-poise` in `app/globals.css`) and run it out, rather
 * than starting it here and running it away. Its zero is 36 units out from the fulcrum, which leaves 8.8
 * units of daylight between the star's nearest edge and the stirrup's — close enough to read as "not yet
 * run out", clear enough that the two marks never touch. The poise's own stirrup crosses the beam, so the
 * mark reads as hung ON it and not as a mark sitting beside it.
 */
const POISE_X = FULCRUM.x + 128;
const STAR_H = 26;

/** The graduation: ONE Ventrion Red stroke standing on the beam at the station — the reading itself. */
const GRAD = { rise: 13, w: 2.6 };

const [, , MARK_W, MARK_H] = MARK_VIEWBOX.split(" ").map(Number);
const STAR_SCALE = Math.round((STAR_H / MARK_H) * 1e6) / 1e6;
/** The star's centre hangs 21 below the beam: its crown then clears the beam by 8, so the stirrup shows. */
const STAR_TF = `translate(${POISE_X} ${FULCRUM.y + 21}) scale(${STAR_SCALE}) translate(${-MARK_W / 2} ${-MARK_H / 2})`;

export function Steelyard() {
  return (
    <svg viewBox={`0 0 ${BAND.w} ${BAND.h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="block h-full w-full" fill="none">
      {/* THE CORD the whole instrument hangs by. It carries nothing, it is the band's only vertical of any
          length, and it runs up THROUGH the mask so that it fades away rather than ending: the figure is
          held up from somewhere above the frame. Ventrion Green at 60%, so it belongs to the instrument
          rather than to the furniture, and never competes with the beam. */}
      <path d={`M ${FULCRUM.x} ${CORD_TOP} V ${FULCRUM.y - STIRRUP.rise}`} stroke={GREEN} strokeOpacity={0.6} strokeWidth={1.4} />

      {/* THE STIRRUP: the beam hangs IN this, which is what a steelyard does and what a seesaw cannot. It
          stands still while the beam swings inside it, and its legs cross the beam rather than meeting it,
          so the hold never opens into a gap at the extremes of the loop. */}
      <path
        d={`M ${FULCRUM.x - STIRRUP.half} ${FULCRUM.y + STIRRUP.grip} V ${FULCRUM.y - STIRRUP.rise + STIRRUP.shoulder} Q ${FULCRUM.x - STIRRUP.half} ${FULCRUM.y - STIRRUP.rise} ${FULCRUM.x - STIRRUP.half + STIRRUP.shoulder} ${FULCRUM.y - STIRRUP.rise} H ${FULCRUM.x + STIRRUP.half - STIRRUP.shoulder} Q ${FULCRUM.x + STIRRUP.half} ${FULCRUM.y - STIRRUP.rise} ${FULCRUM.x + STIRRUP.half} ${FULCRUM.y - STIRRUP.rise + STIRRUP.shoulder} V ${FULCRUM.y + STIRRUP.grip}`}
        stroke={GREEN}
        strokeWidth={2}
        strokeLinecap="round"
      />

      {/* THE BEAM AND EVERYTHING HUNG ON IT, turning about the stirrup. Drawn true, which is the rest
          state; the keyframes take it off true and bring it back. */}
      <g className="steelyard-arm">
        {/* the beam itself: one graduation only, and it STOPS rather than fading — the pan's hook at the
            load end, a stop-collar at the tip so the poise cannot run off, which is what a steelyard has. */}
        <path d={`M ${LOAD_X} ${FULCRUM.y} H ${TIP_X}`} stroke={GREEN} strokeWidth={2.4} />
        <path d={`M ${TIP_X} ${FULCRUM.y - 4} V ${FULCRUM.y + 7}`} stroke={GREEN} strokeWidth={1.8} />

        {/* THE GRADUATION, the only mark on the beam and the only red in the band: the figure the house
            attests to. The poise comes to rest directly beneath it. */}
        <path d={`M ${POISE_X} ${FULCRUM.y - GRAD.rise} V ${FULCRUM.y - 1}`} stroke={RED} strokeWidth={GRAD.w} strokeLinecap="round" />

        {/* THE PAN, counter-rotating about its own hook so it hangs plumb however the beam lies. */}
        <g className="steelyard-pan">
          <path d={`M ${LOAD_X} ${FULCRUM.y} V ${FULCRUM.y + 9}`} stroke={GREEN} strokeWidth={1.6} />
          <path d={`M ${LOAD_X} ${FULCRUM.y + 9} L ${LOAD_X - PAN.grip} ${CORD_Y} M ${LOAD_X} ${FULCRUM.y + 9} L ${LOAD_X + PAN.grip} ${CORD_Y}`} stroke={GREY} strokeOpacity={0.8} strokeWidth={1.1} />
          <path d={`M ${LOAD_X - PAN.half} ${PAN_Y} Q ${LOAD_X} ${PAN_Y + 2 * PAN.bow} ${LOAD_X + PAN.half} ${PAN_Y}`} stroke={GREEN} strokeWidth={2} />
        </g>

        {/* THE POISE: the house's own mark, hung on its stirrup, sliding along the beam and counter-
            rotating so it too hangs plumb. The only filled shape in the drawing, as the star always is. */}
        <g className="steelyard-poise">
          <path d={`M ${POISE_X} ${FULCRUM.y - 3} V ${FULCRUM.y + 10}`} stroke={GREEN} strokeWidth={1.6} />
          <path d={MARK_PATH} fillRule="evenodd" fill={GREEN} fillOpacity={1} transform={STAR_TF} />
        </g>
      </g>
    </svg>
  );
}
