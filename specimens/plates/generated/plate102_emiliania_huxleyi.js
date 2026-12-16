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
  drawStageIndicator,
} from '../../plate-kit.js';

/**
 * Plate CII: Emiliania huxleyi
 * Mathematical & Biomineral Modeling of Coccosphere Calcite Armor & Oceanic Blooms
 */

export const plate = {
  id: 'plate102',
  roman: 'CII',
  latin: 'Emiliania huxleyi',
  common: 'Coccolithophore — Interlocking Calcite Armor Plates & Ocean Bloom',
  category: 'Cellular',
  group: 'Micro & Cells',
  process: 'Packing & Cells',
  language: 'Canvas 2D · Biomineral 3D',
  defaultNight: true,
  paramLabel: 'Coccolith Plates',
  paramMin: 12,
  paramMax: 34,
  paramDefault: 24,
  description:
    'Marine microalga Emiliania huxleyi synthesizes an exoskeleton of interlocking radial-shield calcite wheels (coccoliths), producing milky turquoise blooms visible from orbit that drive the ocean carbon pump.',
  story: {
    nature:
      'Emiliania huxleyi is the planet’s most prolific calcifying phytoplankton. Measuring a mere 5 to 8 micrometers, each single cell produces an armored spherical shell (the coccosphere) composed of 15 to 35 radial-spoked discs of crystalline calcite (CaCO3). In high-latitude spring conditions, vast blooms span millions of square kilometers, shedding quadrillions of loose coccoliths that turn the ocean milky turquoise before sinking to the abyss as marine snow.',
    physics:
      'Each coccolith is an intricate placolith formed inside an intracellular Golgi-derived vesicle by the precise nucleation of calcite crystals on an organic polysaccharide template. The resulting double-shield architecture exhibits radial interlocking elements obeying high rotational symmetry. The coccoliths strongly scatter solar photons via Mie and Rayleigh regimes, dramatically increasing planetary albedo while biological calcification modulates the seawater carbonate equilibrium (Ca2+ + 2HCO3- <-> CaCO3 + CO2 + H2O).',
    design:
      'In computational graphics, E. huxleyi exemplifies Fibonacci sphere point distribution, 3D Euler-angle transformation matrices, and procedural non-Euclidean radial gear/disc tessellation. Its crystalline double-shield geometry provides a profound reference for interlocking structural envelopes, parametric jewelry, architectural space-frame geodesic facets, and dynamic biomineral shaders.',
  },
  assets: [
    { id: 'fig1', label: 'Coccosphere Volumetric Armor', cx: 305, cy: 535, r: 245 },
    { id: 'fig2', label: 'Placolith Micro-Architecture', cx: 745, cy: 215, r: 100 },
    { id: 'fig3', label: 'Golgi Biomineralization & Exocytosis', cx: 745, cy: 452, r: 85 },
    { id: 'fig4', label: 'Carbonate Equilibrium & Ocean pH', cx: 745, cy: 690, r: 85 },
    { id: 'fig5', label: 'Satellite Mie Scatter & Bloom Radiance', cx: 745, cy: 905, r: 78 },
  ],
  sources: 'Westbroek et al. (1993); Young et al. (2003); NASA Ocean Biology Processing Group',

  create(seed) {
    const rng = createRng(seed ?? 10204);

    // Precompute Fibonacci sphere base lattice (up to 48 points)
    const MAX_PTS = 48;
    const fibPoints = [];
    const phi = (1 + Math.sqrt(5)) / 2;
    for (let i = 0; i < MAX_PTS; i++) {
      const y = 1 - (i / (MAX_PTS - 1)) * 2; // from 1 to -1
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = 2 * Math.PI * i / phi;
      const x = Math.cos(theta) * radiusAtY;
      const z = Math.sin(theta) * radiusAtY;
      // Pre-assign slight individual tilt perturbations and rotation phase
      const tilt = (rng() - 0.5) * 0.18;
      const phase = rng() * Math.PI * 2;
      const scaleVariation = 0.9 + rng() * 0.2;
      fibPoints.push({ x, y, z, tilt, phase, scaleVariation, id: i });
    }

    // Precompute drifting particles for background / ocean suspension
    const NUM_DRIFT = 80;
    const driftParticles = [];
    for (let i = 0; i < NUM_DRIFT; i++) {
      driftParticles.push({
        x: rng() * STAGE_W,
        y: rng() * STAGE_H,
        size: 1.5 + rng() * 4.5,
        speedX: (rng() - 0.5) * 0.2,
        speedY: 0.1 + rng() * 0.35,
        rot: rng() * Math.PI * 2,
        rotSpeed: (rng() - 0.5) * 0.015,
        alpha: 0.15 + rng() * 0.45,
        rays: 12 + Math.floor(rng() * 8),
      });
    }

    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        const plateCount = Math.round(params.plates ?? param ?? 24);
        const spinSpeed = params.spin ?? 0.65;
        const oceanPH = params.pH ?? 8.1;

        // Dissolution / thinning factor based on ocean pH (8.1 is healthy, 7.6 stresses calcite)
        const calcificationState = clamp((oceanPH - 7.6) / (8.3 - 7.6), 0.2, 1.0);

        // Clear and prepare palette ground
        clearOrFillGround(ctx, T);

        // =====================================================================
        // TEXTURE ONLY MODE: Infinite Oceanic Bloom & Plankton Field
        // =====================================================================
        if (textureOnly) {
          const w = ctx.canvas.width;
          const h = ctx.canvas.height;

          // Deep turquoise water gradient
          const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.4, 40, w * 0.5, h * 0.5, w * 0.85);
          bgGrad.addColorStop(0, ramp(0.55, 0.25));
          bgGrad.addColorStop(0.5, ramp(0.7, 0.15));
          bgGrad.addColorStop(1, ramp(0.9, 0.05));
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, w, h);

          // Render multiple drifting coccospheres and detached coccoliths
          const countSpheres = 12;
          for (let s = 0; s < countSpheres; s++) {
            const seedS = s * 73.1;
            const cx = ((seedS * 149.3 + time * 14 * spinSpeed) % (w + 240)) - 120;
            const cy = ((seedS * 93.7 + Math.sin(time * 0.2 + s) * 50) % (h + 240)) - 120;
            const rad = 45 + (s % 5) * 16;
            const sphereRot = time * spinSpeed * 0.5 + s;

            ctx.save();
            ctx.translate(cx, cy);
            drawCoccosphere(ctx, T, 0, 0, rad, 18, sphereRot, sphereRot * 0.7, calcificationState, true);
            ctx.restore();
          }

          // Swirling ocean currents with millions of shed coccoliths (particulates)
          ctx.lineWidth = 1;
          for (let i = 0; i < driftParticles.length; i++) {
            const p = driftParticles[i];
            const px = (p.x + time * p.speedX * 60 + w) % w;
            const py = (p.y + time * p.speedY * 60 + h) % h;
            const rot = p.rot + time * p.rotSpeed * 60;

            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(rot);
            drawSingleCoccolith(ctx, T, 0, 0, p.size * 2.5, p.rays, 0.45 * p.alpha * calcificationState, false);
            ctx.restore();
          }
          return;
        }

        // =====================================================================
        // STANDARD MUSEUM PLATE MODE
        // =====================================================================

        // Plate Header
        drawHeader(
          ctx,
          T,
          plate.roman,
          'EMILIANIA HUXLEYI · BIOMINERAL COCCOSPHERE',
          'CALCITE PLATING & ALBEDO SCATTERING'
        );

        // Ambient fluid ocean vignette behind Fig 1
        const heroCx = 305;
        const heroCy = 535;
        const heroR = 230;

        const haloGrad = ctx.createRadialGradient(heroCx, heroCy, 10, heroCx, heroCy, heroR * 1.15);
        haloGrad.addColorStop(0, ramp(0.6, 0.22));
        haloGrad.addColorStop(0.65, ramp(0.75, 0.12));
        haloGrad.addColorStop(1, ramp(0.9, 0));
        ctx.fillStyle = haloGrad;
        ctx.beginPath();
        ctx.arc(heroCx, heroCy, heroR * 1.12, 0, Math.PI * 2);
        ctx.fill();

        // Subtle background drift rings
        ctx.save();
        ctx.strokeStyle = hexAlpha(T.hair, 0.22);
        ctx.setLineDash([2, 4]);
        ctx.beginPath();
        ctx.arc(heroCx, heroCy, heroR * 0.98, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // ---------------------------------------------------------------------
        // FIG 1: HERO COCCOSPHERE
        // ---------------------------------------------------------------------
        const rotY = time * spinSpeed * 0.8;
        const rotX = Math.sin(time * 0.35 * spinSpeed) * 0.4 + 0.35;
        drawCoccosphere(ctx, T, heroCx, heroCy, 142, plateCount, rotY, rotX, calcificationState, false);

        // Primary Hero Caption & Labels
        cap(ctx, T, '1', 'COCCOSPHERE (INTACT LIVING SPHERE, Ø ~6.5 µm)', 40, 792);
        put(
          ctx,
          T,
          'Radial placolith shell: 15–35 interlocking CaCO3 shields. Inner organic protoplast with chloroplasts.',
          40,
          810,
          { size: 9.5, fill: T.mute }
        );

        // ---------------------------------------------------------------------
        // LEADER CALLOUTS FROM FIG 1 TO INSETS
        // ---------------------------------------------------------------------
        // 1 -> Fig 2 (Placolith scale)
        leader(ctx, T, heroCx + 115, heroCy - 75, 5, 645, 215);
        // 1 -> Fig 3 (Intracellular vesicle)
        leader(ctx, T, heroCx + 125, heroCy + 10, 5, 660, 452);
        // 1 -> Fig 4 (pH & calcite equilibrium)
        leader(ctx, T, heroCx + 110, heroCy + 95, 5, 660, 690);
        // 1 -> Fig 5 (Ocean bloom scattering)
        leader(ctx, T, heroCx + 65, heroCy + 155, 5, 667, 905);

        // ---------------------------------------------------------------------
        // FIG 2: SINGLE PLACOLITH MICROSTRUCTURE (Distal / Proximal Shields)
        // ---------------------------------------------------------------------
        const f2x = 745;
        const f2y = 215;
        const f2r = 100;
        clipCircle(ctx, f2x, f2y, f2r, () => {
          // Soft radial background
          const g2 = ctx.createRadialGradient(f2x, f2y, 5, f2x, f2y, f2r);
          g2.addColorStop(0, hexAlpha(T.cardSolid, 0.95));
          g2.addColorStop(1, ramp(0.7, 0.15));
          ctx.fillStyle = g2;
          ctx.fillRect(f2x - f2r, f2y - f2r, f2r * 2, f2r * 2);

          // Grid coordinates
          ctx.strokeStyle = hexAlpha(T.hair, 0.2);
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(f2x - f2r, f2y); ctx.lineTo(f2x + f2r, f2y);
          ctx.moveTo(f2x, f2y - f2r); ctx.lineTo(f2x, f2y + f2r);
          ctx.stroke();

          // Render large magnified placolith
          const magSpin = time * 0.25;
          ctx.save();
          ctx.translate(f2x, f2y);
          ctx.rotate(magSpin);
          drawDetailedPlacolith(ctx, T, 0, 0, 68, 32, calcificationState);
          ctx.restore();

          // Dimensional scale bar inside inset
          ctx.strokeStyle = T.text;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(f2x - 40, f2y + 78);
          ctx.lineTo(f2x - 10, f2y + 78);
          ctx.stroke();
          put(ctx, T, '1.0 µm', f2x - 25, f2y + 74, { size: 7.5, align: 'center', fill: T.text });
        });
        ring(ctx, T, f2x, f2y, f2r);
        cap(ctx, T, '2', 'PLACOLITH DOUBLE-SHIELD ANATOMY', 640, f2y + f2r + 18);
        put(ctx, T, 'Distal & proximal shields connected by central tube (V/R crystal units).', 640, f2y + f2r + 32, {
          size: 8.5,
          fill: T.mute,
        });

        // ---------------------------------------------------------------------
        // FIG 3: INTRACELLULAR GOLGI BIOMINERALIZATION & EXOCYTOSIS
        // ---------------------------------------------------------------------
        const f3x = 745;
        const f3y = 452;
        const f3r = 85;
        clipCircle(ctx, f3x, f3y, f3r, () => {
          // Cellular interior gradient
          const g3 = ctx.createLinearGradient(f3x - f3r, f3y - f3r, f3x + f3r, f3y + f3r);
          g3.addColorStop(0, ramp(0.85, 0.2));
          g3.addColorStop(1, hexAlpha(T.cardSolid, 0.95));
          ctx.fillStyle = g3;
          ctx.fillRect(f3x - f3r, f3y - f3r, f3r * 2, f3r * 2);

          // Plasmalemma / cell boundary arc
          ctx.strokeStyle = ramp(0.4, 0.7);
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(f3x + 35, f3y, 72, -Math.PI * 0.45, Math.PI * 0.45);
          ctx.stroke();

          // Golgi stacks / cisternae
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = ramp(0.65, 0.6);
          for (let c = -2; c <= 2; c++) {
            ctx.beginPath();
            ctx.ellipse(f3x - 45 + c * 5, f3y + c * 10, 16, 6, 0.35, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Coccolith Vesicle (CV) forming inside Golgi
          const cvProgress = (time * 0.45) % 1;
          const cvX = lerp(f3x - 22, f3x + 32, cvProgress);
          const cvY = lerp(f3y - 12, f3y + 6, cvProgress);
          const cvSize = lerp(10, 24, cvProgress);

          // CV membrane
          ctx.strokeStyle = ramp(0.2, 0.85);
          ctx.fillStyle = ramp(0.3, 0.25);
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(cvX, cvY, cvSize, cvSize * 0.7, 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Nucleating crystal rays inside vesicle
          const numRays = 16;
          ctx.strokeStyle = ramp(0.1, 0.9);
          ctx.lineWidth = 0.8;
          for (let r = 0; r < numRays; r++) {
            const ang = (r / numRays) * Math.PI * 2 + time * 0.8;
            const rx = cvX + Math.cos(ang) * (cvSize * 0.85);
            const ry = cvY + Math.sin(ang) * (cvSize * 0.55);
            ctx.beginPath();
            ctx.moveTo(cvX, cvY);
            ctx.lineTo(rx, ry);
            ctx.stroke();
          }

          // Released mature coccolith outside membrane
          ctx.save();
          ctx.translate(f3x + 56, f3y + 22);
          ctx.rotate(0.4);
          drawSingleCoccolith(ctx, T, 0, 0, 18, 20, 0.85, false);
          ctx.restore();

          // Process arrow
          ctx.strokeStyle = hexAlpha(T.hair, 0.5);
          ctx.setLineDash([2, 2]);
          ctx.beginPath();
          ctx.moveTo(f3x - 25, f3y - 10);
          ctx.quadraticCurveTo(f3x + 10, f3y - 15, f3x + 45, f3y + 15);
          ctx.stroke();
          ctx.setLineDash([]);

          put(ctx, T, 'CV Calcification', f3x - 52, f3y - 48, { size: 7.5, fill: T.mute });
          put(ctx, T, 'Exocytosis →', f3x + 15, f3y - 48, { size: 7.5, fill: ramp(0.2, 1) });
        });
        ring(ctx, T, f3x, f3y, f3r);
        cap(ctx, T, '3', 'ORGANIC BASEPLATE & VESICLE (CV)', 640, f3y + f3r + 18);
        put(ctx, T, 'Polysaccharide-templated CaCO3 nucleation in Golgi vesicle prior to extrusion.', 640, f3y + f3r + 32, {
          size: 8.5,
          fill: T.mute,
        });

        // ---------------------------------------------------------------------
        // FIG 4: OCEAN CARBONATE EQUILIBRIUM & pH SENSITIVITY
        // ---------------------------------------------------------------------
        const f4x = 745;
        const f4y = 690;
        const f4r = 85;
        clipCircle(ctx, f4x, f4y, f4r, () => {
          ctx.fillStyle = hexAlpha(T.cardSolid, 0.95);
          ctx.fillRect(f4x - f4r, f4y - f4r, f4r * 2, f4r * 2);

          // Axes
          const ox = f4x - 60;
          const oy = f4y + 55;
          const gw = 120;
          const gh = 95;

          ctx.strokeStyle = hexAlpha(T.hair, 0.4);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(ox, oy - gh); ctx.lineTo(ox, oy); ctx.lineTo(ox + gw, oy);
          ctx.stroke();

          // pH range: 7.4 to 8.4
          // Draw Bjerrum curves: [HCO3-] in middle, [CO3 2-] rising, [CO2] falling
          // Plot [CO3 2-] (crucial for calcification: Omega_calcite)
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = ramp(0.2, 0.85); // Carbonate ion
          ctx.beginPath();
          for (let i = 0; i <= gw; i += 3) {
            const phVal = 7.4 + (i / gw) * 1.0;
            // Simplified fraction of CO3 2-
            const frac = Math.pow((phVal - 7.0) / 1.5, 2.2) * 0.75;
            const py = oy - clamp(frac * gh, 5, gh);
            if (i === 0) ctx.moveTo(ox + i, py);
            else ctx.lineTo(ox + i, py);
          }
          ctx.stroke();

          // Plot [HCO3-]
          ctx.strokeStyle = ramp(0.6, 0.6);
          ctx.beginPath();
          for (let i = 0; i <= gw; i += 3) {
            const phVal = 7.4 + (i / gw) * 1.0;
            const frac = 0.85 - Math.abs(phVal - 8.0) * 0.2;
            const py = oy - frac * gh;
            if (i === 0) ctx.moveTo(ox + i, py);
            else ctx.lineTo(ox + i, py);
          }
          ctx.stroke();

          // Current ocean pH dynamic indicator line
          const curX = ox + clamp(((oceanPH - 7.4) / 1.0) * gw, 0, gw);
          ctx.strokeStyle = ramp(0.1, 0.95);
          ctx.lineWidth = 1.2;
          ctx.setLineDash([2, 3]);
          ctx.beginPath();
          ctx.moveTo(curX, oy);
          ctx.lineTo(curX, oy - gh);
          ctx.stroke();
          ctx.setLineDash([]);

          // Marker dot on CO3 curve
          const curFrac = Math.pow((oceanPH - 7.0) / 1.5, 2.2) * 0.75;
          const curY = oy - clamp(curFrac * gh, 5, gh);
          ctx.fillStyle = ramp(0.1, 1);
          ctx.beginPath();
          ctx.arc(curX, curY, 4, 0, Math.PI * 2);
          ctx.fill();

          // Legend & Annotations
          put(ctx, T, `pH = ${oceanPH.toFixed(2)}`, curX + 4, oy - gh + 12, { size: 8, fill: ramp(0.1, 1) });
          put(ctx, T, '[CO₃²⁻] (Calcite Saturation Ω)', ox + 4, oy - gh + 26, { size: 7.5, fill: ramp(0.2, 0.9) });
          put(ctx, T, '[HCO₃⁻] (Bicarbonate Substrate)', ox + 4, oy - gh + 38, { size: 7.5, fill: ramp(0.6, 0.75) });
          put(ctx, T, '7.4', ox - 5, oy + 12, { size: 7.5, fill: T.mute });
          put(ctx, T, '8.4', ox + gw - 12, oy + 12, { size: 7.5, fill: T.mute });
        });
        ring(ctx, T, f4x, f4y, f4r);
        cap(ctx, T, '4', 'CARBONATE DYNAMICS & ACIDIFICATION', 640, f4y + f4r + 18);
        put(ctx, T, 'As ocean pH decreases, [CO₃²⁻] drops, decreasing calcite saturation state Ω.', 640, f4y + f4r + 32, {
          size: 8.5,
          fill: T.mute,
        });

        // ---------------------------------------------------------------------
        // FIG 5: SATELLITE MIE SCATTERING & MILKY TURQUOISE BLOOM
        // ---------------------------------------------------------------------
        const f5x = 745;
        const f5y = 905;
        const f5r = 78;
        clipCircle(ctx, f5x, f5y, f5r, () => {
          // Ocean satellite vortex simulation
          const g5 = ctx.createRadialGradient(f5x, f5y, 0, f5x, f5y, f5r);
          g5.addColorStop(0, ramp(0.65, 0.95)); // Chalky turquoise core
          g5.addColorStop(0.5, ramp(0.85, 0.75));
          g5.addColorStop(1, ramp(0.95, 0.9)); // Deep North Atlantic blue
          ctx.fillStyle = g5;
          ctx.fillRect(f5x - f5r, f5y - f5r, f5r * 2, f5r * 2);

          // Dynamic spiral filaments (mesoscale cyclonic eddy bloom)
          ctx.lineWidth = 2.2;
          const arms = 6;
          for (let a = 0; a < arms; a++) {
            const baseAng = (a / arms) * Math.PI * 2 + time * 0.15;
            ctx.strokeStyle = ramp(0.45, 0.45);
            ctx.beginPath();
            for (let d = 5; d < f5r - 5; d += 3) {
              const theta = baseAng + Math.log(d + 1) * 2.2;
              const px = f5x + Math.cos(theta) * d;
              const py = f5y + Math.sin(theta) * d;
              if (d === 5) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
          }

          // Spectral reflectance curve overlay (MODIS band 480nm-550nm scattering)
          ctx.fillStyle = hexAlpha(T.cardSolid, 0.55);
          ctx.fillRect(f5x - 55, f5y + 35, 110, 32);

          put(ctx, T, 'MODIS Terra · 550nm Albedo', f5x - 50, f5y + 47, { size: 7, fill: T.text });
          put(ctx, T, `R_rs ~ ${(0.024 * calcificationState).toFixed(3)} sr⁻¹`, f5x - 50, f5y + 59, {
            size: 8,
            fill: ramp(0.2, 1),
          });

          // Orbit grid crosshair
          ctx.strokeStyle = hexAlpha(T.hair, 0.35);
          ctx.lineWidth = 0.5;
          ctx.strokeRect(f5x - 30, f5y - 30, 60, 60);
        });
        ring(ctx, T, f5x, f5y, f5r);
        cap(ctx, T, '5', 'SATELLITE ALBEDO & MIE SCATTERING', 640, f5y + f5r + 18);
        put(ctx, T, 'Loose coccoliths in trillions scatter incoming sunlight back into space.', 640, f5y + f5r + 32, {
          size: 8.5,
          fill: T.mute,
        });

        // ---------------------------------------------------------------------
        // FOOTER
        // ---------------------------------------------------------------------
        drawFooter(
          ctx,
          T,
          'Ω_calcite = [Ca²⁺][CO₃²⁻] / K\'sp  |  Ca²⁺ + 2HCO₃⁻ ⇄ CaCO₃↓ + CO₂↑ + H₂O',
          'ATLAS REF: COCCOLITHOPHORID DYNAMICS · HETEROCOCCOSPHERE TACTICS'
        );
      },
    };

    // =========================================================================
    // HELPER: 3D HERO COCCOSPHERE ENGINE
    // =========================================================================
    function drawCoccosphere(ctx, T, cx, cy, radius, numPlates, rotY, rotX, calcState, isSmall = false) {
      // 1. Draw cellular protoplast (interior cytoplasm & chloroplasts)
      const protoR = radius * 0.72;
      const protoGrad = ctx.createRadialGradient(
        cx - protoR * 0.35,
        cy - protoR * 0.35,
        protoR * 0.1,
        cx,
        cy,
        protoR
      );
      protoGrad.addColorStop(0, ramp(0.4, 0.95)); // Chloroplast chlorophyll glow
      protoGrad.addColorStop(0.65, ramp(0.7, 0.85));
      protoGrad.addColorStop(1, ramp(0.95, 0.95));

      ctx.fillStyle = protoGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, protoR, 0, Math.PI * 2);
      ctx.fill();

      // Organic cell wall micro-stippling
      if (!isSmall) {
        ctx.strokeStyle = hexAlpha(T.hair, 0.25);
        ctx.lineWidth = 0.6;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.ellipse(
            cx + (i - 1.5) * 18,
            cy + Math.sin(i * 1.5) * 12,
            protoR * 0.45,
            protoR * 0.28,
            0.4 * i,
            0,
            Math.PI * 2
          );
          ctx.stroke();
        }
      }

      // 2. Rotate and project all coccolith plates on the Fibonacci sphere
      const activeCount = Math.min(numPlates, MAX_PTS);
      const projected = [];

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      // Light vector for crystalline facet specular calculation
      const lx = 0.577;
      const ly = -0.577;
      const lz = 0.577;

      for (let i = 0; i < activeCount; i++) {
        const pt = fibPoints[i];

        // 3D Rotation Matrix: Y then X
        // Rotate around Y
        const x1 = pt.x * cosY + pt.z * sinY;
        const y1 = pt.y;
        const z1 = -pt.x * sinY + pt.z * cosY;

        // Rotate around X
        const x2 = x1;
        const y2 = y1 * cosX - z1 * sinX;
        const z2 = y1 * sinX + z1 * cosX;

        // Projection scale
        const pRadius = radius * pt.scaleVariation;
        const px = cx + x2 * pRadius;
        const py = cy + y2 * pRadius;

        // Plate surface normal aligns radially outward [x2, y2, z2]
        const dotLight = Math.max(0, x2 * lx + y2 * ly + z2 * lz);

        projected.push({
          x: px,
          y: py,
          z: z2,
          normX: x2,
          normY: y2,
          normZ: z2,
          dotLight,
          tilt: pt.tilt,
          phase: pt.phase,
          id: pt.id,
        });
      }

      // Depth sort: back to front (z-buffer painter's algorithm)
      projected.sort((a, b) => a.z - b.z);

      // 3. Render each interlocking coccolith plate
      const coccoPlateR = (radius * 0.42) * (24 / Math.sqrt(activeCount * 24));

      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];

        // Atmospheric/depth dimming
        const zFactor = (p.z + 1) * 0.5; // 0 (back) to 1 (front)
        const alpha = isSmall ? 0.65 : lerp(0.35, 0.98, zFactor) * calcState;

        // Normal-based disc foreshortening (elliptical projection on sphere curvature)
        // Tangent vectors
        const discScaleX = coccoPlateR;
        // Minor axis foreshortens based on normal pointing away/toward viewer
        const discScaleY = Math.max(0.2, Math.abs(p.normZ)) * coccoPlateR;
        const angle = Math.atan2(p.normY, p.normX) + Math.PI / 2 + p.tilt;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(angle);

        // Individual Coccolith: Oval double-shield with radiating calcite blades
        drawProjectedCoccolith(
          ctx,
          T,
          discScaleX,
          discScaleY,
          p.dotLight,
          alpha,
          isSmall,
          calcState
        );

        ctx.restore();
      }
    }

    // =========================================================================
    // HELPER: PROJECTED 3D COCCOLITH (PLACED ON SPHERE)
    // =========================================================================
    function drawProjectedCoccolith(ctx, T, rx, ry, dotLight, alpha, isSmall, calcState) {
      const rxSafe = Math.max(1, rx);
      const rySafe = Math.max(0.6, ry);

      // Distal shield outer rim gradient (gleaming calcite birefringence)
      const rimGrad = ctx.createLinearGradient(-rxSafe, -rySafe, rxSafe, rySafe);
      rimGrad.addColorStop(0, ramp(0.1, alpha * (0.6 + dotLight * 0.4)));
      rimGrad.addColorStop(0.5, ramp(0.3, alpha * 0.8));
      rimGrad.addColorStop(1, ramp(0.65, alpha * 0.5));

      // Outer shield fill
      ctx.fillStyle = rimGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, rxSafe, rySafe, 0, 0, Math.PI * 2);
      ctx.fill();

      // Calcite crystal facet strokes (radial T-elements)
      const rays = isSmall ? 10 : 22;
      ctx.lineWidth = Math.max(0.4, 0.75 * calcState);
      ctx.strokeStyle = ramp(0.05, alpha * 0.9);

      for (let r = 0; r < rays; r++) {
        const theta = (r / rays) * Math.PI * 2;
        // Blade starts from central collar to outer rim
        const inX = Math.cos(theta) * (rxSafe * 0.42);
        const inY = Math.sin(theta) * (rySafe * 0.42);
        // Slightly curved imbricated crystal direction (characteristic of Emiliania)
        const outTheta = theta + 0.18;
        const outX = Math.cos(outTheta) * rxSafe;
        const outY = Math.sin(outTheta) * rySafe;

        ctx.beginPath();
        ctx.moveTo(inX, inY);
        ctx.lineTo(outX, outY);
        ctx.stroke();
      }

      // Central tube / collar ring
      ctx.strokeStyle = ramp(0.1, alpha);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, rxSafe * 0.42, rySafe * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Central pore (opening into the cell wall)
      ctx.fillStyle = ramp(0.9, alpha * 0.75);
      ctx.beginPath();
      ctx.ellipse(0, 0, rxSafe * 0.28, rySafe * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();

      // Specular highlight gleam on upper-left quadrant
      if (dotLight > 0.4 && !isSmall) {
        ctx.fillStyle = ramp(0.0, alpha * dotLight * 0.7);
        ctx.beginPath();
        ctx.ellipse(-rxSafe * 0.35, -rySafe * 0.35, rxSafe * 0.3, rySafe * 0.2, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // =========================================================================
    // HELPER: FIG 2 MAGNIFIED DETAILED PLACOLITH
    // =========================================================================
    function drawDetailedPlacolith(ctx, T, cx, cy, radius, blades, calcState) {
      const rx = radius;
      const ry = radius * 0.82; // Characteristic oval ratio of E. huxleyi

      // 1. Proximal Shield (underneath, smaller rim)
      const pRx = rx * 0.82;
      const pRy = ry * 0.82;
      ctx.fillStyle = ramp(0.55, 0.45 * calcState);
      ctx.beginPath();
      ctx.ellipse(cx, cy, pRx, pRy, 0, 0, Math.PI * 2);
      ctx.fill();

      // 2. Distal Shield (upper, larger radiating rim)
      ctx.fillStyle = ramp(0.25, 0.65 * calcState);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // Radiating hammer-headed / T-shaped interlocking calcite laths
      ctx.strokeStyle = ramp(0.05, 0.9 * calcState);
      ctx.lineWidth = 0.85;

      for (let i = 0; i < blades; i++) {
        const theta = (i / blades) * Math.PI * 2;
        // Inner collar origin
        const cX1 = cx + Math.cos(theta) * (rx * 0.44);
        const cY1 = cy + Math.sin(theta) * (ry * 0.44);

        // Curved imbrication
        const thetaMid = theta + 0.14;
        const mX = cx + Math.cos(thetaMid) * (rx * 0.76);
        const mY = cy + Math.sin(thetaMid) * (ry * 0.76);

        // Outer rim T-head termination
        const thetaOut = theta + 0.22;
        const oX = cx + Math.cos(thetaOut) * rx;
        const oY = cy + Math.sin(thetaOut) * ry;

        ctx.beginPath();
        ctx.moveTo(cX1, cY1);
        ctx.lineTo(mX, mY);
        ctx.lineTo(oX, oY);
        ctx.stroke();

        // T-head crossbar element
        const tLen = 2.4;
        const perp = thetaOut + Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(oX - Math.cos(perp) * tLen, oY - Math.sin(perp) * tLen);
        ctx.lineTo(oX + Math.cos(perp) * tLen, oY + Math.sin(perp) * tLen);
        ctx.stroke();
      }

      // Outer margin contour
      ctx.strokeStyle = ramp(0.1, 0.85);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Central Tube / Collar
      ctx.lineWidth = 2.0;
      ctx.strokeStyle = ramp(0.15, 0.9);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * 0.44, ry * 0.44, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Central Area Grille / Central Cross & Pores
      const coreRx = rx * 0.38;
      const coreRy = ry * 0.38;
      ctx.fillStyle = ramp(0.8, 0.85);
      ctx.beginPath();
      ctx.ellipse(cx, cy, coreRx, coreRy, 0, 0, Math.PI * 2);
      ctx.fill();

      // Central transverse grill lines (delicate porous net)
      ctx.strokeStyle = ramp(0.2, 0.8);
      ctx.lineWidth = 0.7;
      const ribs = 12;
      for (let j = -ribs / 2; j <= ribs / 2; j++) {
        const gy = cy + (j / (ribs / 2)) * (coreRy * 0.85);
        const halfW = Math.sqrt(Math.max(0, 1 - Math.pow((gy - cy) / coreRy, 2))) * coreRx;
        ctx.beginPath();
        ctx.moveTo(cx - halfW, gy);
        ctx.lineTo(cx + halfW, gy);
        ctx.stroke();
      }
      // Central longitudinal seam
      ctx.beginPath();
      ctx.moveTo(cx, cy - coreRy * 0.9);
      ctx.lineTo(cx, cy + coreRy * 0.9);
      ctx.stroke();
    }

    // =========================================================================
    // HELPER: SINGLE COCCOLITH DISC (DRIFT / TEXTURE USE)
    // =========================================================================
    function drawSingleCoccolith(ctx, T, cx, cy, rad, rays, alpha, filled = true) {
      const rx = rad;
      const ry = rad * 0.85;

      if (filled) {
        ctx.fillStyle = ramp(0.4, alpha * 0.6);
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = ramp(0.1, alpha);
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Radial crystal lines
      for (let i = 0; i < rays; i++) {
        const a = (i / rays) * Math.PI * 2;
        const x1 = cx + Math.cos(a) * (rx * 0.4);
        const y1 = cy + Math.sin(a) * (ry * 0.4);
        const x2 = cx + Math.cos(a + 0.15) * rx;
        const y2 = cy + Math.sin(a + 0.15) * ry;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    }
  },
};

export const facts = {
  domain: 'Marine Biogeochemistry & Nanoplankton Biomineralization',
  equation: 'Ω_{calcite} = \\frac{[\\text{Ca}^{2+}][\\text{CO}_3^{2-}]}{K\'_{\\text{sp}}} \\quad;\\quad \\text{Ca}^{2+} + 2\\text{HCO}_3^- \\rightleftharpoons \\text{CaCO}_3\\downarrow + \\text{CO}_2\\uparrow + \\text{H}_2\\text{O}',
  equationNote:
    'Calcite saturation state (Ω) and calcification stoichiometry: biomineralization consumes seawater bicarbonate and calcium, precipitating calcite crystals while transiently releasing aqueous carbon dioxide.',
  facts: [
    {
      key: 'Bloom Extent',
      label: 'Oceanic Bloom Surface Area',
      value: '> 250,000 km²',
      status: 'verified',
      source: 'Holligan et al. (1993) Nature 361: 339-342',
    },
    {
      key: 'Cell Size',
      label: 'Coccosphere Diameter',
      value: '5.0 – 8.5 µm',
      status: 'verified',
      source: 'Young & Westbroek (1991) Mar. Micropaleontol. 18: 5-23',
    },
    {
      key: 'Placolith Armor',
      label: 'Coccolith Plates per Sphere',
      value: '15 – 35 plates',
      status: 'verified',
      source: 'Paasche (2001) Phycologia 40(6): 503-529',
    },
    {
      key: 'Satellite Reflectance',
      label: 'Remote Sensing Backscatter',
      value: 'b_b ~ 0.01 – 0.08 m⁻¹',
      status: 'verified',
      source: 'Balch et al. (1996) J. Geophys. Res. 101(C1): 1665-1685',
    },
  ],
  params: [
    {
      id: 'plates',
      label: 'Coccolith Plates',
      unit: 'count',
      min: 12,
      max: 34,
      default: 24,
      step: 1,
    },
    {
      id: 'spin',
      label: 'Sphere Rotation',
      unit: 'rad/s',
      min: 0.1,
      max: 1.8,
      default: 0.65,
      step: 0.05,
    },
    {
      id: 'pH',
      label: 'Ocean pH',
      unit: 'pH',
      min: 7.6,
      max: 8.3,
      default: 8.1,
      step: 0.01,
    },
  ],
};
