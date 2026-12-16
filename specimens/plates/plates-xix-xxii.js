// plates-xix-xxii.js — High-Fidelity Food Blooming, Growing & Cellular Packing Specimens XIX–XXII
// Directly inspired by _local/food-atlas-plates/png_raw:
//   XIX:  Punica granatum (punica-granatum.png) — Blooming Blossom -> Voronoi Chambered Ruby Arils
//   XX:   Helianthus annuus (helianthus-annuus.png) — Concentric Anthesis Wave & 34×55 Vogel Capitulum
//   XXI:  Passiflora edulis (passiflora-edulis.png) — 72-Filament Corona Bloom, Fruit Cavity & Chirality Tendril
//   XXII: Citrus maxima (citrus-maxima.png) — Hesperidium Juice Vesicles, Winged Leaf & Oil-Gland Micro-Jet

import {
  SCALE, clearOrFillGround, ramp, hexAlpha, lerp, clamp, smooth01, createRng,
  put, cap, tag, drawHeader, drawFooter, leader, ring, clipCircle, drawStageIndicator
} from '../plate-kit.js';

// Shared polygon half-plane clipper for true pressure-packed Voronoi ruby arils
function clipArilPoly(poly, ax, ay, bx, by) {
  const nx = bx - ax, ny = by - ay;
  const c = (nx * (ax + bx) + ny * (ay + by)) * 0.5;
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    const dp = nx * p[0] + ny * p[1] - c;
    const dq = nx * q[0] + ny * q[1] - c;
    if (dp <= 0) out.push(p);
    if ((dp < 0 && dq > 0) || (dp > 0 && dq < 0)) {
      const t = dp / (dp - dq);
      out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
    }
  }
  return out;
}

// ===========================================================================
// PLATE XIX — Punica granatum (Pomegranate Blooming & Voronoi Aril Packing)
// ===========================================================================
function buildPomegranateChambers(seed, nChambers = 5, arilsPerChamber = 20) {
  const rng = createRng(seed + 1901);
  const chambers = [];
  for (let ch = 0; ch < nChambers; ch++) {
    const a0 = (ch / nChambers) * Math.PI * 2 - Math.PI / 2 + 0.08;
    const a1 = ((ch + 1) / nChambers) * Math.PI * 2 - Math.PI / 2 - 0.08;
    // Build wedge boundary polygon for chamber interior
    const boundary = [[Math.cos((a0 + a1) * 0.5) * 18, Math.sin((a0 + a1) * 0.5) * 18]];
    const arcSteps = 10;
    for (let s = 0; s <= arcSteps; s++) {
      const a = lerp(a0, a1, s / arcSteps);
      boundary.push([Math.cos(a) * 186, Math.sin(a) * 186]);
    }
    // Seed aril centers inside wedge
    const pts = [];
    for (let i = 0; i < arilsPerChamber; i++) {
      const rf = Math.sqrt((i + 0.4 + rng() * 0.45) / arilsPerChamber);
      const r = lerp(34, 172, rf);
      const a = lerp(a0 + 0.08, a1 - 0.08, rng());
      pts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, phase: rng() * 6.28, hue: 0.35 + rng() * 0.45 });
    }
    // Exact Voronoi cell polygon per aril inside the chamber wedge!
    const arils = pts.map((p, idx) => {
      let poly = boundary.map(v => [v[0], v[1]]);
      for (let j = 0; j < pts.length; j++) {
        if (j === idx) continue;
        poly = clipArilPoly(poly, p.x, p.y, pts[j].x, pts[j].y);
        if (poly.length < 3) break;
      }
      if (poly.length < 3) return null;
      // Centroid
      let cx = 0, cy = 0;
      for (const v of poly) { cx += v[0]; cy += v[1]; }
      cx /= poly.length; cy /= poly.length;
      return { poly, cx, cy, phase: p.phase, hue: p.hue };
    }).filter(Boolean);
    chambers.push({ a0, a1, arils });
  }
  return chambers;
}

function drawRoundedAril(ctx, T, aril, turgor, time) {
  const pulse = 0.92 + 0.06 * Math.sin(time * 1.4 + aril.phase);
  const shrink = lerp(0.56, 0.91, turgor) * pulse;
  const pts = aril.poly.map(v => [
    aril.cx + (v[0] - aril.cx) * shrink,
    aril.cy + (v[1] - aril.cy) * shrink,
  ]);
  const n = pts.length;
  const k = 0.24;

  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const pr = pts[(i + n - 1) % n], cu = pts[i], nx = pts[(i + 1) % n];
    const ax = lerp(cu[0], pr[0], k), ay = lerp(cu[1], pr[1], k);
    const bx = lerp(cu[0], nx[0], k), by = lerp(cu[1], nx[1], k);
    if (i === 0) ctx.moveTo(ax, ay); else ctx.lineTo(ax, ay);
    ctx.quadraticCurveTo(cu[0], cu[1], bx, by);
  }
  ctx.closePath();

  // Translucent ruby sarcotesta gradient + inner white seed kernel + specular jewel glint
  const grad = ctx.createRadialGradient(aril.cx - 4, aril.cy - 4, 2, aril.cx, aril.cy, 24);
  grad.addColorStop(0, ramp(clamp(aril.hue + 0.28, 0, 1), 0.95));
  grad.addColorStop(0.65, ramp(clamp(aril.hue, 0, 1), 0.94));
  grad.addColorStop(1, ramp(clamp(aril.hue - 0.25, 0, 1), 0.98));
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = hexAlpha(T.hair, 0.65);
  ctx.lineWidth = 0.85;
  ctx.stroke();

  // Inner pale woody seed kernel
  ctx.fillStyle = hexAlpha(SCALE[4], 0.55);
  ctx.beginPath();
  ctx.ellipse(aril.cx, aril.cy, 3.6 * turgor, 2.2 * turgor, aril.phase, 0, Math.PI * 2);
  ctx.fill();

  // Specular jewel highlight
  ctx.fillStyle = hexAlpha('#FFFFFF', 0.55);
  ctx.beginPath();
  ctx.arc(aril.cx - 3.5, aril.cy - 3.5, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

function drawPomegranateBlossom(ctx, T, cx, cy, sc, bloom, time) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  const open = clamp(bloom + Math.sin(time * 0.9) * 0.08, 0.1, 1);

  // Urceolate (urn-shaped) leathery crimson receptacle tube + flared calyx lobes
  ctx.fillStyle = ramp(0.55, 0.92);
  ctx.strokeStyle = T.hair; ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-14, 54);
  ctx.bezierCurveTo(-24, 34, -26, 4, -22, -16);
  ctx.lineTo(22, -16);
  ctx.bezierCurveTo(26, 4, 24, 34, 14, 54);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // 6 Crinkled scarlet petals unfurling outward from calyx mouth!
  for (let p = 0; p < 6; p++) {
    const f = (p / 5) - 0.5;
    const ang = f * lerp(0.55, 1.85, open) - Math.PI / 2;
    const pLen = lerp(26, 56, open);
    ctx.save();
    ctx.translate(f * 20, -14);
    ctx.rotate(ang + Math.PI / 2);
    ctx.fillStyle = ramp(0.45 + (p % 3) * 0.16, 0.88);
    ctx.strokeStyle = T.hair; ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-18 * open, -pLen * 0.4, -22 * open, -pLen * 0.95, 0, -pLen);
    ctx.bezierCurveTo(22 * open, -pLen * 0.95, 18 * open, -pLen * 0.4, 0, 0);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // Numerous golden stamens erupting from the floral throat
  const nStamens = Math.round(18 * open);
  for (let s = 0; s < nStamens; s++) {
    const sf = (s / Math.max(1, nStamens - 1)) - 0.5;
    const sa = sf * 1.15 * open - Math.PI / 2;
    const sl = 24 + (s % 3) * 6;
    const ex = sf * 14 + Math.cos(sa) * sl, ey = -14 + Math.sin(sa) * sl;
    ctx.strokeStyle = SCALE[4]; ctx.lineWidth = 0.85;
    ctx.beginPath(); ctx.moveTo(sf * 10, -12); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.fillStyle = SCALE[4];
    ctx.beginPath(); ctx.arc(ex, ey, 2.0, 0, Math.PI * 2); ctx.fill();
  }

  // Thick triangular persistent calyx crown lobes
  for (let k = -2; k <= 2; k++) {
    ctx.fillStyle = ramp(0.32, 0.95);
    ctx.strokeStyle = T.hair; ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(k * 9 - 6, -12);
    ctx.lineTo(k * 12, -26 - (2 - Math.abs(k)) * 3);
    ctx.lineTo(k * 9 + 6, -12);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

export const plateXIX = {
  id: 'plate19',
  roman: 'XIX',
  latin: 'Punica granatum',
  common: 'Pomegranate — Blossom Anthesis & Voronoi Chamber Aril Packing',
  category: 'Botanical',
  group: 'Plants & Food',
  process: 'Packing & Cells',
  language: 'Canvas 2D · Voronoi Bio',
  defaultNight: false,
  paramLabel: 'Aril Turgor / Ripeness',
  paramMin: 0.20,
  paramMax: 1.0,
  paramDefault: 0.86,
  description: 'Chambered pomegranate pericarp cross-section showing pressure-packed polyhedral Voronoi ruby arils separated by carpellary septa, paired with urceolate blossom anthesis.',
  story: {
    nature: 'Each pomegranate aril begins as a spherical ovule; as the juicy sarcotesta swells inside the tough leathery rind, neighboring arils press together into sparkling polyhedral Voronoi facets.',
    physics: 'Turgor expansion under rigid spatial confinement solves a natural 3D Voronoi tessellation inside 5–7 carpellary chambers, maximizing juice volume (~600–800 arils) with zero wasted voids.',
    design: 'Try the Ruby, Blossom & Pith palette or Potentialˢ Thermal; isolate Asset 1 for stained-glass cellular patterns or Asset 2 for blooming botanical illustrations.',
  },
  assets: [
    { id: 'fig1', label: 'Voronoi Aril Pericarp Cross-Section', cx: 305, cy: 535, r: 250 },
    { id: 'fig2', label: 'Blooming Urceolate Blossom & Stamens', cx: 745, cy: 215, r: 104 },
    { id: 'fig3', label: 'Single Faceted Ruby Aril & Seed', cx: 745, cy: 452, r: 84 },
    { id: 'fig4', label: 'Persistent Calyx Crown Silhouette', cx: 745, cy: 690, r: 89 },
    { id: 'fig5', label: 'Confined Turgor Voronoi Compression', cx: 745, cy: 905, r: 79 },
  ],
  sources: 'food-atlas/punica-granatum.png · Holland et al. (Hort. Rev. 2009) · Voronoi Packing Mechanics',
  create(seed) {
    let lastKey = '';
    let chambers = buildPomegranateChambers(seed, 5, 20);

    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        const turgor = clamp(params.turgor ?? param, 0.2, 1.0);
        const nCh = Math.round(clamp(params.chambers ?? 5, 4, 7));
        const bloom = clamp(params.bloom ?? 0.78, 0.1, 1.0);
        const key = `${nCh}`;
        if (key !== lastKey) {
          lastKey = key;
          chambers = buildPomegranateChambers(seed, nCh, 19);
        }
        clearOrFillGround(ctx, T);

        if (textureOnly) {
          ctx.save();
          ctx.translate(ctx.canvas.width / 2, ctx.canvas.height / 2);
          ctx.scale(2.1, 2.1);
          for (const ch of chambers) for (const a of ch.arils) drawRoundedAril(ctx, T, a, turgor, time);
          ctx.restore();
          return;
        }

        drawHeader(ctx, T, 'XIX', 'FOOD & BOTANY · PUNICA GRANATUM');
        const MX = 305, MY = 535, MR = 224;

        ctx.save();
        ctx.translate(MX, MY);
        // Outer leathery pericarp rind (exocarp + creamy mesocarp pith)
        ctx.fillStyle = ramp(0.45, 0.92);
        ctx.strokeStyle = T.hair; ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let i = 0; i <= 90; i++) {
          const a = (i / 90) * Math.PI * 2;
          const r = MR * (0.98 + 0.025 * Math.cos(a * nCh));
          const x = Math.cos(a) * r, y = Math.sin(a) * r;
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Pale spongy pith mesocarp & radial carpellary septa
        ctx.fillStyle = T.transparent ? hexAlpha(SCALE[4], 0.22) : T.cardSolid;
        ctx.strokeStyle = hexAlpha(T.hair, 0.45); ctx.lineWidth = 1.0;
        ctx.beginPath();
        for (let i = 0; i <= 90; i++) {
          const a = (i / 90) * Math.PI * 2;
          const r = MR * 0.90 * (0.98 + 0.022 * Math.cos(a * nCh));
          const x = Math.cos(a) * r, y = Math.sin(a) * r;
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Voronoi pressure-packed ruby arils in every chamber!
        for (const ch of chambers) {
          for (const aril of ch.arils) {
            drawRoundedAril(ctx, T, aril, turgor, time);
          }
        }
        // Central white pith columella star
        ctx.fillStyle = T.cardSolid; ctx.strokeStyle = hexAlpha(T.hair, 0.5); ctx.lineWidth = 1.0;
        ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();

        cap(ctx, T, '1', `CHAMBERED VORONOI ARILS (${nCh} CARPELS)`, 40, 995);

        leader(ctx, T, MX + 145, MY - 140, 26, 640, 215);
        leader(ctx, T, MX + 95, MY - 20, 22, 655, 452);
        leader(ctx, T, MX + 30, MY + 175, 24, 655, 690);
        leader(ctx, T, MX - 90, MY + 135, 20, 667, 905);

        // Fig 2: Blooming Scarlet Urceolate Blossom
        ring(ctx, T, 745, 215, 105, true);
        clipCircle(ctx, 745, 215, 103, () => {
          drawPomegranateBlossom(ctx, T, 745, 226, 1.05, bloom, time);
        });
        cap(ctx, T, '2', 'BLOSSOM ANTHESIS & STAMENS', 640, 340);

        // Fig 3: Single Magnified Polyhedral Ruby Aril & Woody Seed Kernel
        ring(ctx, T, 745, 452, 85, true);
        ctx.save();
        ctx.translate(745, 452);
        const aGrad = ctx.createRadialGradient(-14, -18, 4, 0, 0, 56);
        aGrad.addColorStop(0, SCALE[4]);
        aGrad.addColorStop(0.35, SCALE[2]);
        aGrad.addColorStop(1, SCALE[0]);
        ctx.fillStyle = aGrad; ctx.strokeStyle = T.hair; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-26, -42); ctx.lineTo(24, -46); ctx.lineTo(44, -6);
        ctx.lineTo(26, 44); ctx.lineTo(-18, 48); ctx.lineTo(-42, 6);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Inner translucent seed kernel + facet ridges
        ctx.fillStyle = hexAlpha(SCALE[4], 0.72);
        ctx.beginPath(); ctx.ellipse(-2, 4, 14, 24, 0.12, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = hexAlpha('#FFFFFF', 0.55); ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(-26, -42); ctx.lineTo(-8, -14); ctx.lineTo(24, -46); ctx.stroke();
        ctx.restore();
        cap(ctx, T, '3', 'POLYHEDRAL ARIL & SEED', 652, 557);

        // Fig 4: Persistent Crown Calyx & Whole Fruit Silhouette
        ring(ctx, T, 745, 690, 90, true);
        const frGrad = ctx.createRadialGradient(728, 678, 6, 745, 698, 56);
        frGrad.addColorStop(0, SCALE[3]);
        frGrad.addColorStop(0.65, SCALE[2]);
        frGrad.addColorStop(1, SCALE[0]);
        ctx.fillStyle = frGrad; ctx.strokeStyle = T.hair; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(745, 702, 48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Crown calyx teeth atop fruit
        ctx.fillStyle = SCALE[1];
        ctx.beginPath();
        ctx.moveTo(728, 656); ctx.lineTo(722, 632); ctx.lineTo(734, 646);
        ctx.lineTo(745, 626); ctx.lineTo(756, 646); ctx.lineTo(768, 632); ctx.lineTo(762, 656);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        cap(ctx, T, '4', 'PERSISTENT CALYX CROWN', 655, 800);

        // Fig 5: Turgor Sphere -> Voronoi Polyhedron Compression Morph
        ring(ctx, T, 745, 905, 80, true);
        const comp = 0.5 + 0.5 * Math.sin(time * 1.1);
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          const dist = lerp(38, 25, comp);
          const cx = 745 + Math.cos(a) * dist, cy = 905 + Math.sin(a) * dist;
          ctx.fillStyle = ramp(k / 5, 0.72); ctx.strokeStyle = T.hair; ctx.lineWidth = 1.0;
          ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = SCALE[2]; ctx.strokeStyle = T.hair;
        ctx.beginPath(); ctx.arc(745, 905, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        cap(ctx, T, '5', 'CONFINED PACKING PRESSURE', 655, 1005);

        drawFooter(ctx, T, 'Punica granatum',
          `CARPELS=${nCh} · TURGOR=${(turgor * 100).toFixed(0)}% · BLOOM=${(bloom * 100).toFixed(0)}% · SEED ${seed}`,
          'Inspired by food-atlas/punica-granatum.png · confined Voronoi aril morphogenesis.');
      }
    };
  }
};

// ===========================================================================
// PLATE XX — Helianthus annuus (Sunflower Anthesis Wave & 34×55 Capitulum)
// ===========================================================================
const GOLDEN_ANG = Math.PI * (3 - Math.sqrt(5)); // 137.507764°

function drawSunflowerHead(ctx, T, cx, cy, R, anthesisWave, rayUnfurl, nFlorets, time) {
  const discR = R * 0.62;

  // 1. Outer green/palette phyllaries (involucral bracts behind petals)
  const nRay = 34; // Fibonacci ray ligule count!
  for (let i = 0; i < nRay; i++) {
    const a = (i / nRay) * Math.PI * 2 + time * 0.04;
    const pLen = R * lerp(0.18, 0.42, rayUnfurl) * (0.92 + 0.08 * Math.sin(i * 5));
    const pWid = R * 0.075 * lerp(0.45, 1.0, rayUnfurl);
    ctx.save();
    ctx.translate(cx + Math.cos(a) * (discR * 0.94), cy + Math.sin(a) * (discR * 0.94));
    ctx.rotate(a + Math.sin(time * 1.1 + i * 0.5) * 0.03);
    const pGrad = ctx.createLinearGradient(0, 0, pLen, 0);
    pGrad.addColorStop(0, SCALE[3]);
    pGrad.addColorStop(0.55, SCALE[4]);
    pGrad.addColorStop(1, ramp(0.95, 0.9));
    ctx.fillStyle = pGrad;
    ctx.strokeStyle = T.hair;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(pLen * 0.30, -pWid, pLen * 0.78, -pWid * 0.72, pLen, 0);
    ctx.bezierCurveTo(pLen * 0.78, pWid * 0.72, pLen * 0.30, pWid, 0, 0);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Dual parallel ligule veins
    ctx.strokeStyle = hexAlpha(SCALE[2], 0.38); ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(4, -pWid * 0.18); ctx.lineTo(pLen * 0.86, -pWid * 0.08);
    ctx.moveTo(4, pWid * 0.18); ctx.lineTo(pLen * 0.86, pWid * 0.08);
    ctx.stroke();
    ctx.restore();
  }

  // 2. Disc receptacle backing
  ctx.fillStyle = T.transparent ? hexAlpha(SCALE[0], 0.25) : T.cardSolid;
  ctx.strokeStyle = T.hair; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(cx, cy, discR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // 3. 34×55 Golden-Angle Disc Florets with Centripetal Anthesis Blooming Wave!
  // In real sunflowers, florets bloom in concentric rings moving INWARD from rim (f=1) to center (f=0) over ~7 days!
  const waveRadius = 1.0 - anthesisWave; // moves from 1.0 -> 0.0
  for (let i = 0; i < nFlorets; i++) {
    const f = Math.sqrt((i + 0.5) / nFlorets); // normalized radius [0..1]
    const r = f * (discR * 0.95);
    const a = i * GOLDEN_ANG + time * 0.03;
    const fx = cx + Math.cos(a) * r;
    const fy = cy + Math.sin(a) * r;
    const seedR = lerp(2.2, 4.6, f) * (R / 235);

    // Distance to active blooming anthesis ring
    const dWave = f - waveRadius;
    if (Math.abs(dWave) < 0.09) {
      // ACTIVE ANTHESIS RING: glowing golden 5-pointed stellate floret + pollen!
      ctx.fillStyle = SCALE[4];
      ctx.strokeStyle = T.hair; ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.arc(fx, fy, seedR * 1.38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = SCALE[2];
      ctx.beginPath(); ctx.arc(fx, fy, seedR * 0.5, 0, Math.PI * 2); ctx.fill();
    } else if (dWave >= 0.09) {
      // ALREADY POLLINATED OUTER RING: maturing dark striped achene seed
      ctx.fillStyle = ramp(clamp(0.08 + (1 - f) * 0.28, 0, 1), 0.94);
      ctx.strokeStyle = hexAlpha(T.hair, 0.55); ctx.lineWidth = 0.5;
      ctx.beginPath(); ctx.ellipse(fx, fy, seedR * 1.15, seedR * 0.78, a, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      // UNOPENED INNER BUDS: tightly packed green/violet pentagonal primordia
      ctx.fillStyle = ramp(clamp(0.35 + f * 0.45, 0, 1), 0.85);
      ctx.beginPath(); ctx.arc(fx, fy, seedR * 0.88, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export const plateXX = {
  id: 'plate20',
  roman: 'XX',
  latin: 'Helianthus annuus',
  common: 'Sunflower — Concentric Anthesis Wave & 34×55 Parastichy',
  category: 'Botanical',
  group: 'Plants & Food',
  process: 'Blooming & Unfurling',
  language: 'Canvas 2D · Vogel Math',
  defaultNight: false,
  paramLabel: 'Anthesis Wave Progress',
  paramMin: 0.0,
  paramMax: 1.0,
  paramDefault: 0.52,
  description: 'Composite sunflower head uniting 34 unfurling ray ligules with 650 golden-angle disc florets blooming sequentially inward in a luminous concentric anthesis wave.',
  story: {
    nature: 'A sunflower is not one flower but up to 2,000 tiny tubular florets arranged in intersecting 34 and 55 Fibonacci spirals. Over 7–10 days, a golden ring of blooming florets marches steadily from rim to center.',
    physics: 'Young sunflower stems track the sun from east to west by growing faster on the shaded east side during the day and faster on the west side at night—driven by a circadian auxin clock (Atamian et al., Science 2016).',
    design: 'Switch to Citrus & Saffron or Potentialˢ Thermal; expand Asset 1 for solar emblem graphics or drag Anthesis Progress in Koyaanisqatsi time-lapse mode to watch the blooming ring march inward.',
  },
  assets: [
    { id: 'fig1', label: 'Blooming Sunflower 34×55 Capitulum', cx: 305, cy: 535, r: 250 },
    { id: 'fig2', label: 'Tubular Disc Floret Anthesis Stages', cx: 745, cy: 215, r: 104 },
    { id: 'fig3', label: '34 & 55 Fibonacci Parastichy Spirals', cx: 745, cy: 452, r: 84 },
    { id: 'fig4', label: 'Circadian Auxin Solar Tracking Arc', cx: 745, cy: 690, r: 89 },
    { id: 'fig5', label: 'Striped Sunflower Cypsela Kernel', cx: 745, cy: 905, r: 79 },
  ],
  sources: 'Vogel (1979) · Atamian et al. (Science 2016) · food-atlas/helianthus-annuus.png',
  create(seed) {
    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        clearOrFillGround(ctx, T);
        const wave = clamp((params.anthesis ?? param) + Math.sin(time * 0.42) * 0.14, 0.02, 0.98);
        const rayOpen = clamp(params.rays ?? 0.92, 0.1, 1.0);
        const nFlorets = Math.round(clamp(params.florets ?? 620, 220, 900));

        if (textureOnly) {
          drawSunflowerHead(ctx, T, ctx.canvas.width / 2, ctx.canvas.height / 2, ctx.canvas.width * 0.48, wave, rayOpen, nFlorets, time);
          return;
        }

        drawHeader(ctx, T, 'XX', 'FOOD & BOTANY · HELIANTHUS ANNUUS');
        const MX = 305, MY = 535, MR = 240;
        drawSunflowerHead(ctx, T, MX, MY, MR, wave, rayOpen, nFlorets, time);
        cap(ctx, T, '1', `CENTRIPETAL ANTHESIS WAVE (${nFlorets} FLORETS)`, 40, 995);

        leader(ctx, T, MX + 88, MY - 48, 26, 640, 215);
        leader(ctx, T, MX, MY, 34, 655, 452);
        leader(ctx, T, MX + 170, MY + 90, 24, 655, 690);
        leader(ctx, T, MX - 110, MY + 85, 22, 667, 905);

        // Fig 2: 3-stage Tubular Disc Floret (Bud -> Anther Pollen -> Bifurcate Stigma)
        ring(ctx, T, 745, 215, 105, true);
        const stages = ['BUD', 'POLLEN', 'STIGMA'];
        stages.forEach((st, idx) => {
          const fx = 698 + idx * 47, fy = 258;
          // Achene base
          ctx.fillStyle = SCALE[0]; ctx.strokeStyle = T.hair; ctx.lineWidth = 1.0;
          ctx.beginPath(); ctx.ellipse(fx, fy, 6, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Corolla tube
          ctx.fillStyle = SCALE[3 + (idx === 1 ? 1 : 0)];
          ctx.beginPath(); ctx.roundRect(fx - 5, fy - 42, 10, 30, 3); ctx.fill(); ctx.stroke();
          if (idx === 1) {
            ctx.fillStyle = SCALE[4];
            ctx.beginPath(); ctx.arc(fx, fy - 49, 6, 0, Math.PI * 2); ctx.fill();
          } else if (idx === 2) {
            // Curled bipartite stigma horns
            ctx.strokeStyle = SCALE[2]; ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(fx, fy - 42); ctx.quadraticCurveTo(fx - 2, fy - 64, fx - 14, fy - 58);
            ctx.moveTo(fx, fy - 42); ctx.quadraticCurveTo(fx + 2, fy - 64, fx + 14, fy - 58);
            ctx.stroke();
          }
          put(ctx, st, fx, 286, 9, T.mute, 'center');
        });
        cap(ctx, T, '2', 'TUBULAR FLORET ANTHESIS', 640, 340);

        // Fig 3: Intersecting 21 / 34 Fibonacci Parastichy Curve Families
        ring(ctx, T, 745, 452, 85, true);
        [[13, 1, SCALE[0]], [21, -1, SCALE[3]]].forEach(([cnt, dir, col]) => {
          ctx.strokeStyle = hexAlpha(col, 0.72); ctx.lineWidth = 0.9;
          for (let k = 0; k < cnt; k++) {
            const a0 = (k / cnt) * Math.PI * 2 + time * 0.08 * dir;
            ctx.beginPath();
            for (let s = 0; s <= 24; s++) {
              const f = s / 24;
              const r = f * 76;
              const a = a0 + dir * f * 1.85;
              const px = 745 + Math.cos(a) * r, py = 452 + Math.sin(a) * r;
              s === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
            }
            ctx.stroke();
          }
        });
        cap(ctx, T, '3', 'FIBONACCI PARASTICHY ARCS', 650, 557);

        // Fig 4: Circadian Heliotropism East -> West Solar Arc
        ring(ctx, T, 745, 690, 90, true);
        const sunPh = (time * 0.25) % 1;
        const sunAng = lerp(Math.PI, 0, sunPh);
        ctx.strokeStyle = hexAlpha(T.mute, 0.45); ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.arc(745, 725, 62, Math.PI, 0); ctx.stroke();
        ctx.setLineDash([]);
        const sx = 745 + Math.cos(sunAng) * 62, sy = 725 - Math.sin(sunAng) * 62;
        ctx.fillStyle = SCALE[4];
        ctx.beginPath(); ctx.arc(sx, sy, 7.5, 0, Math.PI * 2); ctx.fill();
        // Bending stem tracking the Sun
        const bend = Math.cos(sunAng) * 24;
        ctx.strokeStyle = SCALE[1]; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(745, 756); ctx.quadraticCurveTo(745 + bend * 0.4, 722, 745 + bend, 704); ctx.stroke();
        ctx.fillStyle = SCALE[3];
        ctx.beginPath(); ctx.arc(745 + bend, 704, 7, 0, Math.PI * 2); ctx.fill();
        tag(ctx, T, 'E → W AUXIN TRACK', 745, 756);
        cap(ctx, T, '4', 'CIRCADIAN HELIOTROPISM', 655, 800);

        // Fig 5: Striped Sunflower Achene Seed
        ring(ctx, T, 745, 905, 80, true);
        ctx.fillStyle = SCALE[0]; ctx.strokeStyle = T.hair; ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(745, 954);
        ctx.bezierCurveTo(718, 922, 718, 868, 745, 856);
        ctx.bezierCurveTo(772, 868, 772, 922, 745, 954);
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = SCALE[4]; ctx.lineWidth = 2.2;
        for (const s of [-10, 0, 10]) {
          ctx.beginPath(); ctx.moveTo(745 + s * 0.4, 946); ctx.quadraticCurveTo(745 + s * 1.4, 902, 745 + s * 0.5, 862); ctx.stroke();
        }
        cap(ctx, T, '5', 'CYPSELA ACHENE SEED', 660, 1005);

        drawFooter(ctx, T, 'Helianthus annuus',
          `φ=137.508° · FLORETS=${nFlorets} · ANTHESIS=${(wave * 100).toFixed(0)}% · SEED ${seed}`,
          'Inspired by food-atlas/helianthus-annuus.png · centripetal anthesis & circadian tracking.');
      }
    };
  }
};

// ===========================================================================
// PLATE XXI — Passiflora edulis (Corona Blooming, Fruit & Perversion Tendril)
// ===========================================================================
function drawPassifloraFlower(ctx, T, cx, cy, R, bloom, nFilaments, time) {
  ctx.save();
  ctx.translate(cx, cy);
  const open = clamp(bloom, 0.08, 1.0);

  // 1. 10 Perianth Tepals (5 outer sepals + 5 inner petals alternating at 36°)
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2 + time * 0.04;
    const isSepal = i % 2 === 0;
    const len = R * (isSepal ? 0.96 : 0.90) * lerp(0.35, 1.0, open);
    const wid = R * (isSepal ? 0.21 : 0.18) * lerp(0.5, 1.0, open);
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = isSepal ? hexAlpha(SCALE[1], 0.24) : (T.transparent ? hexAlpha(SCALE[4], 0.24) : T.cardSolid);
    ctx.strokeStyle = T.hair; ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(len * 0.35, -wid, len * 0.82, -wid * 0.7, len, 0);
    ctx.bezierCurveTo(len * 0.82, wid * 0.7, len * 0.35, wid, 0, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Central sepal keel rib
    ctx.strokeStyle = hexAlpha(SCALE[0], 0.45); ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(len * 0.92, 0); ctx.stroke();
    ctx.restore();
  }

  // 2. Banded Waving Coronal Filaments (iconic Passiflora concentric colour rings!)
  const fCount = Math.round(nFilaments);
  for (let i = 0; i < fCount; i++) {
    const a = (i / fCount) * Math.PI * 2 + time * 0.06;
    const fLen = R * 0.76 * lerp(0.25, 1.0, open);
    const wave = Math.sin(time * 2.2 + i * 0.45) * 7.5 * open;
    ctx.save();
    ctx.rotate(a);
    // 3 banded segments (inner violet -> mid crimson/white -> outer crimped gold tip)
    const segs = [[0.14, 0.42, SCALE[0], 2.2], [0.42, 0.72, SCALE[1], 1.5], [0.72, 1.0, SCALE[4], 1.05]];
    for (const [s0, s1, col, lw] of segs) {
      ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(fLen * s0, wave * s0 * 0.3);
      ctx.quadraticCurveTo(fLen * (s0 + s1) * 0.5, wave * ((s0 + s1) * 0.5), fLen * s1, -wave * s1 * 0.35);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. 5 Versatile T-Shaped Stamens (Anthers)
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2 + time * 0.10;
    const r = R * 0.36 * open;
    const ax = Math.cos(a) * r, ay = Math.sin(a) * r;
    ctx.strokeStyle = SCALE[3]; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(ax, ay); ctx.stroke();
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = SCALE[4]; ctx.strokeStyle = T.hair; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.ellipse(0, 0, R * 0.088 * open, R * 0.040 * open, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // 4. Central Ovary & 3 Clavate Stigmas (120° triad)
  ctx.fillStyle = SCALE[1]; ctx.strokeStyle = T.hair; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.arc(0, 0, R * 0.11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 - Math.PI / 6 + time * 0.10;
    const sx = Math.cos(a) * R * 0.24 * open, sy = Math.sin(a) * R * 0.24 * open;
    ctx.strokeStyle = SCALE[0]; ctx.lineWidth = 3.0;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(sx, sy); ctx.stroke();
    ctx.fillStyle = SCALE[2]; ctx.strokeStyle = T.hair; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.arc(sx, sy, R * 0.052 * open, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

export const plateXXI = {
  id: 'plate21',
  roman: 'XXI',
  latin: 'Passiflora edulis',
  common: 'Passionflower — Radial Corona Bloom, Fruit & Perversion Tendril',
  category: 'Botanical',
  group: 'Plants & Food',
  process: 'Blooming & Unfurling',
  language: 'Canvas 2D · Floral Kinematics',
  defaultNight: false,
  paramLabel: 'Corona Bloom Opening',
  paramMin: 0.10,
  paramMax: 1.0,
  paramDefault: 0.88,
  description: 'Passiflora edulis blooming flower with 10 perianth tepals, 72 banded waving coronal filaments, halved parietal fruit cavity, and Goriely–Tabor chirality-reversing tendril.',
  story: {
    nature: 'Passionflower blossoms open for a single day, displaying 5-fold outer symmetry, 72 banded fragrance filaments, 5 pollen-bearing anthers, and a 3-fold stigma triad—before swelling into purple maracuja fruit.',
    physics: 'Once a climbing Passiflora tendril grabs a support, its two anchored ends cannot spin; to shorten elastically without net twist, it forms a left-handed helix and right-handed helix joined by a geometric "tendril perversion".',
    design: 'Expand Asset 1 as a hypnotic radial flower mandala, Asset 2 for culinary maracuja fruit graphics, or Asset 3 for elastic helix physics.',
  },
  assets: [
    { id: 'fig1', label: 'Blooming 72-Filament Corona Blossom', cx: 305, cy: 535, r: 250 },
    { id: 'fig2', label: 'Halved Maracuja Fruit & Parietal Arils', cx: 745, cy: 215, r: 104 },
    { id: 'fig3', label: 'Tendril Helical Perversion (L ↔ R)', cx: 745, cy: 452, r: 84 },
    { id: 'fig4', label: '3-Lobed Serrate Passiflora Leaf', cx: 745, cy: 690, r: 89 },
    { id: 'fig5', label: 'Mucilaginous Aril & Pitted Seed', cx: 745, cy: 905, r: 79 },
  ],
  sources: 'food-atlas/passiflora-edulis.png · Goriely & Tabor (PRL 1998) · Darwin (Climbing Plants)',
  create(seed) {
    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        clearOrFillGround(ctx, T);
        const bloom = clamp((params.bloom ?? param) + Math.sin(time * 0.5) * 0.08, 0.1, 1.0);
        const nFil = Math.round(clamp(params.filaments ?? 72, 36, 108));
        const coil = clamp(params.tendril ?? 0.65, 0.1, 1.0);

        if (textureOnly) {
          drawPassifloraFlower(ctx, T, ctx.canvas.width / 2, ctx.canvas.height / 2, ctx.canvas.width * 0.47, bloom, nFil, time);
          return;
        }

        drawHeader(ctx, T, 'XXI', 'FOOD & BOTANY · PASSIFLORA EDULIS');
        const MX = 305, MY = 535, MR = 242;
        drawPassifloraFlower(ctx, T, MX, MY, MR, bloom, nFil, time);
        cap(ctx, T, '1', `RADIAL CORONA ANTHESIS (${nFil} FILAMENTS)`, 40, 995);

        leader(ctx, T, MX, MY, 28, 640, 215);
        leader(ctx, T, MX + 150, MY - 95, 24, 655, 452);
        leader(ctx, T, MX + 145, MY + 115, 24, 655, 690);
        leader(ctx, T, MX - 95, MY + 150, 20, 667, 905);

        // Fig 2: Halved Purple Passionfruit Cavity (passiflora-edulis.png)
        ring(ctx, T, 745, 215, 105, true);
        ctx.fillStyle = SCALE[0]; ctx.strokeStyle = T.hair; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(745, 215, 76, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Creamy mesocarp pith wall
        ctx.fillStyle = T.cardSolid;
        ctx.beginPath(); ctx.arc(745, 215, 65, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // 3 Parietal placentae packed with golden mucilaginous aril sacs
        for (let i = 0; i < 34; i++) {
          const a = (i / 34) * Math.PI * 2 + (i % 2) * 0.08;
          const r = i < 18 ? 44 : 24;
          const ax = 745 + Math.cos(a) * r, ay = 215 + Math.sin(a) * r;
          ctx.fillStyle = SCALE[4]; ctx.strokeStyle = SCALE[3]; ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.ellipse(ax, ay, 9.5, 5.2, a, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = SCALE[0];
          ctx.beginPath(); ctx.ellipse(ax, ay, 4.4, 2.4, a, 0, Math.PI * 2); ctx.fill();
        }
        cap(ctx, T, '2', 'HALVED FRUIT & ARIL CAVITY', 640, 340);

        // Fig 3: Goriely–Tabor Tendril Perversion (left-handed helix reversing to right-handed!)
        ring(ctx, T, 745, 452, 85, true);
        ctx.strokeStyle = SCALE[1]; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        ctx.beginPath();
        const turns = lerp(2.5, 7.5, coil);
        for (let i = 0; i <= 140; i++) {
          const s = (i / 140) * 2 - 1; // [-1..1], perversion reversal at s = 0!
          const handed = Math.tanh(s * 5.0);
          const phi = Math.abs(s) * Math.PI * 2 * turns + time * 0.9;
          const rad = 18 * Math.min(1, Math.abs(s) * 3.5) * (1 - Math.abs(s) * 0.25);
          const px = 745 + s * 66 + Math.cos(phi) * 4;
          const py = 452 + handed * Math.sin(phi) * rad;
          i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.stroke();
        // Perversion inversion inflection point marker
        ctx.fillStyle = SCALE[3];
        ctx.beginPath(); ctx.arc(745, 452, 4.5, 0, Math.PI * 2); ctx.fill();
        tag(ctx, T, 'L ⇄ R PERVERSION', 745, 504);
        cap(ctx, T, '3', 'HELICAL TENDRIL PERVERSION', 648, 557);

        // Fig 4: 3-Lobed Passiflora edulis Leaf Silhouette
        ring(ctx, T, 745, 690, 90, true);
        ctx.save();
        ctx.translate(745, 735);
        for (const [ang, len, wid] of [[0, 92, 26], [-0.72, 74, 21], [0.72, 74, 21]]) {
          ctx.save();
          ctx.rotate(ang - Math.PI / 2);
          ctx.fillStyle = hexAlpha(SCALE[1], 0.30); ctx.strokeStyle = T.hair; ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(len * 0.35, -wid, len * 0.78, -wid * 0.75, len, 0);
          ctx.bezierCurveTo(len * 0.78, wid * 0.75, len * 0.35, wid, 0, 0);
          ctx.fill(); ctx.stroke();
          ctx.strokeStyle = SCALE[0]; ctx.lineWidth = 0.9;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len * 0.92, 0); ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
        cap(ctx, T, '4', '3-LOBED FOLIAR LAMINA', 655, 800);

        // Fig 5: Single Translucent Golden Aril & Pitted Seed
        ring(ctx, T, 745, 905, 80, true);
        ctx.fillStyle = hexAlpha(SCALE[4], 0.55); ctx.strokeStyle = SCALE[3]; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(745, 905, 34, 20, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = SCALE[0]; ctx.strokeStyle = T.hair;
        ctx.beginPath(); ctx.ellipse(745, 905, 19, 11, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        cap(ctx, T, '5', 'MUCILAGINOUS ARIL SAC', 658, 1005);

        drawFooter(ctx, T, 'Passiflora edulis',
          `TEPALS=10 · CORONA=${nFil} · STAMENS=5 · STIGMAS=3 · SEED ${seed}`,
          'Inspired by food-atlas/passiflora-edulis.png · floral kinematics & tendril perversion.');
      }
    };
  }
};

// ===========================================================================
// PLATE XXII — Citrus maxima (Hesperidium Turgor Vesicles & Oil Micro-Jets)
// ===========================================================================
function drawCitrusCrossSection(ctx, T, cx, cy, R, nLocules, turgor, time) {
  ctx.save();
  ctx.translate(cx, cy);

  // 1. Outer oil-gland flavedo rind
  ctx.fillStyle = SCALE[3]; ctx.strokeStyle = T.hair; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Schizolysigenous essential-oil glands embedded along outer flavedo perimeter
  const nGlands = 64;
  for (let g = 0; g < nGlands; g++) {
    const a = (g / nGlands) * Math.PI * 2;
    const gr = R * 0.955;
    ctx.fillStyle = SCALE[4];
    ctx.beginPath(); ctx.arc(Math.cos(a) * gr, Math.sin(a) * gr, 2.3, 0, Math.PI * 2); ctx.fill();
  }

  // 2. Spongy pale albedo mesocarp wall
  ctx.fillStyle = T.transparent ? hexAlpha(SCALE[4], 0.22) : T.cardSolid;
  ctx.strokeStyle = hexAlpha(T.hair, 0.45); ctx.lineWidth = 1.0;
  ctx.beginPath(); ctx.arc(0, 0, R * 0.91, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // 3. Radial Carpellary Locules packed with Spindle-Shaped Juice Vesicles!
  const innerR = R * 0.81;
  const hubR = R * 0.11;
  for (let loc = 0; loc < nLocules; loc++) {
    const a0 = (loc / nLocules) * Math.PI * 2 - Math.PI / 2 + 0.045;
    const a1 = ((loc + 1) / nLocules) * Math.PI * 2 - Math.PI / 2 - 0.045;
    const aMid = (a0 + a1) * 0.5;

    // Locule membrane pocket
    ctx.fillStyle = hexAlpha(SCALE[4], 0.26);
    ctx.strokeStyle = hexAlpha(T.hair, 0.72); ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(Math.cos(aMid) * hubR, Math.sin(aMid) * hubR);
    ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    ctx.arc(0, 0, innerR, a0, a1);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Spindle juice vesicles radiating inward from dorsal carpellary wall (pulsing with osmotic turgor!)
    ctx.save();
    ctx.clip();
    const rows = 5;
    for (let rw = 0; rw < rows; rw++) {
      const rf = (rw + 0.5) / rows;
      const dist = lerp(hubR + 14, innerR - 10, rf);
      const cols = Math.max(2, Math.round(2 + rf * 5));
      for (let cl = 0; cl < cols; cl++) {
        const cf = (cl + 0.5) / cols;
        const va = lerp(a0 + 0.03, a1 - 0.03, cf);
        const pulse = 0.88 + 0.12 * Math.sin(time * 1.4 + loc * 0.7 + rw);
        const vLen = (R * 0.13) * lerp(0.55, 1.05, turgor) * pulse;
        const vWid = (R * 0.034) * lerp(0.6, 1.1, turgor) * pulse;
        const vx = Math.cos(va) * dist, vy = Math.sin(va) * dist;
        ctx.save();
        ctx.translate(vx, vy);
        ctx.rotate(va + (cf - 0.5) * 0.35);
        ctx.fillStyle = ramp(clamp(0.45 + rf * 0.48, 0, 1), 0.84);
        ctx.strokeStyle = hexAlpha(T.hair, 0.35); ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(-vLen * 0.5, 0);
        ctx.quadraticCurveTo(0, -vWid, vLen * 0.5, 0);
        ctx.quadraticCurveTo(0, vWid, -vLen * 0.5, 0);
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();

    // Inner seed ovule nestled near central pith axis (every 2nd locule)
    if (loc % 2 === 0) {
      const sx = Math.cos(aMid) * (hubR + 16), sy = Math.sin(aMid) * (hubR + 16);
      ctx.fillStyle = T.cardSolid; ctx.strokeStyle = T.hair; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.ellipse(sx, sy, 8, 4.5, aMid, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }

  // Central pith core
  ctx.fillStyle = T.cardSolid; ctx.strokeStyle = hexAlpha(T.hair, 0.5); ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.arc(0, 0, hubR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export const plateXXII = {
  id: 'plate22',
  roman: 'XXII',
  latin: 'Citrus maxima',
  common: 'Pomelo & Citrus — Hesperidium Vesicles, Winged Leaf & Oil Micro-Jet',
  category: 'Botanical',
  group: 'Plants & Food',
  process: 'Packing & Cells',
  language: 'Canvas 2D · Biomechanics',
  defaultNight: false,
  paramLabel: 'Vesicle Turgor Pressure',
  paramMin: 0.25,
  paramMax: 1.0,
  paramDefault: 0.85,
  description: 'Citrus hesperidium equatorial cross-section with 10–14 radial carpellary locules, osmotic spindle juice vesicles, signature winged-petiole leaf, and >10 m/s oil-gland micro-jets.',
  story: {
    nature: 'Each juicy citrus segment is a modified leaf (carpel) lined with multicellular hair cells that swell into giant translucent juice vesicles—some of the largest fluid-filled structures in the plant kingdom.',
    physics: 'Smith et al. (PNAS 2018) filmed citrus peel oil glands rupturing when bent, launching aromatic limonene micro-jets at >10 m/s with accelerations exceeding 5,000 g that atomize into Rayleigh–Plateau droplets.',
    design: 'Switch to Hesperidium & Saffron or Potentialˢ Thermal; isolate Asset 1 for radial botanical emblems or Asset 2 (Winged-Petiole Leaf) for clean culinary icons.',
  },
  assets: [
    { id: 'fig1', label: 'Hesperidium Locules & Juice Vesicles', cx: 305, cy: 535, r: 248 },
    { id: 'fig2', label: 'Winged-Petiole Citrus maxima Leaf', cx: 745, cy: 215, r: 104 },
    { id: 'fig3', label: '5-Petal Citrus Blossom & Pistil', cx: 745, cy: 452, r: 84 },
    { id: 'fig4', label: '10 m/s Essential-Oil Gland Micro-Jet', cx: 745, cy: 690, r: 89 },
    { id: 'fig5', label: 'Single Spindle Juice Vesicle Cell', cx: 745, cy: 905, r: 79 },
  ],
  sources: 'food-atlas/citrus-maxima.png · Smith et al. (PNAS 115, 2018) · Rutaceae Morphology',
  create(seed) {
    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        clearOrFillGround(ctx, T);
        const turgor = clamp(params.turgor ?? param, 0.25, 1.0);
        const nLoc = Math.round(clamp(params.locules ?? 12, 8, 16));
        const jetRate = clamp(params.jet ?? 0.65, 0.1, 1.0);

        if (textureOnly) {
          drawCitrusCrossSection(ctx, T, ctx.canvas.width / 2, ctx.canvas.height / 2, ctx.canvas.width * 0.47, nLoc, turgor, time);
          return;
        }

        drawHeader(ctx, T, 'XXII', 'FOOD & BOTANY · CITRUS MAXIMA');
        const MX = 305, MY = 535, MR = 236;
        drawCitrusCrossSection(ctx, T, MX, MY, MR, nLoc, turgor, time);
        cap(ctx, T, '1', `HESPERIDIUM CROSS-SECTION (${nLoc} LOCULES)`, 40, 995);

        leader(ctx, T, MX + 160, MY - 140, 24, 640, 215);
        leader(ctx, T, MX + 110, MY - 20, 22, 655, 452);
        leader(ctx, T, MX + 215, MY + 85, 22, 655, 690);
        leader(ctx, T, MX - 70, MY + 140, 20, 667, 905);

        // Fig 2: Characteristic Winged-Petiole Leaf of Citrus maxima (citrus-maxima.png!)
        ring(ctx, T, 745, 215, 105, true);
        ctx.save();
        ctx.translate(745, 294);
        // Cordate winged petiole base
        ctx.fillStyle = hexAlpha(SCALE[1], 0.35); ctx.strokeStyle = T.hair; ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-18, -10, -20, -34, 0, -40);
        ctx.bezierCurveTo(20, -34, 18, -10, 0, 0);
        ctx.fill(); ctx.stroke();
        // Main ovate lamina blade articulated above the winged petiole!
        ctx.fillStyle = hexAlpha(SCALE[2], 0.32);
        ctx.beginPath();
        ctx.moveTo(0, -40);
        ctx.bezierCurveTo(-50, -56, -46, -124, 0, -158);
        ctx.bezierCurveTo(46, -124, 50, -56, 0, -40);
        ctx.fill(); ctx.stroke();
        // Midrib & lateral veins
        ctx.strokeStyle = SCALE[0]; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -152); ctx.stroke();
        for (let v = 1; v <= 5; v++) {
          const vy = -50 - v * 18;
          const vw = (36 - Math.abs(v - 2.5) * 8);
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(0, vy); ctx.quadraticCurveTo(vw * 0.5, vy - 5, vw, vy - 14);
          ctx.moveTo(0, vy); ctx.quadraticCurveTo(-vw * 0.5, vy - 5, -vw, vy - 14);
          ctx.stroke();
        }
        ctx.restore();
        cap(ctx, T, '2', 'WINGED-PETIOLE LEAF', 640, 340);

        // Fig 3: 5-Petal Blooming Citrus Blossom & Superior Ovary
        ring(ctx, T, 745, 452, 85, true);
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2 - Math.PI / 2 + time * 0.12;
          ctx.save();
          ctx.translate(745, 452);
          ctx.rotate(a);
          ctx.fillStyle = T.transparent ? hexAlpha(SCALE[4], 0.38) : T.cardSolid;
          ctx.strokeStyle = T.hair; ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(18, -16, 48, -14, 62, 0);
          ctx.bezierCurveTo(48, 14, 18, 16, 0, 0);
          ctx.fill(); ctx.stroke();
          ctx.restore();
        }
        for (let s = 0; s < 15; s++) {
          const a = (s / 15) * Math.PI * 2;
          ctx.strokeStyle = SCALE[3]; ctx.lineWidth = 1.0;
          ctx.beginPath(); ctx.moveTo(745, 452); ctx.lineTo(745 + Math.cos(a) * 24, 452 + Math.sin(a) * 24); ctx.stroke();
          ctx.fillStyle = SCALE[4];
          ctx.beginPath(); ctx.arc(745 + Math.cos(a) * 25, 452 + Math.sin(a) * 25, 2.2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = SCALE[1]; ctx.beginPath(); ctx.arc(745, 452, 8.5, 0, Math.PI * 2); ctx.fill();
        cap(ctx, T, '3', '5-PETAL CITRUS BLOSSOM', 652, 557);

        // Fig 4: Essential-Oil Gland Rupture & Rayleigh–Plateau Micro-Jet (>10 m/s, PNAS 2018!)
        ring(ctx, T, 745, 690, 90, true);
        clipCircle(ctx, 745, 690, 88, () => {
          // Curved bent peel flavedo epidermis
          ctx.fillStyle = hexAlpha(SCALE[3], 0.35); ctx.strokeStyle = T.hair; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(745, 785, 76, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
          // Pressurized oil gland cavity beneath epidermis
          const burst = (time * (0.45 + jetRate * 0.8)) % 1;
          ctx.fillStyle = SCALE[4]; ctx.strokeStyle = T.hair; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(745, 725, 16 - burst * 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // High-speed jet breaking into Rayleigh–Plateau droplets
          ctx.strokeStyle = SCALE[2]; ctx.lineWidth = 2.0 * (1 - burst * 0.6);
          ctx.beginPath(); ctx.moveTo(745, 710); ctx.lineTo(745, 710 - burst * 85); ctx.stroke();
          for (let d = 0; d < 8; d++) {
            const df = (burst + d * 0.08) % 1;
            const dy = 708 - df * 92;
            const dx = 745 + Math.sin(d * 2.7) * df * 24;
            ctx.fillStyle = SCALE[4];
            ctx.beginPath(); ctx.arc(dx, dy, 2.8 * (1 - df * 0.5), 0, Math.PI * 2); ctx.fill();
          }
          tag(ctx, T, '>10 m/s JET', 745, 760);
        });
        cap(ctx, T, '4', 'OIL-GLAND MICRO-JET', 655, 800);

        // Fig 5: Single Multicellular Spindle Juice Vesicle
        ring(ctx, T, 745, 905, 80, true);
        const vGrad = ctx.createLinearGradient(686, 905, 804, 905);
        vGrad.addColorStop(0, SCALE[3]); vGrad.addColorStop(0.5, SCALE[4]); vGrad.addColorStop(1, SCALE[2]);
        ctx.fillStyle = vGrad; ctx.strokeStyle = T.hair; ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(686, 905);
        ctx.bezierCurveTo(718, 872, 772, 876, 804, 905);
        ctx.bezierCurveTo(772, 934, 718, 938, 686, 905);
        ctx.fill(); ctx.stroke();
        cap(ctx, T, '5', 'JUICE VESICLE SAC', 662, 1005);

        drawFooter(ctx, T, 'Citrus maxima',
          `LOCULES=${nLoc} · TURGOR=${(turgor * 100).toFixed(0)}% · JET >10 m/s · SEED ${seed}`,
          'Inspired by food-atlas/citrus-maxima.png · hesperidium & micro-jet biomechanics.');
      }
    };
  }
};
