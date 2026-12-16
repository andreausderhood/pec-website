# Planet Earth Corp website, v3

One page, no build step: HTML, CSS and JavaScript modules, GSAP, ScrollTrigger, SplitText and Lenis copied into `vendor/` from the library shelf.

## Open it

```
python3 tools/serve.py --dir .
```

(Windows: `py tools\serve.py --dir .`.) It sends no-cache headers, so a plain reload always shows the latest files. Then open `http://127.0.0.1:4319/`.

## Words

Every word is in `content.md`; after a change run `python3 tools/apply_content.py` (`--check` only compares).

## The picture

`js/field.js` draws the whole background in WebGL2: the page's own source code runs in slow columns, and a field lights it as a fine dot screen.
Each section names its scene in `data-scene`: a drawn field (earth, dunes, phyllotaxis, growth, glacier, forest, traffic, clouds) or a specimen id.
Specimens are plates from the Nature / Code asset atlas in `workspaces/fui-dashboards`, copied into `specimens/` and listed in `js/specimens.js`.
Each is drawn in greys in its full-field texture mode, and the field recolours it with the live palette.
To add one, add a line to `SPECIMENS`, then run `python3 tools/sync_specimens.py`, which copies the listed plates and their helpers fresh from the atlas and names the atlas plates not used yet (`--check` only reports).
`tools/specimens.html` shows every listed specimen side by side; `tools/atlas-sheet.html` shows every atlas plate the site does not use yet, served from the workspaces folder (`python3 -m http.server 4320 --directory ..` from `pec-website`, then `http://127.0.0.1:4320/pec-website/tools/atlas-sheet.html`).
The hero and contact sections carry a turning Earth in high definition, drawn in the screen pass from `img/earth.jpg` (height, land and clouds in R, G and B) and `img/earth-lights.jpg` (city lights on the night side).
Both maps are built by `tools/build_earth.py` from public sources: height, clouds and city lights from NASA Earth Observatory (Blue Marble: Next Generation topography from GEBCO data, Blue Marble clouds by Reto Stöckli, Black Marble 2016), land outlines from Natural Earth (public domain, `data/earth-coast.json`). NASA asks to be named as the source; the footer does.
The header logo is the signet from `img/signet.svg`; a small canvas over its disc turns the continents with the big planet.
Now and then a short code glitch tears a few rows of the background; it is calmer behind text.
All colours come from the Potentialˢ swatches (`PALETTES` in `js/field.js`); the header bar and the small bars before each heading follow the live palette.
Time runs slowly; fast scrolling turns it into a time-lapse.
The page does not react to the pointer.
The **parameters** symbol in the header (a plus of five dots, which turns into a cross) opens a side panel (`js/gh.js`), a small workbench after the nature atlas.
It moves after the menu of inversa.com: the panel slides in from the edge over the full height and settles with a small overshoot, the page's words step aside and fade back, the picture glides into the space that is left, and the panel's contents rise one after another; on a phone it rises from the bottom as a sheet. Its two tabs are icons: nodes for Tune, cells for Colours.
Tune: pick the section's own picture or one of four drawn ones (Signet, Leaf spiral, Growth, Dunes); node *01 · Inputs* holds its parameters, a wire runs to node *02 · Rule*, the equation it follows, with live readouts where they are computed (the spiral arms you see, the Gray–Scott feed and decay).
An atlas plate shows its own parameters from its `facts` block (or `specimens/facts-ledger.js` for the core plates), but only those that visibly change the picture, listed as `tune` in `js/specimens.js`; every plate also has Speed.
`tools/param-test.html` measures that: it draws each plate with every parameter at its minimum and maximum and compares with the plate's own frame-to-frame noise.
Colours: tap one Potentialˢ swatch for five shades of it, or up to five in a row for a scale; presets and Reverse too.
Each picture keeps its own settings, so shaping one never changes another; a picked picture or colour holds until the reader reaches the next section.
The page keeps scrolling with the panel open and the picture moves left to stay clear of it.
Growth sows itself afresh when its pattern changes, so a new pattern can grow where the old one died out.
Without WebGL2 the page shows the words on a plain night ground.

## Sections: sink and rise, soft snap, the index

The one-pager reads as a run of sections that hand over to each other.
As the reader moves on, a section's words nearly hold still, shrink back and fade while the next section's words rise over them (main.js, one scrubbed timeline per section; only the inner blocks move, so every section keeps its place in the page).
The new picture develops dot by dot from its centre instead of cross-fading (field.js, the scene mix: a per-dot threshold ordered by distance from the new focus).
Scrolling stays free, so a fast scroll is still the time-lapse; when it comes to rest the page settles on the nearest section (`js/sections.js`).
Arrow keys, Page Up/Down and Space step one section.
A slim index on the left edge marks each section; the current one is gold, and a click goes there.
A Sections overview (cards you dive into) was tried on 16 December and dropped as one step too much.

## Hosting

The site is served by GitHub Pages from this repository's `main` branch, at https://andreausderhood.github.io/pec-website/.
A private review copy also runs as a Claude artifact; `js/edit.js` adds an **Edit text** button there only (it needs the artifact's database; locally nothing shows).
Each edit is saved as one document per content key in the collection `edits`: `{ key, text, original, at }`, with the same keys as `data-c` and content.md.
To bring edits home: read the collection, write each text into content.md and index.html under its key, then clear the collection.

## Day mode

The toggle in the top bar switches the page to paper and ink; the choice is remembered in the browser (`pec-mode`) and set at once on load, without animation.
The toggle is an eclipse (`js/eclipse.js`): night is the Earth standing in front of the Sun, and the disc in the knob is our Earth, a lit crescent in the site's dot screen with the continents turning.
Everything in the knob is drawn as dots, the small shapes laid in rings so they read round.
One progress value p (0 night, 1 day) drives the whole switch, 1.8 seconds, and day to night plays it backwards; a click mid-way turns back from where it is.
Up to p 0.38 the knob moves to the centre, the crescent closes into a ring and the field dims to about 40 %; 0.38 to 0.62 is totality (black disc, gold ring and corona, one bead); then sparks grow into rays and the daylight spreads from the knob, dot by dot on the 5 px screen (`uFront`, `uDim` in the field's SCREEN pass), while the knob ends left as a small ink sun.
The text fades low before totality and each block comes back once the light has passed all of it; while the toggle moves, each block wears the colours of the light under it (`data-light`), so text is never dark on dark or light on light.
Reduced motion gets a 200 ms crossfade; without WebGL the toggle still moves and the page colours cross over.
To check frames by hand, open `tools/eclipse-check.html?w=1440` (or `?w=390`) and call `set(0.5)` or `go(true)` in the console.
Day mode follows the Potentialˢ style sheet's light mode (`designsystem/2-style-sheet/build/src/palette.ts`): its paper #F0EDE4, its indigo-black ink #12183D, and every picture in the full five-colour scale (indigo, purple, red, orange, yellow), whatever its night palette.
The field is drawn the same way and printed at the end of the screen shader: every dot is printed on paper in its own colour at full strength, by how much light it had, and greys (the code) print in the ink (`uDay`, `uPaper` in field.js), eased over about half a second.
The stylesheet's colours run through `--ground-rgb` and `--ink-rgb`, so day mode is one block of overrides; accents take the palette's indigo, since gold does not read on paper.

## Phones

`tools/mobile.html` shows the site in 390 and 360 wide frames side by side (use it when the browser window cannot be resized).
Checked on 16 December: nothing spills sideways at either width; the team section is taller than a phone screen, so the hand-over and the snap are timed by real section height (it holds while read, and settles at its end); the contact addresses shrink to fit; the parameters open as a bottom sheet.
Not checked on a real phone: touch scrolling, Safari's address bar, performance.

The Looking-for section shows the Foxfire mushrooms (3D, with their mycelium); the Veiled Lady is in the specimen list too.

## Icons and the plate caption

The section headings and the panel tabs use icons from the Potentialˢ style sheet (`designsystem/2-style-sheet`, `build/src/gfx/core.ts`), rendered from that source into `img/icons/*.svg` and drawn in the current colour through a CSS mask.
Question: lens · Team: orbit · Studio: cell · Looking for: node · Contact: globe · Parameters: screen.
The palette strip is kept only where it shows the palette (the sliders and scales in the panel).

A plate caption sits small in the bottom corner, as in an atlas: figure number, name (Latin for specimens), and field.
Specimens give their own Latin name and field; the drawn scenes are described plainly.
A data source written into a plate's Latin line (the 3D Earth's "NASA GISTEMP v4") is left off: it is the library's claim, not checked here.

## Touch screens (performance)

On a touch screen (`pointer: coarse`): the field draws at one pixel per point; a height-only resize (the address bar) changes nothing, and ScrollTrigger ignores it too; no soft snap (the finger's own momentum scrolls); the hand-over follows the scroll directly (no catch-up); specimens redraw half as often; no frosted-glass blur over the field.
Added 16 December after André found scrolling laggy and glitchy on his phone in the hosted copy; not yet confirmed on a real phone.

## Licences
- Earth maps: NASA Earth Observatory imagery (named in the footer) and Natural Earth (public domain); see `tools/build_earth.py`.
- Fonts: "PEC Text" is Schibsted Grotesk, "PEC Mono" is Fragment Mono, both under the SIL Open Font License 1.1 (`fonts/OFL.txt`).
- Libraries in `vendor/` and `specimens/vendor/` keep their own licence headers (GSAP, Lenis, three.js).
- The page carries `noindex`, so search engines leave it out while it is a review copy.
