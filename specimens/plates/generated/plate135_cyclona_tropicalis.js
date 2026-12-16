import {
  STAGE_W, STAGE_H, SCALE, SCALE_RGB, clearOrFillGround, ramp, hexAlpha,
  lerp, clamp, smooth01, createRng, put, cap, tag, drawHeader, drawFooter,
  leader, ring, clipCircle, drawStageIndicator
} from '../../plate-kit.js';

export const plate = {
  id: 'plate135',
  roman: 'CXXXV',
  latin: 'Cyclona tropicalis',
  common: 'Tropical Cyclone — Eyewall Spiral Rainbands & Carnot Heat Engine',
  category: 'Atmospheric Physics',
  group: 'Earth, Sky & Cosmos',
  process: 'Waves & Flow',
  language: 'Canvas 2D · Vortex Atmos',
  defaultNight: true,
  paramLabel: 'Peak Wind (kt)',
  paramMin: 65,
  paramMax: 165,
  paramDefault: 120,
  description: 'Self-organizing geophysical heat engine driven by sea-surface enthalpy flux, radial boundary-layer convergence, angular-momentum conservation, and anticyclonic tropopause venting.',
  story: {
    nature: 'Born over tropical waters exceeding 26.5 °C, a mature tropical cyclone is Earth’s most devastatingly elegant macro-vortex. Moisture evaporated from the agitated oceanic boundary layer feeds explosive deep convective towers that merge into an annulus of extreme ascent: the eyewall. Trapped at the core lies the eye—a warm, descending, eerily serene column framed by a stadium of sheared clouds, while spiral rainbands stretch hundreds of kilometers outward like golden-ratio arms wrapping around a gravitational sink.',
    physics: 'Kerry Emanuel formalized the tropical cyclone as a finite-amplitude, moist Carnot heat engine operating between a warm sea-surface temperature Ts (~300 K) and the frigid tropical tropopause outflow To (~200 K). Surface air spirals inward under an intense radial pressure gradient, acquiring latent heat at constant temperature, expands adiabatically upward through the tilted eyewall, rejects enthalpy radiatively into space at the tropopause canopy, and descends in distant environmental subsidence.',
    design: 'For computational visualization, the cyclone offers an archetype of dual-circulation fluid topology: rapid cyclonic vorticity at the oceanic surface coupled to divergent anticyclonic shear aloft. Its logarithmic spiral bands r = r0 exp(b theta) can be rendered via advecting Lagrangian streamline particles, layered multi-stop radial luminance, and Kelvin-Helmholtz eyewall mesovortices, providing generative artists with a breathtaking model of kinetic power and equilibrium.'
  },
  assets: [
    { id: 'fig1', label: 'Primary Vortex & Eyewall Rainbands', cx: 305, cy: 535, r: 245 },
    { id: 'fig2', label: 'Axisymmetric Cross-Section & Overturning', cx: 745, cy: 215, r: 100 },
    { id: 'fig3', label: 'Holland Radial Wind & Pressure Profile', cx: 745, cy: 452, r: 85 },
    { id: 'fig4', label: 'Saffir–Simpson Energetics Scale', cx: 745, cy: 690, r: 85 },
    { id: 'fig5', label: 'Carnot Maximum Potential Intensity (MPI)', cx: 745, cy: 905, r: 78 }
  ],
  sources: 'Emanuel (1986, 1991) J. Atmos. Sci.; Holland (1980) Mon. Weather Rev.; Willoughby et al. (1982) J. Atmos. Sci.',

  create(seed) {
    const rng = createRng(seed);

    // Precompute streamline particle seeds for Fig 1
    const PARTICLE_COUNT = 380;
    const particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        arm: i % 4,
        tOffset: rng(),
        radialBase: Math.pow(rng(), 1.5),
        speedMult: 0.6 + rng() * 0.8,
        drift: (rng() - 0.5) * 0.18,
        size: 1.2 + rng() * 2.2,
        alphaOffset: 0.3 + rng() * 0.7
      });
    }

    // Precompute mesovortices around eyewall
    const MESO_COUNT = 5;
    const mesoVortices = [];
    for (let m = 0; m < MESO_COUNT; m++) {
      mesoVortices.push({
        phase: (m / MESO_COUNT) * Math.PI * 2,
        rJitter: 0.95 + rng() * 0.1,
        amp: 2.5 + rng() * 3
      });
    }

    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        const windKt = params.windKt ?? param ?? 120;
        const eyeR = params.eyeR ?? 32;
        const spiralArms = Math.round(params.spiral ?? 4);

        clearOrFillGround(ctx, T);

        // Normalized parameters
        const windNorm = clamp((windKt - 65) / 100, 0, 1);
        const rmwPx = lerp(22, 60, (eyeR - 15) / 60); // Radius of maximum wind in px
        const rotSpeed = 0.55 + windNorm * 0.95;

        // --- FULL TEXTURE MODE ---
        if (textureOnly) {
          ctx.save();
          const cx = STAGE_W / 2;
          const cy = STAGE_H / 2;
          const maxR = Math.hypot(STAGE_W, STAGE_H) * 0.55;

          // Background deep oceanic eddy
          const bgGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, maxR);
          bgGrad.addColorStop(0, hexAlpha(SCALE[4], 0.25));
          bgGrad.addColorStop(0.35, hexAlpha(SCALE[3], 0.15));
          bgGrad.addColorStop(0.7, hexAlpha(SCALE[2], 0.08));
          bgGrad.addColorStop(1, hexAlpha(SCALE[0], 0.02));
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, STAGE_W, STAGE_H);

          drawCycloneField(ctx, T, cx, cy, maxR, spiralArms, time * rotSpeed, rmwPx * 1.6, windNorm, particles, mesoVortices, true);
          ctx.restore();
          return;
        }

        // --- STANDARD MONOGRAPH MODE ---
        drawHeader(ctx, T, plate.roman, 'TROPICAL CYCLONE · CARNOT HEAT ENGINE');

        // Leader Lines connecting Fig 1 to insets
        leader(ctx, T, 305 + rmwPx * 1.1, 535 - rmwPx * 0.8, 6, 645, 215);
        leader(ctx, T, 305 + rmwPx * 1.7, 535, 6, 645, 452);
        leader(ctx, T, 305 + 175, 535 + 80, 6, 645, 690);
        leader(ctx, T, 305 - 120, 535 + 180, 6, 645, 905);

        // ==========================================
        // FIG 1: Hero Cyclone Satellite View
        // ==========================================
        const fig1 = plate.assets[0];
        ctx.save();
        ctx.beginPath();
        ctx.arc(fig1.cx, fig1.cy, fig1.r, 0, Math.PI * 2);
        ctx.clip();

        // Oceanic deep background glow
        const oceanGrad = ctx.createRadialGradient(fig1.cx, fig1.cy, 5, fig1.cx, fig1.cy, fig1.r);
        oceanGrad.addColorStop(0, hexAlpha(SCALE[4], 0.45));
        oceanGrad.addColorStop(0.2, hexAlpha(SCALE[3], 0.28));
        oceanGrad.addColorStop(0.65, hexAlpha(SCALE[2], 0.12));
        oceanGrad.addColorStop(1, hexAlpha(SCALE[0], 0.03));
        ctx.fillStyle = oceanGrad;
        ctx.fillRect(fig1.cx - fig1.r, fig1.cy - fig1.r, fig1.r * 2, fig1.r * 2);

        // Core vortex rendering
        drawCycloneField(ctx, T, fig1.cx, fig1.cy, fig1.r, spiralArms, time * rotSpeed, rmwPx, windNorm, particles, mesoVortices, false);

        ctx.restore();
        ring(ctx, T, fig1.cx, fig1.cy, fig1.r);

        // Eyewall stadium callout badge
        ctx.save();
        ctx.font = '500 9px monospace';
        ctx.fillStyle = hexAlpha(T.text, 0.75);
        ctx.fillText(`RMW: ${eyeR.toFixed(0)} km | V_max: ${windKt.toFixed(0)} kt`, fig1.cx - 75, fig1.cy + fig1.r - 18);
        ctx.restore();

        cap(ctx, T, '1', 'CYCLONE STRUCTURE · EYEWALL, SPIRAL RAINBANDS & ANTICYCLONIC CANOPY', 40, 795);

        // ==========================================
        // FIG 2: Axisymmetric Vertical Cross-Section
        // ==========================================
        const fig2 = plate.assets[1];
        clipCircle(ctx, fig2.cx, fig2.cy, fig2.r, () => {
          drawCrossSection(ctx, T, fig2.cx, fig2.cy, fig2.r, time, rmwPx, windNorm);
        });
        ring(ctx, T, fig2.cx, fig2.cy, fig2.r);
        cap(ctx, T, '2', 'VERTICAL OVERTURNING & CARNOT TILT', 645, fig2.cy + fig2.r + 18);

        // ==========================================
        // FIG 3: Holland Radial Wind & Pressure Profile
        // ==========================================
        const fig3 = plate.assets[2];
        clipCircle(ctx, fig3.cx, fig3.cy, fig3.r, () => {
          drawHollandProfile(ctx, T, fig3.cx, fig3.cy, fig3.r, time, rmwPx, windKt);
        });
        ring(ctx, T, fig3.cx, fig3.cy, fig3.r);
        cap(ctx, T, '3', 'HOLLAND RADIAL WIND & PRESSURE', 645, fig3.cy + fig3.r + 18);

        // ==========================================
        // FIG 4: Saffir–Simpson Energetics Scale
        // ==========================================
        const fig4 = plate.assets[3];
        clipCircle(ctx, fig4.cx, fig4.cy, fig4.r, () => {
          drawSaffirSimpson(ctx, T, fig4.cx, fig4.cy, fig4.r, time, windKt);
        });
        ring(ctx, T, fig4.cx, fig4.cy, fig4.r);
        cap(ctx, T, '4', 'SAFFIR–SIMPSON PRESSURE & SURGE', 645, fig4.cy + fig4.r + 18);

        // ==========================================
        // FIG 5: Carnot Maximum Potential Intensity (MPI)
        // ==========================================
        const fig5 = plate.assets[4];
        clipCircle(ctx, fig5.cx, fig5.cy, fig5.r, () => {
          drawCarnotMPI(ctx, T, fig5.cx, fig5.cy, fig5.r, time, windNorm);
        });
        ring(ctx, T, fig5.cx, fig5.cy, fig5.r);
        cap(ctx, T, '5', 'THERMODYNAMIC CARNOT EFFICIENCY', 645, fig5.cy + fig5.r + 18);

        // Footer verified summary
        drawFooter(
          ctx,
          T,
          '∂M/∂t = -u(∂M/∂r) + F_θ · CARNOT EFFICIENCY ε = (T_sea - T_outflow) / T_sea ≈ 33%',
          'SCALE: 1:3,500,000 · ARCHIVE MONOGRAPH DEPT. ATMOSPHERIC DYNAMICS'
        );
      }
    };
  }
};

// =========================================================================
// HELPER DRAW FUNCTIONS
// =========================================================================

function drawCycloneField(ctx, T, cx, cy, maxR, arms, t, rmw, windNorm, particles, mesoVortices, isTexture) {
  const basePitch = 0.22; // Logarithmic spiral pitch b
  const numArms = Math.max(2, Math.min(6, arms));

  // 1. Dense diffuse outer cirrus shield / anticyclonic outflow streaks
  ctx.save();
  const cirrusCount = isTexture ? 54 : 36;
  ctx.lineWidth = 1.0;
  for (let c = 0; c < cirrusCount; c++) {
    const angle0 = (c / cirrusCount) * Math.PI * 2 - t * 0.18; // anticyclonic outward rotation
    const rStart = rmw * 1.6 + (c % 5) * 14;
    const rEnd = maxR * (0.85 + 0.15 * Math.sin(c * 2.1 + t));
    const sweep = 1.2 + 0.4 * Math.cos(c * 3.3);

    ctx.beginPath();
    for (let step = 0; step <= 24; step++) {
      const frac = step / 24;
      const currR = lerp(rStart, rEnd, frac);
      // Anticyclonic bending (clockwise vs counterclockwise)
      const currTheta = angle0 - frac * sweep;
      const px = cx + Math.cos(currTheta) * currR;
      const py = cy + Math.sin(currTheta) * currR;
      if (step === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    const cirrusAlpha = 0.08 + 0.12 * Math.sin(c + t * 0.4);
    ctx.strokeStyle = hexAlpha(SCALE[1], cirrusAlpha);
    ctx.stroke();
  }
  ctx.restore();

  // 2. Logarithmic Spiral Rainbands (Convective Cores)
  ctx.save();
  for (let a = 0; a < numArms; a++) {
    const armPhase = (a / numArms) * Math.PI * 2;
    const bandSegments = isTexture ? 40 : 32;

    // Outer diffuse feeder band
    ctx.beginPath();
    for (let s = 0; s <= bandSegments; s++) {
      const f = s / bandSegments;
      const theta = armPhase + f * Math.PI * 3.8 + t * 0.85;
      const rad = rmw * Math.exp(basePitch * (f * Math.PI * 3.8));
      if (rad > maxR * 1.05) break;

      const px = cx + Math.cos(theta) * rad;
      const py = cy + Math.sin(theta) * rad;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.lineWidth = 8.5 * (1 + windNorm * 0.6);
    ctx.lineCap = 'round';
    ctx.strokeStyle = hexAlpha(SCALE[2], 0.22);
    ctx.stroke();

    // Inner bright convective core of the rainband
    ctx.beginPath();
    for (let s = 0; s <= bandSegments; s++) {
      const f = s / bandSegments;
      const theta = armPhase + f * Math.PI * 3.8 + t * 0.85;
      const rad = rmw * Math.exp(basePitch * (f * Math.PI * 3.8));
      if (rad > maxR * 1.05) break;

      const px = cx + Math.cos(theta) * rad;
      const py = cy + Math.sin(theta) * rad;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.lineWidth = 2.2 * (1 + windNorm * 0.4);
    ctx.strokeStyle = hexAlpha(SCALE[0], 0.65);
    ctx.stroke();
  }
  ctx.restore();

  // 3. Advecting Cloud Streaks / Lagrangian Filaments
  ctx.save();
  const activeParticles = isTexture ? particles : particles.slice(0, 240);
  for (let i = 0; i < activeParticles.length; i++) {
    const p = activeParticles[i];
    const armPhase = (p.arm / numArms) * Math.PI * 2;
    const lifetime = (p.tOffset + t * 0.35 * p.speedMult) % 1.0;
    const spiralFrac = 1.0 - lifetime; // spirals inward toward eyewall
    const thetaTotal = armPhase + spiralFrac * Math.PI * 3.4 + t * 0.85 + p.drift;
    const rad = rmw * 0.95 + (maxR * 0.9 - rmw * 0.95) * Math.pow(spiralFrac, 1.4);

    const px = cx + Math.cos(thetaTotal) * rad;
    const py = cy + Math.sin(thetaTotal) * rad;

    const streakLen = 4 + (1 - spiralFrac) * 12 * (1 + windNorm);
    const tangAngle = thetaTotal + Math.PI * 0.5 - basePitch;
    const x2 = px - Math.cos(tangAngle) * streakLen;
    const y2 = py - Math.sin(tangAngle) * streakLen;

    const alpha = (0.2 + 0.6 * Math.sin(spiralFrac * Math.PI)) * p.alphaOffset;
    ctx.lineWidth = p.size;
    ctx.strokeStyle = hexAlpha(SCALE[p.arm % 4], alpha * (0.5 + 0.5 * windNorm));
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.restore();

  // 4. Luminous Eyewall Ring & Stadium Cloud Top
  ctx.save();
  const eyewallWidth = Math.max(8, rmw * 0.38);
  const ringGrad = ctx.createRadialGradient(cx, cy, rmw - eyewallWidth * 0.5, cx, cy, rmw + eyewallWidth * 1.2);
  ringGrad.addColorStop(0, hexAlpha(SCALE[4], 0.05));
  ringGrad.addColorStop(0.35, hexAlpha(SCALE[0], 0.85));
  ringGrad.addColorStop(0.65, hexAlpha(SCALE[1], 0.65));
  ringGrad.addColorStop(1, hexAlpha(SCALE[2], 0.0));

  ctx.fillStyle = ringGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, rmw + eyewallWidth * 1.2, 0, Math.PI * 2);
  ctx.fill();

  // Eyewall polygonal mesovortices (Kelvin-Helmholtz waves)
  ctx.beginPath();
  const mesoNodes = 90;
  for (let n = 0; n <= mesoNodes; n++) {
    const ang = (n / mesoNodes) * Math.PI * 2;
    let waveR = rmw;
    for (let m = 0; m < mesoVortices.length; m++) {
      const mv = mesoVortices[m];
      waveR += Math.sin(ang * mesoVortices.length + mv.phase + t * 2.2) * (mv.amp * (0.8 + 0.5 * windNorm));
    }
    const x = cx + Math.cos(ang) * waveR;
    const y = cy + Math.sin(ang) * waveR;
    if (n === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = hexAlpha(SCALE[0], 0.9);
  ctx.stroke();
  ctx.restore();

  // 5. Calm Eye: Deep Subsidence Core & Stadium Shadow
  ctx.save();
  const eyeInteriorGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rmw * 0.9);
  eyeInteriorGrad.addColorStop(0, hexAlpha(T.ground ?? '#070b12', 0.95));
  eyeInteriorGrad.addColorStop(0.7, hexAlpha(SCALE[4], 0.45));
  eyeInteriorGrad.addColorStop(1, hexAlpha(SCALE[3], 0.15));

  ctx.fillStyle = eyeInteriorGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, rmw * 0.92, 0, Math.PI * 2);
  ctx.fill();

  // Stadium shadow on the poleward side (optical depth)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx + rmw * 0.18, cy + rmw * 0.18, Math.max(0.5, rmw * 0.65), Math.max(0.5, rmw * 0.45), Math.PI * 0.25, 0, Math.PI * 2);
  ctx.fillStyle = hexAlpha(T.ground ?? '#000000', 0.55);
  ctx.fill();
  ctx.restore();

  // Central hub low-level swirl
  ctx.strokeStyle = hexAlpha(SCALE[0], 0.35);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(2, rmw * 0.28), 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(1, rmw * 0.12), 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawCrossSection(ctx, T, cx, cy, r, time, rmwPx, windNorm) {
  // Axisymmetric vertical slice from center (left) to 250km radius (right)
  const left = cx - r + 16;
  const right = cx + r - 12;
  const bottom = cy + r - 20; // Sea surface (z = 0)
  const top = cy - r + 24;    // Tropopause (~16 km)

  const w = right - left;
  const h = bottom - top;

  // Sea Surface Line
  ctx.strokeStyle = hexAlpha(SCALE[4], 0.5);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(left, bottom);
  ctx.lineTo(right, bottom);
  ctx.stroke();

  // Tropopause Inversion Boundary (z ~ 16 km)
  ctx.strokeStyle = hexAlpha(T.mute, 0.4);
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(left, top);
  ctx.lineTo(right, top);
  ctx.stroke();
  ctx.setLineDash([]);

  // Axis of rotation (Center of eye)
  ctx.strokeStyle = hexAlpha(T.hair, 0.5);
  ctx.beginPath();
  ctx.moveTo(left, top - 6);
  ctx.lineTo(left, bottom + 6);
  ctx.stroke();

  // Eyewall cross-section: upward & outward tilting convective plume
  const eyeWidth = (w * 0.22) * (rmwPx / 40);
  const eyeWallOutward = w * 0.18; // Stadium tilt slope

  // Draw convective cloud silhouette
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(left + eyeWidth, bottom);
  // eyewall outer curve to tropopause
  ctx.quadraticCurveTo(
    left + eyeWidth + eyeWallOutward * 0.6, bottom - h * 0.6,
    left + eyeWidth + eyeWallOutward + w * 0.35, top
  );
  // cirrus outflow shelf along tropopause
  ctx.lineTo(right, top + 4);
  ctx.lineTo(right, top + 22);
  ctx.quadraticCurveTo(
    left + eyeWidth + eyeWallOutward + w * 0.15, top + 35,
    left + eyeWidth + eyeWallOutward * 0.8 + 25, bottom
  );
  ctx.closePath();

  const cloudGrad = ctx.createLinearGradient(left, bottom, left + eyeWidth, top);
  cloudGrad.addColorStop(0, hexAlpha(SCALE[2], 0.35));
  cloudGrad.addColorStop(0.5, hexAlpha(SCALE[1], 0.5));
  cloudGrad.addColorStop(1, hexAlpha(SCALE[0], 0.2));
  ctx.fillStyle = cloudGrad;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = hexAlpha(SCALE[0], 0.7);
  ctx.stroke();
  ctx.restore();

  // Animated streamline arrows:
  // Inflow at sea surface
  const inPhase = (time * 1.5) % 1.0;
  for (let k = 0; k < 3; k++) {
    const f = (inPhase + k / 3) % 1.0;
    const ax = lerp(right - 10, left + eyeWidth + 10, f);
    ctx.fillStyle = hexAlpha(SCALE[3], 0.85);
    ctx.beginPath();
    ctx.arc(ax, bottom - 4, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rapid Eyewall Updraft
  const upPhase = (time * 2.2) % 1.0;
  for (let k = 0; k < 4; k++) {
    const f = (upPhase + k / 4) % 1.0;
    const ux = lerp(left + eyeWidth + 4, left + eyeWidth + eyeWallOutward + 14, f);
    const uy = lerp(bottom - 6, top + 8, f);
    ctx.fillStyle = hexAlpha(SCALE[0], 0.95);
    ctx.beginPath();
    ctx.arc(ux, uy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gentle Eye Subsidence (descending warm core)
  const subPhase = (time * 0.6) % 1.0;
  const sx = left + eyeWidth * 0.45;
  const sy = lerp(top + 15, bottom - 15, subPhase);
  ctx.fillStyle = hexAlpha(SCALE[4], 0.8);
  ctx.beginPath();
  ctx.moveTo(sx, sy + 3);
  ctx.lineTo(sx - 3, sy - 3);
  ctx.lineTo(sx + 3, sy - 3);
  ctx.closePath();
  ctx.fill();

  // Outflow at tropopause
  const outPhase = (time * 1.2) % 1.0;
  for (let k = 0; k < 3; k++) {
    const f = (outPhase + k / 3) % 1.0;
    const ox = lerp(left + eyeWidth + eyeWallOutward + 10, right - 8, f);
    ctx.fillStyle = hexAlpha(SCALE[1], 0.8);
    ctx.beginPath();
    ctx.arc(ox, top + 7, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Micro-annotations
  ctx.save();
  ctx.font = '600 7.5px monospace';
  ctx.fillStyle = hexAlpha(T.text, 0.75);
  ctx.fillText('EYE', left + 4, bottom - 8);
  ctx.fillText('16 km', left + 3, top + 10);
  ctx.fillText('OUTFLOW', right - 46, top + 16);
  ctx.fillText('SEA INFLOW', right - 55, bottom - 6);
  ctx.restore();
}

function drawHollandProfile(ctx, T, cx, cy, r, time, rmwPx, windKt) {
  // Holland (1980) Wind & Pressure Profile:
  // V(r) = sqrt( (B/rho) * (RMW/r)^B * (P_n - P_c) * exp(-(RMW/r)^B) + (r*f/2)^2 ) - r*f/2
  const left = cx - r + 18;
  const right = cx + r - 15;
  const bottom = cy + r - 22;
  const top = cy - r + 24;

  const w = right - left;
  const h = bottom - top;

  // Axes
  ctx.strokeStyle = hexAlpha(T.hair, 0.6);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(left, top);
  ctx.lineTo(left, bottom);
  ctx.lineTo(right, bottom);
  ctx.stroke();

  // Grid tick markers
  ctx.strokeStyle = hexAlpha(T.hair, 0.2);
  ctx.beginPath();
  ctx.moveTo(left, bottom - h * 0.5);
  ctx.lineTo(right, bottom - h * 0.5);
  ctx.stroke();

  const rmwFrac = 0.28;
  const rmwX = left + w * rmwFrac;

  // Vertical guideline for RMW
  ctx.strokeStyle = hexAlpha(SCALE[0], 0.35);
  ctx.setLineDash([2, 3]);
  ctx.beginPath();
  ctx.moveTo(rmwX, top);
  ctx.lineTo(rmwX, bottom);
  ctx.stroke();
  ctx.setLineDash([]);

  // Plot Holland Wind Profile V(r) [Cyan / Primary Scale]
  ctx.beginPath();
  for (let step = 0; step <= 50; step++) {
    const frac = step / 50;
    const rx = left + frac * w;
    const rVal = Math.max(0.01, frac / rmwFrac); // r / RMW

    // Holland wind curve approximation:
    // v/vmax ~ sqrt( (1/rVal)^B * exp(1 - (1/rVal)^B) )
    const B = 1.45;
    const invR = 1 / rVal;
    const windShape = Math.sqrt(Math.pow(invR, B) * Math.exp(1 - Math.pow(invR, B)));
    const vy = bottom - clamp(windShape, 0, 1) * (h * 0.85);

    if (step === 0) ctx.moveTo(rx, vy);
    else ctx.lineTo(rx, vy);
  }
  ctx.strokeStyle = SCALE[0];
  ctx.lineWidth = 2;
  ctx.stroke();

  // Plot Central Pressure Profile P(r) [Amber / Scale 3]
  ctx.beginPath();
  for (let step = 0; step <= 50; step++) {
    const frac = step / 50;
    const rx = left + frac * w;
    const rVal = Math.max(0.01, frac / rmwFrac);
    const B = 1.45;
    const pFrac = Math.exp(-Math.pow(1 / rVal, B)); // 0 at center, 1 at ambient
    const py = bottom - (0.2 + pFrac * 0.75) * h;

    if (step === 0) ctx.moveTo(rx, py);
    else ctx.lineTo(rx, py);
  }
  ctx.strokeStyle = SCALE[3];
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Labels
  ctx.save();
  ctx.font = '600 7.5px monospace';
  ctx.fillStyle = SCALE[0];
  ctx.fillText('V_max', rmwX + 3, top + 14);

  ctx.fillStyle = SCALE[3];
  ctx.fillText('P(r) hPa', right - 42, bottom - h * 0.82);

  ctx.fillStyle = hexAlpha(T.text, 0.7);
  ctx.fillText('RMW', rmwX - 10, bottom + 12);
  ctx.fillText('Radius (km) →', left + w * 0.45, bottom + 12);
  ctx.restore();
}

function drawSaffirSimpson(ctx, T, cx, cy, r, time, windKt) {
  // Saffir–Simpson Categories 1 through 5 with central pressure & surge bar
  const cats = [
    { cat: 'Cat 1', kt: '64–82', p: '980 hPa', surge: '1.5 m', thresh: 82 },
    { cat: 'Cat 2', kt: '83–95', p: '965 hPa', surge: '2.5 m', thresh: 95 },
    { cat: 'Cat 3', kt: '96–112', p: '945 hPa', surge: '3.8 m', thresh: 112 },
    { cat: 'Cat 4', kt: '113–136', p: '920 hPa', surge: '5.5 m', thresh: 136 },
    { cat: 'Cat 5', kt: '≥137', p: '<920 hPa', surge: '>5.5 m', thresh: 999 }
  ];

  const left = cx - r + 15;
  const right = cx + r - 15;
  const top = cy - r + 22;
  const rowH = (r * 2 - 38) / 5;

  ctx.save();
  for (let i = 0; i < cats.length; i++) {
    const c = cats[i];
    const y = top + i * rowH;
    const isCurrent = (i === 0 && windKt < 83) ||
      (i === 1 && windKt >= 83 && windKt < 96) ||
      (i === 2 && windKt >= 96 && windKt < 113) ||
      (i === 3 && windKt >= 113 && windKt < 137) ||
      (i === 4 && windKt >= 137);

    // Row bar background
    if (isCurrent) {
      ctx.fillStyle = hexAlpha(SCALE[i % 5], 0.22);
      ctx.fillRect(left, y, right - left, rowH - 3);

      // Active indicator pulse
      const pulse = 0.5 + 0.5 * Math.sin(time * 4);
      ctx.fillStyle = hexAlpha(SCALE[i % 5], pulse);
      ctx.fillRect(left, y, 3.5, rowH - 3);
    } else {
      ctx.fillStyle = hexAlpha(T.hair, 0.08);
      ctx.fillRect(left, y, right - left, rowH - 3);
    }

    ctx.font = isCurrent ? '700 8.5px monospace' : '500 7.5px monospace';
    ctx.fillStyle = isCurrent ? SCALE[i % 5] : hexAlpha(T.text, 0.7);
    ctx.fillText(c.cat, left + 8, y + rowH * 0.62);

    ctx.font = '500 7px monospace';
    ctx.fillStyle = hexAlpha(T.text, 0.6);
    ctx.fillText(`${c.kt} kt`, left + 45, y + rowH * 0.62);

    ctx.fillText(c.p, right - 46, y + rowH * 0.62);
  }
  ctx.restore();
}

function drawCarnotMPI(ctx, T, cx, cy, r, time, windNorm) {
  // Carnot Efficiency & Maximum Potential Intensity vs SST (24 to 32 °C)
  const left = cx - r + 20;
  const right = cx + r - 15;
  const bottom = cy + r - 22;
  const top = cy - r + 25;

  const w = right - left;
  const h = bottom - top;

  // Coordinate frame
  ctx.strokeStyle = hexAlpha(T.hair, 0.6);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(left, top);
  ctx.lineTo(left, bottom);
  ctx.lineTo(right, bottom);
  ctx.stroke();

  // Emanuel threshold: SST = 26.5 °C (approx 31% along x-axis from 24 to 32)
  const sstThreshX = left + w * ((26.5 - 24) / 8);
  ctx.strokeStyle = hexAlpha(SCALE[4], 0.4);
  ctx.setLineDash([2, 2]);
  ctx.beginPath();
  ctx.moveTo(sstThreshX, top);
  ctx.lineTo(sstThreshX, bottom);
  ctx.stroke();
  ctx.setLineDash([]);

  // Plot MPI Curve: V_max_potential = f(SST)
  // Below 26.5, near zero; above 26.5 rises nonlinearly
  ctx.beginPath();
  for (let s = 0; s <= 40; s++) {
    const frac = s / 40;
    const sst = 24 + frac * 8;
    const sx = left + frac * w;

    let mpiKt = 0;
    if (sst > 26.0) {
      mpiKt = Math.pow((sst - 26.0) / 6.0, 0.75) * 165;
    }
    const sy = bottom - (mpiKt / 180) * h;

    if (s === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.strokeStyle = SCALE[2];
  ctx.lineWidth = 2;
  ctx.stroke();

  // Dynamic animated operating point based on current slider
  const currSST = lerp(27.0, 31.5, windNorm);
  const currFrac = (currSST - 24) / 8;
  const opX = left + currFrac * w;
  const opMpiKt = Math.pow((currSST - 26.0) / 6.0, 0.75) * 165;
  const opY = bottom - (opMpiKt / 180) * h;

  ctx.fillStyle = SCALE[0];
  ctx.beginPath();
  ctx.arc(opX, opY, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.font = '600 7px monospace';
  ctx.fillStyle = hexAlpha(T.text, 0.85);
  ctx.fillText('26.5°C', sstThreshX - 12, top + 10);
  ctx.fillText('V_mpi (kt)', left + 3, top + 8);
  ctx.fillText('24°C', left, bottom + 12);
  ctx.fillText('SST → 32°C', right - 48, bottom + 12);
  ctx.restore();
}

export const facts = {
  domain: 'Atmospheric Physics & Geophysical Fluid Dynamics',
  equation: 'V_max^2 ≈ (C_k / C_D) · [(T_s - T_o) / T_o] · (k_s^* - k_b)',
  equationNote: 'Emanuel maximum potential intensity (MPI) relating enthalpy exchange coefficient ratio, thermodynamic Carnot efficiency, and air-sea thermodynamic disequilibrium.',
  facts: [
    {
      key: 'Minimum Central Pressure',
      label: 'Tip (1979) Record',
      value: '870 hPa',
      status: 'verified',
      source: 'Dunnavan & Diercks (1980) Mon. Weather Rev.'
    },
    {
      key: 'SST Genesis Threshold',
      label: 'Palmén Threshold',
      value: '26.5 °C (79.7 °F)',
      status: 'verified',
      source: 'Palmén (1948) Geophysica'
    },
    {
      key: 'Carnot Heat Engine Efficiency',
      label: 'Tropopause Temperature Ratio',
      value: '≈ 33.3% (ΔT ~ 100 K)',
      status: 'verified',
      source: 'Emanuel (1986) J. Atmos. Sci.'
    },
    {
      key: 'Radius of Maximum Wind (RMW)',
      label: 'Eyewall Inner Radius',
      value: '15 – 65 km',
      status: 'verified',
      source: 'Willoughby & Rahn (2004) Mon. Weather Rev.'
    }
  ],
  params: [
    {
      id: 'windKt',
      label: 'Peak Wind V_max',
      unit: 'kt',
      min: 65,
      max: 165,
      default: 120,
      step: 1
    },
    {
      id: 'eyeR',
      label: 'Eye Radius (RMW)',
      unit: 'km',
      min: 15,
      max: 75,
      default: 32,
      step: 1
    },
    {
      id: 'spiral',
      label: 'Rainband Arms',
      unit: 'branches',
      min: 2,
      max: 6,
      default: 4,
      step: 1
    }
  ]
};
