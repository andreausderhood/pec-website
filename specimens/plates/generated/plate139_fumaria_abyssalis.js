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
  id: 'plate139',
  roman: 'CXXXIX',
  latin: 'Fumaria abyssalis',
  common: 'Hydrothermal Black Smoker — Abyssal Mineral Chimney & Chemosynthesis',
  category: 'Marine Geophysics',
  group: 'Water & Ice',
  process: 'Waves & Flow',
  language: 'Canvas 2D · Deep-Sea Vent',
  defaultNight: true,
  paramLabel: 'Vent Temp',
  paramMin: 220,
  paramMax: 410,
  paramDefault: 365,
  description:
    'Superheated, anoxic 365 °C hydrothermal fluid erupts from polymetallic sulfide chimneys into near-freezing abyssal seawater at 2,500 m depth, precipitating metal sulfide nanocrystals and fueling dense chemosynthetic ecosystems of giant Riftia tubeworms.',
  story: {
    nature:
      'At mid-ocean ridges and back-arc basins thousands of meters beneath the photic zone, tectonic spreading fractures the oceanic crust. Cold, oxygenated seawater (2 °C) percolates kilometers into the lithosphere, is stripped of magnesium, becomes acidic, and is superheated by crustal magma chambers to over 350 °C. Leaching copper, zinc, iron, and reduced sulfur from basalt, the buoyant, buoyant fluid erupts into abyssal brine. Shock-chilling triggers instantaneous precipitation of black sulfide minerals—sphalerite, pyrrhotite, and chalcopyrite—building monolithic polymetallic spires surrounded by thriving colonies of red-plumed Riftia pachyptila tubeworms.',
    physics:
      'The eruptive jet behaves as a turbulent buoyant plume governed by the Morton–Taylor–Turner (MTT) entrainment equations. Fluid leaves the orifice at initial velocities exceeding 1–3 m/s, rapidly entraining ambient abyssal seawater with an entrainment coefficient α ≈ 0.08–0.12. As the plume expands linearly with height (b(z) = (6/5)α z), turbulent shear vortices dissipate upward momentum into a broad convective thermal plume that rises hundreds of meters to its neutral buoyancy level. Inside the chimney walls, extreme thermal gradients (350 °C down to 2 °C across 5 cm of rock) govern zoned mineral paragenesis: high-temperature chalcopyrite lines the conduit, while anhydrite and marcasite form outer porous crusts.',
    design:
      'For scientific illustration and visual design, this system provides a striking counterpoint to surface botany: an organic architecture forged in complete darkness without photosynthesis. The specimen balances the rigid, crenellated lithic geometry of sulfide columns with the soft, sinuous sway of chitinous tubeworms and the billowing, Reynolds-averaged chaos of black smoker smoke plumes. Designers can parameterize plume turbulence, thermal luminescence, and entrainment spread to depict deep-earth fluid dynamics, extreme microbial biospheres, and thermodynamic energy transfers.'
  },
  assets: [
    { id: 'fig1', label: 'Hydrothermal Chimney & Riftia Colony', cx: 305, cy: 535, r: 245 },
    { id: 'fig2', label: 'Subseafloor Hydrothermal Convection Loop', cx: 745, cy: 215, r: 100 },
    { id: 'fig3', label: 'Sulfide Wall Mineral Paragenesis', cx: 745, cy: 452, r: 85 },
    { id: 'fig4', label: 'Sulfur Chemosynthesis Energetics', cx: 745, cy: 690, r: 85 },
    { id: 'fig5', label: 'Morton–Taylor–Turner Plume Entrainment', cx: 745, cy: 905, r: 78 }
  ],
  sources:
    'Morton, Taylor & Turner (1956) Proc. R. Soc. Lond. A; Spiess et al. (1980) Science 207; Childress & Fisher (1992) Oceanogr. Mar. Biol. Annu. Rev.; German & Seyfried (2014) Treatise on Geochemistry.',

  create(seed) {
    const rng = createRng(seed || 0x139b);

    // Precompute ambient marine snow particles
    const snowCount = 140;
    const snow = new Float32Array(snowCount * 4);
    for (let i = 0; i < snowCount; i++) {
      snow[i * 4 + 0] = rng() * STAGE_W;
      snow[i * 4 + 1] = rng() * STAGE_H;
      snow[i * 4 + 2] = 0.5 + rng() * 1.8; // radius
      snow[i * 4 + 3] = 0.15 + rng() * 0.45; // fall speed
    }

    // Precompute Riftia tubeworms (tubes + branchial plumes)
    const wormCount = 28;
    const worms = [];
    for (let i = 0; i < wormCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const baseAngle = (side * (0.35 + rng() * 0.42));
      const baseDist = 110 + rng() * 95;
      const length = 75 + rng() * 65;
      const curl = (rng() - 0.5) * 0.8;
      const phase = rng() * Math.PI * 2;
      const plumeLen = 22 + rng() * 18;
      const thick = 3.2 + rng() * 2.2;
      worms.push({ side, baseAngle, baseDist, length, curl, phase, plumeLen, thick });
    }

    // Precompute chimney facade nodes for organic polygonal shading
    const chimneySpireSteps = 32;
    const spireOffsets = new Float32Array(chimneySpireSteps * 4);
    for (let i = 0; i < chimneySpireSteps; i++) {
      spireOffsets[i * 4 + 0] = (rng() - 0.5) * 16;
      spireOffsets[i * 4 + 1] = (rng() - 0.5) * 14;
      spireOffsets[i * 4 + 2] = rng() * 0.4 + 0.6; // mineral grain
      spireOffsets[i * 4 + 3] = rng(); // sulfur speckle
    }

    // Offscreen thermal refraction canvas
    let offscreen = null;
    let offCtx = null;

    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        const ventTemp = Number(params.ventTemp ?? param ?? 365);
        const plumeFlux = Number(params.buoyancy ?? 1.1);
        const wormDensity = Number(params.worms ?? 10);

        // Clear ground
        clearOrFillGround(ctx, T);

        const tempNorm = clamp((ventTemp - 220) / (410 - 220), 0, 1);
        const fluxNorm = clamp((plumeFlux - 0.3) / (2.2 - 0.3), 0.1, 2.0);
        const tSec = time * 0.001;

        // Texture-only mode: dramatic, continuous surging hydrothermal abyss
        if (textureOnly) {
          drawFullTexture(ctx, T, tSec, tempNorm, fluxNorm);
          return;
        }

        // Standard Scientific Plate Layout
        drawHeader(
          ctx,
          T,
          plate.roman,
          'HYDROTHERMAL VOLCANOLOGY · DEEP-SEA METALLOGENESIS',
          '350 °C POLYMETALLIC SULFIDE SPIRES & CHEMOSYNTHESIS'
        );

        // 1. Leader line coordinates from fig1 features to side insets
        leader(ctx, T, 305 + 40, 535 + 130, 4, 645, 215); // fig2 Convection
        leader(ctx, T, 305 + 24, 535 + 20, 4, 660, 452);  // fig3 Mineral wall
        leader(ctx, T, 305 - 130, 535 + 110, 4, 660, 690); // fig4 Chemosynthesis
        leader(ctx, T, 305 - 15, 535 - 140, 5, 667, 905); // fig5 Plume MTT

        // Render Insets
        drawFig2Convection(ctx, T, 745, 215, 100, tSec, tempNorm);
        drawFig3MineralWall(ctx, T, 745, 452, 85, tSec, tempNorm);
        drawFig4Chemosynthesis(ctx, T, 745, 690, 85, tSec);
        drawFig5PlumeModel(ctx, T, 745, 905, 78, tSec, fluxNorm);

        // Render Hero Specimen Fig 1: Sulfide Chimney, Black Smoker Plume & Riftia
        drawFig1Hero(ctx, T, 305, 535, 245, tSec, tempNorm, fluxNorm, wormDensity, worms, spireOffsets, snow);

        // Plate Footer
        drawFooter(
          ctx,
          T,
          'MORTON–TAYLOR–TURNER FLUX: b(z) = 6/5 α z · CHEMOSYNTHESIS: CO₂ + 4 H₂S + O₂ → [CH₂O] + 4 S° + 3 H₂O',
          'ALVIN & ROV JASON DIVES 1977–2024 · 21°N EAST PACIFIC RISE · 2,500 m DEPTH'
        );
      }
    };

    // -------------------------------------------------------------
    // FIGURE 1: HERO BLACK SMOKER CHIMNEY & RIFTIA ECOSYSTEM
    // -------------------------------------------------------------
    function drawFig1Hero(ctx, T, cx, cy, radius, tSec, tempNorm, fluxNorm, wormDensity, wormList, spires, marineSnow) {
      ctx.save();
      // Clip to main hero circle with a subtle soft edge
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();

      // Deep abyssal background wash
      const bgGrad = ctx.createRadialGradient(cx, cy, 30, cx, cy, radius);
      bgGrad.addColorStop(0, hexAlpha(T.cardSolid || '#090d16', 0.95));
      bgGrad.addColorStop(0.65, hexAlpha(T.card || '#06080e', 0.98));
      bgGrad.addColorStop(1, hexAlpha(T.text, 0.08));
      ctx.fillStyle = bgGrad;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

      // Deep oceanic bathymetric grid lines
      ctx.strokeStyle = hexAlpha(T.hair, 0.18);
      ctx.lineWidth = 0.5;
      for (let r = 50; r <= radius; r += 45) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - radius, cy);
      ctx.lineTo(cx + radius, cy);
      ctx.moveTo(cx, cy - radius);
      ctx.lineTo(cx, cy + radius);
      ctx.stroke();

      // Basaltic pillow lava / sulfide mound base
      const moundBaseY = cy + 130;
      drawSulfideMound(ctx, T, cx, moundBaseY, radius, spires);

      // Sulfide Chimney Spire (Black smoker chimney trunk & orifices)
      const ventX = cx - 12;
      const ventY = cy - 45;
      const ventW = 34;
      const ventH = 175;
      drawChimneyTrunk(ctx, T, ventX, ventY, ventW, ventH, spires, tempNorm);

      // Supercritical thermal refraction / glow around orifice
      const glowGrad = ctx.createRadialGradient(ventX, ventY, 4, ventX, ventY, 55 * fluxNorm);
      const glowCol = ramp(tempNorm * 0.45, 0.4);
      glowGrad.addColorStop(0, hexAlpha(SCALE[0], 0.75 * tempNorm));
      glowGrad.addColorStop(0.35, hexAlpha(glowCol, 0.35));
      glowGrad.addColorStop(1, hexAlpha(glowCol, 0.0));
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(ventX, ventY, 55 * fluxNorm, 0, Math.PI * 2);
      ctx.fill();

      // Billowing Turbulent Black Smoker Plume
      drawTurbulentPlume(ctx, T, ventX, ventY, tSec, tempNorm, fluxNorm);

      // Flanking Riftia Pachyptila Tubeworm Colony
      const activeWormCount = Math.round(clamp(wormDensity, 4, 18) * 1.5);
      drawTubeworms(ctx, T, cx, moundBaseY, activeWormCount, wormList, tSec);

      // Ambient Marine Snow & Precipitated Sulfide Snow Flakes
      drawMarineSnow(ctx, T, cx, cy, radius, marineSnow, tSec);

      // Depth contour annotations & depth scale bar inside Fig 1
      ctx.strokeStyle = hexAlpha(T.mute, 0.4);
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(cx - radius + 22, cy + radius - 30);
      ctx.lineTo(cx - radius + 70, cy + radius - 30);
      ctx.stroke();
      tag(ctx, T, '10 cm · IN SITU', cx - radius + 22, cy + radius - 36);
      tag(ctx, T, 'P: 25.3 MPa (250 atm)', cx - radius + 22, cy + radius - 16);

      ctx.restore();

      // Outer crisp scientific ring & label
      ring(ctx, T, cx, cy, radius);
      cap(
        ctx,
        T,
        '1',
        'ACTIVE HYDROTHERMAL CHIMNEY & RIFTIA COLONY (2,500 m)',
        40,
        995
      );
    }

    // Helper: Sulfide mound base
    function drawSulfideMound(ctx, T, cx, baseY, radius, spires) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - radius, baseY + 90);
      for (let x = cx - radius; x <= cx + radius; x += 18) {
        const norm = (x - cx) / radius;
        const hump = Math.cos(norm * Math.PI * 0.9) * 45;
        const noise = Math.sin(norm * 14) * 8 + Math.cos(norm * 31) * 4;
        ctx.lineTo(x, baseY + 60 - hump + noise);
      }
      ctx.lineTo(cx + radius, baseY + radius);
      ctx.lineTo(cx - radius, baseY + radius);
      ctx.closePath();

      // Gradient for basaltic mound
      const grad = ctx.createLinearGradient(cx, baseY, cx, baseY + 120);
      grad.addColorStop(0, hexAlpha(T.cardSolid || '#11151f', 0.95));
      grad.addColorStop(0.5, hexAlpha(SCALE[4], 0.75));
      grad.addColorStop(1, hexAlpha(T.text, 0.12));
      ctx.fillStyle = grad;
      ctx.fill();

      // Mound striations and copperplate fracture lines
      ctx.strokeStyle = hexAlpha(T.hair, 0.4);
      ctx.lineWidth = 0.65;
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        const startY = baseY + 20 + i * 11;
        ctx.moveTo(cx - 180 + i * 15, startY);
        for (let j = 0; j < 12; j++) {
          const px = cx - 180 + i * 15 + j * 28;
          const py = startY + Math.sin(j * 1.3 + i) * 6;
          ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    // Helper: Sculpted Sulfide Chimney Spire
    function drawChimneyTrunk(ctx, T, vx, vy, w, h, spires, tempNorm) {
      ctx.save();
      const leftEdge = [];
      const rightEdge = [];
      const steps = 24;

      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const y = vy + u * h;
        // Natural flared taper and bumpy accretions
        const taper = 1.0 + (1.0 - u) * 0.35 + Math.sin(u * Math.PI * 3.5) * 0.12;
        const bumpL = spires[(i % 32) * 4 + 0] * 0.45;
        const bumpR = spires[(i % 32) * 4 + 1] * 0.45;
        leftEdge.push({ x: vx - (w * 0.5 * taper) + bumpL, y });
        rightEdge.push({ x: vx + (w * 0.5 * taper) + bumpR, y });
      }

      ctx.beginPath();
      ctx.moveTo(leftEdge[0].x, leftEdge[0].y);
      for (let i = 1; i <= steps; i++) ctx.lineTo(leftEdge[i].x, leftEdge[i].y);
      for (let i = steps; i >= 0; i--) ctx.lineTo(rightEdge[i].x, rightEdge[i].y);
      ctx.closePath();

      // Dark polymetallic sulfide filling with warm interior glow
      const chimGrad = ctx.createLinearGradient(vx - w, vy, vx + w, vy + h);
      chimGrad.addColorStop(0, hexAlpha(SCALE[3], 0.85));
      chimGrad.addColorStop(0.3, hexAlpha(T.cardSolid || '#0e121a', 0.95));
      chimGrad.addColorStop(0.7, hexAlpha(SCALE[4], 0.9));
      chimGrad.addColorStop(1, hexAlpha(SCALE[2], 0.6));
      ctx.fillStyle = chimGrad;
      ctx.fill();

      ctx.strokeStyle = hexAlpha(T.hair, 0.7);
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Inner orifice throat (superheated vent throat)
      ctx.beginPath();
      ctx.ellipse(vx, vy, w * 0.42, 6, 0, 0, Math.PI * 2);
      ctx.fillStyle = hexAlpha(SCALE[0], 0.85 * tempNorm);
      ctx.fill();
      ctx.strokeStyle = hexAlpha(T.rim, 0.9);
      ctx.lineWidth = 1.0;
      ctx.stroke();

      // Fine mineral striations, chalcopyrite flakes, and stippling
      ctx.fillStyle = hexAlpha(SCALE[1], 0.5);
      for (let s = 4; s < steps - 2; s += 2) {
        const u = s / steps;
        const py = vy + u * h;
        const px = vx + (spires[(s % 32) * 4 + 0]);
        ctx.beginPath();
        ctx.arc(px, py, 1.2, 0, Math.PI * 2);
        ctx.fill();

        // Horizontal mineral bands
        ctx.strokeStyle = hexAlpha(T.hair, 0.35);
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(leftEdge[s].x + 3, py);
        ctx.lineTo(rightEdge[s].x - 3, py + Math.sin(s) * 2.5);
        ctx.stroke();
      }

      ctx.restore();
    }

    // Helper: Billowing turbulent black smoker plume
    function drawTurbulentPlume(ctx, T, vx, vy, tSec, tempNorm, fluxNorm) {
      ctx.save();
      const puffCount = 70;
      const baseSpeed = 1.3 * fluxNorm;

      for (let i = 0; i < puffCount; i++) {
        // Parametric particle life cycle
        const lifePhase = ((tSec * baseSpeed * 0.4 + (i / puffCount)) % 1.0);
        // Vertical climb from orifice upward
        const altitude = Math.pow(lifePhase, 0.85) * 240;
        const y = vy - altitude;

        // Plume radius broadens linearly according to Morton-Taylor-Turner entrainment
        const entrainedRadius = 5 + altitude * 0.28 * fluxNorm;

        // Swirling eddies and buoyancy meandering
        const eddyFreq = 0.045;
        const sway = Math.sin(altitude * eddyFreq + tSec * 2.2 + i * 0.6) * (altitude * 0.16)
                   + Math.cos(altitude * 0.08 - tSec * 1.5) * (altitude * 0.08);
        const x = vx + sway + (Math.sin(i * 1.7) * entrainedRadius * 0.35);

        // Core to mantle opacity and color ramp
        const coreAlpha = (1.0 - lifePhase) * 0.55;
        const particleR = 4 + lifePhase * 24 * fluxNorm;

        // Color transition: near orifice hot glowing tint, transitioning to opaque black sulfide soot
        let puffColor;
        if (lifePhase < 0.12) {
          puffColor = hexAlpha(SCALE[0], coreAlpha * tempNorm);
        } else if (lifePhase < 0.45) {
          puffColor = hexAlpha(SCALE[1], coreAlpha * 0.8);
        } else {
          puffColor = hexAlpha(SCALE[4] || T.cardSolid, coreAlpha * 0.7);
        }

        ctx.fillStyle = puffColor;
        ctx.beginPath();
        ctx.arc(x, y, particleR, 0, Math.PI * 2);
        ctx.fill();

        // Delicate smoke filament strokes
        if (i % 4 === 0) {
          ctx.strokeStyle = hexAlpha(T.hair, coreAlpha * 0.4);
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }

      // Orifice central jet core (high-velocity potential core)
      ctx.beginPath();
      ctx.moveTo(vx - 7, vy);
      ctx.quadraticCurveTo(vx - 4, vy - 25, vx - 12 * fluxNorm, vy - 55);
      ctx.lineTo(vx + 12 * fluxNorm, vy - 55);
      ctx.quadraticCurveTo(vx + 4, vy - 25, vx + 7, vy);
      ctx.closePath();
      const jetGrad = ctx.createLinearGradient(vx, vy, vx, vy - 55);
      jetGrad.addColorStop(0, hexAlpha(SCALE[0], 0.9 * tempNorm));
      jetGrad.addColorStop(0.4, hexAlpha(SCALE[1], 0.6));
      jetGrad.addColorStop(1, hexAlpha(SCALE[4], 0.1));
      ctx.fillStyle = jetGrad;
      ctx.fill();

      ctx.restore();
    }

    // Helper: Riftia pachyptila tubeworms
    function drawTubeworms(ctx, T, cx, baseY, count, wormList, tSec) {
      ctx.save();
      for (let i = 0; i < count; i++) {
        const w = wormList[i % wormList.length];
        const rootX = cx + (w.side * w.baseDist * 0.7) + Math.sin(i * 3.2) * 18;
        const rootY = baseY + 40 + Math.cos(i * 2.1) * 22;

        // Ambient deep-sea hydrothermal sway
        const swayAngle = Math.sin(tSec * 1.2 + w.phase) * 0.08 + w.curl;
        const endX = rootX + (w.side * Math.cos(swayAngle) * w.length * 0.55);
        const endY = rootY - (Math.sin(1.1 + swayAngle * 0.4) * w.length);

        const ctrlX = rootX + (w.side * 25) + Math.sin(tSec * 0.8 + i) * 6;
        const ctrlY = (rootY + endY) * 0.5 - 12;

        // White/ivory chitinous tube
        ctx.beginPath();
        ctx.moveTo(rootX, rootY);
        ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
        ctx.strokeStyle = hexAlpha(T.card || '#dedede', 0.85);
        ctx.lineWidth = w.thick;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Chitin tube segment ridges
        ctx.strokeStyle = hexAlpha(T.text, 0.4);
        ctx.lineWidth = 0.5;
        ctx.stroke();

        // Crimson branchial plume (rich in hemoglobin to bind H2S and O2)
        const plumeEndX = endX + (w.side * Math.cos(swayAngle + 0.3) * w.plumeLen);
        const plumeEndY = endY - (Math.sin(1.2) * w.plumeLen);

        ctx.beginPath();
        ctx.moveTo(endX, endY);
        ctx.quadraticCurveTo(endX + w.side * 8, endY - 8, plumeEndX, plumeEndY);
        // Hemoglobin crimson plume using palette accent
        ctx.strokeStyle = hexAlpha(SCALE[0], 0.95);
        ctx.lineWidth = w.thick * 1.35;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Delicate pinnule feathering on the branchial plume
        ctx.strokeStyle = hexAlpha(SCALE[1], 0.75);
        ctx.lineWidth = 0.7;
        for (let p = 0; p < 5; p++) {
          const pt = p / 5;
          const px = lerp(endX, plumeEndX, pt);
          const py = lerp(endY, plumeEndY, pt);
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + (w.side * 5), py - 4);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Helper: Abyssal marine snow & particulate precipitate
    function drawMarineSnow(ctx, T, cx, cy, radius, snow, tSec) {
      ctx.save();
      const snowCount = snow.length / 4;
      for (let i = 0; i < snowCount; i++) {
        let x = snow[i * 4 + 0];
        let y = (snow[i * 4 + 1] + tSec * snow[i * 4 + 3] * 35) % STAGE_H;
        const r = snow[i * 4 + 2];

        // Only draw if inside hero circle radius
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy < radius * radius - 15) {
          ctx.fillStyle = hexAlpha(T.card || '#ffffff', 0.45);
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // -------------------------------------------------------------
    // FIGURE 2: SUBSEAFLOOR SEAWATER CONVECTION LOOP
    // -------------------------------------------------------------
    function drawFig2Convection(ctx, T, cx, cy, r, tSec, tempNorm) {
      clipCircle(ctx, cx, cy, r, () => {
        // Background lithosphere crust
        const crustGrad = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
        crustGrad.addColorStop(0, hexAlpha(T.cardSolid || '#0d131f', 0.95));
        crustGrad.addColorStop(0.4, hexAlpha(SCALE[4], 0.7));
        crustGrad.addColorStop(1, hexAlpha(SCALE[0], 0.4 * tempNorm));
        ctx.fillStyle = crustGrad;
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

        // Crustal stratification lines
        ctx.strokeStyle = hexAlpha(T.hair, 0.25);
        ctx.lineWidth = 0.5;
        for (let l = -60; l <= 60; l += 25) {
          ctx.beginPath();
          ctx.moveTo(cx - r, cy + l);
          ctx.lineTo(cx + r, cy + l);
          ctx.stroke();
        }

        // Magma Chamber at the bottom
        const magmaY = cy + r - 18;
        ctx.fillStyle = hexAlpha(SCALE[0], 0.85);
        ctx.beginPath();
        ctx.arc(cx, magmaY + 25, 38, 0, Math.PI * 2);
        ctx.fill();
        tag(ctx, T, 'MAGMA ~1200°C', cx - 40, magmaY - 6);

        // Seawater Recharge (Cold downflow) - Left side
        ctx.strokeStyle = hexAlpha(SCALE[2], 0.85);
        ctx.lineWidth = 1.8;
        ctx.setLineDash([4, 3]);
        ctx.lineDashOffset = -tSec * 22;
        ctx.beginPath();
        ctx.moveTo(cx - 55, cy - r + 15);
        ctx.bezierCurveTo(cx - 55, cy - 10, cx - 45, cy + 30, cx - 15, cy + 45);
        ctx.stroke();

        // Reaction / Leaching Zone at Base
        ctx.fillStyle = hexAlpha(SCALE[1], 0.6);
        ctx.beginPath();
        ctx.arc(cx, cy + 45, 9, 0, Math.PI * 2);
        ctx.fill();

        // Hydrothermal Discharge (Superheated upflow) - Center Right
        ctx.strokeStyle = hexAlpha(SCALE[0], 0.9);
        ctx.setLineDash([4, 3]);
        ctx.lineDashOffset = -tSec * 35;
        ctx.beginPath();
        ctx.moveTo(cx - 10, cy + 45);
        ctx.bezierCurveTo(cx + 8, cy + 20, cx + 18, cy - 20, cx + 22, cy - r + 15);
        ctx.stroke();
        ctx.setLineDash([]); // Reset dash

        // Labels inside Fig 2
        tag(ctx, T, '2°C RECHARGE', cx - 82, cy - 35);
        tag(ctx, T, '365°C VENT', cx + 12, cy - 50);
        tag(ctx, T, 'REACTION ZONE', cx - 38, cy + 32);
      });

      ring(ctx, T, cx, cy, r);
      cap(ctx, T, '2', 'SUBSEAFLOOR CONVECTION CELL', 640, cy + r + 18);
    }

    // -------------------------------------------------------------
    // FIGURE 3: CHIMNEY WALL MINERAL PARAGENESIS GRADIENT
    // -------------------------------------------------------------
    function drawFig3MineralWall(ctx, T, cx, cy, r, tSec, tempNorm) {
      clipCircle(ctx, cx, cy, r, () => {
        // Concentric mineral zones of chimney cross-section
        // Center: Hydrothermal fluid conduit (superheated 350°C)
        // Middle inner: Chalcopyrite CuFeS2 (golden brassy)
        // Middle outer: Pyrite/Sphalerite FeS2/ZnS
        // Rim: Anhydrite CaSO4 (white/gray) in contact with 2°C sea
        const fluidR = 18;
        const chalcoR = 36;
        const pyriteR = 56;
        const anhydriteR = 76;

        // Seawater exterior
        ctx.fillStyle = hexAlpha(T.cardSolid || '#060910', 0.95);
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

        // Anhydrite outer crust
        ctx.fillStyle = hexAlpha(T.mute, 0.45);
        ctx.beginPath();
        ctx.arc(cx, cy, anhydriteR, 0, Math.PI * 2);
        ctx.fill();

        // Pyrite / Marcasite zone
        ctx.fillStyle = hexAlpha(SCALE[3], 0.85);
        ctx.beginPath();
        ctx.arc(cx, cy, pyriteR, 0, Math.PI * 2);
        ctx.fill();

        // Chalcopyrite CuFeS2 zone
        ctx.fillStyle = hexAlpha(SCALE[1], 0.9);
        ctx.beginPath();
        ctx.arc(cx, cy, chalcoR, 0, Math.PI * 2);
        ctx.fill();

        // Conduit Throat Fluid
        const flowGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, fluidR);
        flowGrad.addColorStop(0, hexAlpha(SCALE[0], 0.95 * tempNorm));
        flowGrad.addColorStop(1, hexAlpha(SCALE[1], 0.8));
        ctx.fillStyle = flowGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, fluidR, 0, Math.PI * 2);
        ctx.fill();

        // Radial mineral crystal growth needles
        ctx.strokeStyle = hexAlpha(T.hair, 0.45);
        ctx.lineWidth = 0.6;
        const needleCount = 36;
        for (let i = 0; i < needleCount; i++) {
          const ang = (i / needleCount) * Math.PI * 2;
          const cos = Math.cos(ang);
          const sin = Math.sin(ang);
          ctx.beginPath();
          ctx.moveTo(cx + cos * fluidR, cy + sin * fluidR);
          ctx.lineTo(cx + cos * anhydriteR, cy + sin * anhydriteR);
          ctx.stroke();
        }

        // Temperature annotation arrow
        ctx.strokeStyle = hexAlpha(T.rim, 0.8);
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + anhydriteR, cy);
        ctx.stroke();

        tag(ctx, T, '350°C', cx - 14, cy - 4);
        tag(ctx, T, '2°C', cx + 54, cy - 4);
        tag(ctx, T, 'CuFeS₂', cx + 18, cy + 26);
      });

      ring(ctx, T, cx, cy, r);
      cap(ctx, T, '3', 'WALL PARAGENESIS (350°C → 2°C)', 640, cy + r + 18);
    }

    // -------------------------------------------------------------
    // FIGURE 4: CHEMOSYNTHESIS BIOCHEMICAL ENERGETICS
    // -------------------------------------------------------------
    function drawFig4Chemosynthesis(ctx, T, cx, cy, r, tSec) {
      clipCircle(ctx, cx, cy, r, () => {
        // Trophosome organelle / bacteriocyte cell interior
        ctx.fillStyle = hexAlpha(T.cardSolid || '#0a0f16', 0.95);
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

        // Sulfide-oxidizing endosymbiotic bacterial cells (Candidatus Endoriftia)
        const cellCount = 12;
        for (let i = 0; i < cellCount; i++) {
          const ang = (i / cellCount) * Math.PI * 2 + tSec * 0.15;
          const dist = 28 + Math.sin(i * 2.3) * 12;
          const bx = cx + Math.cos(ang) * dist;
          const by = cy + Math.sin(ang) * dist;
          const cellR = 7 + Math.sin(i * 1.7) * 2;

          // Bacterium capsule
          ctx.fillStyle = hexAlpha(SCALE[2], 0.7);
          ctx.beginPath();
          ctx.arc(bx, by, cellR, 0, Math.PI * 2);
          ctx.fill();

          // Elemental sulfur granule S° inside bacterium
          ctx.fillStyle = hexAlpha(SCALE[1], 0.95);
          ctx.beginPath();
          ctx.arc(bx - 2, by - 1, cellR * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }

        // Substrate fluxes: H2S, O2, CO2 flowing inward
        ctx.strokeStyle = hexAlpha(SCALE[0], 0.85);
        ctx.lineWidth = 1.0;
        ctx.setLineDash([3, 2]);
        ctx.lineDashOffset = -tSec * 14;

        // Influx paths
        ctx.beginPath();
        ctx.moveTo(cx - 65, cy - 35);
        ctx.lineTo(cx - 15, cy - 8);
        ctx.moveTo(cx + 65, cy - 35);
        ctx.lineTo(cx + 15, cy - 8);
        ctx.stroke();
        ctx.setLineDash([]);

        // Central organic carbon output: [CH2O] (synthesized carbohydrate)
        ctx.fillStyle = hexAlpha(SCALE[3], 0.9);
        ctx.beginPath();
        ctx.arc(cx, cy + 18, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = hexAlpha(T.hair, 0.7);
        ctx.lineWidth = 0.8;
        ctx.stroke();

        tag(ctx, T, 'H₂S + O₂', cx - 62, cy - 42);
        tag(ctx, T, 'CO₂ IN', cx + 32, cy - 42);
        tag(ctx, T, '[CH₂O] (BIOMASS)', cx - 44, cy + 42);
      });

      ring(ctx, T, cx, cy, r);
      cap(ctx, T, '4', 'CHEMOSYNTHESIS (ZERO SUNLIGHT)', 640, cy + r + 18);
    }

    // -------------------------------------------------------------
    // FIGURE 5: MORTON–TAYLOR–TURNER PLUME PROFILE
    // -------------------------------------------------------------
    function drawFig5PlumeModel(ctx, T, cx, cy, r, tSec, fluxNorm) {
      clipCircle(ctx, cx, cy, r, () => {
        ctx.fillStyle = hexAlpha(T.cardSolid || '#090d16', 0.95);
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

        // Theoretical conical entrainment cone: b(z) = 6/5 α z
        const alpha = 0.11; // MTT entrainment coefficient
        const apexY = cy + r - 15;
        const topY = cy - r + 15;
        const totalHeight = apexY - topY;

        ctx.beginPath();
        ctx.moveTo(cx, apexY);
        const topRadius = (1.2 * alpha * totalHeight) * 2.8 * fluxNorm;
        ctx.lineTo(cx - topRadius, topY);
        ctx.lineTo(cx + topRadius, topY);
        ctx.closePath();

        const coneGrad = ctx.createLinearGradient(cx, apexY, cx, topY);
        coneGrad.addColorStop(0, hexAlpha(SCALE[0], 0.8));
        coneGrad.addColorStop(0.4, hexAlpha(SCALE[2], 0.5));
        coneGrad.addColorStop(1, hexAlpha(SCALE[4], 0.2));
        ctx.fillStyle = coneGrad;
        ctx.fill();

        ctx.strokeStyle = hexAlpha(T.hair, 0.6);
        ctx.lineWidth = 0.75;
        ctx.stroke();

        // Entrainment ambient water inflow vectors (horizontal arrows pointing inward)
        ctx.strokeStyle = hexAlpha(SCALE[2], 0.75);
        ctx.lineWidth = 0.8;
        for (let y = apexY - 15; y >= topY + 10; y -= 22) {
          const z = apexY - y;
          const plumeW = (1.2 * alpha * z) * 2.8 * fluxNorm;
          // Left arrow
          const inflowX = cx - plumeW - 14;
          ctx.beginPath();
          ctx.moveTo(inflowX, y);
          ctx.lineTo(cx - plumeW, y);
          ctx.stroke();

          // Right arrow
          const rightInflowX = cx + plumeW + 14;
          ctx.beginPath();
          ctx.moveTo(rightInflowX, y);
          ctx.lineTo(cx + plumeW, y);
          ctx.stroke();
        }

        // Centerline velocity decay curve (w(z) ∝ z^(-1/3))
        ctx.strokeStyle = hexAlpha(T.rim, 0.9);
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(cx, apexY);
        ctx.lineTo(cx, topY);
        ctx.stroke();

        tag(ctx, T, 'b(z) = 6/5 α z', cx - 35, topY - 3);
        tag(ctx, T, 'ENTRAINMENT', cx - 38, cy + 18);
        tag(ctx, T, 'α ≈ 0.11', cx - 18, apexY + 4);
      });

      ring(ctx, T, cx, cy, r);
      cap(ctx, T, '5', 'MORTON–TAYLOR–TURNER ENTRAINMENT', 640, cy + r + 18);
    }

    // -------------------------------------------------------------
    // TEXTURE-ONLY MODE: CONTINUOUS IMMERSIVE TURBULENT HYDROTHERMAL FIELD
    // -------------------------------------------------------------
    function drawFullTexture(ctx, T, tSec, tempNorm, fluxNorm) {
      const w = ctx.canvas.width;
      const h = ctx.canvas.height;

      // Deep water column gradient
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, hexAlpha(T.cardSolid || '#060a12', 1.0));
      bg.addColorStop(0.65, hexAlpha(SCALE[4], 0.85));
      bg.addColorStop(1, hexAlpha(SCALE[0], 0.3 * tempNorm));
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Multiple billowing plume streams across the seafloor
      const streams = [
        { x: w * 0.25, baseY: h * 0.95, strength: 1.1 },
        { x: w * 0.52, baseY: h * 0.92, strength: 1.4 },
        { x: w * 0.82, baseY: h * 0.96, strength: 0.9 }
      ];

      for (const s of streams) {
        for (let p = 0; p < 80; p++) {
          const phase = (tSec * 0.35 * s.strength + p / 80) % 1.0;
          const py = s.baseY - Math.pow(phase, 0.9) * h * 0.98;
          const radius = (6 + phase * 65) * fluxNorm;
          const sway = Math.sin(phase * 9 + tSec * 2.0 + s.x) * (phase * 80);
          const px = s.x + sway;

          const col = phase < 0.2 ? hexAlpha(SCALE[0], (1 - phase) * 0.6)
                    : phase < 0.5 ? hexAlpha(SCALE[1], (1 - phase) * 0.45)
                    : hexAlpha(SCALE[3], (1 - phase) * 0.35);

          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(px, py, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Seafloor lithic silhouettes
      ctx.fillStyle = hexAlpha(T.cardSolid || '#030508', 0.95);
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 30) {
        const ny = h - 65 + Math.sin(x * 0.015) * 24 + Math.cos(x * 0.04) * 12;
        ctx.lineTo(x, ny);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
    }
  }
};

export const facts = {
  domain: 'Deep-Sea Geophysics & Astrobiology',
  equation: 'b(z) = \\frac{6}{5} \\alpha z, \\quad \\mathrm{CO}_2 + 4\\mathrm{H}_2\\mathrm{S} + \\mathrm{O}_2 \\rightarrow [\\mathrm{CH}_2\\mathrm{O}] + 4\\mathrm{S}^0 + 3\\mathrm{H}_2\\mathrm{O}',
  equationNote:
    'Morton–Taylor–Turner (MTT) self-similar plume radius expansion rate and bacterial sulfide-oxidation chemosynthesis reaction yielding carbohydrate biomass in the complete absence of sunlight.',
  facts: [
    {
      key: 'ventTemp',
      label: 'Maximum Fluid Eruption Temp',
      value: '407 °C (Superheated)',
      status: 'verified',
      source: 'Koschinsky et al. (2008) Geology 36 (5), Sister Peak hydrothermal vent.'
    },
    {
      key: 'depthPressure',
      label: 'Hydrostatic Pressure',
      value: '25.3 MPa (~250 atm)',
      status: 'verified',
      source: 'Spiess et al. (1980) Science 207 (4438): Alvin dives at 21°N EPR.'
    },
    {
      key: 'endosymbiontDensity',
      label: 'Riftia Trophosome Symbiont Density',
      value: '10¹⁰ bacteria / g tissue',
      status: 'verified',
      source: 'Childress & Fisher (1992) Oceanogr. Mar. Biol. Annu. Rev. 30.'
    },
    {
      key: 'chimneyGrowthRate',
      label: 'Mineral Chimney Growth Rate',
      value: 'Up to 30 cm / day',
      status: 'verified',
      source: 'German & Seyfried (2014) Hydrothermal Processes, Treatise on Geochemistry.'
    }
  ],
  params: [
    {
      id: 'ventTemp',
      label: 'Vent Temp',
      unit: '°C',
      min: 220,
      max: 410,
      default: 365,
      step: 5
    },
    {
      id: 'buoyancy',
      label: 'Plume Flux',
      unit: 'm⁴/s³',
      min: 0.3,
      max: 2.2,
      default: 1.1,
      step: 0.1
    },
    {
      id: 'worms',
      label: 'Riftia Colony',
      unit: 'tubes',
      min: 4,
      max: 18,
      default: 10,
      step: 1
    }
  ]
};
