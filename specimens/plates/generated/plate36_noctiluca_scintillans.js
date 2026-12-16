/**
 * Nature / Code Asset Atlas — Plate XXXVI
 * Noctiluca scintillans (Sea Sparkle — Shear-Triggered Bioluminescent Dinoflagellate Flash)
 *
 * Mechanosensitive bioluminescence: fluid shear stress triggers proton influx
 * into acidic scintillon organelles, activating dinoflagellate luciferase
 * at pH ~6.3 to oxidise dinoflagellate luciferin, releasing 470 nm photon cascades.
 */

import {
  STAGE_W, STAGE_H, SCALE, SCALE_RGB, clearOrFillGround, ramp, hexAlpha,
  lerp, clamp, smooth01, createRng, put, cap, tag, drawHeader, drawFooter,
  leader, ring, clipCircle, drawStageIndicator
} from '../../plate-kit.js';

export const plate = {
  id: 'plate36',
  roman: 'XXXVI',
  latin: 'Noctiluca scintillans',
  common: 'Sea Sparkle — Shear-Triggered Bioluminescent Dinoflagellate Flash',
  category: 'Marine',
  group: 'Water & Ice',
  process: 'Waves & Flow',
  language: 'Canvas 2D · Bioluminescence',
  defaultNight: true,
  paramLabel: 'Shear Stress (Pa)',
  paramMin: 0.2,
  paramMax: 2.2,
  paramDefault: 1.1,
  description:
    'Marine dinoflagellates emit sharp 470 nm cyan-blue light bursts when fluid shear stress exceeds a critical threshold, triggering proton influx into scintillon organelles and igniting ocean swells with cold living fire.',
  story: {
    nature:
      'Noctiluca scintillans is a large (200–1200 µm) heterotrophic dinoflagellate that populates coastal waters worldwide. When calm summer waters give way to crashing breakers, boat wakes, or predatory copepods, mechanical shear along the cell membrane triggers instantaneous millisecond flashes. Tens of thousands of drifting cells synchronize not through collective chemical signaling, but through the shared hydrodynamic topology of the wave crests, turning breaking surf into bioluminescent ribbons.',
    physics:
      'Mechanical deformation of the outer vacuolar membrane opens stretch-sensitive ion channels, generating an action potential that sweeps inward across the cell. This electrical impulse depolarizes acidic vacuoles called scintillons (pH ~5.7 to 6.3), causing voltage-gated proton channels (Hv1) to flood the interior. At neutral cytoplasmic pH (~8.0), luciferase is inactive; acidification removes luciferin-binding protein inhibition, permitting luciferase to catalyze the oxidative decarboxylation of dinoflagellate luciferin into oxyluciferin, releasing a quantum of 470 nm blue-green light.',
    design:
      'For parametric design and algorithmic motion, Noctiluca provides the quintessential threshold-activated particle field. The system pairs continuous fluid dynamics (Stokes drift, turbulent eddies, Airy wave dispersion) with stiff nonlinear firing kinetics (quiescent until local shear tau exceeds tau_c, followed by a steep exponential flash and refractory replenishment). Graphic compositions can harness this duality to turn invisible fluid velocities into luminous kinetic contours.'
  },
  assets: [
    { id: 'fig1', label: 'Hydrodynamic Shear Field & Flash Cascades', cx: 305, cy: 535, r: 245 },
    { id: 'fig2', label: 'Noctiluca Cell & Scintillon Micro-Anatomy', cx: 745, cy: 215, r: 100 },
    { id: 'fig3', label: 'Emission Spectrum & Ocean Transparency', cx: 745, cy: 452, r: 85 },
    { id: 'fig4', label: 'Shear Stress Threshold vs Trigger Spike', cx: 745, cy: 690, r: 85 },
    { id: 'fig5', label: 'Luciferin-Luciferase pH Flash Kinetics', cx: 745, cy: 905, r: 78 }
  ],
  sources:
    'Eckert (1965) Science 147; Latz et al. (1994) J. Exp. Biol. 195; Fogel & Hastings (1972) PNAS 69; Rohr et al. (1997) Deep Sea Res. I 44.',

  create(seed) {
    const rng = createRng(seed || 0x36470);

    // Pre-generate field particles for Fig 1 (and textureOnly mode)
    const N_CELLS = 520;
    const cells = [];
    for (let i = 0; i < N_CELLS; i++) {
      cells.push({
        x: rng() * STAGE_W,
        y: rng() * STAGE_H,
        baseR: 1.6 + rng() * 2.2,
        phase: rng() * Math.PI * 2,
        driftSpeed: 0.4 + rng() * 0.8,
        driftAngle: (rng() - 0.5) * 0.4,
        flashTimer: 0,
        flashIntensity: 0,
        scintillons: Math.floor(4 + rng() * 6),
        seedVal: rng()
      });
    }

    // Precompute wave harmonic phases
    const waveHarmonics = [
      { kx: 0.012, ky: 0.003, omega: 1.25, amp: 28 },
      { kx: 0.024, ky: -0.006, omega: 1.95, amp: 14 },
      { kx: 0.008, ky: 0.014, omega: 0.75, amp: 35 },
      { kx: 0.038, ky: 0.012, omega: 2.60, amp: 7 }
    ];

    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        const shearMul = params.shear ?? (param ?? 1.1);
        const decayMs = params.decayMs ?? 110;
        const cellDensity = params.density ?? 1.0;
        const decaySec = Math.max(0.04, decayMs / 1000);

        clearOrFillGround(ctx, T);

        // Hydrodynamic velocity & shear model at (x, y, t)
        function getFlow(x, y, t) {
          let u = 24.0 * Math.cos(0.005 * y + 0.3 * t);
          let v = 6.0 * Math.sin(0.006 * x - 0.4 * t);
          let shear = 0;

          for (let i = 0; i < waveHarmonics.length; i++) {
            const h = waveHarmonics[i];
            const arg = h.kx * x + h.ky * y - h.omega * t;
            const cosArg = Math.cos(arg);
            const sinArg = Math.sin(arg);
            u += -h.amp * h.ky * sinArg;
            v += h.amp * h.kx * sinArg;
            // Shear component ~ magnitude of spatial gradients
            shear += Math.abs(h.amp * (h.kx * h.kx + h.ky * h.ky) * cosArg * 140);
          }

          // Add a sweeping shear front (breaking crest)
          const crestArg = (x * 0.7 + y * 0.4) * 0.008 - t * 0.9;
          const crest = Math.exp(-Math.pow(Math.sin(crestArg), 2) * 22);
          shear += crest * 1.8 * shearMul;

          return { u, v, shear };
        }

        // =====================================================================
        // TEXTURE ONLY MODE: full-bleed living ocean swell of flashes
        // =====================================================================
        if (textureOnly) {
          ctx.save();
          // Deep water gradient fill
          const grad = ctx.createLinearGradient(0, 0, STAGE_W, STAGE_H);
          grad.addColorStop(0, hexAlpha(T.ground || '#02050b', 0.98));
          grad.addColorStop(0.5, ramp(0.05, 0.4));
          grad.addColorStop(1, hexAlpha(T.cardSolid || '#040b17', 0.98));
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, STAGE_W, STAGE_H);

          // Flow streamline ribbons
          const ribbons = 28;
          ctx.lineWidth = 1.0;
          for (let r = 0; r < ribbons; r++) {
            const y0 = (STAGE_H / ribbons) * (r + 0.5);
            ctx.beginPath();
            let started = false;
            for (let x = 0; x <= STAGE_W; x += 18) {
              const flow = getFlow(x, y0, time);
              const y = y0 + Math.sin(x * 0.01 + time * 1.2 + r) * 12 + flow.v * 1.8;
              if (!started) { ctx.moveTo(x, y); started = true; }
              else ctx.lineTo(x, y);
            }
            const ribAlpha = 0.08 + 0.06 * Math.sin(time + r);
            ctx.strokeStyle = ramp(0.2, ribAlpha);
            ctx.stroke();
          }

          // Render glowing cells across entire canvas
          const activeCount = Math.floor(cells.length * Math.min(1.0, cellDensity));
          for (let i = 0; i < activeCount; i++) {
            const c = cells[i];
            const px = (c.x + Math.sin(time * 0.4 + c.phase) * 40) % STAGE_W;
            const py = (c.y + Math.cos(time * 0.35 + c.phase) * 35) % STAGE_H;
            const flow = getFlow(px, py, time);

            // Flash excitation logic
            const tau = flow.shear;
            const tauCrit = 0.45;
            const isExcited = tau > tauCrit;
            const lum = isExcited
              ? Math.min(1.0, (tau - tauCrit) * 1.4 + 0.2)
              : Math.max(0.02, Math.exp(-((time * 3 + c.seedVal * 10) % 3.0) / (decaySec * 4)));

            // Outer bioluminescent halo
            if (lum > 0.15) {
              const haloR = c.baseR * (4 + lum * 9);
              const haloGrad = ctx.createRadialGradient(px, py, 0, px, py, haloR);
              haloGrad.addColorStop(0, ramp(0.65, lum * 0.85));
              haloGrad.addColorStop(0.4, ramp(0.5, lum * 0.35));
              haloGrad.addColorStop(1, ramp(0.3, 0));
              ctx.fillStyle = haloGrad;
              ctx.beginPath();
              ctx.arc(px, py, haloR, 0, Math.PI * 2);
              ctx.fill();
            }

            // Cell body
            ctx.beginPath();
            ctx.arc(px, py, c.baseR * (1 + lum * 0.4), 0, Math.PI * 2);
            ctx.fillStyle = ramp(lerp(0.3, 0.9, lum), 0.35 + lum * 0.65);
            ctx.fill();
          }

          ctx.restore();
          return;
        }

        // =====================================================================
        // PLATE HEADER & METADATA
        // =====================================================================
        drawHeader(ctx, T, plate.roman, 'NOCTILUCA SCINTILLANS · BIOLUMINESCENT FLASH');

        // =====================================================================
        // FIGURE 1: HERO SPECIMEN — Hydrodynamic Wave Field & Flash Cascades
        // =====================================================================
        const heroCx = 305;
        const heroCy = 535;
        const heroR = 230;

        ctx.save();
        clipCircle(ctx, heroCx, heroCy, heroR, () => {
          // Backdrop water gradient
          const bgGrad = ctx.createRadialGradient(heroCx, heroCy, 10, heroCx, heroCy, heroR);
          bgGrad.addColorStop(0, hexAlpha(T.ground || '#020610', 0.98));
          bgGrad.addColorStop(0.7, ramp(0.05, 0.55));
          bgGrad.addColorStop(1, hexAlpha(T.cardSolid || '#030a16', 0.98));
          ctx.fillStyle = bgGrad;
          ctx.fillRect(heroCx - heroR, heroCy - heroR, heroR * 2, heroR * 2);

          // Hydrodynamic shear contours / crest waves
          const waveCount = 9;
          for (let w = 0; w < waveCount; w++) {
            const phaseW = (w / waveCount) * Math.PI * 2 + time * 0.7;
            const crestY = heroCy + Math.sin(phaseW) * (heroR * 0.75);
            ctx.beginPath();
            for (let x = heroCx - heroR; x <= heroCx + heroR; x += 8) {
              const dx = x - heroCx;
              const localShear = getFlow(x, crestY, time).shear;
              const y = crestY + Math.sin(dx * 0.02 + time * 1.5 + w) * 16
                              + Math.cos(dx * 0.045 - time) * 6;
              if (x === heroCx - heroR) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            const shearAmp = Math.sin(phaseW * 2 + time);
            ctx.strokeStyle = ramp(0.25, 0.12 + Math.max(0, shearAmp) * 0.18);
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }

          // Flow velocity vectors (subtle arrows)
          const gridStep = 38;
          ctx.strokeStyle = ramp(0.15, 0.22);
          ctx.lineWidth = 0.8;
          for (let gx = heroCx - heroR + 25; gx < heroCx + heroR; gx += gridStep) {
            for (let gy = heroCy - heroR + 25; gy < heroCy + heroR; gy += gridStep) {
              const d2 = Math.hypot(gx - heroCx, gy - heroCy);
              if (d2 < heroR - 20) {
                const fl = getFlow(gx, gy, time);
                const len = clamp(Math.hypot(fl.u, fl.v) * 0.25, 4, 16);
                const ang = Math.atan2(fl.v, fl.u);
                ctx.beginPath();
                ctx.moveTo(gx, gy);
                ctx.lineTo(gx + Math.cos(ang) * len, gy + Math.sin(ang) * len);
                ctx.stroke();
              }
            }
          }

          // Microscopic Noctiluca cell population
          const activeHeroCells = Math.floor(cells.length * 0.65 * Math.min(1.5, cellDensity));
          for (let i = 0; i < activeHeroCells; i++) {
            const c = cells[i];
            // Map cell coordinates around hero center
            const ang = c.phase + time * 0.08 * c.driftSpeed;
            const dist = (c.seedVal * 0.88) * heroR;
            const cx = heroCx + Math.cos(ang) * dist + Math.sin(time * 0.6 + c.phase) * 12;
            const cy = heroCy + Math.sin(ang) * dist + Math.cos(time * 0.5 + c.phase) * 12;

            if (Math.hypot(cx - heroCx, cy - heroCy) > heroR - 8) continue;

            const fl = getFlow(cx, cy, time);
            const shear = fl.shear * shearMul;
            const threshold = 0.42;
            const trigger = shear > threshold;

            // Flash intensity calculation (rising instantaneous spike, decay governed by decaySec)
            let lum = 0;
            if (trigger) {
              lum = clamp((shear - threshold) * 1.5, 0.3, 1.0);
            } else {
              // Idle natural twinkling / remnant afterglow
              const tw = Math.sin(time * 2.5 + c.seedVal * 20);
              lum = tw > 0.92 ? (tw - 0.92) * 4.0 * Math.exp(-0.8 / decaySec) : 0.04;
            }

            // Scintillon multi-point micro-bursts inside cell
            if (lum > 0.25) {
              const glowR = c.baseR * (3.5 + lum * 7);
              const gGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowR);
              gGrad.addColorStop(0, ramp(0.7, lum * 0.9));
              gGrad.addColorStop(0.35, ramp(0.5, lum * 0.45));
              gGrad.addColorStop(1, ramp(0.2, 0));
              ctx.fillStyle = gGrad;
              ctx.beginPath();
              ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
              ctx.fill();
            }

            // Cell membrane and central nucleus dot
            ctx.beginPath();
            ctx.arc(cx, cy, c.baseR, 0, Math.PI * 2);
            ctx.fillStyle = ramp(lerp(0.2, 0.9, lum), 0.4 + lum * 0.6);
            ctx.fill();
            ctx.strokeStyle = ramp(lerp(0.35, 1.0, lum), 0.7);
            ctx.lineWidth = 0.6;
            ctx.stroke();

            // Internal scintillons (individual organelle dots)
            if (c.baseR > 2.5) {
              for (let s = 0; s < 3; s++) {
                const sa = s * 2.1 + c.phase;
                const sr = c.baseR * 0.5;
                const sx = cx + Math.cos(sa) * sr;
                const sy = cy + Math.sin(sa) * sr;
                ctx.beginPath();
                ctx.arc(sx, sy, 0.7, 0, Math.PI * 2);
                ctx.fillStyle = ramp(0.85, 0.6 + lum * 0.4);
                ctx.fill();
              }
            }
          }

          // Hydrodynamic wave crest annotations (shear threshold isolines)
          ctx.strokeStyle = hexAlpha(T.hair || '#48c0d8', 0.28);
          ctx.lineWidth = 0.8;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(heroCx, heroCy, heroR * 0.68, -0.4, 1.8);
          ctx.stroke();
          ctx.setLineDash([]);

          // In-graphic technical label
          tag(ctx, T, 'τ > τ_c WAVE FRONT', heroCx - heroR + 24, heroCy - heroR + 36);
          put(ctx, T, 'λ = 470 nm COLD EMISSION', heroCx - heroR + 24, heroCy - heroR + 52);
        });
        ring(ctx, T, heroCx, heroCy, heroR);
        ctx.restore();

        cap(ctx, T, '1', 'SHEAR-INDUCED COLD BIOLUMINESCENT FLASH CASCADE', 40, 995);

        // Leader line callouts to right-hand analytical panels
        leader(ctx, T, heroCx + 160, heroCy - 130, 8, 745 - 100, 215); // to Fig 2
        leader(ctx, T, heroCx + 210, heroCy - 40, 8, 745 - 85, 452);   // to Fig 3
        leader(ctx, T, heroCx + 205, heroCy + 60, 8, 745 - 85, 690);   // to Fig 4
        leader(ctx, T, heroCx + 155, heroCy + 145, 8, 745 - 78, 905);  // to Fig 5

        // =====================================================================
        // FIGURE 2: CELL ANATOMY — Single Noctiluca Dinoflagellate (500 µm)
        // =====================================================================
        const f2cx = 745;
        const f2cy = 215;
        const f2r = 100;

        clipCircle(ctx, f2cx, f2cy, f2r, () => {
          // Dark background
          ctx.fillStyle = hexAlpha(T.cardSolid || '#030812', 0.95);
          ctx.fillRect(f2cx - f2r, f2cy - f2r, f2r * 2, f2r * 2);

          // Balloon-like sub-spherical cell body with deep ventral groove
          const cellR = 58;
          ctx.save();
          ctx.translate(f2cx, f2cy - 4);

          // Radial membrane fill
          const cellGrad = ctx.createRadialGradient(-10, -10, 5, 0, 0, cellR);
          cellGrad.addColorStop(0, ramp(0.15, 0.45));
          cellGrad.addColorStop(0.7, ramp(0.35, 0.3));
          cellGrad.addColorStop(1, ramp(0.65, 0.75));

          ctx.beginPath();
          // Kidney/balloon contour with sulcus indentation
          for (let th = 0; th <= Math.PI * 2; th += 0.05) {
            let r = cellR * (1 + 0.08 * Math.cos(th) - 0.12 * Math.sin(th * 2));
            if (th > 1.2 && th < 2.0) {
              // Ventral groove indentation
              r -= 14 * Math.sin((th - 1.2) / 0.8 * Math.PI);
            }
            const px = Math.cos(th) * r;
            const py = Math.sin(th) * r;
            if (th === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fillStyle = cellGrad;
          ctx.fill();
          ctx.strokeStyle = ramp(0.55, 0.85);
          ctx.lineWidth = 1.4;
          ctx.stroke();

          // Central Nucleus
          ctx.beginPath();
          ctx.arc(-4, -6, 12, 0, Math.PI * 2);
          ctx.fillStyle = ramp(0.2, 0.75);
          ctx.fill();
          ctx.strokeStyle = ramp(0.45, 0.9);
          ctx.lineWidth = 1.0;
          ctx.stroke();
          // Chromatin granules inside nucleus
          for (let g = 0; g < 6; g++) {
            const ga = g * 1.05;
            ctx.beginPath();
            ctx.arc(-4 + Math.cos(ga) * 5, -6 + Math.sin(ga) * 5, 1.2, 0, Math.PI * 2);
            ctx.fillStyle = ramp(0.8, 0.8);
            ctx.fill();
          }

          // Cytoplasmic strands radiating from central mass to peripheral membrane
          ctx.lineWidth = 0.9;
          const strandCount = 14;
          for (let s = 0; s < strandCount; s++) {
            const sang = (s / strandCount) * Math.PI * 2;
            const outR = cellR * (0.82 + 0.06 * Math.sin(s * 3));
            ctx.beginPath();
            ctx.moveTo(-4, -6);
            const cx1 = Math.cos(sang + 0.2) * (outR * 0.45);
            const cy1 = Math.sin(sang + 0.2) * (outR * 0.45);
            const ex = Math.cos(sang) * outR;
            const ey = Math.sin(sang) * outR;
            ctx.quadraticCurveTo(cx1, cy1, ex, ey);
            ctx.strokeStyle = ramp(0.3, 0.45);
            ctx.stroke();

            // Scintillon organelles clustered along cytoplasmic strands
            for (let sc = 1; sc <= 3; sc++) {
              const st = sc / 4.0;
              const sx = lerp(-4, ex, st) + Math.sin(time * 3 + s + sc) * 1.5;
              const sy = lerp(-6, ey, st) + Math.cos(time * 3 + s + sc) * 1.5;
              const scFlash = Math.sin(time * 4 + s * 1.3 + sc) > 0.3;
              ctx.beginPath();
              ctx.arc(sx, sy, scFlash ? 2.2 : 1.2, 0, Math.PI * 2);
              ctx.fillStyle = scFlash ? ramp(0.85, 0.95) : ramp(0.45, 0.6);
              ctx.fill();
            }
          }

          // Mobile striated flagellum / feeder tentacle protruding from groove
          ctx.beginPath();
          ctx.moveTo(12, 38);
          const tWiggle1 = Math.sin(time * 2.2) * 14;
          const tWiggle2 = Math.cos(time * 1.8) * 20;
          ctx.bezierCurveTo(24 + tWiggle1, 55, 10 + tWiggle2, 75, 26 + tWiggle1 * 1.5, 92);
          ctx.strokeStyle = ramp(0.65, 0.85);
          ctx.lineWidth = 2.4;
          ctx.stroke();

          // Transverse striations across tentacle
          ctx.strokeStyle = ramp(0.2, 0.6);
          ctx.lineWidth = 1.0;
          for (let tStep = 0.2; tStep < 0.95; tStep += 0.12) {
            const tx = 12 * (1 - tStep) + (26 + tWiggle1 * 1.5) * tStep;
            const ty = 38 + tStep * 54;
            ctx.beginPath();
            ctx.moveTo(tx - 3, ty);
            ctx.lineTo(tx + 3, ty);
            ctx.stroke();
          }

          ctx.restore();

          // Anatomical annotations
          put(ctx, T, 'Ø ~ 500 µm', f2cx - f2r + 12, f2cy - f2r + 20);
          put(ctx, T, '10⁴ SCINTILLONS / CELL', f2cx - f2r + 12, f2cy + f2r - 14);
        });
        ring(ctx, T, f2cx, f2cy, f2r);
        cap(ctx, T, '2', 'NOCTILUCA ANATOMY · SCINTILLONS', 640, f2cy + f2r + 18);

        // =====================================================================
        // FIGURE 3: SPECTRAL CURVE — 470 nm Emission vs Seawater Window
        // =====================================================================
        const f3cx = 745;
        const f3cy = 452;
        const f3r = 85;

        clipCircle(ctx, f3cx, f3cy, f3r, () => {
          ctx.fillStyle = hexAlpha(T.cardSolid || '#030812', 0.95);
          ctx.fillRect(f3cx - f3r, f3cy - f3r, f3r * 2, f3r * 2);

          // Coordinate grid
          const plotX0 = f3cx - 62;
          const plotX1 = f3cx + 62;
          const plotY0 = f3cy + 48;
          const plotY1 = f3cy - 48;

          ctx.strokeStyle = hexAlpha(T.hair || '#48c0d8', 0.18);
          ctx.lineWidth = 0.6;
          for (let g = 0; g <= 4; g++) {
            const gy = plotY0 - (g / 4) * (plotY0 - plotY1);
            ctx.beginPath();
            ctx.moveTo(plotX0, gy);
            ctx.lineTo(plotX1, gy);
            ctx.stroke();
          }

          // Seawater attenuation window (curve: high transmittance at 450-480 nm)
          ctx.beginPath();
          ctx.strokeStyle = ramp(0.15, 0.45);
          ctx.lineWidth = 1.2;
          ctx.setLineDash([3, 3]);
          for (let px = plotX0; px <= plotX1; px += 2) {
            const lambda = lerp(400, 650, (px - plotX0) / (plotX1 - plotX0));
            // Water transmittance peak around 475 nm
            const trans = Math.exp(-Math.pow((lambda - 475) / 60, 2)) * 0.75;
            const py = plotY0 - trans * (plotY0 - plotY1);
            if (px === plotX0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
          ctx.setLineDash([]);

          // Bioluminescent emission spectral curve (narrow Gaussian peak at 470 nm, FWHM ~50 nm)
          const peakLambda = 470;
          const fwhm = 48;
          const sigma = fwhm / 2.355;

          ctx.beginPath();
          ctx.moveTo(plotX0, plotY0);
          for (let px = plotX0; px <= plotX1; px += 2) {
            const lambda = lerp(400, 650, (px - plotX0) / (plotX1 - plotX0));
            const intensity = Math.exp(-Math.pow((lambda - peakLambda) / sigma, 2) * 0.5);
            const py = plotY0 - intensity * (plotY0 - plotY1) * 0.92;
            ctx.lineTo(px, py);
          }
          ctx.lineTo(plotX1, plotY0);
          ctx.closePath();

          // Gradient fill beneath emission peak
          const specGrad = ctx.createLinearGradient(0, plotY1, 0, plotY0);
          specGrad.addColorStop(0, ramp(0.65, 0.7));
          specGrad.addColorStop(0.6, ramp(0.45, 0.3));
          specGrad.addColorStop(1, ramp(0.2, 0.05));
          ctx.fillStyle = specGrad;
          ctx.fill();

          ctx.strokeStyle = ramp(0.7, 0.95);
          ctx.lineWidth = 1.6;
          ctx.stroke();

          // Vertical indicator marker at 470 nm
          const peakX = plotX0 + ((peakLambda - 400) / (650 - 400)) * (plotX1 - plotX0);
          ctx.strokeStyle = ramp(0.9, 0.85);
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(peakX, plotY0);
          ctx.lineTo(peakX, plotY1 + 6);
          ctx.stroke();

          // Spectral labels
          put(ctx, T, 'λ_max = 470 nm', peakX - 34, plotY1 + 14);
          put(ctx, T, '400 nm', plotX0 - 4, plotY0 + 13);
          put(ctx, T, '650 nm', plotX1 - 32, plotY0 + 13);
          put(ctx, T, 'OCEAN WINDOW MATCH', f3cx - 55, f3cy - f3r + 18);
        });
        ring(ctx, T, f3cx, f3cy, f3r);
        cap(ctx, T, '3', 'EMISSION SPECTRUM · 470 nm', 640, f3cy + f3r + 18);

        // =====================================================================
        // FIGURE 4: SHEAR STRESS THRESHOLD & ACTION POTENTIAL SPIKE
        // =====================================================================
        const f4cx = 745;
        const f4cy = 690;
        const f4r = 85;

        clipCircle(ctx, f4cx, f4cy, f4r, () => {
          ctx.fillStyle = hexAlpha(T.cardSolid || '#030812', 0.95);
          ctx.fillRect(f4cx - f4r, f4cy - f4r, f4r * 2, f4r * 2);

          const plotX0 = f4cx - 62;
          const plotX1 = f4cx + 62;
          const plotY0 = f4cy + 48;
          const plotY1 = f4cy - 48;

          // Shear threshold line tau_c ≈ 0.05 Pa
          const tauCY = plotY0 - (0.35) * (plotY0 - plotY1);
          ctx.strokeStyle = hexAlpha(T.hair || '#48c0d8', 0.3);
          ctx.lineWidth = 0.8;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.moveTo(plotX0, tauCY);
          ctx.lineTo(plotX1, tauCY);
          ctx.stroke();
          ctx.setLineDash([]);
          put(ctx, T, 'τ_crit = 0.05 Pa', plotX0 + 4, tauCY - 4);

          // Continuous shear stimulus waveform (oscillating above and below threshold)
          ctx.beginPath();
          ctx.strokeStyle = ramp(0.2, 0.6);
          ctx.lineWidth = 1.2;
          for (let px = plotX0; px <= plotX1; px += 2) {
            const normT = (px - plotX0) / (plotX1 - plotX0);
            const shearVal = 0.15 + 0.35 * Math.sin(normT * 12 + time * 2) * shearMul;
            const py = plotY0 - clamp(shearVal, 0, 1) * (plotY0 - plotY1);
            if (px === plotX0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();

          // Bioluminescent flash pulse response (stiff trigger when stimulus exceeds tau_c)
          ctx.beginPath();
          ctx.strokeStyle = ramp(0.7, 0.95);
          ctx.lineWidth = 1.8;
          let started = false;
          for (let px = plotX0; px <= plotX1; px += 1.5) {
            const normT = (px - plotX0) / (plotX1 - plotX0);
            const cyclePhase = (normT * 12 + time * 2) % (Math.PI * 2);
            // Flash fires when cycle passes crest
            const pulse = Math.exp(-Math.pow((cyclePhase - 1.8) / (decaySec * 3), 2) * 8);
            const py = plotY0 - pulse * (plotY0 - plotY1) * 0.95;
            if (!started) { ctx.moveTo(px, py); started = true; }
            else ctx.lineTo(px, py);
          }
          ctx.stroke();

          // Indicator tags
          put(ctx, T, '— SHEAR STIMULUS', plotX0 + 2, plotY1 + 14);
          put(ctx, T, '— FLASH RESPONSE', plotX0 + 2, plotY1 + 26);
          put(ctx, T, `t_decay: ${Math.round(decayMs)} ms`, plotX1 - 58, plotY0 + 13);
        });
        ring(ctx, T, f4cx, f4cy, f4r);
        cap(ctx, T, '4', 'SHEAR THRESHOLD & SPIKE', 640, f4cy + f4r + 18);

        // =====================================================================
        // FIGURE 5: ENZYMATIC REACTION — Luciferin-Luciferase pH Flash Kinetics
        // =====================================================================
        const f5cx = 745;
        const f5cy = 905;
        const f5r = 78;

        clipCircle(ctx, f5cx, f5cy, f5r, () => {
          ctx.fillStyle = hexAlpha(T.cardSolid || '#030812', 0.95);
          ctx.fillRect(f5cx - f5r, f5cy - f5r, f5r * 2, f5r * 2);

          // Schematic pH-gated luciferin oxidation pathway
          // Scintillon vesicle cross-section
          const vR = 48;
          ctx.save();
          ctx.translate(f5cx, f5cy);

          // Acidic vesicle interior
          const vGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, vR);
          vGrad.addColorStop(0, ramp(0.65, 0.45));
          vGrad.addColorStop(0.7, ramp(0.35, 0.25));
          vGrad.addColorStop(1, ramp(0.1, 0.6));
          ctx.fillStyle = vGrad;
          ctx.beginPath();
          ctx.arc(0, 0, vR, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = ramp(0.45, 0.85);
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Proton channels (Hv1) gating H+ influx
          const channelCount = 8;
          for (let ch = 0; ch < channelCount; ch++) {
            const chAng = (ch / channelCount) * Math.PI * 2;
            const cx = Math.cos(chAng) * vR;
            const cy = Math.sin(chAng) * vR;
            ctx.beginPath();
            ctx.arc(cx, cy, 3, 0, Math.PI * 2);
            ctx.fillStyle = ramp(0.85, 0.9);
            ctx.fill();

            // Inward proton stream arrows
            const inX = Math.cos(chAng) * (vR - 12);
            const inY = Math.sin(chAng) * (vR - 12);
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(inX, inY);
            ctx.strokeStyle = ramp(0.9, 0.7);
            ctx.lineWidth = 1.0;
            ctx.stroke();
          }

          // Center: Luciferin-Luciferase complex emitting light
          const pulse = 0.5 + 0.5 * Math.sin(time * 5);
          ctx.beginPath();
          ctx.arc(0, 0, 10 + pulse * 4, 0, Math.PI * 2);
          ctx.fillStyle = ramp(0.8, 0.6 + pulse * 0.4);
          ctx.fill();

          // Photons escaping
          for (let p = 0; p < 6; p++) {
            const pAng = p * 1.04 + time * 2;
            const pr = 18 + pulse * 14;
            ctx.beginPath();
            ctx.arc(Math.cos(pAng) * pr, Math.sin(pAng) * pr, 1.8, 0, Math.PI * 2);
            ctx.fillStyle = ramp(0.95, 0.9);
            ctx.fill();
          }

          ctx.restore();

          // Chemical state text
          put(ctx, T, 'pH 8.0 → 6.3 H⁺ INFLUX', f5cx - 62, f5cy - f5r + 16);
          put(ctx, T, 'L + O₂ → LO* + hν (470nm)', f5cx - 62, f5cy + f5r - 12);
        });
        ring(ctx, T, f5cx, f5cy, f5r);
        cap(ctx, T, '5', 'pH-GATED OXIDATION KINETICS', 640, f5cy + f5r + 18);

        // =====================================================================
        // FOOTER SUMMARY
        // =====================================================================
        drawFooter(
          ctx,
          T,
          'L + O₂ —(Luciferase, H⁺, pH 6.3)→ LO* → LO + hν (λ = 470 nm, τ_decay ≈ 100 ms)',
          'VERIFIED KINETICS · ECKERT (1965) / LATZ ET AL. (1994)'
        );
      }
    };
  }
};

export const facts = {
  domain: 'Marine Photobiology & Hydrodynamics',
  equation: 'τ > τ_c ⇒ ΔV_m ⇒ [H⁺]_scintillon ↑ (pH 6.3) ⇒ L + O₂ → LO* + hν (λ = 470 nm)',
  equationNote:
    'Mechanosensitive shear stress exceeding critical threshold τ_c opens proton channels, lowering scintillon vacuole pH and releasing luciferase inhibition to emit 470 nm photons.',
  facts: [
    {
      key: 'Emission Wavelength',
      label: 'Peak Photon Emission',
      value: '470 nm (Blue-Green)',
      status: 'verified',
      source: 'Hastings & Morin (1991); Fogel & Hastings (1972) PNAS'
    },
    {
      key: 'Shear Threshold',
      label: 'Critical Activation Shear',
      value: '0.02 – 0.10 N/m² (Pa)',
      status: 'verified',
      source: 'Latz et al. (1994) J. Exp. Biol. 195: 107-118'
    },
    {
      key: 'Flash Duration',
      label: 'Decay Half-Life (t_1/2)',
      value: '80 – 150 ms',
      status: 'verified',
      source: 'Eckert (1965) Science 147: 1140-1145'
    },
    {
      key: 'Organelle Density',
      label: 'Scintillons per Cell',
      value: '~10,000 organelles / trophont',
      status: 'verified',
      source: 'Nicolas et al. (1987) Biol. Cell 60: 177-188'
    }
  ],
  params: [
    {
      id: 'shear',
      label: 'Wave Shear Stress',
      unit: 'Pa',
      min: 0.2,
      max: 2.2,
      default: 1.1,
      step: 0.1
    },
    {
      id: 'decayMs',
      label: 'Flash Decay',
      unit: 'ms',
      min: 40,
      max: 300,
      default: 110,
      step: 10
    },
    {
      id: 'density',
      label: 'Cell Bloom Density',
      unit: '×10³ cells/L',
      min: 0.3,
      max: 1.5,
      default: 1.0,
      step: 0.1
    }
  ]
};
