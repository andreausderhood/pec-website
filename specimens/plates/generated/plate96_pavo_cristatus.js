/**
 * Nature / Code Asset Atlas — Plate XCVI
 * Specimen: Pavo cristatus (Peacock Ocellus — 2D Melanin-Rod Photonic Crystal Optics)
 * Domain: Animals & Swarms / Waves & Flow
 * Engine: Canvas 2D · Photonic Lattice
 */

import {
  STAGE_W, STAGE_H, SCALE, SCALE_RGB, clearOrFillGround, ramp, hexAlpha,
  lerp, clamp, smooth01, createRng, put, cap, tag, drawHeader, drawFooter,
  leader, ring, clipCircle, drawStageIndicator
} from '../../plate-kit.js';

export const plate = {
  id: 'plate96',
  roman: 'XCVI',
  latin: 'Pavo cristatus',
  common: 'Peacock Ocellus — 2D Melanin-Rod Photonic Crystal Optics',
  category: 'Fauna · Biophysics',
  group: 'Animals & Swarms',
  process: 'Waves & Flow',
  language: 'Canvas 2D · Photonic Lattice',
  defaultNight: true,
  paramLabel: 'Lattice Shift',
  paramMin: -20,
  paramMax: 20,
  paramDefault: 0,
  description:
    'Iridescent courtship eyespot (ocellus) of the Indian peafowl, formed with zero blue or green pigments. A sub-micron square lattice of melanin nanorods in keratin produces interference bandgaps tuned from cobalt to emerald and gold.',
  story: {
    nature:
      'The train of the male Indian peacock displays up to 150 hypnotic eyespots, each an optical marvel of pure structural color. The brilliant blues, greens, and bronzes contain no pigment molecules matching those hues; only brown-black eumelanin is present. As demonstrated by Zi et al. (PNAS 2003), the barbule cortex is engineered with a dense two-dimensional square crystal of hollow or keratin-sheathed melanin nanorods. Exact nanometer variations in rod spacing dictate whether the reflected light constructively reinforces sapphire blue, viridian green, or golden yellow.',
    physics:
      'Photonic bandgap interference obeys the modified Bragg-Snell relation: λ = 2 d √(n_eff² − sin²θ), where d is the lattice constant (140 nm for the dark blue core, 150 nm for cyan, 165 nm for green, and 185 nm for the outer bronze halo). The composite refractive index n_eff ≈ 1.55 balances keratin and melanin. When the peacock vibrates its train coverts at a 25 Hz mechanical resonance (Dakin et al. 2016), the eyespot sits at a vibrational nodal point, remaining eerily motionless while surrounding barbules shimmer at high antinode amplitudes.',
    design:
      'In generative design, this system provides a pristine parametric model for angular structural iridescence, combining spatial morphology with directional wave interference. Designers can map viewing angle and lattice spacing into living palettes without color ramps, synthesizing iridescent sheen across architectural cladding, luxury product skins, or interactive fluid motion.'
  },
  assets: [
    { id: 'fig1', label: 'Primary Ocellus Interference Field', cx: 305, cy: 535, r: 245 },
    { id: 'fig2', label: '2D Melanin-Keratin Photonic Lattice', cx: 745, cy: 215, r: 100 },
    { id: 'fig3', label: 'Angle-Resolved Bragg Reflectance', cx: 745, cy: 452, r: 85 },
    { id: 'fig4', label: 'Hierarchical Barbule Micro-Architecture', cx: 745, cy: 690, r: 85 },
    { id: 'fig5', label: '25 Hz Train-Rattle Resonance Node', cx: 745, cy: 905, r: 78 }
  ],
  sources:
    'Zi et al., PNAS 100(22), 12576–12578 (2003); Dakin et al., J. R. Soc. Interface 13, 20160226 (2016); Kinoshita, Structural Colors in the Realm of Nature (2008).',

  create(seed) {
    const rng = createRng(seed ?? 96001);

    // Precompute primary feather anatomy: central curved rachis and fanning barbs
    const barbCount = 140;
    const barbs = [];

    for (let i = 0; i < barbCount; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const t = Math.floor(i / 2) / (barbCount / 2); // 0 at base, 1 at feather tip
      const baseLen = 140 + 130 * Math.sin(t * Math.PI);
      const angle = (side * (0.65 + 0.35 * (1 - t))) + (rng() - 0.5) * 0.08;
      const curl = side * (0.35 + 0.4 * t);
      const segmentCount = 28;

      barbs.push({
        side,
        t,
        len: baseLen * (0.88 + 0.24 * rng()),
        angle,
        curl,
        segments: segmentCount,
        shimmerPhase: rng() * Math.PI * 2,
        jitter: (rng() - 0.5) * 4
      });
    }

    // Precompute square lattice for Fig 2 (Melanin rods cross section)
    const latticeGrid = [];
    const rows = 11;
    const cols = 11;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        latticeGrid.push({
          gx: (c - (cols - 1) / 2),
          gy: (r - (rows - 1) / 2),
          phase: (r * 0.4 + c * 0.3)
        });
      }
    }

    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        const latticeShift = params.latticeNm ?? param ?? 0;
        const incAngle = params.angle ?? 18;
        const barbDensity = params.barbules ?? 1.0;

        // Effective Bragg calculation
        const radAngle = (incAngle * Math.PI) / 180;
        const nEff = 1.55;
        const sinThSq = Math.sin(radAngle) * Math.sin(radAngle);
        const braggFactor = Math.sqrt(Math.max(0.1, nEff * nEff - sinThSq));

        // -------------------------------------------------------------
        // FULL TEXTURE MODE
        // -------------------------------------------------------------
        if (textureOnly) {
          clearOrFillGround(ctx, T);
          const tAnim = time * 0.0015;

          // Flowing dense iridescent field of shimmering barbules
          const colsF = 18;
          const rowsF = 24;
          const cellW = STAGE_W / colsF;
          const cellH = STAGE_H / rowsF;

          ctx.save();
          ctx.lineWidth = 1.2;
          for (let y = 0; y < rowsF + 2; y++) {
            for (let x = 0; x < colsF + 2; x++) {
              const px = (x - 0.5) * cellW;
              const py = (y - 0.5) * cellH;
              const distFromCenter = Math.hypot(px - STAGE_W * 0.5, py - STAGE_H * 0.5);
              
              // Structural wavelength simulation
              const baseLattice = 145 + 40 * Math.sin(distFromCenter * 0.006 - tAnim * 2) + latticeShift;
              const wavelength = 2 * baseLattice * braggFactor;
              const colNorm = clamp((wavelength - 420) / 240, 0, 1);

              const barbAng = Math.atan2(py - STAGE_H * 0.5, px - STAGE_W * 0.5) + Math.PI / 2 + Math.sin(x * 0.3 + tAnim) * 0.4;
              const blen = 55 + 25 * Math.sin(px * 0.02 + py * 0.02);

              ctx.strokeStyle = ramp(colNorm, 0.7);
              ctx.beginPath();
              ctx.moveTo(px, py);
              ctx.quadraticCurveTo(
                px + Math.cos(barbAng) * blen * 0.5 + Math.sin(tAnim * 3 + y) * 12,
                py + Math.sin(barbAng) * blen * 0.5,
                px + Math.cos(barbAng + 0.3) * blen,
                py + Math.sin(barbAng + 0.3) * blen
              );
              ctx.stroke();
            }
          }
          ctx.restore();
          return;
        }

        // -------------------------------------------------------------
        // SCIENTIFIC ATLAS PRESENTATION MODE
        // -------------------------------------------------------------
        clearOrFillGround(ctx, T);
        drawHeader(ctx, T, plate.roman, 'STRUCTURAL COLORATION · PAVO CRISTATUS');

        // =============================================================
        // FIGURE 1: MAIN OCELLUS SPECIMEN
        // =============================================================
        const fig1 = plate.assets[0];
        const tSec = time * 0.001;
        const rattleVibe = Math.sin(tSec * 25 * Math.PI * 2); // 25 Hz courtship flutter

        ctx.save();
        // Rachis path (spine)
        const spineStartY = fig1.cy + fig1.r * 0.98;
        const spineEndY = fig1.cy - fig1.r * 0.92;
        const spineCurv = 18 * Math.sin(tSec * 0.6);

        // Core soft shadow / deep underglow
        const underGrad = ctx.createRadialGradient(
          fig1.cx, fig1.cy - 10, 10,
          fig1.cx, fig1.cy - 10, fig1.r
        );
        underGrad.addColorStop(0, hexAlpha(T.cardSolid, 0.9));
        underGrad.addColorStop(0.65, hexAlpha(T.cardSolid, 0.4));
        underGrad.addColorStop(1, hexAlpha(T.cardSolid, 0));
        ctx.fillStyle = underGrad;
        ctx.beginPath();
        ctx.arc(fig1.cx, fig1.cy, fig1.r, 0, Math.PI * 2);
        ctx.fill();

        // Draw Barbules radiating outward
        const activeBarbs = Math.floor(barbs.length * barbDensity);
        for (let i = 0; i < activeBarbs; i++) {
          const b = barbs[i];
          const spineY = lerp(spineStartY, spineEndY, b.t);
          const spineX = fig1.cx + Math.sin((1 - b.t) * Math.PI) * (spineCurv * 0.8);

          // Node vs Antinode vibration amplitude (Dakin et al. 2016: eyespot is a node, tips are antinodes)
          const distToEyeCenter = Math.hypot(spineX - fig1.cx, spineY - (fig1.cy - 25));
          const vibeAmp = smooth01(clamp((distToEyeCenter - 75) / 140, 0, 1)) * 4.5 * rattleVibe;

          ctx.beginPath();
          let prevX = spineX;
          let prevY = spineY;
          ctx.moveTo(prevX, prevY);

          for (let s = 1; s <= b.segments; s++) {
            const st = s / b.segments;
            const segDist = b.len * st;
            const currentAngle = (Math.PI * 0.5 - b.angle) + b.curl * st * 0.9;

            const px = spineX + Math.cos(currentAngle) * segDist * b.side + vibeAmp * st;
            const py = spineY - Math.sin(currentAngle) * segDist * 0.95;

            // Compute structural color band based on elliptical distance from ocellus focal points
            const eyeDx = (px - fig1.cx);
            const eyeDy = (py - (fig1.cy - 15)) * 1.25; // Ovoid elongation
            const eyeDist = Math.hypot(eyeDx, eyeDy);

            // Cardiac/heart indentation for the peacock eye top
            const heartIndent = 18 * Math.cos(Math.atan2(eyeDy, eyeDx) * 2);
            const rEffective = eyeDist + heartIndent;

            // Optical lattice constant gradient from Zi et al. (PNAS 2003)
            let latticeA = 185; // outer bronze
            if (rEffective < 36) {
              latticeA = 138; // deep blue / violet pupil
            } else if (rEffective < 78) {
              latticeA = 142 + (rEffective - 36) * 0.28; // cobalt blue
            } else if (rEffective < 125) {
              latticeA = 154 + (rEffective - 78) * 0.25; // cyan / peacock green
            } else if (rEffective < 175) {
              latticeA = 168 + (rEffective - 125) * 0.32; // bronze / yellow ring
            } else if (rEffective < 225) {
              latticeA = 162 - (rEffective - 175) * 0.15; // emerald outer fringe
            }

            // Adjusted by interactive slider and incident angle
            const effA = latticeA + latticeShift;
            const lambda = 2 * effA * braggFactor;

            // Map wavelength (400-680 nm) into structural color palette
            const colorT = clamp((lambda - 420) / 240, 0, 1);
            const alpha = 0.55 + 0.35 * Math.sin(st * Math.PI + b.shimmerPhase + tSec * 2);

            ctx.strokeStyle = ramp(colorT, alpha);
            ctx.lineWidth = clamp(1.4 - st * 0.7, 0.4, 1.8);
            ctx.lineTo(px, py);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(px, py);
            prevX = px;
            prevY = py;
          }
        }

        // Draw Central Luminous Rachis
        ctx.beginPath();
        ctx.moveTo(fig1.cx + spineCurv, spineStartY);
        ctx.quadraticCurveTo(
          fig1.cx + spineCurv * 0.5,
          (spineStartY + spineEndY) * 0.5,
          fig1.cx,
          spineEndY
        );
        ctx.lineWidth = 3.2;
        ctx.strokeStyle = hexAlpha(T.cardSolid, 0.95);
        ctx.stroke();

        ctx.lineWidth = 1.4;
        ctx.strokeStyle = ramp(0.85, 0.85); // Light ivory keratin spine
        ctx.stroke();

        // Velvet Core Inset: Melanin absorbing heart
        const pupilGrad = ctx.createRadialGradient(
          fig1.cx, fig1.cy - 12, 4,
          fig1.cx, fig1.cy - 12, 38
        );
        pupilGrad.addColorStop(0, ramp(0.05, 0.85)); // Deep indigo/black
        pupilGrad.addColorStop(0.7, ramp(0.12, 0.75));
        pupilGrad.addColorStop(1, hexAlpha(T.cardSolid, 0.0));

        ctx.fillStyle = pupilGrad;
        ctx.beginPath();
        ctx.arc(fig1.cx, fig1.cy - 12, 42, 0, Math.PI * 2);
        ctx.fill();

        // Outer contour ring & scale indicator
        ring(ctx, T, fig1.cx, fig1.cy, fig1.r);
        cap(ctx, T, '1', 'OCELLUS INTERFERENCE CO-POLARIZATION FIELD', 40, 995);
        ctx.restore();

        // Callout leaders from Fig 1 to insets
        leader(ctx, T, fig1.cx + 120, fig1.cy - 110, 4, 640, 215);
        leader(ctx, T, fig1.cx + 95, fig1.cy - 20, 4, 640, 452);
        leader(ctx, T, fig1.cx + 150, fig1.cy + 90, 4, 640, 690);
        leader(ctx, T, fig1.cx + 35, fig1.cy + 170, 4, 640, 905);

        // =============================================================
        // FIGURE 2: 2D SQUARE PHOTONIC CRYSTAL LATTICE
        // =============================================================
        const fig2 = plate.assets[1];
        clipCircle(ctx, fig2.cx, fig2.cy, fig2.r, () => {
          clearOrFillGround(ctx, T);

          // Grid dimension scale
          const spacing = 12.8;
          const rodRadius = 3.8;
          const latticeBaseNm = 150 + latticeShift;

          // Incident photon wavefronts from top
          ctx.lineWidth = 1.0;
          const wavePhase = (tSec * 4) % (spacing * 1.5);
          for (let w = -fig2.r; w < fig2.r; w += spacing * 1.5) {
            const wy = fig2.cy + w + wavePhase;
            if (wy > fig2.cy - fig2.r && wy < fig2.cy + fig2.r) {
              ctx.strokeStyle = ramp(0.4, clamp(1 - Math.abs(w) / fig2.r, 0, 0.45));
              ctx.beginPath();
              ctx.moveTo(fig2.cx - fig2.r, wy);
              ctx.lineTo(fig2.cx + fig2.r, wy);
              ctx.stroke();
            }
          }

          // Draw keratin cortex matrix
          ctx.fillStyle = hexAlpha(T.card, 0.7);
          ctx.fillRect(fig2.cx - 72, fig2.cy - 72, 144, 144);

          // Melanin nanorods
          for (const pt of latticeGrid) {
            const rx = fig2.cx + pt.gx * spacing;
            const ry = fig2.cy + pt.gy * spacing;

            // Optical diffraction glow around rods
            const rodGlow = ctx.createRadialGradient(rx, ry, rodRadius * 0.4, rx, ry, rodRadius * 2.2);
            rodGlow.addColorStop(0, ramp(0.65, 0.8));
            rodGlow.addColorStop(1, hexAlpha(T.cardSolid, 0));
            ctx.fillStyle = rodGlow;
            ctx.beginPath();
            ctx.arc(rx, ry, rodRadius * 2.2, 0, Math.PI * 2);
            ctx.fill();

            // Melanin cylinder core
            ctx.fillStyle = ramp(0.08, 0.95); // High-index melanin
            ctx.beginPath();
            ctx.arc(rx, ry, rodRadius, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = T.hair;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }

          // Lattice parameter callout bracket (a = 150 nm)
          ctx.strokeStyle = T.text;
          ctx.lineWidth = 1.2;
          const bX = fig2.cx - spacing * 1.5;
          const bY = fig2.cy + spacing * 3.8;
          ctx.beginPath();
          ctx.moveTo(bX, bY - 4);
          ctx.lineTo(bX, bY);
          ctx.lineTo(bX + spacing, bY);
          ctx.lineTo(bX + spacing, bY - 4);
          ctx.stroke();

          ctx.font = '8px monospace';
          ctx.fillStyle = T.text;
          ctx.textAlign = 'center';
          ctx.fillText(`a ≈ ${Math.round(latticeBaseNm)} nm`, bX + spacing * 0.5, bY + 12);
        });
        ring(ctx, T, fig2.cx, fig2.cy, fig2.r);
        cap(ctx, T, '2', '2D SQUARE MELANIN LATTICE (TEM)', 640, fig2.cy + fig2.r + 18);

        // =============================================================
        // FIGURE 3: SPECTRAL REFLECTANCE CURVES (BRAGG BANDS)
        // =============================================================
        const fig3 = plate.assets[2];
        clipCircle(ctx, fig3.cx, fig3.cy, fig3.r, () => {
          clearOrFillGround(ctx, T);

          // Cartesian axes
          const ox = fig3.cx - 58;
          const oy = fig3.cy + 42;
          const gw = 116;
          const gh = 84;

          ctx.strokeStyle = T.mute;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(ox, oy - gh);
          ctx.lineTo(ox, oy);
          ctx.lineTo(ox + gw, oy);
          ctx.stroke();

          // Axis markers (400 to 700 nm)
          ctx.font = '7px monospace';
          ctx.fillStyle = T.mute;
          ctx.textAlign = 'center';
          ctx.fillText('400', ox, oy + 10);
          ctx.fillText('550', ox + gw * 0.5, oy + 10);
          ctx.fillText('700 nm', ox + gw, oy + 10);

          // Plot 3 reflectance peaks: Blue core, Green ring, Yellow outer band
          const bands = [
            { baseLambda: 445, label: 'Core', rampIdx: 0.15 },
            { baseLambda: 535, label: 'Green', rampIdx: 0.55 },
            { baseLambda: 615, label: 'Bronze', rampIdx: 0.88 }
          ];

          for (const b of bands) {
            // Shift peak by latticeNm & incident angle
            const peak = (b.baseLambda + latticeShift * 1.8) * (braggFactor / 1.55);
            ctx.beginPath();
            ctx.strokeStyle = ramp(b.rampIdx, 0.9);
            ctx.lineWidth = 1.4;

            for (let px = 0; px <= gw; px += 2) {
              const lam = 400 + (px / gw) * 300;
              // Gaussian resonance profile
              const sigma = 26;
              const dL = lam - peak;
              const ref = Math.exp(-(dL * dL) / (2 * sigma * sigma));
              const py = oy - ref * (gh * 0.82);
              if (px === 0) ctx.moveTo(ox + px, py);
              else ctx.lineTo(ox + px, py);
            }
            ctx.stroke();
          }

          // Indicator badge for current angle
          tag(ctx, T, `θ = ${incAngle.toFixed(0)}°`, ox + 4, oy - gh + 12);
        });
        ring(ctx, T, fig3.cx, fig3.cy, fig3.r);
        cap(ctx, T, '3', 'PHOTONIC BANDGAP SPECTRA (R%)', 640, fig3.cy + fig3.r + 18);

        // =============================================================
        // FIGURE 4: HIERARCHICAL BARBULE ARCHITECTURE
        // =============================================================
        const fig4 = plate.assets[3];
        clipCircle(ctx, fig4.cx, fig4.cy, fig4.r, () => {
          clearOrFillGround(ctx, T);

          // Diagram of single barb shaft giving rise to flattened, overlapping barbules
          const barbShaftX = fig4.cx - 45;
          const barbShaftY = fig4.cy + 45;

          // Main ramus shaft
          ctx.strokeStyle = ramp(0.85, 0.8);
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.moveTo(barbShaftX, barbShaftY);
          ctx.lineTo(fig4.cx + 45, fig4.cy - 45);
          ctx.stroke();

          // Interlocking flat barbules (hooklets / hamuli)
          const bCount = 9;
          for (let j = 0; j < bCount; j++) {
            const bt = j / (bCount - 1);
            const bx = lerp(barbShaftX + 8, fig4.cx + 35, bt);
            const by = lerp(barbShaftY - 8, fig4.cy - 35, bt);
            const barblen = 32;

            // Draw paddle-like cortex (site of the 2D lattice)
            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate(-0.55);

            // Shading of barbule strap
            const strapGrad = ctx.createLinearGradient(0, -4, barblen, 4);
            strapGrad.addColorStop(0, ramp(0.3 + bt * 0.5, 0.9));
            strapGrad.addColorStop(1, ramp(0.1 + bt * 0.4, 0.4));

            ctx.fillStyle = strapGrad;
            ctx.fillRect(0, -3.5, barblen, 7);

            // Fine keratin cuticle borders
            ctx.strokeStyle = T.hair;
            ctx.lineWidth = 0.6;
            ctx.strokeRect(0, -3.5, barblen, 7);

            // Tiny hooklet tips
            if (j % 2 === 0) {
              ctx.beginPath();
              ctx.arc(barblen, -1, 2, 0, Math.PI);
              ctx.strokeStyle = T.text;
              ctx.stroke();
            }

            ctx.restore();
          }

          ctx.font = '7.5px monospace';
          ctx.fillStyle = T.text;
          ctx.textAlign = 'left';
          ctx.fillText('RAMUS (BARB)', fig4.cx - 52, fig4.cy + 62);
          ctx.fillText('BARBULE TILES', fig4.cx - 8, fig4.cy - 52);
        });
        ring(ctx, T, fig4.cx, fig4.cy, fig4.r);
        cap(ctx, T, '4', 'HIERARCHICAL FEATHER ANATOMY', 640, fig4.cy + fig4.r + 18);

        // =============================================================
        // FIGURE 5: 25 HZ BIOMECHANICAL RESONANCE STANDING WAVE
        // =============================================================
        const fig5 = plate.assets[4];
        clipCircle(ctx, fig5.cx, fig5.cy, fig5.r, () => {
          clearOrFillGround(ctx, T);

          // Dakin et al. 2016 Courtship rattle: 25 Hz standing wave
          const wLen = 110;
          const startX = fig5.cx - wLen * 0.5;
          const baseY = fig5.cy;

          // Standing wave envelope: y(x, t) = A * sin(k*x) * cos(omega*t)
          // Eyespot sits at the node (zero vibration)
          const k = Math.PI * 2 / wLen;
          const omega = 25 * Math.PI * 2;
          const osc = Math.cos(tSec * omega);

          // Draw ghost envelope bounds
          ctx.strokeStyle = hexAlpha(T.mute, 0.35);
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let x = 0; x <= wLen; x++) {
            const env = 22 * Math.sin(k * x);
            if (x === 0) ctx.moveTo(startX + x, baseY - env);
            else ctx.lineTo(startX + x, baseY - env);
          }
          for (let x = wLen; x >= 0; x--) {
            const env = 22 * Math.sin(k * x);
            ctx.lineTo(startX + x, baseY + env);
          }
          ctx.stroke();

          // Draw dynamic standing wave cord
          ctx.strokeStyle = ramp(0.6, 0.95);
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          for (let x = 0; x <= wLen; x++) {
            const yDisp = 22 * Math.sin(k * x) * osc;
            if (x === 0) ctx.moveTo(startX + x, baseY + yDisp);
            else ctx.lineTo(startX + x, baseY + yDisp);
          }
          ctx.stroke();

          // Mark Nodal Point (where eyespot is positioned)
          const nodeX = startX + wLen * 0.5;
          ctx.fillStyle = ramp(0.15, 0.95);
          ctx.beginPath();
          ctx.arc(nodeX, baseY, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = T.text;
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.font = '7px monospace';
          ctx.fillStyle = T.text;
          ctx.textAlign = 'center';
          ctx.fillText('NODE (STATIONARY EYE)', nodeX, baseY - 12);
          ctx.fillStyle = T.mute;
          ctx.fillText('ANTINODE (25 Hz SHIMMER)', startX + 22, baseY + 36);
        });
        ring(ctx, T, fig5.cx, fig5.cy, fig5.r);
        cap(ctx, T, '5', '25 Hz TRAIN RESONANCE NODE', 640, fig5.cy + fig5.r + 18);

        // Stage corner indicators
        drawStageIndicator(ctx, T, 'PAVO CRISTATUS · PHOTONIC CRYSTAL');
        drawFooter(ctx, T, 'λ = 2 d √(n_eff² − sin²θ) · a = 140–185 nm', 'PNAS 100(22):12576 · JRSI 13:20160226');
      }
    };
  }
};

export const facts = {
  domain: 'Structural Biophotonics & Ethology',
  equation: 'λ_max = 2 d √(n_eff² − sin²θ)',
  equationNote:
    'Modified Bragg-Snell relation for 2D square melanin-rod photonic crystal lattices in keratin matrix (n_eff ≈ 1.55).',
  facts: [
    {
      key: 'Lattice Constant',
      label: 'Lattice Constant d',
      value: '140 – 185 nm',
      status: 'verified',
      source: 'Zi et al., PNAS 100(22), 12576–12578 (2003)'
    },
    {
      key: 'Blue/Green Pigment',
      label: 'Endogenous Green/Blue Pigment',
      value: '0.00 % (Structural Only)',
      status: 'verified',
      source: 'Kinoshita, Structural Colors in the Realm of Nature (2008)'
    },
    {
      key: 'Resonance Rattle',
      label: 'Courtship Shiver Frequency',
      value: '25.6 ± 1.1 Hz',
      status: 'verified',
      source: 'Dakin et al., J. R. Soc. Interface 13, 20160226 (2016)'
    },
    {
      key: 'Nanorod Material',
      label: 'Nanocylinder Core',
      value: 'Eumelanin (D ≈ 100 nm)',
      status: 'verified',
      source: 'Zi et al., PNAS 100(22), 12576–12578 (2003)'
    }
  ],
  params: [
    {
      id: 'latticeNm',
      label: 'Lattice Shift',
      unit: 'nm',
      min: -20,
      max: 20,
      default: 0,
      step: 1
    },
    {
      id: 'angle',
      label: 'Incident Angle',
      unit: 'deg',
      min: 0,
      max: 60,
      default: 18,
      step: 1
    },
    {
      id: 'barbules',
      label: 'Barbule Density',
      unit: 'ratio',
      min: 0.6,
      max: 1.4,
      default: 1.0,
      step: 0.05
    }
  ]
};
