// main.js: wires the page together.
// Time runs slowly by default; scrolling fast turns the picture into a time-lapse.
// A pulse in additive groups (2, 3, 4, 3, as minimalist music counts) moves the cursor rows and the lens ripples.
// Sections choose the scene (a drawn field or a specimen from the atlas), the parameters panel can take over.

import { createField, SCENE_PALETTE } from './field.js';
import { SPECIMENS, loadSpecimen } from './specimens.js';
import { createGH } from './gh.js';
import { createSections } from './sections.js';
import { createEclipse, easeInOut } from './eclipse.js';

const SCENE_LABEL = { earth: 'Earth', dunes: 'Dunes', phyllotaxis: 'Leaf spiral', growth: 'Growth', glacier: 'Ice', forest: 'Forest', traffic: 'Traffic', clouds: 'Clouds' };
const spec = (n) => SPECIMENS.find((x) => x.id === n);
const loaded = {};   // specimens once fetched, by id
// by day every picture wears the full scale (the style sheet's light mode: the five colours on paper)
const paletteFor = (n) => (document.documentElement.dataset.mode === 'day' ? 'potentials' : SCENE_PALETTE[n] || spec(n)?.palette || 'potentials');
const labelFor = (n) => SCENE_LABEL[n] || spec(n)?.label || n;

const { gsap, ScrollTrigger, SplitText, Lenis } = window;
// the address bar of a phone resizing the page is not a reason to re-measure every scroll animation
ScrollTrigger?.config({ ignoreMobileResize: true });
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(pointer: coarse)').matches;
const canvas = document.getElementById('field');
document.documentElement.classList.add('js');

async function sourceLines() {
  const files = ['js/field.js', 'js/specimens.js', 'js/gh.js', 'js/main.js'];
  try {
    const texts = await Promise.all(files.map((f) => fetch(f).then((r) => r.text())));
    return texts.join('\n').replace(/\t/g, '  ').split('\n').filter((l, i, a) => l.trim() || (a[i - 1] || '').trim());
  } catch { return ['// planet earth corp']; }
}


async function boot() {
  await Promise.race([Promise.all([document.fonts.load('12px "PEC Mono"'), document.fonts.load('800 100px "PEC Text"')]),
    new Promise((r) => setTimeout(r, 1500))]);
  const field = createField(canvas, { lines: await sourceLines(), loadSpecimen });
  const modeHooks = { change: () => {} };
  setupMode(field, modeHooks);
  if (!field) { document.documentElement.classList.add('no-gl'); revealAll(); return; }
  const S = field.state;
  // the section titles are drawn by the field; the words stay in the page, invisible, for reading aloud and selecting
  if (field.hasTitles) document.documentElement.classList.add('field-titles');
  let titleEl = null;
  function titleFor(sec) {
    titleEl = sec?.el.querySelector('[data-title]') || null;
    if (!titleEl) { field.title(null); return; }
    // the title sits in the middle of the section's picture, as large as the picture's half of the page allows
    const W = innerWidth, H = innerHeight, m = 0.5 * Math.min(W, H), f = sec.focus;
    const narrow = W / H < 0.9;
    if (titleEl.dataset.titleAt === 'copy') {
      // a phone has no calm space above these words, only the globe: there the headline speaks for itself
      if (narrow) { field.title(null); return; }
      // over the globe a word is lost: this one sits in the calm code above the words, over their column
      const sr = sec.el.getBoundingClientRect(), cr = titleEl.parentElement.getBoundingClientRect();
      const top = 84, bottom = cr.top - sr.top - H * 0.03;
      const h = Math.min(H * (narrow ? 0.09 : 0.13), bottom - top);
      field.title({ word: titleEl.textContent.trim(), cx: cr.left + cr.width * (narrow ? 0.5 : 0.32), cy: bottom - h / 2,
        maxW: cr.width * (narrow ? 0.7 : 0.6), maxH: h, settle: reduce ? 1600 : 0 });
      return;
    }
    field.title({ word: titleEl.textContent.trim(), cx: W / 2 + f[0] * m, cy: narrow ? H * 0.21 : H / 2 - f[1] * m,   // on a phone it sits under the header, clear of the words
      maxW: narrow ? W * 0.8 : W * 0.24, maxH: H * (narrow ? 0.12 : 0.15), settle: reduce ? 1600 : 0 });
  }


  // ----- size
  // a phone draws the field at one pixel per point: the dots keep their size, the graphics chip does a quarter of the work
  const dprCap = touch ? 1 : 2;
  // a phone's address bar comes and goes while scrolling and changes the height: that is not a new layout,
  // so on touch the field keeps the tallest height it has seen and only a change of width counts as a resize
  let lastW = innerWidth, tallH = innerHeight;
  const fieldH = () => (touch ? (tallH = Math.max(tallH, innerHeight)) : innerHeight);
  const realResize = () => { const r = !touch || innerWidth !== lastW; lastW = innerWidth; if (r) tallH = innerHeight; return r; };
  function size() {
    field.resize(innerWidth, fieldH(), Math.min(devicePixelRatio || 1, dprCap));
    sections.forEach((s) => (s.focus = focusFor(s.el.dataset.side)));
    if (current) field.scene(override || current.name, current.focus, true);
    if (current) titleFor(current);
  }
  let panelOpen = false;
  function focusFor(side) {
    const a = innerWidth / innerHeight;
    const f = focusRaw(side, a);
    // with the parameters open beside the page, the picture moves into the space that is left
    if (panelOpen && innerWidth > 760) f[0] -= Math.min(460, innerWidth * 0.44) / Math.min(innerWidth, innerHeight);
    return f;
  }
  function focusRaw(side, a) {
    if (a < 0.9) return side === 'center' ? [0, 0] : [0, 0.55];
    if (side === 'right') return [a * 0.5, -0.02];
    if (side === 'left') return [-a * 0.5, -0.02];
    return [0, 0];
  }

  // ----- sections pick the scene
  const sections = [...document.querySelectorAll('[data-scene]:not([hidden])')].map((el) => ({ el, name: el.dataset.scene, focus: [0, 0] }));
  // a scene or colours picked in the parameters hold until the reader reaches the next section,
  // then the page takes over again; every other setting keeps running as it was
  let current = null; let override = null; let paletteOverride = null;
  const nudged = {};   // per scene: how far a visitor's clicks have moved it (want), how far it has eased in (now)
  let morphFrom = 0; const scrollPos = () => window.scrollY;
  const navLinks = [...document.querySelectorAll('.top-link')];
  const sceneLabel = document.querySelector('.gh-toggle-scene');
  let gh = null; let nav = null;
  function showScene(n) { if (sceneLabel) sceneLabel.textContent = labelFor(n); if (gh) gh.setScene(n); }

  function apply(sec) {
    const moved = current && current !== sec;
    if (moved) morphFrom = scrollPos();
    current = sec;
    titleFor(sec);
    navLinks.forEach((a) => {
      const t = document.querySelector(a.getAttribute('href'));
      const on = !!t && (t === sec.el || sectionsAfter(t).includes(sec.el));
      a.toggleAttribute('aria-current', false); if (on) a.setAttribute('aria-current', 'true');
    });
    nav?.mark(sections.indexOf(sec));
    if (moved && override) { override = null; gh?.set('scene', 'auto'); }
    if (moved && paletteOverride) { paletteOverride = null; gh?.set('palette', 'auto'); }
    if (moved) for (const k in nudged) nudged[k].want = 0;   // what a click changed lasts while the reader stays on that page
    if (override) return;
    field.scene(sec.name, sec.focus);
    if (!paletteOverride) field.palette(paletteFor(sec.name));
    showScene(sec.name);
  }

  // the nav marks the part of the page the reader is in: a link's own section and the ones after it,
  // up to the next linked section
  const anchors = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  function sectionsAfter(t) {
    const all = sections.map((x) => x.el); const i = all.indexOf(t); const out = [];
    for (let j = i + 1; j < all.length && !anchors.includes(all[j]); j++) out.push(all[j]);
    return out;
  }

  size();
  apply(sections[0]);
  field.scene(sections[0].name, sections[0].focus, true);
  // fetch the section specimens early, so they are ready when the reader arrives
  sections.forEach((s) => { if (spec(s.name)) loadSpecimen(s.name).then((o) => (loaded[s.name] = o)).catch(() => {}); });
  let wide = true; // set by each resize: whether the width changed (on touch, height-only changes are the address bar)
  addEventListener('resize', () => { wide = realResize(); if (!wide) return; clearTimeout(size.t); size.t = setTimeout(size, 150); });

  // ----- data tabs switch glacier and forest
  document.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('[data-tab]').forEach((t) => t.setAttribute('aria-selected', String(t === b)));
    const sec = sections.find((s) => s.el.contains(b));
    sec.name = b.dataset.tab;
    apply(sec);
  }));

  // ----- scroll: Lenis + ScrollTrigger
  let lenis = null; let velocity = 0;
  if (!reduce) {
    lenis = new Lenis({ lerp: 0.075, wheelMultiplier: 0.85, touchMultiplier: 1.4 });
    lenis.on('scroll', (e) => { velocity = e.velocity; ScrollTrigger.update(); });
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href'); if (id.length < 2) return;
      e.preventDefault(); lenis.scrollTo(id === '#top' ? 0 : id, { duration: 2.2 });
    }));
  }
  sections.forEach((s) => ScrollTrigger.create({
    trigger: s.el, start: 'top 78%', end: 'bottom 78%',
    onToggle: (self) => { if (self.isActive) apply(s); },
  }));

  // ----- day and night, the page's side: the signet's ink and the pictures' colours follow the mode
  let brandInk = null; // the signet's ink, read again after a mode change
  modeHooks.change = () => {
    brandInk = null; setTimeout(() => { brandInk = null; }, 900); // again once the colour has eased over
    if (current && !paletteOverride) field.palette(paletteFor(override || current.name));
  };
  modeHooks.change();

  // ----- sections: soft snap and the index on the edge
  nav = createSections({ sections, lenis, reduce, touch });
  nav.mark(sections.indexOf(current));

  // ----- text: the words rise quietly; only the background code is animated
  if (!reduce) {
    document.querySelectorAll('[data-split]').forEach((el) => {
      const split = new SplitText(el, { type: 'lines', linesClass: 'ln' });
      gsap.from(split.lines, {
        y: 10, opacity: 0, duration: 1.1, ease: 'power2.out', stagger: 0.06,
        scrollTrigger: { trigger: el, start: 'top 85%' },
      });
    });
    document.querySelectorAll('[data-reveal]').forEach((el) => gsap.from(el, {
      y: 8, opacity: 0, duration: 1.1, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 88%' },
    }));
    document.querySelectorAll('.strand-n').forEach((el) => gsap.from(el, {
      opacity: 0, duration: 1.1, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 85%' },
    }));
    // sink and rise: a section's words rise into place as it comes up, then, as the reader moves on,
    // they nearly hold still, shrink back and fade while the next section rises over them.
    // Only the inner blocks move, so every section keeps its place in the page (the snap and the index read it).
    // Timed by distance: the rise takes one screen, a section taller than the screen holds while it is read,
    // and the sink takes the last screen. Rebuilt on resize, since the distances change.
    let handover = [];
    const buildHandover = () => {
      handover.forEach((t) => { t.scrollTrigger?.kill(); t.kill(); });
      handover = [];
      const H = innerHeight;
      sections.forEach((s, i) => {
        const parts = [...s.el.children];
        gsap.set(parts, { clearProps: 'transform,opacity,visibility' });
        const hold = Math.max(0, s.el.offsetHeight - H) / H;
        const tl = gsap.timeline({ scrollTrigger: { trigger: s.el, start: 'top bottom', end: 'bottom top', scrub: touch ? true : 0.4 } });
        // on a touch screen the page scrolls on its own thread and a scroll-bound move always lands a frame late,
        // so the words would shake against the finger: there they only fade in and out, and never move
        if (touch) {
          tl.fromTo(parts, { opacity: 0.15 }, { opacity: 1, ease: 'power2.out', duration: 1 }, 0);
          if (i < sections.length - 1) tl.to(parts, { opacity: 0, ease: 'none', duration: 0.6 }, 1 + hold + 0.2);
          else tl.to({}, { duration: 1 + hold }, 1);
          handover.push(tl); return;
        }
        tl.fromTo(parts, { y: H * 0.16, opacity: 0.15 }, { y: 0, opacity: 1, ease: 'power2.out', duration: 1 }, 0);
        if (i < sections.length - 1) {
          tl.to(parts, { y: H * 0.82, scale: 0.9, ease: 'none', duration: 1 }, 1 + hold);
          tl.to(parts, { autoAlpha: 0, ease: 'none', duration: 0.38 }, 1 + hold);
        } else tl.to({}, { duration: 1 + hold }, 1); // the last section rests in place
        handover.push(tl);
      });
      ScrollTrigger.refresh();
    };
    buildHandover();
    addEventListener('resize', () => { if (!wide) return; clearTimeout(buildHandover.t); buildHandover.t = setTimeout(buildHandover, 250); });
  } else revealAll();

  // ----- clearings follow the words
  const clears = [...document.querySelectorAll('[data-clear]')];

  // ----- lenses
  // one lens, off by default
  const lenses = [{ x: innerWidth * 0.7, y: innerHeight * 0.5, r: 150, a: 0, mode: 0, zoom: 2.4, phase: 0 }];
  S.lenses = lenses;
  let lensOn = false;

  // ----- parameters panel
  const ghRoot = document.getElementById('gh');
  const ghToggle = document.querySelector('.gh-toggle');
  let tempo = 1; let rdSteps = 8;
  gh = createGH(ghRoot, (k, v) => {
    if (k === 'scene') {
      override = v === 'auto' ? null : v;
      if (override) { field.scene(v, current.focus); if (!paletteOverride) field.palette(paletteFor(v)); showScene(v); }
      else if (current) { field.scene(current.name, current.focus); if (!paletteOverride) field.palette(paletteFor(current.name)); showScene(current.name); }
    } else if (k === 'palette') {
      paletteOverride = v === 'auto' ? null : v;
      field.palette(paletteOverride || paletteFor(override || current.name));
    } else if (k === 'rd') rdSteps = v;
    else if (k === 'feed') { if (v !== S.feed) { S.feed = v; field.reseed(); } }
    else if (k === 'bake') {
      const a = document.createElement('a'); a.href = field.bake(); a.download = `pec-${override || current.name}.png`; a.click();
    } else if (k === 'close') setPanel(false);
    else if (k in S) S[k] = v;
  }, { labelFor, getSpecimen: (id) => (spec(id) ? loadSpecimen(id).catch(() => null) : null) });
  gh.setScene(override || current.name);
  function setPanel(open) {
    panelOpen = open;
    document.documentElement.classList.toggle('panel-open', open);
    modeHooks.recolour?.();   // the header toggle is drawn on a canvas: it takes the panel's ink, or it vanishes on the white
    sections.forEach((s) => (s.focus = focusFor(s.el.dataset.side)));
    if (current) field.scene(override || current.name, current.focus);
    if (current) titleFor(current);
    ghToggle.setAttribute('aria-expanded', String(open));
    if (open) { ghRoot.hidden = false; requestAnimationFrame(() => ghRoot.classList.add('is-open')); }
    else { ghRoot.classList.remove('is-open'); setTimeout(() => { if (!ghRoot.classList.contains('is-open')) ghRoot.hidden = true; }, 500); ghToggle.focus(); }
  }
  ghToggle.addEventListener('click', () => setPanel(ghToggle.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !ghRoot.hidden) setPanel(false); });

  // ----- the planet: the map loads after the page shows; the header's signet turns with it
  const brand = document.querySelector('.brand-globe');
  let land = null; let brandSpin = 0; let brandAcc = 0;
  Promise.all(['img/earth.jpg', 'img/earth-lights.jpg'].map((src) => { const i = new Image(); i.src = src; return i.decode().then(() => i); }))
    .then(([map, lights]) => {
      field.loadEarth(map, lights);
      const c = document.createElement('canvas'); c.width = 512; c.height = 256;
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(map, 0, 0, 512, 256);
      const d = x.getImageData(0, 0, 512, 256).data; land = new Uint8Array(512 * 256);
      for (let i = 0; i < land.length; i++) land[i] = d[i * 4 + 1];
      landMap = land;
    }).catch((e) => console.warn('earth map', e));
  // the signet's disc in ink with the continents cut out, as in the logo, seen turning
  function drawBrandGlobe(dt) {
    if (!land || !brand) return;
    brandSpin -= dt * 0.16 * (reduce ? 0 : 1); brandAcc += dt;
    if (brandAcc < 1 / 30) return; brandAcc = 0;
    const N = brand.width, ctx = brand.getContext('2d'), img = ctx.createImageData(N, N), o = img.data;
    const ink = brandInk ||= getComputedStyle(brand).color.match(/\d+/g).map(Number);
    for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) {
      const dx = (px + 0.5) / N * 2 - 1, dy = 1 - (py + 0.5) / N * 2, r2 = dx * dx + dy * dy;
      if (r2 > 1) continue;
      const z = Math.sqrt(1 - r2);
      const mx = 0.9178 * dx + 0.3971 * dy, my = -0.3971 * dx + 0.9178 * dy;
      const lon = Math.atan2(mx, z) + brandSpin, lat = Math.asin(Math.max(-1, Math.min(1, my)));
      const u = (((lon / (2 * Math.PI) + 0.5) % 1) + 1) % 1, v = 0.5 - lat / Math.PI;
      const l = land[Math.min(255, v * 256 | 0) * 512 + (u * 512 | 0)];
      const edge = Math.min(1, (1 - Math.sqrt(r2)) * N * 0.5);
      const k = (py * N + px) * 4;
      o[k] = ink[0]; o[k + 1] = ink[1]; o[k + 2] = ink[2]; o[k + 3] = (255 - l) * edge;
    }
    ctx.putImageData(img, 0, 0);
  }

  // ----- the hand. Moving it is quiet: near it the dots lean a little away and the title stirs.
  let ptrX = -1e4, ptrY = -1e4, ptrV = 0;
  addEventListener('pointermove', (e) => {
    const dx = e.clientX - ptrX, dy = e.clientY - ptrY;
    if (ptrX > -1e3) ptrV = Math.min(1, ptrV + Math.hypot(dx, dy) / 200);
    ptrX = e.clientX; ptrY = e.clientY;
  }, { passive: true });
  addEventListener('pointerleave', () => { ptrX = ptrY = -1e4; });

  // A click is a cause: the picture's own parameter steps on, eased in over about a second.
  // At the end of its range it turns round and steps back.
  const NUDGE = {
    earth:     { k: 'turns', label: 'spiral turns', step: 2, min: 3, max: 24, dp: 0 },
    dunes:     { k: 'turns', label: 'ridges', step: 2, min: 3, max: 24, dp: 0 },
    rossby:    { k: 'waveM', label: 'jet stream waves', step: 1, min: 3, max: 8, dp: 0 },
    chladni:   { k: 'modeN', label: 'tone n', step: 1, min: 1, max: 9, dp: 1 },
    romanesco: { k: 'spirals', label: 'spiral spread', step: 0.15, min: 0.5, max: 1.4, dp: 2 },
    starlings: { k: 'cohesion', label: 'cohesion', step: 0.45, min: 0.2, max: 2, dp: 2 },
    // the plankton starts downward: it counts no more cells above 1
    plankton:  { k: 'density', label: 'cells', step: 0.25, min: 0.3, max: 1, dp: 2, dir: -1 },
    // the mushrooms' own values only change their light, which the dot screen evens out: a click turns the cluster instead
    foxfire:   { k: 'turn', label: 'view', step: 1.26, min: -1e9, max: 1e9, dp: 2 },
  };
  const QUIET = 'a, button, input, textarea, select, label, summary, form, nav, header, [role="button"], #gh, .gh-toggle';
  addEventListener('click', (e) => {
    if (!current || e.target.closest?.(QUIET) || String(getSelection())) return;
    const name = override || current.name, n = NUDGE[name];
    if (!n) return;
    const sp = spec(name) ? loaded[name] : null;
    if (spec(name) && !sp) return;
    const st = (nudged[name] ||= { want: 0, now: 0, dir: n.dir || 1 });
    const from = sp ? (sp.shown[n.k] ?? sp.defaults[n.k] ?? 0) + (st.want - st.now) : S[n.k] + (st.want - st.now);
    let to = from + n.step * st.dir;
    if (to > n.max || to < n.min) { st.dir = -st.dir; to = from + n.step * st.dir; }
    to = Math.min(n.max, Math.max(n.min, to));
    st.want += to - from;
  });
  function easeNudges(dt) {
    for (const name in nudged) {
      const st = nudged[name], n = NUDGE[name];
      const inc = (st.want - st.now) * Math.min(1, dt * (reduce ? 20 : 2.4));
      if (Math.abs(inc) < 1e-5) continue;
      st.now += inc;
      if (spec(name)) { if (loaded[name]) loaded[name].bump[n.k] = st.now; } else S[n.k] += inc;
    }
  }

  // ----- the clock
  const BPM = 112; const GROUPS = [2, 3, 4, 3];
  const groupLen = GROUPS.reduce((a, b) => a + b, 0);
  let beats = 0; let timeScale = 0.6; let last = performance.now();
  let mixT = 1;
  const lastBeat = [0, 0, 0, 0];
  const visible = () => !document.hidden;

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible()) return requestAnimationFrame(frame);
    const target = reduce ? 0 : (0.6 + Math.min(12, Math.abs(velocity) * 0.35)) * tempo;
    timeScale += (target - timeScale) * Math.min(1, dt * (target > timeScale ? 3 : 1.2));
    velocity *= 0.92;
    S.time += dt * timeScale;
    // the next picture develops out of the code as the page is scrolled: the distance since the section came in
    // drives it, so it morphs under the reader's hand; a slow drift finishes it when the reader stops halfway
    if (S.mix === 0) mixT = 0;
    if (S.mix < 1) {
      const d = Math.abs(scrollPos() - morphFrom) / (innerHeight * 0.6);
      mixT = Math.min(1, Math.max(mixT + dt / (Math.abs(velocity) > 0.5 ? 7 : 2.6), d));   // at rest (a link, a reload) it finishes in its own time
      S.mix = mixT * mixT * (3 - 2 * mixT);
    } else mixT = 0;

    drawBrandGlobe(dt);
    ptrV *= Math.pow(0.25, dt);                  // the stir settles in about a second
    S.pointer = [ptrX, ptrY, reduce ? 0 : 0.25 + 0.5 * ptrV];
    easeNudges(dt);

    // pulse
    if (!reduce) beats += dt * (BPM / 60) * Math.max(0.5, Math.min(3, timeScale));
    const b = Math.floor(beats); const ph = beats - b;
    let acc = 0, inGroup = b % groupLen, gi = 0; while (inGroup >= GROUPS[gi]) { inGroup -= GROUPS[gi]; gi++; }
    acc = inGroup === 0 ? 1 : 0.45;
    S.pulse = acc * Math.exp(-ph * 5);
    S.beat = ph;
    for (let p = 0; p < 4; p++) if (b !== lastBeat[p]) { lastBeat[p] = b; S.cursor[p] = (Math.floor(b * (p + 1) * 0.5) + p * 11) % S.rows; }

    // clearings
    const rects = [];
    for (const el of clears) {
      const r = el.getBoundingClientRect();
      if (r.bottom > -100 && r.top < innerHeight + 100 && r.width > 0 && el.closest('.s > *')?.style.visibility !== 'hidden'
        && +(gsap?.getProperty(el.closest('.s > *') || el, 'opacity') ?? 1) > 0.35) rects.push(r);
    }
    S.rects = rects.slice(0, 6);

    // the lens: off unless chosen in the parameters; then it rests on the scene's centre
    const L0 = lenses[0];
    const m = Math.min(innerWidth, innerHeight) * 0.5;
    L0.x = innerWidth / 2 + S.focusB[0] * m; L0.y = innerHeight / 2 - S.focusB[1] * m;
    L0.a += ((lensOn ? 1 : 0) - L0.a) * Math.min(1, dt * 3);
    if (innerWidth < 700) L0.r = Math.min(L0.r, 110);
    field.render(dt, reduce ? 2 : rdSteps);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame((t) => { last = t; document.documentElement.classList.add('is-ready'); frame(t); });
}

// ----- day and night as an eclipse
// Night is the Earth standing in front of the Sun. One progress value p (0 night, 1 day) moves the knob through a total
// eclipse and the daylight out of it: the page dims before totality, then the day spreads dot by dot from the knob.
// The text fades low before totality and each block comes back once the light has passed all of it.
let landMap = null;
const TEXT = 'main .s > *, .brand, .top-links, .ed';
function setupMode(field, hooks) {
  const root = document.documentElement;
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'mode-toggle';
  document.querySelector('.top-nav').insertBefore(btn, document.querySelector('.gh-toggle'));
  const ui = createEclipse(btn, { getLand: () => landMap });
  hooks.recolour = ui.colours;
  const CHROME = [btn, document.querySelector('.gh-toggle')].filter(Boolean);
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const E = { p: 0, to: 0, tw: null };

  function applyMode(day) {
    root.dataset.mode = day ? 'day' : 'night';
    themeMeta?.setAttribute('content', day ? '#f0ede4' : '#05070b');
    ui.colours();
    hooks.change();
  }
  function label(day) {
    const l = day ? 'Switch to night mode' : 'Switch to day mode';
    btn.setAttribute('aria-label', l); btn.title = l;
  }
  // one frame of the eclipse, for the current p
  function frame() {
    const p = E.p;
    ui.setP(p);
    if ((p >= 0.5) !== (root.dataset.mode === 'day')) applyMode(p >= 0.5);
    let R = -1, w = 150, cx = 0, cy = 0;
    if (field) {
      const S = field.state;
      [cx, cy] = ui.centre();
      const maxD = Math.max(Math.hypot(cx, cy), Math.hypot(S.W - cx, cy), Math.hypot(cx, S.H - cy), Math.hypot(S.W - cx, S.H - cy));
      const q = clamp((p - 0.62) / 0.38);
      R = p <= 0.62 ? 0 : (maxD + w) * (1 - (1 - q) * (1 - q));
      const dim = p <= 0.38 ? easeInOut(p / 0.38) : 1;
      field.eclipse({ front: [cx * S.dpr, (S.H - cy) * S.dpr, R * S.dpr, w * S.dpr], dim, day: 0 });
    }
    // the text: low before totality, back block by block once the light has passed all of it.
    // With the front, each block and the header's buttons wear the light under them (data-light) until the toggle rests.
    const pre = 1 - 0.85 * easeInOut(clamp(p / 0.38));
    const farFrom = (el) => {
      const r = el.getBoundingClientRect();
      return Math.max(Math.hypot(r.left - cx, r.top - cy), Math.hypot(r.right - cx, r.top - cy), Math.hypot(r.left - cx, r.bottom - cy), Math.hypot(r.right - cx, r.bottom - cy));
    };
    document.querySelectorAll(TEXT).forEach((el) => {
      let a = pre;
      if (R >= 0) {
        const far = farFrom(el);
        el.dataset.light = R >= far ? 'day' : 'night';
        // a block the front is crossing would sit half on night and half on day: it waits almost out of sight
        const r = el.getBoundingClientRect();
        const near = Math.hypot(Math.max(r.left - cx, 0, cx - r.right), Math.max(r.top - cy, 0, cy - r.bottom));
        if (p > 0.62) a = R < far + 0.3 * w ? 0.15 - 0.11 * clamp((R - near) / (0.3 * w)) : 0.04 + 0.96 * clamp((R - far - 0.3 * w) / (0.7 * w));
        else if (p >= 0.38) a = 0.15;
      } else if (p > 0.62) a = 0.15 + 0.85 * clamp((p - 0.62) / 0.38);
      else if (p >= 0.38) a = 0.15;
      el.style.filter = a > 0.995 ? '' : `opacity(${a.toFixed(3)})`;
    });
    if (R >= 0) CHROME.forEach((el) => {
      const l = R >= farFrom(el) ? 'day' : 'night';
      if (el.dataset.light !== l) { el.dataset.light = l; if (el === btn) ui.colours(); }
    });
  }
  // the resting state, at once: no front, the field all night or all day
  function rest(day) {
    E.p = day ? 1 : 0; ui.setP(E.p);
    applyMode(day);
    field?.day(day);
    document.querySelectorAll(TEXT).forEach((el) => { el.style.filter = ''; delete el.dataset.light; });
    CHROME.forEach((el) => delete el.dataset.light);
    ui.colours();
  }
  function go(day) {
    E.to = day ? 1 : 0;
    label(day);
    try { localStorage.setItem('pec-mode', day ? 'day' : 'night'); } catch {}
    E.tw?.kill();
    if (reduce) {
      // reduced motion: a 200 ms crossfade, no travel and no front
      ui.setP(E.to); E.p = E.to;
      const fade = { d: day ? 0 : 1 };
      E.tw = gsap.to(fade, { d: day ? 1 : 0, duration: 0.2, ease: 'none',
        onUpdate: () => { field?.eclipse({ day: fade.d, dim: 0, front: [0, 0, 0, 1] }); if ((fade.d >= 0.5) !== (root.dataset.mode === 'day')) applyMode(fade.d >= 0.5); },
        onComplete: () => rest(day) });
      return;
    }
    // from wherever p is now, so a click mid-way turns the eclipse back without a jump
    E.tw = gsap.to(E, { p: E.to, duration: 1.8 * Math.abs(E.to - E.p), ease: 'none', onUpdate: frame, onComplete: () => rest(day) });
  }
  let saved = null; try { saved = localStorage.getItem('pec-mode'); } catch {}
  label(saved === 'day'); E.to = saved === 'day' ? 1 : 0;
  rest(saved === 'day');
  btn.addEventListener('click', () => go(E.to < 0.5));
  // for checking frames by hand: ?eclipse in the address shows window.pecEclipse.set(p)
  if (/[?&]eclipse\b/.test(location.search)) window.pecEclipse = { set(p) { E.tw?.kill(); E.p = p; frame(); }, go, E, field };
}

// the contact form needs no server: it opens the visitor's mail app with the message ready to send
const reach = document.querySelector('.reach');
reach?.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(reach), status = reach.querySelector('.reach-status');
  const name = String(f.get('name') || '').trim(), email = String(f.get('email') || '').trim(), msg = String(f.get('message') || '').trim();
  if (!name || !msg || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { status.textContent = 'Please add your name, a valid email and a message.'; return; }
  const to = reach.dataset.to;
  if (!to) { status.textContent = 'The form is not connected yet. Please use the LinkedIn links below.'; return; }
  const body = `${msg}\n\n${name}\n${email}`;
  location.href = `mailto:${to}?subject=${encodeURIComponent('Planet Earth Corp: ' + name)}&body=${encodeURIComponent(body)}`;
  status.textContent = 'Your mail app opens with the message ready to send.';
});

// booking: Cal.com's own scheduler opens over the page. Its script loads only when a visitor asks to book,
// so nobody's visit is reported to Cal.com before that; if it cannot load, the link opens the booking page
document.querySelector('.reach-book')?.addEventListener('click', (e) => {
  const href = e.currentTarget.href, m = href.match(/cal\.com\/(.+?)\/?$/);
  if (!m) return;
  e.preventDefault();
  const ns = 'pec';
  if (!window.Cal) {
    (function (C, A, L) { const p = (a, ar) => a.q.push(ar); const d = C.document; C.Cal = C.Cal || function () { const cal = C.Cal; const ar = arguments;
      if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; const sc = d.head.appendChild(d.createElement('script')); sc.src = A; sc.onerror = () => window.open(href, '_blank', 'noopener'); cal.loaded = true; }
      if (ar[0] === L) { const api = function () { p(api, arguments); }; const namespace = ar[1]; api.q = api.q || [];
        if (typeof namespace === 'string') { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ['initNamespace', namespace]); } else p(cal, ar); return; }
      p(cal, ar); }; })(window, 'https://app.cal.com/embed/embed.js', 'init');
    window.Cal('init', ns, { origin: 'https://cal.com' });
    window.Cal.ns[ns]('ui', { theme: document.documentElement.dataset.mode === 'day' ? 'light' : 'dark', hideEventTypeDetails: false, layout: 'month_view' });
  }
  window.Cal.ns[ns]('modal', { calLink: m[1], config: { layout: 'month_view' } });
});

function revealAll() { document.documentElement.classList.add('is-ready', 'is-still'); }

boot().catch((err) => { console.error(err); document.documentElement.classList.add('no-gl'); revealAll(); });
