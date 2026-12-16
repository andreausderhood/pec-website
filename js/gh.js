// gh.js: the page's parameters, as a small parametric workbench after the nature atlas.
// Tune: pick a picture; node 01 holds its inputs, a wire runs to node 02, the rule it follows,
// with live readouts. Colours: build a scale from the Potentialˢ swatches, or take a preset.
// Every picture keeps its own settings: shaping one never changes another, and a picture the
// reader has not touched runs exactly as the page draws it. Controls are real form controls.

import { PALETTES, PALETTE_NAMES } from './field.js';
import { POTENTIALS_SWATCHES, buildStopsFromSwatches } from '../specimens/palettes.js';

// Gray-Scott patterns that hold (feed F, decay k), with diffusion 1 and 0.5 as in the growth pass
const PATTERNS = [['Spots', 0.0367, 0.0649], ['Holes', 0.039, 0.058], ['Maze', 0.029, 0.057], ['Coral', 0.0545, 0.062]];

// what the page draws when nothing is changed
export const DEFAULTS = { turns: 9, flow: 1, phi: 137.508, scale: 1, pattern: 3, rd: 8 };
const SPEED = { k: 'flow', label: 'Speed', min: 0, max: 3, step: 0.01, dp: 2, unit: '×', hint: 'How fast it moves. 0 holds it still.' };

// the spiral arms a seed spiral shows: denominators of the angle's continued-fraction convergents
function arms(phi) {
  let x = phi / 360; let q0 = 1; let q1 = 0; const out = [];
  for (let i = 0; i < 12 && x > 1e-9; i++) {
    const a = Math.floor(1 / x); x = 1 / x - a;
    const n = a * q0 + q1; q1 = q0; q0 = n;
    if (n > 89) break;
    out.push(n);
  }
  return out.slice(-2);
}

// some plates write their equation in LaTeX; the panel shows it as plain notation (HTML, with sub and sup)
const GREEK = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', Delta: 'Δ', epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω', Omega: 'Ω', Gamma: 'Γ', Lambda: 'Λ', Phi: 'Φ', Sigma: 'Σ', Psi: 'Ψ', nabla: '∇', partial: '∂', infty: '∞' };
const SYM = { cdot: '·', times: '×', approx: '≈', rightarrow: '→', to: '→', rightleftharpoons: '⇌', leftrightarrow: '↔', uparrow: '↑', downarrow: '↓', Rightarrow: '⇒', sim: '~', ll: '≪', gg: '≫', circ: '°', prime: '′', ldots: '…', cdots: '⋯', langle: '⟨', rangle: '⟩', lbrace: '{', rbrace: '}', leftarrow: '←', sum: '∑', int: '∫', leq: '≤', geq: '≥', neq: '≠', propto: '∝', pm: '±', quad: '   ', qquad: '    ', sin: 'sin', cos: 'cos', tan: 'tan', ln: 'ln', log: 'log', exp: 'exp', max: 'max', min: 'min' };
export function tex(src) {
  let i = 0;
  const group = () => {                             // one argument: {…} or a single character
    while (src[i] === ' ') i++;
    if (src[i] !== '{') return src[i++] || '';
    let d = 0; const st = ++i;
    for (; i < src.length; i++) { if (src[i] === '{') d++; else if (src[i] === '}') { if (!d) break; d--; } }
    return src.slice(st, i++);
  };
  const wrap = (x) => (/^([\w.αβγδεζηθκλμνξπρστφχψωΩΔΓΛΦΣΨ∇∂]|<su[bp]>[^<]*<\/su[bp]>)+$/.test(x) ? x : `(${x})`);
  let out = '';
  while (i < src.length) {
    const c = src[i];
    if (c === '\\') {
      const m = /^\\([a-zA-Z]+|.)/.exec(src.slice(i)); i += m[0].length; const w = m[1];
      if (w === 'frac') { const a = tex(group()); const b = tex(group()); out += `${wrap(a)}/${wrap(b)}`; }
      else if (w === 'sqrt') out += `√${wrap(tex(group()))}`;
      else if (['text', 'mathrm', 'mathbf', 'mathit', 'operatorname', 'boldsymbol'].includes(w)) out += tex(group());
      else if (w === 'left' || w === 'right' || w === 'big' || w === 'Big') { /* the bracket that follows is kept */ }
      else if (w === '|') out += '‖';
      else if (w === ',' || w === ';' || w === ' ') out += ' ';
      else out += GREEK[w] ?? SYM[w] ?? w;
    } else if (c === '^' || c === '_') { i++; const x = tex(group()); out += c === '^' ? `<sup>${x}</sup>` : `<sub>${x}</sub>`; }
    else if (c === '{' || c === '}') i++;
    else { out += c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '&' ? '&amp;' : c; i++; }
  }
  return out.replace(/ {2,}(?=\S)/g, (m) => (m.length > 2 ? '   ' : ' '));
}

const FIELDS = [
  { id: 'earth', name: 'Signet', domain: 'The logo, drawn as a rule',
    equation: 'band = fract(n · s − θ / 2π − v · t)',
    note: 'One band wound n times around the Earth; s runs along the spiral, θ around it.',
    params: [
      { k: 'turns', label: 'Turns n', min: 3, max: 24, step: 1, dp: 0, hint: 'How often the band winds around the Earth.' },
      { ...SPEED, label: 'Speed v', hint: 'How fast the band runs and the Earth turns.' },
      { k: 'scale', label: 'Size', min: 0.6, max: 1.6, step: 0.01, dp: 2, unit: '×', hint: 'The signet and the planet together.' },
    ],
  },
  { id: 'phyllotaxis', name: 'Leaf spiral', domain: 'Phyllotaxis · Vogel 1979',
    equation: 'θₙ = n · φ,   rₙ = c · √n',
    note: 'Seed n sits at angle n·φ and distance √n from the centre, as in a sunflower head.',
    params: [
      { k: 'phi', label: 'Angle φ', min: 120, max: 160, step: 0.01, dp: 2, unit: '°', mark: 137.508, hint: 'At 137.51°, the golden angle, the seeds close every gap. A little off, and they line up in arms.' },
      { k: 'scale', label: 'Seed size c', min: 0.5, max: 2, step: 0.01, dp: 2, unit: '×', hint: 'Many small seeds or a few large ones.' },
      { ...SPEED, hint: 'How fast the head turns and breathes.' },
    ],
    read: (v) => { const d = v.phi - 137.508; return [['Off golden', `${d >= 0 ? '+' : '−'}${Math.abs(d).toFixed(2)}°`], ['Arms you see', arms(v.phi).join(' and ')], ['Seeds', `${Math.round((1.3 / (0.043 * v.scale)) ** 2)}`]]; } },
  { id: 'growth', name: 'Growth', domain: 'Reaction and diffusion · Gray–Scott',
    equation: '∂A/∂t = ∇²A − AB² + F(1 − A)\n∂B/∂t = ½∇²B + AB² − (k + F)B',
    note: 'Two substances: B feeds on A, A is supplied at rate F, B decays at rate k. The pattern is what holds.',
    params: [
      { k: 'pattern', label: 'Pattern', min: 0, max: PATTERNS.length - 1, step: 1, names: PATTERNS.map((p) => p[0]), hint: 'Each step is one pair of F and k. It is sown afresh and grows in a few seconds.' },
      { k: 'rd', label: 'Speed', min: 1, max: 24, step: 1, dp: 0, unit: '×', hint: 'How many growth steps run each frame.' },
    ],
    read: (v) => { const p = PATTERNS[v.pattern]; return [['Feed F', p[1].toFixed(4)], ['Decay k', p[2].toFixed(4)], ['Steps a frame', `${v.rd}`]]; } },
  { id: 'dunes', name: 'Dunes', domain: 'Wind-blown ridges, seen from above',
    equation: 'ridge = 1 − |2 · fract(n · h(x − w · t)) − 1|',
    note: 'h is a height field of the sand; n ridges cross it, carried by the wind w.',
    params: [
      { k: 'turns', label: 'Ridges n', min: 3, max: 24, step: 1, dp: 0, hint: 'How many ridges the sand forms.' },
      { ...SPEED, label: 'Wind w', hint: 'How fast the sand moves.' },
      { k: 'scale', label: 'Scale', min: 0.5, max: 2, step: 0.01, dp: 2, unit: '×', hint: 'Closer to the sand, or further above it.' },
    ],
  },
];
const fieldOf = (id) => FIELDS.find((p) => p.id === id);

export function createGH(root, onChange, { labelFor = (n) => n, getSpecimen = () => null } = {}) {
  const store = {};                                  // per scene: only what the reader changed
  const touched = new Set();                         // plates whose own parameters were changed
  let pick = 'auto'; let shown = 'earth'; let tab = 'tune';
  let palette = 'auto'; let mix = []; let reverse = false;
  let spec = null; let inputs = [];                  // the plate on screen and the inputs drawn for it
  const own = (id) => (store[id] ||= {});
  const valueOf = (id, k) => store[id]?.[k] ?? DEFAULTS[k];
  const target = () => (pick === 'auto' ? shown : pick);

  root.innerHTML = `
    <div class="gh-bar">
      <div class="gh-tabs" role="tablist" aria-label="Parameters">
        <button type="button" role="tab" data-tab="tune" aria-label="Tune" title="Tune"><i class="gh-ico"></i></button>
        <button type="button" role="tab" data-tab="colours" aria-label="Colours" title="Colours"><i class="gh-ico"></i></button>
      </div>
      <button type="button" class="gh-btn gh-close" data-act="close" aria-label="Close parameters">×</button>
    </div>
    <div class="gh-body">
      <section class="gh-pane" data-pane="tune">
        <div class="gh-picks" role="radiogroup" aria-label="Picture">
          <button type="button" role="radio" data-pick="auto">This section</button>
          ${FIELDS.map((p) => `<button type="button" role="radio" data-pick="${p.id}">${p.name}</button>`).join('')}
        </div>
        <div class="gh-node">
          <header class="gh-node-head"><span>01 · Inputs</span><span class="gh-node-meta" data-meta></span></header>
          <div class="gh-node-body"><b class="gh-now" aria-live="polite"></b><div class="gh-params"></div></div>
        </div>
        <svg class="gh-wire" viewBox="0 0 20 28" preserveAspectRatio="none" aria-hidden="true"><path d="M10,0 L10,28"/></svg>
        <div class="gh-node gh-node--rule">
          <header class="gh-node-head"><span>02 · Rule</span><span class="gh-node-meta" data-domain></span></header>
          <div class="gh-node-body">
            <pre class="gh-eq"></pre>
            <p class="gh-note"></p>
            <dl class="gh-read"></dl>
          </div>
        </div>
      </section>
      <section class="gh-pane" data-pane="colours" hidden>
        <p class="gh-lead">Tap one swatch for one colour in five shades, or up to five in a row to build a scale.</p>
        <div class="gh-swatches">${POTENTIALS_SWATCHES.filter((w) => w.id !== 'night').map((w) => `<button type="button" class="gh-sw" data-sw="${w.hex}" title="${w.name}" aria-label="${w.name}" aria-pressed="false" style="--c: ${w.hex}"><i></i></button>`).join('')}</div>
        <div class="gh-scale" aria-hidden="true"></div>
        <div class="gh-row">
          <button type="button" class="gh-btn" data-act="reverse" aria-pressed="false">Reverse</button>
          <button type="button" class="gh-btn" data-act="own">Picture's own</button>
        </div>
        <p class="gh-group">Presets</p>
        <div class="gh-presets">${Object.entries(PALETTES).map(([k, c]) => `<button type="button" class="gh-preset" data-pal="${k}" aria-pressed="false" style="--g: linear-gradient(90deg, ${c.join(', ')})"><i></i>${PALETTE_NAMES[k]}</button>`).join('')}</div>
      </section>
      <div class="gh-actions">
        <button type="button" class="gh-btn" data-act="reset">Reset all</button>
        <button type="button" class="gh-btn gh-btn--bake" data-act="bake">Save image</button>
      </div>
    </div>`;

  const $ = (s) => root.querySelector(s);
  const fmt = (q, v) => {
    if (q.names) return q.names[v];
    const dp = q.dp ?? (q.step >= 1 ? 0 : q.step >= 0.1 ? 1 : 2);
    const u = q.unit || '';
    return Number(v).toFixed(dp) + (u.length > 2 ? ' ' : '') + u;
  };

  // the numbers the field runs on for one scene: its own changes over the page's defaults
  function settingsFor(id) {
    const s = { turns: valueOf(id, 'turns'), flow: valueOf(id, 'flow'), phi: valueOf(id, 'phi'), scale: valueOf(id, 'scale'), rd: valueOf(id, 'rd') };
    const pt = PATTERNS[valueOf(id, 'pattern')]; s.feed = pt[1]; s.kill = pt[2];
    return s;
  }
  function push(id) { for (const [k, v] of Object.entries(settingsFor(id))) onChange(k, v); }

  function slider(q, v) {
    const id = `gh-${q.k.replace(':', '-')}`;
    const mark = q.mark != null ? `<i class="gh-mark" style="left: ${((q.mark - q.min) / (q.max - q.min)) * 100}%" aria-hidden="true"></i>` : '';
    return `<div class="gh-param" data-k="${q.k}">
      <span class="gh-port" aria-hidden="true"></span>
      <label for="${id}">${q.label}</label><output for="${id}">${fmt(q, v)}</output>
      <div class="gh-range">${mark}<input id="${id}" ${q.hint ? `aria-describedby="${id}-hint"` : ''} type="range" min="${q.min}" max="${q.max}" step="${q.step}" value="${v}"></div>
      ${q.hint ? `<small id="${id}-hint">${q.hint}</small>` : ''}
    </div>`;
  }

  function readouts() {
    const f = fieldOf(target()); const dl = $('.gh-read');
    if (!f?.read) { dl.innerHTML = ''; return; }
    const v = { ...settingsFor(target()), pattern: valueOf(target(), 'pattern') };
    dl.innerHTML = f.read(v).map(([k, x]) => `<div><dt>${k}</dt><dd>${x}</dd></div>`).join('');
  }

  function marks() {
    root.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    root.querySelectorAll('[data-pane]').forEach((p) => (p.hidden = p.dataset.pane !== tab));
    root.querySelectorAll('[data-pick]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.pick === pick)));
    root.querySelectorAll('[data-pal]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pal === palette)));
    root.querySelectorAll('[data-sw]').forEach((b) => { const i = mix.indexOf(b.dataset.sw); b.setAttribute('aria-pressed', String(i >= 0)); b.querySelector('i').textContent = i >= 0 ? i + 1 : ''; });
    $('[data-act="reverse"]').setAttribute('aria-pressed', String(reverse));
  }

  async function render() {
    marks();
    const id = target(); const f = fieldOf(id);
    spec = null;
    if (f) {
      inputs = f.params;
      $('.gh-now').textContent = f.name; $('[data-meta]').textContent = `${f.params.length} inputs`; $('[data-domain]').textContent = f.domain;
      $('.gh-params').innerHTML = f.params.map((q) => slider(q, valueOf(id, q.k))).join('');
      $('.gh-eq').innerHTML = tex(f.equation); $('.gh-note').textContent = f.note;
      readouts();
      return;
    }
    // a plate from the atlas: its own parameters that visibly change it, then Speed, which every plate has
    $('.gh-now').textContent = labelFor(id);
    const sp = await getSpecimen(id);
    if (target() !== id || fieldOf(target())) return;
    spec = sp;
    const qs = sp ? sp.tune.map((q) => ({ k: `p:${q.id}`, id: q.id, with: q.with, label: tex(q.label), min: q.min, max: q.max, step: q.step, unit: ['frac', 'dimensionless', 'index', ''].includes(q.unit) ? '' : tex(q.unit), def: q.default })) : [];
    inputs = [...qs, SPEED];
    $('[data-meta]').textContent = `${inputs.length} input${inputs.length > 1 ? 's' : ''}`;
    $('[data-domain]').textContent = sp?.rule.domain || '';
    $('.gh-params').innerHTML = qs.map((q) => slider(q, sp.params[q.id] ?? q.def)).join('') + slider(SPEED, valueOf(id, 'flow'));
    $('.gh-eq').innerHTML = tex(sp?.rule.equation || '');
    $('.gh-note').innerHTML = tex(sp?.rule.note || '') + (qs.length ? '' : ' This plate keeps its own form; only its speed changes here.');
    $('.gh-read').innerHTML = '';
  }

  root.addEventListener('input', (e) => {
    const n = e.target.closest('.gh-param'); if (!n) return;
    const id = target(); const k = n.dataset.k; let v = parseFloat(e.target.value);
    const q = inputs.find((x) => x.k === k); if (!q) return;
    if (q.mark != null && Math.abs(v - q.mark) < 0.25) { v = q.mark; e.target.value = v; }   // the golden angle catches the slider
    n.querySelector('output').innerHTML = fmt(q, v);
    if (k.startsWith('p:')) { if (spec) { Object.assign(spec.params, q.with || {}, { [q.id]: v }); touched.add(spec); } return; }
    own(id)[k] = v;
    push(id); readouts();
  });

  function showScale(stops) { $('.gh-scale').style.background = stops ? `linear-gradient(90deg, ${stops.join(', ')})` : ''; }
  function applyColours() {
    if (mix.length) {
      let st = buildStopsFromSwatches(mix); if (reverse) st = [...st].reverse();
      palette = 'mix'; onChange('palette', st); showScale(st);
    } else if (palette !== 'auto' && PALETTES[palette]) {
      const st = reverse ? [...PALETTES[palette]].reverse() : PALETTES[palette];
      onChange('palette', reverse ? st : palette); showScale(st);
    } else { palette = 'auto'; onChange('palette', 'auto'); showScale(null); }
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tab) { tab = b.dataset.tab; marks(); return; }
    if (b.dataset.pick) {
      pick = b.dataset.pick; onChange('scene', pick);
      if (pick !== 'auto') push(pick);
      render(); return;
    }
    if (b.dataset.sw) {
      const i = mix.indexOf(b.dataset.sw);
      if (i >= 0) mix.splice(i, 1); else if (mix.length < 5) mix.push(b.dataset.sw);
      if (!mix.length) palette = 'auto';
      applyColours(); marks(); return;
    }
    if (b.dataset.pal) { mix = []; palette = b.dataset.pal; applyColours(); marks(); return; }
    const act = b.dataset.act;
    if (act === 'reverse') { reverse = !reverse; applyColours(); marks(); }
    else if (act === 'own') { mix = []; reverse = false; palette = 'auto'; applyColours(); marks(); }
    else if (act === 'reset') {
      for (const k of Object.keys(store)) delete store[k];
      for (const sp of touched) sp.params = {};
      touched.clear(); mix = []; reverse = false; pick = 'auto'; palette = 'auto';
      showScale(null);
      onChange('scene', 'auto'); onChange('palette', 'auto');
      push(shown); render();
    } else if (act === 'bake') onChange('bake', true);
    else if (act === 'close') onChange('close', true);
  });

  // the page tells the panel which scene is on screen; that scene's own settings go with it
  function setScene(name) { shown = name; if (pick === 'auto') push(name); render(); }
  // the page takes a pick or a colour back when the reader moves on
  function set(k, v) {
    if (k === 'scene') { pick = v; if (v === 'auto') push(shown); }
    if (k === 'palette') { palette = v; if (v === 'auto') { mix = []; reverse = false; showScale(null); } }
    render();
  }

  render();
  return { setScene, set };
}
