/**
 * Nature / Code Asset Atlas — Plate LV
 * CYMATICA CHLADNI
 * Chladni Acoustic Eigenmodes — Standing-Wave Nodal Geometry in Sand
 *
 * Ernst Chladni (1787) standing-wave acoustic eigenmodes on vibrating plates.
 * Quartz sand grains saltate away from high-acceleration antinodes and settle
 * into razor-sharp nodal curves w(x, y) = 0.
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

/* ------------------------------------------------------------------ */
/*  Bessel Function J_m(z) for Circular Membrane Modes (Fig 2)       */
/* ------------------------------------------------------------------ */
function besselJ(m, z) {
  // 16-point midpoint integration of (1/π) ∫[0..π] cos(m*t - z*sin(t)) dt
  const STEPS = 16;
  const dt = Math.PI / STEPS;
  let sum = 0;
  for (let i = 0; i < STEPS; i++) {
    const t = (i + 0.5) * dt;
    sum += Math.cos(m * t - z * Math.sin(t));
  }
  return sum / STEPS;
}

export const plate = {
  id: 'plate55',
  roman: 'LV',
  latin: 'Cymatica chladni',
  common: 'Chladni Acoustic Eigenmodes — Standing-Wave Nodal Geometry in Sand',
  category: 'Acoustics & Waves',
  group: 'Water & Ice',
  process: 'Waves & Flow',
  language: 'Canvas 2D · Eigenmodes',
  defaultNight: true,

  paramLabel: 'Harmonic Mode n',
  paramMin: 1.0,
  paramMax: 9.0,
  paramDefault: 3.0,

  description:
    'Two-dimensional acoustic standing waves on a resonant plate. Fine quartz grains bounce off vigorous antinodes to aggregate along zero-displacement nodal curves governed by Kirchhoff-Love plate theory.',

  story: {
    nature:
      'In 1787, German physicist and musician Ernst Chladni drew a violin bow across the edge of a sand-dusted brass plate, revealing intricate geometric tapestries of still sand amidst acoustic vibration. Sand grains undergo saltation—leaping ballistic flight driven by plate accelerations exceeding 1 g—and can only come to rest where surface displacement and vertical acceleration vanish entirely along nodal curves. From the resonant soundboards of violins and pianos to the vibrational modes of echolocating cetacean skulls, nature uses these harmonic eigenmodes to filter, amplify, and sculpt mechanical sound waves.',

    physics:
      'The transverse deflection w(x, y, t) of a thin elastic plate obeys the biharmonic Kirchhoff-Love wave equation D ∇⁴w + ρh (∂²w/∂t²) = 0, where D = E h³ / [12(1 - ν²)] is the flexural rigidity. Under free-boundary conditions, orthogonal degenerate mode superpositions yield Chladni\'s famous approximation w(x, y) = a cos(nπx/L) cos(mπy/L) - b cos(mπx/L) cos(nπy/L). Sand particles experience local effective potential drift down the acoustic acceleration gradient ∇|w|², spontaneously forming continuous filamentary nodal labyrinths whose modal resonance frequencies follow Chladni\'s empirical power law f ∝ (m + 2n)^p.',

    design:
      'For scientific visualization, motion graphics, and generative identity systems, Chladni eigenmodes offer an inexhaustible library of organic yet mathematically rigorous symmetries. By smoothly modulating mode numbers n and m or tilting the harmonic superposition parameter b/a, continuous labyrinthine morphing occurs without tearing. The contrast between kinetic airborne grain clouds and static razor-sharp nodal boundaries provides natural visual hierarchy, depth sorting, and acoustic tactile resonance across any palette ground.'
  },

  assets: [
    { id: 'fig1', label: 'Resonant Square Plate Sand Labyrinth', cx: 305, cy: 535, r: 245 },
    { id: 'fig2', label: 'Bessel Membrane Circular Eigenmode',   cx: 745, cy: 215, r: 100 },
    { id: 'fig3', label: '1D Standing Wave Pressure vs Velocity',cx: 745, cy: 452, r: 85 },
    { id: 'fig4', label: '3×3 Eigenmode Harmonic Atlas',         cx: 745, cy: 690, r: 85 },
    { id: 'fig5', label: 'Chladni Frequency Scaling Law Curve',   cx: 745, cy: 905, r: 78 }
  ],

  sources:
    'Chladni, E. F. F. (1787) Entdeckungen über die Theorie des Klanges · Germain, S. (1821) Recherches sur la théorie des surfaces élastiques · Rossing, T. D. (1982) Chladni\'s Law for Vibrating Plates, Am. J. Phys. 50(3)',

  create(seed) {
    const rng = createRng(seed || 551787);

    // Fig 1 sand particle pool: 1900 grains on [-1, 1] square
    const GRAIN_COUNT = 1900;
    const grains = new Float32Array(GRAIN_COUNT * 4); // x, y, vx, vy
    for (let i = 0; i < GRAIN_COUNT; i++) {
      const idx = i * 4;
      grains[idx] = (rng() * 2 - 1) * 0.94;
      grains[idx + 1] = (rng() * 2 - 1) * 0.94;
      grains[idx + 2] = (rng() - 0.5) * 0.005;
      grains[idx + 3] = (rng() - 0.5) * 0.005;
    }

    // Full-screen texture sand pool: 2400 grains on [0, STAGE_W] x [0, STAGE_H]
    const TEX_COUNT = 2400;
    const texGrains = new Float32Array(TEX_COUNT * 2);
    for (let i = 0; i < TEX_COUNT; i++) {
      texGrains[i * 2] = rng() * STAGE_W;
      texGrains[i * 2 + 1] = rng() * STAGE_H;
    }

    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        clearOrFillGround(ctx, T);

        const modeN = params.modeN ?? param ?? 3.0;
        const modeM = params.modeM ?? 7.0;
        const morph = params.morph ?? 0.55;

        // Smooth breathing modulations
        const nEff = modeN + 0.08 * Math.sin(time * 0.35);
        const mEff = modeM + 0.08 * Math.cos(time * 0.28);
        const drift = 1.0 - 0.35 * Math.sin(morph + time * 0.2);

        // Core Chladni modal function: w(x,y) and analytical gradients
        // x, y in [-1, 1]
        const evalChladni = (x, y) => {
          const px = Math.PI * x;
          const py = Math.PI * y;
          const c1 = Math.cos(nEff * px * 0.5);
          const c2 = Math.cos(mEff * py * 0.5);
          const c3 = Math.cos(mEff * px * 0.5);
          const c4 = Math.cos(nEff * py * 0.5);

          const w = c1 * c2 - drift * c3 * c4;

          // Derivatives dw/dx, dw/dy
          const s1 = -0.5 * nEff * Math.PI * Math.sin(nEff * px * 0.5);
          const s2 = -0.5 * mEff * Math.PI * Math.sin(mEff * py * 0.5);
          const s3 = -0.5 * mEff * Math.PI * Math.sin(mEff * px * 0.5);
          const s4 = -0.5 * nEff * Math.PI * Math.sin(nEff * py * 0.5);

          const dwdx = s1 * c2 - drift * s3 * c4;
          const dwdy = c1 * s2 - drift * c3 * s4;

          return { w, dwdx, dwdy };
        };

        /* ========================================================== */
        /*  TEXTURE-ONLY FULL SCREEN MODE                             */
        /* ========================================================== */
        if (textureOnly) {
          ctx.save();
          // Draw subtle underlying acoustic nodal field
          const gridStep = 18;
          const cols = Math.ceil(STAGE_W / gridStep);
          const rows = Math.ceil(STAGE_H / gridStep);

          ctx.lineWidth = 0.7;
          for (let gy = 0; gy < rows; gy++) {
            const py = (gy / rows) * 2 - 1;
            for (let gx = 0; gx < cols; gx++) {
              const px = (gx / cols) * 2 - 1;
              const { w } = evalChladni(px, py);
              const absW = Math.abs(w);
              if (absW < 0.22) {
                const alpha = (1 - absW / 0.22) * 0.35;
                ctx.fillStyle = hexAlpha(SCALE[2], alpha);
                ctx.fillRect(gx * gridStep, gy * gridStep, gridStep - 1, gridStep - 1);
              }
            }
          }

          // Advance texture sand grains
          const dt = 0.007;
          for (let i = 0; i < TEX_COUNT; i++) {
            let gx = texGrains[i * 2];
            let gy = texGrains[i * 2 + 1];

            const nx = (gx / STAGE_W) * 2 - 1;
            const ny = (gy / STAGE_H) * 2 - 1;

            const { w, dwdx, dwdy } = evalChladni(nx, ny);
            const absW = Math.abs(w);

            // Particles kick violently at antinodes, drift toward nodal zeros
            const kick = Math.min(1.2, absW * 3.5);
            const gradX = w * dwdx;
            const gradY = w * dwdy;

            gx += -gradX * dt * 450 + (Math.sin(i * 13.7 + time * 3) * kick * 2.2);
            gy += -gradY * dt * 450 + (Math.cos(i * 17.3 + time * 3) * kick * 2.2);

            // Bounds loop
            if (gx < 0) gx += STAGE_W;
            if (gx > STAGE_W) gx -= STAGE_W;
            if (gy < 0) gy += STAGE_H;
            if (gy > STAGE_H) gy -= STAGE_H;

            texGrains[i * 2] = gx;
            texGrains[i * 2 + 1] = gy;

            const speed = Math.hypot(gradX, gradY);
            const grainAlpha = absW < 0.12 ? 0.85 : 0.25;
            const grainColor = absW < 0.12 ? SCALE[1] : SCALE[3];

            ctx.fillStyle = hexAlpha(grainColor, grainAlpha);
            ctx.beginPath();
            ctx.arc(gx, gy, absW < 0.08 ? 1.4 : 0.8, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          return;
        }

        /* ========================================================== */
        /*  STANDARD PLATE PRESENTATION MODE                          */
        /* ========================================================== */
        drawHeader(
          ctx,
          T,
          'LV',
          'CYMATICA CHLADNI · ACOUSTIC EIGENMODES',
          'STANDING-WAVE NODAL GEOMETRY IN QUARTZ SAND'
        );

        /* ---------------------------------------------------------- */
        /*  FIG 1: MAIN SPECIMEN — RESONANT SQUARE CHLADNI PLATE      */
        /* ---------------------------------------------------------- */
        const f1x = 305;
        const f1y = 535;
        const f1r = 230; // half-width of plate is ~210

        ctx.save();

        // 1. Solid Resonant Plate Backing (beveled obsidian/brass plate)
        const plateW = 420;
        const plateH = 420;
        const px0 = f1x - plateW / 2;
        const py0 = f1y - plateH / 2;

        // Shadow under plate
        ctx.shadowColor = hexAlpha('#000000', 0.45);
        ctx.shadowBlur = 24;
        ctx.shadowOffsetY = 12;
        ctx.fillStyle = hexAlpha(T.cardSolid, 0.95);
        ctx.fillRect(px0, py0, plateW, plateH);
        ctx.shadowColor = 'transparent';

        // Plate surface gradient (deep metal sheen)
        const plateGrad = ctx.createLinearGradient(px0, py0, px0 + plateW, py0 + plateH);
        plateGrad.addColorStop(0, hexAlpha(SCALE[4], 0.18));
        plateGrad.addColorStop(0.5, hexAlpha(T.card, 0.65));
        plateGrad.addColorStop(1, hexAlpha(SCALE[0], 0.12));
        ctx.fillStyle = plateGrad;
        ctx.fillRect(px0, py0, plateW, plateH);

        // Plate rim border & measurement scale ticks
        ctx.strokeStyle = hexAlpha(T.rim, 0.7);
        ctx.lineWidth = 1.2;
        ctx.strokeRect(px0, py0, plateW, plateH);

        ctx.strokeStyle = hexAlpha(T.hair, 0.35);
        ctx.lineWidth = 0.6;
        ctx.strokeRect(px0 + 5, py0 + 5, plateW - 10, plateH - 10);

        // Corner mounting studs / clamps
        const studOff = 12;
        const studPts = [
          [px0 + studOff, py0 + studOff],
          [px0 + plateW - studOff, py0 + studOff],
          [px0 + studOff, py0 + plateH - studOff],
          [px0 + plateW - studOff, py0 + plateH - studOff]
        ];
        studPts.forEach(([sx, sy]) => {
          ctx.beginPath();
          ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = hexAlpha(SCALE[2], 0.85);
          ctx.fill();
          ctx.strokeStyle = hexAlpha(T.mute, 0.8);
          ctx.lineWidth = 0.8;
          ctx.stroke();
          // Center screw slot
          ctx.beginPath();
          ctx.moveTo(sx - 2.5, sy - 2.5);
          ctx.lineTo(sx + 2.5, sy + 2.5);
          ctx.stroke();
        });

        // Plate boundary tick divisions (millimeter grid)
        const ticks = 20;
        ctx.strokeStyle = hexAlpha(T.mute, 0.4);
        ctx.lineWidth = 0.5;
        for (let i = 0; i <= ticks; i++) {
          const t = i / ticks;
          const tx = px0 + 10 + t * (plateW - 20);
          const ty = py0 + 10 + t * (plateH - 20);
          // top & bottom
          ctx.beginPath();
          ctx.moveTo(tx, py0 + 1);
          ctx.lineTo(tx, py0 + (i % 5 === 0 ? 6 : 3));
          ctx.moveTo(tx, py0 + plateH - 1);
          ctx.lineTo(tx, py0 + plateH - (i % 5 === 0 ? 6 : 3));
          // left & right
          ctx.moveTo(px0 + 1, ty);
          ctx.lineTo(px0 + (i % 5 === 0 ? 6 : 3), ty);
          ctx.moveTo(px0 + plateW - 1, ty);
          ctx.lineTo(px0 + plateW - (i % 5 === 0 ? 6 : 3), ty);
          ctx.stroke();
        }

        // Center harmonic excitation indicator (clamped origin center point)
        ctx.beginPath();
        ctx.arc(f1x, f1y, 3, 0, Math.PI * 2);
        ctx.fillStyle = hexAlpha(SCALE[0], 0.9);
        ctx.fill();
        ctx.strokeStyle = hexAlpha(SCALE[1], 0.4);
        ctx.lineWidth = 0.8;
        ctx.stroke();

        // 2. Continuous Acoustic Contour Glow (subsurface interference field)
        const innerHalf = (plateW - 20) / 2;
        const resGrid = 44;
        const cellW = (innerHalf * 2) / resGrid;

        for (let gy = 0; gy < resGrid; gy++) {
          const ny = (gy / resGrid) * 2 - 1;
          const cyPos = f1y + ny * innerHalf;
          for (let gx = 0; gx < resGrid; gx++) {
            const nx = (gx / resGrid) * 2 - 1;
            const cxPos = f1x + nx * innerHalf;

            const { w } = evalChladni(nx, ny);
            const absW = Math.abs(w);

            // Antinode high amplitude glow (vibrant pulse)
            if (absW > 0.85) {
              const antinodeGlow = (absW - 0.85) / 1.15;
              ctx.fillStyle = hexAlpha(SCALE[3], antinodeGlow * 0.12);
              ctx.fillRect(cxPos - cellW * 0.5, cyPos - cellW * 0.5, cellW + 0.5, cellW + 0.5);
            }
          }
        }

        // 3. Update & Render 1,900 Sand Grains drifting into nodal lines
        const activeArea = innerHalf * 0.96;
        const dtSand = 0.0055;

        for (let i = 0; i < GRAIN_COUNT; i++) {
          const idx = i * 4;
          let nx = grains[idx];
          let ny = grains[idx + 1];

          const { w, dwdx, dwdy } = evalChladni(nx, ny);
          const absW = Math.abs(w);

          // Force toward nodal line: gradient descent on E = 0.5 * w^2
          const gradX = w * dwdx;
          const gradY = w * dwdy;

          // Acoustic liftoff agitation / saltation kick
          // When |w| > 0.08, grain is airborne and scatters
          const kickAmp = Math.min(1.0, absW * 4.2);
          const randPhaseX = Math.sin(i * 91.3 + time * 4.5);
          const randPhaseY = Math.cos(i * 53.7 + time * 4.5);

          // Velocity damping & acoustic gradient pull
          let vx = grains[idx + 2] * 0.88 - gradX * dtSand * 2.8 + randPhaseX * kickAmp * 0.0065;
          let vy = grains[idx + 3] * 0.88 - gradY * dtSand * 2.8 + randPhaseY * kickAmp * 0.0065;

          // Extra random diffusion if in deep antinode
          if (absW > 0.6) {
            vx += (Math.random() - 0.5) * 0.015;
            vy += (Math.random() - 0.5) * 0.015;
          }

          nx += vx;
          ny += vy;

          // Plate edge bounce
          if (nx < -0.95) { nx = -0.95; vx = -vx * 0.5; }
          if (nx > 0.95)  { nx = 0.95;  vx = -vx * 0.5; }
          if (ny < -0.95) { ny = -0.95; vy = -vy * 0.5; }
          if (ny > 0.95)  { ny = 0.95;  vy = -vy * 0.5; }

          grains[idx] = nx;
          grains[idx + 1] = ny;
          grains[idx + 2] = vx;
          grains[idx + 3] = vy;

          // Screen coordinates
          const sx = f1x + nx * activeArea;
          const sy = f1y + ny * activeArea;

          // Sand grain styling:
          // Near nodal lines (|w| ~ 0), grains clump tightly, high alpha, crisp golden quartz tone
          // Far from nodal lines, grains are in mid-air blur
          const isAtNode = absW < 0.12;
          const grainR = isAtNode ? 1.25 : 0.85;
          const colorKey = isAtNode ? (i % 3 === 0 ? SCALE[1] : SCALE[2]) : SCALE[0];
          const alpha = isAtNode ? 0.92 : 0.32;

          ctx.fillStyle = hexAlpha(colorKey, alpha);
          ctx.beginPath();
          ctx.arc(sx, sy, grainR, 0, Math.PI * 2);
          ctx.fill();

          // Subtle contact drop shadow on resting grains
          if (isAtNode && i % 4 === 0) {
            ctx.fillStyle = hexAlpha('#000000', 0.28);
            ctx.fillRect(sx + 0.5, sy + 0.5, 0.9, 0.9);
          }
        }

        // Overlay sharp copperplate nodal line etching on top for visual clarity
        ctx.strokeStyle = hexAlpha(SCALE[2], 0.22);
        ctx.lineWidth = 0.8;
        ctx.strokeRect(px0 + 10, py0 + 10, plateW - 20, plateH - 20);

        // Technical callout tags on Fig 1
        tag(ctx, T, 'CLITEL-RESONATOR [SQUARE]', px0 + 14, py0 + 24);
        tag(
          ctx,
          T,
          `EIGENMODE (n=${nEff.toFixed(1)}, m=${mEff.toFixed(1)})`,
          px0 + 14,
          py0 + plateH - 16
        );
        tag(
          ctx,
          T,
          `w(x,y)=0 · NODAL EQUILIBRIUM`,
          px0 + plateW - 175,
          py0 + plateH - 16
        );

        ctx.restore();

        cap(
          ctx,
          T,
          '1',
          'VIBRATING BRASS RESIDENTIAL PLATE WITH 1,900 QUARTZ GRAINS ACCUMULATING ALONG NODAL LINES',
          40,
          995
        );

        /* ---------------------------------------------------------- */
        /*  LEADER LINES CONNECTING FIG 1 TO INSET STUDIES            */
        /* ---------------------------------------------------------- */
        // Fig 2 (circular drum mode)
        leader(ctx, T, f1x + 180, f1y - 150, 4, 640, 215);
        // Fig 3 (1D standing wave profiles)
        leader(ctx, T, f1x + 210, f1y - 40, 4, 640, 452);
        // Fig 4 (3x3 harmonic atlas)
        leader(ctx, T, f1x + 210, f1y + 110, 4, 640, 690);
        // Fig 5 (Chladni frequency dispersion curve)
        leader(ctx, T, f1x + 160, f1y + 200, 4, 640, 905);

        /* ---------------------------------------------------------- */
        /*  FIG 2: CIRCULAR MEMBRANE BESSEL MODES J_m(k_mn * r)       */
        /* ---------------------------------------------------------- */
        const f2x = 745;
        const f2y = 215;
        const f2r = 100;

        clipCircle(ctx, f2x, f2y, f2r, () => {
          // Circular boundary fill
          ctx.fillStyle = hexAlpha(T.cardSolid, 0.95);
          ctx.fillRect(f2x - f2r, f2y - f2r, f2r * 2, f2r * 2);

          // Draw Bessel function nodal circles & sectors
          // Mode (m, n) = (3, 2): 3 diameters, 2 concentric nodal rings
          const mCirc = 3;
          const kRings = [0.38, 0.72]; // zeros of J_3(z) normalized to rim

          // Subsurface radial acoustic intensity
          const radSteps = 45;
          const angSteps = 60;
          for (let rIdx = 1; rIdx <= radSteps; rIdx++) {
            const radNorm = rIdx / radSteps;
            const rPx = radNorm * (f2r - 12);
            // Bessel J_m approximation
            const bVal = besselJ(mCirc, radNorm * 8.5);

            for (let aIdx = 0; aIdx < angSteps; aIdx++) {
              const th = (aIdx / angSteps) * Math.PI * 2;
              const wCirc = bVal * Math.cos(mCirc * th + time * 0.5);
              const absW = Math.abs(wCirc);

              if (absW > 0.42) {
                const alpha = (absW - 0.42) * 0.35;
                ctx.fillStyle = hexAlpha(SCALE[3], alpha);
                const x = f2x + Math.cos(th) * rPx;
                const y = f2y + Math.sin(th) * rPx;
                ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
              }
            }
          }

          // Nodal diameters (angular zeros where cos(m*θ) = 0)
          ctx.strokeStyle = hexAlpha(SCALE[1], 0.75);
          ctx.lineWidth = 1.0;
          for (let d = 0; d < mCirc; d++) {
            const ang = ((d + 0.5) * Math.PI) / mCirc;
            ctx.beginPath();
            ctx.moveTo(f2x - Math.cos(ang) * (f2r - 10), f2y - Math.sin(ang) * (f2r - 10));
            ctx.lineTo(f2x + Math.cos(ang) * (f2r - 10), f2y + Math.sin(ang) * (f2r - 10));
            ctx.stroke();
          }

          // Nodal concentric circles (radial zeros)
          ctx.strokeStyle = hexAlpha(SCALE[2], 0.85);
          ctx.lineWidth = 1.2;
          ctx.setLineDash([3, 2]);
          kRings.forEach((kr) => {
            ctx.beginPath();
            ctx.arc(f2x, f2y, kr * (f2r - 10), 0, Math.PI * 2);
            ctx.stroke();
          });
          ctx.setLineDash([]);

          // Simulated sand grains clustered at Bessel zeros
          const grainCountCirc = 320;
          for (let i = 0; i < grainCountCirc; i++) {
            // Pick either ring or radial line
            let rG, thG;
            if (i % 2 === 0) {
              const whichRing = kRings[i % kRings.length];
              rG = (whichRing + (Math.sin(i * 19.3) * 0.025)) * (f2r - 10);
              thG = (i / grainCountCirc) * Math.PI * 4;
            } else {
              const whichDiam = (i % mCirc) + 0.5;
              thG = (whichDiam * Math.PI) / mCirc + Math.sin(i * 23.1) * 0.04;
              rG = ((i % 100) / 100) * (f2r - 12);
            }
            const gx = f2x + Math.cos(thG) * rG;
            const gy = f2y + Math.sin(thG) * rG;

            ctx.fillStyle = hexAlpha(i % 3 === 0 ? SCALE[1] : SCALE[0], 0.8);
            ctx.beginPath();
            ctx.arc(gx, gy, 1.0, 0, Math.PI * 2);
            ctx.fill();
          }

          // Outer clamping ring
          ctx.strokeStyle = hexAlpha(T.rim, 0.85);
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.arc(f2x, f2y, f2r - 8, 0, Math.PI * 2);
          ctx.stroke();

          tag(ctx, T, 'BESSEL J₃(k₃,₂ r) · CIRCULAR', f2x - 72, f2y + f2r - 20);
        });
        ring(ctx, T, f2x, f2y, f2r);
        cap(ctx, T, '2', 'CIRCULAR MEMBRANE: BESSEL EIGENMODES', 640, f2y + f2r + 18);

        /* ---------------------------------------------------------- */
        /*  FIG 3: 1D STANDING WAVE VELOCITY VS PRESSURE NODES        */
        /* ---------------------------------------------------------- */
        const f3x = 745;
        const f3y = 452;
        const f3r = 85;

        clipCircle(ctx, f3x, f3y, f3r, () => {
          ctx.fillStyle = hexAlpha(T.cardSolid, 0.95);
          ctx.fillRect(f3x - f3r, f3y - f3r, f3r * 2, f3r * 2);

          const wBox = 130;
          const leftX = f3x - wBox / 2;
          const midY = f3y - 12;
          const kHarm = 4; // 4 nodes across

          // Zero centerline axis
          ctx.strokeStyle = hexAlpha(T.mute, 0.45);
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(leftX, midY);
          ctx.lineTo(leftX + wBox, midY);
          ctx.stroke();

          // Envelope curves ±A sin(kx)
          ctx.strokeStyle = hexAlpha(T.hair, 0.4);
          ctx.lineWidth = 0.7;
          ctx.setLineDash([2, 2]);
          ctx.beginPath();
          for (let x = 0; x <= wBox; x++) {
            const u = x / wBox;
            const env = Math.sin(u * Math.PI * kHarm) * 28;
            if (x === 0) ctx.moveTo(leftX + x, midY - env);
            else ctx.lineTo(leftX + x, midY - env);
          }
          ctx.stroke();
          ctx.beginPath();
          for (let x = 0; x <= wBox; x++) {
            const u = x / wBox;
            const env = Math.sin(u * Math.PI * kHarm) * 28;
            if (x === 0) ctx.moveTo(leftX + x, midY + env);
            else ctx.lineTo(leftX + x, midY + env);
          }
          ctx.stroke();
          ctx.setLineDash([]);

          // Dynamic vibrating displacement wave: y(x, t) = sin(kx) * cos(wt)
          const osc = Math.cos(time * 3.5);
          ctx.strokeStyle = hexAlpha(SCALE[1], 0.95);
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          for (let x = 0; x <= wBox; x++) {
            const u = x / wBox;
            const yDisp = Math.sin(u * Math.PI * kHarm) * 28 * osc;
            if (x === 0) ctx.moveTo(leftX + x, midY - yDisp);
            else ctx.lineTo(leftX + x, midY - yDisp);
          }
          ctx.stroke();

          // Particle velocity profile in quadrature: v(x, t) = sin(kx) * sin(wt)
          const oscV = Math.sin(time * 3.5);
          ctx.strokeStyle = hexAlpha(SCALE[3], 0.65);
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          for (let x = 0; x <= wBox; x++) {
            const u = x / wBox;
            const yVel = Math.cos(u * Math.PI * kHarm) * 20 * oscV;
            if (x === 0) ctx.moveTo(leftX + x, midY - yVel);
            else ctx.lineTo(leftX + x, midY - yVel);
          }
          ctx.stroke();

          // Kundt's tube sand heap accumulation points at displacement nodes (sin(kx) = 0)
          for (let n = 0; n <= kHarm; n++) {
            const nodeX = leftX + (n / kHarm) * wBox;

            // Sand mound icon at node
            ctx.fillStyle = hexAlpha(SCALE[2], 0.9);
            ctx.beginPath();
            ctx.moveTo(nodeX - 5, midY);
            ctx.lineTo(nodeX, midY - 6);
            ctx.lineTo(nodeX + 5, midY);
            ctx.closePath();
            ctx.fill();

            // Vertical node indicator
            ctx.strokeStyle = hexAlpha(SCALE[2], 0.4);
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(nodeX, midY - 32);
            ctx.lineTo(nodeX, midY + 32);
            ctx.stroke();
          }

          // Indicator tags
          tag(ctx, T, 'NODE: y=0 (SAND REST)', f3x - 58, f3y + 36);
          tag(ctx, T, 'ANTINODE: |a|>1g', f3x - 48, f3y + 54);
        });
        ring(ctx, T, f3x, f3y, f3r);
        cap(ctx, T, '3', '1D STANDING WAVE: PRESSURE VS DISPLACEMENT', 640, f3y + f3r + 18);

        /* ---------------------------------------------------------- */
        /*  FIG 4: 3×3 EIGENMODE ATLAS MATRIX                         */
        /* ---------------------------------------------------------- */
        const f4x = 745;
        const f4y = 690;
        const f4r = 85;

        clipCircle(ctx, f4x, f4y, f4r, () => {
          ctx.fillStyle = hexAlpha(T.cardSolid, 0.95);
          ctx.fillRect(f4x - f4r, f4y - f4r, f4r * 2, f4r * 2);

          const cellSize = 38;
          const startX = f4x - cellSize * 1.5;
          const startY = f4y - cellSize * 1.5 - 6;

          const modes = [
            [1, 2], [2, 3], [3, 3],
            [1, 4], [3, 5], [2, 6],
            [4, 4], [5, 3], [6, 4]
          ];

          modes.forEach(([an, am], idx) => {
            const col = idx % 3;
            const row = Math.floor(idx / 3);
            const cx = startX + col * cellSize + cellSize * 0.5;
            const cy = startY + row * cellSize + cellSize * 0.5;
            const halfS = cellSize * 0.44;

            // Miniature plate plate boundary
            const isActive =
              Math.abs(an - Math.round(modeN)) <= 1 && Math.abs(am - Math.round(modeM)) <= 1;

            ctx.fillStyle = isActive ? hexAlpha(SCALE[0], 0.18) : hexAlpha(T.mute, 0.08);
            ctx.fillRect(cx - halfS, cy - halfS, halfS * 2, halfS * 2);

            ctx.strokeStyle = isActive ? hexAlpha(SCALE[1], 0.9) : hexAlpha(T.hair, 0.35);
            ctx.lineWidth = isActive ? 1.0 : 0.6;
            ctx.strokeRect(cx - halfS, cy - halfS, halfS * 2, halfS * 2);

            // Nodal lines in mini plate via zero-crossing contour sample
            const miniRes = 14;
            const miniStep = (halfS * 2) / miniRes;

            ctx.fillStyle = isActive ? hexAlpha(SCALE[2], 0.95) : hexAlpha(SCALE[0], 0.65);
            for (let my = 0; my < miniRes; my++) {
              const py = (my / miniRes) * 2 - 1;
              for (let mx = 0; mx < miniRes; mx++) {
                const px = (mx / miniRes) * 2 - 1;
                const val =
                  Math.cos(an * Math.PI * px * 0.5) * Math.cos(am * Math.PI * py * 0.5) -
                  Math.cos(am * Math.PI * px * 0.5) * Math.cos(an * Math.PI * py * 0.5);
                if (Math.abs(val) < 0.28) {
                  ctx.fillRect(
                    cx - halfS + mx * miniStep,
                    cy - halfS + my * miniStep,
                    miniStep * 0.9,
                    miniStep * 0.9
                  );
                }
              }
            }

            // Mode label tag
            ctx.font = '6px "JetBrains Mono", monospace';
            ctx.fillStyle = isActive ? hexAlpha(SCALE[1], 1.0) : hexAlpha(T.mute, 0.85);
            ctx.textAlign = 'center';
            ctx.fillText(`${an},${am}`, cx, cy + halfS - 2);
          });

          tag(ctx, T, '3×3 MODAL ATLAS [m,n]', f4x - 50, f4y + f4r - 16);
        });
        ring(ctx, T, f4x, f4y, f4r);
        cap(ctx, T, '4', 'CHLADNI EIGENMODE ATLAS MATRIX (m, n)', 640, f4y + f4r + 18);

        /* ---------------------------------------------------------- */
        /*  FIG 5: CHLADNI FREQUENCY SCALING LAW f ∝ (m + 2n)^p       */
        /* ---------------------------------------------------------- */
        const f5x = 745;
        const f5y = 905;
        const f5r = 78;

        clipCircle(ctx, f5x, f5y, f5r, () => {
          ctx.fillStyle = hexAlpha(T.cardSolid, 0.95);
          ctx.fillRect(f5x - f5r, f5y - f5r, f5r * 2, f5r * 2);

          const graphL = f5x - 55;
          const graphR = f5x + 55;
          const graphB = f5y + 42;
          const graphT = f5y - 48;
          const graphW = graphR - graphL;
          const graphH = graphB - graphT;

          // Axes
          ctx.strokeStyle = hexAlpha(T.mute, 0.55);
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(graphL, graphT);
          ctx.lineTo(graphL, graphB);
          ctx.lineTo(graphR, graphB);
          ctx.stroke();

          // Axis labels
          ctx.font = '6px "JetBrains Mono", monospace';
          ctx.fillStyle = hexAlpha(T.mute, 0.8);
          ctx.textAlign = 'right';
          ctx.fillText('f (kHz)', graphL - 4, graphT + 6);
          ctx.textAlign = 'center';
          ctx.fillText('MODAL INDEX (m + 2n)', f5x, graphB + 13);

          // Theoretical Chladni law power curves for p = 1.8, 2.0, 2.2
          const pVals = [1.8, 2.0, 2.2];
          pVals.forEach((pExp, pIdx) => {
            ctx.strokeStyle =
              pExp === 2.0 ? hexAlpha(SCALE[1], 0.9) : hexAlpha(T.hair, 0.4);
            ctx.lineWidth = pExp === 2.0 ? 1.4 : 0.7;
            if (pExp !== 2.0) ctx.setLineDash([2, 2]);
            else ctx.setLineDash([]);

            ctx.beginPath();
            const steps = 40;
            for (let s = 0; s <= steps; s++) {
              const u = s / steps;
              const idxVal = 3 + u * 20; // m + 2n from 3 to 23
              // normalized freq
              const fNorm = Math.pow(idxVal / 23, pExp);
              const gx = graphL + u * graphW;
              const gy = graphB - fNorm * graphH;
              if (s === 0) ctx.moveTo(gx, gy);
              else ctx.lineTo(gx, gy);
            }
            ctx.stroke();
          });
          ctx.setLineDash([]);

          // Current active point on f(m, n)
          const activeIndex = modeM + 2 * modeN;
          const activeNormU = clamp((activeIndex - 3) / 20, 0, 1);
          const activeFreqNorm = Math.pow((activeIndex) / 23, 2.0);
          const ptX = graphL + activeNormU * graphW;
          const ptY = graphB - activeFreqNorm * graphH;

          // Projection guides
          ctx.strokeStyle = hexAlpha(SCALE[2], 0.5);
          ctx.lineWidth = 0.6;
          ctx.setLineDash([1.5, 1.5]);
          ctx.beginPath();
          ctx.moveTo(ptX, graphB);
          ctx.lineTo(ptX, ptY);
          ctx.lineTo(graphL, ptY);
          ctx.stroke();
          ctx.setLineDash([]);

          // Glowing active resonance marker
          ctx.beginPath();
          ctx.arc(ptX, ptY, 4, 0, Math.PI * 2);
          ctx.fillStyle = hexAlpha(SCALE[2], 0.95);
          ctx.fill();
          ctx.strokeStyle = hexAlpha(SCALE[0], 0.8);
          ctx.lineWidth = 1.0;
          ctx.stroke();

          // Frequency readout
          const calcFreqHz = Math.round(145 * Math.pow(activeIndex / 5, 2.0));
          tag(ctx, T, `f₀ ≈ ${calcFreqHz} Hz`, f5x - 42, f5y - 56);
        });
        ring(ctx, T, f5x, f5y, f5r);
        cap(ctx, T, '5', "CHLADNI'S LAW: f ∝ (m + 2n)^p SCALING", 640, f5y + f5r + 18);

        /* ---------------------------------------------------------- */
        /*  FOOTER                                                    */
        /* ---------------------------------------------------------- */
        drawFooter(
          ctx,
          T,
          'D ∇⁴w + ρh (∂²w/∂t²) = 0 · f ∝ (m + 2n)^p · BALANCED FREE PLATE NODES',
          'PLATE LV · ACOUSTICS ATLAS · ROSSING (1982) & GERMAIN (1821)'
        );
      }
    };
  }
};

export const facts = {
  domain: 'Acoustics & Elastodynamics',
  equation: 'w(x, y) = a \\cos\\left(\\frac{n \\pi x}{L}\\right) \\cos\\left(\\frac{m \\pi y}{L}\\right) - b \\cos\\left(\\frac{m \\pi x}{L}\\right) \\cos\\left(\\frac{n \\pi y}{L}\\right) = 0',
  equationNote:
    'Free-boundary biharmonic plate eigenmodes solved via Ritz superposition; sand grains undergo ballistic saltation from high-acceleration antinodes into motionless zero-displacement nodal curves.',
  facts: [
    {
      key: 'Discovery',
      label: 'Acoustic Geometry',
      value: 'Ernst Chladni (1787)',
      status: 'verified',
      source: 'Chladni, E. F. F. (1787) Entdeckungen über die Theorie des Klanges'
    },
    {
      key: 'Biharmonic Eq.',
      label: 'Plate Rigidity',
      value: 'Sophie Germain (1811)',
      status: 'verified',
      source: 'Germain, S. (1821) Recherches sur la théorie des surfaces élastiques'
    },
    {
      key: "Chladni's Law",
      label: 'Frequency Scaling',
      value: 'f ∝ (m + 2n)^p, p ≈ 2.0',
      status: 'verified',
      source: "Rossing, T. D. (1982) Chladni's Law for Vibrating Plates, Am. J. Phys."
    },
    {
      key: 'Saltation Criterion',
      label: 'Grain Liftoff Threshold',
      value: 'a_peak > 1.0 g (9.81 m/s²)',
      status: 'verified',
      source: 'Faraday, M. (1831) On a Peculiar Class of Acoustical Figures, Phil. Trans.'
    }
  ],
  params: [
    {
      id: 'modeN',
      label: 'Harmonic Mode n',
      unit: 'mode',
      min: 1.0,
      max: 9.0,
      default: 3.0,
      step: 0.1
    },
    {
      id: 'modeM',
      label: 'Harmonic Mode m',
      unit: 'mode',
      min: 2.0,
      max: 11.0,
      default: 7.0,
      step: 0.1
    },
    {
      id: 'morph',
      label: 'Harmonic Drift',
      unit: 'rad',
      min: 0.0,
      max: 1.5,
      default: 0.55,
      step: 0.01
    }
  ]
};
