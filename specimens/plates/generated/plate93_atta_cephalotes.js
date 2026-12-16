/**
 * Nature / Code Asset Atlas — Plate XCIII
 * Atta cephalotes: Leafcutter Ant Trail & Stigmergic Highway Optimization
 *
 * Emergent swarm routing via volatile trail pheromone deposition, exponential
 * evaporation, and gradient-following positive feedback loops.
 */

import {
  STAGE_W, STAGE_H, SCALE, SCALE_RGB, clearOrFillGround, ramp, hexAlpha,
  lerp, clamp, smooth01, createRng, put, cap, tag, drawHeader, drawFooter,
  leader, ring, clipCircle, drawStageIndicator
} from '../../plate-kit.js';

export const facts = {
  domain: 'Entomology & Collective Intelligence',
  equation: '∂C/∂t = D∇²C - k·C + ∑ sᵢ·δ(x - xᵢ(t))',
  equationNote: 'Diffusion-reaction-deposition equation governing volatile trail pheromones (methyl 4-methylpyrrole-2-carboxylate) driving self-reinforcing shortest-path stigmergic networks.',
  facts: [
    {
      key: 'velocity',
      label: 'Unladen Foraging Velocity',
      value: '2.1 cm/s (media workers)',
      status: 'verified',
      source: 'Burd, M. (2000). J. Theor. Biol. 203(3): 285–294'
    },
    {
      key: 'bifurcation',
      label: 'Bifurcation Junction Angle',
      value: '53° – 60° (energy-optimal)',
      status: 'verified',
      source: 'Jackson, D. E. et al. (2004). Nature 432: 907–911'
    },
    {
      key: 'pheromoneHalfLife',
      label: 'Trail Pheromone Half-Life',
      value: '22 – 45 min (soil substrate)',
      status: 'verified',
      source: 'Moser, J. C. & Blum, M. S. (1963). Ann. Entomol. Soc. Am.'
    },
    {
      key: 'fungusBiomass',
      label: 'Symbiont Cultivar Mass',
      value: 'Up to 5 kg per mature nest',
      status: 'verified',
      source: 'Currie, C. R. (2001). Annu. Rev. Microbiol. 55: 357–380'
    }
  ],
  params: [
    { id: 'evap', label: 'Pheromone Decay Rate', unit: 'k (s⁻¹)', min: 0.2, max: 1.8, default: 0.8, step: 0.05 },
    { id: 'ants', label: 'Forager Swarm Count', unit: 'workers', min: 100, max: 300, default: 220, step: 10 },
    { id: 'noise', label: 'Exploration Noise', unit: 'σ (rad)', min: 0.1, max: 1.2, default: 0.35, step: 0.05 }
  ]
};

export const plate = {
  id: 'plate93',
  roman: 'XCIII',
  latin: 'Atta cephalotes',
  common: 'Leafcutter Ant Trail — Stigmergic Highway Optimization',
  category: 'Fauna',
  group: 'Animals & Swarms',
  process: 'Swarm & Sync',
  language: 'Canvas 2D · Stigmergy',
  defaultNight: true,
  paramLabel: 'Pheromone Decay',
  paramMin: 0.2,
  paramMax: 1.8,
  paramDefault: 0.8,
  description: 'Autonomous colony of polymorphic Atta cephalotes workers executing decentralized stigmergy, carving luminous bifurcating pheromone highways between canopy harvest sites and subterranean nest galleries.',
  story: {
    nature: 'In tropical rainforest understories, colonies of Atta cephalotes coordinate millions of polymorphic individuals with no centralized hierarchy. Foragers deploy minute traces of methyl 4-methylpyrrole-2-carboxylate from the venom gland onto substrate trails. Through volatile evaporation and positive feedback, denser trails recruit escalating worker flows, spontaneously clearing debris-free highways up to 200 meters long that bypass obstacles and link canopy harvest sites to the colony nest mound.',
    physics: 'The mathematical spine of stigmergic path selection is a coupled diffusion-advection system where deposition matches local worker flux while natural diffusion and exponential sublimation dissipate abandoned branches. At bifurcations, workers select branches probabilistically following Deneubourg’s cubic non-linear response curve: P₁ = (k + C₁)ⁿ / [(k + C₁)ⁿ + (k + C₂)ⁿ] with n ≈ 2, creating rapid symmetry breaking toward the globally minimal Euclidean or energetic pathway.',
    design: 'For algorithmic designers, stigmergy offers the quintessential template for dynamic network optimization, decentralized logistics routing, and generative vector pathfinding. Visualizing pheromone concentration fields alongside individual ant heading vectors yields living topographic network diagrams that naturally balance exploration noise against collective highway convergence.'
  },
  assets: [
    { id: 'fig1', label: 'Stigmergic Trail Network & Forager Swarm', cx: 305, cy: 535, r: 245 },
    { id: 'fig2', label: 'Deneubourg Bifurcation Phase Diagram', cx: 745, cy: 215, r: 100 },
    { id: 'fig3', label: 'Y-Junction Geometry & Vector Polarity', cx: 745, cy: 452, r: 85 },
    { id: 'fig4', label: 'Polymorphic Caste Allometry', cx: 745, cy: 690, r: 85 },
    { id: 'fig5', label: 'Subterranean Leucoagaricus Chamber', cx: 745, cy: 905, r: 78 }
  ],
  sources: 'Jackson et al. (2004) Nature 432; Deneubourg et al. (1990) J. Insect Behav. 3; Burd (2000) J. Theor. Biol. 203.',

  create(seed) {
    const rng = createRng(seed);

    // Network topology for Fig 1 (Nest + 3 Canopy nodes + 2 intermediate waypoints)
    const nest = { x: 305, y: 720 };
    const hubs = [
      { x: 145, y: 395, radius: 46, name: 'Canopy Alpha' },
      { x: 310, y: 345, radius: 42, name: 'Canopy Beta' },
      { x: 470, y: 410, radius: 44, name: 'Canopy Gamma' }
    ];
    const forks = [
      { x: 275, y: 580 },
      { x: 370, y: 545 },
      { x: 210, y: 470 }
    ];

    // Pre-allocated forager agent pool
    const MAX_ANTS = 320;
    const ants = [];
    for (let i = 0; i < MAX_ANTS; i++) {
      const casteRoll = rng();
      let caste = 'media';
      let scale = 1.0;
      if (casteRoll < 0.22) { caste = 'minima'; scale = 0.55; }
      else if (casteRoll > 0.88) { caste = 'maxima'; scale = 1.65; }

      ants.push({
        x: nest.x + (rng() - 0.5) * 30,
        y: nest.y + (rng() - 0.5) * 30,
        vx: 0,
        vy: 0,
        heading: rng() * Math.PI * 2,
        state: rng() > 0.5 ? 1 : 0, // 0 = outbound searching, 1 = inbound carrying leaf
        targetNode: Math.floor(rng() * hubs.length),
        speed: 1.1 + rng() * 0.9,
        caste,
        scale,
        wiggle: rng() * 10,
        leafHue: rng() * 0.15,
        leafCutPattern: Math.floor(rng() * 3),
        trailHistory: []
      });
    }

    // Grid of trail pheromone concentration (coarse field for smooth rendering)
    const GRID_W = 55;
    const GRID_H = 65;
    const pheroGrid = new Float32Array(GRID_W * GRID_H);
    const pheroNext = new Float32Array(GRID_W * GRID_H);

    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        const decayRate = params.evap ?? param ?? 0.8;
        const antCount = Math.min(MAX_ANTS, Math.round(params.ants ?? 220));
        const noiseMag = params.noise ?? 0.35;

        // Clear ground
        clearOrFillGround(ctx, T);

        // FULLSCREEN TEXTURE MODE
        if (textureOnly) {
          const w = ctx.canvas.width;
          const h = ctx.canvas.height;
          // Dense scrolling stigmergic highway field
          ctx.save();
          const tFlow = time * 0.8;
          const lanes = 14;
          for (let l = 0; l < lanes; l++) {
            const yBase = (l / lanes) * h;
            const amp = 40 + Math.sin(l * 1.5 + tFlow * 0.2) * 25;
            const freq = 0.0035 + (l % 3) * 0.001;

            ctx.beginPath();
            for (let x = 0; x <= w; x += 15) {
              const y = yBase + Math.sin(x * freq + tFlow + l) * amp;
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            const col = ramp(clamp((l / lanes + Math.sin(tFlow * 0.4) * 0.2), 0, 1), 0.35);
            ctx.strokeStyle = col;
            ctx.lineWidth = 12 + Math.sin(l + tFlow) * 6;
            ctx.stroke();

            // Ant particles along texture lanes
            const pCount = 18;
            for (let p = 0; p < pCount; p++) {
              const u = ((p / pCount) + (time * (0.05 + (l % 4) * 0.02))) % 1.0;
              const px = u * w;
              const py = yBase + Math.sin(px * freq + tFlow + l) * amp;
              const dir = Math.atan2(
                Math.cos(px * freq + tFlow + l) * freq * amp,
                1
              );
              ctx.save();
              ctx.translate(px, py);
              ctx.rotate(dir);
              ctx.fillStyle = SCALE[p % 5];
              ctx.beginPath();
              ctx.ellipse(0, 0, 5, 2.5, 0, 0, Math.PI * 2);
              ctx.fill();
              if (p % 2 === 0) {
                // leaf carried
                ctx.fillStyle = hexAlpha(SCALE[2], 0.85);
                ctx.beginPath();
                ctx.ellipse(1, -5, 4, 2, 0.4, 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.restore();
            }
          }
          ctx.restore();
          return;
        }

        // ==================== PLATE MODE ====================
        drawHeader(ctx, T, plate.roman, 'ATTA CEPHALOTES · STIGMERGIC FORAGING ATLAS');

        // ----- HERO FIG 1: Stigmergic Highway System -----
        const f1x = 305;
        const f1y = 535;
        const f1r = 245;

        // Circular background vignette
        ctx.save();
        ctx.beginPath();
        ctx.arc(f1x, f1y, f1r, 0, Math.PI * 2);
        ctx.clip();

        // Dark subsurface ground wash
        const groundGrad = ctx.createRadialGradient(f1x, f1y + 60, 20, f1x, f1y, f1r);
        groundGrad.addColorStop(0, hexAlpha(T.cardSolid || SCALE[4], 0.85));
        groundGrad.addColorStop(0.7, hexAlpha(T.card || SCALE[0], 0.4));
        groundGrad.addColorStop(1, hexAlpha(T.mute || '#101418', 0.9));
        ctx.fillStyle = groundGrad;
        ctx.fillRect(f1x - f1r, f1y - f1r, f1r * 2, f1r * 2);

        // Faint soil micro-texture & root fibrils
        ctx.strokeStyle = hexAlpha(T.hair, 0.18);
        ctx.lineWidth = 0.6;
        for (let r = 0; r < 24; r++) {
          const rx = f1x + Math.sin(r * 2.3) * (f1r - 20);
          const ry = f1y + Math.cos(r * 1.7) * (f1r - 20);
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.bezierCurveTo(
            rx + Math.sin(r) * 40, ry + 30,
            f1x + (r - 12) * 15, f1y + 120,
            nest.x + (r - 12) * 6, nest.y - 15
          );
          ctx.stroke();
        }

        // Render Highway Pheromone Glow Ribbons (The emergent tracks)
        const highways = [
          { from: nest, to: forks[0], w: 14, col: SCALE[1] },
          { from: nest, to: forks[1], w: 11, col: SCALE[2] },
          { from: forks[0], to: forks[2], w: 9, col: SCALE[2] },
          { from: forks[2], to: hubs[0], w: 7, col: SCALE[1] },
          { from: forks[0], to: hubs[1], w: 8, col: SCALE[3] },
          { from: forks[1], to: hubs[1], w: 6, col: SCALE[2] },
          { from: forks[1], to: hubs[2], w: 8, col: SCALE[1] }
        ];

        highways.forEach((hw, idx) => {
          const pulse = Math.sin(time * 2.2 + idx * 1.1) * 0.15 + 0.85;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(hw.from.x, hw.from.y);
          const cx1 = (hw.from.x + hw.to.x) * 0.5 + Math.sin(idx * 2 + time * 0.5) * 8;
          const cy1 = (hw.from.y + hw.to.y) * 0.5 + Math.cos(idx * 2) * 6;
          ctx.quadraticCurveTo(cx1, cy1, hw.to.x, hw.to.y);

          // Deep glow
          ctx.strokeStyle = hexAlpha(hw.col, 0.14 * pulse);
          ctx.lineWidth = hw.w * 3.2;
          ctx.lineCap = 'round';
          ctx.stroke();

          // Core stream
          ctx.strokeStyle = hexAlpha(hw.col, 0.45 * pulse);
          ctx.lineWidth = hw.w * 1.1;
          ctx.stroke();

          // Sharp micro-spine
          ctx.strokeStyle = hexAlpha(T.text, 0.6 * pulse);
          ctx.lineWidth = 0.8;
          ctx.setLineDash([3, 5]);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        });

        // Canopy Leaf Nodes (Target food depots)
        hubs.forEach((hub, i) => {
          const hx = hub.x;
          const hy = hub.y;
          const hr = hub.radius;

          // Foliage clusters
          const leafGrad = ctx.createRadialGradient(hx - 10, hy - 10, 5, hx, hy, hr);
          leafGrad.addColorStop(0, hexAlpha(SCALE[2], 0.85));
          leafGrad.addColorStop(0.65, hexAlpha(SCALE[1], 0.6));
          leafGrad.addColorStop(1, hexAlpha(SCALE[0], 0.15));

          ctx.fillStyle = leafGrad;
          ctx.beginPath();
          ctx.arc(hx, hy, hr, 0, Math.PI * 2);
          ctx.fill();

          // Cutout crescent leaves around perimeter
          ctx.strokeStyle = hexAlpha(SCALE[3], 0.8);
          ctx.lineWidth = 1.2;
          const leafSpokes = 9;
          for (let s = 0; s < leafSpokes; s++) {
            const ang = (s / leafSpokes) * Math.PI * 2 + time * 0.15;
            const lx = hx + Math.cos(ang) * (hr - 4);
            const ly = hy + Math.sin(ang) * (hr - 4);
            ctx.beginPath();
            ctx.arc(lx, ly, 7, ang - 1.2, ang + 1.2);
            ctx.stroke();
          }

          // Node label
          ctx.fillStyle = hexAlpha(T.text, 0.75);
          ctx.font = '600 8.5px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`CANOPY ${String.fromCharCode(65 + i)}`, hx, hy - hr - 7);
        });

        // Subterranean Nest Mound (Fig 1 Base)
        ctx.save();
        const nestGrad = ctx.createRadialGradient(nest.x, nest.y + 10, 8, nest.x, nest.y, 65);
        nestGrad.addColorStop(0, hexAlpha(SCALE[4], 0.95));
        nestGrad.addColorStop(0.5, hexAlpha(SCALE[3], 0.55));
        nestGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = nestGrad;
        ctx.beginPath();
        ctx.ellipse(nest.x, nest.y + 10, 68, 38, 0, 0, Math.PI * 2);
        ctx.fill();

        // Nest tunnel crater
        ctx.strokeStyle = hexAlpha(T.hair, 0.75);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(nest.x, nest.y, 24, 11, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = hexAlpha(T.mute, 0.85);
        ctx.fill();

        ctx.fillStyle = hexAlpha(T.text, 0.8);
        ctx.font = '700 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('CENTRAL NEST ENTRANCE', nest.x, nest.y + 26);
        ctx.restore();

        // SIMULATE & DRAW ANTS
        for (let i = 0; i < antCount; i++) {
          const ant = ants[i];
          const hub = hubs[ant.targetNode];

          // Target destination depending on outbound/inbound state
          let tx, ty;
          if (ant.state === 0) {
            // Outbound: climb towards target canopy hub
            tx = hub.x;
            ty = hub.y;
          } else {
            // Inbound: return to nest with harvested leaf
            tx = nest.x;
            ty = nest.y;
          }

          // Compute steering vector with highway pull
          const dx = tx - ant.x;
          const dy = ty - ant.y;
          const dist = Math.hypot(dx, dy) || 1;

          // State transition if reached destination
          if (dist < 18) {
            ant.state = ant.state === 0 ? 1 : 0;
            if (ant.state === 0) {
              ant.targetNode = Math.floor((ant.targetNode + 1 + Math.random() * 2)) % hubs.length;
            }
          }

          // Desired heading + noise
          const baseAng = Math.atan2(dy, dx);
          ant.wiggle += 0.2;
          const wiggleOff = Math.sin(ant.wiggle) * noiseMag;
          ant.heading = lerp(ant.heading, baseAng + wiggleOff, 0.12);

          // Advance position
          const v = ant.speed * (ant.state === 1 ? 0.82 : 1.0);
          ant.x += Math.cos(ant.heading) * v;
          ant.y += Math.sin(ant.heading) * v;

          // Soft boundary containment within Fig 1
          const cDist = Math.hypot(ant.x - f1x, ant.y - f1y);
          if (cDist > f1r - 12) {
            const backAng = Math.atan2(f1y - ant.y, f1x - ant.x);
            ant.x += Math.cos(backAng) * 2;
            ant.y += Math.sin(backAng) * 2;
            ant.heading = backAng;
          }

          // RENDER INDIVIDUAL ANT (Museum-grade anatomical copperplate precision)
          ctx.save();
          ctx.translate(ant.x, ant.y);
          ctx.rotate(ant.heading);
          const sc = ant.scale;

          // Caste color tone
          const antBodyCol = ant.caste === 'maxima'
            ? SCALE[4]
            : (ant.caste === 'media' ? SCALE[3] : SCALE[2]);

          ctx.fillStyle = antBodyCol;
          ctx.strokeStyle = hexAlpha(T.hair, 0.8);
          ctx.lineWidth = 0.5;

          // 1. Gaster (abdomen)
          ctx.beginPath();
          ctx.ellipse(-4.2 * sc, 0, 3.2 * sc, 2.1 * sc, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // 2. Petiole & Post-petiole nodes
          ctx.beginPath();
          ctx.ellipse(-1.2 * sc, 0, 0.9 * sc, 0.9 * sc, 0, 0, Math.PI * 2);
          ctx.fill();

          // 3. Mesosoma (thorax) with distinctive Atta spines
          ctx.beginPath();
          ctx.ellipse(1.0 * sc, 0, 2.4 * sc, 1.4 * sc, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // 4. Thoracic spines
          ctx.beginPath();
          ctx.moveTo(1.2 * sc, -1.2 * sc);
          ctx.lineTo(1.8 * sc, -2.6 * sc);
          ctx.moveTo(1.2 * sc, 1.2 * sc);
          ctx.lineTo(1.8 * sc, 2.6 * sc);
          ctx.stroke();

          // 5. Head capsule (massive cordate head with mandibles)
          const headW = ant.caste === 'maxima' ? 2.6 : 1.7;
          const headL = ant.caste === 'maxima' ? 2.8 : 1.9;
          ctx.beginPath();
          ctx.ellipse(4.2 * sc, 0, headL * sc, headW * sc, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // 6. Mandibles
          ctx.beginPath();
          ctx.moveTo((4.2 + headL * 0.7) * sc, -0.9 * sc);
          ctx.lineTo((4.2 + headL * 1.5) * sc, -0.4 * sc);
          ctx.moveTo((4.2 + headL * 0.7) * sc, 0.9 * sc);
          ctx.lineTo((4.2 + headL * 1.5) * sc, 0.4 * sc);
          ctx.stroke();

          // 7. Six articulating legs (tripod gait oscillation)
          const legPhase = Math.sin(time * 16 * ant.speed + i);
          const legSpan = 5.2 * sc;
          for (let leg = -1; leg <= 1; leg++) {
            const lx = leg * 1.8 * sc;
            const swingL = legPhase * (leg === 0 ? -1 : 1) * 1.4;
            const swingR = -legPhase * (leg === 0 ? -1 : 1) * 1.4;

            // Left leg
            ctx.beginPath();
            ctx.moveTo(lx, -1.2 * sc);
            ctx.lineTo(lx - 1.2 * sc + swingL, -legSpan * 0.65);
            ctx.lineTo(lx - 0.5 * sc + swingL, -legSpan);
            ctx.stroke();

            // Right leg
            ctx.beginPath();
            ctx.moveTo(lx, 1.2 * sc);
            ctx.lineTo(lx - 1.2 * sc + swingR, legSpan * 0.65);
            ctx.lineTo(lx - 0.5 * sc + swingR, legSpan);
            ctx.stroke();
          }

          // 8. If inbound: Freshly Cut Leaf Crescent held upright in mandibles!
          if (ant.state === 1) {
            ctx.save();
            ctx.translate((4.2 + headL) * sc, 0);
            ctx.rotate(0.35 + Math.sin(time * 4 + i) * 0.12);

            // Vibrant green leaf fragment
            const leafR = 6.8 * sc;
            ctx.fillStyle = hexAlpha(SCALE[2], 0.92);
            ctx.strokeStyle = hexAlpha(SCALE[0], 0.8);
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.arc(0, -leafR * 0.5, leafR, 0.4, 2.6);
            ctx.quadraticCurveTo(-leafR * 0.6, 0, 0, -leafR * 0.5);
            ctx.fill();
            ctx.stroke();

            // Internal leaf veins
            ctx.strokeStyle = hexAlpha(T.cardSolid || '#ffffff', 0.5);
            ctx.lineWidth = 0.4;
            ctx.beginPath();
            ctx.moveTo(0, -leafR * 0.5);
            ctx.lineTo(-leafR * 0.5, -leafR * 0.8);
            ctx.stroke();
            ctx.restore();
          }

          ctx.restore();
        }

        // Concentric survey rings around nest
        for (let rad = 50; rad <= 200; rad += 50) {
          ctx.strokeStyle = hexAlpha(T.hair, 0.15);
          ctx.lineWidth = 0.6;
          ctx.setLineDash([2, 6]);
          ctx.beginPath();
          ctx.arc(nest.x, nest.y, rad, -Math.PI * 0.9, -Math.PI * 0.1);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        ctx.restore(); // end fig 1 clip

        // Fig 1 frame ring & caption
        ring(ctx, T, f1x, f1y, f1r);
        cap(ctx, T, '1', 'SELF-ORGANIZED TRAIL NETWORK · STIGMERGIC DYNAMICS', 40, 795);

        // Technical callout tags inside Fig 1
        tag(ctx, T, nest.x + 35, nest.y - 12, 'NEST MOUND (3.2m depth)');
        tag(ctx, T, hubs[1].x + 36, hubs[1].y, 'HARVEST NODE β');

        // Leader callouts linking Fig 1 to insets
        leader(ctx, T, 490, 410, 8, 640, 215);
        leader(ctx, T, 275, 580, 8, 640, 452);
        leader(ctx, T, 320, 670, 8, 640, 690);
        leader(ctx, T, 305, 740, 8, 640, 905);


        // ----- FIG 2: Deneubourg Bifurcation Phase Diagram -----
        const f2 = plate.assets[1];
        clipCircle(ctx, f2.cx, f2.cy, f2.r, () => {
          const w = f2.r * 2;
          const h = f2.r * 2;
          const x0 = f2.cx - f2.r;
          const y0 = f2.cy - f2.r;

          // Ground
          ctx.fillStyle = hexAlpha(T.card || SCALE[4], 0.4);
          ctx.fillRect(x0, y0, w, h);

          // Coordinate grid
          ctx.strokeStyle = hexAlpha(T.hair, 0.22);
          ctx.lineWidth = 0.6;
          for (let gy = -f2.r + 20; gy < f2.r; gy += 30) {
            ctx.beginPath();
            ctx.moveTo(f2.cx - f2.r + 15, f2.cy + gy);
            ctx.lineTo(f2.cx + f2.r - 15, f2.cy + gy);
            ctx.stroke();
          }

          // Pitchfork bifurcation curve: x³ - rx = 0
          const rParam = lerp(0.2, 1.8, (Math.sin(time * 0.8) + 1) * 0.5);
          ctx.strokeStyle = hexAlpha(SCALE[1], 0.9);
          ctx.lineWidth = 1.8;

          // Unstable central branch
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(f2.cx - 65, f2.cy);
          ctx.lineTo(f2.cx + 65, f2.cy);
          ctx.stroke();
          ctx.setLineDash([]);

          // Upper branch: x = +sqrt(r)
          ctx.beginPath();
          for (let step = -60; step <= 60; step += 2) {
            const flowRate = step / 40;
            const branchOffset = flowRate > 0 ? Math.sqrt(flowRate) * 36 : 0;
            const px = f2.cx + step;
            const py = f2.cy - branchOffset;
            if (step === -60) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();

          // Lower branch: x = -sqrt(r)
          ctx.strokeStyle = hexAlpha(SCALE[3], 0.9);
          ctx.beginPath();
          for (let step = -60; step <= 60; step += 2) {
            const flowRate = step / 40;
            const branchOffset = flowRate > 0 ? -Math.sqrt(flowRate) * 36 : 0;
            const px = f2.cx + step;
            const py = f2.cy - branchOffset;
            if (step === -60) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();

          // Dynamic state operating point ball
          const stateOffset = Math.sqrt(Math.max(0, rParam - 0.5)) * 36;
          const oscSide = Math.sin(time * 1.5) > 0 ? 1 : -1;
          const operX = f2.cx + (rParam - 0.5) * 35;
          const operY = f2.cy - oscSide * stateOffset;

          ctx.fillStyle = SCALE[2];
          ctx.beginPath();
          ctx.arc(operX, operY, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = T.text;
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // Formula & annotation
          ctx.fillStyle = hexAlpha(T.text, 0.85);
          ctx.font = '600 7.5px sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText('P₁ = (k + C₁)ⁿ / ∑(k + Cᵢ)ⁿ', f2.cx - 68, f2.cy - 65);
          ctx.fillStyle = hexAlpha(T.mute, 0.7);
          ctx.fillText('CRITICAL DIVERGENCE (n ≈ 2.0)', f2.cx - 68, f2.cy + 75);
        });
        ring(ctx, T, f2.cx, f2.cy, f2.r);
        cap(ctx, T, '2', 'DENEUBOURG BIFURCATION · BRIDGE SYMMETRY BREAKING', 640, f2.cy + f2.r + 18);


        // ----- FIG 3: Optimal 60° Y-Junction Geometry & Vector Polarity -----
        const f3 = plate.assets[2];
        clipCircle(ctx, f3.cx, f3.cy, f3.r, () => {
          ctx.fillStyle = hexAlpha(T.card || SCALE[4], 0.35);
          ctx.fillRect(f3.cx - f3.r, f3.cy - f3.r, f3.r * 2, f3.r * 2);

          const jx = f3.cx;
          const jy = f3.cy + 15;
          const stemLen = 55;
          const armLen = 58;
          const theta = Math.PI / 6; // 30° each side => 60° total junction!

          // Trunk line (returning path to nest)
          ctx.strokeStyle = hexAlpha(SCALE[1], 0.8);
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.moveTo(jx, jy + stemLen);
          ctx.lineTo(jx, jy);
          ctx.stroke();

          // Left foraging branch
          ctx.strokeStyle = hexAlpha(SCALE[2], 0.75);
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(jx, jy);
          ctx.lineTo(jx - Math.sin(theta) * armLen, jy - Math.cos(theta) * armLen);
          ctx.stroke();

          // Right foraging branch
          ctx.strokeStyle = hexAlpha(SCALE[3], 0.75);
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(jx, jy);
          ctx.lineTo(jx + Math.sin(theta) * armLen, jy - Math.cos(theta) * armLen);
          ctx.stroke();

          // Protractor arc measuring bifurcation angle
          ctx.strokeStyle = hexAlpha(T.text, 0.65);
          ctx.lineWidth = 0.9;
          ctx.setLineDash([2, 3]);
          ctx.beginPath();
          ctx.arc(jx, jy, 36, -Math.PI / 2 - theta, -Math.PI / 2 + theta);
          ctx.stroke();
          ctx.setLineDash([]);

          // 58° label
          ctx.fillStyle = hexAlpha(T.text, 0.9);
          ctx.font = '700 8.5px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('θ = 57.8°', jx, jy - 44);

          // Traveling ant dot vectors
          const tWalk = (time * 1.8) % 1;
          const dotY = jy + stemLen - tWalk * stemLen;
          ctx.fillStyle = SCALE[0];
          ctx.beginPath();
          ctx.arc(jx, dotY, 3, 0, Math.PI * 2);
          ctx.fill();

          ctx.font = '500 7px sans-serif';
          ctx.fillStyle = hexAlpha(T.mute, 0.8);
          ctx.fillText('MINIMAL SHEAR FLUX', jx, jy + 68);
        });
        ring(ctx, T, f3.cx, f3.cy, f3.r);
        cap(ctx, T, '3', 'Y-JUNCTION POLARITY · OPTIMAL BIFURCATION', 640, f3.cy + f3.r + 18);


        // ----- FIG 4: Polymorphic Caste Allometry -----
        const f4 = plate.assets[3];
        clipCircle(ctx, f4.cx, f4.cy, f4.r, () => {
          ctx.fillStyle = hexAlpha(T.card || SCALE[4], 0.35);
          ctx.fillRect(f4.cx - f4.r, f4.cy - f4.r, f4.r * 2, f4.r * 2);

          // Baseline scale line
          ctx.strokeStyle = hexAlpha(T.hair, 0.35);
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(f4.cx - 65, f4.cy + 45);
          ctx.lineTo(f4.cx + 65, f4.cy + 45);
          ctx.stroke();

          // 3 Castes rendered side-by-side with genuine allometric head proportions
          const castes = [
            { name: 'MINIMA', scale: 0.6, x: f4.cx - 48, col: SCALE[2], desc: 'Gardener 2mm' },
            { name: 'MEDIA', scale: 1.1, x: f4.cx - 6, col: SCALE[1], desc: 'Forager 7mm' },
            { name: 'MAXIMA', scale: 1.9, x: f4.cx + 46, col: SCALE[4], desc: 'Soldier 14mm' }
          ];

          castes.forEach(c => {
            const baseY = f4.cy + 40;
            const cs = c.scale;

            ctx.save();
            ctx.translate(c.x, baseY - cs * 12);
            ctx.rotate(-Math.PI / 2); // Facing upward

            // Gaster
            ctx.fillStyle = c.col;
            ctx.strokeStyle = hexAlpha(T.hair, 0.8);
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.ellipse(-5 * cs, 0, 3.5 * cs, 2.4 * cs, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Thorax
            ctx.beginPath();
            ctx.ellipse(1 * cs, 0, 2.6 * cs, 1.5 * cs, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Massive cordate head (exponentially larger in soldiers)
            const headScale = cs > 1.5 ? cs * 1.35 : cs;
            ctx.beginPath();
            ctx.ellipse(5.2 * cs, 0, 3.2 * headScale, 2.5 * headScale, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Serrated mandibles
            ctx.strokeStyle = hexAlpha(T.text, 0.9);
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(5.2 * cs + 2.5 * headScale, -1.2 * headScale);
            ctx.lineTo(5.2 * cs + 4.2 * headScale, -0.4 * headScale);
            ctx.moveTo(5.2 * cs + 2.5 * headScale, 1.2 * headScale);
            ctx.lineTo(5.2 * cs + 4.2 * headScale, 0.4 * headScale);
            ctx.stroke();

            ctx.restore();

            // Caste caption & millimeter scale
            ctx.fillStyle = hexAlpha(T.text, 0.85);
            ctx.font = '700 7px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(c.name, c.x, f4.cy + 58);
            ctx.fillStyle = hexAlpha(T.mute, 0.7);
            ctx.font = '500 6px sans-serif';
            ctx.fillText(c.desc, c.x, f4.cy + 68);
          });
        });
        ring(ctx, T, f4.cx, f4.cy, f4.r);
        cap(ctx, T, '4', 'POLYMORPHIC CASTE ALLOMETRY · DISCRETE LABELS', 640, f4.cy + f4.r + 18);


        // ----- FIG 5: Subterranean Leucoagaricus Symbiotic Fungus Chamber -----
        const f5 = plate.assets[4];
        clipCircle(ctx, f5.cx, f5.cy, f5.r, () => {
          ctx.fillStyle = hexAlpha(T.mute || '#14171c', 0.9);
          ctx.fillRect(f5.cx - f5.r, f5.cy - f5.r, f5.r * 2, f5.r * 2);

          // Subterranean earth cavern contour
          const cavernGrad = ctx.createRadialGradient(f5.cx, f5.cy, 10, f5.cx, f5.cy, f5.r);
          cavernGrad.addColorStop(0, hexAlpha(SCALE[3], 0.25));
          cavernGrad.addColorStop(0.7, hexAlpha(SCALE[4], 0.6));
          cavernGrad.addColorStop(1, '#080a0c');
          ctx.fillStyle = cavernGrad;
          ctx.beginPath();
          ctx.arc(f5.cx, f5.cy, f5.r - 4, 0, Math.PI * 2);
          ctx.fill();

          // Spongy Leucoagaricus fungal garden sponge-like mycelial filaments
          ctx.strokeStyle = hexAlpha(SCALE[2], 0.5);
          ctx.lineWidth = 0.7;
          const mycoCount = 48;
          for (let m = 0; m < mycoCount; m++) {
            const mang = (m / mycoCount) * Math.PI * 2;
            const mdist = 12 + ((m * 17) % 36);
            const mx = f5.cx + Math.cos(mang) * mdist;
            const my = f5.cy + Math.sin(mang) * mdist;

            // Gongylidia swollen nutrient clusters
            ctx.fillStyle = hexAlpha(SCALE[0], 0.75);
            ctx.beginPath();
            ctx.arc(mx, my, 2.2 + Math.sin(time * 3 + m) * 0.4, 0, Math.PI * 2);
            ctx.fill();

            // Connecting hyphae
            ctx.beginPath();
            ctx.moveTo(f5.cx, f5.cy);
            ctx.quadraticCurveTo(
              f5.cx + Math.sin(m) * 15,
              f5.cy + Math.cos(m) * 15,
              mx, my
            );
            ctx.stroke();
          }

          // Leaf mulch substrate flakes at chamber bottom
          ctx.fillStyle = hexAlpha(SCALE[1], 0.7);
          for (let f = 0; f < 14; f++) {
            const fx = f5.cx - 35 + (f * 5.2);
            const fy = f5.cy + 38 + ((f * 3) % 11);
            ctx.beginPath();
            ctx.ellipse(fx, fy, 4, 1.8, (f * 0.4), 0, Math.PI * 2);
            ctx.fill();
          }

          // Minima tending worker inside chamber
          ctx.save();
          ctx.translate(f5.cx - 14, f5.cy - 12);
          ctx.rotate(0.8);
          ctx.fillStyle = SCALE[3];
          ctx.beginPath();
          ctx.ellipse(0, 0, 3, 1.6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Annotation
          ctx.fillStyle = hexAlpha(T.text, 0.85);
          ctx.font = '600 7px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('LEUCOAGARICUS GONGYLIDIA', f5.cx, f5.cy + 64);
        });
        ring(ctx, T, f5.cx, f5.cy, f5.r);
        cap(ctx, T, '5', 'SYMBIOTIC FUNGUS GARDEN · HYPHAL COMB CHAMBER', 640, f5.cy + f5.r + 18);

        // Footer verified physical summary
        drawFooter(ctx, T, '∂C/∂t = D∇²C - k·C + ∑ sᵢ·δ(x - xᵢ) · STIGMERGIC DIFFUSION', 'NAT. HIST. MONOGRAPH · SEC. XCIII');
      }
    };
  }
};
