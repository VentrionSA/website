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
  ink #f4f0e6. Red bands #600d19→#ba293d; green bands #0a241d→#1d5141. Emphasised words, as the owner set them: the hero headline "Creating opportunities." in ivory and "In every direction." in champagne italic #f6dcb0 (the owner's
  colourway, from a screenshot of an earlier version; the red trial used token `burgundy-bright` #e04a5f); above it the signature mark (the small ivory star with a fine
  rule running out), beneath it the corporate line "An independent trade facilitation house in Saudi Arabia, for principal
  traders, offtakers and distributors worldwide." (the red tag is gone; never "serving" next to "principal", the owner finds it servile); in the red and green bands the text is ivory and the emphasised words grey (titles such as
  "How we see it" and "What sets us apart" white-ish, ivory at 75%); Our industries is set as the commitments are (`PhotoPrinciple`: the photograph fading into the page, the
  eyebrow and heading in green, "create opportunities." in wine, the claim in the owner's words, two paragraphs, plain, the second opening "Millions of tons"); "Our reach":
  "Global growth." and "Expanded possibilities." each on one line, the second indented from 640px to start at the first line's midpoint; on photographs the emphasised words are ivory (the owner found the dark red unreadable there), except the hero headline
  (above) and the closing (sulphur, below): industry cards with the numbers 01/02 in ivory, the key words ("Chemical", "Fertilizer") in ivory italic, only their dashes in
  Ventrion Red, each name on one line on phones; Contact "directly" ivory italic; closing "counterparties" and "to them" in sulphur yellow #e9d45e italic (token `sulphur`, the owner's choice), over a soft text shadow. Where other emphasised words sit
  on photos or the red bands they take lighter tints of the same colours (green-tint #96d0b9, grey-tint #cfdad6, red-tint
  #f8a8a7) so they stay readable; other italic emphasis on ivory in wine #841424
  (token `damson`, historical). Every action-colour value lives in `app/globals.css` tokens plus `lib/palette.ts` (ACCENT, for
  SVG attributes). A green-and-purple trial exists as a preview (damson #6b478c actions, bands #332149→#684687).

## Map of the code
- Sections: `components/sections/*` (Hero, Introduction, Network = "Our reach" with the
  map, MissionVision, Values = "Our commitment", Contact, Closing). Copy in `lib/content.ts`.
- About us: heading, paragraph and the promise on a call-out card (`components/ui/Callout.tsx`); no diagram and no emblem behind the heading.
- Header (`components/layout/Navigation.tsx`, `.liquid-glass*` in `app/globals.css`): liquid glass with no rim lines top or bottom. Phones: 60px
  throughout, the lock-up (star 28px, wordmark 112px) never shrinks; from 1024px 64px over the hero and 56px scrolled. The logo link is a flex box so
  the lock-up centres exactly (an inline link left it 4px high), level with the key, the menu and the nav links; the wordmark has an explicit width
  and height and overflow visible (Safari trimmed the foot of the "O"). From 1024px
  its lettering is ivory throughout: clear glass over the hero, and once the page scrolls (or from the start on pages with no hero, the legal pages)
  smoked glass, a 46% Ventrion Green tint over the page blurred 24px, saturated 2x and dimmed to 0.54 (ivory measured at 5.3:1 or better everywhere;
  42%/0.58 dipped to 4.4:1 over the ivory page);
  the desktop menu is set in small tracked capitals in Manrope 500 (the section labels' family, beside the wordmark's geometric caps: 11px,
  0.15em; 11.5px, 0.18em from 1280px), chosen by a judged comparison with the serif options;
  below 1024px the scrolled bar keeps the milky page-colour glass with green lettering. The hero's regions band ("Middle East | Central Asia | Asia")
  has "Middle East" and "Asia" in equal columns either side of "Central Asia" from 640px, so "Central Asia" is on the centre line. On phones the hero slideshow opens on the sulphur ship, then the container bridge (the
  Kingdom Centre and the aerial sulphur-yard slides were removed at the owner's request).
- Our commitment: each block is set as Our industries is, its name as the small label (`Eyebrow`) and a heading sentence beneath (`PhotoPrinciple`
  `before`): "Our relationships" / "Built on *trust and discretion.*" then the lead and body; "The Ventrion standard" (was "Quality over quantity") /
  "Quality runs through *everything we facilitate*: the product, the people and the process." (a heading over 60 characters takes `PRINCIPLE_TITLE_LONG`,
  the same face a step smaller on a wider measure); "Due diligence" / "Applied to every party, *without exception.*".
- Every numbered section (and Our industries) opens with the section break `components/ui/Ornament.tsx` (the star between hairlines;
  `light` on dark grounds). The hero copy drifts on scroll but never fades (the buttons stay solid).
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
