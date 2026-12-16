import {
  STAGE_W, STAGE_H, SCALE, SCALE_RGB, clearOrFillGround, ramp, hexAlpha,
  lerp, clamp, smooth01, createRng, put, cap, tag, drawHeader, drawFooter,
  leader, ring, clipCircle, drawStageIndicator
} from '../../plate-kit.js';

export const facts = {
  domain: 'Geophysics & Seismology',
  equation: 'p = (r \\cdot \\sin i) / v(r) = \\text{const}, \\quad v_p = \\sqrt{(K + \\frac{4}{3}\\mu)/\\rho}, \\quad v_s = \\sqrt{\\mu/\\rho}',
  equationNote: 'Snell\'s law in spherical coordinates preserves ray parameter p. At the core-mantle boundary, shear modulus μ drops to 0, terminating S-waves, while P-waves refract downward to form the 104°–140° shadow zone.',
  facts: [
    {
      key: 'CMB Depth',
      label: 'Core-Mantle Boundary',
      value: '2,891 km (r = 3,480 km)',
      status: 'verified',
      source: 'Dziewonski & Anderson, 1981, PEPI (PREM)'
    },
    {
      key: 'P Shadow',
      label: 'P-wave Shadow Arc',
      value: '104° to 140° (epicentral Δ)',
      status: 'verified',
      source: 'Gutenberg, 1914; Dziewonski & Anderson, 1981'
    },
    {
      key: 'Outer Core Vs',
      label: 'Liquid Iron Shear Modulus',
      value: 'μ = 0 GPa  →  Vs = 0 km/s',
      status: 'verified',
      source: 'Jeffreys, 1926; Birch, 1952'
    },
    {
      key: 'Inner Core',
      label: 'Lehmann Solid Core Radius',
      value: 'r = 1,221 km (depth 5,150 km)',
      status: 'verified',
      source: 'Lehmann, 1936'
    }
  ],
  params: [
    { id: 'vpRatio', label: 'Core Velocity Ratio', unit: 'ratio', min: 0.45, max: 0.75, default: 0.59, step: 0.01 },
    { id: 'pulseFreq', label: 'Wavefront Tempo', unit: 'Hz', min: 0.3, max: 2.0, default: 1.0, step: 0.05 },
    { id: 'rayCount', label: 'Ray Density', unit: 'rays', min: 12, max: 36, default: 24, step: 2 }
  ]
};

export const plate = {
  id: 'plate34',
  roman: 'XXXIV',
  latin: 'Seismos telluris',
  common: 'Seismic Ray Tomography — PREM Interior & 104°–140° Shadow Zones',
  category: 'Geodynamics',
  group: 'Earth, Sky & Cosmos',
  process: 'Waves & Flow',
  language: 'Canvas 2D · Ray Acoustics',
  defaultNight: true,
  paramLabel: 'Core Velocity Ratio',
  paramMin: 0.45,
  paramMax: 0.75,
  paramDefault: 0.59,
  description: 'Spherical Snell\'s-law ray tracing through the Preliminary Reference Earth Model (PREM). Compressional P-waves refract sharply into the liquid outer core forming the 104°–140° shadow zone, while shear S-waves vanish at the core-mantle boundary.',
  story: {
    nature: 'Deep beneath the solid crust, Earth is stratified into dynamic thermodynamic envelopes: the silicate mantle, the turbulent molten iron-nickel outer core, and a solid iron inner core under 330 GPa of pressure. When an earthquake slips at the surface, it detonates acoustic pulses that pierce through every layer. In 1914, Beno Gutenberg noticed that beyond 104° from an epicenter, direct compressional P-waves abruptly vanish, reappearing only past 140°. In 1936, Inge Lehmann discovered weak arrivals inside this shadow, proving Earth holds a solid heart inside its molten core.',
    physics: 'In a radially symmetric sphere where seismic velocity increases with depth (v\'(r) < 0), Snell\'s law dictates that the ray parameter p = (r * sin i) / v(r) remains invariant along any acoustic trajectory. Because velocity gradually climbs through the mantle, rays curve continuously back toward the surface at turning depth r_turn where sin i = 1. At 2,891 km depth, the core-mantle boundary (CMB) abruptly drops P-wave velocity from ~13.7 km/s to ~8.0 km/s. This drastic velocity collapse refracts incoming rays steeply inward, leaving an angular dead-zone between 104° and 140°. Because liquids cannot support shear stress (μ = 0), transverse S-waves terminate entirely, casting a permanent shadow across 104°–180°.',
    design: 'For computational visualization and generative cartography, this ray-bundle architecture transforms acoustic physics into kinetic geometry. Concentric geospheres establish an iconic nested dial, overlaid with dynamic wavefront rings and luminous caustic curves. The 104°–140° and 104°–180° shadow arcs provide distinct circular framing zones, while inset modules translate continuous ray paths into wave-equation particle displacement lattices, authentic PREM depth profiles, and live three-component synthetic seismograms.'
  },
  assets: [
    { id: 'fig1', label: 'PREM Earth Cross-Section & Ray Tracing', cx: 305, cy: 535, r: 245 },
    { id: 'fig2', label: 'PREM Radial Velocity Profile Vp & Vs', cx: 745, cy: 215, r: 100 },
    { id: 'fig3', label: 'Wave Lattice: Compressional vs Shear', cx: 745, cy: 452, r: 85 },
    { id: 'fig4', label: 'Three-Component Seismogram Record', cx: 745, cy: 690, r: 85 },
    { id: 'fig5', label: 'Spherical Ray Parameter & Turning Point', cx: 745, cy: 905, r: 78 }
  ],
  sources: 'Dziewonski & Anderson (1981); Gutenberg (1914); Lehmann (1936); Shearer, Introduction to Seismology (2019)',

  create(seed) {
    const rng = createRng(seed);

    // Realistic PREM radii scaled to normalized [0, 1] Earth radius:
    // R_earth = 6371 km (1.0), R_cmb = 3480 km (0.546), R_ic = 1221 km (0.1917)
    const R_EARTH = 1.0;
    const R_CMB = 3480 / 6371; // 0.5462
    const R_IC = 1221 / 6371;  // 0.1916

    // Velocity function v(r, vpRatio) normalized such that Mantle top ~ 8.0, Mantle base ~ 13.7
    // Core top drops to 8.0 * (vpRatio / 0.59), Inner Core ~ 11.0
    function getVp(r, vpRatio) {
      if (r > R_CMB) {
        const t = (r - R_CMB) / (R_EARTH - R_CMB);
        return 13.7 - 5.7 * Math.pow(t, 0.85);
      } else if (r > R_IC) {
        const t = (r - R_IC) / (R_CMB - R_IC);
        const vTop = 8.0 * (vpRatio / 0.59);
        return 10.3 - (10.3 - vTop) * t;
      } else {
        const t = r / R_IC;
        return 11.2 - 0.2 * t;
      }
    }

    function getVs(r) {
      if (r > R_CMB) {
        const t = (r - R_CMB) / (R_EARTH - R_CMB);
        return 7.26 - 2.8 * Math.pow(t, 0.85);
      } else if (r > R_IC) {
        return 0.0; // Liquid outer core
      } else {
        return 3.5; // Solid inner core
      }
    }

    // Numerical step integration of a spherical ray
    // Coordinates: r, theta (polar from top epicenter theta=0)
    // Ray parameter p = r * sin(i) / v.
    function traceRay(takeoffAngleDeg, isSWave, vpRatio, maxSteps = 450) {
      const i0 = (takeoffAngleDeg * Math.PI) / 180;
      let r = R_EARTH - 0.001;
      let th = 0.0;
      const v0 = isSWave ? getVs(r) : getVp(r, vpRatio);
      const p = (r * Math.sin(i0)) / v0;

      const path = [{ r, th, v: v0 }];
      const ds = 0.007;
      let s = 0;
      let signR = -1; // downward initially

      for (let step = 0; step < maxSteps; step++) {
        const v = isSWave ? getVs(r) : getVp(r, vpRatio);

        // If S wave encounters core, terminate!
        if (isSWave && r <= R_CMB + 0.002) {
          path.push({ r: R_CMB, th, v: 0, terminated: true });
          break;
        }

        // Check turning point: sin(i) = p * v / r >= 1
        const sinI = (p * v) / Math.max(0.001, r);
        if (sinI >= 1.0) {
          signR = 1; // turn upward!
        }

        const cosI = Math.sqrt(Math.max(0, 1 - Math.min(1, sinI * sinI)));
        const dr = signR * cosI * ds;
        const dth = (sinI / Math.max(0.01, r)) * ds;

        r += dr;
        th += dth;
        s += ds;

        path.push({ r, th, v });

        if (signR > 0 && r >= R_EARTH) {
          path[path.length - 1].r = R_EARTH;
          break;
        }
        if (r < 0.005) break;
      }

      return path;
    }

    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        const vpRatio = params.vpRatio ?? param ?? 0.59;
        const pulseFreq = params.pulseFreq ?? 1.0;
        const rayDensity = Math.round(params.rayCount ?? 24);

        clearOrFillGround(ctx, T);

        // Precompute ray trajectories for this frame
        const raysP = [];
        const raysS = [];
        const numRays = rayDensity;

        for (let i = 0; i < numRays; i++) {
          const frac = (i + 0.5) / numRays;
          const ang = 1.0 + Math.pow(frac, 1.25) * 87.0;
          raysP.push(traceRay(ang, false, vpRatio));
          if (i % 2 === 0) {
            raysS.push(traceRay(ang, true, vpRatio));
          }
        }

        // =====================================================================
        // TEXTURE ONLY MODE
        // =====================================================================
        if (textureOnly) {
          const cx = STAGE_W * 0.5;
          const cy = STAGE_H * 0.5;
          const R = 460;

          ctx.save();
          ctx.translate(cx, cy);

          const rCmb = R * R_CMB;
          const rIc = R * R_IC;

          const gMantle = ctx.createRadialGradient(0, 0, rCmb, 0, 0, R);
          gMantle.addColorStop(0, hexAlpha(SCALE[0], 0.08));
          gMantle.addColorStop(0.7, hexAlpha(SCALE[1], 0.18));
          gMantle.addColorStop(1, hexAlpha(SCALE[2], 0.35));
          ctx.fillStyle = gMantle;
          ctx.beginPath();
          ctx.arc(0, 0, R, 0, Math.PI * 2);
          ctx.fill();

          const gCore = ctx.createRadialGradient(0, 0, rIc, 0, 0, rCmb);
          gCore.addColorStop(0, hexAlpha(SCALE[3], 0.25));
          gCore.addColorStop(1, hexAlpha(SCALE[4], 0.08));
          ctx.fillStyle = gCore;
          ctx.beginPath();
          ctx.arc(0, 0, rCmb, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = hexAlpha(SCALE[0], 0.35);
          ctx.beginPath();
          ctx.arc(0, 0, rIc, 0, Math.PI * 2);
          ctx.fill();

          const drawRayTexture = (ray, strokeCol, lw) => {
            ctx.beginPath();
            for (let j = 0; j < ray.length; j++) {
              const pt = ray[j];
              const rad = pt.r * R;
              const x = rad * Math.sin(pt.th);
              const y = -rad * Math.cos(pt.th);
              if (j === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.strokeStyle = strokeCol;
            ctx.lineWidth = lw;
            ctx.stroke();

            ctx.beginPath();
            for (let j = 0; j < ray.length; j++) {
              const pt = ray[j];
              const rad = pt.r * R;
              const x = -rad * Math.sin(pt.th);
              const y = -rad * Math.cos(pt.th);
              if (j === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          };

          for (let i = 0; i < raysP.length; i++) {
            drawRayTexture(raysP[i], hexAlpha(SCALE[1], 0.45), 1.6);
          }
          for (let i = 0; i < raysS.length; i++) {
            drawRayTexture(raysS[i], hexAlpha(SCALE[4], 0.35), 1.2);
          }

          const phase = (time * pulseFreq * 0.4) % 1.0;
          for (let w = 0; w < 4; w++) {
            const p = (phase + w * 0.25) % 1.0;
            const waveR = p * R * 1.8;
            ctx.beginPath();
            ctx.arc(0, -R, waveR, 0.1, Math.PI - 0.1);
            ctx.strokeStyle = hexAlpha(SCALE[2], (1 - p) * 0.5);
            ctx.lineWidth = 2.0;
            ctx.stroke();
          }

          ctx.restore();
          return;
        }

        // =====================================================================
        // PLATE HEADER & METRIC FOOTER
        // =====================================================================
        drawHeader(ctx, T, 'XXXIV', 'SEISMOS TELLURIS · PREM RAY TOMOGRAPHY');

        // =====================================================================
        // FIGURE 1: MAIN HERO EARTH CROSS-SECTION & SHADOW ZONES
        // =====================================================================
        const f1cx = 305;
        const f1cy = 535;
        const f1R = 222;

        ctx.save();
        ctx.translate(f1cx, f1cy);

        const rCmb = f1R * R_CMB;
        const rIc = f1R * R_IC;

        // Mantle baseline sphere
        const gradMantle = ctx.createRadialGradient(0, 0, rCmb, 0, 0, f1R);
        gradMantle.addColorStop(0, hexAlpha(SCALE[0], 0.08));
        gradMantle.addColorStop(0.65, hexAlpha(SCALE[1], 0.15));
        gradMantle.addColorStop(1, hexAlpha(SCALE[2], 0.28));
        ctx.fillStyle = gradMantle;
        ctx.beginPath();
        ctx.arc(0, 0, f1R, 0, Math.PI * 2);
        ctx.fill();

        // Liquid outer core
        const gradCore = ctx.createRadialGradient(0, 0, rIc, 0, 0, rCmb);
        gradCore.addColorStop(0, hexAlpha(SCALE[3], 0.22));
        gradCore.addColorStop(0.85, hexAlpha(SCALE[4], 0.12));
        gradCore.addColorStop(1, hexAlpha(SCALE[0], 0.04));
        ctx.fillStyle = gradCore;
        ctx.beginPath();
        ctx.arc(0, 0, rCmb, 0, Math.PI * 2);
        ctx.fill();

        // Solid inner core
        const gradIc = ctx.createRadialGradient(0, 0, 0, 0, 0, rIc);
        gradIc.addColorStop(0, hexAlpha(SCALE[0], 0.55));
        gradIc.addColorStop(1, hexAlpha(SCALE[1], 0.2));
        ctx.fillStyle = gradIc;
        ctx.beginPath();
        ctx.arc(0, 0, rIc, 0, Math.PI * 2);
        ctx.fill();

        // Concentric structural boundary rings
        ctx.strokeStyle = hexAlpha(T.hair, 0.4);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, rIc, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = hexAlpha(SCALE[3], 0.65);
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, rCmb, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Surface boundary ring
        ctx.strokeStyle = hexAlpha(T.text, 0.7);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, f1R, 0, Math.PI * 2);
        ctx.stroke();

        // Highlight P-Wave Shadow Zones (104° to 140° both sides)
        const rad104 = (104 * Math.PI) / 180;
        const rad140 = (140 * Math.PI) / 180;
        const rad180 = Math.PI;

        // Right side P shadow
        ctx.beginPath();
        ctx.arc(0, 0, f1R + 7, -Math.PI / 2 + rad104, -Math.PI / 2 + rad140);
        ctx.arc(0, 0, f1R + 15, -Math.PI / 2 + rad140, -Math.PI / 2 + rad104, true);
        ctx.closePath();
        ctx.fillStyle = hexAlpha(SCALE[4], 0.35);
        ctx.fill();
        ctx.strokeStyle = hexAlpha(SCALE[4], 0.85);
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Left side P shadow
        ctx.beginPath();
        ctx.arc(0, 0, f1R + 7, -Math.PI / 2 - rad140, -Math.PI / 2 - rad104);
        ctx.arc(0, 0, f1R + 15, -Math.PI / 2 - rad104, -Math.PI / 2 - rad140, true);
        ctx.closePath();
        ctx.fillStyle = hexAlpha(SCALE[4], 0.35);
        ctx.fill();
        ctx.stroke();

        // S-wave complete shadow zone indicator (104° to 180°) outer arc band
        ctx.beginPath();
        ctx.arc(0, 0, f1R + 18, -Math.PI / 2 + rad104, -Math.PI / 2 + rad180);
        ctx.strokeStyle = hexAlpha(SCALE[3], 0.6);
        ctx.lineWidth = 2.5;
        ctx.setLineDash([2, 3]);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, f1R + 18, -Math.PI / 2 - rad180, -Math.PI / 2 - rad104);
        ctx.stroke();
        ctx.setLineDash([]);

        // Ray drawing helper
        const renderRay = (ray, col, lw, pulseTime, isRight) => {
          ctx.beginPath();
          for (let j = 0; j < ray.length; j++) {
            const pt = ray[j];
            const rad = pt.r * f1R;
            const x = (isRight ? 1 : -1) * rad * Math.sin(pt.th);
            const y = -rad * Math.cos(pt.th);
            if (j === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = col;
          ctx.lineWidth = lw;
          ctx.stroke();

          // Animated wavefront photon particle sliding along ray
          const tNorm = pulseTime % 1.0;
          const idx = Math.floor(tNorm * (ray.length - 1));
          if (ray[idx] && !ray[idx].terminated) {
            const pt = ray[idx];
            const rad = pt.r * f1R;
            const px = (isRight ? 1 : -1) * rad * Math.sin(pt.th);
            const py = -rad * Math.cos(pt.th);
            ctx.fillStyle = hexAlpha(SCALE[0], 0.9);
            ctx.beginPath();
            ctx.arc(px, py, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        };

        // Render P-waves
        for (let i = 0; i < raysP.length; i++) {
          const ray = raysP[i];
          const pulseOffset = (time * pulseFreq * 0.45 + i * 0.08) % 1.0;
          renderRay(ray, hexAlpha(SCALE[1], 0.55), 1.3, pulseOffset, true);
          renderRay(ray, hexAlpha(SCALE[1], 0.55), 1.3, pulseOffset, false);
        }

        // Render S-waves
        for (let i = 0; i < raysS.length; i++) {
          const ray = raysS[i];
          const pulseOffset = (time * pulseFreq * 0.32 + i * 0.12) % 1.0;
          renderRay(ray, hexAlpha(SCALE[4], 0.65), 1.5, pulseOffset, true);
          renderRay(ray, hexAlpha(SCALE[4], 0.65), 1.5, pulseOffset, false);
        }

        // Expanding circular wavefronts from Epicenter
        const wavePhase = (time * pulseFreq * 0.5) % 1.0;
        for (let w = 0; w < 3; w++) {
          const wp = (wavePhase + w * 0.33) % 1.0;
          const waveRad = wp * (f1R * 1.85);
          ctx.save();
          ctx.beginPath();
          ctx.arc(0, 0, f1R, 0, Math.PI * 2);
          ctx.clip();

          ctx.beginPath();
          ctx.arc(0, -f1R, waveRad, 0.2, Math.PI - 0.2);
          ctx.strokeStyle = hexAlpha(SCALE[2], (1 - wp) * 0.65);
          ctx.lineWidth = 1.8;
          ctx.stroke();
          ctx.restore();
        }

        // Epicenter starburst mark
        ctx.fillStyle = SCALE[0];
        ctx.beginPath();
        ctx.arc(0, -f1R, 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = hexAlpha(T.cardSolid, 0.9);
        ctx.lineWidth = 1.5;
        ctx.stroke();

        const epiGlow = Math.sin(time * 6) * 0.5 + 0.5;
        ctx.strokeStyle = hexAlpha(SCALE[0], 0.4 + 0.4 * epiGlow);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, -f1R, 8 + 4 * epiGlow, 0, Math.PI * 2);
        ctx.stroke();

        // Epicenter label
        ctx.fillStyle = hexAlpha(T.text, 0.85);
        ctx.font = '8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('EPICENTER Δ = 0°', 0, -f1R - 10);

        // Degree markings
        const degMarks = [30, 60, 90, 104, 140, 180];
        degMarks.forEach(deg => {
          const rad = (deg * Math.PI) / 180;
          const ang = -Math.PI / 2 + rad;
          const tx = (f1R + 10) * Math.cos(ang);
          const ty = (f1R + 10) * Math.sin(ang);
          ctx.fillStyle = deg === 104 || deg === 140 ? hexAlpha(SCALE[4], 0.95) : hexAlpha(T.mute, 0.7);
          ctx.fillText(`${deg}°`, tx, ty + 3);
        });

        // Layer labels
        ctx.fillStyle = hexAlpha(T.text, 0.85);
        ctx.font = '8px monospace';
        ctx.textAlign = 'left';
        ctx.fillText('CRUST & MANTLE (0–2891 km)', -f1R + 25, 20);
        ctx.fillText('LIQUID OUTER CORE (2891–5150 km)', -f1R + 25, 34);
        ctx.fillText('SOLID INNER CORE (r = 1221 km)', -f1R + 25, 48);

        ctx.fillStyle = hexAlpha(SCALE[4], 0.95);
        ctx.fillText('P-WAVE SHADOW ZONE (104°–140°)', 45, 145);
        ctx.fillStyle = hexAlpha(SCALE[3], 0.9);
        ctx.fillText('S-WAVE TERMINATION (104°–180°)', 45, 160);

        ctx.restore();

        cap(ctx, T, '1', 'EARTH INTERIOR & PREM RAY TOMOGRAPHY (P & S WAVEFRONT SHADOWS)', 40, 995);

        // Leader callouts pointing toward right column insets
        leader(ctx, T, f1cx + 170, f1cy - 120, 3, 640, 215);
        leader(ctx, T, f1cx + 195, f1cy - 40, 3, 640, 452);
        leader(ctx, T, f1cx + 210, f1cy + 100, 3, 640, 690);
        leader(ctx, T, f1cx + 140, f1cy + 185, 3, 640, 905);

        // =====================================================================
        // FIGURE 2: PREM RADIAL VELOCITY PROFILE (Vp, Vs vs DEPTH)
        // =====================================================================
        const f2cx = 745;
        const f2cy = 215;
        const f2r = 100;

        clipCircle(ctx, f2cx, f2cy, f2r, () => {
          ctx.fillStyle = hexAlpha(T.cardSolid, 0.95);
          ctx.fillRect(f2cx - f2r, f2cy - f2r, f2r * 2, f2r * 2);

          const pw = 145;
          const ph = 120;
          const px0 = f2cx - pw / 2;
          const py0 = f2cy - ph / 2 + 5;
          const maxV = 15;
          const maxD = 6371;

          // Velocity grid lines
          ctx.strokeStyle = hexAlpha(T.hair, 0.25);
          ctx.lineWidth = 0.8;
          for (let v = 0; v <= 15; v += 5) {
            const gx = px0 + (v / maxV) * pw;
            ctx.beginPath();
            ctx.moveTo(gx, py0);
            ctx.lineTo(gx, py0 + ph);
            ctx.stroke();
          }

          // Core-Mantle Boundary depth line at 2,891 km
          const yCmb = py0 + (2891 / maxD) * ph;
          ctx.strokeStyle = hexAlpha(SCALE[3], 0.6);
          ctx.setLineDash([2, 2]);
          ctx.beginPath();
          ctx.moveTo(px0, yCmb);
          ctx.lineTo(px0 + pw, yCmb);
          ctx.stroke();

          // Inner core depth line at 5,150 km
          const yIc = py0 + (5150 / maxD) * ph;
          ctx.strokeStyle = hexAlpha(SCALE[0], 0.45);
          ctx.beginPath();
          ctx.moveTo(px0, yIc);
          ctx.lineTo(px0 + pw, yIc);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = hexAlpha(SCALE[3], 0.9);
          ctx.font = '7px monospace';
          ctx.textAlign = 'right';
          ctx.fillText('CMB (2891 km)', px0 + pw, yCmb - 3);

          ctx.fillStyle = hexAlpha(SCALE[0], 0.8);
          ctx.fillText('IC (5150 km)', px0 + pw, yIc - 3);

          const steps = 60;
          const vpPts = [];
          const vsPts = [];

          for (let i = 0; i <= steps; i++) {
            const depthKm = (i / steps) * maxD;
            const rNorm = (maxD - depthKm) / maxD;
            const vp = getVp(rNorm, vpRatio);
            const vs = getVs(rNorm);

            const y = py0 + (depthKm / maxD) * ph;
            const xP = px0 + (vp / maxV) * pw;
            const xS = px0 + (vs / maxV) * pw;

            vpPts.push({ x: xP, y });
            vsPts.push({ x: xS, y });
          }

          // Vs curve
          ctx.beginPath();
          vsPts.forEach((p, idx) => {
            if (idx === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          });
          ctx.strokeStyle = hexAlpha(SCALE[4], 0.9);
          ctx.lineWidth = 1.8;
          ctx.stroke();

          // Vp curve
          ctx.beginPath();
          vpPts.forEach((p, idx) => {
            if (idx === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          });
          ctx.strokeStyle = hexAlpha(SCALE[1], 0.95);
          ctx.lineWidth = 2.0;
          ctx.stroke();

          ctx.font = '8px monospace';
          ctx.textAlign = 'left';
          ctx.fillStyle = SCALE[1];
          ctx.fillText('Vp (P-wave)', px0 + 8, py0 + 12);
          ctx.fillStyle = SCALE[4];
          ctx.fillText('Vs (S-wave = 0 in core)', px0 + 8, py0 + 24);

          ctx.fillStyle = hexAlpha(T.mute, 0.75);
          ctx.fillText('0', px0 - 2, py0 - 4);
          ctx.fillText('14 km/s', px0 + pw - 25, py0 - 4);
        });
        ring(ctx, T, f2cx, f2cy, f2r);
        cap(ctx, T, '2', 'PREM VELOCITY PROFILE Vp & Vs', 640, f2cy + f2r + 18);

        // =====================================================================
        // FIGURE 3: WAVE LATTICE DISPLACEMENTS (P vs S PARTICLES)
        // =====================================================================
        const f3cx = 745;
        const f3cy = 452;
        const f3r = 85;

        clipCircle(ctx, f3cx, f3cy, f3r, () => {
          ctx.fillStyle = hexAlpha(T.cardSolid, 0.95);
          ctx.fillRect(f3cx - f3r, f3cy - f3r, f3r * 2, f3r * 2);

          const pCols = 16;
          const pRows = 5;
          const sRows = 5;

          const pY0 = f3cy - 52;
          const sY0 = f3cy + 18;
          const wLattice = 130;
          const x0 = f3cx - wLattice / 2;

          ctx.font = '7px monospace';
          ctx.textAlign = 'left';
          ctx.fillStyle = SCALE[1];
          ctx.fillText('P-WAVE: LONGITUDINAL (COMPRESSION)', x0, pY0 - 8);
          ctx.fillStyle = SCALE[4];
          ctx.fillText('S-WAVE: TRANSVERSE (SHEAR)', x0, sY0 - 8);

          const waveK = (Math.PI * 2) / 45;
          const omega = time * pulseFreq * 5.0;

          // P-wave particles
          for (let r = 0; r < pRows; r++) {
            const y = pY0 + r * 7;
            for (let c = 0; c < pCols; c++) {
              const baseU = (c / (pCols - 1)) * wLattice;
              const dispX = Math.sin(baseU * waveK - omega) * 6.0;
              const px = x0 + baseU + dispX;
              const py = y;

              const dens = Math.cos(baseU * waveK - omega);
              ctx.fillStyle = dens > 0 ? hexAlpha(SCALE[1], 0.9) : hexAlpha(SCALE[0], 0.6);
              ctx.beginPath();
              ctx.arc(px, py, 1.8, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // S-wave particles
          for (let r = 0; r < sRows; r++) {
            const baseY = sY0 + r * 7;
            for (let c = 0; c < pCols; c++) {
              const baseU = (c / (pCols - 1)) * wLattice;
              const dispY = Math.sin(baseU * waveK - omega) * 5.0;
              const px = x0 + baseU;
              const py = baseY + dispY;

              ctx.fillStyle = hexAlpha(SCALE[4], 0.85);
              ctx.beginPath();
              ctx.arc(px, py, 1.8, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // S-wave spring connections
          for (let r = 0; r < sRows; r++) {
            const baseY = sY0 + r * 7;
            ctx.beginPath();
            for (let c = 0; c < pCols; c++) {
              const baseU = (c / (pCols - 1)) * wLattice;
              const dispY = Math.sin(baseU * waveK - omega) * 5.0;
              const px = x0 + baseU;
              const py = baseY + dispY;
              if (c === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.strokeStyle = hexAlpha(SCALE[4], 0.3);
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        });
        ring(ctx, T, f3cx, f3cy, f3r);
        cap(ctx, T, '3', 'PARTICLE KINETICS: P VS S LATTICE', 640, f3cy + f3r + 18);

        // =====================================================================
        // FIGURE 4: THREE-COMPONENT LIVE SEISMOGRAM TRACE
        // =====================================================================
        const f4cx = 745;
        const f4cy = 690;
        const f4r = 85;

        clipCircle(ctx, f4cx, f4cy, f4r, () => {
          ctx.fillStyle = hexAlpha(T.cardSolid, 0.95);
          ctx.fillRect(f4cx - f4r, f4cy - f4r, f4r * 2, f4r * 2);

          const traces = [
            { name: 'Z (Vertical, P)', col: SCALE[1], yCenter: f4cy - 38 },
            { name: 'N (North, S)', col: SCALE[4], yCenter: f4cy },
            { name: 'E (East, Surface)', col: SCALE[2], yCenter: f4cy + 38 }
          ];

          const tW = 135;
          const tx0 = f4cx - tW / 2;

          traces.forEach((tr, tIdx) => {
            ctx.fillStyle = hexAlpha(tr.col, 0.85);
            ctx.font = '7px monospace';
            ctx.textAlign = 'left';
            ctx.fillText(tr.name, tx0, tr.yCenter - 14);

            ctx.strokeStyle = hexAlpha(T.hair, 0.25);
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(tx0, tr.yCenter);
            ctx.lineTo(tx0 + tW, tr.yCenter);
            ctx.stroke();

            ctx.beginPath();
            const stepPts = 90;
            const scroll = (time * pulseFreq * 20) % tW;

            for (let i = 0; i <= stepPts; i++) {
              const xPos = tx0 + (i / stepPts) * tW;
              const simT = (xPos - tx0 + scroll) % tW;

              let amp = Math.sin(simT * 1.5 + tIdx * 10) * 0.8;

              // P-wave arrival
              if (simT > 25 && simT < 55) {
                const env = Math.sin(((simT - 25) / 30) * Math.PI);
                const freq = tIdx === 0 ? 12 : 6;
                const wave = Math.sin(simT * freq) * (tIdx === 0 ? 9.0 : 3.0);
                amp += wave * env;
              }

              // S-wave arrival
              if (simT > 60 && simT < 90) {
                const env = Math.sin(((simT - 60) / 30) * Math.PI);
                const freq = tIdx === 1 ? 8 : 4;
                const wave = Math.sin(simT * freq) * (tIdx === 1 ? 11.0 : 4.0);
                amp += wave * env;
              }

              // Surface waves
              if (simT > 95 && simT < 130) {
                const env = Math.sin(((simT - 95) / 35) * Math.PI);
                const freq = 3.5;
                const wave = Math.sin(simT * freq) * (tIdx === 2 ? 14.0 : 8.0);
                amp += wave * env;
              }

              const yPos = tr.yCenter + amp;
              if (i === 0) ctx.moveTo(xPos, yPos);
              else ctx.lineTo(xPos, yPos);
            }

            ctx.strokeStyle = tr.col;
            ctx.lineWidth = 1.3;
            ctx.stroke();
          });

          // P arrival timing marker
          ctx.strokeStyle = hexAlpha(SCALE[0], 0.7);
          ctx.setLineDash([2, 2]);
          ctx.beginPath();
          ctx.moveTo(tx0 + 35, f4cy - 55);
          ctx.lineTo(tx0 + 35, f4cy + 55);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = hexAlpha(SCALE[0], 0.95);
          ctx.font = '6px monospace';
          ctx.fillText('P ARRIVAL', tx0 + 38, f4cy - 50);
        });
        ring(ctx, T, f4cx, f4cy, f4r);
        cap(ctx, T, '4', 'THREE-AXIS SEISMOGRAM PHASES (P, S, RG)', 640, f4cy + f4r + 18);

        // =====================================================================
        // FIGURE 5: SNELL'S LAW RAY PARAMETER & TURNING POINT
        // =====================================================================
        const f5cx = 745;
        const f5cy = 905;
        const f5r = 78;

        clipCircle(ctx, f5cx, f5cy, f5r, () => {
          ctx.fillStyle = hexAlpha(T.cardSolid, 0.95);
          ctx.fillRect(f5cx - f5r, f5cy - f5r, f5r * 2, f5r * 2);

          const ox = f5cx;
          const oy = f5cy + 60;
          const geomR = 120;

          ctx.strokeStyle = hexAlpha(T.hair, 0.35);
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.arc(ox, oy, geomR, -Math.PI * 0.85, -Math.PI * 0.15);
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(ox, oy, geomR * 0.7, -Math.PI * 0.85, -Math.PI * 0.15);
          ctx.stroke();

          const rTurn = geomR * 0.45;
          ctx.strokeStyle = hexAlpha(SCALE[3], 0.65);
          ctx.setLineDash([2, 2]);
          ctx.beginPath();
          ctx.arc(ox, oy, rTurn, -Math.PI * 0.85, -Math.PI * 0.15);
          ctx.stroke();
          ctx.setLineDash([]);

          // Ray curving through turning point
          ctx.beginPath();
          const rPts = 40;
          for (let i = 0; i <= rPts; i++) {
            const u = (i / rPts) * 2 - 1;
            const rad = rTurn + (geomR - rTurn) * (u * u);
            const ang = -Math.PI / 2 + u * 0.55;
            const x = ox + rad * Math.sin(ang);
            const y = oy - rad * Math.cos(ang);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = hexAlpha(SCALE[1], 0.95);
          ctx.lineWidth = 2.0;
          ctx.stroke();

          // Tangent at turning point
          const turnX = ox;
          const turnY = oy - rTurn;
          ctx.fillStyle = SCALE[0];
          ctx.beginPath();
          ctx.arc(turnX, turnY, 3, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = hexAlpha(SCALE[0], 0.8);
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(turnX - 25, turnY);
          ctx.lineTo(turnX + 25, turnY);
          ctx.stroke();

          ctx.fillStyle = hexAlpha(T.text, 0.9);
          ctx.font = '7px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('TURNING DEPTH: sin(i) = 1.0', ox, turnY - 8);
          ctx.fillText('p = r_turn / v(r_turn)', ox, turnY + 14);

          ctx.fillStyle = hexAlpha(T.mute, 0.7);
          ctx.fillText('v(r) increases with depth', ox, oy - geomR + 12);
        });
        ring(ctx, T, f5cx, f5cy, f5r);
        cap(ctx, T, '5', 'SPHERICAL SNELL TURNING POINT (p = r sin i / v)', 640, f5cy + f5r + 18);

        // =====================================================================
        // PLATE FOOTER
        // =====================================================================
        drawFooter(
          ctx,
          T,
          'p = (r · sin i) / v(r) = const  ·  CMB DEPTH = 2,891 km  ·  P SHADOW = 104°–140°  ·  S SHADOW = 104°–180°',
          'PRELIMINARY REFERENCE EARTH MODEL (PREM) · DZIEWONSKI & ANDERSON (1981)'
        );
      }
    };
  }
};
