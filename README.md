# Temper & Tide (compass-restaurant)

A fictional coast rice-and-curry restaurant in Colombo, built by Compass Digital as a showcase landing page. Live: https://compass-restaurant.vercel.app/

The plate is the page: scroll and a 3D clay plate comes apart into red rice, a clay-pot curry, the tempering and coconut sambol, then goes back together for the booking. Navigation is a bottom dock, and the booking form is a table picker on a 3D floor plan that fills in a reservation card and sends it to Compass Digital on WhatsApp or by email.

## Files

- `index.html`, `style.css`, `script.js`: the page. No build step.
- `script.js` starts with `CONFIG` (Compass Digital contacts). The 3D start call (`start();`) is the last line, after every constant.
- `assets/vendor/`: GSAP, ScrollTrigger and a three.js bundle. `tools/three-entry.mjs` lists what the bundle exports; to rebuild it, install `three@0.187.0` and `esbuild` in a temporary folder and run `esbuild tools/three-entry.mjs --bundle --minify --format=esm --outfile=assets/vendor/three.subset.min.js`.
- `assets/fonts/`: Yeseva One and Manrope (woff2).
- `DESIGN.md`: tokens and the design rules for this page.
- `CREDITS.md`: photographs, libraries and fonts.
- `PROJECT-HANDOVER.md`: what to replace before a real launch.

## Check

```bash
npm test
```

Runs `node --test` on `tests/site.test.mjs`. CI runs the same on Node 20 and 22.

## Run locally

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

Then open http://127.0.0.1:4173/.

## Deploy

Pushes to `main` deploy on Vercel (team NUVIRA, project `compass-restaurant`, no framework, no build command, output directory `.`).
