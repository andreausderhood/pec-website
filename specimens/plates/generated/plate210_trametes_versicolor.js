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
  drawStageIndicator,
} from '../../plate-kit.js';

export const plate = {
  id: 'plate210',
  roman: 'CCX',
  latin: 'Trametes versicolor',
  common: 'Turkey Tail Polypore — Concentric Circadian Rosette Fans & Pore Lattice',
  category: 'Mycology & Structural Growth',
  group: 'Trees & Fungi',
  process: 'Packing & Cells',
  language: 'Canvas 2D · Rosette Strata',
  defaultNight: false,
  paramLabel: 'Growth Bands',
  paramMin: 6,
  paramMax: 18,
  paramDefault: 12,
  description:
    'Imbricate leathery fan brackets sculpted with multi-zoned circadian growth rings, microscopic pore matrices, and oxidative lignin-degrading enzymes.',
  story: {
    nature:
      'Trametes versicolor (Turkey Tail) is an ubiquitous polypore fungus that colonizes hardwood logs throughout temperate forests worldwide. It forms densely tiered, overlapping rosette shelves whose leathery upper surfaces are inscribed with concentric, differently colored velvety zones. Each alternating band reflects fluctuating circadian pulses of moisture, humidity, temperature, and light during hyphal elongation. The fungus functions as a master white-rot decomposer, degrading recalcitrant aromatic lignin through extracellular oxidative enzymes to release locked nutrients back into forest soils.',
    physics:
      'The morphogenesis of the fan combines radial boundary growth with harmonic margin buckling: as the growing outer edge expands faster than the bracket base, circumferential compressive stress forces the sterile margin to undulate in characteristic sine-wave ruffles. Beneath this ruffled velvety tomentum lies a rigid context layer and a microscopic hymenophore with 3 to 5 angular pores per millimeter. Basidiospores are shot ballistically from basidia into these vertical pores and carried away by laminar thermal updrafts governed by the spacing ratio between overlapping shelves.',
    design:
      'For generative systems, Trametes versicolor provides an ideal visual vocabulary of concentric rhythmic banding, non-Euclidean undulating rims, and Voronoi pore lattices. Parametric growth models can modulate band frequency, color tiering, and margin waviness to generate rich botanical assets, topographic depth maps, and organic architectural canopies driven by real biological rhythms.',
  },
  assets: [
    { id: 'fig1', label: 'Primary Rosette Cluster', cx: 305, cy: 535, r: 245 },
    { id: 'fig2', label: 'Hymenophore Pore Lattice', cx: 745, cy: 215, r: 100 },
    { id: 'fig3', label: 'Tomentose Cross-Section', cx: 745, cy: 452, r: 85 },
    { id: 'fig4', label: 'Laccase Delignification Front', cx: 745, cy: 690, r: 85 },
    { id: 'fig5', label: 'Shelf Aerodynamics & Spore Drift', cx: 745, cy: 905, r: 78 },
  ],
  sources:
    'Corner, E.J.H. (1932) Ann. Bot.; Hibbett, D.S. & Thorn, R.G. (2001) Mycologia; Hatakka, A. (1994) FEMS Microbiol. Rev.',
  create(seed) {
    const rng = createRng(seed || 2101337);
    const rand = (min = 0, max = 1) => min + (max - min) * rng();
    const randBool = (p = 0.5) => rng() < p;

    // Precompute shelf cluster topology for Fig 1
    const baseShelves = [];
    const shelfCount = 18;
    for (let i = 0; i < shelfCount; i++) {
      const u = i / Math.max(1, shelfCount - 1);
      const angle = lerp(-0.75 * Math.PI, 0.45 * Math.PI, u) + rand(-0.15, 0.15);
      const dist = lerp(45, 175, Math.pow(u, 0.85)) + rand(-12, 12);
      const arcWidth = rand(1.2, 1.85);
      const rMax = rand(90, 155) * (0.65 + 0.45 * Math.sin(u * Math.PI));
      const harmonics = [
        rand(3, 7),
        rand(0.08, 0.22),
        rand(0, Math.PI * 2),
      ];
      const zDepth = i; // depth order
      baseShelves.push({
        id: i,
        cxOffset: Math.cos(angle) * dist * 0.7 - 25,
        cyOffset: Math.sin(angle) * dist * 0.55 + 20,
        baseAngle: angle + Math.PI * 0.5 + rand(-0.2, 0.2),
        arcSpan: arcWidth,
        radius: rMax,
        harmonics,
        roughness: rand(0.85, 1.15),
        z: zDepth,
      });
    }
    // Sort back-to-front so lower/interior shelves render first
    baseShelves.sort((a, b) => a.z - b.z);

    // Fig 2: Precompute pore centers (3-5 pores/mm Voronoi-like packing)
    const pores = [];
    const poreGrid = 14;
    for (let gy = -poreGrid; gy <= poreGrid; gy++) {
      for (let gx = -poreGrid; gx <= poreGrid; gx++) {
        const px = gx * 10 + (gy % 2 === 0 ? 0 : 5) + rand(-2, 2);
        const py = gy * 8.66 + rand(-2, 2);
        const dist = Math.hypot(px, py);
        if (dist < 92) {
          pores.push({
            x: px,
            y: py,
            r: rand(3.2, 4.4),
            phase: rand(0, Math.PI * 2),
            angles: Array.from({ length: 6 }, (_, a) => a * (Math.PI / 3) + rand(-0.25, 0.25)),
          });
        }
      }
    }

    // Fig 4: Precompute lignin polymer web nodes
    const ligninNodes = [];
    for (let k = 0; k < 42; k++) {
      ligninNodes.push({
        x: rand(-68, 68),
        y: rand(-65, 65),
        ox: rand(0, 100),
        cleaved: randBool(0.4),
      });
    }

    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        const bandsCount = Math.round(params.bands ?? param ?? 12);
        const shelvesActive = Math.round(params.fans ?? 12);
        const marginWaviness = params.ruffle ?? 0.9;

        // Texture Mode: Infinite carpet of undulating Trametes versicolor fans
        if (textureOnly) {
          clearOrFillGround(ctx, T);
          const tCycle = time * 0.6;
          const rows = 9;
          const cols = 7;
          const xStep = STAGE_W / Math.max(1, cols - 1);
          const yStep = STAGE_H / Math.max(1, rows - 1);

          for (let r = 0; r < rows; r++) {
            const yr = r * yStep;
            for (let c = 0; c < cols; c++) {
              const xc = c * xStep + (r % 2 === 0 ? 0 : xStep * 0.5);
              const fanR = Math.max(0.5, 85 + 20 * Math.sin(r * 1.5 + c * 2.1 + tCycle * 0.2));

              ctx.save();
              ctx.translate(xc, yr);
              ctx.rotate(0.4 * Math.sin(r + c * 0.8) + (r * 0.3));

              // Draw concentric rings for texture fan
              const ringSteps = 9;
              for (let b = ringSteps; b >= 1; b--) {
                const frac = b / Math.max(1, ringSteps);
                const cr = Math.max(0.5, fanR * frac);
                const colIdx = Math.abs((b + r + c) % 5);
                ctx.fillStyle = hexAlpha(SCALE[colIdx], 0.35 + 0.55 * (b % 2 === 0 ? 0.8 : 0.4));
                ctx.beginPath();
                const steps = 36;
                for (let s = 0; s <= steps; s++) {
                  const th = (s / steps) * Math.PI * 1.3 - Math.PI * 0.65;
                  const wave = Math.sin(th * 6 + b * 0.7 + tCycle) * (3 * marginWaviness);
                  const rad = Math.max(0.5, cr + wave);
                  const x = Math.cos(th) * rad;
                  const y = Math.sin(th) * (rad * 0.85);
                  if (s === 0) ctx.moveTo(x, y);
                  else ctx.lineTo(x, y);
                }
                ctx.closePath();
                ctx.fill();

                if (b === ringSteps) {
                  // White sterile margin rim
                  ctx.strokeStyle = hexAlpha(T.cardSolid, 0.85);
                  ctx.lineWidth = 1.6;
                  ctx.stroke();
                }
              }
              ctx.restore();
            }
          }
          return;
        }

        // Standard Scientific Monograph Mode
        clearOrFillGround(ctx, T);
        drawHeader(ctx, T, plate.roman, `${plate.latin.toUpperCase()} · ${plate.common.toUpperCase()}`);

        // Helper: Draw a single realistic undulating bracket fan
        function drawBracket(cx, cy, baseAng, span, maxR, bands, waviness, phase, isHero) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(baseAng);

          const pulse = Math.sin(time * 1.2 + phase) * 0.03;
          const dynamicR = Math.max(0.5, maxR * (1 + pulse));

          // Deep ambient occlusion under-bracket drop
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(0.5, dynamicR * 0.95), -span * 0.5, span * 0.5);
          ctx.lineTo(0, 0);
          ctx.fillStyle = hexAlpha(SCALE[0], 0.42);
          ctx.fill();

          // Concentric growth zones
          const validBands = Math.max(1, bands);
          for (let b = validBands; b >= 1; b--) {
            const f = b / validBands;
            const rZone = dynamicR * f;
            const col = SCALE[(b + 2) % 5];
            const isWhiteMargin = b === validBands;
            const isDarkVelvet = b % 3 === 0;

            ctx.beginPath();
            const segments = isHero ? 72 : 44;
            for (let i = 0; i <= segments; i++) {
              const tSeg = i / segments;
              const th = -span * 0.5 + tSeg * span;
              const waveHar =
                Math.sin(th * 5 + phase) * (5 * waviness * (0.3 + 0.7 * f)) +
                Math.sin(th * 11 + phase * 1.7) * (2 * waviness * f);
              const radialDist = Math.max(0.5, rZone + waveHar);
              const px = Math.cos(th) * radialDist;
              const py = Math.sin(th) * (radialDist * 0.82);

              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.lineTo(0, 0);
            ctx.closePath();

            // Velvet subsurface fill
            if (isWhiteMargin) {
              ctx.fillStyle = hexAlpha(T.cardSolid, 0.9);
            } else if (isDarkVelvet) {
              ctx.fillStyle = hexAlpha(SCALE[0], 0.88);
            } else {
              ctx.fillStyle = hexAlpha(col, 0.78);
            }
            ctx.fill();

            // Concentric boundary fine line
            ctx.strokeStyle = hexAlpha(isWhiteMargin ? T.hair : SCALE[4], isWhiteMargin ? 0.75 : 0.35);
            ctx.lineWidth = isWhiteMargin ? 1.4 : 0.65;
            ctx.stroke();

            // Fine radial silk striations on selected bands
            if (isHero && b % 2 === 0 && f > 0.35) {
              ctx.save();
              ctx.strokeStyle = hexAlpha(T.cardSolid, 0.18);
              ctx.lineWidth = 0.45;
              const hairLines = 24;
              for (let h = 0; h < hairLines; h++) {
                const th = -span * 0.48 + (h / Math.max(1, hairLines - 1)) * span * 0.96;
                const rStart = Math.max(0.5, rZone * 0.88);
                const rEnd = Math.max(0.5, rZone * 0.99);
                ctx.beginPath();
                ctx.moveTo(Math.cos(th) * rStart, Math.sin(th) * rStart * 0.82);
                ctx.lineTo(Math.cos(th) * rEnd, Math.sin(th) * rEnd * 0.82);
                ctx.stroke();
              }
              ctx.restore();
            }
          }

          // Shaded basal attachment cushion (hirsute mycelial anchor)
          const anchorR = Math.max(0.5, dynamicR * 0.28);
          const baseGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, anchorR);
          baseGrad.addColorStop(0, hexAlpha(SCALE[0], 0.9));
          baseGrad.addColorStop(1, hexAlpha(SCALE[0], 0));
          ctx.fillStyle = baseGrad;
          ctx.beginPath();
          ctx.arc(0, 0, anchorR, -span * 0.5, span * 0.5);
          ctx.lineTo(0, 0);
          ctx.fill();

          ctx.restore();
        }

        // ==========================================
        // FIG 1: HERO SPECIMEN — OVERLAPPING SHELF CLUSTER
        // ==========================================
        const heroCx = 305;
        const heroCy = 535;

        // Substratum: Decaying hardwood branch/bark texture on left margin
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(heroCx - 145, heroCy, Math.max(0.5, 46), Math.max(0.5, 215), -0.08, 0, Math.PI * 2);
        ctx.fillStyle = hexAlpha(SCALE[0], 0.55);
        ctx.fill();
        ctx.strokeStyle = hexAlpha(T.hair, 0.4);
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Bark fissure lines
        ctx.strokeStyle = hexAlpha(SCALE[1], 0.45);
        ctx.lineWidth = 0.8;
        for (let l = -180; l <= 180; l += 18) {
          ctx.beginPath();
          ctx.moveTo(heroCx - 170, heroCy + l);
          ctx.bezierCurveTo(
            heroCx - 140 + Math.sin(l) * 12,
            heroCy + l + 6,
            heroCx - 120,
            heroCy + l - 6,
            heroCx - 105,
            heroCy + l + 10
          );
          ctx.stroke();
        }

        // Radiating white mycelial rhizomorphs on the wood
        ctx.strokeStyle = hexAlpha(T.cardSolid, 0.65);
        ctx.lineWidth = 0.75;
        for (let m = 0; m < 9; m++) {
          const ma = (m / 8) * Math.PI * 0.8 - Math.PI * 0.4;
          ctx.beginPath();
          ctx.moveTo(heroCx - 135, heroCy + m * 28 - 110);
          ctx.quadraticCurveTo(
            heroCx - 100 + Math.cos(ma) * 45,
            heroCy + m * 28 - 110 + Math.sin(ma) * 35,
            heroCx - 60,
            heroCy + m * 24 - 95
          );
          ctx.stroke();
        }
        ctx.restore();

        // Render tiered bracket fans
        const activeCount = clamp(shelvesActive, 6, baseShelves.length);
        for (let s = 0; s < activeCount; s++) {
          const item = baseShelves[s];
          const px = heroCx + item.cxOffset;
          const py = heroCy + item.cyOffset;
          drawBracket(
            px,
            py,
            item.baseAngle,
            item.arcSpan,
            item.radius,
            bandsCount,
            marginWaviness,
            item.harmonics[2] + s * 0.4,
            true
          );
        }

        // Hero Figure Frame Ring & Accents
        ring(ctx, T, heroCx, heroCy, 245);
        drawStageIndicator(ctx, T, heroCx, heroCy, 245, (time * 0.05) % 1);
        cap(ctx, T, '1', 'IMBRICATE ROSETTE CLUSTERS · CIRCADIAN GROWTH BANDS', 40, 995);

        // Leader Lines connecting Hero anatomy to Insets
        leader(ctx, T, heroCx + 130, heroCy - 110, 4, 645, 215); // Underside pore field
        leader(ctx, T, heroCx + 165, heroCy + 35, 4, 660, 452);  // Velvet zone section
        leader(ctx, T, heroCx - 75, heroCy + 140, 4, 660, 690);  // Delignification log
        leader(ctx, T, heroCx + 110, heroCy + 175, 4, 667, 905); // Tiered shelf aerodynamics

        // ==========================================
        // FIG 2: HYMENOPHORE PORE LATTICE (MICROSCOPY)
        // ==========================================
        const fig2 = plate.assets[1];
        clipCircle(ctx, fig2.cx, fig2.cy, fig2.r, () => {
          ctx.fillStyle = hexAlpha(SCALE[1], 0.15);
          ctx.fillRect(fig2.cx - fig2.r, fig2.cy - fig2.r, fig2.r * 2, fig2.r * 2);

          // Subhymenial context base
          ctx.fillStyle = hexAlpha(T.cardSolid, 0.4);
          ctx.fillRect(fig2.cx - fig2.r, fig2.cy - fig2.r, fig2.r * 2, fig2.r * 2);

          // Draw angular pores with 3D depth lumen shadows
          for (const p of pores) {
            const px = fig2.cx + p.x;
            const py = fig2.cy + p.y;
            const pr = Math.max(0.5, p.r * (1 + 0.06 * Math.sin(time * 2 + p.phase)));

            // Inner dark tube lumen
            ctx.beginPath();
            for (let a = 0; a < 6; a++) {
              const th = p.angles[a];
              const x = px + Math.cos(th) * pr;
              const y = py + Math.sin(th) * pr;
              if (a === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.fillStyle = hexAlpha(SCALE[0], 0.88);
            ctx.fill();

            // Wall rim (dissepiment) highlight
            ctx.strokeStyle = hexAlpha(T.cardSolid, 0.7);
            ctx.lineWidth = 1.0;
            ctx.stroke();

            // Internal basidia depth dot
            ctx.beginPath();
            ctx.arc(px, py, Math.max(0.5, pr * 0.38), 0, Math.PI * 2);
            ctx.fillStyle = hexAlpha(SCALE[0], 0.95);
            ctx.fill();
          }

          // Scale bar in inset
          ctx.fillStyle = hexAlpha(T.text, 0.85);
          ctx.fillRect(fig2.cx - 35, fig2.cy + 75, 70, 3);
          tag(ctx, T, '1 mm (4.2 pores/mm)', fig2.cx, fig2.cy + 86);
        });
        ring(ctx, T, fig2.cx, fig2.cy, fig2.r);
        cap(ctx, T, '2', 'HYMENOPHORE PORE LATTICE', 635, fig2.cy + fig2.r + 18);

        // ==========================================
        // FIG 3: TOMENTOSE ZONE CROSS-SECTION
        // ==========================================
        const fig3 = plate.assets[2];
        clipCircle(ctx, fig3.cx, fig3.cy, fig3.r, () => {
          ctx.fillStyle = hexAlpha(SCALE[0], 0.12);
          ctx.fillRect(fig3.cx - fig3.r, fig3.cy - fig3.r, fig3.r * 2, fig3.r * 2);

          const midY = fig3.cy - 12;

          // Layer 1: Upper Tomentum (fine erect velvet hyphae)
          const hairCount = 38;
          ctx.strokeStyle = hexAlpha(SCALE[3], 0.75);
          ctx.lineWidth = 0.8;
          for (let h = 0; h < hairCount; h++) {
            const hx = fig3.cx - 65 + (h / Math.max(1, hairCount - 1)) * 130;
            const hairLen = 14 + 5 * Math.sin(h * 0.4 + time * 1.5);
            ctx.beginPath();
            ctx.moveTo(hx, midY - 18);
            ctx.quadraticCurveTo(hx + Math.sin(time + h) * 3, midY - 18 - hairLen * 0.5, hx + Math.sin(h) * 4, midY - 18 - hairLen);
            ctx.stroke();
          }

          // Circadian pigment band stripes across top surface
          ctx.fillStyle = hexAlpha(SCALE[1], 0.65);
          ctx.fillRect(fig3.cx - 70, midY - 20, 140, 5);
          ctx.fillStyle = hexAlpha(SCALE[4], 0.85);
          ctx.fillRect(fig3.cx - 70, midY - 15, 140, 4);

          // Layer 2: Fibrous Context (dense white hyphal tissue)
          ctx.fillStyle = hexAlpha(T.cardSolid, 0.85);
          ctx.fillRect(fig3.cx - 70, midY - 11, 140, 22);

          // Tangled hyphae strokes in context
          ctx.strokeStyle = hexAlpha(T.mute, 0.35);
          ctx.lineWidth = 0.5;
          for (let f = 0; f < 12; f++) {
            ctx.beginPath();
            ctx.moveTo(fig3.cx - 65, midY - 9 + f * 1.7);
            ctx.lineTo(fig3.cx + 65, midY - 9 + f * 1.7 + Math.sin(f) * 2);
            ctx.stroke();
          }

          // Layer 3: Vertical Basidial Pore Tubes
          const tubeCount = 19;
          const tubeWidth = 140 / Math.max(1, tubeCount);
          for (let t = 0; t < tubeCount; t++) {
            const tx = fig3.cx - 70 + t * tubeWidth;
            // Pore cavity
            ctx.fillStyle = hexAlpha(SCALE[0], 0.8);
            ctx.fillRect(tx + 1, midY + 11, Math.max(0.5, tubeWidth - 2), 42);

            // Tube walls (dissepiments)
            ctx.fillStyle = hexAlpha(T.cardSolid, 0.7);
            ctx.fillRect(tx, midY + 11, 1.2, 42);

            // Basidiospores descending down tubes
            const sporeY = midY + 16 + ((time * 24 + t * 7) % 36);
            ctx.beginPath();
            ctx.arc(tx + tubeWidth * 0.5, sporeY, 1.4, 0, Math.PI * 2);
            ctx.fillStyle = hexAlpha(T.cardSolid, 0.9);
            ctx.fill();
          }

          tag(ctx, T, 'TOMENTUM · CONTEXT · TUBES', fig3.cx, fig3.cy + 68);
        });
        ring(ctx, T, fig3.cx, fig3.cy, fig3.r);
        cap(ctx, T, '3', 'STRATIFIED TOMENTOSE CROSS-SECTION', 635, fig3.cy + fig3.r + 18);

        // ==========================================
        // FIG 4: LACCASE & MnP DELIGNIFICATION
        // ==========================================
        const fig4 = plate.assets[3];
        clipCircle(ctx, fig4.cx, fig4.cy, fig4.r, () => {
          ctx.fillStyle = hexAlpha(SCALE[0], 0.2);
          ctx.fillRect(fig4.cx - fig4.r, fig4.cy - fig4.r, fig4.r * 2, fig4.r * 2);

          // Brown recalcitrant lignin substrate (left) transitioning to bleached white cellulose (right)
          const grad = ctx.createLinearGradient(fig4.cx - 65, fig4.cy, fig4.cx + 65, fig4.cy);
          grad.addColorStop(0, hexAlpha(SCALE[1], 0.85));
          grad.addColorStop(0.5, hexAlpha(SCALE[2], 0.65));
          grad.addColorStop(1, hexAlpha(T.cardSolid, 0.9));
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(fig4.cx, fig4.cy, 68, 0, Math.PI * 2);
          ctx.fill();

          // Aromatic ring networks & cleavage bonds
          for (let i = 0; i < ligninNodes.length; i++) {
            const n = ligninNodes[i];
            const nx = fig4.cx + n.x;
            const ny = fig4.cy + n.y;
            const isBleached = n.x > 0;

            ctx.beginPath();
            ctx.arc(nx, ny, isBleached ? 2.2 : 3.5, 0, Math.PI * 2);
            ctx.fillStyle = isBleached ? hexAlpha(T.cardSolid, 0.95) : hexAlpha(SCALE[0], 0.9);
            ctx.fill();

            // Link to neighboring nodes
            if (i < ligninNodes.length - 1 && Math.hypot(n.x - ligninNodes[i + 1].x, n.y - ligninNodes[i + 1].y) < 28) {
              ctx.strokeStyle = isBleached ? hexAlpha(T.hair, 0.25) : hexAlpha(SCALE[0], 0.65);
              ctx.lineWidth = isBleached ? 0.6 : 1.2;
              ctx.beginPath();
              ctx.moveTo(nx, ny);
              ctx.lineTo(fig4.cx + ligninNodes[i + 1].x, fig4.cy + ligninNodes[i + 1].y);
              ctx.stroke();
            }
          }

          // Active catalytic enzyme pulses (Laccase / MnP free-radical waves)
          const waveX = fig4.cx + Math.sin(time * 1.5) * 25;
          ctx.strokeStyle = hexAlpha(SCALE[4], 0.85);
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(waveX, fig4.cy - 60);
          ctx.lineTo(waveX, fig4.cy + 60);
          ctx.stroke();

          tag(ctx, T, 'OXIDATIVE CLEAVAGE FRONT', fig4.cx, fig4.cy + 66);
        });
        ring(ctx, T, fig4.cx, fig4.cy, fig4.r);
        cap(ctx, T, '4', 'RADICAL LIGNIN DELIGNIFICATION', 635, fig4.cy + fig4.r + 18);

        // ==========================================
        // FIG 5: OVERLAPPING SHELF AERODYNAMICS
        // ==========================================
        const fig5 = plate.assets[4];
        clipCircle(ctx, fig5.cx, fig5.cy, fig5.r, () => {
          ctx.fillStyle = hexAlpha(SCALE[0], 0.16);
          ctx.fillRect(fig5.cx - fig5.r, fig5.cy - fig5.r, fig5.r * 2, fig5.r * 2);

          // Three schematic tiered shelves in profile
          const shelfPositions = [-38, -6, 26];
          for (let s = 0; s < shelfPositions.length; s++) {
            const sy = fig5.cy + shelfPositions[s];
            // Bracket profile
            ctx.beginPath();
            ctx.moveTo(fig5.cx - 65, sy);
            ctx.bezierCurveTo(fig5.cx - 20, sy - 6, fig5.cx + 25, sy - 8, fig5.cx + 55, sy);
            ctx.bezierCurveTo(fig5.cx + 45, sy + 7, fig5.cx - 15, sy + 6, fig5.cx - 65, sy + 3);
            ctx.closePath();
            ctx.fillStyle = hexAlpha(SCALE[(s + 1) % 5], 0.8);
            ctx.fill();
            ctx.strokeStyle = hexAlpha(T.cardSolid, 0.9);
            ctx.lineWidth = 1.1;
            ctx.stroke();
          }

          // Streamline air flows & basidiospore trajectories escaping mutual capture
          ctx.strokeStyle = hexAlpha(SCALE[4], 0.65);
          ctx.lineWidth = 0.85;
          for (let w = 0; w < 6; w++) {
            const flowY = fig5.cy - 48 + w * 18;
            const offset = (time * 42 + w * 25) % 120;
            ctx.beginPath();
            ctx.moveTo(fig5.cx - 60, flowY);
            ctx.bezierCurveTo(
              fig5.cx - 10,
              flowY + 6,
              fig5.cx + 25,
              flowY - 4,
              fig5.cx + 65,
              flowY - 14
            );
            ctx.stroke();

            // Escaping basidiospore moving along stream
            const spX = fig5.cx - 55 + offset;
            const spY = flowY + Math.sin(offset * 0.05) * 4;
            if (spX < fig5.cx + 62) {
              ctx.beginPath();
              ctx.arc(spX, spY, 1.8, 0, Math.PI * 2);
              ctx.fillStyle = hexAlpha(T.cardSolid, 0.95);
              ctx.fill();
            }
          }

          tag(ctx, T, 'BOUNDARY ESCAPE (vt ≈ 1 mm/s)', fig5.cx, fig5.cy + 60);
        });
        ring(ctx, T, fig5.cx, fig5.cy, fig5.r);
        cap(ctx, T, '5', 'INTER-SHELF ESCAPE VELOCITY', 635, fig5.cy + fig5.r + 18);

        // Footer Metadata
        drawFooter(
          ctx,
          T,
          '∂r/∂t = vg + ∑ An cos(nωt) · 4.2 PORES/mm · LACCASE CATALYSIS',
          'PLATE CCX · TRAMETES VERSICOLOR · ATLAS SPECIMEN'
        );
      },
    };
  },
};

export const facts = {
  domain: 'Mycology & Forest Decomposition',
  equation: 'r(θ, t) = r₀ + v̄_g t + ∑ A_n cos(n ω_c t) + δ(θ) sin(m θ)',
  equationNote:
    'Circadian growth velocity v̄_g modulated by diurnal moisture oscillation ω_c producing concentric color rings, with harmonic margin buckling δ(θ).',
  facts: [
    {
      key: 'Pore Density',
      label: 'Hymenophore Pore Lattice',
      value: '3 – 5 pores / mm',
      status: 'verified',
      source: 'Corner, E.J.H. (1932) The Fruit-body of Polystictus versicolor, Annals of Botany.',
    },
    {
      key: 'Delignification',
      label: 'Laccase Redox Potential',
      value: '+780 mV (Cu-T1 center)',
      status: 'verified',
      source: 'Baldrian, P. (2006) Fungal laccases — occurrence and properties, FEMS Microbiol. Rev.',
    },
    {
      key: 'Spore Ejection',
      label: 'Ballistospore Launch Accel.',
      value: '10,000 – 25,000 g',
      status: 'verified',
      source: 'Pringle, A. et al. (2005) The Captured Launch of a Ballistospore, Mycologia.',
    },
    {
      key: 'Bioactive Mass',
      label: 'Polysaccharide-K (PSK)',
      value: '~35% dry mycelial weight',
      status: 'verified',
      source: 'Cui, J. & Chisti, Y. (2003) Polysaccharopeptides of Coriolus versicolor, Biotechnol. Adv.',
    },
  ],
  params: [
    {
      id: 'bands',
      label: 'Growth Bands',
      unit: 'rings',
      min: 6,
      max: 18,
      default: 12,
      step: 1,
    },
    {
      id: 'fans',
      label: 'Shelf Rosettes',
      unit: 'brackets',
      min: 6,
      max: 18,
      default: 12,
      step: 1,
    },
    {
      id: 'ruffle',
      label: 'Margin Wave',
      unit: 'amplitude',
      min: 0.2,
      max: 1.5,
      default: 0.9,
      step: 0.05,
    },
  ],
};
