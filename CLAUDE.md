# Ventrion website — project brief for Claude

Single-page site for Ventrion (independent trade facilitation, Eastern Province, KSA), plus a
client portal and an in-house Staff Portal. Next.js 16 (app router, Turbopack), React 19,
TypeScript, Tailwind v4, GSAP + Lenis, three.js / react-three-fiber for the globe.

## Working routine (every round)
1. Edit, then `npm run build` (must pass).
2. QA with Playwright screenshots, desktop 1440×900 and phone (iPhone 13); check
   `document.documentElement.scrollWidth === innerWidth` (no sideways overflow on phones).
   Playwright and Chromium are preinstalled: run scripts with `NODE_PATH=$(npm root -g)`;
   never run `playwright install`. Restart the server with `pkill -f next-server` first.
3. Commit (no model names in commits), push to the working branch given in the session.
4. Vercel: the push builds a preview; promote it with a production redeploy
   (team `team_NS8JU0bbtfE0LYO6ZpCwLend`, project `prj_SbVnSyM6Dr1Xf60dhslygDhoNou1`),
   then confirm it is READY. Live: https://ventrion.sa (www.ventrion.sa redirects to it; DNS at Sahara:
   A @ 216.198.79.1 and 64.29.17.1, CNAME www to Vercel; MX records untouched). Also https://website-ventrion.vercel.app
5. Report briefly in plain language, with screenshots.

## Rules
- The repository is PUBLIC. Never put client names, counterparties, IDs or deal data in
  code, comments or commits. Real records live in Vercel environment variables:
  `CONTROL_DATA` (Staff Portal profiles), `CLIENT_REGISTRY` / `CLIENT_REGISTRY_<NAME>`
  (client portal, keyed by SHA-256 fingerprint of the Client ID), `CLIENT_EDITS` (small corrections
  laid over a record: a field set, or removed with null; trades keyed by ref; see `lib/client-registry.ts`;
  further `CLIENT_EDITS_<NAME>` variables are laid on after it, e.g. `CLIENT_EDITS_WELCOME` holds a personal first-visit
  welcome with its `signature`, so a new correction never retypes the existing ones),
  `CONTROL_SECRET`. Edit them with the Vercel tools; never decrypt values unless asked. The registry
  values are too large to read back whole through the tools, so make small changes in `CLIENT_EDITS`
  rather than retyping a record (a retyped logo was corrupted once). Better still, for anything about a
  counterparty on a client's dashboard, do not touch the variables at all: the Staff Portal now edits
  those itself (see Staff Portal below), and its edits are laid on after `CLIENT_EDITS`, so a correction
  made here would be overruled by one made there.
- Creating paid resources (databases, storage) in the Vercel account needs the owner's OK.
- Public site copy: no commodity names (except the trades named in "Our Relationships", the owner's choice); say "principal traders", "offtakers", "distributors" or "associates" rather than "clients" wherever possible; no "connect/introduce" (say "facilitate"); no
  "call" (say "meeting"; phone buttons read "Arrange a meeting"); never "cannot" about
  Ventrion; no "as peers"; no "partner" next to due diligence; no logistics claims.
  The client portal title is "Track your investment" (the owner's choice; Manrope with "investment." in Cormorant italic, Ventrion Red).
- Keep the repo's own formatting (long lines); do not run Prettier on files.
- Palette (the owner's three colours): Ventrion Green #123A2F (emblem, main headings, dark panels; tokens `ivory`, `mark`),
  Ventrion Red #B32638 (primary buttons and the selected market dot; token `--color-burgundy`, historical name), Graphite Grey
  #626A67 (map routes, diagram labels, secondary text; token `grey`, `mist`; a lighter tint for divider lines, `line`). Page
  ink #f4f0e6. Red bands #600d19→#ba293d; green bands #0a241d→#1d5141. Emphasised words, as the owner set them: the hero headline "Creating opportunities." in ivory and "In every direction." in celadon italic #a8ddc4 (token `celadon`, the owner's choice, settled after a long round of trials).
  Two of the owner's own colour were tried on the hero and taken off: the deep #657f7f (token `verdigris`) sank into the photographs, being a MID tone where every other hero word is
  light, and carrying it took a six-layer halo plus a deeper phone veil to reach only 3.2:1; #b2dede (token `verdigris-light`, the same hue at headline brightness) measured well at
  7.1:1 but the owner preferred celadon. Both tokens are kept. The line still carries `.verdigris-on-photo` in `app/globals.css`, four concentric near-black text-shadows out to 36px,
  which seat it on the bright grounds (the glass towers, the lit warehouse); every layer is concentric because offsets lean the ink downward and the halo starts to read as a drop
  shadow laid on the picture rather than as the picture being darker near the letters. The closing's "counterparties" and "to them" take the same colour and the same halo.
  The deep #657f7f stays on the FOOTER, where the ground is the page ivory and a light colour would measure 1.2 to 1.3:1 and vanish.
  Champagne #f6dcb0 came before all of it and
  stands on elsewhere. The house green-tint #96d0b9 is pitched for small emphasised words and its hairlines sink into the pale
  sky of the glass-towers slide at headline size; the red trial used token `burgundy-bright` #e04a5f; above it the signature mark (the small ivory star with a fine
  rule running out), beneath it the corporate line "An independent trade facilitation house in Saudi Arabia, for principal
  traders, offtakers and distributors worldwide." (the red tag is gone; never "serving" next to "principal", the owner finds it servile); in the red and green bands the text is ivory and the emphasised words grey (titles such as
  "How we see it" and "What sets us apart" white-ish, ivory at 75%); Our industries is set as the commitments are (`PhotoPrinciple`: the photograph fading into the page, the
  eyebrow and heading in green, "create opportunities." in wine, the claim in the owner's words, two paragraphs, plain, the second opening "Millions of tons"); "Our reach":
  "Global growth." and "Expanded possibilities." each on one line, the second indented from 640px to start at the first line's midpoint, and the staggered
  pair measured as one block and stood on the centre line (`sm:mx-auto sm:w-fit`); its label is centred, as 01, 03, 04 and 05 are (`Eyebrow align="center"`); on photographs the emphasised words are ivory (the owner found the dark red unreadable there), except the hero headline
  (above) and the closing (one ivory, below): industry cards with the numbers 01/02 in ivory, the key words ("Chemical", "Fertilizer") in ivory italic, only their dashes in
  Ventrion Red, each name on one line on phones; Contact "directly" ivory italic; the closing is set in ivory with "counterparties" and "to them" in celadon, the hero headline's colour, carrying the same
  `.verdigris-on-photo` halo. They were #b2dede before that, the deep verdigris before that, marked by the italic alone before that, and the
  sulphur yellow #e9d45e they carried earliest is kept as the token `sulphur`. Where other emphasised words sit
  on photos or the red bands they take lighter tints of the same colours (green-tint #96d0b9, grey-tint #cfdad6, red-tint
  #f8a8a7) so they stay readable; "In every direction." in the footer is the deep verdigris #657f7f, 3.8:1 on the page ivory. It is not used in the phone
  menu, whose glass is only part ivory (2.0:1 over a photograph), so the menu's slogan keeps the wine. Other italic emphasis on ivory in wine #841424
  (token `damson`, historical). Every action-colour value lives in `app/globals.css` tokens plus `lib/palette.ts` (ACCENT, for
  SVG attributes). A green-and-purple trial exists as a preview (damson #6b478c actions, bands #332149→#684687).

## Map of the code
- Sections: `components/sections/*` (Hero, Introduction, Network = "Our reach" with the
  map, MissionVision, Values = "Our commitment", Contact, Closing). Copy in `lib/content.ts`.
- About us: heading, paragraph and the promise on a call-out card (`components/ui/Callout.tsx`); no diagram and no emblem behind the heading.
  It opens higher than it did, at the owner's request (the gap between the section break and the "01 About us" label was 56px on phones and 96 on desktop). The section break now stands
  halfway between the photograph and that label: the section's top padding and the label's top margin are the same `clamp(1rem,3.7vw,3.4rem)`, 16px either side on phones and 53 on
  desktop, which centres it without changing the total space. The hero is untouched by any of it and still overhangs the first screen.
- Header (`components/layout/Navigation.tsx`, `.liquid-glass*` in `app/globals.css`): liquid glass with no rim lines top or bottom. Phones: 52px
  throughout, the lock-up a star of 28px beside a wordmark of 92px, and it stays put as the page scrolls (a fade-on-scroll was tried and taken out); from 1024px 64px over the hero and 56px scrolled. The logo link is a flex box so
  the lock-up centres exactly (an inline link left it 4px high), level with the key, the menu and the nav links; the wordmark has an explicit width
  and height and overflow visible (Safari trimmed the foot of the "O"). From 1024px the lock-up is set to the hero's own star and
  hairline (`lg:pl-[calc(0.5rem+0.72vw)]`, the hero copy's own inset), so the two stars stand on one line, measured at 0.0px apart. At every width the glass takes its colour from whatever passes under it, as glass does (the owner found the old
  bar read as a green slab over the ivory): over the page it is the page's own ivory at 68%, blurred 22px and saturated 1.9, so it all but disappears
  over the ivory and only frosts what goes beneath, the lettering Ventrion Green as it is on phones; over the photographs and the three coloured bands it only
  BLURS: no veil and no dimming. A 42% Ventrion Green tint was tried and read as a green band over the hero; a neutral near-black veil at 34% replaced it and the owner found that a dark
  tint too, which it measurably was — it took up to 36% of the light out of the photograph passing under it. Blur and a little saturation leave the picture as bright as it was, and the
  ivory lettering never needed the help: 11.9:1 over the brightest ground on the site, and 5.3:1 at worst across twenty-five scroll positions on a phone. Those grounds carry
  `data-nav-dark` (hero stage, the About and Mission red bands, the green band of Our reach, Contact's photograph, Closing) and an IntersectionObserver
  watching a 1px band 30px down the bar switches between the two, both ways over 700ms. Measured 5.2:1 or better in both states, lettering and glass;
  a 68% ivory veil is what the green needs over the darkest corner of a photograph.
  Clear glass over the hero before the page scrolls (and on pages with no hero, the legal pages, the frosted glass from the start);
  the desktop menu is set in small tracked capitals in Manrope 500 (the section labels' family, beside the wordmark's geometric caps: 11px,
  0.15em; 11.5px, 0.18em from 1280px), chosen by a judged comparison with the serif options;
  phones take the same two states (a milky page-colour veil was tried below 1024px and taken out: over the hero it read as an ivory band laid across the
  top of the photograph, which the owner wanted unbroken; measured 7.4:1 or better on a phone at every scroll position). The hero section's own ground is
  the photograph's dark green rather than the page ivory, so no load, rubber-band or sub-pixel seam can show ivory above the picture on an iPhone. The STAGE, not the section, carries the
  height — `max(100lvh,100dvh)` plus the bottom safe area — so the picture ends at the edge of the screen on a flat display and runs the safe area's own ~34px past it on a notched iPhone,
  which is what keeps the ivory section out from under Safari's floating toolbar. A further 2rem of overhang was added on top of that when the owner first saw the ivory on a 13 Pro Max,
  first as a flat strip of the photograph's dark below the stage (which read as a blank green band and was taken out) and then by growing the stage so the picture filled it; the owner then
  asked for that extra overhang to go, so only the safe area's own cover is left. If the ivory ever shows again at the foot on a notched iPhone, this is the thing to put back.
  The regions take the same `env(safe-area-inset-bottom)` in their own padding, so they stand 40px off the foot of the screen either way. `html` carries no background of its own: it was Ventrion Green, and the owner asked for the green behind the page to go. With nothing there the canvas
  takes the body's, so what Safari shows above the top and below the foot when the page is pulled past its edges is the page's own ivory. (The other green a phone shows at the very top is
  `themeColor` in `app/layout.tsx`, #123b30, which tints Safari's own chrome rather than the page.) The hero's regions ("Middle East | Asia | Central Asia", the owner's order)
  stand BELOW the photograph, on the page's own ivory, set in Ventrion Green as the page is. They were on the picture once so it could fill the screen; the owner asked for them outside it,
  then for the band to be the site's ivory rather than a dark one, so the ivory now runs unbroken from the foot of the photograph through to About us. The two outer names
  sit in equal columns either side of "Asia" from 640px, so "Asia" is on the centre line, and the band carries `env(safe-area-inset-bottom)` in its padding so they clear the home indicator.
  The SECTION's height is `min-h-[calc(100svh_+_12rem)]` with `pb-[12rem]` (`lg:min-h-[100svh] lg:pb-0`), and that deliberate dumbness is the point. `100svh` is the screen with Safari's bar
  showing, so the photograph and the countries fill what the eye sees at landing; below the countries the hero carries 12rem of its OWN ivory, which is what the bar floats over, so About us
  is off the screen whether the bar is there or not. The 12rem is added to the min-height as well as taken as padding because box-sizing is border-box — without that the band eats into the
  picture instead of hanging below it, which measured as the countries sitting 45px above the fold. It was 8rem first and that was NOT enough on the owner's 17 Pro Max, the largest iPhone
  on the newest Safari: the band has to cover the bar AND the home indicator, which together are more than 128px, and on that phone nothing in CSS reports anything but the visible height,
  so the band is the only cover there is. 12rem clears the widest case — a 113px expanded bar plus a 34px indicator — by 45px. Deepening this number is the ONLY lever here; raise it in
  both places and change nothing else. Verified on an SE, a 13 mini, a 13, a 14 Pro and a 13/15/16/17 Pro Max, bar out and bar
  gone: the band's foot lands exactly on the fold and the section break's star is off the canvas in every case.
  THREE cleverer versions were built and taken out, and the history is here so nobody builds a fourth. (1) `max(100lvh,100dvh)` put the countries below the fold, so a padding of
  `100lvh - 100svh + 2.5rem + env(safe-area-inset-bottom)` lifted them — two STATIC units, so it stayed behind as a ~200px dead band once scrolled, which the owner saw. (2) Plain `100dvh`
  killed that but ended the hero exactly at the bar, and since the bar FLOATS over a canvas that is still painted beneath it, and is TRANSLUCENT, the star and the "01 About us" line showed
  through and below it. Doubling `calc(100lvh - 100dvh)` did not help either. (3) A script measured `visualViewport` and `screen.height` in the document head and wrote the numbers as
  custom properties. All three failed or were refused, and the reason is one fact worth keeping: on the owner's iPhone the layout viewport does NOT widen to include what the bar covers, so
  `clientHeight`, `svh`, `lvh` and `dvh` all report the same visible height and every difference between them comes out as ZERO. Nothing in CSS can see that bar. The owner's instruction
  after the third attempt was to stop doing arithmetic and just hang an ivory band inside the hero below the countries, which is what the 8rem is. Do not reintroduce a difference between
  viewport units here, and do not add JavaScript to measure the viewport. If the band ever needs to be deeper, raise the 8rem in both places and nothing else.
  THE BAND IS NOT EMPTY. It holds THE SEAT (`components/brand/BandSeat.tsx`), laid OVER the padding rather than inside it — an absolutely positioned `max-lg:block`
  box on the section's bottom edge — so nothing in it can disturb the height above, which took four attempts to settle. It is NOT A DRAWING: it is the house's own
  seat set as real type, "Eastern Province" on one line and "of *Saudi Arabia*" on the next, Cormorant at weight 300 (clamp 1.7rem to 2.25rem), 0.024em of tracking,
  Ventrion Green, no full stop, the place italic and the connective roman as every emphasis on this site is. The second line is indented to start at the FIRST line's
  midpoint ("Eastern Province" measures 6.92em, so `padding-left: 3.46em`) and the staggered pair, measured as one block (`width: max-content`), stands on the centre
  line of the page — the identical rule "Our reach" is set by. The words are already public copy, under Location at Contact; the only liberty is the comma turned
  into "of", because region-comma-country stacked is the shape of an envelope. The owner picks the final wording and nothing else moves if he changes the two strings.
  WHY IT IS TYPE AND NOT A DRAWING, which is the most important thing on this page. TEN ORNAMENTS WERE REFUSED IN THIS BAND, and the history is here so nobody builds
  an eleventh. (1) A consul's register, a ruled leaf whose entries were drawn as pseudo-cursive strokes spelling nothing. The owner: "How about something else that
  doesn't look like just gibberish writing but still PC". (2) The same leaf stripped to one signature — read as a scrawl, an EKG trace and a credit-card signature
  strip. (3) A split tally — a ruler, a chart axis, a barcode, a spectrogram. (4) A counterpart cut — "Zip. That is what I said out loud before I read anything."
  (5) A counter-seal, two rules lapping past each other with the star pressed across the lap. THAT ONE SHIPPED, and the owner saw it on his phone on the live site
  and said: "What's this? Nah I don't like this design. Come up with something more privy consul animated." (6) Four animated candidates built against that — a
  press, a passage, a fold and a harbour — all four judged unshippable by three independent readers, with "that's a loading bar" said by all three about the passage.
  (7) A merchant's steelyard, a hung unequal-arm balance with the house's mark as the poise, which the owner rejected with: "No I don't Iike this design. Think more
  ventrion as 'privy consul'. But then make it alive and welcomingly professional and elite in its design and conveyance. Think semiotically." (8) Three semiotic
  answers — a light past an edge, a parted line with the mark beside it, and a low segmental vault. (9) The vault revised, an arcade of unequal bays, and a hanging
  lamp. (10) The house's own name blind-embossed into the paper.
  EVERY ONE OF THE TEN, SHOWN COLD TO FIVE INDEPENDENT READERS IN THE REAL PAGE, EARNED A UNANIMOUS WRONG NOUN INSIDE HALF A SECOND. In order: "the little star
  divider again, on a pair of wires", "a compass rose clipped over a crimp", "the section break with a wobble", "that's a loading bar", "is that a pencil? No, a
  submarine", "Zip", "a music stave", "a seesaw with a weight sliding on it", "a rainbow", "three headstones", "a Ramadan lantern", "did that not load?". Each round
  fixed the last round's noun and bought a new one. THAT IS NOT A RUN OF UNLUCKY DRAWINGS; IT IS A PROPERTY OF THE PROBLEM. A small abstract figure in hairlines,
  alone in a large pale field at phone size, is read by pattern-match to the nearest familiar silhouette, and there is always a nearest silhouette — refining the
  figure only changes which one. Type is the one material in the house's kit that cannot be mis-named, because it says what it says. DO NOT PUT A DRAWING BACK HERE.
  THE SCORES, out of 500 across five readers (a brand director, a stand-in for the owner, a semiotician, a product designer, a typographer) on the owner's four
  words: the seat 388, AN EMPTY BAND 311, the arcade 204, the blind stamp 192; and 5 of 5 named the seat as the one to ship. The round before: the vault 297, an
  empty band 292, the arcade 287, the lamp 187. AN EMPTY BAND IS ALWAYS THE CONTROL AND IT BEATS A BAD ORNAMENT EVERY TIME — it came second of five twice, and first
  for one reader. Anything proposed for this band must be measured against clean paper first.
  THE OLDEST RULE, from the very first death: NO SIMULATED WRITING — no drawn pseudo-letters, no fake script, no squiggle standing for a word. That sentence has
  always carried its own exception, written in the hero and unused for ten rounds: if words are ever wanted here they must be real type, really set, saying something
  true. The seat is that exception taken up, which is why it is not a contradiction.
  THE SECOND RULE, which cost a whole round: THE HOUSE'S STAR MAY NOT SIT ON A HORIZONTAL RULE IN THIS BAND, and a LOOSE FOUR-POINT STAR ANYWHERE ON THIS IVORY
  READS AS THE "AI GENERATED" SPARKLE — five readers out of five, in the brand's own red, which is worse. The reader meets the real section break (`components/ui/
  Ornament.tsx`, one 18px star between two collinear hairlines) 24.5px below this band, so any star laid on, between or over long level lines tells him he has seen
  the same mark twice, and the bigger it is the worse it reads: the shipped counter-seal's star was 72px, four times the break's. There is now no star and no rule
  of any kind in the band. A THIRD RULE, from round six: NO GROUND. A stroke that ends anywhere near the band's foot is joined by the eye to the break's hairline
  and the figure acquires a floor, which is how the counter-seal failed. The seat has no stroke at all: its lowest ink is 42px above the band's foot and 66px clear
  of that rule, and type sits on a baseline, which no reader confuses with support.
  AND THE THING IT MUST NOT BECOME: A FOURTH STACKED LABEL. The reader already meets three rows of small tracked centred capitals in this column — the three region
  names above, and "01" and "ABOUT US" below. Four differences in KIND keep the seat off that stack, and every one is load-bearing: it is twice the size of any label
  near it (its cap height alone exceeds the whole of "ABOUT US"); it is MIXED CASE in the display serif where every label is uppercase Manrope or Source Serif; its
  tracking is 0.024em against their 0.16em and 0.28em (at 0 it reads as a heading, at 0.05em as a tracked title — tracking IS the label idiom here); and it is NOT
  CENTRED as a line, only as a block, so the pair runs across the band as a diagonal.
  IT DOES NOT MOVE, AND THAT IS DELIBERATE. Every one of the ten refused figures moved, and the movement is precisely what let a reader assign a mechanism and then
  name it. Type may not animate as type — fade, type-on, slide and shimmer are all interface idioms and three of them are loading states, and a fine hairline
  breathing beside a line of words is a blinking caret. The only motion is the band's own: the top is MASKED AWAY (`transparent` to 28%, full by 41%), because the
  compact bar leaves about 50px of this band in the open at landing and the owner wants nothing there but the countries on the ivory, so the seat RISES out of the
  page as the reader scrolls rather than lying on it. Measured on the shipped setting at 320, 390 and 430: the top 54 rows are mean 235.97, stdev 1.0, spread 7
  greys — the page's own ivory and the site's `.grain` and nothing else, identical at every instant by construction. Nothing sits above y=88. `prefers-reduced-
  motion` changes the band by exactly 0 pixels.
  TWO MEASURED CONSTRAINTS SURVIVE FROM THE DRAWING ROUNDS, in case anything is ever added here. (1) NOTHING NAMEABLE MAY SURVIVE THE FROSTED BAR, and this is a
  NEGATIVE requirement only — a 22px Gaussian is wider than any line pitch you would draw, so only mass comes through, never rhythm; chasing texture through the
  glass is what made two candidates rule the band with hairlines, which two judges then read as a music stave in the open. (2) CURVES MUST KEEP CLEAR OF THE FRAME
  EDGE: at the viewport edge the bar's blur runs out of backdrop and CLAMPS instead of smearing, so a curve near the edge comes through as a plainly nameable arc —
  measured at 320px, a ring whose edge sat 7 units from the frame showed an arc spanning 53-77% of the band's height at 18 greys of local contrast, and at 36 units
  clear it was gone. The seat has no curve in it at all and stands 32px clear of both trims at 320, so neither constraint bites.
  One happy side effect: `svh` is static, so the hero no longer resizes at all as the bar slides — the page below it does not shift, which earlier versions all did by about 103px.
  The photograph takes about 91% of the screen at
  every size, the band the rest, and the slide dots stay on the picture. The corporate line runs to
  `sm:max-w-[38rem]` at full ivory over a double shadow, and the veil beneath it is a little deeper than it was, so it reads over every slide. The TOP of that veil was 74% on phones and
  62% on wide screens, and read as a flat green band laid across the top of the photograph — the owner saw it twice and it was not the canvas, which is a separate green that was taken out
  first and did not help. It is 44% on phones now and a whisper on wide screens, so the picture runs up behind the bar. Taking it to nothing broke the lit warehouse slide, where a pale
  ceiling sits right under the bar (2.5:1), so the nav LETTERING carries its own shade there instead — a text-shadow and a matching drop-shadow on the marks, in the `nav-on-dark` and
  `nav-on-photo` states. Measured against the ground right at the glyphs: 6.1:1 at worst on that slide, 9.2 to 13.9:1 elsewhere, and 5.3:1 across twenty-five scroll positions.
  On phones the slideshow opens on the sulphur ship, then the vessel highway (two container ships passing under a road bridge, seen from above;
  the owner's chosen edit of the photograph, which replaced an earlier, smaller copy of the same scene), then the glass towers and the warehouse. The building-facade film was removed from
  wide screens at the owner's request, leaving the water tower, the sulphur port, the glass towers and the city film; the Kingdom Centre and the
  aerial sulphur-yard slides went earlier. The warehouse photograph was cropped to its top 70% (1430x1400) to lose the empty foreground floor the owner saw; at that aspect the
  phone stage shows its full height and crops the sides, so a vertical `position` no longer moves it and the slide is set `object-center`. Measured on it after the crop: nav
  lettering 5.2:1 at worst, the ivory headline 5.6:1, the corporate line 3.8:1, the celadon line 3.0:1 against the brightest tenth of the ground right at the glyphs.
- Mission, Vision & Values: the mission and the vision stand in two columns, each a drawing, a label, the statement and a pearl call-out card.
  The vision's drawing is `components/sections/vision/VesselHighway.tsx`, after the owner's photograph: two laden vessels holding a lane seen from
  above, a road crossing over them with lorries running its deck, and the Ventrion star where the lane and the road meet. The vessels only breathe
  on the swell, so the photograph's composition holds at every moment; the lorries do the running (`.vh-*` in `app/globals.css`, still for reduced
  motion). It replaced the turning globe (`EmblemGlobe`, in the history if it is ever wanted back). Both pearl cards hold two lines and stand the
  same size from 1152px up: the card fills its column from 1024px and its line is set to `lg:text-[clamp(0.95rem,1.3vw,1.35rem)]`.
  From 1024px the statements are held to a common `lg:min-h-[6.9em]` (six lines at their 1.15 leading; the mission runs to four and the vision to
  six at every width, the measure being set in ch), so the two cards start on the same line (the owner asked for the mission's to come down to the
  vision's). Do not put that minimum on the values statement below them, which is one line.
- Our commitment: its heading takes a line to each sentence from 1024px ("Every counterpart vetted." / "Every meeting in confidence." /
  "*Every commitment kept.*", each a `lg:block` on a heading whose measure is released with `lg:max-w-none`); below that the three run on and balance.
  Each block is set as Our industries is, its name as the small label (`Eyebrow`) and a heading sentence beneath (`PhotoPrinciple`
  `before`): "Our relationships" / "Built on *trust and discretion.*" then the lead and body; "The Ventrion standard" (was "Quality over quantity") /
  "Quality runs through *everything we facilitate*: the product, the people and the process." (a heading over 60 characters takes `PRINCIPLE_TITLE_LONG`,
  the same face a step smaller on a wider measure); "Due diligence" / "Applied to every party, *without exception.*". Where the copy stands on the right of the photograph (the relationships and the
  due diligence) its column is `xl:w-[clamp(22rem,calc(50%-16vw),34%)]`, so its left edge falls at 66% of the window at any width and its words keep
  clear of the picture: the page colour's wedge is measured on the photograph, which runs edge to edge, while the copy is measured on the shell, which
  stops at 1680px, so a plain percentage drifts off the wedge as the screen widens.
- Every numbered section (and Our industries) opens with the section break `components/ui/Ornament.tsx` (the star between hairlines;
  `light` on dark grounds). The hero copy drifts on scroll but never fades (the buttons stay solid). The PHOTOGRAPHS do not move at all: a scrubbed `yPercent`/`scale` on the media
  layer and an ambient Ken Burns loop (`.hero-drift`, 30s scale(1) to scale(1.08)) both ran on them and the owner felt the pair as stutter, since either repaints a full-screen
  layer on every frame. Both are gone, with the promoted compositing layer (`will-change-transform`) that went with them; only the copy drifts, which is small and cheap. The
  client portal's `.emblem-window-drift` had been sharing the hero's keyframes and now has its own.
- The hero's two buttons are "About us" (outlined, to `#about`) and "Our reach" (the action colour, to `#reach`). The action button is the larger of the two, at the owner's
  request: its lettering stays the size of its neighbour's so the pair still reads as one set, and the extra size is carried by the padding and by an arrow set at 1.8em
  (199x61 against 129x50). Side by side they are centred on each other, not top-aligned. On phones they are lifted clear of the floor of the copy column
  (`max-sm:[@media(min-height:800px)]:mb-[14svh]`, raised from 11 at the owner's request); the lift needs an 800px-tall screen because below that — the iPhone SE, or a Pro Max with
  Safari's toolbar out — there is no room for it once the regions have their own band, and the countries go under the fold; the lift is held back on short phones, where the iPhone SE has no room for it and the regions would go under the fold. The second one
  used to ask for the meeting; the owner found that odd at the top of the page, so the hero now invites rather than asks and the meeting
  is offered where it is earned — at Contact, and in the header throughout. "Arrange a meeting" remains the phone buttons' label (`lib/site.ts`).
- The phone menu (`components/layout/MobileMenu.tsx`) is the same glass as the bar: the page's own ivory at 72% over a 30px blur
  (`.menu-glass`), so the photograph beneath reads as colour and movement rather than as a picture. It was a solid ivory sheet; the
  owner asked for glassmorphism. Its secondary type is Ventrion Green at reduced strength rather than Graphite Grey, which is pitched
  for ivory grounds and fell to 2.9:1 on glass over a photograph: numerals and notes at 90%, the arrows at 70%. Measured over the hero
  photographs, the red band and the page: headings 6.5:1 or better, numerals 5.3:1, arrows 3.5:1.
- Call-out cards with `spine` carry the Ventrion spine down the left edge: ivory star outlines (`SpineStrip`, `components/brand/spine-paths.ts`)
  on a solid strip of Ventrion Red (`.vcard-spine` in `app/globals.css`).
- Map: `components/sections/network/NetworkMap.tsx` (flat map; opens on the world, zooms into the network when in view;
  Ventrion emblem on Saudi Arabia, routes between markets in `lib/content.ts` MARKETS).
- Client portal: `components/portal/*`, `lib/client-portal.ts`, `lib/client-registry.ts`,
  `app/api/portal/*` (incl. `expedite`). Light by default. Dressed with the emblem elements in
  `components/brand/Emblem.tsx` (cropped corners on the sign-in, no star; seal ring, watermark,
  patterned stage band, signature seam and edge peeks on the dashboard; contour sweep and echoes on the
  closing band; embossed frame on the welcome; cropped corners on the meeting sheet and empty states).
  The counts and the stage band filter the trades. New IDs (digits only, e.g. VNR-1234-5678-4821; VNR prefilled, dashes automatic in the portal): `node scripts/client-id.mjs new "Name" [--ends 4821]`.
- Staff Portal (`/control`): `components/control/*`, `lib/control/*`, `app/api/control/*`.
  PROFILE edits (Active / Prospective / On the radar) are kept per device (localStorage). Documents and
  expedite requests use a private Vercel Blob store (`BLOB_READ_WRITE_TOKEN`); without it those features
  say so.
  COUNTERPARTY edits are not: every trade on a client's dashboard carries an "Edit" button and a
  Shown / Hidden switch (`components/control/TradeEditor.tsx`, `app/api/control/trade/route.ts`,
  `lib/control/trade-edits.ts`). They are kept in the same blob store, at `control/trade-edits.json`, and
  laid over the registry on every read AFTER the `CLIENT_EDITS` variables, so the portal always wins over
  a hand-written correction. They are shared: every staff member on every device sees them, and so does
  the client, at once. Without the store the switch and the button are not shown at all.
  WHAT IS SAVED IS A SHORT LIST OF DIFFERENCES from the registry's own version, never a copy of the
  record — a retyped record was corrupted once — and the list prunes itself: a field typed back to what
  the registry says stops being an edit, so a trade put back by hand ends up as clean as one reset with
  "Put back as it was", and the file empties to `{}` when nothing is being laid over anything. An emptied
  box REMOVES that line (saved as `null`), so the client's card loses it entirely rather than showing a
  blank. Before anything is saved the patched trade is checked against the registry's own schema, so a
  bad edit cannot break a record; the panel names the box that is wrong.
  HIDDEN means hidden from the CLIENT, not from staff: the trade stays on the Staff Portal with a dashed
  gold border and "Not in the client's portal", and is dropped from the client's view in
  `clientView` — after the references are settled, so their counts, stage band and documents are all
  worked out from what is left. Its meeting and expedite requests are refused and its document links stop
  working, so a hidden trade leaves no trace.
  The logo, the supporting documents, the product SPECIFICATIONS and the movement log are deliberately
  NOT editable here: the first two have their own uploads on the card, and the specifications are the one
  thing a client may hold Ventrion to, so they stay in the registry. Product NAMES can be changed, and a
  product that keeps its name keeps its specification with it.
