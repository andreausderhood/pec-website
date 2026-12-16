/**
 * Nature / Code Asset Atlas — Plate XCII
 * Araneus diadematus (European Garden Spider / Orb-Weaver Web)
 *
 * Logarithmic viscid capture spiral, major ampullate dragline radial tensegrity,
 * Plateau-Rayleigh dewdrop windlass spooling, and octopedal acoustic hub sensing.
 *
 * Authentic physics & biomechanics:
 * - Major-ampullate tensile strength ~1.1-1.3 GPa, work-of-fracture toughness ~160 MJ/m³
 * - Flagelliform silk extensible to >250% strain with aqueous glycoprotein glue droplets
 * - Plateau-Rayleigh capillary droplet instability spacing λ ≈ 4.51 · d_core
 * - Transverse and longitudinal wave propagation: c_t = √(T/μ), c_l = √(E/ρ)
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
  id: 'plate92',
  roman: 'XCII',
  latin: 'Araneus diadematus',
  common: 'Orb-Weaver Web — Logarithmic Capture Spiral & Dewdrop Acoustics',
  category: 'Fauna · Biomechanics',
  group: 'Animals & Swarms',
  process: 'Growth & Branching',
  language: 'Canvas 2D · Silk Mechanics',
  defaultNight: true,
  paramLabel: 'Radial Spokes',
  paramMin: 16,
  paramMax: 38,
  paramDefault: 28,
  description:
    'Biomechanical tensegrity architecture of the orb-weaver web, featuring pre-tensioned radial spokes, ' +
    'a viscid capture spiral studded with Plateau–Rayleigh glue droplets, and acoustic hub vibration sensing.',
  story: {
    nature:
      'The European garden spider Araneus diadematus constructs a planar orb web that combines extreme energy ' +
      'absorption with acoustic sensory fidelity. Non-sticky major ampullate silk spokes radiate outward under precise ' +
      'pre-tension, anchoring an outer frame catenary. Across these radials, the spider lays down an adhesive ' +
      'flagelliform capture spiral coated in microscopic hygroscopic glue droplets. The web acts as an external sensory organ: ' +
      'its eight legs register sub-micrometer tension pulses caused by struggling prey or airborne sonic vibrations.',
    physics:
      'The structural resilience of the orb web stems from mechanical heterogeneity. Radial threads are stiff ' +
      '(Young modulus E ≈ 10 GPa, ultimate strength σ ≈ 1.1–1.3 GPa), whereas capture threads are hyperelastic ' +
      '(extensibility >250%). Under Plateau–Rayleigh capillary instability, the cylindrical glue coat breaks into ' +
      'periodically spaced droplets. Surface tension inside each droplet spools slack silk core into a microscopic ' +
      'fluid windlass, preventing thread sagging while absorbing kinetic impact energy without catastrophic rebound.',
    design:
      'Parametric designers can leverage this system as an adaptive radial tensegrity network. By balancing spoke ' +
      'tension, logarithmic spiral pitch, and droplet mass loading, the engine generates tactile HUD radar displays, ' +
      'organic acoustic spectrograms, biomimetic suspension bridges, and dynamic force-feedback wireframes ' +
      'responsive to ambient wave perturbations.'
  },
  assets: [
    { id: 'fig1', label: 'Orb-Weaver Architectural Tensegrity & Wave Field', cx: 305, cy: 535, r: 245 },
    { id: 'fig2', label: 'Plateau–Rayleigh Glue Droplet Windlass Spooling', cx: 745, cy: 215, r: 100 },
    { id: 'fig3', label: 'Major Ampullate Silk Stress-Strain & Toughness', cx: 745, cy: 452, r: 85 },
    { id: 'fig4', label: 'Octopedal Hub Acoustic Sensor & Direction Finding', cx: 745, cy: 690, r: 85 },
    { id: 'fig5', label: 'Aerodynamic Drag Deflection & Sacrificial Yield', cx: 745, cy: 905, r: 78 }
  ],
  sources:
    'Vollrath & Edmonds (1989) Nature; Denny (1976) J. Exp. Biol.; Mortimer et al. (2014) Adv. Mater.; ' +
    'Elettro et al. (2016) PNAS; Sensenig et al. (2010) J. R. Soc. Interface.',

  create(seed) {
    const rng = createRng(seed || 929292);

    // Frame anchor vertices for main web
    const anchorAngles = [0.15, 0.42, 0.78, 1.15, 1.55, 1.88].map(a => a * Math.PI);
    const anchorDistances = [238, 242, 230, 245, 235, 240];

    // Pre-calculate natural irregularity jitter for radial spokes
    const spokeJitters = [];
    for (let i = 0; i < 48; i++) {
      spokeJitters.push({
        dTheta: (rng() - 0.5) * 0.045,
        sag: 0.015 + rng() * 0.02,
        sagPhase: rng() * Math.PI * 2
      });
    }

    // Pre-generate background micro-droplets for texture mode
    const texStars = [];
    for (let i = 0; i < 160; i++) {
      texStars.push({
        x: rng() * STAGE_W,
        y: rng() * STAGE_H,
        r: 0.6 + rng() * 1.8,
        a: 0.15 + rng() * 0.4,
        speed: 0.5 + rng() * 1.5,
        phase: rng() * Math.PI * 2
      });
    }

    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        const spokesCount = Math.round(params.spokes ?? (param ?? 28));
        const tensionVal = params.tension ?? 1.0;
        const vibAmp = params.vibration ?? 0.8;

        // Clear canvas
        clearOrFillGround(ctx, T);

        // -----------------------------------------------------------
        // TEXTURE ONLY MODE: Rich Infinite Web / Dew Lattice
        // -----------------------------------------------------------
        if (textureOnly) {
          const w = ctx.canvas.width;
          const h = ctx.canvas.height;
          const cx = w * 0.5;
          const cy = h * 0.5;

          // Atmospheric ambient silk glow
          const bgGrad = ctx.createRadialGradient(cx, cy, 50, cx, cy, Math.max(w, h) * 0.65);
          bgGrad.addColorStop(0, ramp(0.2, T.dark ? 0.18 : 0.08));
          bgGrad.addColorStop(1, hexAlpha(T.ground, 0));
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, w, h);

          // Full-screen undulating capture grid
          const gridRings = 42;
          const gridRays = 36;
          ctx.lineWidth = 0.55;

          for (let r = 0; r < gridRings; r++) {
            const rad = 25 + r * 15;
            const wave = Math.sin(time * 1.8 - r * 0.28) * (2.0 * vibAmp);
            ctx.beginPath();
            for (let a = 0; a <= gridRays; a++) {
              const th = (a / gridRays) * Math.PI * 2;
              const rEff = rad + wave * Math.cos(th * 4 + time);
              const x = cx + Math.cos(th) * rEff;
              const y = cy + Math.sin(th) * rEff;
              if (a === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.strokeStyle = ramp(clamp(r / gridRings, 0, 1), T.dark ? 0.35 : 0.22);
            ctx.stroke();

            // Dewdrops along rings
            if (r % 2 === 0) {
              const beadCount = 20 + r * 2;
              for (let b = 0; b < beadCount; b++) {
                const bth = (b / beadCount) * Math.PI * 2 + (r * 0.1);
                const bx = cx + Math.cos(bth) * (rad + wave);
                const by = cy + Math.sin(bth) * (rad + wave);
                const beadGlow = (Math.sin(time * 3 + b * 0.6 + r) * 0.5 + 0.5);
                ctx.beginPath();
                ctx.arc(bx, by, 0.8 + beadGlow * 1.2, 0, Math.PI * 2);
                ctx.fillStyle = ramp(0.1 + beadGlow * 0.8, 0.4 + beadGlow * 0.5);
                ctx.fill();
              }
            }
          }

          // Full-screen radial spokes
          for (let s = 0; s < gridRays; s++) {
            const th = (s / gridRays) * Math.PI * 2;
            const x2 = cx + Math.cos(th) * (w * 0.7);
            const y2 = cy + Math.sin(th) * (w * 0.7);
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(x2, y2);
            ctx.strokeStyle = ramp(0.0, T.dark ? 0.4 : 0.25);
            ctx.stroke();
          }

          // Floating dew mist
          for (const s of texStars) {
            const lum = Math.sin(time * s.speed + s.phase) * 0.5 + 0.5;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r * (0.8 + lum * 0.4), 0, Math.PI * 2);
            ctx.fillStyle = ramp(0.3, s.a * lum);
            ctx.fill();
          }
          return;
        }

        // -----------------------------------------------------------
        // FULL PLATE PRESENTATION MODE
        // -----------------------------------------------------------
        drawHeader(ctx, T, plate.roman, 'ARANEUS DIADEMATUS · TENSEGRITY & WAVE MECHANICS');

        // Main Web Specimen (FIG 1)
        const f1x = 305;
        const f1y = 535;
        const f1r = 240;

        // Eccentric Hub position (orb-weavers build slightly eccentric webs with hub positioned above geometric center)
        const hubX = f1x + 2;
        const hubY = f1y - 18;
        const hubRadius = 14;
        const freeZoneRadius = 32;

        // Interactive or continuous acoustic pluck wave definition
        // Simulates an insect striking the upper-left capture area
        const pluckAngle = 2.45; // ~140 degrees (top left)
        const pluckDist = 145;
        const pluckX = hubX + Math.cos(pluckAngle) * pluckDist;
        const pluckY = hubY + Math.sin(pluckAngle) * pluckDist;
        const pluckFreq = 4.2;
        const waveSpeed = 190; // px/sec

        // --- Outer Anchor Frame Silk (Non-sticky Major Ampullate) ---
        const anchorPts = [];
        for (let i = 0; i < anchorAngles.length; i++) {
          const a = anchorAngles[i];
          const d = anchorDistances[i];
          anchorPts.push({
            x: f1x + Math.cos(a) * d,
            y: f1y + Math.sin(a) * d
          });
        }

        // Draw structural anchor mooring guy-lines out into the surrounding frame
        ctx.save();
        ctx.lineWidth = 1.1;
        ctx.strokeStyle = ramp(0.0, T.dark ? 0.35 : 0.22);
        for (let i = 0; i < anchorPts.length; i++) {
          const p = anchorPts[i];
          const outAngle = Math.atan2(p.y - f1y, p.x - f1x);
          const extX = f1x + Math.cos(outAngle) * (f1r + 8);
          const extY = f1y + Math.sin(outAngle) * (f1r + 8);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(extX, extY);
          ctx.stroke();

          // Tiny attachment adhesive plaques at anchor ends
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = ramp(0.0, 0.7);
          ctx.fill();
        }

        // Draw Catenary Frame Lines spanning between anchors
        ctx.lineWidth = 1.35;
        ctx.strokeStyle = ramp(0.1, T.dark ? 0.75 : 0.6);
        ctx.beginPath();
        for (let i = 0; i < anchorPts.length; i++) {
          const p1 = anchorPts[i];
          const p2 = anchorPts[(i + 1) % anchorPts.length];
          const midX = (p1.x + p2.x) * 0.5;
          const midY = (p1.y + p2.y) * 0.5;
          // Inward sag under radial spoke tension
          const sagX = (midX - hubX) * (1 - 0.12 * tensionVal);
          const sagY = (midY - hubY) * (1 - 0.12 * tensionVal);
          const ctrlX = hubX + sagX;
          const ctrlY = hubY + sagY;

          if (i === 0) ctx.moveTo(p1.x, p1.y);
          ctx.quadraticCurveTo(ctrlX, ctrlY, p2.x, p2.y);
        }
        ctx.stroke();
        ctx.restore();

        // Compute Spoke Angles and Endpoints along the outer frame
        const spokes = [];
        for (let i = 0; i < spokesCount; i++) {
          const baseTh = (i / spokesCount) * Math.PI * 2;
          const jitter = spokeJitters[i % spokeJitters.length];
          const th = baseTh + jitter.dTheta;

          // Ray-cast to outer catenary boundary
          let maxR = 210;
          for (let seg = 0; seg < anchorPts.length; seg++) {
            const p1 = anchorPts[seg];
            const p2 = anchorPts[(seg + 1) % anchorPts.length];
            const th1 = Math.atan2(p1.y - hubY, p1.x - hubX);
            const th2 = Math.atan2(p2.y - hubY, p2.x - hubX);
            // approximate boundary radius interpolation
            const midDist = Math.hypot((p1.x + p2.x) * 0.5 - hubX, (p1.y + p2.y) * 0.5 - hubY) * (1 - 0.08 * tensionVal);
            maxR = Math.min(225, Math.max(175, midDist + Math.sin(th * 3) * 12));
          }

          spokes.push({
            index: i,
            angle: th,
            outerRadius: maxR,
            sag: jitter.sag,
            phase: jitter.sagPhase
          });
        }

        // --- Draw Radial Spokes (Major Ampullate Silk) ---
        // Includes transverse acoustic wave displacement when plucked
        ctx.save();
        for (let i = 0; i < spokes.length; i++) {
          const spk = spokes[i];
          const steps = 30;

          ctx.beginPath();
          for (let s = 0; s <= steps; s++) {
            const tNorm = s / steps;
            const rCur = lerp(hubRadius, spk.outerRadius, tNorm);
            const nominalX = hubX + Math.cos(spk.angle) * rCur;
            const nominalY = hubY + Math.sin(spk.angle) * rCur;

            // Compute acoustic displacement from pluck disturbance
            const distToPluck = Math.hypot(nominalX - pluckX, nominalY - pluckY);
            const wavePhase = (distToPluck / waveSpeed - time * pluckFreq) * Math.PI * 2;
            const waveDamp = Math.exp(-distToPluck * 0.016);
            const waveDisp = Math.sin(wavePhase) * (2.8 * vibAmp) * waveDamp;

            // Transverse vector perpendicular to spoke
            const perpX = -Math.sin(spk.angle);
            const perpY = Math.cos(spk.angle);

            const x = nominalX + perpX * waveDisp;
            const y = nominalY + perpY * waveDisp;

            if (s === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.lineWidth = 0.75;
          ctx.strokeStyle = ramp(0.0, T.dark ? 0.6 : 0.45);
          ctx.stroke();
        }
        ctx.restore();

        // --- Draw Hub Strengthening Spiral & Free Zone ---
        ctx.save();
        ctx.lineWidth = 0.65;
        ctx.strokeStyle = ramp(0.15, T.dark ? 0.75 : 0.55);
        ctx.beginPath();
        const hubTurns = 4.2;
        const hubSteps = 80;
        for (let h = 0; h <= hubSteps; h++) {
          const th = (h / hubSteps) * Math.PI * 2 * hubTurns;
          const rH = 2.5 + (h / hubSteps) * (hubRadius - 2.5);
          const x = hubX + Math.cos(th) * rH;
          const y = hubY + Math.sin(th) * rH;
          if (h === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Free zone boundary dash ring (where capture spiral ceases to allow spider clearance)
        ctx.beginPath();
        ctx.setLineDash([2, 4]);
        ctx.arc(hubX, hubY, freeZoneRadius, 0, Math.PI * 2);
        ctx.strokeStyle = ramp(0.2, T.dark ? 0.35 : 0.25);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // --- Draw Viscid Capture Spiral with Plateau–Rayleigh Droplets ---
        // Flagelliform silk bridges between spokes forming inward-curving elastic catenaries
        const spiralRings = 24;
        const beadCollection = []; // Droplet positions to draw with luminous shading

        ctx.save();
        for (let ringIdx = 0; ringIdx < spiralRings; ringIdx++) {
          const ringT = (ringIdx + 1) / (spiralRings + 1);
          // Logarithmic pitch expansion: turns are tighter near hub, wider towards perimeter
          const pitchExp = Math.pow(ringT, 1.25);

          ctx.beginPath();
          for (let i = 0; i <= spokes.length; i++) {
            const spk1 = spokes[i % spokes.length];
            const spk2 = spokes[(i + 1) % spokes.length];

            const r1 = lerp(freeZoneRadius + 6, spk1.outerRadius - 8, pitchExp);
            const r2 = lerp(freeZoneRadius + 6, spk2.outerRadius - 8, pitchExp);

            // Spoke anchor points
            const p1x = hubX + Math.cos(spk1.angle) * r1;
            const p1y = hubY + Math.sin(spk1.angle) * r1;
            const p2x = hubX + Math.cos(spk2.angle) * r2;
            const p2y = hubY + Math.sin(spk2.angle) * r2;

            // Sag control point: inward curve modulated by tension parameter
            const chordMidX = (p1x + p2x) * 0.5;
            const chordMidY = (p1y + p2y) * 0.5;
            const inwardSag = (0.075 / Math.max(0.4, tensionVal));
            const ctrlX = chordMidX - (chordMidX - hubX) * inwardSag;
            const ctrlY = chordMidY - (chordMidY - hubY) * inwardSag;

            // Pluck disturbance ripple applied to capture bridge
            const midDistToPluck = Math.hypot(ctrlX - pluckX, ctrlY - pluckY);
            const wPhase = (midDistToPluck / waveSpeed - time * pluckFreq) * Math.PI * 2;
            const wDamp = Math.exp(-midDistToPluck * 0.018);
            const rippleZ = Math.sin(wPhase) * (3.2 * vibAmp) * wDamp;

            const finalCtrlX = ctrlX + rippleZ * 0.3;
            const finalCtrlY = ctrlY + rippleZ * 0.3;

            if (i === 0) ctx.moveTo(p1x, p1y);
            ctx.quadraticCurveTo(finalCtrlX, finalCtrlY, p2x, p2y);

            // Harvest glue bead positions along this segment
            const beadsOnSeg = 3;
            for (let b = 1; b <= beadsOnSeg; b++) {
              const u = b / (beadsOnSeg + 1);
              // Quadratic bezier point formula
              const bx = (1 - u) * (1 - u) * p1x + 2 * (1 - u) * u * finalCtrlX + u * u * p2x;
              const by = (1 - u) * (1 - u) * p1y + 2 * (1 - u) * u * finalCtrlY + u * u * p2y;
              beadCollection.push({
                x: bx,
                y: by,
                distToPluck: midDistToPluck,
                ringT: ringT,
                seed: (ringIdx * 37 + i * 11 + b)
              });
            }
          }
          ctx.lineWidth = 0.45;
          ctx.strokeStyle = ramp(clamp(0.1 + ringT * 0.5, 0, 1), T.dark ? 0.55 : 0.38);
          ctx.stroke();
        }
        ctx.restore();

        // --- Render Plateau–Rayleigh Droplets along the spiral ---
        // Rendered as miniature refractive beads with bright specular glints
        ctx.save();
        for (let i = 0; i < beadCollection.length; i += 2) { // sample half for 60fps performance
          const b = beadCollection[i];
          const bPhase = (b.distToPluck / waveSpeed - time * pluckFreq) * Math.PI * 2;
          const shimmer = Math.sin(time * 3.5 + b.seed * 0.3) * 0.4 + 0.6;
          const pluckFlash = Math.max(0, Math.sin(bPhase)) * Math.exp(-b.distToPluck * 0.02) * (vibAmp * 1.5);
          const dropletRadius = 0.75 + b.ringT * 0.65 + pluckFlash * 0.5;

          // Droplet body
          ctx.beginPath();
          ctx.arc(b.x, b.y, dropletRadius, 0, Math.PI * 2);
          ctx.fillStyle = ramp(clamp(0.2 + b.ringT * 0.6, 0, 1), 0.55 * shimmer + pluckFlash * 0.4);
          ctx.fill();

          // High-contrast specular glint
          if (dropletRadius > 1.0) {
            ctx.beginPath();
            ctx.arc(b.x - dropletRadius * 0.35, b.y - dropletRadius * 0.35, dropletRadius * 0.3, 0, Math.PI * 2);
            ctx.fillStyle = hexAlpha(T.dark ? '#ffffff' : T.text, 0.75);
            ctx.fill();
          }
        }
        ctx.restore();

        // --- Pluck Wave Front Indicator Rings ---
        // Animated acoustic wave fronts radiating outwards from insect pluck point
        ctx.save();
        const pulseCycle = (time * 1.5) % 1.0;
        for (let p = 0; p < 3; p++) {
          const pFrac = (pulseCycle + p * 0.333) % 1.0;
          const ringRad = pFrac * 170;
          const alphaWave = (1 - pFrac) * 0.45 * vibAmp;
          if (alphaWave > 0.02) {
            ctx.beginPath();
            ctx.arc(pluckX, pluckY, ringRad, 0, Math.PI * 2);
            ctx.lineWidth = 1.0;
            ctx.strokeStyle = ramp(0.7, alphaWave);
            ctx.setLineDash([4, 6]);
            ctx.stroke();
          }
        }
        ctx.setLineDash([]);
        // Pluck impact locus marker
        ctx.beginPath();
        ctx.arc(pluckX, pluckY, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = ramp(0.85, 0.9);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(pluckX, pluckY, 6.5, 0, Math.PI * 2);
        ctx.strokeStyle = ramp(0.85, 0.6);
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.restore();

        // --- Araneus diadematus Spider at Hub ---
        // Resting head-down (negative Y / down), 8 legs gripping separate radial spokes
        ctx.save();
        ctx.translate(hubX, hubY);

        // Subsurface acoustic pulse glow around spider hub
        const hubSenseGlow = Math.sin(time * pluckFreq) * 0.3 + 0.7;
        const spiderGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
        spiderGlow.addColorStop(0, ramp(0.4, 0.22 * hubSenseGlow));
        spiderGlow.addColorStop(1, hexAlpha(T.ground, 0));
        ctx.fillStyle = spiderGlow;
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.fill();

        // Draw 8 Jointed Legs reaching to radial spokes
        // Angles: Legs I & II point forward/downward, III lateral, IV posterior/upward
        const legConfigs = [
          // Left side: [coxa, femur, tibia, tarsus angle, reach]
          { angles: [2.5, 2.7, 2.4], length: [5, 10, 11], spokeTarget: 0.72 * Math.PI },   // Leg I Left (down)
          { angles: [2.2, 2.4, 2.0], length: [4.5, 8.5, 9.5], spokeTarget: 0.60 * Math.PI },// Leg II Left
          { angles: [1.7, 1.9, 1.4], length: [3.5, 6.0, 7.0], spokeTarget: 0.45 * Math.PI },// Leg III Left (mid)
          { angles: [1.0, 0.8, 0.5], length: [5.0, 9.5, 12.0], spokeTarget: 0.15 * Math.PI },// Leg IV Left (up)
          // Right side:
          { angles: [0.65, 0.45, 0.75], length: [5, 10, 11], spokeTarget: 0.28 * Math.PI }, // Leg I Right (down)
          { angles: [0.95, 0.75, 1.15], length: [4.5, 8.5, 9.5], spokeTarget: 0.40 * Math.PI },// Leg II Right
          { angles: [1.45, 1.25, 1.75], length: [3.5, 6.0, 7.0], spokeTarget: 0.55 * Math.PI },// Leg III Right
          { angles: [2.15, 2.35, 2.65], length: [5.0, 9.5, 12.0], spokeTarget: 0.85 * Math.PI } // Leg IV Right (up)
        ];

        ctx.strokeStyle = ramp(0.05, T.dark ? 0.95 : 0.85);
        ctx.lineWidth = 0.9;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (let l = 0; l < 8; l++) {
          const isLeft = l < 4;
          const sign = isLeft ? -1 : 1;
          const legIdx = l % 4;

          // Leg articulation kinematics
          const legReach = [24, 20, 15, 25][legIdx];
          const legSweep = [1.25, 1.05, 0.5, -0.7][legIdx];
          const tipX = Math.sin(legSweep) * legReach * sign;
          const tipY = Math.cos(legSweep) * legReach;

          const kneeX = tipX * 0.6 + sign * 6;
          const kneeY = tipY * 0.45 - 4;

          ctx.beginPath();
          ctx.moveTo(sign * 2, legIdx * 1.2 - 2);
          ctx.lineTo(kneeX, kneeY);
          ctx.lineTo(tipX, tipY);
          ctx.stroke();

          // Tactile claw contact at spoke tip with micro-glow
          ctx.beginPath();
          ctx.arc(tipX, tipY, 1.1, 0, Math.PI * 2);
          ctx.fillStyle = ramp(0.5, 0.9);
          ctx.fill();
        }

        // Abdomen (Opisthosoma) with distinct cross pattern ("diadematus")
        // Araneus rests head down, so abdomen is positioned towards negative Y (upward)
        ctx.beginPath();
        ctx.ellipse(0, -6, 5.8, 8.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = ramp(0.05, T.dark ? 0.95 : 0.85);
        ctx.fill();
        ctx.lineWidth = 0.6;
        ctx.strokeStyle = ramp(0.2, 0.6);
        ctx.stroke();

        // Famous White Cross marking on dorsal abdomen
        ctx.fillStyle = hexAlpha(T.dark ? '#ffffff' : T.cardSolid, 0.88);
        // Vertical cross bar
        ctx.fillRect(-0.7, -11, 1.4, 8);
        // Horizontal cross bar
        ctx.fillRect(-3.2, -7.5, 6.4, 1.4);
        // Flanking companion white speckles
        ctx.beginPath();
        ctx.arc(-2.4, -4.5, 0.7, 0, Math.PI * 2);
        ctx.arc(2.4, -4.5, 0.7, 0, Math.PI * 2);
        ctx.arc(-2.0, -10.0, 0.6, 0, Math.PI * 2);
        ctx.arc(2.0, -10.0, 0.6, 0, Math.PI * 2);
        ctx.fill();

        // Cephalothorax (Prosoma) positioned below abdomen (head down)
        ctx.beginPath();
        ctx.ellipse(0, 3.5, 3.8, 4.6, 0, 0, Math.PI * 2);
        ctx.fillStyle = ramp(0.0, T.dark ? 0.9 : 0.8);
        ctx.fill();
        ctx.stroke();

        // Eye cluster (8 simple ocelli)
        ctx.fillStyle = ramp(0.7, 0.9);
        const eyes = [
          [-1.2, 6.8], [1.2, 6.8], [-0.5, 7.3], [0.5, 7.3],
          [-2.1, 5.8], [2.1, 5.8], [-2.3, 6.6], [2.3, 6.6]
        ];
        for (const [ex, ey] of eyes) {
          ctx.beginPath();
          ctx.arc(ex, ey, 0.45, 0, Math.PI * 2);
          ctx.fill();
        }

        // Chelicerae / pedipalps
        ctx.lineWidth = 0.6;
        ctx.strokeStyle = ramp(0.1, 0.8);
        ctx.beginPath();
        ctx.moveTo(-1.2, 7.5);
        ctx.lineTo(-2.2, 9.5);
        ctx.moveTo(1.2, 7.5);
        ctx.lineTo(2.2, 9.5);
        ctx.stroke();

        ctx.restore();

        // Fig 1 Caption and Callout Leaders
        cap(ctx, T, '1', 'ORB ARCHITECTURE: TENSEGRITY RADIALS & CAPTURE SPIRAL', 40, 995);

        // Leaders pointing cleanly to the 4 insets
        leader(ctx, T, hubX + 110, hubY - 75, 4, 645, 215);  // to Fig 2: Glue Droplets
        leader(ctx, T, hubX + 160, hubY + 40, 4, 660, 452);  // to Fig 3: Silk Toughness
        leader(ctx, T, hubX + 22, hubY + 18, 4, 660, 690);   // to Fig 4: Spider Leg Hub Acoustics
        leader(ctx, T, hubX - 145, hubY + 120, 4, 667, 905); // to Fig 5: Aerodynamic Wind Load

        // -----------------------------------------------------------
        // FIG 2: Plateau–Rayleigh Droplet Spooling (745, 215, r: 100)
        // -----------------------------------------------------------
        const f2 = { cx: 745, cy: 215, r: 100 };
        clipCircle(ctx, f2.cx, f2.cy, f2.r, () => {
          // Dark/Light inset ground
          ctx.fillStyle = T.card;
          ctx.fillRect(f2.cx - f2.r, f2.cy - f2.r, f2.r * 2, f2.r * 2);

          // Grid scale markings
          ctx.lineWidth = 0.4;
          ctx.strokeStyle = hexAlpha(T.hair, 0.25);
          for (let y = f2.cy - 75; y <= f2.cy + 75; y += 25) {
            ctx.beginPath();
            ctx.moveTo(f2.cx - 90, y);
            ctx.lineTo(f2.cx + 90, y);
            ctx.stroke();
          }

          // Horizontal silk thread running across
          const strandY = f2.cy - 8;
          ctx.lineWidth = 1.0;
          ctx.strokeStyle = ramp(0.05, 0.75);
          ctx.beginPath();
          ctx.moveTo(f2.cx - 95, strandY);
          ctx.lineTo(f2.cx + 95, strandY);
          ctx.stroke();

          // Plateau-Rayleigh Droplets spaced at λ ≈ 4.51 · d_core
          const dropCenters = [-60, -10, 42, 85];
          const dropletR = 17;

          for (let d = 0; d < dropCenters.length; d++) {
            const dx = f2.cx + dropCenters[d];
            const dy = strandY;

            // Aqueous glue droplet contour (prolate spheroid under capillary tension)
            const dropGrad = ctx.createRadialGradient(dx - 4, dy - 5, 2, dx, dy, dropletR);
            dropGrad.addColorStop(0, ramp(0.3, T.dark ? 0.75 : 0.6));
            dropGrad.addColorStop(0.7, ramp(0.15, T.dark ? 0.45 : 0.35));
            dropGrad.addColorStop(1, ramp(0.0, 0.2));

            ctx.fillStyle = dropGrad;
            ctx.beginPath();
            ctx.ellipse(dx, dy, dropletR * 1.15, dropletR * 0.9, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.lineWidth = 0.8;
            ctx.strokeStyle = ramp(0.25, 0.8);
            ctx.stroke();

            // Windlass silk spooling coil inside the droplet!
            // Flagelliform silk thread coils inside droplet due to capillary surface tension
            ctx.beginPath();
            ctx.lineWidth = 0.65;
            ctx.strokeStyle = ramp(0.8, 0.95);
            const coilTurns = 2.8;
            for (let c = 0; c < 35; c++) {
              const cNorm = c / 35;
              const cTh = cNorm * Math.PI * 2 * coilTurns + time * 1.2;
              const cRad = (1 - cNorm) * 8.5;
              const cxLoc = dx + Math.cos(cTh) * (cRad * 1.1);
              const cyLoc = dy + Math.sin(cTh) * (cRad * 0.8);
              if (c === 0) ctx.moveTo(cxLoc, cyLoc);
              else ctx.lineTo(cxLoc, cyLoc);
            }
            ctx.stroke();

            // Specular reflection highlight on droplet surface
            ctx.beginPath();
            ctx.ellipse(dx - 5, dy - 6, 4.0, 2.0, -0.4, 0, Math.PI * 2);
            ctx.fillStyle = hexAlpha(T.dark ? '#ffffff' : T.cardSolid, 0.8);
            ctx.fill();
          }

          // Wavelength leader notation: λ ≈ 4.51 · d_core
          const x1 = f2.cx - 60;
          const x2 = f2.cx - 10;
          const dimY = strandY + 28;
          ctx.lineWidth = 0.7;
          ctx.strokeStyle = ramp(0.65, 0.8);
          ctx.beginPath();
          ctx.moveTo(x1, dimY);
          ctx.lineTo(x2, dimY);
          ctx.moveTo(x1, dimY - 4);
          ctx.lineTo(x1, dimY + 4);
          ctx.moveTo(x2, dimY - 4);
          ctx.lineTo(x2, dimY + 4);
          ctx.stroke();

          tag(ctx, T, 'λ ≈ 4.51 d_core', (x1 + x2) * 0.5, dimY + 12, 'center');
          tag(ctx, T, 'WINDLASS CORE SPOOL', f2.cx, f2.cy - 48, 'center');
        });
        ring(ctx, T, f2.cx, f2.cy, f2.r);
        cap(ctx, T, '2', 'PLATEAU–RAYLEIGH GLUE SPOOLING', 640, f2.cy + f2.r + 18);

        // -----------------------------------------------------------
        // FIG 3: Stress-Strain Toughness Curve (745, 452, r: 85)
        // -----------------------------------------------------------
        const f3 = { cx: 745, cy: 452, r: 85 };
        clipCircle(ctx, f3.cx, f3.cy, f3.r, () => {
          ctx.fillStyle = T.card;
          ctx.fillRect(f3.cx - f3.r, f3.cy - f3.r, f3.r * 2, f3.r * 2);

          const ox = f3.cx - 58;
          const oy = f3.cy + 42;
          const graphW = 115;
          const graphH = 92;

          // Coordinate axes: σ (Stress, GPa) vs ε (Strain)
          ctx.lineWidth = 0.9;
          ctx.strokeStyle = ramp(0.0, 0.7);
          ctx.beginPath();
          ctx.moveTo(ox, oy - graphH);
          ctx.lineTo(ox, oy);
          ctx.lineTo(ox + graphW, oy);
          ctx.stroke();

          // Axis labels
          tag(ctx, T, 'σ (GPa)', ox - 4, oy - graphH - 4, 'left');
          tag(ctx, T, 'ε (Strain)', ox + graphW - 4, oy + 12, 'right');

          // Reference curve: High-tensile Steel (steep, brittle fracture at low strain)
          ctx.lineWidth = 0.8;
          ctx.setLineDash([2, 3]);
          ctx.strokeStyle = ramp(0.0, 0.4);
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.lineTo(ox + 8, oy - graphH * 0.85); // High modulus, fracture at ε ~ 0.03
          ctx.stroke();
          tag(ctx, T, 'STEEL', ox + 12, oy - graphH * 0.82, 'left');

          // Reference curve: Kevlar (high strength, ε ~ 0.04)
          ctx.strokeStyle = ramp(0.1, 0.5);
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.lineTo(ox + 18, oy - graphH * 0.95);
          ctx.stroke();
          tag(ctx, T, 'KEVLAR', ox + 22, oy - graphH * 0.95, 'left');
          ctx.setLineDash([]);

          // Dragline Silk Curve: Non-linear toe region, yield plateau, strain-hardening to σ ~ 1.3 GPa, ε ~ 0.35
          // Shaded area represents Work-of-Fracture Toughness W = ∫σ dε ≈ 160 MJ/m³
          const curvePts = [];
          const ptsCount = 40;
          for (let p = 0; p <= ptsCount; p++) {
            const u = p / ptsCount;
            const ex = ox + u * (graphW * 0.88);
            // Non-linear silk constitutive equation
            const ey = oy - (Math.pow(u, 0.6) * 0.45 + Math.pow(u, 2.6) * 0.55) * (graphH * 0.82);
            curvePts.push({ x: ex, y: ey });
          }

          // Shaded Toughness Area
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          for (const pt of curvePts) ctx.lineTo(pt.x, pt.y);
          ctx.lineTo(curvePts[curvePts.length - 1].x, oy);
          ctx.closePath();
          ctx.fillStyle = ramp(0.2, T.dark ? 0.35 : 0.22);
          ctx.fill();

          // Silk Stress-Strain Trace
          ctx.lineWidth = 1.4;
          ctx.strokeStyle = ramp(0.7, 0.95);
          ctx.beginPath();
          for (let i = 0; i < curvePts.length; i++) {
            if (i === 0) ctx.moveTo(curvePts[i].x, curvePts[i].y);
            else ctx.lineTo(curvePts[i].x, curvePts[i].y);
          }
          ctx.stroke();

          // Animated tensile extension operating point
          const liveU = (Math.sin(time * 2.2) * 0.5 + 0.5) * 0.95;
          const liveIdx = Math.floor(liveU * ptsCount);
          const livePt = curvePts[liveIdx];
          ctx.beginPath();
          ctx.arc(livePt.x, livePt.y, 2.6, 0, Math.PI * 2);
          ctx.fillStyle = ramp(0.9, 1.0);
          ctx.fill();

          // Ultimate fracture toughness badge
          tag(ctx, T, 'TOUGHNESS W ≈ 160 MJ/m³', f3.cx, f3.cy - 52, 'center');
          tag(ctx, T, 'MAJOR AMPULLATE', f3.cx + 26, f3.cy + 22, 'center');
        });
        ring(ctx, T, f3.cx, f3.cy, f3.r);
        cap(ctx, T, '3', 'DRAGLINE SILK TOUGHNESS & WORK', 640, f3.cy + f3.r + 18);

        // -----------------------------------------------------------
        // FIG 4: Octopedal Hub Acoustic Sensor (745, 690, r: 85)
        // -----------------------------------------------------------
        const f4 = { cx: 745, cy: 690, r: 85 };
        clipCircle(ctx, f4.cx, f4.cy, f4.r, () => {
          ctx.fillStyle = T.card;
          ctx.fillRect(f4.cx - f4.r, f4.cy - f4.r, f4.r * 2, f4.r * 2);

          // Polar radar rings for vibration amplitude sensing
          ctx.lineWidth = 0.5;
          for (let pr = 20; pr <= 70; pr += 18) {
            ctx.beginPath();
            ctx.arc(f4.cx, f4.cy, pr, 0, Math.PI * 2);
            ctx.strokeStyle = hexAlpha(T.hair, 0.28);
            ctx.stroke();
          }

          // 8 Spider leg contact rays at hub angles
          const legAngles = [
            -0.75 * Math.PI, -0.55 * Math.PI, -0.25 * Math.PI, -0.05 * Math.PI,
             0.25 * Math.PI,  0.45 * Math.PI,  0.75 * Math.PI,  0.95 * Math.PI
          ];

          // Incoming acoustic signal direction
          const sourceAngle = -0.6 * Math.PI + Math.sin(time * 0.8) * 0.4;
          const signalVectorX = f4.cx + Math.cos(sourceAngle) * 65;
          const signalVectorY = f4.cy + Math.sin(sourceAngle) * 65;

          // Dynamic polar sensitivity lobe directed toward prey pluck
          ctx.beginPath();
          ctx.lineWidth = 1.0;
          ctx.strokeStyle = ramp(0.65, 0.7);
          for (let th = 0; th <= Math.PI * 2; th += 0.1) {
            const dot = Math.max(0, Math.cos(th - sourceAngle));
            const lobeR = 18 + Math.pow(dot, 3) * 48;
            const lx = f4.cx + Math.cos(th) * lobeR;
            const ly = f4.cy + Math.sin(th) * lobeR;
            if (th === 0) ctx.moveTo(lx, ly);
            else ctx.lineTo(lx, ly);
          }
          ctx.closePath();
          ctx.fillStyle = ramp(0.3, T.dark ? 0.25 : 0.15);
          ctx.fill();
          ctx.stroke();

          // 8 Spider leg sensors with tension amplitude bars
          for (let i = 0; i < legAngles.length; i++) {
            const la = legAngles[i];
            const rayX = f4.cx + Math.cos(la) * 62;
            const rayY = f4.cy + Math.sin(la) * 62;

            // Sensitivity correlation to source angle
            const alignment = Math.max(0, Math.cos(la - sourceAngle));
            const pulse = (Math.sin(time * 6 - alignment * 4) * 0.5 + 0.5) * alignment;

            ctx.lineWidth = 0.8;
            ctx.strokeStyle = ramp(0.1, 0.6);
            ctx.beginPath();
            ctx.moveTo(f4.cx, f4.cy);
            ctx.lineTo(rayX, rayY);
            ctx.stroke();

            // Leg tarsal slit sensillum (vibration organ)
            const sensX = f4.cx + Math.cos(la) * (36 + pulse * 18);
            const sensY = f4.cy + Math.sin(la) * (36 + pulse * 18);
            ctx.beginPath();
            ctx.arc(sensX, sensY, 2.2 + pulse * 2.0, 0, Math.PI * 2);
            ctx.fillStyle = ramp(clamp(0.2 + alignment * 0.7, 0, 1), 0.9);
            ctx.fill();
          }

          // Incident prey vibration wave arrows
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = ramp(0.85, 0.85);
          ctx.beginPath();
          ctx.moveTo(signalVectorX, signalVectorY);
          ctx.lineTo(f4.cx + Math.cos(sourceAngle) * 22, f4.cy + Math.sin(sourceAngle) * 22);
          ctx.stroke();

          tag(ctx, T, 'OCTOPEDAL SLIT SENSILLA', f4.cx, f4.cy - 68, 'center');
          tag(ctx, T, 'DIRECTION VECTOR θ', f4.cx, f4.cy + 68, 'center');
        });
        ring(ctx, T, f4.cx, f4.cy, f4.r);
        cap(ctx, T, '4', 'HUB SENSOR ARRAY & DIRECTION FINDING', 640, f4.cy + f4.r + 18);

        // -----------------------------------------------------------
        // FIG 5: Wind Load Aerodynamic Deflection (745, 905, r: 78)
        // -----------------------------------------------------------
        const f5 = { cx: 745, cy: 905, r: 78 };
        clipCircle(ctx, f5.cx, f5.cy, f5.r, () => {
          ctx.fillStyle = T.card;
          ctx.fillRect(f5.cx - f5.r, f5.cy - f5.r, f5.r * 2, f5.r * 2);

          // Side-elevation cross section of web billowing under aerodynamic drag
          // Upwind boundary anchors
          const topX = f5.cx - 38;
          const topY = f5.cy - 52;
          const botX = f5.cx - 38;
          const botY = f5.cy + 52;

          // Wind stream vectors flowing from left to right
          const windSpeed = 3.2;
          ctx.lineWidth = 0.6;
          ctx.strokeStyle = ramp(0.2, 0.4);
          for (let wy = f5.cy - 45; wy <= f5.cy + 45; wy += 15) {
            const windShift = ((time * 30 + wy * 3) % 70) - 40;
            ctx.beginPath();
            ctx.moveTo(f5.cx - 65 + windShift, wy);
            ctx.lineTo(f5.cx - 45 + windShift, wy);
            ctx.stroke();
          }

          // Multiple load deflection profiles:
          // Profile 1: Undeflected planar equilibrium (dashed)
          ctx.lineWidth = 0.8;
          ctx.setLineDash([2, 3]);
          ctx.strokeStyle = ramp(0.0, 0.45);
          ctx.beginPath();
          ctx.moveTo(topX, topY);
          ctx.lineTo(botX, botY);
          ctx.stroke();
          ctx.setLineDash([]);

          // Dynamic wind gust deflection billowing
          const gust = Math.sin(time * windSpeed) * 0.25 + 0.75;
          const maxDeflection = 48 * gust;
          const apexX = f5.cx - 38 + maxDeflection;
          const apexY = f5.cy;

          // Bilateral catenary billow curve
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = ramp(0.75, 0.95);
          ctx.beginPath();
          ctx.moveTo(topX, topY);
          ctx.quadraticCurveTo(apexX + 8, apexY, botX, botY);
          ctx.stroke();

          // Sacrificial fuse yield zone indicator
          ctx.beginPath();
          ctx.arc(apexX + 2, apexY, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = ramp(0.9, 0.95);
          ctx.fill();

          // Reaction force vectors at anchor points
          ctx.lineWidth = 1.0;
          ctx.strokeStyle = ramp(0.1, 0.75);
          ctx.beginPath();
          ctx.moveTo(topX, topY);
          ctx.lineTo(topX - 16, topY - 12);
          ctx.moveTo(botX, botY);
          ctx.lineTo(botX - 16, botY + 12);
          ctx.stroke();

          tag(ctx, T, 'AERODYNAMIC DEFLECTION', f5.cx, f5.cy - 60, 'center');
          tag(ctx, T, 'HYSTERETIC DAMPING', f5.cx, f5.cy + 62, 'center');
        });
        ring(ctx, T, f5.cx, f5.cy, f5.r);
        cap(ctx, T, '5', 'WIND DRAG & SACRIFICIAL RESILIENCE', 640, f5.cy + f5.r + 18);

        // Footer verified equations and SI metadata
        drawFooter(
          ctx,
          T,
          'W = ∫ σ dε ≈ 160 MJ/m³ · c_t = √(T/μ) · λ_PR ≈ 4.51 · d_core',
          'Araneus diadematus · Major-Ampullate Tensegrity & Viscid Hydrodynamic Mechanics'
        );
      }
    };
  }
};

export const facts = {
  domain: 'Biomechanics · Arachnology · Tensegrity Acoustics',
  equation: 'W = \\int_{0}^{\\varepsilon_f} \\sigma\\, d\\varepsilon \\approx 160\\text{ MJ/m}^3, \\quad c_t = \\sqrt{T/\\mu}',
  equationNote:
    'Major ampullate dragline silk combines extreme tensile strength (σ ≈ 1.1–1.3 GPa) with non-linear extensibility, ' +
    'yielding work-of-fracture toughness triple that of Kevlar. Transverse acoustic wave velocity c_t scales with silk tension T and linear density μ.',
  facts: [
    {
      key: 'toughness',
      label: 'Dragline Silk Toughness',
      value: '160 MJ/m³ (3× Kevlar)',
      status: 'verified',
      source: 'Denny (1976) J. Exp. Biol.; Vollrath & Edmonds (1989) Nature'
    },
    {
      key: 'strength',
      label: 'Radial Tensile Strength',
      value: '1.1 – 1.3 GPa',
      status: 'verified',
      source: 'Sensenig et al. (2010) J. R. Soc. Interface'
    },
    {
      key: 'spooling',
      label: 'Plateau–Rayleigh Windlass Spooling',
      value: 'λ ≈ 4.51 · d_core (extensibility >250%)',
      status: 'verified',
      source: 'Elettro et al. (2016) PNAS 113(22)'
    },
    {
      key: 'sensing',
      label: 'Hub Tarsal Vibration Threshold',
      value: '< 10⁻⁸ m displacement (~10 Hz – 10 kHz)',
      status: 'verified',
      source: 'Mortimer et al. (2014) Adv. Mater. 26(30)'
    }
  ],
  params: [
    {
      id: 'spokes',
      label: 'Radial Spokes',
      unit: 'count',
      min: 16,
      max: 38,
      default: 28,
      step: 1
    },
    {
      id: 'tension',
      label: 'Silk Pre-Tension',
      unit: 'GPa',
      min: 0.3,
      max: 1.6,
      default: 1.0,
      step: 0.05
    },
    {
      id: 'vibration',
      label: 'Acoustic Pluck Wave',
      unit: 'μm',
      min: 0.1,
      max: 1.5,
      default: 0.8,
      step: 0.05
    }
  ]
};
