// eclipse.js: the day and night toggle, drawn as an eclipse.
// Night is the Earth standing in front of the Sun: the disc in the knob is our Earth, a lit crescent in a fine dot screen
// with the continents turning. Switching to day moves it through a total eclipse (ring, bead, sparks, rays) and the knob
// ends as a small ink sun. One progress value p draws everything: 0 night, 1 day. main.js drives p and the page's light.

const GOLD = '#f6c944', BLACK = '#05070b';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const mixHex = (a, b, t) => {
  const pa = a.match(/\d+(\.\d+)?/g).map(Number), pb = b.match(/\d+(\.\d+)?/g).map(Number);
  return `rgb(${[0, 1, 2].map((i) => Math.round(pa[i] + (pb[i] - pa[i]) * t)).join(',')})`;
};
const rgbOf = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',')})`;

// where the knob is along the track (0 left, 1 right) and how much it stretches, for a progress p
export function knobAt(p) {
  if (p <= 0.38) { const s = p / 0.38; return { u: 1 - 0.5 * easeInOut(s), stretch: 0.04 * Math.sin(Math.PI * s) }; }
  if (p <= 0.62) { const s = (p - 0.38) / 0.24; return { u: 0.5 - 0.02 * s, stretch: 0 }; } // almost still in totality
  const s = (p - 0.62) / 0.38; return { u: 0.48 - 0.48 * easeInOut(s), stretch: 0.04 * Math.sin(Math.PI * s) };
}

// dots laid in rings around a centre, so a small disc reads round (a square grid makes it a square)
function ringDots(ext, pitch, fn) {
  fn(0, 0, 0);
  for (let r = pitch; r <= ext + 0.01; r += pitch) {
    const n = Math.max(6, Math.round((2 * Math.PI * r) / pitch));
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; fn(Math.cos(a) * r, Math.sin(a) * r, r); }
  }
}

export function createEclipse(btn, { getLand = () => null } = {}) {
  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  btn.append(cv);
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1, p = 0, dirty = true, spin = 0, last = 0, ink = 'rgb(240,237,228)';

  function fit() {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(3, Math.max(2, devicePixelRatio || 1));
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    dirty = true;
  }
  function colours() { ink = getComputedStyle(btn).color; dirty = true; }

  // geometry of the knob for the current size
  function geo(at) {
    const kh = H * 0.88, kw = W * 0.49, pad = (H - kh) / 2;
    const { u, stretch } = knobAt(at);
    const x = pad + u * (W - kw - 2 * pad);
    return { kh, kw, pad, x, cx: x + kw / 2, cy: H / 2, stretch };
  }

  function capsule(x, y, w, h) {
    const r = h / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(x + r, y + h); ctx.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5); ctx.closePath();
  }

  // the Earth as a fine dot screen: lit crescent on the side of the Sun (left), continents from the land map, turning
  function earth(cx, cy, R, s) {
    const land = getLand();
    const th = 1.15 * (1 - s);                       // the Sun goes behind the Earth as s runs to 1
    const Lx = -Math.sin(th), Lz = -Math.cos(th);
    const pitch = 1.45, rp = pitch * 0.44;
    ctx.fillStyle = ink;
    for (let y = -R; y <= R; y += pitch) for (let x = -R; x <= R; x += pitch) {
      const dx = x / R, dy = y / R, r2 = dx * dx + dy * dy;
      if (r2 > 0.96) continue;
      const z = Math.sqrt(1 - r2);
      const lit = dx * Lx + z * Lz;
      let v = 0.09;                                  // the night side: a faint screen, so the disc still reads
      if (lit > 0) {
        let l = 0.75;
        if (land) {
          const lon = Math.atan2(dx, z) + spin, lat = Math.asin(clamp(-dy, -1, 1));
          const uu = (((lon / (2 * Math.PI) + 0.5) % 1) + 1) % 1, vv = 0.5 - lat / Math.PI;
          l = land[Math.min(255, (vv * 256) | 0) * 512 + ((uu * 512) | 0)] > 127 ? 1 : 0.62;
        }
        v = l * smooth(0, 0.18, lit);
      }
      if (v < 0.02) continue;
      ctx.globalAlpha = v < 0.2 ? v : 1;
      ctx.beginPath(); ctx.arc(cx + x, cy + y, rp * (v < 0.2 ? 0.8 : Math.sqrt(v)), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // the limb lit by the Sun behind: an arc from the left that closes into a full ring
    const phi = Math.PI * (0.42 + 0.58 * s);
    ctx.fillStyle = ink; ctx.beginPath();
    for (let a = Math.PI - phi; a <= Math.PI + phi; a += pitch / R) {
      const x = cx + Math.cos(a) * (R - 0.4), y = cy + Math.sin(a) * (R - 0.4);
      ctx.moveTo(x + rp, y); ctx.arc(x, y, rp, 0, Math.PI * 2);
    }
    ctx.fill();
  }

  function draw() {
    if (!W) fit();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const g = geo(p);
    const { kh, kw, pad, cx, cy, stretch } = g;

    // the faint icons at the empty ends: a sun on the left at night, a crescent on the right by day
    const leftC = pad + kw / 2, rightC = W - pad - kw / 2;
    const aSun = 0.36 * (1 - smooth(0, 0.12, p)), aMoon = 0.36 * smooth(0.88, 1, p);
    if (aSun > 0.005) dotIcon(leftC, cy, 2.9, aSun, sunAt, [4.4, 6.2]);
    if (aMoon > 0.005) dotIcon(rightC, cy, 5.4, aMoon, crescentAt);

    // the knob: a capsule with a hairline rim and one small highlight, stretching a little in travel
    ctx.save();
    ctx.translate(cx, cy); ctx.scale(1 + stretch, 1 - stretch * 0.5); ctx.translate(-cx, -cy);
    capsule(g.x, pad, kw, kh);
    ctx.fillStyle = ink; ctx.globalAlpha = 0.08; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = ink; ctx.globalAlpha = 0.3; ctx.lineWidth = 0.75; ctx.stroke();
    ctx.globalAlpha = 0.45; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(g.x + kh * 0.42, pad + 1.7); ctx.lineTo(g.x + kh * 0.42 + kw * 0.2, pad + 1.7); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.restore();

    // the disc: Earth (night), black in totality, ink sun (day)
    const rN = kh * 0.3, rT = kh * 0.165, rD = kh * 0.085;
    const R = p <= 0.38 ? rN + (rT - rN) * easeInOut(p / 0.38) : p <= 0.62 ? rT : rT + (rD - rT) * easeInOut((p - 0.62) / 0.38);
    const gold = smooth(0.3, 0.4, p) * (1 - smooth(0.62, 0.7, p));
    const corona = smooth(0.34, 0.42, p) * (1 - smooth(0.6, 0.68, p));

    if (p < 0.4) earth(cx, cy, R, clamp(p / 0.38));
    if (p > 0.3) eclipseDots(cx, cy, R, gold, corona);
    dirty = false;
  }

  // totality and day as the same fine dot screen as the Earth: the black disc, the gold ring and its corona, the bead,
  // then the sparks growing into rays and the ink sun. Each dot takes the strongest of the shapes it falls in.
  function eclipseDots(cx, cy, R, gold, corona) {
    const pitch = 1.45, rp = pitch * 0.44, ext = H * 0.5;
    const black = smooth(0.3, 0.38, p), toInk = smooth(0.62, 0.7, p);
    const bead = p > 0.42 && p < 0.6 ? Math.sin(Math.PI * clamp((p - 0.42) / 0.18)) : 0;
    const bx = Math.cos(-Math.PI / 4) * (R + 0.4), by = Math.sin(-Math.PI / 4) * (R + 0.4);
    const rays = p > 0.62, grow = smooth(0.62, 0.7, p), gap = 1.9 * smooth(0.68, 1, p);
    const r0 = R + 0.8 + gap, len = 0.6 + 2.2 * grow - 0.4 * smooth(0.8, 1, p);
    const rayCol = p < 0.7 ? mixHex(rgbOf(GOLD), ink, toInk) : ink;
    const discCol = p < 0.62 ? BLACK : mixHex(rgbOf(BLACK), ink, toInk);
    const groups = new Map();
    const put = (col, a, x, y, v) => { if (!groups.has(col + a)) groups.set(col + a, { col, a, pts: [] }); groups.get(col + a).pts.push(x, y, v); };
    ringDots(ext, pitch, (x, y, d) => {
      if (d <= R - 0.4) { put(discCol, p < 0.62 ? black : 1, x, y, 1); return; }    // the disc, dense
      const ring = gold * clamp(1 - Math.abs(d - R) / 0.9);                           // the thin ring
      let v = ring, col = GOLD;
      if (corona > 0 && d > R) { const c = 0.42 * corona * Math.pow(clamp(1 - (d - R) / (1.7 * R)), 1.6); if (c > v) v = c; }
      if (bead > 0) { const b = bead * clamp(1 - Math.hypot(x - bx, y - by) / (1 + 2.6 * bead)); if (b > v) { v = b; col = b > 0.7 ? '#fffcec' : GOLD; } }
      if (v > 0.04) put(col, 1, x, y, v);
    });
    // the rays: short dotted lines that grow out of the ring, then let go of the disc
    if (rays) for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      for (let s = r0; s <= r0 + len + 0.01; s += pitch * 0.9) put(rayCol, 1, Math.cos(a) * s, Math.sin(a) * s, 1);
    }
    groups.forEach(({ col, a, pts }) => {
      ctx.fillStyle = col; ctx.globalAlpha = a;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i += 3) { const r = rp * Math.sqrt(pts[i + 2]); ctx.moveTo(cx + pts[i] + r, cy + pts[i + 1]); ctx.arc(cx + pts[i], cy + pts[i + 1], r, 0, Math.PI * 2); }
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  // the faint icons at the empty ends, in the same dot screen: v(x, y) is each dot's strength, 0 to 1
  function dotIcon(cx, cy, ext, alpha, at, rays) {
    const pitch = 1.45, rp = pitch * 0.46;
    ctx.fillStyle = ink; ctx.globalAlpha = alpha; ctx.beginPath();
    const dot = (x, y, v) => { const r = rp * Math.sqrt(Math.min(1, v)); ctx.moveTo(cx + x + r, cy + y); ctx.arc(cx + x, cy + y, r, 0, Math.PI * 2); };
    ringDots(ext, pitch, (x, y) => { const v = at(x, y); if (v >= 0.06) dot(x, y, v); });
    if (rays) for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      for (let s = rays[0]; s <= rays[1] + 0.01; s += pitch) dot(Math.cos(a) * s, Math.sin(a) * s, 0.8);
    }
    ctx.fill(); ctx.globalAlpha = 1;
  }
  // a halftone sun: a full core with a soft edge, and eight dotted rays standing off it
  const sunAt = (x, y) => { const d = Math.hypot(x, y); return d <= 2.2 ? 1 : 0; };
  // a crescent: the disc less a second disc set to the upper right
  const crescentAt = (x, y) => (Math.hypot(x, y) > 5.3 || Math.hypot(x - 2.6, y + 1.9) < 4.1 ? 0 : 1);

  // the knob's own clock: every frame while p moves, a few frames a second at night so the continents turn
  function loop(t) {
    const dt = Math.min(0.1, (t - (loop.t || t)) / 1000); loop.t = t;
    if (p < 0.4) spin += dt * 0.12;
    if (dirty || (p < 0.4 && t - last > 66)) { last = t; draw(); }
    requestAnimationFrame(loop);
  }
  addEventListener('resize', fit);
  colours(); fit();
  requestAnimationFrame(loop);

  return {
    setP(v) { if (v !== p) { p = v; dirty = true; } },
    colours,
    // the knob's centre on the page, in CSS px, for the daylight to spread from
    centre() { const r = btn.getBoundingClientRect(), c = cv.getBoundingClientRect(), g = geo(p); return [c.left + g.cx, r.top + r.height / 2]; },
  };
}
