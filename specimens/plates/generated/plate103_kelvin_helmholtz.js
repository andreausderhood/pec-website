import {
  STAGE_W, STAGE_H, SCALE, SCALE_RGB, clearOrFillGround, ramp, hexAlpha,
  lerp, clamp, smooth01, createRng, put, cap, tag, drawHeader, drawFooter,
  leader, ring, clipCircle, drawStageIndicator
} from '../../plate-kit.js';

export const plate = {
  id: 'plate103',
  roman: 'CIII',
  latin: 'Fluctus kelvin-helmholtz',
  common: 'Kelvin–Helmholtz Instability — Stratified Shear-Layer Rolling Billows',
  category: 'Geodynamics',
  group: 'Water & Ice',
  process: 'Waves & Flow',
  language: 'Canvas 2D · Shear Vorticity',
  defaultNight: true,
  paramLabel: 'Velocity Shear ΔU',
  paramMin: 0.3,
  paramMax: 2.5,
  paramDefault: 1.25,
  description:
    'Stratified shear-flow instability where velocity disparity across a density interface overcomes buoyancy restoring forces (Ri < 1/4), rolling continuous laminar streamlines into periodic spiraling cat’s-eye billows.',
  story: {
    nature:
      'In high-altitude cirrus clouds, oceanic thermoclines, planetary atmospheres, and the solar corona, two parallel fluid strata often slide past each other at differing velocities. When velocity shear overcomes gravitational damping, microscopic interface ripples amplify exponentially into magnificent breaking wave trains known as Kelvin–Helmholtz billows or fluctus clouds.',
    physics:
      'Governed by the Taylor–Goldstein equation, stability depends upon the gradient Richardson number Ri = N² / (dU/dz)², where N is the Brunt–Väisälä buoyancy frequency and dU/dz is vertical shear. The Miles–Howard theorem proves that Ri < 0.25 is a strictly necessary condition for instability; below this threshold, vorticity sheets concentrate into periodic Stuart cat’s-eye vortex cores connected by strained braids.',
    design:
      'Dynamic fluid bands are parameterized via nonlinear vortex-sheet deformations and exact Stuart cat’s-eye streamfunctions. Designers can modulate velocity shear, Richardson stability, and billow count to generate undulating ribbons, hypnotic vortex roll-ups, and flowing meteorological textures across all palette states.'
  },
  assets: [
    { id: 'fig1', label: 'Stratified Shear Billows & Tracer Field', cx: 305, cy: 535, r: 245 },
    { id: 'fig2', label: 'Miles–Howard Ri < 0.25 Stability Diagram', cx: 745, cy: 215, r: 100 },
    { id: 'fig3', label: 'Four-Stage Temporal Vortex Life Cycle', cx: 745, cy: 452, r: 85 },
    { id: 'fig4', label: 'Vertical Shear U(z) & Stratification N²(z)', cx: 745, cy: 690, r: 85 },
    { id: 'fig5', label: 'Vorticity Sheet Rollup & Circulation Γ', cx: 745, cy: 905, r: 78 }
  ],
  sources:
    'Helmholtz (1868) Monatsber. K. Akad. Wiss.; Kelvin (1871) Phil. Mag.; Miles (1961) J. Fluid Mech.; Howard (1961) J. Fluid Mech.; Thorpe (1971) J. Fluid Mech.',

  create(seed) {
    const rng = createRng(seed);
    const NUM_PARTICLES = 640;
    const particles = new Float32Array(NUM_PARTICLES * 5); // x, y, layer, vx, vy

    for (let i = 0; i < NUM_PARTICLES; i++) {
      const idx = i * 5;
      particles[idx + 0] = rng() * STAGE_W;
      particles[idx + 1] = STAGE_H * 0.2 + rng() * STAGE_H * 0.6;
      particles[idx + 2] = rng(); // normalized density layer [0, 1]
      particles[idx + 3] = 0;
      particles[idx + 4] = 0;
    }

    // Precomputed ribbon offsets
    const NUM_RIBBONS = 32;
    const ribbonOffsets = new Float32Array(NUM_RIBBONS);
    for (let i = 0; i < NUM_RIBBONS; i++) {
      ribbonOffsets[i] = (i / (NUM_RIBBONS - 1) - 0.5) * 2; // -1 to +1
    }

    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        const shear = params.shear ?? (param ?? 1.25);
        const riNum = params.riNum ?? 0.12;
        const billowCount = Math.round(params.billows ?? 4);

        clearOrFillGround(ctx, T);

        // Core physics calculations
        const isUnstable = riNum < 0.25;
        const growthFactor = isUnstable ? Math.sqrt((0.25 - riNum) / 0.25) : 0;
        const billowAmp = (0.12 + 0.88 * growthFactor) * (shear / 1.5);
        const phase = time * shear * 0.55;

        // Velocity & displacement evaluation for stratified ribbons
        function evalField(x, y0, cx, cy, spanW) {
          const k = (billowCount * 2 * Math.PI) / spanW;
          const relX = x - cx;
          const theta = relX * k - phase;

          // Stuart vortex cat's-eye displacement
          const zNorm = (y0 - cy) / 120;
          const envelope = Math.exp(-0.5 * zNorm * zNorm);

          // Asymmetric breaking wave profile (forward lean in upper shear direction)
          const tilt = Math.tanh(zNorm) * 0.45;
          const thTilt = theta + tilt * Math.PI;

          const harmonic1 = Math.sin(thTilt);
          const harmonic2 = -0.32 * Math.sin(2 * thTilt + 0.35);
          const harmonic3 = 0.14 * Math.sin(3 * thTilt + 0.7);

          const curl = (harmonic1 + harmonic2 + harmonic3) * 64 * billowAmp * envelope;

          // Secondary spiral cusp inside the cores
          const coreDist = Math.abs((relX * k - phase + Math.PI) % (2 * Math.PI) - Math.PI);
          const spiralTwist = Math.exp(-coreDist * coreDist * 3.5) * Math.sin(theta * 2.2) * 18 * envelope;

          const y = y0 + curl + spiralTwist;
          return { y, envelope };
        }

        // =====================================================================
        // FULLSCREEN TEXTURE ONLY MODE
        // =====================================================================
        if (textureOnly) {
          const W = STAGE_W;
          const H = STAGE_H;
          const layers = 52;

          ctx.save();
          ctx.lineWidth = 1.2;

          for (let i = 0; i < layers; i++) {
            const frac = i / (layers - 1);
            const yBase = lerp(80, H - 80, frac);
            const col = ramp(frac, 0.75);

            ctx.beginPath();
            let started = false;

            for (let x = 0; x <= W; x += 6) {
              const { y } = evalField(x, yBase, W * 0.5, H * 0.5, W);
              if (!started) {
                ctx.moveTo(x, y);
                started = true;
              } else {
                ctx.lineTo(x, y);
              }
            }
            ctx.strokeStyle = col;
            ctx.stroke();
          }

          // Ambient Lagrangian particles
          for (let i = 0; i < NUM_PARTICLES; i++) {
            const idx = i * 5;
            let px = particles[idx + 0];
            let py = particles[idx + 1];
            const pLayer = particles[idx + 2];

            const zNorm = (py - H * 0.5) / 140;
            const u = (Math.tanh(zNorm) * shear * 1.8 + 0.2) * 1.5;
            const v = Math.cos((px / W) * billowCount * 2 * Math.PI - phase) * billowAmp * 0.9;

            px = (px + u + W) % W;
            py = clamp(py + v, 40, H - 40);

            particles[idx + 0] = px;
            particles[idx + 1] = py;

            ctx.fillStyle = ramp(pLayer, 0.6);
            ctx.fillRect(px - 1, py - 1, 2, 2);
          }

          ctx.restore();
          return;
        }

        // =====================================================================
        // PLATE FRAMEWORK: HEADER & FOOTER
        // =====================================================================
        drawHeader(ctx, T, plate.roman, 'SHEAR INSTABILITY · FLUID DYNAMICS');

        // =====================================================================
        // FIG 1: HERO STRATIFIED BILLOW SHEAR FIELD
        // =====================================================================
        const f1 = plate.assets[0];
        const cx1 = f1.cx;
        const cy1 = f1.cy;
        const r1 = f1.r;

        // Circular clipping frame for main fluid chamber
        clipCircle(ctx, cx1, cy1, r1, () => {
          // Subtle shear ground backdrop gradient
          const bgGrad = ctx.createLinearGradient(cx1, cy1 - r1, cx1, cy1 + r1);
          bgGrad.addColorStop(0, hexAlpha(SCALE[0], 0.22));
          bgGrad.addColorStop(0.5, hexAlpha(SCALE[2], 0.08));
          bgGrad.addColorStop(1, hexAlpha(SCALE[4], 0.24));
          ctx.fillStyle = bgGrad;
          ctx.fillRect(cx1 - r1, cy1 - r1, r1 * 2, r1 * 2);

          // Subtle horizontal gridlines indicating stratified laminar depths
          ctx.save();
          ctx.strokeStyle = hexAlpha(T.hair, 0.12);
          ctx.lineWidth = 0.5;
          for (let gy = cy1 - 200; gy <= cy1 + 200; gy += 40) {
            ctx.beginPath();
            ctx.moveTo(cx1 - r1, gy);
            ctx.lineTo(cx1 + r1, gy);
            ctx.stroke();
          }

          // Stratified continuous streamline ribbons
          const spanW = r1 * 2.1;
          for (let i = 0; i < NUM_RIBBONS; i++) {
            const frac = i / (NUM_RIBBONS - 1);
            const y0 = cy1 + ribbonOffsets[i] * (r1 * 0.78);
            const col = ramp(frac, 0.85);

            ctx.beginPath();
            let started = false;

            for (let x = cx1 - r1 - 10; x <= cx1 + r1 + 10; x += 4) {
              const { y } = evalField(x, y0, cx1, cy1, spanW);
              if (!started) {
                ctx.moveTo(x, y);
                started = true;
              } else {
                ctx.lineTo(x, y);
              }
            }

            ctx.strokeStyle = col;
            ctx.lineWidth = (i === Math.floor(NUM_RIBBONS / 2)) ? 2.0 : 0.85;
            ctx.stroke();
          }

          // Spiraling cat's-eye vortex core highlights
          const kWave = (billowCount * 2 * Math.PI) / spanW;
          for (let b = -1; b <= billowCount + 1; b++) {
            const coreX = cx1 + (b * (spanW / billowCount) + (phase / kWave)) % spanW - spanW * 0.5;
            if (coreX >= cx1 - r1 - 40 && coreX <= cx1 + r1 + 40) {
              const coreY = cy1;

              // Concentric spiral winding in core
              ctx.save();
              ctx.strokeStyle = hexAlpha(SCALE[1], 0.7);
              ctx.lineWidth = 1.0;
              ctx.beginPath();
              const turns = 2.4;
              const maxR = 28 * billowAmp;
              for (let a = 0; a < turns * Math.PI * 2; a += 0.12) {
                const sr = (a / (turns * Math.PI * 2)) * maxR;
                const sa = a + phase * 1.5;
                const sx = coreX + Math.cos(sa) * sr * 1.3;
                const sy = coreY + Math.sin(sa) * sr * 0.8;
                if (a === 0) ctx.moveTo(sx, sy);
                else ctx.lineTo(sx, sy);
              }
              ctx.stroke();

              // Central vortex eye core marker
              ctx.fillStyle = SCALE[0];
              ctx.beginPath();
              ctx.arc(coreX, coreY, Math.max(1, 2.5 * billowAmp), 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }

          // Lagrangian advected tracer particles
          for (let i = 0; i < NUM_PARTICLES; i++) {
            const idx = i * 5;
            let px = particles[idx + 0];
            let py = particles[idx + 1];
            const pLayer = particles[idx + 2];

            // Local velocity calculation
            const zNorm = (py - cy1) / 100;
            const u = Math.tanh(zNorm) * shear * 2.2;
            const v = Math.cos((px - cx1) * kWave - phase) * 1.6 * billowAmp;

            px = px + u;
            py = py + v;

            // Horizontal wrap relative to Fig 1
            if (px < cx1 - r1 - 20) px += spanW;
            if (px > cx1 + r1 + 20) px -= spanW;

            // Restrict vertical boundary drift
            py = clamp(py, cy1 - r1 * 0.88, cy1 + r1 * 0.88);

            particles[idx + 0] = px;
            particles[idx + 1] = py;

            const dSq = (px - cx1) * (px - cx1) + (py - cy1) * (py - cy1);
            if (dSq < r1 * r1) {
              const pAlpha = 0.45 + 0.45 * Math.sin(time * 3 + i);
              ctx.fillStyle = hexAlpha(ramp(pLayer, 1.0), pAlpha);
              ctx.fillRect(px - 1, py - 1, 2.2, 2.2);
            }
          }

          // Velocity shear vector arrows on left margin
          ctx.save();
          ctx.strokeStyle = hexAlpha(T.text, 0.55);
          ctx.fillStyle = hexAlpha(T.text, 0.55);
          ctx.lineWidth = 1.0;
          for (let ya = cy1 - 160; ya <= cy1 + 160; ya += 40) {
            const zVal = (ya - cy1) / 90;
            const arrLen = Math.tanh(zVal) * 32 * shear;
            const arrX = cx1 - r1 + 35;
            ctx.beginPath();
            ctx.moveTo(arrX, ya);
            ctx.lineTo(arrX + arrLen, ya);
            ctx.stroke();

            // Arrow head
            const sign = arrLen >= 0 ? 1 : -1;
            if (Math.abs(arrLen) > 4) {
              ctx.beginPath();
              ctx.moveTo(arrX + arrLen, ya);
              ctx.lineTo(arrX + arrLen - sign * 5, ya - 3);
              ctx.lineTo(arrX + arrLen - sign * 5, ya + 3);
              ctx.closePath();
              ctx.fill();
            }
          }
          ctx.restore();
        });

        ring(ctx, T, cx1, cy1, r1);
        cap(ctx, T, '1', 'STRATIFIED SHEAR BILLOWS & TRACER ROLLS', 40, 995);

        // Leader lines from Fig 1 features to Inset panels
        leader(ctx, T, cx1 + r1 * 0.75, cy1 - r1 * 0.62, 5, 645, 215);
        leader(ctx, T, cx1 + r1 * 0.95, cy1 - r1 * 0.18, 5, 660, 452);
        leader(ctx, T, cx1 + r1 * 0.88, cy1 + r1 * 0.45, 5, 660, 690);
        leader(ctx, T, cx1 + r1 * 0.55, cy1 + r1 * 0.82, 5, 667, 905);

        // =====================================================================
        // FIG 2: MILES–HOWARD STABILITY BOUNDARY (Ri < 0.25)
        // =====================================================================
        const f2 = plate.assets[1];
        clipCircle(ctx, f2.cx, f2.cy, f2.r, () => {
          const cx = f2.cx;
          const cy = f2.cy;
          const r = f2.r;

          // Background card
          ctx.fillStyle = T.card;
          ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

          // Axes
          const ox = cx - 55;
          const oy = cy + 45;
          const gw = 110;
          const gh = 90;

          ctx.strokeStyle = hexAlpha(T.hair, 0.4);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(ox, oy - gh);
          ctx.lineTo(ox, oy);
          ctx.lineTo(ox + gw, oy);
          ctx.stroke();

          // Ri_c = 0.25 horizontal threshold line
          const yCrit = oy - 0.25 * (gh / 0.45);
          ctx.strokeStyle = hexAlpha(SCALE[0], 0.6);
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(ox, yCrit);
          ctx.lineTo(ox + gw, yCrit);
          ctx.stroke();
          ctx.setLineDash([]);

          // Miles-Howard neutral curve: Ri(k) = k(1 - k) for shear layer
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          for (let k = 0; k <= 1.0; k += 0.04) {
            const riVal = Math.max(0, k * (1.0 - k));
            const px = ox + k * gw;
            const py = oy - riVal * (gh / 0.45);
            ctx.lineTo(px, py);
          }
          ctx.lineTo(ox + gw, oy);
          ctx.closePath();

          // Fill unstable regime
          ctx.fillStyle = hexAlpha(SCALE[1], 0.22);
          ctx.fill();
          ctx.strokeStyle = SCALE[1];
          ctx.lineWidth = 1.6;
          ctx.stroke();

          // Operating state point
          const opK = clamp(billowCount / 6, 0.15, 0.85);
          const opPx = ox + opK * gw;
          const opPy = oy - riNum * (gh / 0.45);

          // Pulse ring on current state
          const pulseR = 4 + 2 * Math.sin(time * 4);
          ctx.strokeStyle = isUnstable ? SCALE[0] : SCALE[3];
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(opPx, opPy, pulseR, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = isUnstable ? SCALE[0] : SCALE[3];
          ctx.beginPath();
          ctx.arc(opPx, opPy, 3, 0, Math.PI * 2);
          ctx.fill();

          // Legend labels
          put(ctx, T, 'Ri_c = 0.25', ox + gw - 35, yCrit - 4, { size: 7, fill: SCALE[0] });
          put(ctx, T, isUnstable ? 'UNSTABLE (BILLOWS)' : 'STABLE (LAMINAR)', cx - 50, cy - 65, {
            size: 8,
            fill: isUnstable ? SCALE[0] : SCALE[3],
            bold: true
          });
          put(ctx, T, `Ri = ${riNum.toFixed(2)}`, ox + 5, oy - gh + 12, { size: 7.5, fill: T.text });
        });
        ring(ctx, T, f2.cx, f2.cy, f2.r);
        cap(ctx, T, '2', 'MILES–HOWARD BOUNDARY', 640, f2.cy + f2.r + 18);

        // =====================================================================
        // FIG 3: FOUR-STAGE TEMPORAL LIFE CYCLE (t0 -> t3)
        // =====================================================================
        const f3 = plate.assets[2];
        clipCircle(ctx, f3.cx, f3.cy, f3.r, () => {
          const cx = f3.cx;
          const cy = f3.cy;
          const r = f3.r;

          ctx.fillStyle = T.card;
          ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

          const stages = [
            { label: 'I. INCIPIENT', yCenter: cy - 44, wave: 0 },
            { label: 'II. ASYMMETRIC CUSP', yCenter: cy - 14, wave: 1 },
            { label: 'III. VORTEX ROLL-UP', yCenter: cy + 18, wave: 2 },
            { label: 'IV. TURBULENT MIX', yCenter: cy + 48, wave: 3 }
          ];

          const wSpan = 110;
          stages.forEach((st, idx) => {
            const sy = st.yCenter;
            ctx.beginPath();
            let first = true;

            for (let dx = -wSpan * 0.5; dx <= wSpan * 0.5; dx += 2) {
              const xNorm = dx / (wSpan * 0.5);
              const th = xNorm * Math.PI * 2;
              let dy = 0;

              if (st.wave === 0) {
                // Linear sine
                dy = Math.sin(th) * 4;
              } else if (st.wave === 1) {
                // Asymmetric cusp
                dy = Math.sin(th + 0.4) * 7 - Math.sin(2 * th) * 2.5;
              } else if (st.wave === 2) {
                // Roll-up cat's eye spiral
                dy = Math.sin(th) * 9 - Math.cos(2 * th) * 4;
              } else {
                // Breakdown turbulence
                dy = (Math.sin(th * 2) * 5 + Math.sin(th * 5 + time * 3) * 2) * 0.8;
              }

              const px = cx + dx;
              const py = sy + dy;
              if (first) {
                ctx.moveTo(px, py);
                first = false;
              } else {
                ctx.lineTo(px, py);
              }
            }

            ctx.strokeStyle = ramp(idx / 3, 0.9);
            ctx.lineWidth = 1.2;
            ctx.stroke();

            put(ctx, T, st.label, cx - 60, sy - 8, { size: 6.5, fill: T.mute });
          });
        });
        ring(ctx, T, f3.cx, f3.cy, f3.r);
        cap(ctx, T, '3', 'LIFE CYCLE EVOLUTION', 640, f3.cy + f3.r + 18);

        // =====================================================================
        // FIG 4: VERTICAL SHEAR U(z) & BUOYANCY N²(z)
        // =====================================================================
        const f4 = plate.assets[3];
        clipCircle(ctx, f4.cx, f4.cy, f4.r, () => {
          const cx = f4.cx;
          const cy = f4.cy;
          const r = f4.r;

          ctx.fillStyle = T.card;
          ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

          // Center axis
          ctx.strokeStyle = hexAlpha(T.hair, 0.35);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx, cy - 60);
          ctx.lineTo(cx, cy + 60);
          ctx.moveTo(cx - 60, cy);
          ctx.lineTo(cx + 60, cy);
          ctx.stroke();

          // Curve 1: U(z) = U0 tanh(z/h)
          ctx.strokeStyle = SCALE[0];
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          for (let z = -55; z <= 55; z += 3) {
            const uVal = Math.tanh(z / 18) * 42 * (shear / 1.5);
            const px = cx + uVal;
            const py = cy - z; // z points upward
            if (z === -55) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();

          // Curve 2: N²(z) = sech²(z/h) buoyancy frequency peak
          ctx.strokeStyle = SCALE[2];
          ctx.lineWidth = 1.4;
          ctx.setLineDash([2, 2]);
          ctx.beginPath();
          for (let z = -55; z <= 55; z += 3) {
            const sech = 1 / Math.cosh(z / 18);
            const n2Val = (sech * sech) * 46;
            const px = cx + n2Val;
            const py = cy - z;
            if (z === -55) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
          ctx.setLineDash([]);

          // Annotations
          put(ctx, T, 'U(z) = ΔU tanh(z/h)', cx - 62, cy - 48, { size: 7, fill: SCALE[0] });
          put(ctx, T, 'N²(z) = sech²(z/h)', cx - 62, cy + 52, { size: 7, fill: SCALE[2] });
          put(ctx, T, 'INFLECTION: d²U/dz²=0', cx - 45, cy - 6, { size: 6.5, fill: T.mute });
        });
        ring(ctx, T, f4.cx, f4.cy, f4.r);
        cap(ctx, T, '4', 'SHEAR & STRATIFICATION', 640, f4.cy + f4.r + 18);

        // =====================================================================
        // FIG 5: VORTICITY SHEET ROLLUP & CIRCULATION Γ
        // =====================================================================
        const f5 = plate.assets[4];
        clipCircle(ctx, f5.cx, f5.cy, f5.r, () => {
          const cx = f5.cx;
          const cy = f5.cy;
          const r = f5.r;

          ctx.fillStyle = T.card;
          ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

          // Concentrated vortex core isocontours of omega_y
          for (let rad = 10; rad <= 48; rad += 9) {
            ctx.strokeStyle = hexAlpha(SCALE[1], 0.25 + (1 - rad / 50) * 0.6);
            ctx.lineWidth = 1.0;
            ctx.beginPath();
            ctx.ellipse(cx, cy, Math.max(0.5, rad * 1.25), Math.max(0.5, rad * 0.72), 0.25, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Circulation path ring with direction arrows: oint u dl = Gamma
          const circR = 40;
          ctx.strokeStyle = SCALE[0];
          ctx.lineWidth = 1.4;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(cx, cy, circR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          // Circulation direction arrowheads
          for (let a = 0; a < Math.PI * 2; a += Math.PI * 0.5) {
            const rotA = a + time * 1.2;
            const ax = cx + Math.cos(rotA) * circR;
            const ay = cy + Math.sin(rotA) * circR;
            const tanA = rotA + Math.PI * 0.5;

            ctx.fillStyle = SCALE[0];
            ctx.beginPath();
            ctx.moveTo(ax + Math.cos(tanA) * 5, ay + Math.sin(tanA) * 5);
            ctx.lineTo(ax - Math.cos(tanA - 0.5) * 4, ay - Math.sin(tanA - 0.5) * 4);
            ctx.lineTo(ax - Math.cos(tanA + 0.5) * 4, ay - Math.sin(tanA + 0.5) * 4);
            ctx.closePath();
            ctx.fill();
          }

          put(ctx, T, 'Γ = ∮ u · dl = ΔU · λ', cx - 48, cy - 50, { size: 7.5, fill: SCALE[0], bold: true });
          put(ctx, T, 'STUART CAT’S-EYE CORE', cx - 48, cy + 52, { size: 6.8, fill: T.mute });
        });
        ring(ctx, T, f5.cx, f5.cy, f5.r);
        cap(ctx, T, '5', 'VORTICITY CIRCULATION Γ', 640, f5.cy + f5.r + 18);

        // =====================================================================
        // FOOTER WITH VERIFIED EQUATION SUMMARY
        // =====================================================================
        drawFooter(
          ctx,
          T,
          'Ri = N² / (dU/dz)² < 0.25  ·  TAYLOR–GOLDSTEIN EIGENMODE  ·  STUART (1967)',
          'MILES–HOWARD CRITERION  ·  ATMOSPHERIC FLUCTUS'
        );
      }
    };
  }
};

export const facts = {
  domain: 'Fluid Dynamics · Stratified Geophysical Shear Flow',
  equation: 'Ri = N² / (dU/dz)² < 1/4',
  equationNote:
    'Miles–Howard criterion: density-stratified parallel shear flow is conditionally unstable if and only if the gradient Richardson number Ri drops below the critical threshold 0.25.',
  facts: [
    {
      key: 'RiThreshold',
      label: 'Critical Richardson Number',
      value: '0.25',
      status: 'verified',
      source: 'Miles (1961) JFM 10:496; Howard (1961) JFM 10:509'
    },
    {
      key: 'FastestMode',
      label: 'Most Unstable Wavenumber',
      value: 'k · δ ≈ 0.44',
      status: 'verified',
      source: 'Thorpe (1971) J. Fluid Mech. 46:299-319'
    },
    {
      key: 'Wavelength',
      label: 'Billow Wavelength Ratio',
      value: 'λ ≈ 7.5 · δ_ω',
      status: 'verified',
      source: 'Brown & Roshko (1974) J. Fluid Mech. 64:775-816'
    },
    {
      key: 'CloudGenus',
      label: 'WMO Cloud Atlas Feature',
      value: 'Fluctus (cirrus/altocumulus)',
      status: 'verified',
      source: 'World Meteorological Organization (2017) International Cloud Atlas'
    }
  ],
  params: [
    {
      id: 'shear',
      label: 'Velocity Shear ΔU',
      unit: 'm/s',
      min: 0.3,
      max: 2.5,
      default: 1.25,
      step: 0.05
    },
    {
      id: 'riNum',
      label: 'Richardson Number Ri',
      unit: 'dimensionless',
      min: 0.04,
      max: 0.40,
      default: 0.12,
      step: 0.01
    },
    {
      id: 'billows',
      label: 'Billow Wave Count',
      unit: 'crests',
      min: 2,
      max: 6,
      default: 4,
      step: 1
    }
  ]
};
