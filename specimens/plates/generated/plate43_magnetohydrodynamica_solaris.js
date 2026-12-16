/**
 * Nature / Code Asset Atlas — Plate XLIII
 * Magnetohydrodynamica solaris (Solar Corona & Parker Spiral)
 *
 * Eugene Parker's 1958 magnetohydrodynamic discovery: the supersonic solar wind
 * carries the Sun's frozen-in magnetic field into an Archimedean spiral across the
 * heliosphere, driven by differential solar rotation and cyclic dynamo inversions.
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
  id: 'plate43',
  roman: 'XLIII',
  latin: 'Magnetohydrodynamica solaris',
  common: 'Solar Corona & Parker Spiral — Magnetic Flux Loops & 11-Year Cycle',
  category: 'Astrophysics',
  group: 'Earth, Sky & Cosmos',
  process: 'Cycles & Orbits',
  language: 'Canvas 2D · Plasma MHD',
  defaultNight: true,
  paramLabel: 'Solar Wind Speed',
  paramMin: 250,
  paramMax: 850,
  paramDefault: 450,
  description:
    'Supersonic coronal plasma carrying the frozen-in solar magnetic field outward into an Archimedean Parker spiral, governed by solar differential rotation, coronal loop reconnection, and the 11-year solar dynamo cycle.',
  story: {
    nature:
      'The solar corona is a multi-million-kelvin ionized plasma atmosphere bound by complex magnetic loop arcades anchored in the photosphere. Because the plasma conductivity is virtually infinite, magnetic flux remains "frozen into" the fluid according to Alfvén\'s theorem. As supersonic solar wind streams escape outward into interplanetary space while the Sun rotates every 25.4 days, the open magnetic field lines are whipped into vast rotating Archimedean spirals that envelop the entire solar system.',
    physics:
      'Eugene Parker deduced in 1958 that hydrodynamic expansion of the solar corona must achieve supersonic velocities (v_sw ≈ 300–800 km/s). Combined with solar angular velocity Ω_sun ≈ 2.87×10⁻⁶ rad/s, the radial and azimuthal field components satisfy B_phi / B_r = - (Omega * r) / v_sw. At Earth\'s 1 AU orbit, this "garden-hose" spiral intersects planetary orbits at an angle of roughly 45°, while deep dynamo differential rotation (the Babcock–Leighton mechanism) winds poloidal fields into toroidal ropes over an 11-year magnetic Schwabe cycle.',
    design:
      'As an animated graphic asset, the specimen balances radial explosive energy with strict spiral geometry. Designers can modulate solar wind velocity to uncoil or tighten interplanetary magnetic flux lines, throttle dynamo activity to populate active coronal loop arcades, and utilize the rhythmic pulse of reconnection plasmoids to drive cosmological backgrounds, HUD telemetry, and generative celestial interfaces.'
  },
  assets: [
    { id: 'fig1', label: 'Solar Photosphere, Coronal Loops & Parker Spiral', cx: 305, cy: 535, r: 245 },
    { id: 'fig2', label: 'Maunder Butterfly Sunspot Migration Diagram', cx: 745, cy: 215, r: 100 },
    { id: 'fig3', label: 'Magnetic Reconnection Null & Flare CME Plasmoid', cx: 745, cy: 452, r: 85 },
    { id: 'fig4', label: 'Babcock–Leighton Poloidal-to-Toroidal Shearing', cx: 745, cy: 690, r: 85 },
    { id: 'fig5', label: 'Parker Spiral Pitch Angle tan(ψ) vs Heliocentric AU', cx: 745, cy: 905, r: 78 }
  ],
  sources:
    'Parker (1958) Ap.J. 128:664; Babcock (1961) Ap.J. 133:572; Maunder (1904) MNRAS 64:747; Alfvén (1942) Nature 150:405.',

  create(seed) {
    const rng = createRng(seed || 43079);

    // Precompute butterfly diagram synthetic sunspot catalog
    const butterflySpots = [];
    const numCycles = 3;
    for (let c = 0; c < numCycles; c++) {
      const cycleSpots = 160;
      for (let i = 0; i < cycleSpots; i++) {
        const phase = rng(); // 0 to 1 within 11-yr cycle
        // Latitude migrates from ~35 deg toward ~5 deg as cycle progresses (Spörer's Law)
        const sign = rng() > 0.5 ? 1 : -1;
        const meanLat = 32 * (1 - Math.pow(phase, 0.65)) + 4;
        const lat = sign * clamp(meanLat + (rng() - 0.5) * 8, 1, 42);
        const cycleTime = c * 11 + phase * 11;
        const spotSize = 1.0 + rng() * 2.2 * Math.sin(phase * Math.PI);
        butterflySpots.push({ timeYr: cycleTime, lat, size: spotSize });
      }
    }

    // Precompute particles along Parker spiral streams
    const streamParticles = [];
    const numStreams = 8;
    const partsPerStream = 36;
    for (let s = 0; s < numStreams; s++) {
      for (let p = 0; p < partsPerStream; p++) {
        streamParticles.push({
          streamIdx: s,
          offset: p / partsPerStream + (rng() * 0.05),
          speedNoise: 0.85 + rng() * 0.3,
          seedJitter: (rng() - 0.5) * 4
        });
      }
    }

    // Precompute coronal loop arcade parameters
    const baseLoops = [];
    for (let l = 0; l < 32; l++) {
      const angle = (l / 32) * Math.PI * 2 + (rng() - 0.5) * 0.15;
      const span = 0.12 + rng() * 0.22;
      const apexH = 14 + rng() * 42;
      const cadence = 0.5 + rng() * 1.5;
      baseLoops.push({ angle, span, apexH, cadence });
    }

    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        const windKms = params.windKms ?? param ?? 450;
        const cyclePhase = params.cyclePhase ?? 0.85;
        const activeLoopsCount = Math.round(params.loops ?? 14);

        clearOrFillGround(ctx, T);

        // --- FULL TEXTURE-ONLY HERO MODE ---
        if (textureOnly) {
          const cx = STAGE_W * 0.5;
          const cy = STAGE_H * 0.5;
          const maxR = Math.hypot(cx, cy);

          // Deep cosmic radial plasma field
          const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, maxR);
          grad.addColorStop(0, hexAlpha(SCALE[0], 0.95));
          grad.addColorStop(0.15, hexAlpha(SCALE[1], 0.65));
          grad.addColorStop(0.4, hexAlpha(SCALE[2], 0.35));
          grad.addColorStop(0.75, hexAlpha(SCALE[3], 0.15));
          grad.addColorStop(1, hexAlpha(SCALE[4], 0.0));
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, STAGE_W, STAGE_H);

          // Full-screen Parker spiral arm vortex
          const numArms = 16;
          const omegaEff = 0.85;
          const windNorm = windKms / 450;
          ctx.lineWidth = 1.4;

          for (let arm = 0; arm < numArms; arm++) {
            const phi0 = (arm / numArms) * Math.PI * 2;
            const col = ramp((arm % 5) / 5, 0.6);
            ctx.strokeStyle = col;
            ctx.beginPath();
            let started = false;

            for (let r = 25; r < maxR; r += 6) {
              const spiralPhi = phi0 + (r / (80 * windNorm)) - (time * omegaEff * 0.4);
              const x = cx + r * Math.cos(spiralPhi);
              const y = cy + r * Math.sin(spiralPhi);
              if (!started) {
                ctx.moveTo(x, y);
                started = true;
              } else {
                ctx.lineTo(x, y);
              }
            }
            ctx.stroke();
          }

          // Ambient solar wind flux particles
          ctx.fillStyle = hexAlpha(SCALE[0], 0.7);
          for (let i = 0; i < 280; i++) {
            const pTime = (time * 0.6 * (0.8 + (i % 7) * 0.1) + i * 0.137) % 1.0;
            const arm = i % numArms;
            const r = 25 + pTime * (maxR - 25);
            const phi = (arm / numArms) * Math.PI * 2 + (r / (80 * windNorm)) - (time * omegaEff * 0.4);
            const px = cx + r * Math.cos(phi);
            const py = cy + r * Math.sin(phi);
            const sz = lerp(1.2, 3.2, 1 - pTime);
            ctx.beginPath();
            ctx.arc(px, py, Math.max(0.5, sz), 0, Math.PI * 2);
            ctx.fill();
          }
          return;
        }

        // --- SCHOLARLY ATLAS PLATE MODE ---
        drawHeader(ctx, T, plate.roman, 'SOLAR CORONA & PARKER SPIRAL · MAGNETOHYDRODYNAMICS');

        // =====================================================================
        // FIGURE 1: SOLAR PHOTOSPHERE, CORONAL ARCADES & PARKER SPIRAL (HERO)
        // =====================================================================
        const f1x = 305;
        const f1y = 535;
        const f1r = 245;

        // Framing guide & background orbit rings
        ctx.save();
        ctx.beginPath();
        ctx.arc(f1x, f1y, f1r, 0, Math.PI * 2);
        ctx.clip();

        // 1 AU reference orbit ring (~205 px radius)
        const r1AU = 205;
        ctx.strokeStyle = hexAlpha(T.mute, 0.4);
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(f1x, f1y, r1AU, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Orbit label & Earth symbol at 1 AU
        const earthAngle = -Math.PI * 0.22;
        const ex = f1x + r1AU * Math.cos(earthAngle);
        const ey = f1y + r1AU * Math.sin(earthAngle);
        ctx.fillStyle = hexAlpha(T.mute, 0.75);
        ctx.font = '8px sans-serif';
        ctx.fillText('1.0 AU (Earth Orbit)', ex - 48, ey - 10);
        ctx.strokeStyle = ramp(0.65, 0.9);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(ex - 4.5, ey);
        ctx.lineTo(ex + 4.5, ey);
        ctx.moveTo(ex, ey - 4.5);
        ctx.lineTo(ex, ey + 4.5);
        ctx.stroke();

        // Archimedean Parker Spiral calculation:
        // r(phi) = (v_sw / Omega) * phi
        // Interplanetary Magnetic Field (IMF) lines
        const numIMF = 8;
        const sunRadius = 34;
        const windScale = (windKms / 450) * 88; // radial pitch per radian
        const omegaT = time * 0.45;

        ctx.lineWidth = 1.4;
        for (let i = 0; i < numIMF; i++) {
          const basePhi = (i / numIMF) * Math.PI * 2 + omegaT;
          const alphaFade = 0.5 + 0.4 * Math.sin(time + i);
          ctx.strokeStyle = hexAlpha(SCALE[i % 5], alphaFade);
          ctx.beginPath();
          let started = false;

          for (let r = sunRadius; r <= f1r; r += 3) {
            // Parker spiral formula: phi(r) = phi0 - (r - r_sun) / (v_sw / Omega)
            const phi = basePhi - (r - sunRadius) / windScale;
            const px = f1x + r * Math.cos(phi);
            const py = f1y + r * Math.sin(phi);

            if (!started) {
              ctx.moveTo(px, py);
              started = true;
            } else {
              ctx.lineTo(px, py);
            }
          }
          ctx.stroke();
        }

        // Flowing solar wind plasma packets along spiral arms
        ctx.fillStyle = ramp(0.1, 0.9);
        for (const pt of streamParticles) {
          const tProgress = (time * 0.35 * pt.speedNoise + pt.offset) % 1.0;
          const r = sunRadius + tProgress * (f1r - sunRadius);
          const basePhi = (pt.streamIdx / numIMF) * Math.PI * 2 + omegaT;
          const phi = basePhi - (r - sunRadius) / windScale;
          const px = f1x + r * Math.cos(phi) + Math.cos(r * 0.1) * pt.seedJitter * 0.3;
          const py = f1y + r * Math.sin(phi) + Math.sin(r * 0.1) * pt.seedJitter * 0.3;

          const dotR = lerp(2.2, 0.8, tProgress);
          ctx.beginPath();
          ctx.arc(px, py, Math.max(0.5, dotR), 0, Math.PI * 2);
          ctx.fill();
        }

        // Coronal Streamer helmet flares (expanding plasma cusps)
        for (let k = 0; k < 6; k++) {
          const cuspAngle = (k / 6) * Math.PI * 2 + omegaT * 0.6;
          const cuspLen = 78 + Math.sin(time * 2 + k) * 14 * cyclePhase;
          const cx1 = f1x + (sunRadius + 10) * Math.cos(cuspAngle - 0.2);
          const cy1 = f1y + (sunRadius + 10) * Math.sin(cuspAngle - 0.2);
          const cx2 = f1x + (sunRadius + 10) * Math.cos(cuspAngle + 0.2);
          const cy2 = f1y + (sunRadius + 10) * Math.sin(cuspAngle + 0.2);
          const tipX = f1x + (sunRadius + cuspLen) * Math.cos(cuspAngle);
          const tipY = f1y + (sunRadius + cuspLen) * Math.sin(cuspAngle);

          const cuspGrad = ctx.createLinearGradient(cx1, cy1, tipX, tipY);
          cuspGrad.addColorStop(0, hexAlpha(SCALE[1], 0.35 * cyclePhase));
          cuspGrad.addColorStop(1, hexAlpha(SCALE[2], 0.0));
          ctx.fillStyle = cuspGrad;
          ctx.beginPath();
          ctx.moveTo(cx1, cy1);
          ctx.quadraticCurveTo(f1x + (sunRadius + cuspLen * 0.5) * Math.cos(cuspAngle), f1y + (sunRadius + cuspLen * 0.5) * Math.sin(cuspAngle), tipX, tipY);
          ctx.quadraticCurveTo(f1x + (sunRadius + cuspLen * 0.5) * Math.cos(cuspAngle), f1y + (sunRadius + cuspLen * 0.5) * Math.sin(cuspAngle), cx2, cy2);
          ctx.closePath();
          ctx.fill();
        }

        // Solar Corona Glow
        const coronaGrad = ctx.createRadialGradient(f1x, f1y, sunRadius * 0.8, f1x, f1y, sunRadius * 3.4);
        coronaGrad.addColorStop(0, hexAlpha(SCALE[0], 0.85));
        coronaGrad.addColorStop(0.35, hexAlpha(SCALE[1], 0.45));
        coronaGrad.addColorStop(0.7, hexAlpha(SCALE[2], 0.15));
        coronaGrad.addColorStop(1, hexAlpha(SCALE[3], 0.0));
        ctx.fillStyle = coronaGrad;
        ctx.beginPath();
        ctx.arc(f1x, f1y, sunRadius * 3.4, 0, Math.PI * 2);
        ctx.fill();

        // Coronal Arcade Loops (Active Region Magnetic Fields)
        const visibleLoops = Math.min(activeLoopsCount, baseLoops.length);
        ctx.lineWidth = 1.3;
        for (let l = 0; l < visibleLoops; l++) {
          const loop = baseLoops[l];
          const a1 = loop.angle + omegaT;
          const a2 = a1 + loop.span;
          const x1 = f1x + sunRadius * Math.cos(a1);
          const y1 = f1y + sunRadius * Math.sin(a1);
          const x2 = f1x + sunRadius * Math.cos(a2);
          const y2 = f1y + sunRadius * Math.sin(a2);

          const midA = (a1 + a2) * 0.5;
          const currentH = loop.apexH * (0.6 + 0.4 * cyclePhase) * (1 + 0.15 * Math.sin(time * loop.cadence));
          const ctrlX = f1x + (sunRadius + currentH) * Math.cos(midA);
          const ctrlY = f1y + (sunRadius + currentH) * Math.sin(midA);

          ctx.strokeStyle = ramp((l / visibleLoops) * 0.8, 0.85);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.quadraticCurveTo(ctrlX, ctrlY, x2, y2);
          ctx.stroke();

          // Pulsing plasma packet traveling along loop
          const loopT = (time * loop.cadence * 0.7 + l * 0.12) % 1.0;
          const px = (1 - loopT) * (1 - loopT) * x1 + 2 * (1 - loopT) * loopT * ctrlX + loopT * loopT * x2;
          const py = (1 - loopT) * (1 - loopT) * y1 + 2 * (1 - loopT) * loopT * ctrlY + loopT * loopT * y2;
          ctx.fillStyle = ramp(0.0, 0.95);
          ctx.beginPath();
          ctx.arc(px, py, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }

        // Photosphere Central Disk
        const photoGrad = ctx.createRadialGradient(f1x - 6, f1y - 6, 4, f1x, f1y, sunRadius);
        photoGrad.addColorStop(0, hexAlpha(SCALE[0], 1.0));
        photoGrad.addColorStop(0.7, hexAlpha(SCALE[1], 0.95));
        photoGrad.addColorStop(1, hexAlpha(SCALE[2], 0.9));
        ctx.fillStyle = photoGrad;
        ctx.beginPath();
        ctx.arc(f1x, f1y, sunRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = ramp(0.1, 0.8);
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Photospheric Sunspots (Active Regions rotating with sun)
        const numSpots = Math.round(5 * cyclePhase);
        for (let s = 0; s < numSpots; s++) {
          const sAngle = (s / 5) * Math.PI * 2 + omegaT * 1.05;
          const sDist = sunRadius * (0.35 + 0.4 * Math.sin(s * 1.7));
          const sx = f1x + sDist * Math.cos(sAngle);
          const sy = f1y + sDist * Math.sin(sAngle);

          // Umbra + Penumbra
          ctx.fillStyle = hexAlpha(T.cardSolid, 0.85);
          ctx.beginPath();
          ctx.ellipse(sx, sy, 3.2, 2.2, sAngle, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = hexAlpha(SCALE[4], 0.95);
          ctx.beginPath();
          ctx.arc(sx, sy, 1.3, 0, Math.PI * 2);
          ctx.fill();
        }

        // Solar Rotation Vector at North Pole
        ctx.strokeStyle = ramp(0.9, 0.8);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(f1x, f1y - sunRadius - 16);
        ctx.lineTo(f1x, f1y - sunRadius - 3);
        ctx.stroke();
        ctx.fillStyle = ramp(0.9, 0.8);
        ctx.beginPath();
        ctx.moveTo(f1x, f1y - sunRadius - 16);
        ctx.lineTo(f1x - 3, f1y - sunRadius - 10);
        ctx.lineTo(f1x + 3, f1y - sunRadius - 10);
        ctx.fill();
        ctx.font = '7px monospace';
        ctx.fillText('Ω_⊙ (25.4 d)', f1x + 6, f1y - sunRadius - 8);

        ctx.restore();

        // Outer Frame Ring & Caption
        ring(ctx, T, f1x, f1y, f1r);
        cap(ctx, T, '1', 'HELIOSPHERIC PARKER SPIRAL & SOLAR CORONA', 40, 795);
        ctx.font = '9px monospace';
        ctx.fillStyle = hexAlpha(T.text, 0.7);
        ctx.fillText(`v_sw = ${windKms.toFixed(0)} km/s · 11-Yr Activity = ${(cyclePhase * 100).toFixed(0)}% · Loops = ${activeLoopsCount}`, 40, 810);

        // Leaders pointing cleanly to right column insets
        leader(ctx, T, f1x + 220, f1y - 120, 4, 645, 215);
        leader(ctx, T, f1x + sunRadius + 18, f1y - 30, 4, 660, 452);
        leader(ctx, T, f1x + sunRadius * 0.9, f1y + 10, 4, 660, 690);
        leader(ctx, T, ex, ey, 4, 667, 905);

        // =====================================================================
        // FIGURE 2: MAUNDER BUTTERFLY DIAGRAM (11-YEAR SCHWABE CYCLE)
        // =====================================================================
        const f2x = 745;
        const f2y = 215;
        const f2r = 100;

        clipCircle(ctx, f2x, f2y, f2r, () => {
          // Diagram background axes: Latitude (-40° to +40°) vs Time (0 to 33 yr)
          ctx.strokeStyle = hexAlpha(T.mute, 0.25);
          ctx.lineWidth = 1;

          // Solar Equator (0 deg)
          ctx.beginPath();
          ctx.moveTo(f2x - 85, f2y);
          ctx.lineTo(f2x + 85, f2y);
          ctx.stroke();

          // ±30° latitude dashed guidelines
          ctx.setLineDash([2, 3]);
          ctx.beginPath();
          ctx.moveTo(f2x - 85, f2y - 48);
          ctx.lineTo(f2x + 85, f2y - 48);
          ctx.moveTo(f2x - 85, f2y + 48);
          ctx.lineTo(f2x + 85, f2y + 48);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.font = '7px monospace';
          ctx.fillStyle = hexAlpha(T.mute, 0.65);
          ctx.fillText('+30°', f2x - 88, f2y - 49);
          ctx.fillText('0°', f2x - 88, f2y + 3);
          ctx.fillText('-30°', f2x - 88, f2y + 52);

          // Plot synthetic butterfly sunspot distribution
          for (let i = 0; i < butterflySpots.length; i++) {
            const spot = butterflySpots[i];
            const px = f2x - 80 + (spot.timeYr / 33) * 160;
            const py = f2y - (spot.lat / 40) * 58;
            const spotAgePhase = (spot.timeYr % 11) / 11;

            ctx.fillStyle = ramp(spotAgePhase * 0.8, 0.75);
            ctx.beginPath();
            ctx.arc(px, py, Math.max(0.6, spot.size * 0.7), 0, Math.PI * 2);
            ctx.fill();
          }

          // Dynamic time marker sweeping across current Schwabe cycle
          const sweepCycleTime = ((time * 0.8) % 33);
          const cursorX = f2x - 80 + (sweepCycleTime / 33) * 160;
          ctx.strokeStyle = ramp(0.1, 0.9);
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(cursorX, f2y - 65);
          ctx.lineTo(cursorX, f2y + 65);
          ctx.stroke();

          ctx.fillStyle = ramp(0.1, 0.9);
          ctx.beginPath();
          ctx.arc(cursorX, f2y - 66, 2.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.font = '7.5px monospace';
          ctx.fillText(`t = ${sweepCycleTime.toFixed(1)} yr`, f2x - 30, f2y + 75);
        });

        ring(ctx, T, f2x, f2y, f2r);
        cap(ctx, T, '2', 'MAUNDER BUTTERFLY (11-YR CYCLE)', 640, f2y + f2r + 18);

        // =====================================================================
        // FIGURE 3: MAGNETIC RECONNECTION NULL POINT & CME PLASMOID
        // =====================================================================
        const f3x = 745;
        const f3y = 452;
        const f3r = 85;

        clipCircle(ctx, f3x, f3y, f3r, () => {
          // Sweet-Parker / Petschek Magnetic Reconnection
          // Hyperbolic field lines: x^2 - y^2 = c(t)
          const recT = (time * 1.2) % 2.0;
          const neckWidth = 6 + 14 * Math.abs(recT - 1.0);

          ctx.lineWidth = 1.3;

          // Inflowing magnetic field lines from left and right
          for (let k = -3; k <= 3; k++) {
            const yOffset = k * 18;
            ctx.strokeStyle = ramp(0.7, 0.65);
            ctx.beginPath();
            // Left inflow curve
            ctx.moveTo(f3x - 65, f3y + yOffset);
            ctx.bezierCurveTo(f3x - neckWidth, f3y + yOffset * 0.3, f3x - neckWidth, f3y + yOffset * 0.3, f3x - neckWidth * 0.5, f3y + yOffset * 0.1);
            ctx.stroke();

            // Right inflow curve
            ctx.beginPath();
            ctx.moveTo(f3x + 65, f3y + yOffset);
            ctx.bezierCurveTo(f3x + neckWidth, f3y + yOffset * 0.3, f3x + neckWidth, f3y + yOffset * 0.3, f3x + neckWidth * 0.5, f3y + yOffset * 0.1);
            ctx.stroke();
          }

          // Outflowing ejecta: Erupting CME plasmoid (traveling upward)
          const plasmoidY = f3y - 20 - (recT * 32);
          const plasmoidAlpha = clamp(1.2 - recT * 0.5, 0.1, 1);
          ctx.strokeStyle = hexAlpha(SCALE[1], plasmoidAlpha);
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(f3x, plasmoidY, 16, 10, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(f3x, plasmoidY, 7, 4.5, 0, 0, Math.PI * 2);
          ctx.stroke();

          // Flare post-reconnection loop arcade (downward toward solar surface)
          ctx.strokeStyle = ramp(0.2, 0.9);
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(f3x - 30, f3y + 55);
          ctx.quadraticCurveTo(f3x, f3y + 8, f3x + 30, f3y + 55);
          ctx.stroke();

          // Central X-point burst / electric field breakdown
          const burstRad = 3 + 4 * Math.sin(time * 8);
          const xGrad = ctx.createRadialGradient(f3x, f3y, 0, f3x, f3y, 14);
          xGrad.addColorStop(0, hexAlpha(SCALE[0], 0.95));
          xGrad.addColorStop(0.5, hexAlpha(SCALE[1], 0.5));
          xGrad.addColorStop(1, hexAlpha(SCALE[1], 0.0));
          ctx.fillStyle = xGrad;
          ctx.beginPath();
          ctx.arc(f3x, f3y, 14, 0, Math.PI * 2);
          ctx.fill();

          // Inflow / Outflow motion arrows
          ctx.strokeStyle = ramp(0.0, 0.9);
          ctx.lineWidth = 1.2;
          // Upward jet arrow
          ctx.beginPath();
          ctx.moveTo(f3x, f3y - 6);
          ctx.lineTo(f3x, f3y - 18);
          ctx.stroke();
          // Downward jet arrow
          ctx.beginPath();
          ctx.moveTo(f3x, f3y + 6);
          ctx.lineTo(f3x, f3y + 18);
          ctx.stroke();

          ctx.font = '7px monospace';
          ctx.fillStyle = hexAlpha(T.text, 0.8);
          ctx.fillText('X-POINT', f3x + 10, f3y - 4);
          ctx.fillText('CME PLASMOID', f3x - 32, f3y - 62);
        });

        ring(ctx, T, f3x, f3y, f3r);
        cap(ctx, T, '3', 'RECONNECTION & CME ERUPTION', 640, f3y + f3r + 18);

        // =====================================================================
        // FIGURE 4: BABCOCK–LEIGHTON POLOIDAL-TO-TOROIDAL SHEARING
        // =====================================================================
        const f4x = 745;
        const f4y = 690;
        const f4r = 85;

        clipCircle(ctx, f4x, f4y, f4r, () => {
          // Solar globe showing differential rotation winding
          const globeR = 56;

          // Sphere outline
          ctx.strokeStyle = hexAlpha(T.mute, 0.4);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(f4x, f4y, globeR, 0, Math.PI * 2);
          ctx.stroke();

          // Rotation axis
          ctx.setLineDash([2, 2]);
          ctx.beginPath();
          ctx.moveTo(f4x, f4y - globeR - 8);
          ctx.lineTo(f4x, f4y + globeR + 8);
          ctx.stroke();
          ctx.setLineDash([]);

          // Latitude parallels
          for (let lat = -60; lat <= 60; lat += 30) {
            const radLat = (lat * Math.PI) / 180;
            const yOffset = -Math.sin(radLat) * globeR * 0.85;
            const widthAtLat = Math.cos(radLat) * globeR;
            ctx.strokeStyle = hexAlpha(T.mute, 0.2);
            ctx.beginPath();
            ctx.ellipse(f4x, f4y + yOffset, Math.max(0.5, widthAtLat), Math.max(0.5, widthAtLat * 0.22), 0, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Sheared magnetic flux tubes (Omega-effect: equatorial faster rotation)
          // Differential velocity Omega(lat) = Omega_eq * (1 - 0.2 * sin^2(lat))
          const numShearedLines = 7;
          ctx.lineWidth = 1.4;

          for (let l = 0; l < numShearedLines; l++) {
            const phaseShift = (l / numShearedLines) * Math.PI * 2;
            ctx.strokeStyle = ramp((l / numShearedLines) * 0.7, 0.8);
            ctx.beginPath();

            let started = false;
            for (let lat = -75; lat <= 75; lat += 3) {
              const radLat = (lat * Math.PI) / 180;
              const y = f4y - Math.sin(radLat) * globeR * 0.85;
              const radiusAtLat = Math.cos(radLat) * globeR;

              // Differential shear wrapping
              const diffAngle = (1.0 - 0.5 * Math.sin(radLat) * Math.sin(radLat)) * (time * 1.5) + phaseShift;
              const x = f4x + Math.sin(diffAngle) * radiusAtLat;

              // Only plot front hemisphere for crisp clarity
              const isFront = Math.cos(diffAngle) > -0.15;
              if (isFront) {
                if (!started) {
                  ctx.moveTo(x, y);
                  started = true;
                } else {
                  ctx.lineTo(x, y);
                }
              } else {
                started = false;
              }
            }
            ctx.stroke();
          }

          ctx.font = '7px monospace';
          ctx.fillStyle = ramp(0.2, 0.85);
          ctx.fillText('Ω_EQ > Ω_POLE', f4x - 26, f4y + 68);
        });

        ring(ctx, T, f4x, f4y, f4r);
        cap(ctx, T, '4', 'BABCOCK–LEIGHTON Ω-SHEAR', 640, f4y + f4r + 18);

        // =====================================================================
        // FIGURE 5: PARKER SPIRAL PITCH ANGLE tan(psi) vs HELIOCENTRIC AU
        // =====================================================================
        const f5x = 745;
        const f5y = 905;
        const f5r = 78;

        clipCircle(ctx, f5x, f5y, f5r, () => {
          // Coordinate box: r from 0 to 5 AU (x), Pitch angle psi 0° to 90° (y)
          const ox = f5x - 56;
          const oy = f5y + 44;
          const w = 112;
          const h = 88;

          ctx.strokeStyle = hexAlpha(T.mute, 0.35);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(ox, oy - h);
          ctx.lineTo(ox, oy);
          ctx.lineTo(ox + w, oy);
          ctx.stroke();

          // 45 deg reference line
          const y45 = oy - (45 / 90) * h;
          ctx.setLineDash([2, 3]);
          ctx.beginPath();
          ctx.moveTo(ox, y45);
          ctx.lineTo(ox + w, y45);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.font = '6.5px monospace';
          ctx.fillStyle = hexAlpha(T.mute, 0.65);
          ctx.fillText('90°', ox - 16, oy - h + 4);
          ctx.fillText('45°', ox - 16, y45 + 3);
          ctx.fillText('0°', ox - 12, oy + 3);
          ctx.fillText('0', ox - 2, oy + 10);
          ctx.fillText('1 AU', ox + (1 / 5) * w - 8, oy + 10);
          ctx.fillText('5 AU', ox + w - 14, oy + 10);

          // Plot theoretical Parker pitch angle:
          // tan(psi) = (Omega * r) / v_sw
          // At 1 AU (r = 1.496e8 km), Omega = 2.87e-6 rad/s => Omega * r ≈ 430 km/s.
          // For v_sw = 430 km/s, psi = arctan(1) = 45° at 1 AU!
          const speeds = [300, windKms, 750];
          for (let sIdx = 0; sIdx < speeds.length; sIdx++) {
            const vSpeed = speeds[sIdx];
            const isSelected = Math.abs(vSpeed - windKms) < 1;

            ctx.strokeStyle = isSelected ? ramp(0.05, 0.95) : hexAlpha(T.mute, 0.35);
            ctx.lineWidth = isSelected ? 1.8 : 1.0;
            ctx.beginPath();

            for (let au = 0; au <= 5; au += 0.1) {
              const vRot = 430 * au; // km/s
              const psiRad = Math.atan(vRot / vSpeed);
              const psiDeg = (psiRad * 180) / Math.PI;

              const px = ox + (au / 5) * w;
              const py = oy - (psiDeg / 90) * h;
              if (au === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
          }

          // Dynamic point marker at 1.0 AU for active wind speed
          const psiActiveRad = Math.atan(430 / windKms);
          const psiActiveDeg = (psiActiveRad * 180) / Math.PI;
          const markX = ox + (1.0 / 5) * w;
          const markY = oy - (psiActiveDeg / 90) * h;

          ctx.fillStyle = ramp(0.1, 0.95);
          ctx.beginPath();
          ctx.arc(markX, markY, 3, 0, Math.PI * 2);
          ctx.fill();

          ctx.font = '7px monospace';
          ctx.fillText(`ψ(1AU) = ${psiActiveDeg.toFixed(1)}°`, markX + 6, markY - 2);
        });

        ring(ctx, T, f5x, f5y, f5r);
        cap(ctx, T, '5', 'SPIRAL PITCH ANGLE tan(ψ)', 640, f5y + f5r + 18);

        // Plate Footer
        drawFooter(ctx, T, 'PARKER SPIRAL: tan(ψ) = (Ω_⊙ · r) / v_sw', 'VERIFIED SOLAR HELIOSPHERIC MHD');
      }
    };
  }
};

export const facts = {
  domain: 'Heliospheric Physics & Solar MHD',
  equation: 'tan(ψ) = (Ω_⊙ · r) / v_sw ,  ∂B/∂t = ∇ × (v × B) + η∇²B',
  equationNote:
    'Eugene Parker\'s Archimedean magnetic pitch angle relation combined with the MHD magnetic induction equation under infinite electrical conductivity (frozen-in flux).',
  facts: [
    {
      key: 'Parker Solar Wind Velocity',
      label: 'Radial Bulk Velocity (v_sw)',
      value: '300 – 750 km/s',
      status: 'verified',
      source: 'Parker (1958) Ap.J. 128:664'
    },
    {
      key: 'Solar Sidereal Rotation Period',
      label: 'Equatorial Rotation (T_rot)',
      value: '25.38 days (Ω ≈ 2.87×10⁻⁶ rad/s)',
      status: 'verified',
      source: 'Carrington (1863) Observations of Solar Spots'
    },
    {
      key: '1 AU IMF Spiral Pitch Angle',
      label: 'Mean Parker Angle at Earth',
      value: '44.8° ± 4.2°',
      status: 'verified',
      source: 'Ness et al. (1964) IMP-1 Field Measurements'
    },
    {
      key: 'Schwabe Dynamo Periodicity',
      label: 'Sunspot Activity Cycle Period',
      value: '11.04 ± 1.2 years',
      status: 'verified',
      source: 'Schwabe (1843) Astron. Nachr. 20:283'
    }
  ],
  params: [
    {
      id: 'windKms',
      label: 'Solar Wind Speed',
      unit: 'km/s',
      min: 250,
      max: 850,
      default: 450,
      step: 10
    },
    {
      id: 'cyclePhase',
      label: '11-Yr Cycle Activity',
      unit: 'ratio',
      min: 0.1,
      max: 1.0,
      default: 0.85,
      step: 0.05
    },
    {
      id: 'loops',
      label: 'Coronal Loops',
      unit: 'count',
      min: 6,
      max: 24,
      default: 14,
      step: 1
    }
  ]
};
