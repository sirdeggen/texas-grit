# Texas Grit

A ranch year of measuring, lifting and finding the way, for one bright five-year-old. Part of the Sparkle Games set; it plays on an iPad (Safari, home-screen app) and in any modern browser, offline once installed.

Audrey and her family come to a bare Texas ranch, Lone Mesquite Ranch, and begin one. Five chapters, one for each of four seasons and the norther that ends winter, hold 18 jobs. Each job is a real thing she handles: a rail either fits the gap or it does not, a plank either lifts the boulder or it does not. Nothing is scored, timed or taken away. The virtue is grit and honesty: she tries the rail again, writes the true number on Bella's slip, tells Mommy about the chime, asks Tristan before keeping his pulley, and owns up to the loose latch.

| Chapter | Place and hour | New idea | Jobs |
|---|---|---|---|
| 1 The Gap | spring, dawn | feet and yards | First Rail, Two Rails, Two Gaps |
| 2 Bales for Bella | summer, noon | tens and ones, an honest count | Tens and Ones, Tie a Ten, The True Count |
| 3 The Long Board | fall, golden hour | the lever | Seesaw, The Boulder, Barrow Load, Mommy's Chime |
| 4 Ropes and Wheels | winter, frost | pulley, wheel and axle | Up and Over, The Windlass, Half the Weight, The Long Rope |
| 5 The Norther | dusk, night | wind, the North Star, compass points | Windbreak, North Star, Find Button, Two Winds |

Every chapter ends at a quiet resting scene of the ranch she has built, with three equal choices: stay and look, go on, or free play. The ranch on screen is the sum of her jobs; the Evening Round lets her care for the animals, and Ranch Notes keeps every true fact she found. Free play is the **Print Shop**: carve a linoleum block, ink it, press a print (mirrored, as real prints are), and design a cattle brand for the gate.

The look is a Southwestern linocut: flat inks printed one plate at a time with slight misregistration, gouge marks that show the paper, and big skies that change with the hour. All art is drawn in code (Canvas 2D); there are no image files and no external requests. Sound is synthesised with Web Audio; the voice is the studio's shared voice engine.

## Run it

```
npm install
npm run dev        # http://localhost:5173
npm test           # rules, every stored solution, save and migration, lines, layout, sky, trail, print, sound
npm run build      # vite build, then stamps the service worker
node docs/puzzle-check.mjs   # proves all 18 jobs solvable and prints the solution table
npm run icons      # redraws the app icon, favicon and apple-touch icon
```

The acceptance gate lives in the studio repo: `node sparkle-studio/qa/gate.mjs texas-grit` (needs `npm run build` first). `scripts/play.mjs` is the pointer-driven play it runs.

## Layout

`src/games/texas-grit/` holds the game: `rules/` (pure rules of the 13 job kinds), `data/` (the 18 jobs and the sky), `art/` (the print engine, scenes, people, animals, pieces, icons), `ui/` (screens and boards), `print/` (the Print Shop), `sound/`, `save.js` (version 3, reads versions 1 and 2) and `story.js` (every spoken line). `docs/DESIGN.md` is the design and the build status.

## Credits

Story, art, puzzles and code by the Sparkle Games studio. Fonts: Rye (Sorkin Type) and Andika (SIL International), both under the SIL Open Font License; the licence texts are in `public/fonts/`. The voices are made by a computer (Supertonic 3).
