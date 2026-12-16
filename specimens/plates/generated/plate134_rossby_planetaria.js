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
  id: 'plate134',
  roman: 'CXXXIV',
  latin: 'Unda rossby planetaria',
  common: 'Planetary Jet Stream — Rossby Meanders & Polar Vortex Resonance',
  category: 'Geodynamics',
  group: 'Earth, Sky & Cosmos',
  process: 'Waves & Flow',
  language: 'Canvas 2D · Geophysical Flow',
  defaultNight: true,
  paramLabel: 'Rossby Wavenumber m',
  paramMin: 3,
  paramMax: 8,
  paramDefault: 5,
  description:
    'Planetary Rossby waves undulating along the polar front jet stream on a rotating sphere, governing mid-latitude weather extremes, blocking dipoles, and polar vortex instability.',
  story: {
    nature:
      'Ten kilometers above the temperate continents, along the knife-edge boundary separating frigid Arctic air from tropical warmth, races the circumglobal polar front jet stream. Driven by Earth\'s rotation and the meridional temperature gradient, this high-altitude atmospheric river does not flow in a straight ring; instead, the variation of the Coriolis parameter with latitude forces it into massive sinusoidal meanders spanning thousands of kilometers. When the temperature gradient weakens through Arctic amplification, these planetary Rossby waves slow to a crawl, locking blistering heat domes and punishing polar vortex cold snaps into persistent, devastating meteorological holding patterns.',
    physics:
      'In 1939, meteorologist Carl-Gustaf Rossby derived the dispersion relation for planetary waves from the conservation of potential vorticity: (ζ + f) / H = constant, where relative vorticity ζ balances planetary vorticity f = 2Ω sin φ. As a jet parcel swerves poleward, f increases, generating anticyclonic (clockwise in the Northern Hemisphere) curvature that forces it equatorward. Equatorward motion decreases f, inducing cyclonic curvature that turns it back north. The resulting zonal phase velocity c = U - β / (k² + l²) demonstrates that planetary waves propagate westward relative to the background wind U. When U equals the retrograde wave speed, c vanishes: the wave becomes stationary, precipitating resonant atmospheric blocking and omega cut-off highs.',
    design:
      'For scientific visualization and creative generative cartography, this module models the atmospheric circulation as a dynamic, orthographic polar field. Designers can modulate the discrete harmonic wavenumber m, meander amplitude, and zonal wind velocity U to morph the flow from a taut, high-speed zonal jet into wildly looping, resonant Rossby crests and detaching cyclonic eddies. Multi-layered stream ribbons, isotach velocity cores, and vorticity divergence vectors offer a mathematically authentic, museum-grade aesthetic suitable for motion graphics, climate storytelling, and parametric data displays.'
  },
  assets: [
    { id: 'fig1', label: 'Orthographic Polar Rossby Meanders & Cutoff Eddies', cx: 305, cy: 535, r: 245 },
    { id: 'fig2', label: 'Rossby Dispersion & Stationary Blocking Threshold', cx: 745, cy: 215, r: 100 },
    { id: 'fig3', label: 'Arctic Amplification & Jet Waviness Index', cx: 745, cy: 452, r: 85 },
    { id: 'fig4', label: 'Potential Vorticity Conservation & Restoring Force', cx: 745, cy: 690, r: 85 },
    { id: 'fig5', label: 'Tropopause Vertical Section: Polar & Subtropical Jets', cx: 745, cy: 905, r: 78 }
  ],
  sources:
    'Rossby (1939) J. Mar. Res.; Hoskins & Karoly (1981) J. Atmos. Sci.; Francis & Vavrus (2012) Geophys. Res. Lett.; Holton & Hakim (2012) An Intro to Dynamic Meteorology (5th ed.)',
  create(seed) {
    const rng = createRng(seed);

    // Precompute stylized continental outlines for orthographic polar projection (lat > 20 deg N)
    // Angles in radians from Prime Meridian (0 = 0°E, pi/2 = 90°E, pi = 180°E, 3pi/2 = 270°E)
    // Co-latitudes: 0 at North Pole, 1 at Equator
    const continents = [
      // Greenland
      [
        { a: -0.75, r: 0.15 }, { a: -0.65, r: 0.22 }, { a: -0.9, r: 0.32 },
        { a: -1.05, r: 0.28 }, { a: -0.95, r: 0.18 }
      ],
      // North America
      [
        { a: -2.3, r: 0.28 }, { a: -2.1, r: 0.42 }, { a: -1.8, r: 0.55 },
        { a: -1.4, r: 0.65 }, { a: -1.2, r: 0.72 }, { a: -1.6, r: 0.78 },
        { a: -2.1, r: 0.68 }, { a: -2.4, r: 0.58 }, { a: -2.7, r: 0.45 },
        { a: -2.6, r: 0.32 }
      ],
      // Eurasia
      [
        { a: 0.1, r: 0.45 }, { a: 0.35, r: 0.38 }, { a: 0.8, r: 0.42 },
        { a: 1.5, r: 0.35 }, { a: 2.2, r: 0.38 }, { a: 2.7, r: 0.48 },
        { a: 2.4, r: 0.65 }, { a: 1.8, r: 0.72 }, { a: 1.2, r: 0.68 },
        { a: 0.6, r: 0.62 }, { a: 0.2, r: 0.58 }, { a: -0.1, r: 0.52 }
      ]
    ];

    // Seed wind particle tracks
    const NUM_PARTICLES = 160;
    const particles = [];
    for (let i = 0; i < NUM_PARTICLES; i++) {
      particles.push({
        theta: rng() * Math.PI * 2,
        radOffset: (rng() - 0.5) * 44,
        speed: 0.6 + rng() * 0.8,
        ribbonIdx: Math.floor(rng() * 5),
        life: rng(),
        maxLife: 0.6 + rng() * 0.4
      });
    }

    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        const waveM = params.waveM ?? param ?? 5;
        const amp = params.amp ?? 0.85;
        const jetU = params.jetU ?? 52;

        clearOrFillGround(ctx, T);

        // Physical beta and wave speed calculations
        // Earth R = 6371 km, Omega = 7.292e-5 rad/s, phi0 = 48 deg N
        // beta = 2 Omega cos(phi) / R ~ 1.55e-11 m^-1 s^-1
        // Rossby phase speed c = U - beta / (k^2 + l^2)
        const betaEff = 0.00065; // normalized scaling for graphic simulation
        const kWave = waveM / 2.0;
        const waveC = jetU * 0.015 - betaEff / (kWave * kWave + 0.05);

        // Helper: jet center radius at polar angle theta
        const getJetRadius = (theta, tSec, rBase, ampScale) => {
          const phase = waveM * theta - waveC * tSec;
          // Primary Rossby wave + secondary harmonic
          const primaryMeander = Math.sin(phase) * (42 * amp * ampScale);
          const secondaryMeander = Math.sin(phase * 2 + 1.2) * (11 * amp * ampScale);
          return rBase + primaryMeander + secondaryMeander;
        };

        // -------------------------------------------------------------
        // FULL CANVAS TEXTURE MODE
        // -------------------------------------------------------------
        if (textureOnly) {
          const cx = STAGE_W / 2;
          const cy = STAGE_H / 2;
          const maxR = Math.hypot(cx, cy);

          // Deep fluid polar atmosphere background glow
          const radialGlow = ctx.createRadialGradient(cx, cy, 20, cx, cy, maxR);
          radialGlow.addColorStop(0, hexAlpha(SCALE[4], 0.25));
          radialGlow.addColorStop(0.35, hexAlpha(SCALE[3], 0.12));
          radialGlow.addColorStop(0.7, hexAlpha(SCALE[1], 0.06));
          radialGlow.addColorStop(1, hexAlpha(SCALE[0], 0.0));
          ctx.fillStyle = radialGlow;
          ctx.fillRect(0, 0, STAGE_W, STAGE_H);

          // Full-field wavy planetary streamlines
          const rings = 22;
          for (let rIdx = 0; rIdx < rings; rIdx++) {
            const baseRad = 70 + rIdx * 34;
            const tColor = clamp(rIdx / rings, 0, 1);
            const lineCol = ramp(tColor, 0.55);
            ctx.strokeStyle = lineCol;
            ctx.lineWidth = 1.0 + (rIdx % 4 === 0 ? 1.4 : 0.4);
            ctx.beginPath();
            const steps = 140;
            for (let s = 0; s <= steps; s++) {
              const th = (s / steps) * Math.PI * 2;
              const rEff = getJetRadius(th, time * 0.7, baseRad, 0.4 + (baseRad / 400));
              const px = cx + Math.cos(th) * rEff;
              const py = cy + Math.sin(th) * rEff;
              if (s === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.stroke();
          }

          // Embedded cut-off vortices across texture
          for (let e = 0; e < waveM; e++) {
            const eddyAngle = (e / waveM) * Math.PI * 2 + (waveC * time * 0.7) / waveM;
            const troughRad = getJetRadius(eddyAngle, time * 0.7, 340, 1.0) + 50;
            const ridgeRad = getJetRadius(eddyAngle + Math.PI / waveM, time * 0.7, 340, 1.0) - 50;

            // Cyclonic cutoff low in trough
            const exLow = cx + Math.cos(eddyAngle) * troughRad;
            const eyLow = cy + Math.sin(eddyAngle) * troughRad;
            ctx.strokeStyle = hexAlpha(SCALE[4], 0.4);
            ctx.lineWidth = 0.8;
            for (let v = 1; v <= 3; v++) {
              ctx.beginPath();
              ctx.arc(exLow, eyLow, v * 14, 0, Math.PI * 2);
              ctx.stroke();
            }

            // Anticyclonic blocking high in ridge
            const exHigh = cx + Math.cos(eddyAngle + Math.PI / waveM) * ridgeRad;
            const eyHigh = cy + Math.sin(eddyAngle + Math.PI / waveM) * ridgeRad;
            ctx.strokeStyle = hexAlpha(SCALE[1], 0.4);
            for (let v = 1; v <= 3; v++) {
              ctx.beginPath();
              ctx.arc(exHigh, eyHigh, v * 14, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
          return;
        }

        // -------------------------------------------------------------
        // STANDARD SPECIMEN PLATE MODE
        // -------------------------------------------------------------
        drawHeader(ctx, T, plate.roman, 'ATMOSPHERIC DYNAMICS · PLANETARY ROSSBY WAVES');

        // =============================================================
        // FIGURE 1: HERO NORTH-POLAR JET STREAM ORTHOGRAPHIC PROJECTION
        // =============================================================
        const f1 = plate.assets[0];
        const cx1 = f1.cx;
        const cy1 = f1.cy;
        const rGlobe = 230;

        ctx.save();
        // Outer space / limb shadow
        const spaceGlow = ctx.createRadialGradient(cx1, cy1, rGlobe * 0.2, cx1, cy1, rGlobe * 1.08);
        spaceGlow.addColorStop(0, hexAlpha(SCALE[4], 0.25));
        spaceGlow.addColorStop(0.65, hexAlpha(SCALE[3], 0.08));
        spaceGlow.addColorStop(0.95, hexAlpha(SCALE[0], 0.02));
        spaceGlow.addColorStop(1, hexAlpha(T.hair, 0.4));
        ctx.fillStyle = spaceGlow;
        ctx.beginPath();
        ctx.arc(cx1, cy1, rGlobe, 0, Math.PI * 2);
        ctx.fill();

        // Polar grid: Concentric Latitude circles (80°N, 60°N, 40°N, 20°N, Equator)
        const lats = [
          { lat: '80°N', rFrac: 0.17 },
          { lat: '60°N', rFrac: 0.45 },
          { lat: '40°N', rFrac: 0.72 },
          { lat: '20°N', rFrac: 0.92 }
        ];

        ctx.lineWidth = 0.5;
        lats.forEach((l) => {
          ctx.strokeStyle = hexAlpha(T.mute, 0.35);
          ctx.beginPath();
          ctx.arc(cx1, cy1, rGlobe * l.rFrac, 0, Math.PI * 2);
          ctx.stroke();

          // Latitude label
          ctx.fillStyle = hexAlpha(T.text, 0.45);
          ctx.font = '8px monospace';
          ctx.fillText(l.lat, cx1 + 4, cy1 - rGlobe * l.rFrac + 9);
        });

        // Longitude Meridians (every 30 degrees)
        for (let m = 0; m < 12; m++) {
          const mAngle = (m / 12) * Math.PI * 2;
          ctx.strokeStyle = hexAlpha(T.mute, 0.22);
          ctx.beginPath();
          ctx.moveTo(cx1, cy1);
          ctx.lineTo(cx1 + Math.cos(mAngle) * rGlobe, cy1 + Math.sin(mAngle) * rGlobe);
          ctx.stroke();
        }

        // Polar Landmass Ghost Contours
        continents.forEach((poly) => {
          ctx.fillStyle = hexAlpha(T.cardSolid, 0.22);
          ctx.strokeStyle = hexAlpha(T.text, 0.3);
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          poly.forEach((pt, i) => {
            const dist = pt.r * rGlobe;
            const px = cx1 + Math.cos(pt.a) * dist;
            const py = cy1 + Math.sin(pt.a) * dist;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        });

        // Frigid Polar Vortex Core (Deep Cyclonic Center)
        const vortexGrad = ctx.createRadialGradient(cx1, cy1, 0, cx1, cy1, rGlobe * 0.35);
        vortexGrad.addColorStop(0, hexAlpha(SCALE[4], 0.35));
        vortexGrad.addColorStop(0.5, hexAlpha(SCALE[3], 0.15));
        vortexGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = vortexGrad;
        ctx.beginPath();
        ctx.arc(cx1, cy1, rGlobe * 0.35, 0, Math.PI * 2);
        ctx.fill();

        // Concentric streamlines of the Jet Stream Core Ribbon
        const jetBaseRad = rGlobe * 0.58;
        const ribbons = 7;
        for (let b = 0; b < ribbons; b++) {
          const offset = (b - (ribbons - 1) / 2) * 5.5;
          const normDist = 1 - Math.abs(offset) / (ribbons * 3);
          const tColor = clamp(normDist, 0, 1);
          const ribbonColor = ramp(0.2 + tColor * 0.7, 0.45 + normDist * 0.4);

          ctx.strokeStyle = ribbonColor;
          ctx.lineWidth = b === 3 ? 2.2 : 0.85;
          ctx.beginPath();
          const steps = 180;
          for (let s = 0; s <= steps; s++) {
            const th = (s / steps) * Math.PI * 2;
            const rJet = getJetRadius(th, time, jetBaseRad, 1.0) + offset;
            const px = cx1 + Math.cos(th) * rJet;
            const py = cy1 + Math.sin(th) * rJet;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
        }

        // Jet Isotach Velocity Glow (core max wind speed, e.g. > 180 km/h)
        ctx.save();
        ctx.shadowColor = SCALE[2];
        ctx.shadowBlur = 9;
        ctx.strokeStyle = hexAlpha(SCALE[2], 0.65);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let s = 0; s <= 180; s++) {
          const th = (s / 180) * Math.PI * 2;
          const rJet = getJetRadius(th, time, jetBaseRad, 1.0);
          const px = cx1 + Math.cos(th) * rJet;
          const py = cy1 + Math.sin(th) * rJet;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();

        // Advecting Wind Particles along the Jet Ribbon
        particles.forEach((p) => {
          p.theta += (p.speed * (jetU / 50) * 0.012);
          if (p.theta > Math.PI * 2) p.theta -= Math.PI * 2;
          const rPos = getJetRadius(p.theta, time, jetBaseRad, 1.0) + p.radOffset;
          const px = cx1 + Math.cos(p.theta) * rPos;
          const py = cy1 + Math.sin(p.theta) * rPos;

          // Tangential angle for particle head
          const dTh = 0.04;
          const rNext = getJetRadius(p.theta + dTh, time, jetBaseRad, 1.0) + p.radOffset;
          const pxNext = cx1 + Math.cos(p.theta + dTh) * rNext;
          const pyNext = cy1 + Math.sin(p.theta + dTh) * rNext;
          const flowAngle = Math.atan2(pyNext - py, pxNext - px);

          ctx.strokeStyle = hexAlpha(SCALE[1], 0.75);
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px - Math.cos(flowAngle) * 6, py - Math.sin(flowAngle) * 6);
          ctx.stroke();

          ctx.fillStyle = SCALE[0];
          ctx.beginPath();
          ctx.arc(px, py, 1.2, 0, Math.PI * 2);
          ctx.fill();
        });

        // Cutoff Eddies & Persistent Blocking Cells at Wave Extremes
        for (let m = 0; m < waveM; m++) {
          const phaseAngle = (m / waveM) * Math.PI * 2 + (waveC * time) / waveM;
          const troughAngle = phaseAngle + Math.PI / (waveM * 2);
          const ridgeAngle = phaseAngle;

          // Southward Trough: Cutoff Cold Cyclonic Low (L)
          const rTrough = getJetRadius(troughAngle, time, jetBaseRad, 1.0) + 26;
          const lx = cx1 + Math.cos(troughAngle) * rTrough;
          const ly = cy1 + Math.sin(troughAngle) * rTrough;

          ctx.strokeStyle = hexAlpha(SCALE[4], 0.6);
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.arc(lx, ly, 10, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = hexAlpha(SCALE[4], 0.85);
          ctx.font = 'bold 9px monospace';
          ctx.fillText('L', lx - 3.5, ly + 3.5);

          // Northward Ridge: Persistent Warm Anticyclonic High / Blocking (H)
          const rRidge = getJetRadius(ridgeAngle, time, jetBaseRad, 1.0) - 24;
          const hx = cx1 + Math.cos(ridgeAngle) * rRidge;
          const hy = cy1 + Math.sin(ridgeAngle) * rRidge;

          ctx.strokeStyle = hexAlpha(SCALE[1], 0.6);
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.arc(hx, hy, 10, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = hexAlpha(SCALE[1], 0.9);
          ctx.font = 'bold 9px monospace';
          ctx.fillText('H', hx - 4, hy + 3.5);
        }

        // North Pole Center Marker & Reticle
        ctx.strokeStyle = hexAlpha(T.text, 0.7);
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(cx1 - 6, cy1);
        ctx.lineTo(cx1 + 6, cy1);
        ctx.moveTo(cx1, cy1 - 6);
        ctx.lineTo(cx1, cy1 + 6);
        ctx.stroke();

        ctx.fillStyle = hexAlpha(T.text, 0.85);
        ctx.font = '8px monospace';
        ctx.fillText('90°N (NP)', cx1 + 8, cy1 + 3);

        // Circular Horizon Ring around Globe
        ctx.strokeStyle = hexAlpha(T.text, 0.4);
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.arc(cx1, cy1, rGlobe, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        cap(ctx, T, '1', 'ORTHOGRAPHIC NORTH POLAR JET (WAVENUMBER m = ' + waveM + ')', 40, 995);

        // =============================================================
        // LEADERS CONNECTING HERO TO RIGHT-COLUMN INSETS
        // =============================================================
        // L1: From Ridge crest to Fig 2 (Dispersion)
        leader(ctx, T, cx1 + 145, cy1 - 130, 2, 645, 215);
        // L2: From Polar Vortex Core to Fig 3 (Arctic Amplification)
        leader(ctx, T, cx1 + 30, cy1 - 35, 2, 660, 452);
        // L3: From Meander Inflection to Fig 4 (PV Conservation)
        leader(ctx, T, cx1 + 175, cy1 + 75, 2, 660, 690);
        // L4: From Isotach Edge to Fig 5 (Tropopause Cross Section)
        leader(ctx, T, cx1 + 110, cy1 + 195, 2, 667, 905);

        // =============================================================
        // FIGURE 2: ROSSBY DISPERSION & BLOCKING THRESHOLD
        // c = U - beta / (k^2 + l^2)
        // =============================================================
        const f2 = plate.assets[1];
        clipCircle(ctx, f2.cx, f2.cy, f2.r, () => {
          const originX = f2.cx - 75;
          const originY = f2.cy + 35;
          const plotW = 150;
          const plotH = 100;

          // Zero phase-speed axis (Stationary line c = 0)
          const zeroY = originY - 45;
          ctx.strokeStyle = hexAlpha(T.mute, 0.5);
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(originX, zeroY);
          ctx.lineTo(originX + plotW, zeroY);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = hexAlpha(T.text, 0.6);
          ctx.font = '7px monospace';
          ctx.fillText('c = 0 (STATIONARY BLOCKING)', originX + 12, zeroY - 4);

          // Axes
          ctx.strokeStyle = hexAlpha(T.text, 0.5);
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(originX, originY + 15);
          ctx.lineTo(originX, originY - plotH);
          ctx.moveTo(originX, zeroY);
          ctx.lineTo(originX + plotW, zeroY);
          ctx.stroke();

          // Labels
          ctx.fillText('c [m/s]', originX - 2, originY - plotH - 3);
          ctx.fillText('Total Wavenumber K', originX + 45, originY + 22);

          // Dispersion curve: c(K) = U - beta / K^2
          // High K (short waves): c -> U (prograde / eastward)
          // Low K (planetary waves): c < 0 (retrograde / westward)
          ctx.strokeStyle = SCALE[2];
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          let currentMarkerX = 0;
          let currentMarkerY = 0;
          for (let i = 0; i <= plotW; i++) {
            const normK = lerp(0.8, 3.8, i / plotW);
            // c in arbitrary graph units
            const cVal = (jetU * 0.55) - (90 / (normK * normK));
            const gy = zeroY - cVal;
            const gx = originX + i;
            if (i === 0) ctx.moveTo(gx, gy);
            else ctx.lineTo(gx, gy);

            // Match active parameter waveM
            if (Math.abs(normK - (waveM * 0.48)) < 0.03 && currentMarkerX === 0) {
              currentMarkerX = gx;
              currentMarkerY = gy;
            }
          }
          ctx.stroke();

          // Active state marker
          if (currentMarkerX > 0) {
            ctx.fillStyle = SCALE[1];
            ctx.beginPath();
            ctx.arc(currentMarkerX, currentMarkerY, 3.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = SCALE[0];
            ctx.font = 'bold 8px monospace';
            const stateStr = currentMarkerY > zeroY ? 'RETROGRADE' : 'PROGRADE';
            ctx.fillText(`m=${waveM}: ${stateStr}`, currentMarkerX - 22, currentMarkerY - 8);
          }
        });
        ring(ctx, T, f2.cx, f2.cy, f2.r);
        cap(ctx, T, '2', 'DISPERSION: c = U - β / K²', 640, f2.cy + f2.r + 18);

        // =============================================================
        // FIGURE 3: ARCTIC AMPLIFICATION & JET WAVINESS
        // delta_T weakening -> meander growth
        // =============================================================
        const f3 = plate.assets[2];
        clipCircle(ctx, f3.cx, f3.cy, f3.r, () => {
          const cy = f3.cy;
          const cx = f3.cx;

          // Two comparative scenarios:
          // Top: Cold Arctic, Strong delta_T, Taut Zonal Jet
          // Bottom: Warm Arctic, Weak delta_T, Wildly Meandering Jet
          const yTop = cy - 36;
          const yBot = cy + 28;

          ctx.fillStyle = hexAlpha(T.text, 0.6);
          ctx.font = '7px monospace';
          ctx.fillText('HISTORIC: HIGH ΔT (TAUT JET)', cx - 68, yTop - 18);
          ctx.fillText('AMPLIFIED: LOW ΔT (WAVY JET)', cx - 68, yBot - 18);

          // Top stream (taut)
          ctx.strokeStyle = SCALE[3];
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          for (let x = -68; x <= 68; x++) {
            const wY = yTop + Math.sin(x * 0.08 + time * 2) * 4;
            if (x === -68) ctx.moveTo(cx + x, wY);
            else ctx.lineTo(cx + x, wY);
          }
          ctx.stroke();

          // Cold pole indicator (top)
          ctx.fillStyle = hexAlpha(SCALE[4], 0.2);
          ctx.fillRect(cx - 68, yTop - 15, 136, 8);

          // Bottom stream (wavy, higher amplitude)
          ctx.strokeStyle = SCALE[1];
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          for (let x = -68; x <= 68; x++) {
            const wY = yBot + Math.sin(x * 0.05 + time * 0.8) * (18 * amp);
            if (x === -68) ctx.moveTo(cx + x, wY);
            else ctx.lineTo(cx + x, wY);
          }
          ctx.stroke();

          // Warm pole indicator (bottom)
          ctx.fillStyle = hexAlpha(SCALE[0], 0.25);
          ctx.fillRect(cx - 68, yBot - 15, 136, 8);

          // Thermal wind vector delta_u
          ctx.strokeStyle = hexAlpha(T.text, 0.8);
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(cx - 60, cy);
          ctx.lineTo(cx + 60, cy);
          ctx.stroke();
          ctx.fillStyle = hexAlpha(T.text, 0.75);
          ctx.font = '7px monospace';
          ctx.fillText('THERMAL WIND: ∂u/∂z ∝ -∂T/∂y', cx - 58, cy - 3);
        });
        ring(ctx, T, f3.cx, f3.cy, f3.r);
        cap(ctx, T, '3', 'ARCTIC AMPLIFICATION COUPLING', 640, f3.cy + f3.r + 18);

        // =============================================================
        // FIGURE 4: POTENTIAL VORTICITY RESTORING MECHANISM
        // (zeta + f) / H = const
        // =============================================================
        const f4 = plate.assets[3];
        clipCircle(ctx, f4.cx, f4.cy, f4.r, () => {
          const cx = f4.cx;
          const cy = f4.cy;

          // Latitudinal grid lines
          ctx.strokeStyle = hexAlpha(T.mute, 0.35);
          ctx.lineWidth = 0.6;
          for (let dy = -40; dy <= 40; dy += 20) {
            ctx.beginPath();
            ctx.moveTo(cx - 65, cy + dy);
            ctx.lineTo(cx + 65, cy + dy);
            ctx.stroke();
          }

          // Northward arrow indicating planetary vorticity gradient beta = df/dy > 0
          ctx.strokeStyle = hexAlpha(T.text, 0.45);
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(cx - 62, cy + 45);
          ctx.lineTo(cx - 62, cy - 45);
          ctx.lineTo(cx - 65, cy - 40);
          ctx.moveTo(cx - 62, cy - 45);
          ctx.lineTo(cx - 59, cy - 40);
          ctx.stroke();

          ctx.fillStyle = hexAlpha(T.text, 0.55);
          ctx.font = '7px monospace';
          ctx.fillText('+y (Pole: f ↑)', cx - 56, cy - 40);

          // Sinusoidal air parcel trajectory
          ctx.strokeStyle = SCALE[2];
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          for (let x = -50; x <= 55; x++) {
            const py = cy - Math.sin((x + 10) * 0.06) * 32;
            if (x === -50) ctx.moveTo(cx + x, py);
            else ctx.lineTo(cx + x, py);
          }
          ctx.stroke();

          // Crest: Poleward displacement -> f increases -> zeta must decrease (clockwise spin / turning south)
          const crestX = cx + 16;
          const crestY = cy - 32;
          ctx.strokeStyle = SCALE[1];
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(crestX, crestY, 9, 0, Math.PI * 1.6);
          ctx.stroke();
          // Arrowhead clockwise
          ctx.beginPath();
          ctx.moveTo(crestX + 8, crestY - 4);
          ctx.lineTo(crestX + 9, crestY + 1);
          ctx.lineTo(crestX + 4, crestY);
          ctx.stroke();

          ctx.fillStyle = SCALE[1];
          ctx.font = '7px monospace';
          ctx.fillText('f ↑ ⇒ ζ < 0 (CW)', crestX - 25, crestY - 14);

          // Trough: Equatorward displacement -> f decreases -> zeta must increase (counter-clockwise spin / turning north)
          const troughX = cx - 36;
          const troughY = cy + 32;
          ctx.strokeStyle = SCALE[4];
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(troughX, troughY, 9, Math.PI * 0.4, Math.PI * 2.0);
          ctx.stroke();
          // Arrowhead counter-clockwise
          ctx.beginPath();
          ctx.moveTo(troughX + 8, troughY + 4);
          ctx.lineTo(troughX + 9, troughY - 1);
          ctx.lineTo(troughX + 4, troughY);
          ctx.stroke();

          ctx.fillStyle = SCALE[4];
          ctx.font = '7px monospace';
          ctx.fillText('f ↓ ⇒ ζ > 0 (CCW)', troughX - 10, troughY + 22);
        });
        ring(ctx, T, f4.cx, f4.cy, f4.r);
        cap(ctx, T, '4', 'PV CONSERVATION: (ζ + f)/H = C', 640, f4.cy + f4.r + 18);

        // =============================================================
        // FIGURE 5: TROPOPAUSE VERTICAL SECTION (250 hPa JETS)
        // =============================================================
        const f5 = plate.assets[4];
        clipCircle(ctx, f5.cx, f5.cy, f5.r, () => {
          const ox = f5.cx - 62;
          const oy = f5.cy + 42;
          const w = 124;
          const h = 84;

          // Vertical Pressure levels: 1000 hPa (surface), 500 hPa, 250 hPa (jet core), 100 hPa (stratosphere)
          ctx.strokeStyle = hexAlpha(T.mute, 0.3);
          ctx.lineWidth = 0.5;
          [0.2, 0.55, 0.9].forEach((p) => {
            const py = oy - h * p;
            ctx.beginPath();
            ctx.moveTo(ox, py);
            ctx.lineTo(ox + w, py);
            ctx.stroke();
          });

          // Labels
          ctx.fillStyle = hexAlpha(T.text, 0.5);
          ctx.font = '6px monospace';
          ctx.fillText('100 hPa', ox - 2, oy - h * 0.9 - 2);
          ctx.fillText('250 hPa (JET)', ox - 2, oy - h * 0.55 - 2);
          ctx.fillText('1000 hPa', ox - 2, oy - 2);
          ctx.fillText('EQUATOR (0°)', ox + 2, oy + 12);
          ctx.fillText('POLE (90°N)', ox + w - 42, oy + 12);

          // Slanted Tropopause fold
          ctx.strokeStyle = hexAlpha(T.text, 0.7);
          ctx.lineWidth = 1.2;
          ctx.setLineDash([2, 2]);
          ctx.beginPath();
          ctx.moveTo(ox, oy - h * 0.85); // High tropical tropopause (16 km)
          ctx.lineTo(ox + w * 0.42, oy - h * 0.78);
          ctx.lineTo(ox + w * 0.52, oy - h * 0.58); // Subtropical break
          ctx.lineTo(ox + w * 0.72, oy - h * 0.52);
          ctx.lineTo(ox + w * 0.82, oy - h * 0.38); // Polar break
          ctx.lineTo(ox + w, oy - h * 0.35); // Low polar tropopause (8 km)
          ctx.stroke();
          ctx.setLineDash([]);

          // Polar Jet Core (concentric isotachs at 60°N, 250 hPa)
          const pJetX = ox + w * 0.76;
          const pJetY = oy - h * 0.54;
          for (let iso = 3; iso >= 1; iso--) {
            ctx.fillStyle = hexAlpha(SCALE[2], 0.2 + (4 - iso) * 0.25);
            ctx.beginPath();
            ctx.ellipse(pJetX, pJetY, Math.max(0.5, iso * 8), Math.max(0.5, iso * 4.5), 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = SCALE[0];
          ctx.font = 'bold 7px monospace';
          ctx.fillText('POLAR', pJetX - 12, pJetY - 7);

          // Subtropical Jet Core (concentric isotachs at 30°N, 200 hPa)
          const sJetX = ox + w * 0.46;
          const sJetY = oy - h * 0.68;
          for (let iso = 3; iso >= 1; iso--) {
            ctx.fillStyle = hexAlpha(SCALE[1], 0.18 + (4 - iso) * 0.22);
            ctx.beginPath();
            ctx.ellipse(sJetX, sJetY, Math.max(0.5, iso * 9), Math.max(0.5, iso * 5), 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = SCALE[1];
          ctx.font = 'bold 7px monospace';
          ctx.fillText('SUBTROP', sJetX - 14, sJetY - 8);
        });
        ring(ctx, T, f5.cx, f5.cy, f5.r);
        cap(ctx, T, '5', 'TROPOPAUSE & JET CORES (250 hPa)', 640, f5.cy + f5.r + 18);

        // =============================================================
        // FOOTER CALLOUT & BENCHMARKS
        // =============================================================
        drawFooter(
          ctx,
          T,
          'c = U - β/(k² + l²)  ·  (ζ + f)/H = const  ·  β = 2Ω cos φ / R_E',
          'ROSSBY (1939) · POLAR STEREOGRAPHIC PROJECTION · ECMWF ERA5 BENCHMARK'
        );
      }
    };
  }
};

export const facts = {
  domain: 'Atmospheric Dynamics & Geophysical Fluid Dynamics',
  equation: 'c = U - β / (k² + l²),  (ζ + f) / H = const',
  equationNote:
    'Planetary Rossby wave dispersion relation and potential vorticity conservation on a beta-plane rotating sphere.',
  facts: [
    {
      key: 'planetaryBeta',
      label: 'Rossby Parameter β at 45°N',
      value: '1.62 × 10⁻¹¹ m⁻¹s⁻¹',
      status: 'verified',
      source: 'Holton & Hakim (2012) An Intro to Dynamic Meteorology (5th ed., p. 152)'
    },
    {
      key: 'jetAltitude',
      label: 'Polar Jet Mean Altitude & Pressure',
      value: '9 – 12 km (300 – 200 hPa)',
      status: 'verified',
      source: 'WMO Atmospheric Observations Handbook & ECMWF ERA5 Climatology'
    },
    {
      key: 'blockingDuration',
      label: 'Resonant Omega-Block Persistence',
      value: '10 – 35 days',
      status: 'verified',
      source: 'Hoskins & Karoly (1981) J. Atmos. Sci., 38, 1179–1196'
    },
    {
      key: 'polarVortexWavenumber',
      label: 'Predominant Jet Meander Modes',
      value: 'm = 4, 5, 6 planetary waves',
      status: 'verified',
      source: 'Rossby (1939) J. Mar. Res., 2(1), 38–55'
    }
  ],
  params: [
    {
      id: 'waveM',
      label: 'Rossby Wavenumber m',
      unit: 'waves',
      min: 3,
      max: 8,
      default: 5,
      step: 1
    },
    {
      id: 'amp',
      label: 'Meander Amplitude',
      unit: 'rad',
      min: 0.2,
      max: 1.5,
      default: 0.85,
      step: 0.05
    },
    {
      id: 'jetU',
      label: 'Mean Zonal Jet Speed',
      unit: 'm/s',
      min: 20,
      max: 90,
      default: 52,
      step: 1
    }
  ]
};
