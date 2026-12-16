// plates-xxiii-xxvi.js — High-Fidelity Food Growth, Cryosphere, Snow-Crystal & Swarm Plates XXIII–XXVI
//   XXIII: Allium sativum (allium-sativum.png) — Clove Whorl Organogenesis, Bulb Tunics & Sprouting
//   XXIV:  Glacies aletschensis (GLAMOS 2026 DATA.md) — Glen's Ice-Flow Law, Konkordiaplatz & Retreat
//   XXV:   Nix dendritica — Nakaya Temperature × Supersaturation Hexagonal Snow-Crystal Growth
//   XXVI:  Sturnus murmurationis — Ballerini 7-Neighbor Topological 3D Murmuration & Kuramoto Sync

import {
  SCALE, clearOrFillGround, ramp, hexAlpha, lerp, clamp, smooth01, createRng,
  put, cap, tag, drawHeader, drawFooter, leader, ring, clipCircle
} from '../plate-kit.js';

// ===========================================================================
// PLATE XXIII — Allium sativum (Garlic Clove Organogenesis & Sprouting)
// Directly inspired by _local/food-atlas-plates/png_raw/allium-sativum.png
// ===========================================================================
function drawGarlicTransverse(ctx, T, cx, cy, R, outerCount, innerCount, sprout, time) {
  ctx.save();
  ctx.translate(cx, cy);
  const pulse = 1 + 0.015 * Math.sin(time * 1.2);

  // Outer multi-layered papery tunic contour scalloped over outer clove whorl
  for (let layer = 2; layer >= 0; layer--) {
    const lr = R * (1.0 - layer * 0.032) * pulse;
    ctx.fillStyle = layer === 2 ? hexAlpha(SCALE[1], 0.24) : (T.transparent ? hexAlpha(SCALE[4], 0.14) : T.cardSolid);
    ctx.strokeStyle = hexAlpha(T.hair, layer === 2 ? 0.9 : 0.45);
    ctx.lineWidth = layer === 2 ? 1.6 : 0.85;
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const lobe = 1 + 0.048 * Math.cos(a * outerCount);
      const x = Math.cos(a) * lr * lobe, y = Math.sin(a) * lr * lobe;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // Helper to draw a pressure-fitted clove wedge with internal foliage leaf + sprouting embryo core
  const drawCloveWedge = (a0, a1, rIn, rOut, whorlIdx) => {
    const aMid = (a0 + a1) * 0.5;
    const rMid = (rIn + rOut) * 0.52;
    const cx0 = Math.cos(aMid) * rMid, cy0 = Math.sin(aMid) * rMid;
    const dA = (a1 - a0) * 0.44;
    const radLen = (rOut - rIn) * 0.45;
    const tangLen = rMid * dA;

    ctx.save();
    ctx.translate(cx0, cy0);
    ctx.rotate(aMid);

    // Clove outer tunic & fleshy storage leaf sheath
    const g = ctx.createRadialGradient(-radLen * 0.2, 0, 2, 0, 0, Math.max(radLen, tangLen) * 1.2);
    g.addColorStop(0, ramp(whorlIdx === 0 ? 0.88 : 0.72, 0.92));
    g.addColorStop(0.7, ramp(whorlIdx === 0 ? 0.55 : 0.35, 0.82));
    g.addColorStop(1, ramp(0.18, 0.88));
    ctx.fillStyle = g;
    ctx.strokeStyle = T.hair; ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(-radLen, -tangLen * 0.52);
    ctx.quadraticCurveTo(0, -tangLen * 1.15, radLen, -tangLen * 0.42);
    ctx.quadraticCurveTo(radLen * 1.18, 0, radLen, tangLen * 0.42);
    ctx.quadraticCurveTo(0, tangLen * 1.15, -radLen, tangLen * 0.52);
    ctx.quadraticCurveTo(-radLen * 1.08, 0, -radLen, -tangLen * 0.52);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Inner protective leaf sheath cavity & greening sprout plumule core!
    const coreScale = lerp(0.55, 1.15, sprout);
    ctx.fillStyle = T.transparent ? hexAlpha(SCALE[4], 0.35) : T.cardSolid;
    ctx.strokeStyle = hexAlpha(T.hair, 0.6); ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.ellipse(0, 0, radLen * 0.42 * coreScale, tangLen * 0.26 * coreScale, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Emerging chlorophyll sprout core brightening with sprout progress
    ctx.fillStyle = ramp(clamp(0.4 + sprout * 0.58, 0, 1), 0.95);
    ctx.beginPath(); ctx.ellipse(0, 0, radLen * 0.22 * coreScale, tangLen * 0.13 * coreScale, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };

  // Outer whorl cloves
  for (let i = 0; i < outerCount; i++) {
    const a0 = (i / outerCount) * Math.PI * 2;
    const a1 = ((i + 1) / outerCount) * Math.PI * 2;
    drawCloveWedge(a0, a1, R * 0.44, R * 0.90, 0);
  }
  // Inner concentric clove whorl around central scape
  for (let i = 0; i < innerCount; i++) {
    const a0 = (i / innerCount) * Math.PI * 2 + Math.PI / outerCount;
    const a1 = ((i + 1) / innerCount) * Math.PI * 2 + Math.PI / outerCount;
    drawCloveWedge(a0, a1, R * 0.14, R * 0.43, 1);
  }

  // Central woody flower scape cylinder
  ctx.fillStyle = SCALE[0]; ctx.strokeStyle = T.hair; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(0, 0, R * 0.125, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = SCALE[4];
  ctx.beginPath(); ctx.arc(0, 0, R * 0.055, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export const plateXXIII = {
  id: 'plate23',
  roman: 'XXIII',
  latin: 'Allium sativum',
  common: 'Garlic Bulb — Clonal Whorl Organogenesis, Tunics & Sprouting',
  category: 'Botanical',
  group: 'Plants & Food',
  process: 'Growth & Branching',
  language: 'Canvas 2D · Morphogenesis',
  defaultNight: false,
  paramLabel: 'Sprouting & Dormancy',
  paramMin: 0.0,
  paramMax: 1.0,
  paramDefault: 0.58,
  description: 'Equatorial garlic bulb organogenesis showing two concentric whorls of axillary storage cloves around the woody scape, ribbed vascular tunic bulb, and active clove sprouting.',
  story: {
    nature: 'Cultivated garlic reproduces almost exclusively as clonal bulblets (cloves). Long spring daylight triggers axillary leaf buds to swell into two concentric whorls pressed neatly inside dry purple-veined tunics.',
    physics: 'Radial tissue expansion inside tough parallel-veined tunics flattens each clove into a keystone sector. When dormancy breaks, gravitropic roots push downward while the central plumule shoots straight up.',
    design: 'Directly inspired by food-atlas/allium-sativum.png. Isolate Asset 1 for radial botanical cross-sections, Asset 2 for culinary bulb emblems, or Asset 3 for animated germination.',
  },
  assets: [
    { id: 'fig1', label: 'Concentric Clove Whorl Cross-Section', cx: 305, cy: 535, r: 248 },
    { id: 'fig2', label: 'Whole Ribbed Bulb & Gravitropic Roots', cx: 745, cy: 215, r: 104 },
    { id: 'fig3', label: 'Sprouting Clove Longitudinal Cut', cx: 745, cy: 452, r: 84 },
    { id: 'fig4', label: 'Parallel Tunic Vascular Venation', cx: 745, cy: 690, r: 89 },
    { id: 'fig5', label: 'Gravitropic Root-Plate Emergence', cx: 745, cy: 905, r: 79 },
  ],
  sources: 'food-atlas/allium-sativum.png · Brewster (Onions & Other Vegetable Alliums) · Photoperiodic Bulbification',
  create(seed) {
    const rng = createRng(seed + 2301);
    const rootCurves = Array.from({ length: 18 }, (_, i) => ({
      x0: -26 + (i / 17) * 52,
      bend: (rng() - 0.5) * 26,
      len: 16 + rng() * 20,
      ph: rng() * 6.28,
    }));

    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        clearOrFillGround(ctx, T);
        const sprout = clamp((params.sprout ?? param) + Math.sin(time * 0.55) * 0.08, 0, 1);
        const nOuter = Math.round(clamp(params.outerCloves ?? 11, 7, 15));
        const nInner = Math.round(clamp(params.innerCloves ?? 7, 4, 10));

        if (textureOnly) {
          drawGarlicTransverse(ctx, T, ctx.canvas.width / 2, ctx.canvas.height / 2, ctx.canvas.width * 0.45, nOuter, nInner, sprout, time);
          return;
        }

        drawHeader(ctx, T, 'XXIII', 'FOOD & BOTANY · ALLIUM SATIVUM');
        const MX = 305, MY = 535, MR = 232;
        drawGarlicTransverse(ctx, T, MX, MY, MR, nOuter, nInner, sprout, time);
        cap(ctx, T, '1', `TRANSVERSE CLOVE WHORLS (${nOuter} OUTER · ${nInner} INNER)`, 40, 995);

        leader(ctx, T, MX + 150, MY - 140, 24, 640, 215);
        leader(ctx, T, MX + 135, MY + 10, 24, 655, 452);
        leader(ctx, T, MX + 45, MY + 185, 22, 655, 690);
        leader(ctx, T, MX - 70, MY + 165, 20, 667, 905);

        // Fig 2: Whole Ribbed Garlic Bulb with Purple Vascular Tunic Striae & Fibrous Root Tuft
        ring(ctx, T, 745, 215, 105, true);
        ctx.save();
        ctx.translate(745, 226);
        // Fibrous gravitropic roots beneath basal plate
        for (const rc of rootCurves) {
          const w = Math.sin(time * 1.4 + rc.ph) * 2.5;
          ctx.strokeStyle = hexAlpha(SCALE[3], 0.72); ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.moveTo(rc.x0, 44);
          ctx.quadraticCurveTo(rc.x0 + rc.bend * 0.5, 44 + rc.len * 0.6, rc.x0 + rc.bend + w, 44 + rc.len);
          ctx.stroke();
        }
        // Bulb body + tapered neck scape
        const bGrad = ctx.createRadialGradient(-18, 4, 6, 0, 8, 72);
        bGrad.addColorStop(0, T.cardSolid);
        bGrad.addColorStop(0.65, ramp(0.75, 0.35));
        bGrad.addColorStop(1, ramp(0.18, 0.65));
        ctx.fillStyle = bGrad; ctx.strokeStyle = T.hair; ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-10, -76);
        ctx.bezierCurveTo(-12, -36, -68, -22, -64, 18);
        ctx.bezierCurveTo(-60, 48, -28, 48, 0, 46);
        ctx.bezierCurveTo(28, 48, 60, 48, 64, 18);
        ctx.bezierCurveTo(68, -22, 12, -36, 10, -76);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Ribbed clove contour veins arching from neck to basal root plate
        for (let r = -4; r <= 4; r++) {
          ctx.strokeStyle = r % 2 === 0 ? hexAlpha(SCALE[1], 0.55) : hexAlpha(T.hair, 0.35);
          ctx.lineWidth = r % 2 === 0 ? 1.15 : 0.7;
          ctx.beginPath();
          ctx.moveTo(r * 2.1, -68);
          ctx.bezierCurveTo(r * 16, -24, r * 18, 22, r * 7, 46);
          ctx.stroke();
        }
        ctx.restore();
        cap(ctx, T, '2', 'WHOLE BULB & ROOT PLATE', 640, 340);

        // Fig 3: Live Sprouting Clove Longitudinal Section (Emerging Shoot!)
        ring(ctx, T, 745, 452, 85, true);
        clipCircle(ctx, 745, 452, 83, () => {
          ctx.save();
          ctx.translate(745, 474);
          // Storage leaf body of clove
          ctx.fillStyle = hexAlpha(SCALE[4], 0.38); ctx.strokeStyle = T.hair; ctx.lineWidth = 1.35;
          ctx.beginPath();
          ctx.moveTo(0, 34);
          ctx.bezierCurveTo(-36, 30, -34, -22, 0, -48);
          ctx.bezierCurveTo(34, -22, 36, 30, 0, 34);
          ctx.fill(); ctx.stroke();
          // Emerging green/palette plumule shoot rising from basal plate through apex!
          const shootH = lerp(24, 96, sprout);
          ctx.fillStyle = SCALE[1]; ctx.strokeStyle = T.hair; ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(-6, 26);
          ctx.quadraticCurveTo(-5, 26 - shootH * 0.6, 0, 26 - shootH);
          ctx.quadraticCurveTo(5, 26 - shootH * 0.6, 6, 26);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          // Basal adventitious root buds growing downward as sprout advances
          for (let r = -2; r <= 2; r++) {
            const rl = lerp(4, 24, sprout);
            ctx.strokeStyle = SCALE[3]; ctx.lineWidth = 1.3;
            ctx.beginPath(); ctx.moveTo(r * 5, 34); ctx.quadraticCurveTo(r * 7, 34 + rl * 0.6, r * 9, 34 + rl); ctx.stroke();
          }
          ctx.restore();
        });
        cap(ctx, T, '3', 'CLOVE SPROUTING GROWTH', 652, 557);

        // Fig 4: Parallel Monocot Tunic Vascular Striae
        ring(ctx, T, 745, 690, 90, true);
        clipCircle(ctx, 745, 690, 86, () => {
          for (let i = -8; i <= 8; i++) {
            const x = 745 + i * 10.5;
            ctx.strokeStyle = i % 3 === 0 ? SCALE[1] : hexAlpha(T.hair, 0.42);
            ctx.lineWidth = i % 3 === 0 ? 1.5 : 0.7;
            ctx.beginPath();
            ctx.moveTo(x * 0.9 + 74.5, 600);
            ctx.quadraticCurveTo(x + Math.sin(time + i) * 2, 690, x * 0.9 + 74.5, 780);
            ctx.stroke();
          }
        });
        cap(ctx, T, '4', 'MONOCOT TUNIC VENATION', 652, 800);

        // Fig 5: Photoperiod Bulbification Response Curve
        ring(ctx, T, 745, 905, 80, true);
        ctx.strokeStyle = hexAlpha(T.mute, 0.45); ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(686, 945); ctx.lineTo(804, 945); ctx.moveTo(686, 945); ctx.lineTo(686, 860); ctx.stroke();
        ctx.strokeStyle = SCALE[2]; ctx.lineWidth = 2.0;
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) {
          const f = i / 40;
          const sig = 1 / (1 + Math.exp(-(f - 0.5) * 10));
          const x = 686 + f * 116, y = 945 - sig * 78;
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
        tag(ctx, T, 'DAYLENGTH > 14h', 745, 874);
        cap(ctx, T, '5', 'PHOTOPERIOD BULBING', 658, 1005);

        drawFooter(ctx, T, 'Allium sativum',
          `OUTER=${nOuter} · INNER=${nInner} · SPROUT=${(sprout * 100).toFixed(0)}% · SEED ${seed}`,
          'Inspired by food-atlas/allium-sativum.png · clonal bulb morphogenesis.');
      }
    };
  }
};

// ===========================================================================
// PLATE XXIV — Glacies aletschensis (Aletsch Glacier Glen's Flow Law & GLAMOS 2026)
// Anchored directly in Potentialˢ DATA.md: 42.6 km³ remaining, −5.5% (2025/26), 76 zero-deg days
// ===========================================================================
function drawAletschGlacier(ctx, T, cx, cy, R, warmingC, glenN, flowRate, time) {
  ctx.save();
  ctx.translate(cx, cy);

  // Topography valley bedrock contours
  for (let c = 1; c <= 6; c++) {
    ctx.strokeStyle = hexAlpha(T.mute, 0.22); ctx.lineWidth = 0.75;
    ctx.beginPath();
    for (let y = -R; y <= R; y += 8) {
      const f = (y + R) / (2 * R);
      const valleyW = lerp(115, 42, f) + c * 22;
      const curve = Math.sin(f * Math.PI * 1.15) * 44;
      y === -R ? ctx.moveTo(curve - valleyW, y) : ctx.lineTo(curve - valleyW, y);
    }
    ctx.stroke();
    ctx.beginPath();
    for (let y = -R; y <= R; y += 8) {
      const f = (y + R) / (2 * R);
      const valleyW = lerp(115, 42, f) + c * 22;
      const curve = Math.sin(f * Math.PI * 1.15) * 44;
      y === -R ? ctx.moveTo(curve + valleyW, y) : ctx.lineTo(curve + valleyW, y);
    }
    ctx.stroke();
  }

  // Terminus retreat position driven by real warming delta (+0°C -> +4°C)
  const retreatFrac = clamp(0.95 - (warmingC / 5.5) * 0.42, 0.45, 0.96);
  const yEnd = lerp(-R * 0.85, R * 0.88, retreatFrac);

  // 3 Tributary Firn Ice Streams converging at Konkordiaplatz (Ewigschneefäld, Jungfraufirn, Grosser Aletschfirn)
  const nStreams = 17;
  for (let s = 0; s < nStreams; s++) {
    const sf = (s / (nStreams - 1)) * 2 - 1; // [-1..1] across valley width
    // Glen's Flow Law transverse velocity profile: v(x) = v_max * (1 - |x|^(n+1))!
    const vFactor = 1.0 - Math.pow(Math.abs(sf), glenN + 1);
    const isMoraine = Math.abs(sf + 0.34) < 0.08 || Math.abs(sf - 0.34) < 0.08;

    ctx.strokeStyle = isMoraine ? T.hair : ramp(clamp(0.18 + vFactor * 0.78, 0, 1), 0.88);
    ctx.lineWidth = isMoraine ? 2.6 : lerp(1.0, 2.5, vFactor);
    ctx.beginPath();
    for (let i = 0; i <= 70; i++) {
      const t = i / 70;
      const y = lerp(-R * 0.92, yEnd, t);
      const curve = Math.sin(t * Math.PI * 1.15) * 44;
      const halfW = lerp(128, 36, Math.pow(t, 0.72));
      const x = curve + sf * halfW;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Animated ice-parcel flow chevrons / Forbes ogive markers moving at true Glen velocity!
    for (let m = 0; m < 5; m++) {
      const mf = ((time * flowRate * 0.14 * (0.28 + 0.72 * vFactor) + m / 5) % 1);
      const y = lerp(-R * 0.88, yEnd - 8, mf);
      const curve = Math.sin(mf * Math.PI * 1.15) * 44;
      const halfW = lerp(128, 36, Math.pow(mf, 0.72));
      const x = curve + sf * halfW;
      ctx.fillStyle = SCALE[4];
      ctx.beginPath(); ctx.arc(x, y, 2.0 + vFactor * 1.4, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Arcuate Forbes Ogive compression bands bowed downstream by faster centerline velocity!
  for (let b = 0; b < 9; b++) {
    const bf = ((b / 9 + time * flowRate * 0.04) % 1);
    const yBase = lerp(-R * 0.5, yEnd - 12, bf);
    const curve = Math.sin(bf * Math.PI * 1.15) * 44;
    const halfW = lerp(110, 38, Math.pow(bf, 0.72));
    ctx.strokeStyle = hexAlpha(SCALE[4], 0.45); ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let k = -10; k <= 10; k++) {
      const sf = k / 10;
      const bow = (1 - Math.pow(Math.abs(sf), glenN + 1)) * 26;
      const x = curve + sf * halfW;
      const y = yBase + bow;
      k === -10 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Equilibrium Line Altitude (ELA) rising as warming increases
  const elaY = lerp(-R * 0.12, -R * 0.62, clamp(warmingC / 4.5, 0, 1));
  ctx.strokeStyle = SCALE[2]; ctx.lineWidth = 1.4; ctx.setLineDash([5, 3]);
  ctx.beginPath(); ctx.moveTo(-R * 0.85, elaY); ctx.lineTo(R * 0.85, elaY); ctx.stroke();
  ctx.setLineDash([]);
  tag(ctx, T, `ELA +${warmingC.toFixed(1)}°C`, 68, elaY - 6);
  ctx.restore();
}

export const plateXXIV = {
  id: 'plate24',
  roman: 'XXIV',
  latin: 'Glacies aletschensis',
  common: 'Aletsch Glacier — Glen’s Ice-Flow Law & GLAMOS 2026 Retreat',
  category: 'Water',
  group: 'Water & Ice',
  process: 'Waves & Flow',
  language: 'Canvas 2D · Glaciology',
  defaultNight: true,
  paramLabel: 'Warming Anomaly (+°C)',
  paramMin: 0.0,
  paramMax: 4.5,
  paramDefault: 2.9,
  description: 'Grosser Aletschgletscher ice-stream convergence obeying Glen’s nonlinear creep law (ε̇ = Aτ³), arcuate Forbes ogives, and verified GLAMOS 2026 Swiss ice loss (−5.5%, 42.6 km³ remaining).',
  story: {
    nature: 'Three firn basins unite at Konkordiaplatz where ice reaches nearly 800 m thick, flowing ~200 m/yr down the Rhone flank as a slow crystalline river carrying dark medial moraine ribbons.',
    physics: 'Polycrystalline ice deforms nonlinearly by Glen’s Flow Law (ε̇ = Aτⁿ, n ≈ 3), creating plug-like centerline speed and curved Forbes ogives. GLAMOS (23 Sep 2026) measured 42.6 km³ remaining across Switzerland—down ~20% since 2021.',
    design: 'Directly embodies Potentialˢ’s own verified Swiss glacier dataset (DATA.md). Try Pelagic & Glacier or Potentialˢ Thermal in 4-Lens mode.',
  },
  assets: [
    { id: 'fig1', label: 'Aletsch Glen-Law Ice Stream & Ogives', cx: 305, cy: 535, r: 248 },
    { id: 'fig2', label: 'GLAMOS 2022–2026 Swiss Ice Loss Bars', cx: 745, cy: 215, r: 104 },
    { id: 'fig3', label: 'Glen’s Flow Law Velocity Profile (n=3)', cx: 745, cy: 452, r: 84 },
    { id: 'fig4', label: 'Longitudinal Surface & Bed Elevation', cx: 745, cy: 690, r: 89 },
    { id: 'fig5', label: 'Crevasse Principal Stress Field', cx: 745, cy: 905, r: 79 },
  ],
  sources: 'GLAMOS Annual Report (23 Sep 2026, doi:10.18752/annualrep_2026) · Glen (1955) · Potentialˢ DATA.md',
  create(seed) {
    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        clearOrFillGround(ctx, T);
        const warmC = clamp(params.warming ?? param, 0, 4.5);
        const glenN = clamp(params.glenN ?? 3.0, 1.5, 4.0);
        const flow = clamp(params.flow ?? 1.0, 0.1, 2.5);

        if (textureOnly) {
          drawAletschGlacier(ctx, T, ctx.canvas.width / 2, ctx.canvas.height / 2, ctx.canvas.width * 0.48, warmC, glenN, flow, time);
          return;
        }

        drawHeader(ctx, T, 'XXIV', 'CRYOSPHERE · GLAMOS 2026 & GLEN’S LAW');
        const MX = 305, MY = 535, MR = 246;
        clipCircle(ctx, MX, MY, MR, () => {
          drawAletschGlacier(ctx, T, MX, MY, MR, warmC, glenN, flow, time);
        });
        ring(ctx, T, MX, MY, MR, false);
        cap(ctx, T, '1', `GROSSER ALETSCHGLETSCHER · +${warmC.toFixed(1)}°C CH`, 40, 995);

        leader(ctx, T, MX + 40, MY - 140, 28, 640, 215);
        leader(ctx, T, MX + 65, MY - 10, 24, 655, 452);
        leader(ctx, T, MX + 20, MY + 115, 24, 655, 690);
        leader(ctx, T, MX - 45, MY + 170, 22, 667, 905);

        // Fig 2: Verified GLAMOS 2022–2026 Swiss Annual Glacier Ice Loss (% from DATA.md!)
        ring(ctx, T, 745, 215, 105, true);
        const glamos = [
          ['22', 5.9, SCALE[2]],
          ['23', 4.4, SCALE[3]],
          ['24', 2.4, SCALE[1]],
          ['25', 3.0, SCALE[1]],
          ['26', 5.5, SCALE[2]],
        ];
        ctx.strokeStyle = hexAlpha(T.mute, 0.45); ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(676, 174); ctx.lineTo(814, 174); ctx.stroke();
        glamos.forEach(([yr, pct, col], i) => {
          const bx = 684 + i * 26;
          const bh = pct * 14.5;
          ctx.fillStyle = col;
          ctx.fillRect(bx, 174, 18, bh);
          put(ctx, yr, bx + 9, 168, 9, T.mute, 'center');
          put(ctx, `−${pct}`, bx + 9, 186 + bh, 8.5, T.text, 'center');
        });
        tag(ctx, T, '42.6 km³ LEFT', 745, 294);
        cap(ctx, T, '2', 'GLAMOS 2022–26 ICE LOSS %', 640, 340);

        // Fig 3: Glen's Flow Law Depth Velocity Profile u(z) = u_s (1 - (z/H)^(n+1))
        ring(ctx, T, 745, 452, 85, true);
        for (let k = 0; k <= 6; k++) {
          const zf = k / 6;
          const y = 398 + zf * 106;
          const v = 1 - Math.pow(zf, glenN + 1);
          const len = 12 + v * 96;
          ctx.strokeStyle = ramp(v); ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(690, y); ctx.lineTo(690 + len, y); ctx.stroke();
          ctx.fillStyle = ramp(v); ctx.beginPath(); ctx.arc(690 + len, y, 2.5, 0, Math.PI * 2); ctx.fill();
        }
        tag(ctx, T, `ε̇ = A·τ^${glenN.toFixed(1)}`, 754, 496);
        cap(ctx, T, '3', 'GLEN’S CREEP PROFILE', 655, 557);

        // Fig 4: Aletsch Longitudinal Bed & Surface Ice-Thickness Profile
        ring(ctx, T, 745, 690, 90, true);
        clipCircle(ctx, 745, 690, 86, () => {
          ctx.fillStyle = hexAlpha(SCALE[0], 0.32); ctx.strokeStyle = SCALE[4]; ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(662, 646);
          ctx.quadraticCurveTo(735, 672, 818, 728); // Ice surface
          ctx.quadraticCurveTo(745, 726, 662, 688); // Bedrock valley trough (deepest at Konkordia!)
          ctx.closePath(); ctx.fill(); ctx.stroke();
          tag(ctx, T, 'KONKORDIA ~800 m', 745, 748);
        });
        cap(ctx, T, '4', 'SURFACE & BEDROCK PROFILE', 648, 800);

        // Fig 5: Marginal Chevron Crevasse Principal-Stress Trajectories (45° shear)
        ring(ctx, T, 745, 905, 80, true);
        for (let y = 852; y <= 958; y += 15) {
          for (const sd of [-1, 1]) {
            ctx.strokeStyle = ramp((y - 852) / 106); ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(745 + sd * 56, y);
            ctx.quadraticCurveTo(745 + sd * 28, y - 10, 745 + sd * 14, y - 22);
            ctx.stroke();
          }
        }
        cap(ctx, T, '5', '45° SHEAR CREVASSES', 658, 1005);

        drawFooter(ctx, T, 'Glacies aletschensis',
          `GLAMOS 2026: 42.6 km³ (−5.5%) · GLEN n=${glenN.toFixed(1)} · +${warmC.toFixed(1)}°C · SEED ${seed}`,
          'Verified GLAMOS 2026 Swiss cryosphere ledger & Glen’s nonlinear ice-flow law.');
      }
    };
  }
};

// ===========================================================================
// PLATE XXV — Nix dendritica (Nakaya Hexagonal Snow-Crystal Morphology)
// ===========================================================================
function drawSnowCrystal(ctx, T, cx, cy, R, tempC, supersat, time) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(time * 0.06);

  // Nakaya physics regime from Temperature T (-1..-22°C) and Supersaturation sigma [0..1]:
  //   -2°C: flat hexagonal plates; -5°C: slender needles/columns; -15°C: lush fernlike stellar dendrites!
  const dendritePeak = Math.exp(-Math.pow((tempC + 15.0) / 4.2, 2));
  const platePeak = Math.exp(-Math.pow((tempC + 2.5) / 2.6, 2)) + Math.exp(-Math.pow((tempC + 20.0) / 3.5, 2));
  const branchStrength = clamp(dendritePeak * (0.45 + 0.65 * supersat) + supersat * 0.35, 0.05, 1.0);
  const plateRadius = R * lerp(0.18, 0.68, clamp(platePeak * 0.8 + (1 - supersat) * 0.45, 0, 1));

  // Inner faceted hexagonal core terraces (basal crystal faces)
  for (let ringI = 3; ringI >= 0; ringI--) {
    const rr = plateRadius * (0.35 + ringI * 0.22);
    ctx.fillStyle = ramp(clamp(0.15 + ringI * 0.22, 0, 1), 0.22);
    ctx.strokeStyle = ramp(clamp(0.25 + ringI * 0.22, 0, 1), 0.85);
    ctx.lineWidth = ringI === 3 ? 1.4 : 0.85;
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
      k === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // 6-fold C6v symmetric primary dendrites + 60° secondary & tertiary side-branches
  const growLimb = (len, width, depth) => {
    ctx.strokeStyle = ramp(clamp(0.95 - depth * 0.28, 0.1, 1.0), 0.96);
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, 0); ctx.stroke();

    // Faceted tip diamond on primary/secondary arms
    if (len > 14) {
      const tipR = Math.max(2.5, width * 2.2);
      ctx.fillStyle = hexAlpha(SCALE[4], 0.42);
      ctx.strokeStyle = T.hair; ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(len + tipR, 0); ctx.lineTo(len, -tipR * 0.6);
      ctx.lineTo(len - tipR, 0); ctx.lineTo(len, tipR * 0.6);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    if (depth >= 2 || branchStrength < 0.16) return;
    const nPairs = depth === 0 ? Math.round(lerp(3, 8, branchStrength)) : Math.round(lerp(2, 4, branchStrength));
    for (let p = 1; p <= nPairs; p++) {
      const f = (p + 0.3) / (nPairs + 1.1);
      const pos = len * lerp(0.26, 0.88, f);
      // Enveloped dendritic profile: widest mid-arm, tapering smoothly to tip
      const sideLen = len * (0.50 * Math.sin(Math.PI * Math.pow(f, 0.72)) + 0.08) * branchStrength;
      if (sideLen < 5) continue;
      for (const sd of [-1, 1]) {
        ctx.save();
        ctx.translate(pos, 0);
        ctx.rotate(sd * (Math.PI / 3)); // Exact 60° hexagonal ice Ih lattice angle!
        growLimb(sideLen, Math.max(0.7, width * 0.58), depth + 1);
        ctx.restore();
      }
    }
  };

  const armLen = R * lerp(0.55, 0.96, clamp(0.4 + branchStrength * 0.6, 0, 1));
  for (let arm = 0; arm < 6; arm++) {
    ctx.save();
    ctx.rotate((arm / 6) * Math.PI * 2);
    growLimb(armLen, 3.2, 0);
    ctx.restore();
  }
  ctx.restore();
}

export const plateXXV = {
  id: 'plate25',
  roman: 'XXV',
  latin: 'Nix dendritica',
  common: 'Snow Crystal — Nakaya 6-Fold Hexagonal Ice Ih Dendrites',
  category: 'Water',
  group: 'Water & Ice',
  process: 'Growth & Branching',
  language: 'Canvas 2D · Crystal Growth',
  defaultNight: true,
  paramLabel: 'Cloud Temperature (°C)',
  paramMin: -22.0,
  paramMax: -1.5,
  paramDefault: -15.0,
  description: '6-fold C6v hexagonal ice Ih crystal morphing live across Ukichiro Nakaya’s temperature × supersaturation habit diagram—from flat plates (−2°C) to stellar fern dendrites (−15°C).',
  story: {
    nature: 'No two snowflakes share the exact same falling path through fluctuating cloud temperatures and humidity, yet all six arms of one crystal experience identical conditions—recording the cloud’s biography in 60° symmetry.',
    physics: 'Water molecules hydrogen-bond into a hexagonal Ice Ih lattice (104.5° H–O–H angle). Around −15°C at high supersaturation, Mullins–Sekerka Mullins diffusion instability tips prism corners into feathery dendrites.',
    design: 'Drag Temperature across −2°C, −6°C, and −15°C to watch crystal habit morph live; export on Transparent ground for geometric winter or optical emblems.',
  },
  assets: [
    { id: 'fig1', label: 'Hexagonal Stellar Dendrite Crystal', cx: 305, cy: 535, r: 248 },
    { id: 'fig2', label: 'Nakaya T × Supersaturation Habit Map', cx: 745, cy: 215, r: 104 },
    { id: 'fig3', label: 'Ice Ih Hexagonal H₂O Lattice Unit', cx: 745, cy: 452, r: 84 },
    { id: 'fig4', label: 'Basal vs Prism Facet Attachment', cx: 745, cy: 690, r: 89 },
    { id: 'fig5', label: 'Mullins–Sekerka Vapor Gradient Halo', cx: 745, cy: 905, r: 79 },
  ],
  sources: 'Nakaya (Snow Crystals, 1954) · Libbrecht (Rep. Prog. Phys. 2005) · Gravner & Griffeath (2009)',
  create(seed) {
    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        clearOrFillGround(ctx, T);
        const tempC = clamp(params.tempC ?? param, -22, -1.5);
        const sat = clamp(params.supersat ?? 0.78, 0.1, 1.0);
        const spin = clamp(params.spin ?? 0.35, 0, 1.5);

        if (textureOnly) {
          drawSnowCrystal(ctx, T, ctx.canvas.width / 2, ctx.canvas.height / 2, ctx.canvas.width * 0.45, tempC, sat, time * spin);
          return;
        }

        drawHeader(ctx, T, 'XXV', 'CRYOSPHERE · ICE Ih CRYSTAL PHYSICS');
        const MX = 305, MY = 535, MR = 238;
        drawSnowCrystal(ctx, T, MX, MY, MR, tempC, sat, time * spin);
        cap(ctx, T, '1', `NAKAYA CRYSTAL (T=${tempC.toFixed(1)}°C · σ=${(sat * 0.25).toFixed(2)} g/m³)`, 40, 995);

        leader(ctx, T, MX + 125, MY - 140, 24, 640, 215);
        leader(ctx, T, MX, MY, 28, 655, 452);
        leader(ctx, T, MX + 160, MY + 40, 22, 655, 690);
        leader(ctx, T, MX - 70, MY + 170, 22, 667, 905);

        // Fig 2: Nakaya Morphology Diagram (T vs Supersaturation) with live cursor!
        ring(ctx, T, 745, 215, 105, true);
        clipCircle(ctx, 745, 215, 102, () => {
          // Regime vertical bands: Plates (-2), Columns (-6), Dendrites (-15), Plates (-20)
          const bands = [
            [662, 26, SCALE[0], 'PLT'],
            [688, 36, SCALE[1], 'COL'],
            [724, 64, SCALE[4], 'DENDRITE'],
            [788, 40, SCALE[2], 'PLT'],
          ];
          bands.forEach(([x, w, col, lbl]) => {
            ctx.fillStyle = hexAlpha(col, 0.22);
            ctx.fillRect(x, 128, w, 156);
            put(ctx, lbl, x + w * 0.5, 274, 8.5, T.mute, 'center');
          });
          // Live (T, sigma) cursor dot
          const cx0 = lerp(668, 818, (-tempC - 1.5) / 20.5);
          const cy0 = lerp(260, 146, sat);
          ctx.strokeStyle = SCALE[3]; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(cx0, cy0, 8, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = SCALE[4];
          ctx.beginPath(); ctx.arc(cx0, cy0, 4, 0, Math.PI * 2); ctx.fill();
        });
        cap(ctx, T, '2', 'NAKAYA HABIT DIAGRAM', 640, 340);

        // Fig 3: Hexagonal Ice Ih Hydrogen-Bonded Molecular Ring
        ring(ctx, T, 745, 452, 85, true);
        const rr = 44;
        ctx.strokeStyle = SCALE[1]; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]);
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2 + time * 0.15;
          const x = 745 + Math.cos(a) * rr, y = 452 + Math.sin(a) * rr;
          k === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2 + time * 0.15;
          const x = 745 + Math.cos(a) * rr, y = 452 + Math.sin(a) * rr;
          ctx.fillStyle = SCALE[3]; ctx.strokeStyle = T.hair; ctx.lineWidth = 1.0;
          ctx.beginPath(); ctx.arc(x, y, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = SCALE[4];
          ctx.beginPath(); ctx.arc(x + Math.cos(a) * 12, y + Math.sin(a) * 12, 3.6, 0, Math.PI * 2); ctx.fill();
        }
        tag(ctx, T, 'H₂O · 60° Ih', 745, 514);
        cap(ctx, T, '3', 'ICE Ih HEXAGONAL LATTICE', 650, 557);

        // Fig 4: Basal vs Prism Crystal Facet Aspect Ratio
        ring(ctx, T, 745, 690, 90, true);
        const cAxis = lerp(18, 54, Math.exp(-Math.pow((tempC + 6) / 3, 2)));
        const aAxis = lerp(46, 22, Math.exp(-Math.pow((tempC + 6) / 3, 2)));
        ctx.fillStyle = hexAlpha(SCALE[0], 0.30); ctx.strokeStyle = SCALE[4]; ctx.lineWidth = 1.5;
        ctx.strokeRect(745 - aAxis, 690 - cAxis, aAxis * 2, cAxis * 2);
        ctx.fillRect(745 - aAxis, 690 - cAxis, aAxis * 2, cAxis * 2);
        tag(ctx, T, cAxis > aAxis ? 'COLUMN' : 'PLATE', 745, 756);
        cap(ctx, T, '4', 'BASAL / PRISM ANISOTROPY', 650, 800);

        // Fig 5: Vapor-Diffusion Boundary Halo
        ring(ctx, T, 745, 905, 80, true);
        for (let r = 64; r >= 16; r -= 12) {
          ctx.strokeStyle = ramp(1 - r / 64, 0.78); ctx.lineWidth = 1.2;
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2;
            const x = 745 + Math.cos(a) * r, y = 905 + Math.sin(a) * r;
            k === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          }
          ctx.closePath(); ctx.stroke();
        }
        cap(ctx, T, '5', 'VAPOR DIFFUSION SHELLS', 656, 1005);

        drawFooter(ctx, T, 'Nix dendritica',
          `T=${tempC.toFixed(1)}°C · SUPERSAT=${(sat * 100).toFixed(0)}% · C6v SYMMETRY · SEED ${seed}`,
          'Nakaya hexagonal Ice Ih morphology & vapor-diffusion branching.');
      }
    };
  }
};

// ===========================================================================
// PLATE XXVI — Sturnus murmurationis (Topological 7-NN 3D Flock & Kuramoto Sync)
// ===========================================================================
export const plateXXVI = {
  id: 'plate26',
  roman: 'XXVI',
  latin: 'Sturnus murmurationis',
  common: 'Starling Murmuration — 7-Neighbor Topological Flock & Kuramoto Sync',
  category: 'Fauna',
  group: 'Animals & Swarms',
  process: 'Swarm & Sync',
  language: 'Canvas 2D · 3D Flock PDE',
  defaultNight: true,
  paramLabel: 'Topological Neighbors (k)',
  paramMin: 3,
  paramMax: 12,
  paramDefault: 7,
  description: '360-bird 3D starling murmuration driven by Ballerini et al. (2008) topological 6–7 nearest-neighbor interaction plus a live Kuramoto coupled-oscillator bioluminescence wave.',
  story: {
    nature: 'At dusk, thousands of starlings sweep across the sky as one fluid dark cloud. Field stereo-photography over Rome proved each bird tracks its 6–7 closest neighbors regardless of physical distance.',
    physics: 'Because interaction is topological (fixed neighbor count k ≈ 7) rather than metric, the flock survives predator dives without fragmenting and transmits scale-free turning waves at constant speed.',
    design: 'Pure Koyaanisqatsi collective choreography—turn on Cinema Mode + Philip Glass Pulse to watch density waves ripple across the flock in sync with additive arpeggios.',
  },
  assets: [
    { id: 'fig1', label: '3D Topological Starling Murmuration', cx: 305, cy: 535, r: 248 },
    { id: 'fig2', label: '7-Nearest-Neighbor Topological Graph', cx: 745, cy: 215, r: 104 },
    { id: 'fig3', label: 'Kuramoto Coupled Firefly Sync Circle', cx: 745, cy: 452, r: 84 },
    { id: 'fig4', label: 'Scale-Free Velocity Correlation Wave', cx: 745, cy: 690, r: 89 },
    { id: 'fig5', label: 'Flock Polarization Order Parameter Φ', cx: 745, cy: 905, r: 79 },
  ],
  sources: 'Ballerini et al. (PNAS 105, 2008) · Cavagna et al. (PNAS 2010) · Kuramoto (1975) · ncase/fireflies',
  create(seed) {
    const rng = createRng(seed + 2601);
    const N = 320;
    const birds = Array.from({ length: N }, (_, i) => {
      const a = rng() * Math.PI * 2;
      const r = 40 + rng() * 140;
      return {
        x: Math.cos(a) * r,
        y: Math.sin(a) * r * 0.7,
        z: (rng() - 0.5) * 140,
        vx: -Math.sin(a) * 2.2,
        vy: Math.cos(a) * 1.8,
        vz: (rng() - 0.5) * 1.2,
        phase: rng() * Math.PI * 2,
        omega: 0.9 + rng() * 0.35,
      };
    });

    // Dedicated Kuramoto firefly oscillator ring for Fig. 3
    const nOsc = 28;
    const oscTh = Float32Array.from({ length: nOsc }, () => rng() * Math.PI * 2);
    const oscW = Float32Array.from({ length: nOsc }, () => 1.1 + (rng() - 0.5) * 0.65);

    function stepFlock(kTop, cohesion, coupling, dt) {
      // Attractor sweeps in a figure-8 Lissajous sky path for hypnotic murmuration waves!
      const t = performance.now() * 0.00045;
      const attX = Math.sin(t * 1.3) * 115;
      const attY = Math.sin(t * 2.1) * 85;
      const attZ = Math.cos(t * 1.1) * 90;

      for (let i = 0; i < N; i++) {
        const b = birds[i];
        // Sample local topological neighborhood (fast k-nearest approximation over strided ring)
        let ax = 0, ay = 0, az = 0;
        let cx = 0, cy = 0, cz = 0;
        let sx = 0, sy = 0, sz = 0;
        const best = [];
        for (let j = (i + 1) % 3; j < N; j += 3) {
          if (j === i) continue;
          const o = birds[j];
          const dx = o.x - b.x, dy = o.y - b.y, dz = o.z - b.z;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (best.length < kTop) {
            best.push([d2, o]);
          } else {
            let maxIdx = 0;
            for (let m = 1; m < best.length; m++) if (best[m][0] > best[maxIdx][0]) maxIdx = m;
            if (d2 < best[maxIdx][0]) best[maxIdx] = [d2, o];
          }
        }
        const cnt = Math.max(1, best.length);
        for (const [d2, o] of best) {
          ax += o.vx; ay += o.vy; az += o.vz;
          cx += o.x; cy += o.y; cz += o.z;
          if (d2 < 320 && d2 > 0.1) {
            const inv = 1 / Math.sqrt(d2);
            sx -= (o.x - b.x) * inv;
            sy -= (o.y - b.y) * inv;
            sz -= (o.z - b.z) * inv;
          }
        }
        b.vx += ((ax / cnt - b.vx) * 0.08 + ((cx / cnt - b.x) * 0.0016 * cohesion) + sx * 0.16 + (attX - b.x) * 0.00055);
        b.vy += ((ay / cnt - b.vy) * 0.08 + ((cy / cnt - b.y) * 0.0016 * cohesion) + sy * 0.16 + (attY - b.y) * 0.00055);
        b.vz += ((az / cnt - b.vz) * 0.08 + ((cz / cnt - b.z) * 0.0016 * cohesion) + sz * 0.16 + (attZ - b.z) * 0.00055);

        const spd = Math.hypot(b.vx, b.vy, b.vz) || 1;
        const target = 3.1;
        b.vx = (b.vx / spd) * target;
        b.vy = (b.vy / spd) * target;
        b.vz = (b.vz / spd) * target;
      }
      for (const b of birds) {
        b.x += b.vx; b.y += b.vy; b.z += b.vz;
        // Soft spherical boundary
        const r = Math.hypot(b.x, b.y, b.z);
        if (r > 218) {
          const pull = (r - 218) * 0.015;
          b.vx -= (b.x / r) * pull;
          b.vy -= (b.y / r) * pull;
          b.vz -= (b.z / r) * pull;
        }
      }

      // Step Kuramoto coupled oscillators: dθ_i/dt = ω_i + (K/N) Σ sin(θ_j - θ_i)
      const K = coupling * 2.8;
      let sumCos = 0, sumSin = 0;
      for (let i = 0; i < nOsc; i++) { sumCos += Math.cos(oscTh[i]); sumSin += Math.sin(oscTh[i]); }
      const meanPsi = Math.atan2(sumSin, sumCos);
      const Rorder = Math.hypot(sumCos, sumSin) / nOsc;
      for (let i = 0; i < nOsc; i++) {
        oscTh[i] = (oscTh[i] + (oscW[i] + K * Rorder * Math.sin(meanPsi - oscTh[i])) * dt) % (Math.PI * 2);
      }
      return Rorder;
    }

    let orderR = 0.5;
    for (let w = 0; w < 35; w++) orderR = stepFlock(7, 1.0, 0.7, 0.04);

    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        const kTop = Math.round(clamp(params.neighbors ?? param, 3, 12));
        const coh = clamp(params.cohesion ?? 1.0, 0.2, 2.0);
        const coup = clamp(params.coupling ?? 0.75, 0.0, 1.5);
        orderR = stepFlock(kTop, coh, coup, 0.035);
        clearOrFillGround(ctx, T);

        const drawFlock = (cx, cy, sc) => {
          const sorted = [...birds].sort((a, b) => a.z - b.z);
          for (const b of sorted) {
            const persp = 440 / (440 - b.z);
            const px = cx + b.x * persp * sc;
            const py = cy + b.y * persp * sc;
            const ang = Math.atan2(b.vy, b.vx);
            const depthNorm = clamp((b.z + 180) / 360, 0, 1);
            const sz = (3.4 + depthNorm * 3.8) * sc;
            const wingFlap = Math.sin(time * 9 + b.phase) * sz * 0.7;

            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(ang);
            ctx.fillStyle = ramp(depthNorm, 0.45 + depthNorm * 0.52);
            ctx.beginPath();
            ctx.moveTo(sz * 1.4, 0);
            ctx.lineTo(-sz * 0.7, -sz * 0.9 - wingFlap * 0.35);
            ctx.lineTo(-sz * 0.2, 0);
            ctx.lineTo(-sz * 0.7, sz * 0.9 + wingFlap * 0.35);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        };

        if (textureOnly) {
          drawFlock(ctx.canvas.width / 2, ctx.canvas.height / 2, 1.9);
          return;
        }

        drawHeader(ctx, T, 'XXVI', 'LIVING COLLECTIVES · TOPOLOGICAL SWARM');
        const MX = 305, MY = 535, MR = 246;
        clipCircle(ctx, MX, MY, MR, () => {
          drawFlock(MX, MY, 1.04);
        });
        ring(ctx, T, MX, MY, MR, false);
        cap(ctx, T, '1', `3D MURMURATION (${N} AGENTS · k=${kTop} TOPOLOGICAL NN)`, 40, 995);

        leader(ctx, T, MX + 85, MY - 95, 28, 640, 215);
        leader(ctx, T, MX + 130, MY + 10, 24, 655, 452);
        leader(ctx, T, MX + 50, MY + 135, 22, 655, 690);
        leader(ctx, T, MX - 65, MY + 175, 20, 667, 905);

        // Fig 2: Ballerini 7-Nearest-Neighbor Topological Star Graph
        ring(ctx, T, 745, 215, 105, true);
        for (let i = 0; i < kTop; i++) {
          const a = (i / kTop) * Math.PI * 2 + time * 0.3;
          const r = 48 + Math.sin(i * 2.3 + time) * 16;
          const nx = 745 + Math.cos(a) * r, ny = 215 + Math.sin(a) * r;
          ctx.strokeStyle = ramp(i / Math.max(1, kTop - 1), 0.78); ctx.lineWidth = 1.25;
          ctx.beginPath(); ctx.moveTo(745, 215); ctx.lineTo(nx, ny); ctx.stroke();
          ctx.fillStyle = SCALE[3]; ctx.beginPath(); ctx.arc(nx, ny, 4.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = SCALE[4]; ctx.strokeStyle = T.hair; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(745, 215, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        tag(ctx, T, `k = ${kTop} NN`, 745, 294);
        cap(ctx, T, '2', 'TOPOLOGICAL NEIGHBORHOOD', 640, 340);

        // Fig 3: Kuramoto Coupled-Oscillator Bioluminescence Sync Ring
        ring(ctx, T, 745, 452, 85, true);
        ctx.strokeStyle = hexAlpha(T.mute, 0.35); ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.arc(745, 452, 58, 0, Math.PI * 2); ctx.stroke();
        let mc = 0, ms = 0;
        for (let i = 0; i < nOsc; i++) {
          const th = oscTh[i];
          mc += Math.cos(th); ms += Math.sin(th);
          const flash = Math.pow(0.5 + 0.5 * Math.cos(th), 4);
          const px = 745 + Math.cos(th) * 58, py = 452 + Math.sin(th) * 58;
          ctx.fillStyle = ramp(flash, 0.4 + 0.6 * flash);
          ctx.beginPath(); ctx.arc(px, py, 2.5 + flash * 3.8, 0, Math.PI * 2); ctx.fill();
        }
        // Order-parameter vector R*exp(i*Psi)
        ctx.strokeStyle = SCALE[4]; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.moveTo(745, 452); ctx.lineTo(745 + (mc / nOsc) * 56, 452 + (ms / nOsc) * 56); ctx.stroke();
        tag(ctx, T, `SYNC R = ${orderR.toFixed(2)}`, 745, 514);
        cap(ctx, T, '3', 'KURAMOTO PHASE SYNC', 655, 557);

        // Fig 4: Scale-Free Turning Wave Dispersion
        ring(ctx, T, 745, 690, 90, true);
        for (let w = 0; w < 5; w++) {
          const wf = ((time * 0.5 + w / 5) % 1);
          ctx.strokeStyle = ramp(1 - wf, 0.85 - wf * 0.65); ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(745, 690, 12 + wf * 66, 0, Math.PI * 2); ctx.stroke();
        }
        tag(ctx, T, 'c_s = CONST', 745, 756);
        cap(ctx, T, '4', 'SCALE-FREE TURN WAVE', 655, 800);

        // Fig 5: Polarization Vector Field Readout
        ring(ctx, T, 745, 905, 80, true);
        let vxSum = 0, vySum = 0;
        for (const b of birds) { vxSum += b.vx; vySum += b.vy; }
        const pol = clamp(Math.hypot(vxSum, vySum) / (N * 3.1), 0, 1);
        ctx.strokeStyle = hexAlpha(T.mute, 0.35); ctx.lineWidth = 7;
        ctx.beginPath(); ctx.arc(745, 905, 48, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = SCALE[3]; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.arc(745, 905, 48, -Math.PI / 2, -Math.PI / 2 + pol * Math.PI * 2); ctx.stroke();
        put(ctx, `Φ ${pol.toFixed(2)}`, 745, 909, 13, T.text, 'center');
        cap(ctx, T, '5', 'POLARIZATION ORDER Φ', 658, 1005);

        drawFooter(ctx, T, 'Sturnus murmurationis',
          `AGENTS=${N} · TOPOLOGICAL k=${kTop} · SYNC R=${orderR.toFixed(2)} · SEED ${seed}`,
          'Ballerini et al. (PNAS 2008) topological flocking & Kuramoto phase sync.');
      }
    };
  }
};
