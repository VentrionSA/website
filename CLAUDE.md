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
  rather than retyping a record (a retyped logo was corrupted once).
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
  The SECTION's height is MEASURED IN JAVASCRIPT, not inferred from viewport units. `dvh` and `lvh` are supposed to be exactly the two numbers this needs — what the eye can see, and what
  Safari paints behind its floating bar — and on the owner's phone they are not: TWO rounds of CSS arithmetic against them shipped and both left About us showing, after which the owner
  said to stop trying to make it adapt and size it manually. A script in the document head (`HERO_METRICS` in `app/layout.tsx`, which runs before the first paint) writes
  `--hero-visible` from `visualViewport.height` and `--hero-overhang` from the gap between that and the canvas; `app/globals.css` builds `--hero-box` and `--hero-pad` from them and the
  section takes `min-h-[var(--hero-box)] pb-[var(--hero-pad)]`. Under border-box the min-height less the padding is exactly the visible height, so the photograph and the band land at the
  fold, and everything the bar covers — or shows THROUGH itself, the bar being translucent, which is how the owner could see the section break's star — is the hero's own ivory rather
  than About us. The overhang is DOUBLED, so About us clears the canvas by a whole bar (measured 116 to 197px) rather than by the 16px About us's own top padding allows; it still costs
  nothing, because the overhang is 0 when the bar is gone. Three details carry the script and must not be lost: the canvas comes from `window.screen.height`, because on iOS the layout
  viewport does NOT widen to include what the bar covers (`document.documentElement.clientHeight` equals the visible height, which is the whole reason the CSS units read the same);
  that screen heuristic is gated on `(pointer: coarse)` AND a bar-sized gap, because a desktop browser's chrome never slides away, so a narrow, tall desktop window would otherwise take a
  PERMANENT gap below the countries — the exact regression that was reverted once; and it holds its last values while `visualViewport.scale` is off 1, because pinch-zoom halves the
  reported height and would otherwise collapse the hero. It writes nothing from 1024px up. Values are only written when a number actually changed, coalesced into a frame, and the
  visual viewport's `scroll` event is deliberately not listened to: the bar slides mid-scroll, and restyling the root on every frame is felt as stutter. With JavaScript off the CSS
  fallback in `:root` is the old `100dvh` / `calc(100lvh - 100dvh)` pair, which gives a full-height hero with the countries at its foot. Verified on an SE, a 13 mini, a 13, a 14 Pro and
  a 13/15/16/17 Pro Max, in both bar states, plus desktop and two narrow desktop windows. Three heights have now been tried here and the difference between them is one
  unit. `max(100lvh,100dvh)` put the countries below the fold at landing, so a bottom padding of `100lvh - 100svh + 2.5rem + env(safe-area-inset-bottom)` was added to lift them — two
  STATIC units, so the padding stayed behind as a dead band of around 200px once the page was scrolled, which the owner saw. Plain `100dvh` killed that, but then the hero ended exactly
  at the toolbar, and since the toolbar FLOATS over a canvas that is still `100lvh` tall, the section break and the "01 About us" line showed in the strip around and below the pill —
  which the owner saw on a Pro Max. The present form is a difference against a LIVE unit, so it is the toolbar's own height while the toolbar is there and 0px the moment it goes:
  measured 103px at landing and 0px scrolled, with 0px between the band's foot and About us once the bar is gone. One cost is worth knowing: the hero's height changes by about 103px as
  the bar slides, so what is below it shifts by that much. That is not new — a `100dvh` hero shifted by the same amount, in the opposite direction — and in practice the bar collapses on
  the first downward flick, while the hero still fills the screen and there is nothing below it to see move. At a single toolbar's overhang the clearance was thin — About us's own `pt-[clamp(1rem,3.7vw,3.4rem)]` resolves to its 16px floor at phone widths, so the section break's star
  cleared the edge by only 16px, and the owner saw it a second time; at two it clears by 116 to 131px, measured on an SE, a 13 mini, a 13, a 14 Pro and a 13/15/16/17 Pro Max. Raise the
  multiplier before reaching for anything else: a constant like `2rem` would be a permanent dead band of the kind that was already reverted once, and `env(safe-area-inset-bottom)` never
  collapses either. All of this rests on `dvh` tracking the toolbar on the owner's device, which it demonstrably does — the hero visibly resizes as the toolbar collapses. If it ever did
  not, the padding would compute to 0 and no amount of multiplying would help; nothing in CSS can see the toolbar except `dvh`. Write the subtraction with the underscores (`calc(100lvh_-_100dvh)`): raw `calc(100lvh-100dvh)` is invalid CSS, and although Tailwind normalises it, the
  spaced form does not depend on that. The built CSS should read `padding-bottom:calc(100lvh - 100dvh)` — worth one grep after any edit here, since the whole fix rests on that
  declaration. Desktop is untouched (`lg:min-h-[100svh] lg:pb-0`, measured identical at 1440x900). The hero still resizes as the toolbar collapses; what no longer happens is either a
  dead band or About us showing at landing. On an iPhone SE the hero's natural content overflows the live viewport by about 80px, so the band's foot sits below the fold there — that is
  older than any of this and unchanged by it. The photograph takes about 91% of the screen at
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
  Edits are kept per device (localStorage). Documents and expedite requests use a private
  Vercel Blob store (`BLOB_READ_WRITE_TOKEN`); without it those features say so.
