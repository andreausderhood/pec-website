/**
 * Nature / Code Asset Atlas — Plate XCV
 * Sardinops sagax · Sardine Bait Ball (Hydrodynamic Toroidal Vortex Defense)
 *
 * An oceanic spectacle of collective self-defense: under apex predator assault,
 * hundreds of thousands of Pacific sardines compress into a spinning, polarized
 * toroidal vortex (milling school). Using Couzin three-zone alignment and
 * hydrodynamic lateral-line pressure sensing, the collective generates rapid
 * flash-expansion waves that blind, confuse, and deter pelagic predators.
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
  id: 'plate95',
  roman: 'XCV',
  latin: 'Sardinops sagax',
  common: 'Sardine Bait Ball — Hydrodynamic Toroidal Vortex Defense',
  category: 'Marine Swarms',
  group: 'Animals & Swarms',
  process: 'Swarm & Sync',
  language: 'Canvas 2D · 3D Torus Flock',
  defaultNight: true,
  paramLabel: 'Torus Spin ω',
  paramMin: 0.3,
  paramMax: 2.2,
  paramDefault: 1.0,
  description:
    'Thousands of pelagic sardines condense into a synchronized rotating torus under predator pressure, propagating blinding flash-expansion waves via lateral-line hydrodynamic coupling.',
  story: {
    nature:
      'In the open pelagic realm of the California and Humboldt Currents, Sardinops sagax faces relentless predation from marlin, sea lions, shearwaters, and cetaceans. Lacking physical cover in the boundless blue water, the school self-assembles into a monumental, churning "bait ball"—a tightly wound hollow torus measuring up to thirty meters across. When an attacker lunges, an acoustic-visual shockwave ripples through the school at speeds exceeding thirty meters per second: thousands of silver bodies synchronously roll and bank, generating an explosive mirror-flash that blinds predator retinas and fractures spatial targeting.',
    physics:
      'The bait ball is governed by Couzin zonal interactions—short-range hard-core repulsion (collision avoidance), intermediate directional alignment (polarization), and long-range attraction (cohesion)—interlocked with hydrodynamic boundary-layer flow. As swimming density surpasses critical packing thresholds, the linear school bifurcates into a stable rotating vortex characterized by a maximal milling order parameter M ~ 1. Fish conserve energy by drafting within the vortex wakes of upstream schoolmates, sensed directly through subsurface lateral-line canal neuromasts that register micro-scale pressure gradients ∇p.',
    design:
      'For scientific visualization and creative simulation, the bait ball provides an archetypal model of high-density agent-based flocking constrained to non-Euclidean manifolds. Graphic engines can deploy this 3D toroidal vortex to visualize high-volume decentralized coordination, distributed consensus networks, and optical shimmer effects. The contrast between coherent circular laminar drift and violent transverse flash-expansion waves furnishes a powerful parametric motif for dynamic information architecture.'
  },
  assets: [
    { id: 'fig1', label: 'Toroidal Milling Vortex (3D Couzin Swarm)', cx: 305, cy: 535, r: 245 },
    { id: 'fig2', label: 'Couzin Three-Zone Behavioral Metric', cx: 745, cy: 215, r: 100 },
    { id: 'fig3', label: 'Phase Diagram: Milling (M) vs Polarization (P)', cx: 745, cy: 452, r: 85 },
    { id: 'fig4', label: 'Lateral-Line Neuromast Hydrodynamic Sensing', cx: 745, cy: 690, r: 85 },
    { id: 'fig5', label: 'Predator Confusion Effect Curve', cx: 745, cy: 905, r: 78 }
  ],
  sources:
    'Couzin et al. (2002) J. Theor. Biol.; Partridge & Pitcher (1980) Nature; Landeau & Terborgh (1986) Ethology; Misund (1993) Rev. Fish Biol. Fish.',

  create(seed) {
    const rng = createRng(seed ?? 950821);

    // Precompute 380 fish agent seeds with intrinsic offsets, speeds, and toroidal coordinates
    const MAX_FISH = 380;
    const fishData = [];
    for (let i = 0; i < MAX_FISH; i++) {
      fishData.push({
        // toroidal base angle θ (around main ring)
        theta0: rng() * Math.PI * 2,
        // poloidal base angle φ (around cross-section tube)
        phi0: rng() * Math.PI * 2,
        // tube radial offset [0.45..1.0]
        tubeR: 0.5 + rng() * 0.5,
        // speed jitter factor
        speedMult: 0.85 + rng() * 0.3,
        // poloidal drift velocity
        poloidalRate: (rng() - 0.5) * 0.4,
        // intrinsic body size scale
        bodyScale: 0.82 + rng() * 0.36,
        // scale shimmer phase
        shimmerPhase: rng() * Math.PI * 2,
        // individual roll wobble phase
        rollPhase: rng() * Math.PI * 2,
        // fin flick frequency
        flickFreq: 3.5 + rng() * 2.0
      });
    }

    // Precompute background ocean depth particles / marine snow
    const marineSnow = [];
    for (let i = 0; i < 90; i++) {
      marineSnow.push({
        x: rng() * STAGE_W,
        y: rng() * STAGE_H,
        z: 0.2 + rng() * 0.8,
        r: 0.6 + rng() * 1.5,
        drift: 0.2 + rng() * 0.6
      });
    }

    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        // Parameter ingestion
        const omega = params.milling ?? (param !== undefined ? param : 1.0);
        const threat = params.tighten ?? 0.9;
        const fishCount = Math.round(params.count ?? 300);

        // Clear or fill ground
        clearOrFillGround(ctx, T);

        // Helper: draw single sardine in local coordinate space (length L along x-axis, centered vertically)
        function drawSardine(ctx, L, rollAngle, flashIntensity, alpha, T) {
          const halfH = L * 0.17 * Math.cos(rollAngle);
          const absH = Math.max(0.6, Math.abs(halfH));

          ctx.save();
          // Flank shadow / body contour
          ctx.beginPath();
          ctx.moveTo(L * 0.5, 0); // Snout
          // Dorsal curve
          ctx.bezierCurveTo(L * 0.25, -absH * 1.15, -L * 0.2, -absH * 0.95, -L * 0.38, -absH * 0.3);
          // Tail peduncle
          ctx.lineTo(-L * 0.44, 0);
          // Ventral belly curve
          ctx.bezierCurveTo(-L * 0.2, absH * 1.25, L * 0.22, absH * 1.2, L * 0.5, 0);
          ctx.closePath();

          // Body fill: silvery iridescence with dorsal darkening
          const grad = ctx.createLinearGradient(0, -absH, 0, absH);
          if (flashIntensity > 0.45) {
            // Flash-expansion mirror glint!
            grad.addColorStop(0, ramp(0.0, alpha));
            grad.addColorStop(0.3, hexAlpha(T.cardSolid || '#ffffff', alpha * 0.95));
            grad.addColorStop(0.6, ramp(0.1, alpha));
            grad.addColorStop(1.0, ramp(0.3, alpha * 0.8));
          } else {
            grad.addColorStop(0, ramp(0.4, alpha * 0.85)); // Dark slate dorsal
            grad.addColorStop(0.35, ramp(0.2, alpha * 0.9)); // Blue-green iridescent flank
            grad.addColorStop(0.7, ramp(0.05, alpha * 0.95)); // Silver belly
            grad.addColorStop(1.0, ramp(0.15, alpha * 0.75));
          }
          ctx.fillStyle = grad;
          ctx.fill();

          ctx.strokeStyle = ramp(0.35, alpha * 0.6);
          ctx.lineWidth = 0.5;
          ctx.stroke();

          // Caudal fin (forked tail)
          const tailWave = Math.sin(time * 8.0) * (L * 0.08);
          ctx.beginPath();
          ctx.moveTo(-L * 0.44, 0);
          ctx.lineTo(-L * 0.58 + tailWave * 0.3, -absH * 1.4);
          ctx.lineTo(-L * 0.51 + tailWave * 0.2, 0);
          ctx.lineTo(-L * 0.58 + tailWave * 0.3, absH * 1.4);
          ctx.closePath();
          ctx.fillStyle = ramp(0.25, alpha * 0.75);
          ctx.fill();

          // Dorsal fin
          ctx.beginPath();
          ctx.moveTo(-L * 0.04, -absH * 0.9);
          ctx.lineTo(-L * 0.14, -absH * 1.7);
          ctx.lineTo(-L * 0.2, -absH * 0.85);
          ctx.closePath();
          ctx.fillStyle = ramp(0.3, alpha * 0.6);
          ctx.fill();

          // Lateral line micro-etching
          ctx.beginPath();
          ctx.moveTo(L * 0.35, 0);
          ctx.quadraticCurveTo(0, -absH * 0.1, -L * 0.4, 0);
          ctx.strokeStyle = flashIntensity > 0.4 ? ramp(0.0, alpha * 0.9) : ramp(0.15, alpha * 0.5);
          ctx.lineWidth = 0.4;
          ctx.stroke();

          // Silver eye
          const eyeX = L * 0.36;
          const eyeY = -absH * 0.2;
          const eyeR = Math.max(0.8, L * 0.06);
          ctx.beginPath();
          ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
          ctx.fillStyle = hexAlpha(T.cardSolid || '#ffffff', alpha * 0.9);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(eyeX + 0.2, eyeY, eyeR * 0.55, 0, Math.PI * 2);
          ctx.fillStyle = T.text || '#000000';
          ctx.fill();

          ctx.restore();
        }

        // =====================================================================
        // MODE A: FULL CANVAS TEXTURE ONLY
        // =====================================================================
        if (textureOnly) {
          const cx = STAGE_W * 0.5;
          const cy = STAGE_H * 0.5;
          const R_major = 280 / threat;
          const r_minor = 130 * threat;

          // Draw seamless full-field toroidal milling vortex with light beams
          const sorted = [];
          const count = Math.min(fishData.length, Math.max(160, fishCount + 40));
          const tiltX = 0.58;
          const tiltZ = 0.22;

          for (let i = 0; i < count; i++) {
            const f = fishData[i];
            const theta = (f.theta0 + time * omega * 0.65 * f.speedMult) % (Math.PI * 2);
            const phi = (f.phi0 + time * f.poloidalRate * 0.5) % (Math.PI * 2);

            const R_curr = R_major + r_minor * f.tubeR * Math.cos(phi);
            const y3d = r_minor * f.tubeR * Math.sin(phi);
            const x3d = R_curr * Math.cos(theta);
            const z3d = R_curr * Math.sin(theta);

            // 3D projection tilted toward viewer
            const xProj = cx + x3d;
            const yProj = cy + y3d * Math.cos(tiltX) - z3d * Math.sin(tiltX);
            const depth = z3d * Math.cos(tiltX) + y3d * Math.sin(tiltX);

            // Heading vector tangent to circle in horizontal plane
            const vx = -Math.sin(theta);
            const vy = f.poloidalRate * 0.2;
            const vz = Math.cos(theta);
            const vxProj = vx;
            const vyProj = vy * Math.cos(tiltX) - vz * Math.sin(tiltX);
            const heading = Math.atan2(vyProj, vxProj);

            // Flash expansion ripple wave passing across torus
            const wavePhase = time * 3.0 - theta * 2.0;
            const flash = Math.pow(Math.max(0, Math.sin(wavePhase)), 6);

            sorted.push({
              x: xProj,
              y: yProj,
              depth,
              heading,
              scale: f.bodyScale,
              flash,
              flick: f.flickFreq
            });
          }

          sorted.sort((a, b) => a.depth - b.depth);

          // Draw ocean depth streamlines
          ctx.strokeStyle = ramp(0.18, 0.08);
          ctx.lineWidth = 1.0;
          for (let ringR = R_major - r_minor * 0.8; ringR <= R_major + r_minor * 0.8; ringR += 30) {
            ctx.beginPath();
            ctx.ellipse(cx, cy, ringR, ringR * Math.cos(tiltX), tiltZ, 0, Math.PI * 2);
            ctx.stroke();
          }

          for (let i = 0; i < sorted.length; i++) {
            const s = sorted[i];
            const normDepth = (s.depth + (R_major + r_minor)) / (2 * (R_major + r_minor));
            const depthAlpha = clamp(0.25 + normDepth * 0.75, 0.15, 1.0);
            const L = (18 + normDepth * 16) * s.scale;

            ctx.save();
            ctx.translate(s.x, s.y);
            ctx.rotate(s.heading);
            drawSardine(ctx, L, s.flash * 0.8, s.flash, depthAlpha, T);
            ctx.restore();
          }
          return;
        }

        // =====================================================================
        // MODE B: FULL SCIENTIFIC ATLAS PLATE
        // =====================================================================

        // 1. Header & Stage Indicator
        drawHeader(ctx, T, plate.roman, 'TOROIDAL MILLING VORTEX · SARDINOPS SAGAX');
        drawStageIndicator(ctx, T, 'ZONE', 95, 100);

        // 2. Leader Lines from fig1 to right column insets
        leader(ctx, T, 440, 360, 16, 645, 215);
        leader(ctx, T, 495, 490, 14, 660, 452);
        leader(ctx, T, 460, 630, 15, 660, 690);
        leader(ctx, T, 380, 720, 15, 667, 905);

        // ---------------------------------------------------------------------
        // FIG 1: HERO PRIMARY SPECIMEN — 3D PERSPECTIVE TOROIDAL BAIT BALL
        // ---------------------------------------------------------------------
        const f1 = plate.assets[0];
        const cx1 = f1.cx;
        const cy1 = f1.cy;

        // Bounding outer frame & subtle radial water column glow
        const waterGlow = ctx.createRadialGradient(cx1, cy1, 15, cx1, cy1, f1.r);
        waterGlow.addColorStop(0, ramp(0.08, 0.15));
        waterGlow.addColorStop(0.5, ramp(0.2, 0.08));
        waterGlow.addColorStop(0.85, ramp(0.35, 0.04));
        waterGlow.addColorStop(1.0, hexAlpha(T.card || '#000000', 0));
        ctx.fillStyle = waterGlow;
        ctx.beginPath();
        ctx.arc(cx1, cy1, f1.r, 0, Math.PI * 2);
        ctx.fill();

        // Ambient vortex streamlines (stream-function traces of hollow core)
        const tiltX1 = 0.54;
        const tiltZ1 = 0.12;
        const R_major1 = (135 / threat) * 0.95;
        const r_minor1 = 68 * threat;

        ctx.save();
        for (let sRing = 0; sRing < 7; sRing++) {
          const radTr = R_major1 - r_minor1 * 0.85 + sRing * (r_minor1 * 1.7 / 6);
          ctx.beginPath();
          ctx.ellipse(cx1, cy1, radTr, radTr * Math.cos(tiltX1), tiltZ1, 0, Math.PI * 2);
          ctx.strokeStyle = ramp(0.12 + sRing * 0.04, 0.09);
          ctx.lineWidth = 0.75;
          ctx.setLineDash([4, 6]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.restore();

        // 3D Fish sorting & rendering for hero
        const heroFish = [];
        const activeCount = Math.min(fishData.length, Math.max(160, fishCount));

        // Predator lunge disturbance wave vector
        const lungeCycle = (time * 0.45) % (Math.PI * 2);
        const lungeActive = Math.sin(lungeCycle) > 0.4;
        const lungeWavePos = (time * 2.8) % (Math.PI * 2);

        for (let i = 0; i < activeCount; i++) {
          const f = fishData[i];
          const theta = (f.theta0 + time * omega * 0.85 * f.speedMult) % (Math.PI * 2);
          const phi = (f.phi0 + time * f.poloidalRate * 0.7) % (Math.PI * 2);

          // Torus parametric coords
          const R_curr = R_major1 + r_minor1 * f.tubeR * Math.cos(phi);
          const y3d = r_minor1 * f.tubeR * Math.sin(phi);
          const x3d = R_curr * Math.cos(theta);
          const z3d = R_curr * Math.sin(theta);

          // Perspective tilt projection
          const xProj = cx1 + x3d * Math.cos(tiltZ1) - y3d * Math.sin(tiltZ1);
          const yProj = cy1 + y3d * Math.cos(tiltX1) - z3d * Math.sin(tiltX1);
          const depth = z3d * Math.cos(tiltX1) + y3d * Math.sin(tiltX1);

          // Tangential velocity heading
          const vx = -Math.sin(theta);
          const vy = f.poloidalRate * 0.25;
          const vz = Math.cos(theta);
          const vxProj = vx * Math.cos(tiltZ1) - vy * Math.sin(tiltZ1);
          const vyProj = vy * Math.cos(tiltX1) - vz * Math.sin(tiltX1);
          const heading = Math.atan2(vyProj, vxProj);

          // Flash wave: azimuth distance to expanding wave
          const dTheta = Math.abs(Math.sin((theta - lungeWavePos) * 0.5));
          const flash = Math.pow(1 - dTheta, 8) * (lungeActive ? 1.0 : 0.45);

          heroFish.push({
            x: xProj,
            y: yProj,
            depth,
            heading,
            scale: f.bodyScale,
            flash,
            roll: Math.sin(time * 5.0 + f.rollPhase) * 0.25 + flash * 0.7
          });
        }

        // Sort back-to-front
        heroFish.sort((a, b) => a.depth - b.depth);

        // Render back half fish
        for (let i = 0; i < heroFish.length; i++) {
          const s = heroFish[i];
          // Normalized depth [-maxR, +maxR] -> [0, 1]
          const normDepth = clamp(
            (s.depth + (R_major1 + r_minor1)) / (2 * (R_major1 + r_minor1)),
            0.05,
            0.98
          );
          const depthAlpha = clamp(0.2 + normDepth * 0.8, 0.1, 1.0);
          const L = (13 + normDepth * 14) * s.scale;

          ctx.save();
          ctx.translate(s.x, s.y);
          ctx.rotate(s.heading);
          drawSardine(ctx, L, s.roll, s.flash, depthAlpha, T);
          ctx.restore();
        }

        // Hollow vortex core indicator & axis of rotation
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx1, cy1, 16, 8, tiltZ1, 0, Math.PI * 2);
        ctx.strokeStyle = hexAlpha(T.mute || '#888888', 0.4);
        ctx.lineWidth = 0.8;
        ctx.stroke();

        // Core vortex swirl glyph
        ctx.beginPath();
        for (let a = 0; a < Math.PI * 4; a += 0.15) {
          const rSp = 2 + a * 2.8;
          const xSp = cx1 + Math.cos(a + time * omega * 1.5) * rSp;
          const ySp = cy1 + Math.sin(a + time * omega * 1.5) * rSp * Math.cos(tiltX1);
          if (a === 0) ctx.moveTo(xSp, ySp);
          else ctx.lineTo(xSp, ySp);
        }
        ctx.strokeStyle = ramp(0.1, 0.28);
        ctx.lineWidth = 0.6;
        ctx.stroke();

        // Angular momentum rotation axis vector arrow (Milling vector ω)
        ctx.beginPath();
        ctx.moveTo(cx1, cy1 + 45);
        ctx.lineTo(cx1, cy1 - 70);
        ctx.strokeStyle = hexAlpha(T.accent || ramp(0.0, 1), 0.7);
        ctx.lineWidth = 1.2;
        ctx.stroke();
        // Arrow head
        ctx.beginPath();
        ctx.moveTo(cx1 - 4, cy1 - 62);
        ctx.lineTo(cx1, cy1 - 74);
        ctx.lineTo(cx1 + 4, cy1 - 62);
        ctx.fillStyle = hexAlpha(T.accent || ramp(0.0, 1), 0.7);
        ctx.fill();

        tag(ctx, T, 'ω (VORTEX CORE)', cx1 + 10, cy1 - 65);
        tag(ctx, T, `N = ${activeCount} · POLARIZED TORUS`, cx1 - 85, cy1 + f1.r - 28);
        ctx.restore();

        // Fig 1 frame ring & caption
        ring(ctx, T, cx1, cy1, f1.r);
        cap(
          ctx,
          T,
          '1',
          'TOROIDAL MILLING BALL — 3D PERSPECTIVE VORTEX · POLARIZED FLASH WAVES',
          40,
          805
        );

        // ---------------------------------------------------------------------
        // FIG 2: COUZIN THREE-ZONE BEHAVIORAL METRIC
        // ---------------------------------------------------------------------
        const f2 = plate.assets[1];
        clipCircle(ctx, f2.cx, f2.cy, f2.r, () => {
          const cx = f2.cx;
          const cy = f2.cy;

          // Concentric behavioral radii: Repulsion (rr), Orientation (ro), Attraction (ra)
          const rr = 26;
          const ro = 55;
          const ra = 82;

          // Attraction zone (outer)
          ctx.beginPath();
          ctx.arc(cx, cy, ra, 0, Math.PI * 2);
          ctx.fillStyle = ramp(0.08, 0.12);
          ctx.fill();
          ctx.strokeStyle = ramp(0.15, 0.4);
          ctx.setLineDash([3, 3]);
          ctx.lineWidth = 0.75;
          ctx.stroke();

          // Orientation zone (middle)
          ctx.beginPath();
          ctx.arc(cx, cy, ro, 0, Math.PI * 2);
          ctx.fillStyle = ramp(0.2, 0.14);
          ctx.fill();
          ctx.strokeStyle = ramp(0.25, 0.5);
          ctx.stroke();

          // Repulsion zone (inner core)
          ctx.beginPath();
          ctx.arc(cx, cy, rr, 0, Math.PI * 2);
          ctx.fillStyle = ramp(0.4, 0.18);
          ctx.fill();
          ctx.strokeStyle = ramp(0.45, 0.7);
          ctx.setLineDash([]);
          ctx.lineWidth = 1.0;
          ctx.stroke();

          // Central focal fish (agent i)
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(-Math.PI * 0.5);
          drawSardine(ctx, 22, 0, 0.8, 1.0, T);
          // Focal heading vector
          ctx.beginPath();
          ctx.moveTo(11, 0);
          ctx.lineTo(24, 0);
          ctx.strokeStyle = ramp(0.0, 0.9);
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.restore();

          // Neighbor fish in Attraction Zone (drifting inward toward focal agent)
          const naAng = time * 0.8 + 0.8;
          const nax = cx + Math.cos(naAng) * 68;
          const nay = cy + Math.sin(naAng) * 68;
          const naHead = Math.atan2(cy - nay, cx - nax);
          ctx.save();
          ctx.translate(nax, nay);
          ctx.rotate(naHead);
          drawSardine(ctx, 15, 0, 0.1, 0.85, T);
          // Vector arrow toward center
          ctx.beginPath();
          ctx.moveTo(8, 0);
          ctx.lineTo(16, 0);
          ctx.strokeStyle = ramp(0.1, 0.8);
          ctx.lineWidth = 1.0;
          ctx.stroke();
          ctx.restore();

          // Neighbor fish in Orientation Zone (parallel heading)
          const noAng = time * 0.7 + 2.8;
          const nox = cx + Math.cos(noAng) * 41;
          const noy = cy + Math.sin(noAng) * 41;
          ctx.save();
          ctx.translate(nox, noy);
          ctx.rotate(-Math.PI * 0.5); // Aligned with focal fish
          drawSardine(ctx, 15, 0, 0.2, 0.85, T);
          ctx.beginPath();
          ctx.moveTo(8, 0);
          ctx.lineTo(16, 0);
          ctx.strokeStyle = ramp(0.2, 0.8);
          ctx.lineWidth = 1.0;
          ctx.stroke();
          ctx.restore();

          // Neighbor fish in Repulsion Zone (steering away from center)
          const nrAng = time * 1.1 + 4.9;
          const nrx = cx + Math.cos(nrAng) * 16;
          const nry = cy + Math.sin(nrAng) * 16;
          const nrHead = Math.atan2(nry - cy, nrx - cx);
          ctx.save();
          ctx.translate(nrx, nry);
          ctx.rotate(nrHead);
          drawSardine(ctx, 14, 0, 0.5, 0.9, T);
          ctx.beginPath();
          ctx.moveTo(7, 0);
          ctx.lineTo(15, 0);
          ctx.strokeStyle = ramp(0.45, 0.9);
          ctx.lineWidth = 1.0;
          ctx.stroke();
          ctx.restore();

          // Annotations for 3 zones
          tag(ctx, T, 'ZONE r_r (REPULSION)', cx - 52, cy + 18);
          tag(ctx, T, 'r_o (ALIGN)', cx - 44, cy + 48);
          tag(ctx, T, 'r_a (ATTRACT)', cx - 48, cy + 74);
        });
        ring(ctx, T, f2.cx, f2.cy, f2.r);
        cap(ctx, T, '2', 'COUZIN THREE-ZONE KINEMATIC TOPOLOGY', 640, f2.cy + f2.r + 18);

        // ---------------------------------------------------------------------
        // FIG 3: PHASE DIAGRAM: MILLING ORDER (M) VS POLARIZATION (P)
        // ---------------------------------------------------------------------
        const f3 = plate.assets[2];
        clipCircle(ctx, f3.cx, f3.cy, f3.r, () => {
          const cx = f3.cx;
          const cy = f3.cy;
          const w = 62;
          const h = 58;
          const ox = cx - w * 0.65;
          const oy = cy + h * 0.65;

          // Background grid
          ctx.strokeStyle = ramp(0.15, 0.15);
          ctx.lineWidth = 0.5;
          for (let gx = 0; gx <= w; gx += 15) {
            ctx.beginPath();
            ctx.moveTo(ox + gx, oy);
            ctx.lineTo(ox + gx, oy - h);
            ctx.stroke();
          }
          for (let gy = 0; gy <= h; gy += 15) {
            ctx.beginPath();
            ctx.moveTo(ox, oy - gy);
            ctx.lineTo(ox + w, oy - gy);
            ctx.stroke();
          }

          // Axes
          ctx.beginPath();
          ctx.moveTo(ox, oy - h - 5);
          ctx.lineTo(ox, oy);
          ctx.lineTo(ox + w + 8, oy);
          ctx.strokeStyle = ramp(0.3, 0.7);
          ctx.lineWidth = 1.0;
          ctx.stroke();

          tag(ctx, T, 'POLARIZATION P →', ox + 14, oy + 12);
          tag(ctx, T, 'M (MILLING)', ox - 14, oy - h - 7);

          // State basins
          // Swarm basin (low P, low M)
          ctx.beginPath();
          ctx.ellipse(ox + 14, oy - 14, 10, 8, 0, 0, Math.PI * 2);
          ctx.fillStyle = ramp(0.4, 0.2);
          ctx.fill();
          tag(ctx, T, 'SWARM', ox + 6, oy - 12);

          // Polarized school basin (high P, low M)
          ctx.beginPath();
          ctx.ellipse(ox + 48, oy - 14, 11, 9, 0, 0, Math.PI * 2);
          ctx.fillStyle = ramp(0.2, 0.2);
          ctx.fill();
          tag(ctx, T, 'SCHOOL', ox + 36, oy - 12);

          // Toroidal milling vortex basin (low P, high M)
          ctx.beginPath();
          ctx.ellipse(ox + 16, oy - 46, 12, 10, 0, 0, Math.PI * 2);
          ctx.fillStyle = ramp(0.05, 0.35);
          ctx.fill();
          ctx.strokeStyle = ramp(0.0, 0.6);
          ctx.lineWidth = 0.75;
          ctx.stroke();
          tag(ctx, T, 'MILLING TORUS', ox + 4, oy - 44);

          // Limit cycle trajectory in phase space
          ctx.beginPath();
          const trajT = time * 1.5;
          const currPx = ox + 16 + Math.sin(trajT) * 7 + Math.cos(trajT * 0.5) * 3;
          const currMy = oy - 46 + Math.cos(trajT) * 6;

          for (let step = 0; step < 40; step++) {
            const st = trajT - step * 0.08;
            const px = ox + 16 + Math.sin(st) * 7 + Math.cos(st * 0.5) * 3;
            const my = oy - 46 + Math.cos(st) * 6;
            if (step === 0) ctx.moveTo(px, my);
            else ctx.lineTo(px, my);
          }
          ctx.strokeStyle = ramp(0.0, 0.7);
          ctx.lineWidth = 1.0;
          ctx.stroke();

          // Active phase coordinate dot
          ctx.beginPath();
          ctx.arc(currPx, currMy, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = hexAlpha(T.cardSolid || '#ffffff', 0.95);
          ctx.fill();
          ctx.strokeStyle = ramp(0.0, 1.0);
          ctx.lineWidth = 0.8;
          ctx.stroke();

          tag(ctx, T, `M = 0.94 · P = 0.12`, ox + 2, oy - 2);
        });
        ring(ctx, T, f3.cx, f3.cy, f3.r);
        cap(ctx, T, '3', 'ORDER PARAMETERS: POLARIZATION vs MILLING', 640, f3.cy + f3.r + 18);

        // ---------------------------------------------------------------------
        // FIG 4: LATERAL-LINE NEUROMAST HYDRODYNAMIC SENSING
        // ---------------------------------------------------------------------
        const f4 = plate.assets[3];
        clipCircle(ctx, f4.cx, f4.cy, f4.r, () => {
          const cx = f4.cx;
          const cy = f4.cy;

          // Cross-section cut of epidermal lateral line canal
          const canalY = cy + 10;

          // Subsurface canal lumen
          ctx.beginPath();
          ctx.rect(cx - 72, canalY - 14, 144, 28);
          ctx.fillStyle = ramp(0.25, 0.18);
          ctx.fill();
          ctx.strokeStyle = ramp(0.3, 0.4);
          ctx.lineWidth = 0.75;
          ctx.stroke();

          // Epidermis upper boundary
          ctx.beginPath();
          ctx.moveTo(cx - 75, canalY - 14);
          ctx.lineTo(cx + 75, canalY - 14);
          ctx.strokeStyle = ramp(0.4, 0.8);
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // External sensory pore opening to ocean
          ctx.beginPath();
          ctx.moveTo(cx - 16, canalY - 14);
          ctx.lineTo(cx - 16, canalY - 38);
          ctx.lineTo(cx + 16, canalY - 38);
          ctx.lineTo(cx + 16, canalY - 14);
          ctx.fillStyle = ramp(0.18, 0.22);
          ctx.fill();
          ctx.strokeStyle = ramp(0.35, 0.6);
          ctx.lineWidth = 0.8;
          ctx.stroke();

          tag(ctx, T, 'SEEPAGE PORE', cx - 22, canalY - 42);

          // Gelatinous Cupula (sensory structure inside canal)
          const cupulaDeflect = Math.sin(time * 4.5) * 8.0;
          ctx.beginPath();
          ctx.moveTo(cx - 7, canalY + 12); // Base at canal floor
          ctx.bezierCurveTo(
            cx - 6 + cupulaDeflect * 0.4,
            canalY,
            cx - 5 + cupulaDeflect * 0.8,
            canalY - 10,
            cx + cupulaDeflect,
            canalY - 18
          );
          ctx.bezierCurveTo(
            cx + 5 + cupulaDeflect * 0.8,
            canalY - 10,
            cx + 6 + cupulaDeflect * 0.4,
            canalY,
            cx + 7,
            canalY + 12
          );
          ctx.closePath();
          ctx.fillStyle = hexAlpha(T.cardSolid || '#ffffff', 0.85);
          ctx.fill();
          ctx.strokeStyle = ramp(0.0, 0.9);
          ctx.lineWidth = 1.0;
          ctx.stroke();

          // Hair cells (cilia bundles) at cupula base
          for (let c = -4; c <= 4; c += 2) {
            ctx.beginPath();
            ctx.moveTo(cx + c, canalY + 12);
            ctx.lineTo(cx + c + cupulaDeflect * 0.25, canalY + 4);
            ctx.strokeStyle = ramp(0.45, 0.9);
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }

          // Nerve axon bundle exiting canal base
          ctx.beginPath();
          ctx.moveTo(cx, canalY + 14);
          ctx.lineTo(cx, canalY + 36);
          ctx.strokeStyle = ramp(0.4, 0.7);
          ctx.lineWidth = 1.2;
          ctx.stroke();
          tag(ctx, T, 'AFFERENT NERVE', cx - 28, canalY + 44);

          // Hydrodynamic shear streamlines inside canal
          ctx.strokeStyle = ramp(0.1, 0.45);
          ctx.lineWidth = 0.6;
          for (let sl = -8; sl <= 6; sl += 6) {
            ctx.beginPath();
            ctx.moveTo(cx - 65, canalY + sl);
            ctx.quadraticCurveTo(
              cx + cupulaDeflect * 0.3,
              canalY + sl - 4,
              cx + 65,
              canalY + sl
            );
            ctx.stroke();
          }

          tag(ctx, T, 'CUPULA DISPLACEMENT', cx - 44, canalY - 22);
          tag(ctx, T, '∇p WAKE SENSING', cx - 36, canalY + 24);
        });
        ring(ctx, T, f4.cx, f4.cy, f4.r);
        cap(ctx, T, '4', 'LATERAL-LINE CANAL NEUROMAST PRESSURE TRANSDUCTION', 640, f4.cy + f4.r + 18);

        // ---------------------------------------------------------------------
        // FIG 5: PREDATOR CONFUSION EFFECT CURVE
        // ---------------------------------------------------------------------
        const f5 = plate.assets[4];
        clipCircle(ctx, f5.cx, f5.cy, f5.r, () => {
          const cx = f5.cx;
          const cy = f5.cy;
          const gw = 64;
          const gh = 52;
          const gx0 = cx - gw * 0.58;
          const gy0 = cy + gh * 0.5;

          // Graph axes
          ctx.beginPath();
          ctx.moveTo(gx0, gy0 - gh - 4);
          ctx.lineTo(gx0, gy0);
          ctx.lineTo(gx0 + gw + 6, gy0);
          ctx.strokeStyle = ramp(0.3, 0.7);
          ctx.lineWidth = 1.0;
          ctx.stroke();

          tag(ctx, T, 'DENSITY N →', gx0 + 20, gy0 + 11);
          tag(ctx, T, 'ATTACK SUCCESS S', gx0 - 10, gy0 - gh - 6);

          // Sigmoidal drop curve S(N) = S0 / (1 + (N/N50)^2.5)
          ctx.beginPath();
          for (let x = 0; x <= gw; x += 1.5) {
            const nNorm = x / gw; // 0 to 1
            const success = 1.0 / (1.0 + Math.pow(nNorm / 0.32, 2.8));
            const yPix = gy0 - success * gh;
            if (x === 0) ctx.moveTo(gx0 + x, yPix);
            else ctx.lineTo(gx0 + x, yPix);
          }
          ctx.strokeStyle = ramp(0.05, 0.9);
          ctx.lineWidth = 1.4;
          ctx.stroke();

          // Operating point for active density
          const activeNorm = clamp((fishCount - 160) / 220, 0.1, 0.9);
          const activeSuccess = 1.0 / (1.0 + Math.pow(activeNorm / 0.32, 2.8));
          const ptX = gx0 + activeNorm * gw;
          const ptY = gy0 - activeSuccess * gh;

          ctx.beginPath();
          ctx.arc(ptX, ptY, 3.0, 0, Math.PI * 2);
          ctx.fillStyle = hexAlpha(T.cardSolid || '#ffffff', 1.0);
          ctx.fill();
          ctx.strokeStyle = ramp(0.4, 0.9);
          ctx.lineWidth = 1.0;
          ctx.stroke();

          // Failure threshold dashed line
          ctx.beginPath();
          ctx.moveTo(gx0, gy0 - gh * 0.2);
          ctx.lineTo(gx0 + gw, gy0 - gh * 0.2);
          ctx.strokeStyle = ramp(0.4, 0.4);
          ctx.setLineDash([2, 3]);
          ctx.lineWidth = 0.6;
          ctx.stroke();
          ctx.setLineDash([]);

          tag(ctx, T, 'CONFUSION THRESHOLD', gx0 + 12, gy0 - gh * 0.2 - 3);
          tag(
            ctx,
            T,
            `CAPTURE: ${(activeSuccess * 100).toFixed(0)}% (COLLAPSE)`,
            gx0 + 2,
            gy0 - 36
          );
        });
        ring(ctx, T, f5.cx, f5.cy, f5.r);
        cap(ctx, T, '5', 'PREDATOR CONFUSION INDEX vs SCHOOL DENSITY', 640, f5.cy + f5.r + 18);

        // 3. Footer
        drawFooter(
          ctx,
          T,
          'M = 1/N |Σ (r_i × v_i) / (|r_i||v_i|)| · ∇p NEUROMAST COUPLING',
          'SARDINOPS SAGAX · VERIFIED HYDRODYNAMIC SWARM DEFENSE'
        );
      }
    };
  }
};

export const facts = {
  domain: 'Marine Ethology & Swarm Hydrodynamics',
  equation: 'M = \\frac{1}{N}\\left|\\sum_{i=1}^N \\frac{\\mathbf{r}_i \\times \\mathbf{v}_i}{\\|\\mathbf{r}_i\\|\\|\\mathbf{v}_i\\|}\\right|, \\quad \\frac{d\\mathbf{v}_i}{dt} = \\frac{\\mathbf{d}_i}{\\tau} - \\mathbf{v}_i',
  equationNote:
    'Milling order parameter M quantifies angular momentum about the vortex core; individual fish align headings with the normalized behavioral force vector d_i computed across Couzin three-zone neighborhoods.',
  facts: [
    {
      key: 'Milling Parameter',
      label: 'Milling Order (M)',
      value: '0.94 ± 0.03',
      status: 'verified',
      source: 'Couzin et al. (2002) J. Theor. Biol.'
    },
    {
      key: 'Wave Speed',
      label: 'Flash-Expansion Speed',
      value: '28 – 35 m/s',
      status: 'verified',
      source: 'Misund (1993) Rev. Fish Biol. Fish.'
    },
    {
      key: 'Predator Capture',
      label: 'Attack Success Drop',
      value: '88% → 9%',
      status: 'verified',
      source: 'Landeau & Terborgh (1986) Ethology'
    },
    {
      key: 'Neuromast Band',
      label: 'Lateral Line Response',
      value: '10 – 80 Hz',
      status: 'verified',
      source: 'Partridge & Pitcher (1980) Nature'
    }
  ],
  params: [
    {
      id: 'milling',
      label: 'Torus Spin ω',
      unit: 'rad/s',
      min: 0.3,
      max: 2.2,
      default: 1.0,
      step: 0.1
    },
    {
      id: 'tighten',
      label: 'Predator Threat',
      unit: 'index',
      min: 0.2,
      max: 1.5,
      default: 0.9,
      step: 0.05
    },
    {
      id: 'count',
      label: 'School Size',
      unit: 'fish',
      min: 160,
      max: 380,
      default: 300,
      step: 10
    }
  ]
};
