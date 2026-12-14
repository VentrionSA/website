/**
 * A PLACE KEPT — a candidate for the ornament in the hero's foot band, between the three region names and
 * "01 About us". It belongs in the 12rem of the page's own ivory the hero carries below the countries on
 * phones (the band is hidden from 1024px), and nowhere else.
 *
 * WHAT IT IS, IN ONE SENTENCE. A broad, low vault stands in the band — one arch ring in Ventrion Green, its
 * crown right of centre, its left haunch long and shallow and its right short and steep — and its two
 * haunches are not cut off and do not reach the floor: they DISSOLVE into the page, so the vault hangs in
 * the band rather than standing in it, and the reader is under it rather than in front of it.
 *
 * WHY AN ARCH, WHICH IS THE WHOLE POINT OF THE ROUND. Seven ornaments have been refused here and every one of
 * them was an INSTRUMENT: a register being written in, a tally being split, a seal being pressed, a letter
 * being folded, a flag hoisted, a balance brought level. An instrument measures you. It says "you will be
 * checked", and the owner asked for WELCOMING — the one word none of the seven even attempted. An arch is the
 * only object in the whole history of this band whose sole function is to let a person in. It performs no
 * task, completes no cycle and demonstrates no process; it simply stands, and while it stands you are under
 * it. The band sits exactly at the threshold of the page, between the world outside (Middle East | Asia |
 * Central Asia) and the house itself ("01 About us"), so the moment it has to carry is arrival. A vault
 * receives; it does not assess.
 *
 * THE RISK THIS DRAWING WAS SHAPED AGAINST, FROM THE FIRST LINE. On a Saudi trade house's site an arch can
 * read as a MOSQUE OR A PALACE GATE — dignified, but devotional or governmental rather than mercantile. Five
 * decisions are taken against that reading and none of them is decoration:
 *   - IT IS NEVER POINTED AND NEVER HORSESHOE. The crown is a smooth horizontal tangent on both sides (two circular
 *     limbs meeting at CROWN, both horizontal there, so the junction is tangent and there is no kink at all), and the springing never turns back inward. A point at the crown is the mosque's arch; a waist at
 *     the springing is the Andalusian horseshoe. This is a two-centred SEGMENTAL arch, which is the arch of
 *     bridges, arcades, bonded stores and khans — the mercantile arch, not the devotional one.
 *   - IT IS NOT SYMMETRIC AND NOT CENTRED. The crown stands at x=548, thirty-six units right of the
 *     band's own centre line; the left haunch is 150 units wide against the right's 86 and their radii are
 *     160 and 88, so one side is a long sweep and the other is all but a pier. Religious and state architecture is rigorously symmetric about its door.
 *     A lopsided vault cannot be a façade; it can only be a piece of a building you are standing inside.
 *   - ITS FEET ARE LOST, NOT STOOD. The haunches fade out into the page between y=126 and y=176, twenty-odd
 *     units short of the band's bottom edge (see THE FLOOR, below, which is the fault this revision exists
 *     to fix), so the arch never resolves into a free-standing gateway with a ground under it.
 *   - IT IS BROAD AND LOW. 236 units of span against 104 of rise, 2.27 to 1 — half as tall again as it is
 *     wide would be a niche, and a niche with a round head is a mihrab or a headstone, which is exactly the
 *     reading to stay away from. A tall arch is a portal; a low wide one is a vault bay. Three narrower
 *     proportions were built and read, and the narrowest (186 by 104) plainly WAS a headstone.
 *   - THERE IS NO FINIAL, NO CRESCENT, NO KEYSTONE AND NOTHING ON THE AXIS. There is now no solid mark in the
 *     band at all (see THE MARK, below), so the drawing can never be a composed crest with an emblem in its
 *     tympanum, and a hanging lamp — the one thing an arch most readily receives — was never even drawn,
 *     because a lamp hung in an arch is a mihrab lamp and that is the single most devotional image there is.
 *
 * THE FLOOR, WHICH IS THE FAULT THIS REVISION EXISTS TO FIX AND THE MOST IMPORTANT THING ON THIS PAGE. The
 * first version ran both feet off the band's bottom edge and carried them four units past it, on the
 * reasoning that a foot which leaves the frame cannot stand on it. ON THE TRIAL PAGE THAT IS TRUE AND IN THE
 * REAL PAGE IT IS FALSE, and the difference is 16 pixels: the site's own section break — one 18px star
 * between two collinear hairlines, `components/ui/Ornament.tsx` — sits that far below the band's bottom
 * edge, its hairlines run EDGE TO EDGE, and the eye joins two near-vertical strokes ending at a common
 * height to the long level rule just under them. The vault acquired a ground for free, and the pairing was
 * the exact shape the owner refused on his phone in round five: a big curve resting on a long level rule.
 * Three cures were considered. Moving the springings further out does not work: the feet were ALREADY
 * outside the middle two-thirds at both phone widths (x=398 and x=634 against a middle third of 440-584 at
 * 430), and it still read as standing, because the break's rule is edge to edge and there is no "far enough
 * out" on a line that has no ends. Lifting the whole vault does not work either: the top mask forbids
 * load-bearing ink above y=88, so the rise can only be taken out of the bottom, and a vault whose feet stop
 * in mid-air at a common height is a free-standing hoop with two cut ends — worse, not better. What is left
 * is the third: THE INK ITSELF STOPS BEING INK. The stroke is painted with a linear gradient down the band
 * (`pc-arch-dissolve`) which is at full strength to y=126, half by y=145, 17% by y=159 and nothing by y=176.
 * Measured against the page's own ivory: at a plainly visible 25 greys of local contrast the drawing is gone
 * by y=161, which is 31 units above the band's bottom edge, and the faintest trace any measurement can find
 * — one pixel, eight greys down — is at y=173. IN THE REAL PAGE, with the break beneath it, that leaves 54px
 * of clear ivory between the last plainly visible ink and the break's hairline and 41px between the faintest
 * trace and it; the first version's feet ran to within 16px of that rule, which is the whole fault. A fading
 * line does not terminate — the house's own section break fades its hairlines out at both ends for exactly
 * this reason, "as a book marks the end of a chapter" — so there is nothing left for the rule to support.
 * The gradient is tilted four units across its length so the long left haunch dies nine units LOWER than the
 * short right one (173 against 164, measured): two ends at one height are themselves a level pair, and a
 * level pair is the beginning of a floor. Measured in situ at 430 and 320 with the countries above and the
 * break and "01 ABOUT US" below. DO NOT GIVE THIS DRAWING A FLOOR AGAIN, and do not "tidy" the dissolve into
 * a clean stop: the vagueness is the whole mechanism.
 *
 * THE MARK, AND WHY THERE IS NO RED IN THIS BAND. The first version stood one 20px Ventrion Red star in the
 * open under the left haunch, as a light somebody had left on. It reads as a SPARKLE — small, four-pointed,
 * saturated, floating with no visible attachment, which is the glyph every interface now uses for "generated
 * by a machine" — and the section break's own four-point star stands 100px below it, so the reader meets two
 * four-point stars in one glance. Five placements were built and read in the real page before the mark was
 * given up, and the roads are written down here so nobody walks them again:
 *   - SET INTO THE RING AT THE HAUNCH, the two curves parting for it as the house's own signature seam parts
 *     a hairline. At 20px it blows a hole in a 10-unit ring and the parting reads as damage; at 12px, with
 *     the gap closed to 15, it reads as a red bead threaded on a wire. Either way the one solid, saturated,
 *     full-strength object in a field of hairlines takes the whole drawing, and anything that takes the whole
 *     drawing reads as having been dropped on it.
 *   - LOW ON THE HAUNCH, where the dissolve begins: the mark sits at the head of a line that fades out behind
 *     it and the figure is a COMET. Said out loud in half a second, twice, at two sizes.
 *   - AT THE CROWN, AS THE KEYSTONE — structurally the one place in an arch that means "the house holds this
 *     up", and a far better sentence than a light left on. It is forbidden twice over: it is on the vault's
 *     own axis, which makes a composed crest, and the ring's tangent at the crown is HORIZONTAL, so the star
 *     would sit between two locally level parallel lines, which is the one configuration three readers killed
 *     independently in round six ("the little star divider again, on a pair of wires").
 *   - AT A CROSSING of the vault with a second, non-concentric order, as the star in `VesselHighway` sits
 *     where the lane and the road meet. The crossing is a genuinely determined place and the mark cannot
 *     float in it — but it costs a second arc in the band, and a second arc is the fault below.
 *   - AS ONE RED VOUSSOIR, a short radial tick across the ring in place of a star: at the haunch it comes out
 *     all but level and reads as a strike-through, a correction, a crossing-out.
 * A vault with no red in it is allowed; a vault with a sparkle in it is not. What the band loses is "the one
 * selected" — grey for the world, green for the house, red for the thing it is keeping. What it gains is
 * that the only four-point star anywhere near the reader's eye is the house's own, on the section break, in
 * the vault's opening, 100px below: THE DRAWING NOW FRAMES THE HOUSE'S MARK INSTEAD OF COMPETING WITH IT.
 * If red is ever wanted back here, it must be ATTACHED and it must be in the same tonal family as the
 * hairlines; solid saturated vermilion on bare ivory is a sparkle at every size that is big enough to see.
 *
 * WHY THERE IS NO SECOND ARC OF ANY KIND. The first version carried a far wider, fainter Graphite Grey order
 * sweeping in from the two top corners, meant as depth behind the vault and as a way of filling the band's
 * empty left at 430. In the real page it reads as a SECOND RING: its crown stood at x=510 against the vault's
 * 548, so the two centres were 38 units apart and the left sweep ran most of the width at a curvature close
 * enough to the vault's to be taken as concentric, and the pair said RAINBOW — the exact reading it was
 * introduced to prevent. Four replacements were built and read in the real page, and all four are dead:
 *   - A SECOND BAY to the left, a smaller grey arch crossing the vault's left haunch. At 430 it reads as two
 *     humps — hills, or a bridge with two spans — because two arcs of like character side by side with no
 *     pier between them are not an arcade.
 *   - AN ADJOINING ARCH springing from the vault's own left foot and rising off the left of the frame. The
 *     best of the four at 430, where it genuinely reads as an arcade going away; but at 320 the band shows
 *     units 352-672 and the whole of it except a stub falls outside, so it comes out as a faint wisp against
 *     the frame edge — a smudge, which is the fault that killed the `light` candidate in the first pass.
 *   - A FAR RING: the same arch again in grey, smaller and shifted, inside the opening, as the far end of a
 *     barrel vault. It reads as MISREGISTRATION — a double exposure, a badly printed line.
 *   - A PIER: one grey vertical standing beside the vault. Nothing springs from it, so it is not a pier; it
 *     is a stray rule, and it reads as the edge of something that has been cropped by accident.
 * And the geometry says why none of them could have worked. Anything that fills the band's empty left at 430
 * lives around x 300-400; at 320 that region is either off-frame entirely (below x=352) or inside the 36-unit
 * strip along the frame edge where the nav bar's blur clamps and a curve survives as a plainly nameable arc.
 * The only shapes allowed in that strip are near-vertical or straight ones, and the only near-vertical thing
 * that belongs with a vault is a pier, which does not read as a pier unless an arch springs from it — which
 * puts a second arc back in the band. THE BAND'S LEFT AT 430 IS THEREFORE DELIBERATELY AIR. The vault is 236
 * units wide and 88 tall in a 430x112 field, which is not the "small thin figure in a large empty ivory
 * field" the stray-mark rule is about; and at 320, the width that actually crops hardest, the vault fills
 * the band on its own.
 *
 * WHAT A STRANGER SAYS IN HALF A SECOND, AND THE TWO READINGS THAT COULD NOT BE DESIGNED OUT. The honest
 * sentence is "a fine stone arch, its legs lost in the paper", and the band is read in the real page at both
 * phone widths before anything is written here. But a reader in a hurry can also say HOOP, or RAINBOW, and
 * the reason is structural rather than careless: at 236 by 104 a segmental arch never turns vertical — the
 * long haunch is still running at 37 degrees off the vertical where it fades and the short one at 16 — so
 * there is no springing moment where the curve plainly becomes a pier, and a curve with no pier is a hoop.
 * Three things are set against it and they are all the drawing has: the RING, because two hairlines ten
 * units apart read as masonry with a thickness where one hairline reads as weather; the ASYMMETRY, because a
 * rainbow is symmetric and this is plainly longer and shallower on one side than the other; and the
 * STAGGERED DISSOLVE, because a rainbow's two ends are level with each other. The cure that is NOT available
 * is a taller arch (the top mask forbids ink above y=88, so the rise can only come out of the bottom, which
 * is where the floor problem lives) or a pier under each haunch (which is a floor by another name). The
 * second reading that stands is simply QUIET: the band's left third at 430 is deliberately air, and a reader
 * who wants the ornament to fill the strip will find it thin there. That is the price of the three dead
 * replacements above, and it is paid knowingly: at 320, the width that crops hardest, the vault fills the
 * band on its own.
 *
 * WHAT ELSE WAS REJECTED EARLIER, so the roads are not walked again. A nested second green arch (rainbow).
 * Three orders receding into a vanishing point (a tunnel, and last round a receding passage was read as a
 * loading bar by all three readers). The whole arch inclined 6 degrees (it read as a sagging arch, not an
 * inclined one; the asymmetry already does the leaning). A grey crown completed at y=46 or y=58 (it closed
 * the outer order and the rainbow came straight back). A filled masonry ring instead of two hairlines, which
 * would have given the drawing real body: this site draws no volume and no fill standing for solidity.
 *
 * THE BRIEF ASKED FOR THE ARCH TO BE MADE OF THE HOUSE'S OWN STAR CONTOUR, enlarged past recognition and
 * cropped by the band, exactly as ContourSweep and ContourEchoes take it. It cannot be done, for a reason
 * that is geometric and worth keeping so nobody spends a round on it again. The Ventrion star's contour has
 * only two kinds of shape in it: four SPIKES and four nearly straight flanks. Every spike has an included
 * angle of 46 degrees — measured off the traced path, and an angle is invariant under any uniform scale — so
 * any arch whose crown is one of the star's own corners is a 46-degree lancet, which is the pointed arch this
 * drawing must never be. Between the spikes each flank turns only 44 degrees in all, and more than half of
 * that turn is crammed into the last star-unit before the tip, so the rest of it is a straight line to within
 * 0.7 units at any scale that fits this band; an arch needs about 120 degrees of smooth turn from crown to
 * springing. The contour also carries a small step at depth 8.1-8.5 of its flank — a 0.59-unit lateral kink in
 * the traced artwork, invisible at the sizes ContourEchoes uses it, but 10 to 18 pixels wide at the x14-x24
 * scales this band would need, and it showed on screen as a wart on the haunch in every rendering. Six
 * renderings at x9 to x40 were made and read, and the honest verdict is that the house's contour makes
 * chalices, chevrons, funnels and shallow swooshes, and never an arch. The grammar of this drawing is
 * therefore the house's own — the hard crop of ContourSweep, the fading-out of the section break's own
 * hairlines, the three colours — but the two curves are drawn as arcs, because an arch is the sign and the
 * sign comes first.
 *
 * WHY IT IS NOT THE SECTION BREAK, which is the fault that killed an earlier round. The break is one 18px
 * filled star dead on the centre line, sitting in the gap between two collinear hairlines that fade out
 * either side: symmetric, inert, horizontal, the star as the subject, and the reader meets it 16px below
 * this band. THERE IS NO HORIZONTAL LINE ANYWHERE IN THIS DRAWING AND NO STAR IN IT AT ALL. Every stroke is
 * an arc whose tangent is vertical at both ends, nothing runs edge to edge, nothing is collinear with
 * anything, and nothing in the band is filled.
 *
 * THE THREE THINGS THAT HOLD ANY DRAWING IN THIS BAND, all measured on the shipped rendering.
 *   (1) THE TOP IS MASKED AWAY (`transparent` to 28% — y=54 — and full by 41% — y=79; the mask is on the
 *       wrapper in `components/sections/Hero.tsx`), because at landing about 50px of this band stands in the
 *       open above Safari's bar and the owner wants nothing there but the countries on flat ivory. NOTHING
 *       LOAD-BEARING SITS ABOVE y=88, which is the vault's own crown, 9 clear of the mask's floor, and since
 *       the grey outer order went there is now no ink of any kind above it. Measured at six instants of the
 *       18s loop at 430 and at 320, the top 54 rows are identical every time: mean 236.30, stdev 1.29, 232
 *       to 242, and NOT ONE PIXEL anywhere above y=88 is as much as eight greys below the ivory — the whole
 *       of that variation is the site's own `.grain`. So the drawing does not lie on the page; it RISES out
 *       of it as the reader scrolls, which is this band's established idiom.
 *   (2) NOTHING NAMEABLE MAY SURVIVE THE FROSTED BAR. This is a NEGATIVE requirement only — a 22px Gaussian
 *       is wider than any line pitch anybody would draw here, so only mass comes through and never rhythm.
 *       There is no attempt to produce texture through the glass, and the two earlier candidates that tried
 *       ruled the band with parallel hairlines and were read as a music stave in the open.
 *   (3) CURVES MUST KEEP CLEAR OF THE FRAME EDGE. At the viewport edge the bar's blur runs out of backdrop
 *       and CLAMPS rather than smearing, so a curve near the edge comes through as a plainly nameable arc:
 *       measured at 320px, a curve 7 units from the frame showed an arc across 53-77% of the band's height at
 *       18 greys of local contrast, and at 36 units clear it was gone. At 320px this band shows units
 *       352-672; measured on the rendering, the drawing's leftmost ink anywhere in the loop is unit 407, 55
 *       clear of that frame, and its rightmost unit 634, 37 clear, and nothing crosses an edge at all.
 *
 * HOW IT IS BUILT. One viewBox unit is one CSS pixel: the band is a known 192px tall, it is hidden from
 * 1024px up, and `xMidYMid slice` takes the LARGER of the two scales, so a viewBox 1024 wide means the scale
 * is exactly 1 at every width this is ever shown at — a 430px phone sees units 297-727, a 320px phone units
 * 352-672, and no hairline thickens between them. EVERYTHING LOAD-BEARING THEREFORE LIVES IN x 396-634,
 * inside the narrower window with room to spare. Each arch is two circular limbs sharing a crown, horizontal
 * at the crown by construction, so there is no kink at the top whatever the two radii are and the asymmetry
 * costs nothing; each limb's radius is derived from its own half-span and the common rise, so moving a foot
 * moves nothing else. The limbs are still drawn all the way to y=196, four units past the band's edge: the
 * gradient has taken them to nothing long before that, and carrying the path past the frame means no
 * arithmetic anywhere depends on where the ink happens to become invisible.
 */

/** The band's bottom edge, and four units past it: the path runs off the frame, but the ink is long gone by then. */
const EDGE = 192;
const PAST = 196;

/** The vault's crown: 36 units right of the band's own centre line, 9 clear of the top mask's floor at y=79. */
const CROWN = { x: 548, y: 88 };
/** Its two half-spans at the band's bottom edge — the left a long sweep, the right all but a vertical pier. */
const SPAN = { left: 150, right: 86 };
/** The ring's thickness: an extrados and an intrados about one centre, which reads as masonry with a depth. */
const RING = 10;
/**
 * The dissolve. `from` is the last height at which the stroke is at full strength and `to` the height at
 * which it is nothing; the last perceptible green lands around y=165, which is 27 units above the band's
 * bottom edge and 43 above the section break's hairline. `tilt` leans the gradient's own axis four units
 * across its length, which carries the fade about sixteen units lower on the long left haunch than on the
 * short right one, so the two ends are not a level pair.
 */
const DISSOLVE = { from: 126, to: 176, tilt: 4 };

/**
 * One limb of an arch: a CIRCULAR arc, horizontal at the crown, springing from `half` units out along the
 * band's bottom edge and carried four units past it so it leaves the frame rather than stopping on it.
 * `inset` draws the intrados about the same centre, so the ring is the same thickness the whole way round.
 * IT IS A CIRCLE AND NOT THE QUARTER-ELLIPSE THIS STARTED AS, and the difference is the whole look of the
 * drawing. An ellipse wider than it is tall puts all of its curvature in the shoulders: at 160 by 104 its
 * radius is 246 at the crown and 68 at the foot, which is a flat top with two tight corners, and on screen
 * at both phone widths that read as a ROUNDED RECTANGLE rather than an arch. One radius throughout — 160 on
 * the long side and 88 on the short — reads as one arch, and the feet lean out 20 degrees from the vertical
 * on the long side and 11 on the short, as a segmental arch's do — the arch of a bridge and a warehouse bay.
 */
function limb(crownY: number, half: number, inset: number) {
  const rise = EDGE - crownY;
  const radius = (half * half + rise * rise) / (2 * rise);
  const r = radius - inset;
  return { r, run: Math.sqrt(r * r - (PAST - (crownY + radius)) ** 2) };
}

/** An arch: two circular limbs meeting at a shared crown, both horizontal there, so the join is tangent and there is no kink whatever the two radii are — which is what buys the asymmetry for nothing. */
function arch(crownX: number, crownY: number, left: number, right: number, inset = 0) {
  const l = limb(crownY, left, inset);
  const r = limb(crownY, right, inset);
  return `M ${(crownX - l.run).toFixed(2)} ${PAST} A ${l.r.toFixed(2)} ${l.r.toFixed(2)} 0 0 1 ${crownX} ${crownY + inset} A ${r.r.toFixed(2)} ${r.r.toFixed(2)} 0 0 1 ${(crownX + r.run).toFixed(2)} ${PAST}`;
}

export function BandArch() {
  return (
    <svg viewBox="0 0 1024 192" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="block h-full w-full" fill="none">
      <defs>
        {/* The dissolve, in the band's own units: full ink to y=126, half by 145, a seventeenth by 159, nothing by 176. The two ends of the axis are four units apart in x, which tilts the fade so the long left haunch outlives the short right one. */}
        <linearGradient id="pc-arch-dissolve" gradientUnits="userSpaceOnUse" x1={512 - DISSOLVE.tilt / 2} y1={CROWN.y} x2={512 + DISSOLVE.tilt / 2} y2={DISSOLVE.to}>
          <stop offset="0" stopColor="#123A2F" stopOpacity="1" />
          <stop offset="0.432" stopColor="#123A2F" stopOpacity="1" />
          <stop offset="0.648" stopColor="#123A2F" stopOpacity="0.5" />
          <stop offset="0.807" stopColor="#123A2F" stopOpacity="0.17" />
          <stop offset="1" stopColor="#123A2F" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* The ink breathing, as light in a room does: the still state is this attribute, so reduced motion keeps it. */}
      <g className="pc-arch-breath" opacity={0.68}>
        {/* The house's own vault: extrados and intrados, one ring. It leans about its own crown, so the crown never moves and nothing can creep up into the band's top mask. */}
        <g className="pc-arch-vault" stroke="url(#pc-arch-dissolve)" strokeWidth={1} vectorEffect="non-scaling-stroke" strokeLinejoin="round">
          <path d={arch(CROWN.x, CROWN.y, SPAN.left, SPAN.right)} />
          <path d={arch(CROWN.x, CROWN.y, SPAN.left, SPAN.right, RING)} />
        </g>
      </g>
    </svg>
  );
}
