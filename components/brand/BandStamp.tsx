import { WORDMARK_PATH } from "@/components/brand/logo-paths";

/**
 * THE BLIND STAMP — a candidate for the ornament in the hero's foot band, between the three region names
 * and "01 About us". It belongs in the 12rem of the page's own ivory the hero carries below the countries
 * on phones (the band is hidden from 1024px), and nowhere else.
 *
 * WHAT IT IS, IN ONE SENTENCE. The house's own wordmark pressed into the page without ink — a blind
 * emboss: no colour anywhere, only a lighter edge where the paper rises and a darker one where it falls
 * away, and the light that makes it visible swings slowly across the sheet, which is the only way an
 * emboss is ever alive.
 *
 * WHY A WORD AND NOT A DRAWING, WHICH IS THE WHOLE POINT OF THIS CANDIDATE. Nine ornaments have now been
 * made for this band and every one of them, shown cold, earned a UNANIMOUS WRONG NOUN inside half a
 * second: the star divider again, a loading bar, a seesaw, a rainbow, three headstones, a Ramadan
 * lantern. That is not nine unlucky drawings. A small abstract figure in hairlines, alone in a large pale
 * field, at phone size, is read by pattern-match to the nearest familiar silhouette, and there is always a
 * nearest silhouette. THE HOUSE'S OWN NAME HAS NO NEAREST SILHOUETTE. It is the one mark in the whole
 * vocabulary that cannot be mis-named, because it names itself. The half-second sentence is "Ventrion's
 * name in the paper", and there is no competing noun in the language for it.
 *
 * WHY A BLIND EMBOSS IS THE RIGHT REGISTER, and not merely a way of being quiet. A consular house's paper
 * carries its arms pressed into it WITHOUT INK. It is the most expensive and most restrained thing anybody
 * does to a sheet, it is the one mark of standing a letterhead cannot fake, and it is addressed to the
 * person holding the sheet rather than to the room — which is the brief's word PRIVY, the word six rounds
 * of chasing "consul" never touched. The reader meets the house's name in the house's own paper at the
 * threshold of the page, before he is told anything. That is a welcome without a word.
 *
 * HOW AN EMBOSS IS DRAWN WHEN `filter` IS FORBIDDEN. There is no drop shadow available and no blur, so the
 * relief is built the engraver's way, out of three copies of one path:
 *   - a SHADE copy, Graphite Grey, offset down and to one side — the wall of the letter that falls away;
 *   - a LIGHT copy, white, offset up and to the other — the wall that rises into the light;
 *   - a FACE copy in the page's own ivory laid over both, which knocks the fringes out of the letter's
 *     interior and leaves them as two hairline edges either side of a letter that is exactly the colour of
 *     the paper. A fourth copy adds a whisper of white to that face, which is the lit top of the relief.
 * NOTHING IN THE BAND IS TINTED. The word has no colour of its own at any instant; its mean is the paper's
 * own. That is what separates it from a watermark, and it has one measured consequence worth keeping: a
 * shade fringe and a light fringe of about equal weight CANCEL under a wide blur, so when the band passes
 * beneath the frosted nav bar — a 22px Gaussian, wider than any pitch here — there is nothing left of it
 * to be nameable. A tinted word would have come through as a soft grey bar.
 *
 * THE STRENGTHS WERE MEASURED, NOT CHOSEN. The page ivory is #f4f0e6, luma about 240, so the whole tonal
 * room above it is FIFTEEN GREYS — white is only that far away. The first version used Ventrion Green and
 * Graphite Grey shade fringes at 0.38-0.50, which is 50 to 68 greys below the paper against a highlight of
 * 15 above it: four to one, and at four to one the eye stops reading relief and reads A DROP SHADOW, which
 * is to say white display type with a shadow behind it — a 2008 text effect, and the worst possible
 * outcome for a candidate whose whole claim is restraint. Read in the real page at 430 and 320 against a
 * ladder of 0.14 / 0.20 / 0.28 / 0.36, the honest answer is 0.28: about 38 greys of shade against 15 of
 * light, two and a half to one, which is roughly what a photograph of a real blind emboss gives, because
 * the shadow side is in true shade while the lit side gains only a little. Below 0.20 the word measures as
 * almost nothing and a thing that measures as nothing IS nothing; above 0.36 the shadow returns.
 *
 * THE SIZE IS ARITHMETIC AND NOT TASTE. The wordmark's ink is 746.4 by 92.2 units, an aspect of 8.09 to 1,
 * and the band shows units 352-672 at 320px — a 320-unit window. A word that reads as VENTRION must have
 * all eight letters inside that window, so its width is capped at about 280 units and its cap height
 * follows at about 34. Cropping the word instead was tried on paper and abandoned: at any size big enough
 * to be a "major presence" only three or four letters survive the 320 window, and four letters of a
 * cropped wordmark is not a name, it is a texture — and heavy cropping turns eight serif caps into a row
 * of vertical bars, which is the barcode that killed round three. 276 units wide leaves 22 units of paper
 * either side at 320 and runs to the same measure as the countries line above it, which is the page's own.
 *
 * WHERE IT SITS, AND THE FLOOR. The ink runs y=104 to y=138.1 — 34 clear of the y=88 limit the top mask
 * imposes, so nothing of it is anywhere near the band's masked top and the first 54 rows measure as flat
 * ivory at every instant of the loop. Below it there are 54 units of clear paper to the band's own edge
 * and SEVENTY to the section break's edge-to-edge hairline, which is the clearance the surviving arch was
 * measured at and found safe. The one honest weakness in this candidate is that type has a BASELINE, and
 * eight letters standing on one is a level alignment by definition; it cannot be designed out of a word
 * without breaking the word. What is available is distance, and seventy units of paper is a long way for
 * an eye to carry a rule. It was also tried at y=88 and at y=120: y=88 leaves the lower half of the band
 * visibly empty, y=120 brings the baseline to 54 of the rule and the word starts to read as a caption
 * standing on it. y=104 centres the word in the band's open field and is the furthest from both faults.
 *
 * WHAT MAKES IT ALIVE, AND WHY IT IS NOT A SHIMMER. You see an emboss when the light moves, so the light
 * moves: TWO complete presses are drawn, one lit from the upper left and one from the upper right, and
 * they cross-fade over twenty seconds, which reads as the sheet being turned slowly in a window. Both are
 * complete at every instant and their sum is near enough constant, so nothing ever brightens or dims as a
 * whole and there is no event. A travelling highlight was considered first and refused: a bright band
 * crossing a pale word IS the skeleton-loader shimmer every interface now uses, and "a logo loading" is
 * one of the four readings that would kill this candidate outright. Nothing here travels. The right-hand
 * press tops out at 0.88 against the left's 1, so the sheet is a little shallower when it has turned away
 * — there is one window in the room, not two — and the loop's two halves are therefore not the same event
 * twice. A SECOND, FASTER BREATH on the whole press was built and taken out: at a ten-second period its
 * trough landed exactly on the cross-fade's own mid-point, so the two weakest states coincided twice a
 * loop and the word visibly thinned; and a word that dims as a whole, on any clock, is the one motion this
 * band must never make. The whole of the motion is opacity on two groups that never move — no transform on
 * a complex path per frame, so there is nothing for the owner to feel as stutter, which is why the hero's
 * photographs were frozen in the first place.
 *
 * THE FOUR READINGS THAT COULD KILL IT, AND WHAT IS SET AGAINST EACH.
 *   - A BLURRY OR GHOSTED LOGO, i.e. a printing fault. The cure is crispness: every edge here is a hard
 *     1-unit step, there is no soft fringe anywhere, and the offsets are 1.0 across and 1.15 down, which
 *     at a 34px cap height is a press, not a mis-registration. The balanced strengths above do the rest.
 *   - A WATERMARK USED AS BACKGROUND TEXTURE, which reads as a template. The cure is that it is ONE mark,
 *     once, at the page's own measure, not a repeat and not a tile.
 *   - A LOGO LOADING. Nothing travels, nothing draws itself in, nothing completes. See above.
 *   - THE NAME TWICE. The nav bar carries the lock-up at the top of the same screen, and the About us
 *     paragraph below opens with the word Ventrion. Judged in the real page at both widths, with the bar
 *     in the picture: the bar's wordmark is 92px of solid ivory over a photograph and this is 276px of
 *     bare relief in the paper, three times the size and no colour at all, which is exactly the relation a
 *     letterhead has to its own watermark. It is the most arguable thing about this candidate and it is
 *     the first thing to put to a cold reader.
 *
 * WHY THERE IS NOTHING ELSE IN THE BAND. No rule, no star, no second figure, no ground. The star is
 * forbidden here twice over — the real section break stands one 18px star between two hairlines sixteen
 * pixels below, and a loose four-point star on ivory reads as the "AI generated" sparkle, which five
 * readers out of five said of the last round. And every figure added to this band in nine rounds has
 * earned its own wrong noun; the word has none available, and adding anything to it would hand it one.
 */

/** The wordmark's own ink, measured off the traced artwork (`WORDMARK_PATH`), not off its viewBox. */
const INK = { x: 0.3919, y: -0.3394, w: 746.409, h: 92.2394 };
/** The press, in band units: 276 wide centred on the band's own axis, its ink from y=104 to y=138.1. */
const WIDTH = 276;
const TOP = 104;
const SCALE = WIDTH / INK.w;
const X = 512 - WIDTH / 2 - INK.x * SCALE;
const Y = TOP - INK.y * SCALE;
/** The die's offset: one unit across, 1.15 down. The across is what swings; the down never does, because light from below is uncanny. */
const DX = 1;
const DY = 1.15;
/** About 38 greys of shade against 15 of light — see the header. */
const SHADE = 0.28;

export function BandStamp() {
  return (
    <svg viewBox="0 0 1024 192" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="block h-full w-full" fill="none">
      <defs>
        <g id="st-word" transform={`translate(${X.toFixed(3)} ${Y.toFixed(3)}) scale(${SCALE.toFixed(6)})`}>
          <path fillRule="evenodd" d={WORDMARK_PATH} />
        </g>
      </defs>
      <g>
        {/* Lit from the upper left: the wall that falls away is down and to the right, the wall that rises is up and to the left. */}
        <g className="st-lit-a" opacity={1}>
          <use href="#st-word" fill="#626A67" opacity={SHADE} transform={`translate(${DX} ${DY})`} />
          <use href="#st-word" fill="#ffffff" transform={`translate(${-DX} ${-DY})`} />
        </g>
        {/* Lit from the upper right: the same press, the same depth, the other side. At rest it is the ambient light only. */}
        <g className="st-lit-b" opacity={0.12}>
          <use href="#st-word" fill="#626A67" opacity={SHADE} transform={`translate(${-DX} ${DY})`} />
          <use href="#st-word" fill="#ffffff" transform={`translate(${DX} ${-DY})`} />
        </g>
        {/* The face of the letter is the paper itself: this knocks both fringes out of the interior, and the whisper of white over it is the lit top of the relief. */}
        <use href="#st-word" fill="#f4f0e6" />
        <use href="#st-word" fill="#ffffff" opacity={0.14} />
      </g>
    </svg>
  );
}
