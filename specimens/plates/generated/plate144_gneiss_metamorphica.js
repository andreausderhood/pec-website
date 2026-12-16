/**
 * Nature / Code Asset Atlas — Plate CXLIV
 * Metamorphic Gneiss — Ductile Crustal Shear Folding & Foliation
 *
 * Mathematical & structural geology engine simulating lower-crustal ductile shear,
 * metamorphic band segregation (leucosome vs. melanosome), Ramsay fold-interference
 * geometries, Biot buckling instability, and rotated snowball-garnet kinematics.
 */

import {
  STAGE_W,
  STAGE_H,
  SCALE,
  SCALE_RGB,
  clearOrFillGround,
  ramp,
  hexAlpha,
  lerp,
  clamp,
  smooth01,
  createRng,
  put,
  cap,
  tag,
  drawHeader,
  drawFooter,
  leader,
  ring,
  clipCircle,
  drawStageIndicator
} from '../../plate-kit.js';

export const plate = {
  id: 'plate144',
  roman: 'CXLIV',
  latin: 'Gneiss metamorphica',
  common: 'Metamorphic Gneiss — Ductile Crustal Shear Folding & Foliation',
  category: 'Geodynamics',
  group: 'Earth, Sky & Cosmos',
  process: 'Waves & Flow',
  language: 'Canvas 2D · Structural Geology',
  defaultNight: false,
  paramLabel: 'Shear Strain (γ)',
  paramMin: 0.2,
  paramMax: 3.0,
  paramDefault: 1.4,
  description:
    'Deep continental crustal flow under amphibolite-to-granulite facies conditions, demonstrating compositional mineral segregation, Ramsay fold interference, and rotational kinematic porphyroblasts.',
  story: {
    nature:
      'Deep within colliding continental orogenic roots at depths of 15 to 35 kilometers and temperatures exceeding 650 °C, solid rock yields to immense tectonic overburdens and flows as a high-viscosity non-Newtonian fluid. Solid-state metamorphic differentiation segregates dark iron-magnesium silicates (biotite mica and hornblende amphibole) from pale framework silicates (quartz and plagioclase feldspar), producing the diagnostic banded foliation known as gneissic layering.',
    physics:
      'The rhythmic folding of gneissic layers is governed by Biot-Ramberg hydrodynamic buckling theory, where viscous layers of thickness h and dynamic viscosity μ₁ embedded in a weaker matrix μ₂ buckle at a dominant wavelength λ = 2πh(μ₁/6μ₂)^(1/3). Concurrently, non-coaxial simple shear rotates rigid garnet porphyroblasts, trapping helical inclusion trails that record the cumulative vorticity and finite shear strain γ of the crustal flow.',
    design:
      'For generative designers and cartographers, metamorphic foliation offers a continuous topological coordinate system. Alternating harmonic waves perturbed by non-affine affine shear mappings yield organic, fluid contours that can modulate terrain heightfields, flowing typography lines, procedural strata, and dynamic vector-field textures with authentic physical mass and structural tension.'
  },
  assets: [
    { id: 'fig1', label: 'Ductile Shear Banding & Folded Gneissic Slab', cx: 305, cy: 535, r: 245 },
    { id: 'fig2', label: 'Ramsay Fold-Interference Superposition Patterns', cx: 745, cy: 215, r: 100 },
    { id: 'fig3', label: 'Snowball Garnet Rotational Kinematic Indicator', cx: 745, cy: 452, r: 85 },
    { id: 'fig4', label: 'Biot Buckling Dominant Wavelength Selection', cx: 745, cy: 690, r: 85 },
    { id: 'fig5', label: 'Metamorphic P–T Facies & Anatexis Trajectory', cx: 745, cy: 905, r: 78 }
  ],
  sources:
    'Biot, M. A. (1961). Theory of folding of stratified viscoplastic media. GSA Bulletin; Ramsay, J. G. (1967). Folding and Fracturing of Rocks; Passchier, C. W. & Trouw, R. A. (2005). Microtectonics.',

  create(seed) {
    const rawRng = createRng(seed || 0xc144);
    const rngNext = () => (typeof rawRng === 'function' ? rawRng() : Math.random());
    const randRange = (min, max) => min + rngNext() * (max - min);

    // Precompute a suite of 64 mineral bands with distinct composition, thickness, and stiffness
    const maxBands = 64;
    const bandData = [];
    let currentY = -0.55;
    for (let i = 0; i < maxBands; i++) {
      const isFelsic = i % 2 === 0;
      const th = randRange(0.015, 0.038) * (isFelsic ? 1.2 : 0.85);
      bandData.push({
        yBase: currentY + th * 0.5,
        thickness: th,
        isFelsic,
        stiffness: isFelsic ? randRange(1.5, 3.2) : randRange(0.6, 1.2),
        phase: randRange(0, Math.PI * 2),
        freqMult: randRange(0.85, 1.3),
        textureSeed: randRange(0, 1000),
        speckleDensity: randRange(12, 28)
      });
      currentY += th;
    }

    // Precompute 7 porphyroblast garnet crystals within the slab
    const garnets = [];
    for (let g = 0; g < 7; g++) {
      garnets.push({
        u: randRange(-0.65, 0.65),
        v: randRange(-0.65, 0.65),
        radius: randRange(10, 22),
        spiralSpeed: randRange(0.8, 1.4),
        tailLength: randRange(35, 70),
        inclusions: Array.from({ length: 42 }, () => ({
          theta: randRange(0, Math.PI * 4),
          rRel: randRange(0.15, 0.95),
          sz: randRange(0.8, 2.0)
        }))
      });
    }

    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        const rawStrain = params.strain ?? (Number.isFinite(param) ? param : 1.4);
        const shearStrain = clamp(Number.isFinite(rawStrain) ? rawStrain : 1.4, 0.2, 3.0);

        const rawLayers = params.layers ?? 36;
        const bandCount = Math.round(clamp(Number.isFinite(rawLayers) ? rawLayers : 36, 18, 56));

        const rawVisc = params.viscRatio ?? 10.0;
        const viscRatio = clamp(Number.isFinite(rawVisc) ? rawVisc : 10.0, 2.0, 20.0);

        clearOrFillGround(ctx, T);

        // Core continuous kinematics for the ductile foliation field
        const tCycle = (Number.isFinite(time) ? time : 0) * 0.18;
        const viscArgument = Math.max(0.01, viscRatio / 6.0);
        const biotWavelengthCoeff = 2.0 * Math.PI * Math.cbrt(viscArgument);

        function foliationDisplacement(xNorm, yNorm, stiff, ph) {
          const safeStiff = Math.max(0.1, Number.isFinite(stiff) ? stiff : 1.0);
          const safePh = Number.isFinite(ph) ? ph : 0;
          const shearOffset = yNorm * shearStrain * 0.45;
          const k1 = 2.8 * (biotWavelengthCoeff / 10.0);
          const k2 = 5.2;

          const primaryFold = Math.sin((xNorm - shearOffset) * k1 + safePh + tCycle) * (0.09 * safeStiff);
          const secondaryHarmonic =
            Math.cos((xNorm * 1.5 + yNorm * 0.8) * k2 + safePh * 1.3 - tCycle * 0.7) * (0.025 * (1.0 / safeStiff));
          const ptygmaticPinch =
            Math.sin(xNorm * 8.0 + safePh * 2.0) * Math.sin(yNorm * 6.0 + tCycle) * 0.012;

          return primaryFold + secondaryHarmonic + ptygmaticPinch;
        }

        // ==========================================
        // TEXTURE ONLY: INFINITE CRUSTAL SHEAR FIELD
        // ==========================================
        if (textureOnly) {
          const W = STAGE_W;
          const H = STAGE_H;
          ctx.save();

          // Underlay gradient
          const bgGrad = ctx.createLinearGradient(0, 0, W, H);
          bgGrad.addColorStop(0, ramp(0.08, 0.4));
          bgGrad.addColorStop(0.5, ramp(0.35, 0.25));
          bgGrad.addColorStop(1, ramp(0.85, 0.45));
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, W, H);

          const stepCount = Math.min(bandCount + 12, 54);
          for (let b = 0; b < stepCount; b++) {
            const bd = bandData[b % maxBands];
            const yCenter = (b / (stepCount || 1)) * H * 1.3 - H * 0.15;
            const bThick = bd.thickness * H * 0.85;

            ctx.beginPath();
            const segments = 120;
            for (let s = 0; s <= segments; s++) {
              const u = s / (segments || 1);
              const px = u * W;
              const xNorm = (px - W * 0.5) / (W * 0.5 || 1);
              const yNorm = (yCenter - H * 0.5) / (H * 0.5 || 1);
              const dy = foliationDisplacement(xNorm, yNorm, bd.stiffness, bd.phase) * (H * 0.4);
              const py = yCenter + dy - bThick * 0.5;
              if (s === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            for (let s = segments; s >= 0; s--) {
              const u = s / (segments || 1);
              const px = u * W;
              const xNorm = (px - W * 0.5) / (W * 0.5 || 1);
              const yNorm = (yCenter - H * 0.5) / (H * 0.5 || 1);
              const dy = foliationDisplacement(xNorm, yNorm, bd.stiffness, bd.phase) * (H * 0.4);
              const py = yCenter + dy + bThick * 0.5;
              ctx.lineTo(px, py);
            }
            ctx.closePath();

            const colT = bd.isFelsic
              ? 0.15 + (b % 4) * 0.08
              : 0.65 + (b % 3) * 0.12;
            ctx.fillStyle = ramp(clamp(colT, 0, 1), bd.isFelsic ? 0.85 : 0.95);
            ctx.fill();

            ctx.lineWidth = 0.65;
            ctx.strokeStyle = bd.isFelsic ? hexAlpha(T.hair, 0.45) : hexAlpha(T.cardSolid, 0.6);
            ctx.stroke();
          }

          // Drifting kinematic porphyroblasts across canvas
          garnets.forEach((g, idx) => {
            const gx = W * (0.5 + g.u * 0.65);
            const gy = H * (0.5 + g.v * 0.65);
            const rot = shearStrain * 1.2 + time * 0.25 * g.spiralSpeed + idx;
            const safeR = Math.max(0.5, g.radius);

            ctx.beginPath();
            ctx.moveTo(gx - g.tailLength * 1.5, gy + 4);
            ctx.bezierCurveTo(gx - g.tailLength * 0.8, gy - 12, gx, gy - safeR * 0.9, gx + safeR, gy);
            ctx.bezierCurveTo(gx + g.tailLength * 0.8, gy + 12, gx + g.tailLength * 1.5, gy - 4, gx + g.tailLength * 1.8, gy);
            ctx.bezierCurveTo(gx + g.tailLength * 0.9, gy + 15, gx, gy + safeR * 0.9, gx - safeR, gy);
            ctx.closePath();
            ctx.fillStyle = hexAlpha(SCALE[2], 0.22);
            ctx.fill();

            ctx.save();
            ctx.translate(gx, gy);
            ctx.rotate(rot);

            const gGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, Math.max(1, safeR * 1.3));
            gGrad.addColorStop(0, ramp(0.9, 0.95));
            gGrad.addColorStop(0.7, ramp(0.8, 0.9));
            gGrad.addColorStop(1, hexAlpha(T.cardSolid, 0.95));
            ctx.fillStyle = gGrad;

            ctx.beginPath();
            ctx.arc(0, 0, Math.max(0.5, safeR * 1.25), 0, Math.PI * 2);
            ctx.fill();
            ctx.lineWidth = 1.2;
            ctx.strokeStyle = ramp(0.95, 0.8);
            ctx.stroke();

            // Snowball inclusion spiral
            ctx.beginPath();
            for (let a = 0; a < Math.PI * 4; a += 0.15) {
              const r = (a / (Math.PI * 4)) * safeR * 0.95;
              const ix = Math.cos(a) * r;
              const iy = Math.sin(a) * r;
              if (a === 0) ctx.moveTo(ix, iy);
              else ctx.lineTo(ix, iy);
            }
            ctx.strokeStyle = hexAlpha(SCALE[0], 0.65);
            ctx.lineWidth = 0.8;
            ctx.stroke();

            ctx.restore();
          });

          ctx.restore();
          return;
        }

        // ==========================================
        // MUSEUM ATLAS LAYOUT (textureOnly === false)
        // ==========================================
        drawHeader(
          ctx,
          T,
          plate.roman,
          'GNEISSIC FOLIATION & DUCTILE CRUSTAL FLOW · GNEISS METAMORPHICA'
        );

        // ----------------------------------------------------
        // FIG 1: HERO SPECIMEN SLAB (cx: 305, cy: 535, r: 245)
        // ----------------------------------------------------
        const c1x = 305;
        const c1y = 535;
        const r1 = 238;

        ctx.save();
        ctx.beginPath();
        ctx.arc(c1x, c1y, Math.max(0.5, r1), 0, Math.PI * 2);
        ctx.clip();

        // Deep crustal basement fill
        const coreGrad = ctx.createRadialGradient(c1x - 40, c1y - 60, 30, c1x, c1y, Math.max(1, r1));
        coreGrad.addColorStop(0, hexAlpha(SCALE[0], 0.2));
        coreGrad.addColorStop(0.65, hexAlpha(SCALE[4], 0.15));
        coreGrad.addColorStop(1, hexAlpha(T.cardSolid, 0.45));
        ctx.fillStyle = coreGrad;
        ctx.fillRect(c1x - r1, c1y - r1, r1 * 2, r1 * 2);

        // Render layered mineral ribbons
        const bandsToRender = Math.min(bandCount, 48);
        const ySpan = r1 * 2.5;

        for (let b = 0; b < bandsToRender; b++) {
          const bd = bandData[b % maxBands];
          const normY = (b / (bandsToRender || 1)) - 0.5;
          const bandBaseY = c1y + normY * ySpan;
          const bThick = bd.thickness * r1 * 2.2;

          ctx.beginPath();
          const steps = 80;
          for (let s = 0; s <= steps; s++) {
            const u = s / (steps || 1);
            const px = c1x - r1 + u * (r1 * 2);
            const xNorm = (px - c1x) / (r1 || 1);
            const yNorm = (bandBaseY - c1y) / (r1 || 1);
            const dy = foliationDisplacement(xNorm, yNorm, bd.stiffness, bd.phase) * (r1 * 0.55);
            const py = bandBaseY + dy - bThick * 0.5;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          for (let s = steps; s >= 0; s--) {
            const u = s / (steps || 1);
            const px = c1x - r1 + u * (r1 * 2);
            const xNorm = (px - c1x) / (r1 || 1);
            const yNorm = (bandBaseY - c1y) / (r1 || 1);
            const dy = foliationDisplacement(xNorm, yNorm, bd.stiffness, bd.phase) * (r1 * 0.55);
            const py = bandBaseY + dy + bThick * 0.5;
            ctx.lineTo(px, py);
          }
          ctx.closePath();

          // Leucosome (pale quartz-feldspar) vs Melanosome (dark biotite-hornblende)
          const rampPos = bd.isFelsic
            ? 0.1 + (b % 5) * 0.07
            : 0.65 + (b % 4) * 0.08;
          ctx.fillStyle = ramp(clamp(rampPos, 0, 1), bd.isFelsic ? 0.78 : 0.92);
          ctx.fill();

          ctx.lineWidth = bd.isFelsic ? 0.45 : 0.8;
          ctx.strokeStyle = bd.isFelsic ? hexAlpha(T.hair, 0.35) : hexAlpha(T.cardSolid, 0.55);
          ctx.stroke();

          // Stippled mineral grain texture along band center
          if (b % 3 === 0) {
            ctx.strokeStyle = hexAlpha(T.mute, 0.25);
            ctx.lineWidth = 0.5;
            ctx.setLineDash([2, 5]);
            ctx.beginPath();
            for (let s = 0; s <= steps; s += 2) {
              const u = s / (steps || 1);
              const px = c1x - r1 + u * (r1 * 2);
              const xNorm = (px - c1x) / (r1 || 1);
              const yNorm = (bandBaseY - c1y) / (r1 || 1);
              const dy = foliationDisplacement(xNorm, yNorm, bd.stiffness, bd.phase) * (r1 * 0.55);
              const py = bandBaseY + dy;
              if (s === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
            ctx.setLineDash([]);
          }
        }

        // Render heroic porphyroblasts (Garnets) with pressure shadows
        garnets.forEach((g, gIdx) => {
          const gx = c1x + g.u * (r1 * 0.78);
          const gy = c1y + g.v * (r1 * 0.78);
          const rotAngle = shearStrain * 1.1 + time * 0.3 * g.spiralSpeed + gIdx * 1.2;
          const safeR = Math.max(0.5, g.radius);

          // Asymmetric sigma strain tails
          ctx.beginPath();
          ctx.moveTo(gx - g.tailLength, gy + 3);
          ctx.bezierCurveTo(gx - g.tailLength * 0.5, gy - 8, gx, gy - safeR * 0.9, gx + safeR, gy);
          ctx.bezierCurveTo(gx + g.tailLength * 0.6, gy + 8, gx + g.tailLength, gy - 2, gx + g.tailLength * 1.2, gy);
          ctx.bezierCurveTo(gx + g.tailLength * 0.6, gy + 11, gx, gy + safeR * 0.9, gx - safeR, gy);
          ctx.closePath();
          ctx.fillStyle = hexAlpha(SCALE[1], 0.35);
          ctx.fill();
          ctx.lineWidth = 0.6;
          ctx.strokeStyle = hexAlpha(T.hair, 0.4);
          ctx.stroke();

          // Garnet Core
          ctx.save();
          ctx.translate(gx, gy);
          ctx.rotate(rotAngle);

          const radG = ctx.createRadialGradient(-safeR * 0.25, -safeR * 0.25, 2, 0, 0, Math.max(1, safeR));
          radG.addColorStop(0, ramp(0.92, 0.95));
          radG.addColorStop(0.7, ramp(0.78, 0.9));
          radG.addColorStop(1, hexAlpha(T.cardSolid, 0.98));
          ctx.fillStyle = radG;

          ctx.beginPath();
          const facets = 8;
          for (let f = 0; f < facets; f++) {
            const ang = (f / (facets || 1)) * Math.PI * 2;
            const fx = Math.cos(ang) * safeR;
            const fy = Math.sin(ang) * safeR;
            if (f === 0) ctx.moveTo(fx, fy);
            else ctx.lineTo(fx, fy);
          }
          ctx.closePath();
          ctx.fill();
          ctx.lineWidth = 1.0;
          ctx.strokeStyle = hexAlpha(SCALE[4], 0.85);
          ctx.stroke();

          // Snowball quartz inclusion trails
          ctx.beginPath();
          for (let a = -Math.PI * 1.5; a <= Math.PI * 1.5; a += 0.2) {
            const r = (Math.abs(a) / (Math.PI * 1.5)) * (safeR * 0.85);
            const ix = Math.cos(a) * r;
            const iy = Math.sin(a) * r * (a < 0 ? -1 : 1);
            if (a === -Math.PI * 1.5) ctx.moveTo(ix, iy);
            else ctx.lineTo(ix, iy);
          }
          ctx.lineWidth = 0.75;
          ctx.strokeStyle = hexAlpha(SCALE[0], 0.75);
          ctx.stroke();

          ctx.restore();
        });

        // Specimen edge vignette
        const vignette = ctx.createRadialGradient(c1x, c1y, r1 * 0.75, c1x, c1y, Math.max(1, r1));
        vignette.addColorStop(0, 'rgba(0,0,0,0)');
        vignette.addColorStop(0.85, 'rgba(0,0,0,0.18)');
        vignette.addColorStop(1, hexAlpha(T.cardSolid, 0.65));
        ctx.fillStyle = vignette;
        ctx.fillRect(c1x - r1, c1y - r1, r1 * 2, r1 * 2);

        ctx.restore();

        // Polished retaining collar
        ring(ctx, T, c1x, c1y, r1);
        ctx.beginPath();
        ctx.arc(c1x, c1y, Math.max(0.5, r1 + 3.5), 0, Math.PI * 2);
        ctx.lineWidth = 0.8;
        ctx.strokeStyle = hexAlpha(T.hair, 0.5);
        ctx.stroke();

        // Shear direction sense arrows
        const arrY1 = c1y - r1 - 14;
        const arrY2 = c1y + r1 + 14;
        ctx.save();
        ctx.strokeStyle = hexAlpha(T.text, 0.65);
        ctx.fillStyle = hexAlpha(T.text, 0.65);
        ctx.lineWidth = 1.2;

        ctx.beginPath();
        ctx.moveTo(c1x - 70, arrY1);
        ctx.lineTo(c1x + 70, arrY1);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(c1x + 70, arrY1);
        ctx.lineTo(c1x + 60, arrY1 - 4);
        ctx.lineTo(c1x + 60, arrY1 + 4);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(c1x + 70, arrY2);
        ctx.lineTo(c1x - 70, arrY2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(c1x - 70, arrY2);
        ctx.lineTo(c1x - 60, arrY2 - 4);
        ctx.lineTo(c1x - 60, arrY2 + 4);
        ctx.closePath();
        ctx.fill();

        ctx.restore();

        cap(
          ctx,
          T,
          '1',
          `ORTHOGNEISS CORE SLAB · DUCTILE SIMPLE SHEAR (γ = ${shearStrain.toFixed(2)}) & PTYGMATIC BUCKLING`,
          40,
          995
        );

        // Leader callout links to insets
        leader(ctx, T, c1x + 160, c1y - 120, 4, 645, 215);
        leader(ctx, T, c1x + 130, c1y + 10, 4, 660, 452);
        leader(ctx, T, c1x + 140, c1y + 130, 4, 660, 690);
        leader(ctx, T, c1x + 60, c1y + 200, 4, 667, 905);

        // ----------------------------------------------------
        // FIG 2: RAMSAY FOLD-INTERFERENCE MORPHOSPACE (745, 215, r: 100)
        // ----------------------------------------------------
        const c2x = 745;
        const c2y = 215;
        const r2 = 100;

        clipCircle(ctx, c2x, c2y, r2, () => {
          const gridN = 46;
          const cellSz = (r2 * 2.1) / (gridN || 1);
          const foldPhase = time * 0.35;

          for (let gx = 0; gx < gridN; gx++) {
            for (let gy = 0; gy < gridN; gy++) {
              const px = c2x - r2 * 1.05 + gx * cellSz;
              const py = c2y - r2 * 1.05 + gy * cellSz;
              const nx = (px - c2x) / (r2 || 1);
              const ny = (py - c2y) / (r2 || 1);
              if (nx * nx + ny * ny > 1.02) continue;

              const waveF1 = Math.cos(nx * 5.0 + shearStrain * ny * 1.5 + foldPhase);
              const waveF2 = Math.cos(ny * 5.0 + Math.sin(nx * 3.0 + foldPhase * 0.5));
              const zVal = waveF1 * 0.55 + waveF2 * 0.45;

              const contour = Math.floor((zVal + 1.0) * 4.0) % 2 === 0;
              const tone = contour ? 0.25 : 0.72;
              ctx.fillStyle = ramp(clamp(tone, 0, 1), 0.85);
              ctx.fillRect(px, py, cellSz + 0.4, cellSz + 0.4);
            }
          }

          ctx.strokeStyle = hexAlpha(SCALE[3], 0.75);
          ctx.lineWidth = 1.0;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(c2x - r2 * 0.8, c2y - r2 * 0.3);
          ctx.lineTo(c2x + r2 * 0.8, c2y + r2 * 0.3);
          ctx.moveTo(c2x - r2 * 0.3, c2y + r2 * 0.8);
          ctx.lineTo(c2x + r2 * 0.3, c2y - r2 * 0.8);
          ctx.stroke();
          ctx.setLineDash([]);
        });
        ring(ctx, T, c2x, c2y, r2);
        cap(ctx, T, '2', 'RAMSAY FOLD INTERFERENCE · F₁ ⊗ F₂ SUPERPOSITION', 640, c2y + r2 + 18);

        // ----------------------------------------------------
        // FIG 3: SNOWBALL GARNET PORPHYROBLAST (745, 452, r: 85)
        // ----------------------------------------------------
        const c3x = 745;
        const c3y = 452;
        const r3 = 85;

        clipCircle(ctx, c3x, c3y, r3, () => {
          const flowLines = 24;
          for (let fl = 0; fl < flowLines; fl++) {
            const y0 = c3y - r3 + (fl / (flowLines || 1)) * (r3 * 2);
            ctx.beginPath();
            const pts = 40;
            for (let p = 0; p <= pts; p++) {
              const u = p / (pts || 1);
              const px = c3x - r3 + u * (r3 * 2);
              const dx = px - c3x;
              const dy = y0 - c3y;
              const distSq = dx * dx + dy * dy;
              const defl = Math.exp(-distSq / (40 * 40)) * (dy > 0 ? 18 : -18);
              const py = y0 + defl;
              if (p === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.strokeStyle = hexAlpha(SCALE[fl % 3], 0.28);
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }

          const rotAngle = time * 0.4 + shearStrain * 1.5;
          const garnetR = 32;

          ctx.save();
          ctx.translate(c3x, c3y);
          ctx.rotate(rotAngle);

          const gGrad = ctx.createRadialGradient(-6, -6, 2, 0, 0, Math.max(1, garnetR));
          gGrad.addColorStop(0, ramp(0.95, 0.95));
          gGrad.addColorStop(0.75, ramp(0.8, 0.9));
          gGrad.addColorStop(1, hexAlpha(T.cardSolid, 0.98));
          ctx.fillStyle = gGrad;

          ctx.beginPath();
          ctx.arc(0, 0, Math.max(0.5, garnetR), 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = 1.4;
          ctx.strokeStyle = ramp(0.9, 0.9);
          ctx.stroke();

          // Helical / spiral inclusion trail
          ctx.beginPath();
          const maxTheta = Math.PI * 4.5;
          for (let th = 0; th <= maxTheta; th += 0.1) {
            const rad = (th / (maxTheta || 1)) * (garnetR - 3.5);
            const ix = Math.cos(th) * rad;
            const iy = Math.sin(th) * rad;
            if (th === 0) ctx.moveTo(ix, iy);
            else ctx.lineTo(ix, iy);
          }
          ctx.strokeStyle = hexAlpha(SCALE[0], 0.85);
          ctx.lineWidth = 1.2;
          ctx.stroke();

          for (let th = 0.5; th <= maxTheta; th += 0.6) {
            const rad = (th / (maxTheta || 1)) * (garnetR - 3.5);
            const ix = Math.cos(th) * rad;
            const iy = Math.sin(th) * rad;
            ctx.fillStyle = hexAlpha(SCALE[0], 0.9);
            ctx.beginPath();
            ctx.arc(ix, iy, 1.2, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();

          // External asymmetric wings
          ctx.beginPath();
          ctx.moveTo(c3x - garnetR, c3y - 6);
          ctx.bezierCurveTo(c3x - 55, c3y - 20, c3x - 72, c3y - 12, c3x - 78, c3y - 16);
          ctx.bezierCurveTo(c3x - 65, c3y - 2, c3x - 45, c3y + 4, c3x - garnetR + 4, c3y + 12);
          ctx.closePath();
          ctx.fillStyle = hexAlpha(SCALE[1], 0.4);
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(c3x + garnetR, c3y + 6);
          ctx.bezierCurveTo(c3x + 55, c3y + 20, c3x + 72, c3y + 12, c3x + 78, c3y + 16);
          ctx.bezierCurveTo(c3x + 65, c3y + 2, c3x + 45, c3y - 4, c3x + garnetR - 4, c3y - 12);
          ctx.closePath();
          ctx.fillStyle = hexAlpha(SCALE[1], 0.4);
          ctx.fill();
        });
        ring(ctx, T, c3x, c3y, r3);
        cap(ctx, T, '3', 'ROTATING SNOWBALL GARNET · SPIRAL VORTICITY SENSOR', 640, c3y + r3 + 18);

        // ----------------------------------------------------
        // FIG 4: BIOT BUCKLING INSTABILITY (745, 690, r: 85)
        // ----------------------------------------------------
        const c4x = 745;
        const c4y = 690;
        const r4 = 85;

        clipCircle(ctx, c4x, c4y, r4, () => {
          const bgH = r4 * 2;
          for (let i = 0; i < 18; i++) {
            const py = c4y - r4 + (i / 18) * bgH;
            ctx.beginPath();
            ctx.moveTo(c4x - r4, py);
            ctx.lineTo(c4x + r4, py);
            ctx.strokeStyle = hexAlpha(T.mute, 0.18);
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }

          const hVein = 9.0;
          const dominantWavelength = 2.0 * Math.PI * hVein * Math.cbrt(viscArgument);
          const kWave = (Math.PI * 2) / (dominantWavelength || 1);
          const amp = 18.0 * smooth01(shearStrain / 2.0);

          ctx.beginPath();
          const steps = 60;
          for (let s = 0; s <= steps; s++) {
            const u = s / (steps || 1);
            const px = c4x - r4 + u * (r4 * 2);
            const wx = px - c4x;
            const py = c4y + Math.sin(wx * kWave + time * 0.8) * amp - hVein * 0.5;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          for (let s = steps; s >= 0; s--) {
            const u = s / (steps || 1);
            const px = c4x - r4 + u * (r4 * 2);
            const wx = px - c4x;
            const py = c4y + Math.sin(wx * kWave + time * 0.8) * amp + hVein * 0.5;
            ctx.lineTo(px, py);
          }
          ctx.closePath();

          ctx.fillStyle = ramp(0.12, 0.92);
          ctx.fill();
          ctx.strokeStyle = hexAlpha(T.text, 0.7);
          ctx.lineWidth = 1.0;
          ctx.stroke();

          const callY = c4y + 48;
          const xStart = c4x - dominantWavelength * 0.5;
          const xEnd = c4x + dominantWavelength * 0.5;

          if (xEnd <= c4x + r4 - 4 && xStart >= c4x - r4 + 4) {
            ctx.strokeStyle = hexAlpha(SCALE[3], 0.85);
            ctx.lineWidth = 1.0;
            ctx.beginPath();
            ctx.moveTo(xStart, callY - 5);
            ctx.lineTo(xStart, callY + 5);
            ctx.moveTo(xStart, callY);
            ctx.lineTo(xEnd, callY);
            ctx.moveTo(xEnd, callY - 5);
            ctx.lineTo(xEnd, callY + 5);
            ctx.stroke();

            ctx.fillStyle = hexAlpha(SCALE[3], 0.95);
            ctx.font = '8px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(`λd = ${(dominantWavelength).toFixed(1)} mm`, c4x, callY - 6);
          }
        });
        ring(ctx, T, c4x, c4y, r4);
        cap(ctx, T, '4', 'BIOT BUCKLING WAVELENGTH · λd = 2πh(μ₁/6μ₂)^⅓', 640, c4y + r4 + 18);

        // ----------------------------------------------------
        // FIG 5: METAMORPHIC P-T FACIES & ANATEXIS (745, 905, r: 78)
        // ----------------------------------------------------
        const c5x = 745;
        const c5y = 905;
        const r5 = 78;

        clipCircle(ctx, c5x, c5y, r5, () => {
          const ptW = r5 * 1.6;
          const ptH = r5 * 1.6;
          const ptX0 = c5x - ptW * 0.5;
          const ptY0 = c5y + ptH * 0.5;

          // Greenschist
          ctx.fillStyle = hexAlpha(SCALE[1], 0.22);
          ctx.beginPath();
          ctx.moveTo(ptX0 + ptW * 0.15, ptY0 - ptH * 0.2);
          ctx.lineTo(ptX0 + ptW * 0.45, ptY0 - ptH * 0.35);
          ctx.lineTo(ptX0 + ptW * 0.35, ptY0 - ptH * 0.7);
          ctx.lineTo(ptX0 + ptW * 0.1, ptY0 - ptH * 0.6);
          ctx.closePath();
          ctx.fill();

          // Amphibolite
          ctx.fillStyle = hexAlpha(SCALE[2], 0.3);
          ctx.beginPath();
          ctx.moveTo(ptX0 + ptW * 0.45, ptY0 - ptH * 0.35);
          ctx.lineTo(ptX0 + ptW * 0.75, ptY0 - ptH * 0.45);
          ctx.lineTo(ptX0 + ptW * 0.7, ptY0 - ptH * 0.85);
          ctx.lineTo(ptX0 + ptW * 0.35, ptY0 - ptH * 0.7);
          ctx.closePath();
          ctx.fill();

          // Granulite / Migmatite
          ctx.fillStyle = hexAlpha(SCALE[4], 0.35);
          ctx.beginPath();
          ctx.moveTo(ptX0 + ptW * 0.75, ptY0 - ptH * 0.45);
          ctx.lineTo(ptX0 + ptW * 0.98, ptY0 - ptH * 0.5);
          ctx.lineTo(ptX0 + ptW * 0.95, ptY0 - ptH * 0.92);
          ctx.lineTo(ptX0 + ptW * 0.7, ptY0 - ptH * 0.85);
          ctx.closePath();
          ctx.fill();

          // Wet granite solidus curve
          ctx.strokeStyle = hexAlpha(SCALE[0], 0.85);
          ctx.lineWidth = 1.2;
          ctx.setLineDash([3, 2]);
          ctx.beginPath();
          ctx.moveTo(ptX0 + ptW * 0.65, ptY0 - ptH * 0.9);
          ctx.bezierCurveTo(
            ptX0 + ptW * 0.68,
            ptY0 - ptH * 0.6,
            ptX0 + ptW * 0.72,
            ptY0 - ptH * 0.4,
            ptX0 + ptW * 0.85,
            ptY0 - ptH * 0.2
          );
          ctx.stroke();
          ctx.setLineDash([]);

          // Animated P-T path
          const pathT = Math.sin(time * 0.5) * 0.5 + 0.5;
          const curPTx = lerp(ptX0 + ptW * 0.4, ptX0 + ptW * 0.78, pathT);
          const curPTy = lerp(ptY0 - ptH * 0.45, ptY0 - ptH * 0.78, pathT);

          ctx.strokeStyle = hexAlpha(T.text, 0.75);
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(ptX0 + ptW * 0.3, ptY0 - ptH * 0.3);
          ctx.quadraticCurveTo(ptX0 + ptW * 0.6, ptY0 - ptH * 0.88, ptX0 + ptW * 0.82, ptY0 - ptH * 0.65);
          ctx.stroke();

          ctx.fillStyle = ramp(0.95, 1.0);
          ctx.beginPath();
          ctx.arc(curPTx, curPTy, 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = 0.8;
          ctx.strokeStyle = hexAlpha(T.hair, 0.9);
          ctx.stroke();

          ctx.fillStyle = hexAlpha(T.text, 0.7);
          ctx.font = '6.5px monospace';
          ctx.fillText('AMPHIBOLITE', ptX0 + ptW * 0.48, ptY0 - ptH * 0.58);
          ctx.fillText('MIGMATITE', ptX0 + ptW * 0.72, ptY0 - ptH * 0.7);
          ctx.fillStyle = hexAlpha(T.mute, 0.6);
          ctx.fillText('Solidus', ptX0 + ptW * 0.72, ptY0 - ptH * 0.3);
        });
        ring(ctx, T, c5x, c5y, r5);
        cap(ctx, T, '5', 'METAMORPHIC P–T FACIES · ANATEXIS & PARTIAL MELT', 640, c5y + r5 + 18);

        // Footer block
        drawFooter(
          ctx,
          T,
          'λd = 2πh · (μ₁ / 6μ₂)^⅓  |  γ = 2θ_spiral  |  RAMSAY TYPES 1–3',
          'CONTINENTAL OROGENIC BASEMENT · 20–30 KM DEPTH · 650–780 °C'
        );
      }
    };
  }
};

export const facts = {
  domain: 'Structural Geology & Tectonometamorphism',
  equation: 'λ_d = 2πh \\cdot \\left(\\frac{\\mu_1}{6\\mu_2}\\right)^{1/3}',
  equationNote:
    "Biot's dominant wavelength buckling equation for an embedded viscous layer subjected to layer-parallel compressive stress.",
  facts: [
    {
      key: 'biotBuckling',
      label: 'Dominant Buckling Law',
      value: 'λ/h = 2π(μ₁/6μ₂)^⅓',
      status: 'verified',
      source: 'Biot, M. A. (1961). GSA Bulletin, 72(11), 1595–1620.'
    },
    {
      key: 'solidusMelt',
      label: 'Anatexis Wet Solidus',
      value: '650–700 °C @ 0.6–1.0 GPa',
      status: 'verified',
      source: 'Johannes, W. & Holtz, F. (1996). Petrogenesis and Experimental Granites.'
    },
    {
      key: 'shearStrainSensor',
      label: 'Garnet Vorticity Kinematics',
      value: 'γ = 2θ (Simple Shear Rotation)',
      status: 'verified',
      source: 'Rosenfeld, J. L. (1970). GSA Special Papers 129; Passchier & Trouw (2005).'
    },
    {
      key: 'viscosityContrast',
      label: 'Felsic/Mafic Viscosity Contrast',
      value: 'μ₁ / μ₂ ≈ 5 – 25',
      status: 'verified',
      source: 'Treagus, S. H. (1999). Journal of Structural Geology, 21(8), 913–920.'
    }
  ],
  params: [
    {
      id: 'strain',
      label: 'Shear Strain (γ)',
      unit: 'dimensionless',
      min: 0.2,
      max: 3.0,
      default: 1.4,
      step: 0.05
    },
    {
      id: 'layers',
      label: 'Mineral Bands (N)',
      unit: 'bands',
      min: 18,
      max: 56,
      default: 36,
      step: 1
    },
    {
      id: 'viscRatio',
      label: 'Viscosity Contrast (μ₁/μ₂)',
      unit: 'ratio',
      min: 2,
      max: 20,
      default: 10,
      step: 0.5
    }
  ]
};
