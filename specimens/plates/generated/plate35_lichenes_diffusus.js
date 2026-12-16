import {
  STAGE_W, STAGE_H, SCALE, SCALE_RGB, clearOrFillGround, ramp, hexAlpha,
  lerp, clamp, smooth01, createRng, put, cap, tag, drawHeader, drawFooter,
  leader, ring, clipCircle, drawStageIndicator
} from '../../plate-kit.js';

export const plate = {
  id: 'plate35',
  roman: 'XXXV',
  latin: 'Lichenes diffusus',
  common: 'Foliose Lichen Thallus — Differential-Line Margin Buckling & Symbiosis',
  category: 'Botanical',
  group: 'Trees & Fungi',
  process: 'Growth & Branching',
  language: 'Canvas 2D · Differential Growth',
  defaultNight: false,
  paramLabel: 'Margin Buckling',
  paramMin: 0.2,
  paramMax: 1.5,
  paramDefault: 0.85,
  description:
    'Foliose lichen thalli expand radially as peripheral lobe margins divide faster than the interior cortex, producing elastic differential-line buckling, scalloped rosettes, and spore-bearing apothecia cups.',
  story: {
    nature:
      'Lichen thalli are composite organisms of filamentous ascomycete fungi (the mycobiont) and photosynthetic microalgae or cyanobacteria (the photobiont). In foliose species like Xanthoria parietina and Parmelia sulcata, radial growth is concentrated in a 0.5–2 mm marginal zone. Because the perimeter circumference expands faster than radial elongation can accommodate, mechanical hoop stress induces out-of-plane elastic buckling, creating ruffled, overlapping lobes that maximize gas exchange and light interception.',
    physics:
      'The morphogenesis of the foliose margin obeys differential-line biomechanics: an edge curve undergoes continuous subdivision, short-range node repulsion, and curvature-smoothing Laplacian flow. When the tangential growth rate exceeds the radial substrate anchorage compliance, a supercritical Euler buckling bifurcation occurs with characteristic wavelength λ = 2πh(E/3K)^(1/3), where h is cortex thickness, E is fungal turgor modulus, and K is rhizine substrate anchorage stiffness.',
    design:
      'This generative system simulates multi-ring differential growth as layered, nested harmonic polygons with self-avoiding margin ruffles and central cup-like apothecia discs. Designers can harness the buckling parameter to dial between taut crustose circular disks and wildly ruffled foliose rosettes, offering an organic, living motif for computational branding, generative textiles, and biological data visualization.'
  },
  assets: [
    { id: 'fig1', label: 'Primary Foliose Thallus Rosette', cx: 305, cy: 535, r: 245 },
    { id: 'fig2', label: 'Layered Thallus Cross-Section', cx: 745, cy: 215, r: 100 },
    { id: 'fig3', label: 'Apothecium & Ascus Spore Ejection', cx: 745, cy: 452, r: 85 },
    { id: 'fig4', label: 'Euler Margin Buckling Bifurcation', cx: 745, cy: 690, r: 85 },
    { id: 'fig5', label: 'Symbiotic Nutrient Exchange Loop', cx: 745, cy: 905, r: 78 }
  ],
  sources:
    'Honegger, R. (1991). Functional aspects of the lichen symbiosis. New Phytologist, 125(4); Dervaux, J. & Amar, M. B. (2008). Morphogenesis of growing soft tissues. Phys. Rev. Lett., 101(6).',
  create(seed) {
    const rng = createRng(seed);

    // Seeded apothecia distributions (center-biased cup positions)
    const baseApothecia = [];
    const cupCount = 36;
    for (let i = 0; i < cupCount; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = Math.pow(rng(), 0.65) * 140; // clustered in mid-interior
      const size = 5.5 + rng() * 11.5;
      baseApothecia.push({
        angle: ang,
        radius: rad,
        size,
        wobble: rng() * Math.PI * 2,
        tilt: (rng() - 0.5) * 0.4
      });
    }

    // Precomputed harmonic profiles for 6 concentric thallus layers
    const layerHarmonics = [];
    for (let l = 0; l < 6; l++) {
      const harmonics = [];
      const numHarmonics = 8;
      for (let h = 0; h < numHarmonics; h++) {
        const freq = (h + 2) * (l % 2 === 0 ? 2 : 3);
        const amp = (0.04 + rng() * 0.08) / Math.sqrt(h + 1);
        const phase = rng() * Math.PI * 2;
        harmonics.push({ freq, amp, phase });
      }
      layerHarmonics.push(harmonics);
    }

    // Spore ejecta particles for Fig 3
    const sporeParticles = [];
    for (let i = 0; i < 28; i++) {
      sporeParticles.push({
        x: (rng() - 0.5) * 45,
        y: 10 + rng() * 45,
        speed: 0.4 + rng() * 0.8,
        offset: rng() * Math.PI * 2,
        size: 1.8 + rng() * 1.6
      });
    }

    // Fig 5 exchange metabolite nodes
    const metaboliteDots = [];
    for (let i = 0; i < 18; i++) {
      metaboliteDots.push({
        phase: rng(),
        speed: 0.15 + rng() * 0.25,
        channel: i % 2 // 0: carbon down, 1: mineral up
      });
    }

    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        clearOrFillGround(ctx, T);

        const buckling = Number(params.buckling ?? param ?? 0.85);
        const lobeLayers = Math.round(Number(params.lobes ?? 4));
        const activeCups = Math.min(36, Math.max(0, Math.round(Number(params.apothecia ?? 18))));

        // Shared helper: evaluate radius of a ruffled lichen lobe
        function getLobeRadius(baseR, angle, layerIdx, t) {
          const harmonics = layerHarmonics[layerIdx % layerHarmonics.length];
          let r = baseR;
          let waveSum = 0;
          for (let h = 0; h < harmonics.length; h++) {
            const hm = harmonics[h];
            const drift = Math.sin(t * 0.4 + hm.phase) * 0.15;
            waveSum += Math.sin(angle * hm.freq + hm.phase + drift) * hm.amp;
          }
          // Non-linear ruffle buckling modulation
          const ruffle = Math.sin(angle * (14 + layerIdx * 2) + Math.cos(angle * 4 + t * 0.2)) * 0.05 * buckling;
          r *= (1 + waveSum * buckling + ruffle);
          return r;
        }

        // TEXTURE ONLY MODE: seamless expansive lichen colony across full canvas
        if (textureOnly) {
          const w = ctx.canvas.width;
          const h = ctx.canvas.height;
          const centers = [
            { cx: w * 0.3, cy: h * 0.35, scale: 1.1 },
            { cx: w * 0.72, cy: h * 0.28, scale: 0.9 },
            { cx: w * 0.52, cy: h * 0.75, scale: 1.25 },
            { cx: w * 0.15, cy: h * 0.82, scale: 0.75 },
            { cx: w * 0.88, cy: h * 0.8, scale: 0.8 }
          ];

          for (const c of centers) {
            for (let l = lobeLayers - 1; l >= 0; l--) {
              const layerFrac = (l + 1) / lobeLayers;
              const baseR = 190 * c.scale * layerFrac;
              const points = 180;
              ctx.beginPath();
              for (let i = 0; i <= points; i++) {
                const ang = (i / points) * Math.PI * 2;
                const r = getLobeRadius(baseR, ang, l, time);
                const px = c.cx + Math.cos(ang) * r;
                const py = c.cy + Math.sin(ang) * r;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.closePath();

              const colIdx = (l % 5);
              const grad = ctx.createRadialGradient(c.cx, c.cy, baseR * 0.2, c.cx, c.cy, baseR * 1.1);
              grad.addColorStop(0, hexAlpha(SCALE[colIdx], 0.22));
              grad.addColorStop(0.7, hexAlpha(SCALE[(colIdx + 1) % 5], 0.35));
              grad.addColorStop(1, hexAlpha(SCALE[(colIdx + 2) % 5], 0.55));

              ctx.fillStyle = grad;
              ctx.fill();
              ctx.strokeStyle = hexAlpha(SCALE[(colIdx + 3) % 5], 0.75);
              ctx.lineWidth = 1.6;
              ctx.stroke();
            }

            // Apothecia clusters
            const numCupsInTexture = Math.floor(activeCups * 0.6);
            for (let k = 0; k < numCupsInTexture; k++) {
              const cup = baseApothecia[k];
              const cxCup = c.cx + Math.cos(cup.angle) * cup.radius * (c.scale * 0.7);
              const cyCup = c.cy + Math.sin(cup.angle) * cup.radius * (c.scale * 0.7);
              const cr = cup.size * c.scale * 0.75;

              ctx.beginPath();
              ctx.arc(cxCup, cyCup, cr, 0, Math.PI * 2);
              ctx.fillStyle = hexAlpha(SCALE[1], 0.85);
              ctx.fill();
              ctx.strokeStyle = SCALE[4];
              ctx.lineWidth = 2;
              ctx.stroke();

              // Inner hymenium disc
              ctx.beginPath();
              ctx.arc(cxCup, cyCup, cr * 0.65, 0, Math.PI * 2);
              ctx.fillStyle = hexAlpha(SCALE[0], 0.95);
              ctx.fill();
            }
          }
          return;
        }

        // NORMAL ATLAS MODE
        drawHeader(ctx, T, 'XXXV', 'FOLIOSE LICHEN THALLUS · LICHENES DIFFUSUS');

        // ---------------------------------------------------------------------
        // FIG 1: Primary Foliose Thallus Rosette
        // ---------------------------------------------------------------------
        const f1x = 305;
        const f1y = 535;

        // Concentric growth rings showing marginal zonation
        for (let l = lobeLayers - 1; l >= 0; l--) {
          const layerFrac = (l + 1) / lobeLayers;
          const baseR = 215 * layerFrac;
          const points = 220;

          ctx.beginPath();
          for (let i = 0; i <= points; i++) {
            const ang = (i / points) * Math.PI * 2;
            const r = getLobeRadius(baseR, ang, l, time);
            const px = f1x + Math.cos(ang) * r;
            const py = f1y + Math.sin(ang) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();

          const colIdx = l % 5;
          const radGrad = ctx.createRadialGradient(f1x, f1y, baseR * 0.15, f1x, f1y, baseR * 1.05);
          radGrad.addColorStop(0, hexAlpha(SCALE[colIdx], 0.18));
          radGrad.addColorStop(0.65, hexAlpha(SCALE[(colIdx + 1) % 5], 0.32));
          radGrad.addColorStop(1, hexAlpha(SCALE[(colIdx + 2) % 5], 0.48));

          ctx.fillStyle = radGrad;
          ctx.fill();
          ctx.strokeStyle = hexAlpha(SCALE[(colIdx + 3) % 5], 0.8);
          ctx.lineWidth = 1.7;
          ctx.stroke();

          // Subtle radial furrow lines along lobes
          if (l === lobeLayers - 1) {
            ctx.strokeStyle = hexAlpha(T.hair, 0.22);
            ctx.lineWidth = 0.8;
            for (let a = 0; a < Math.PI * 2; a += Math.PI / 16) {
              const rIn = getLobeRadius(baseR * 0.45, a, l, time);
              const rOut = getLobeRadius(baseR * 0.98, a, l, time);
              ctx.beginPath();
              ctx.moveTo(f1x + Math.cos(a) * rIn, f1y + Math.sin(a) * rIn);
              ctx.quadraticCurveTo(
                f1x + Math.cos(a + 0.05) * (rIn + rOut) * 0.5,
                f1y + Math.sin(a + 0.05) * (rIn + rOut) * 0.5,
                f1x + Math.cos(a) * rOut,
                f1y + Math.sin(a) * rOut
              );
              ctx.stroke();
            }
          }
        }

        // Apothecia cups (raised lecanorine exciple with sunken discs)
        for (let i = 0; i < activeCups; i++) {
          const cup = baseApothecia[i];
          const cupRad = cup.radius * (0.8 + 0.18 * Math.sin(time * 0.5 + cup.wobble));
          const cxCup = f1x + Math.cos(cup.angle) * cupRad;
          const cyCup = f1y + Math.sin(cup.angle) * cupRad;
          const rBase = cup.size;

          // Rim shadow / 3D rim exciple
          ctx.beginPath();
          ctx.ellipse(cxCup, cyCup, rBase, rBase * 0.88, cup.tilt, 0, Math.PI * 2);
          ctx.fillStyle = hexAlpha(SCALE[4], 0.9);
          ctx.fill();
          ctx.strokeStyle = hexAlpha(T.hair, 0.6);
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // Inner pigmented hymenium spore surface
          ctx.beginPath();
          ctx.ellipse(cxCup + 0.8, cyCup + 0.8, rBase * 0.68, rBase * 0.58, cup.tilt, 0, Math.PI * 2);
          ctx.fillStyle = hexAlpha(SCALE[1], 0.95);
          ctx.fill();
          ctx.strokeStyle = hexAlpha(SCALE[0], 0.8);
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        cap(ctx, T, '1', 'Foliose Thallus Margin Ruffles & Apothecia', 40, 995);

        // Leader callouts to the 4 right insets
        leader(ctx, T, f1x + 190, f1y - 95, 2, 645, 215);
        leader(ctx, T, f1x + 55, f1y - 30, 2, 660, 452);
        leader(ctx, T, f1x + 215, f1y + 60, 2, 660, 690);
        leader(ctx, T, f1x + 120, f1y + 160, 2, 667, 905);

        // ---------------------------------------------------------------------
        // FIG 2: Thallus Histology Cross-Section (cx: 745, cy: 215, r: 100)
        // ---------------------------------------------------------------------
        const f2x = 745;
        const f2y = 215;
        const f2r = 100;

        clipCircle(ctx, f2x, f2y, f2r, () => {
          clearOrFillGround(ctx, T);

          // Substratum (rock / bark)
          ctx.fillStyle = hexAlpha(T.mute, 0.2);
          ctx.fillRect(f2x - 100, f2y + 62, 200, 40);
          ctx.strokeStyle = hexAlpha(T.hair, 0.4);
          ctx.lineWidth = 1;
          for (let rx = -90; rx < 90; rx += 14) {
            ctx.beginPath();
            ctx.moveTo(f2x + rx, f2y + 64);
            ctx.lineTo(f2x + rx + 8, f2y + 98);
            ctx.stroke();
          }

          // Rhizines anchoring to substrate
          ctx.strokeStyle = hexAlpha(SCALE[4], 0.85);
          ctx.lineWidth = 2.2;
          for (let rz = -60; rz <= 60; rz += 30) {
            ctx.beginPath();
            ctx.moveTo(f2x + rz, f2y + 40);
            ctx.quadraticCurveTo(f2x + rz + 6, f2y + 55, f2x + rz + 2, f2y + 66);
            ctx.stroke();
          }

          // Layer 1: Lower cortex (dense fungal hyphae)
          ctx.fillStyle = hexAlpha(SCALE[4], 0.4);
          ctx.fillRect(f2x - 85, f2y + 35, 170, 10);

          // Layer 2: Medulla (loose white hyphal mesh)
          ctx.fillStyle = hexAlpha(T.card, 0.5);
          ctx.fillRect(f2x - 85, f2y + 2, 170, 33);
          ctx.strokeStyle = hexAlpha(SCALE[2], 0.45);
          ctx.lineWidth = 1;
          for (let mx = -80; mx < 80; mx += 15) {
            ctx.beginPath();
            ctx.moveTo(f2x + mx, f2y + 5);
            ctx.lineTo(f2x + mx + 8, f2y + 30);
            ctx.stroke();
          }

          // Layer 3: Photobiont algal layer (Trebouxia green spheres)
          ctx.fillStyle = hexAlpha(SCALE[1], 0.85);
          for (let ax = -80; ax <= 80; ax += 10) {
            const wave = Math.sin(ax * 0.15 + time) * 3;
            ctx.beginPath();
            ctx.arc(f2x + ax, f2y - 12 + wave, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = hexAlpha(SCALE[0], 0.9);
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }

          // Layer 4: Upper cortex (pseudoparenchymatous fungal sheath)
          const gradCortex = ctx.createLinearGradient(f2x, f2y - 45, f2x, f2y - 18);
          gradCortex.addColorStop(0, hexAlpha(SCALE[3], 0.8));
          gradCortex.addColorStop(1, hexAlpha(SCALE[4], 0.5));
          ctx.fillStyle = gradCortex;
          ctx.fillRect(f2x - 85, f2y - 45, 170, 26);

          // Labels on the cross section
          put(ctx, T, 'Upper Cortex', f2x - 78, f2y - 48, { size: 9, font: 'sans', fill: T.text });
          put(ctx, T, 'Algal Layer (Trebouxia)', f2x - 78, f2y - 20, { size: 9, font: 'sans', fill: SCALE[1] });
          put(ctx, T, 'Medulla', f2x - 78, f2y + 12, { size: 9, font: 'sans', fill: T.mute });
          put(ctx, T, 'Lower Cortex & Rhizines', f2x - 78, f2y + 52, { size: 9, font: 'sans', fill: T.mute });
        });
        ring(ctx, T, f2x, f2y, f2r);
        cap(ctx, T, '2', 'Stratified Thallus Cross-Section', 640, f2y + f2r + 18);

        // ---------------------------------------------------------------------
        // FIG 3: Single Apothecium & Ascus Spores (cx: 745, cy: 452, r: 85)
        // ---------------------------------------------------------------------
        const f3x = 745;
        const f3y = 452;
        const f3r = 85;

        clipCircle(ctx, f3x, f3y, f3r, () => {
          clearOrFillGround(ctx, T);

          // Exciple cup boundary
          ctx.beginPath();
          ctx.arc(f3x, f3y - 10, 65, 0.15 * Math.PI, 0.85 * Math.PI, false);
          ctx.lineWidth = 14;
          ctx.strokeStyle = hexAlpha(SCALE[4], 0.45);
          ctx.stroke();

          // Hymenium palisade layer (asci + paraphyses)
          const ascusCount = 13;
          for (let i = 0; i < ascusCount; i++) {
            const u = (i / (ascusCount - 1)) * 2 - 1; // -1 to 1
            const ax = f3x + u * 48;
            const ayBase = f3y + 36 - Math.cos(u * 1.1) * 22;
            const h = 42 + Math.sin(time * 2 + i) * 3;

            // Paraphyses (sterile filament)
            ctx.beginPath();
            ctx.moveTo(ax - 2, ayBase);
            ctx.lineTo(ax - 2, ayBase - h);
            ctx.strokeStyle = hexAlpha(T.hair, 0.3);
            ctx.lineWidth = 1;
            ctx.stroke();

            // Ascus sac
            ctx.beginPath();
            ctx.ellipse(ax, ayBase - h * 0.5, 3.5, h * 0.5, 0, 0, Math.PI * 2);
            ctx.fillStyle = hexAlpha(SCALE[2], 0.35);
            ctx.fill();
            ctx.strokeStyle = hexAlpha(SCALE[3], 0.7);
            ctx.lineWidth = 1.2;
            ctx.stroke();

            // 8 ascospores inside each mature ascus
            for (let s = 0; s < 8; s++) {
              const sy = ayBase - 6 - s * 4.4;
              ctx.beginPath();
              ctx.ellipse(ax, sy, 1.8, 2.2, 0, 0, Math.PI * 2);
              ctx.fillStyle = hexAlpha(SCALE[0], 0.85);
              ctx.fill();
            }
          }

          // Active spore ejection burst upwards
          for (const sp of sporeParticles) {
            const curY = (sp.y - time * 18 * sp.speed) % 80;
            const sporeY = f3y - 12 - (curY < 0 ? curY + 80 : curY);
            const sporeX = f3x + sp.x + Math.sin(time * 3 + sp.offset) * 4;
            if (sporeY > f3y - 75) {
              ctx.beginPath();
              ctx.ellipse(sporeX, sporeY, sp.size * 0.7, sp.size, 0.2, 0, Math.PI * 2);
              ctx.fillStyle = hexAlpha(SCALE[0], 0.95);
              ctx.fill();
            }
          }

          put(ctx, T, 'Asci with 8 Ascospores', f3x - 65, f3y + 68, { size: 9, font: 'sans', fill: T.text });
        });
        ring(ctx, T, f3x, f3y, f3r);
        cap(ctx, T, '3', 'Apothecium Spore Discharge', 640, f3y + f3r + 18);

        // ---------------------------------------------------------------------
        // FIG 4: Euler Margin Buckling Bifurcation (cx: 745, cy: 690, r: 85)
        // ---------------------------------------------------------------------
        const f4x = 745;
        const f4y = 690;
        const f4r = 85;

        clipCircle(ctx, f4x, f4y, f4r, () => {
          clearOrFillGround(ctx, T);

          // Axes
          ctx.strokeStyle = hexAlpha(T.hair, 0.4);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(f4x - 68, f4y + 55);
          ctx.lineTo(f4x + 68, f4y + 55);
          ctx.moveTo(f4x - 68, f4y + 55);
          ctx.lineTo(f4x - 68, f4y - 65);
          ctx.stroke();

          put(ctx, T, 'Wavelength λ', f4x - 64, f4y - 68, { size: 8, font: 'sans', fill: T.mute });
          put(ctx, T, 'Excess Growth ε →', f4x + 10, f4y + 68, { size: 8, font: 'sans', fill: T.mute });

          // Bifurcation fork: ε < ε_c (flat) then pitchfork bifurcation into buckled states
          const critX = f4x - 22;
          ctx.strokeStyle = hexAlpha(SCALE[4], 0.5);
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(f4x - 68, f4y);
          ctx.lineTo(critX, f4y);
          ctx.stroke();

          // Upper and lower buckling branches
          ctx.strokeStyle = hexAlpha(SCALE[1], 0.9);
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          for (let px = critX; px <= f4x + 65; px += 2) {
            const dx = (px - critX) / 45;
            const amp = Math.sqrt(Math.max(0, dx)) * 42;
            if (px === critX) ctx.moveTo(px, f4y - amp);
            else ctx.lineTo(px, f4y - amp);
          }
          ctx.stroke();

          ctx.beginPath();
          for (let px = critX; px <= f4x + 65; px += 2) {
            const dx = (px - critX) / 45;
            const amp = Math.sqrt(Math.max(0, dx)) * 42;
            if (px === critX) ctx.moveTo(px, f4y + amp);
            else ctx.lineTo(px, f4y + amp);
          }
          ctx.stroke();

          // Dynamic operating point marker driven by buckling slider
          const opX = critX + buckling * 55;
          const opAmp = Math.sqrt(Math.max(0, (opX - critX) / 45)) * 42;
          ctx.fillStyle = SCALE[0];
          ctx.beginPath();
          ctx.arc(opX, f4y - opAmp, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(opX, f4y + opAmp, 4.5, 0, Math.PI * 2);
          ctx.fill();

          // Critical point label
          put(ctx, T, 'ε_crit', critX - 8, f4y + 14, { size: 9, font: 'mono', fill: T.mute });
          put(ctx, T, 'λ = 2πh(E/3K)¹ᐟ³', f4x - 60, f4y - 48, { size: 9, font: 'mono', fill: SCALE[0] });
        });
        ring(ctx, T, f4x, f4y, f4r);
        cap(ctx, T, '4', 'Margin Strain Bifurcation', 640, f4y + f4r + 18);

        // ---------------------------------------------------------------------
        // FIG 5: Symbiotic Nutrient Exchange Loop (cx: 745, cy: 905, r: 78)
        // ---------------------------------------------------------------------
        const f5x = 745;
        const f5y = 905;
        const f5r = 78;

        clipCircle(ctx, f5x, f5y, f5r, () => {
          clearOrFillGround(ctx, T);

          // Left node: Photobiont (Alga)
          const algaX = f5x - 38;
          const algaY = f5y;
          ctx.fillStyle = hexAlpha(SCALE[1], 0.3);
          ctx.beginPath();
          ctx.arc(algaX, algaY, 26, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = SCALE[1];
          ctx.lineWidth = 2;
          ctx.stroke();
          put(ctx, T, 'Alga', algaX - 12, algaY - 4, { size: 10, font: 'sans', fill: T.text });
          put(ctx, T, 'Photobiont', algaX - 22, algaY + 10, { size: 7.5, font: 'sans', fill: T.mute });

          // Right node: Mycobiont (Fungus)
          const fungX = f5x + 38;
          const fungY = f5y;
          ctx.fillStyle = hexAlpha(SCALE[3], 0.3);
          ctx.beginPath();
          ctx.arc(fungX, fungY, 26, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = SCALE[3];
          ctx.lineWidth = 2;
          ctx.stroke();
          put(ctx, T, 'Fungus', fungX - 16, fungY - 4, { size: 10, font: 'sans', fill: T.text });
          put(ctx, T, 'Mycobiont', fungX - 20, fungY + 10, { size: 7.5, font: 'sans', fill: T.mute });

          // Top arch: Carbon / Polyols (Ribitol / Glucose) from Alga to Fungus
          ctx.beginPath();
          ctx.arc(f5x, f5y, 40, -Math.PI * 0.72, -Math.PI * 0.28, false);
          ctx.strokeStyle = hexAlpha(SCALE[0], 0.6);
          ctx.lineWidth = 3;
          ctx.stroke();

          // Bottom arch: Water, Minerals & UV Shield from Fungus to Alga
          ctx.beginPath();
          ctx.arc(f5x, f5y, 40, Math.PI * 0.28, Math.PI * 0.72, false);
          ctx.strokeStyle = hexAlpha(SCALE[4], 0.6);
          ctx.lineWidth = 3;
          ctx.stroke();

          // Circulating animated exchange tokens
          for (const dot of metaboliteDots) {
            const progress = (dot.phase + time * dot.speed) % 1;
            if (dot.channel === 0) {
              // Top path left to right
              const ang = lerp(-Math.PI * 0.72, -Math.PI * 0.28, progress);
              const dx = f5x + Math.cos(ang) * 40;
              const dy = f5y + Math.sin(ang) * 40;
              ctx.beginPath();
              ctx.arc(dx, dy, 2.8, 0, Math.PI * 2);
              ctx.fillStyle = SCALE[0];
              ctx.fill();
            } else {
              // Bottom path right to left
              const ang = lerp(Math.PI * 0.28, Math.PI * 0.72, progress);
              const dx = f5x + Math.cos(ang) * 40;
              const dy = f5y + Math.sin(ang) * 40;
              ctx.beginPath();
              ctx.arc(dx, dy, 2.8, 0, Math.PI * 2);
              ctx.fillStyle = SCALE[4];
              ctx.fill();
            }
          }

          put(ctx, T, 'Polyols / Glucose →', f5x - 42, f5y - 48, { size: 8, font: 'sans', fill: SCALE[0] });
          put(ctx, T, '← H₂O, Minerals, UV Screen', f5x - 56, f5y + 55, { size: 8, font: 'sans', fill: SCALE[4] });
        });
        ring(ctx, T, f5x, f5y, f5r);
        cap(ctx, T, '5', 'Dual Trophic Mutualism', 640, f5y + f5r + 18);

        // ---------------------------------------------------------------------
        // FOOTER
        // ---------------------------------------------------------------------
        drawFooter(
          ctx,
          T,
          'λ_buckle = 2πh(E_cortex / 3K_rhizine)¹ᐟ³ · Xanthoria & Parmelia morphogenesis',
          'PARAMETRIC FOLIOSE THALLUS · 900 × 1200 ATLAS'
        );
      }
    };
  }
};

export const facts = {
  domain: 'Lichenology & Morphogenesis',
  equation: 'λ = 2πh (E / 3K)^(1/3)',
  equationNote:
    'Wavelength of foliose margin buckling derived from thin-plate elastic instability under differential edge growth.',
  facts: [
    {
      key: 'Radial Growth',
      label: 'Annual Thallus Expansion',
      value: '0.5–5.0 mm/yr',
      status: 'verified',
      source: 'Armstrong, R. A. (2004). Lichen Growth Rates. Symbiosis, 37(1-3)'
    },
    {
      key: 'Symbiont Ratio',
      label: 'Algal Volume Fraction',
      value: '7–12 %',
      status: 'verified',
      source: 'Honegger, R. (1991). Functional aspects of lichen symbiosis. New Phytol., 125'
    },
    {
      key: 'Ascospore Count',
      label: 'Spores per Ascomycete Ascus',
      value: '8 ascospores',
      status: 'verified',
      source: 'Nash, T. H. (2008). Lichen Biology (2nd ed.). Cambridge Univ. Press'
    },
    {
      key: 'Desiccation Tolerance',
      label: 'Water Loss Survivability',
      value: '> 95 % dry mass',
      status: 'verified',
      source: 'Kranner, I. et al. (2008). Desiccation-tolerance in lichens. Integr. Comp. Biol., 48'
    }
  ],
  params: [
    {
      id: 'buckling',
      label: 'Margin Buckling',
      unit: 'dimensionless',
      min: 0.2,
      max: 1.5,
      default: 0.85,
      step: 0.01
    },
    {
      id: 'lobes',
      label: 'Thallus Layers',
      unit: 'count',
      min: 2,
      max: 6,
      default: 4,
      step: 1
    },
    {
      id: 'apothecia',
      label: 'Spore Cups',
      unit: 'count',
      min: 0,
      max: 36,
      default: 18,
      step: 1
    }
  ]
};
