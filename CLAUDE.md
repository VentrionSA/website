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
   then confirm it is READY. Live: https://website-ventrion.vercel.app
5. Report briefly in plain language, with screenshots.

## Rules
- The repository is PUBLIC. Never put client names, counterparties, IDs or deal data in
  code, comments or commits. Real records live in Vercel environment variables:
  `CONTROL_DATA` (Staff Portal profiles), `CLIENT_REGISTRY` / `CLIENT_REGISTRY_<NAME>`
  (client portal, keyed by SHA-256 fingerprint of the Client ID), `CONTROL_SECRET`.
  Edit them with the Vercel tools; never decrypt values unless asked.
- Creating paid resources (databases, storage) in the Vercel account needs the owner's OK.
- Public site copy: no commodity names (except the trades named in "Our Relationships", the owner's choice); say "principal traders", "offtakers", "distributors" or "associates" rather than "clients" wherever possible; no "connect/introduce" (say "facilitate"); no
  "call" (say "meeting"; phone buttons read "Arrange a meeting"); never "cannot" about
  Ventrion; no "as peers"; no "partner" next to due diligence; no logistics claims.
  The client portal title is "Track your investment" (the owner's choice).
- Keep the repo's own formatting (long lines); do not run Prettier on files.
- Palette: ink #f4f0e6 background, ivory #123b30 text, burgundy #b52336, mark #184335,
  champagne #f6dcb0. Red bands #7d1323→#c3324a; green bands #0a241d→#1d5141.

## Map of the code
- Sections: `components/sections/*` (Hero, Introduction, Network = "Our reach" with the
  map, MissionVision, Values = "Our commitment", Contact, Closing). Copy in `lib/content.ts`.
- About us diagram: `components/sections/about/WhisperRoom.tsx` + `room-engine.ts` (the whispering room: an open
  market where every word is overheard; the star closes an elliptical room round the principal, vets its one door and
  admits one counterpart to the second focus, so the word reaches it alone; a seeded layout per breakpoint, fitted
  whole to the stage). The 9.4 s opening is one render(t) on gsap.ticker, started once 40% of the stage is on screen
  (IntersectionObserver), replayed whenever the reader leaves and returns, and played for everyone (reduced motion too); the living loop after it is Web Animations with ids starting `bloom-`, the fronts driven by
  `bloom-clock`. Freeze it for QA with `window.__aboutSeek(ms)` (0–9400 the opening, beyond it the loop).
- Map: `components/sections/network/NetworkMap.tsx` (flat map; opens on the world, zooms into the network when in view;
  Ventrion emblem on Saudi Arabia, routes between markets in `lib/content.ts` MARKETS).
- Client portal: `components/portal/*`, `lib/client-portal.ts`, `lib/client-registry.ts`,
  `app/api/portal/*` (incl. `expedite`). New IDs (digits only, e.g. VNR-1234-5678-2611; VNR prefilled, dashes automatic in the portal): `node scripts/client-id.mjs new "Name" [--ends 2611]`.
- Staff Portal (`/control`): `components/control/*`, `lib/control/*`, `app/api/control/*`.
  Edits are kept per device (localStorage). Documents and expedite requests use a private
  Vercel Blob store (`BLOB_READ_WRITE_TOKEN`); without it those features say so.
