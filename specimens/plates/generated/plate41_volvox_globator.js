/**
 * Nature / Code Asset Atlas — Plate XLI
 * Volvox globator — Rotating Flagellar Sphere & Daughter Spheroids
 * 
 * High-fidelity 3D micro-hydrodynamic simulation of the green flagellate alga
 * Volvox globator: somatic cell lattices linked by cytoplasmic bridges,
 * symplectic metachronal flagellar waves, rotating internal daughter spheroids,
 * embryo inversion morphogenesis, and Stokesian dipolar squirming flow.
 */

import {
  STAGE_W, STAGE_H, SCALE, SCALE_RGB, clearOrFillGround,
  ramp, hexAlpha, lerp, clamp, smooth01, createRng,
  put, cap, tag, drawHeader, drawFooter, leader, ring,
  clipCircle, drawStageIndicator
} from '../../plate-kit.js';

export const plate = {
  id: 'plate41',
  roman: 'XLI',
  latin: 'Volvox globator',
  common: 'Volvox Colony — Rotating Flagellar Sphere & Daughter Spheroids',
  category: 'Microbiology',
  group: 'Micro & Cells',
  process: 'Swarm & Sync',
  language: 'Canvas 2D · 3D Micro-Hydro',
  defaultNight: true,
  paramLabel: 'Colony Roll ω',
  paramMin: 0.1,
  paramMax: 2.0,
  paramDefault: 0.75,
  description: 'Spherical multicellular green alga of 2,000–5,000 biflagellate somatic cells embedded in a clear extracellular matrix. Synchronized metachronal waves drive continuous forward rolling while internal daughter gonidia mature.',
  story: {
    nature: 'Volvox globator is a masterwork of evolutionary transitions to multicellularity. Measuring 350 to 500 micrometers in diameter, each hollow sphere comprises thousands of Chlamydomonas-like biflagellate somatic cells embedded in a transparent glycoprotein matrix, connected to their neighbors by fine cytoplasmic bridges. Because flagellar thrust operates at extremely low Reynolds numbers (Re ~ 0.05), inertia is negligible; swimming requires coordinated, continuous propulsion. Inside the mother colony, asexual reproductive gonidia cleave into miniature daughter spheroids that tumble gently in the coelomic lumen until enzymatic hatching.',
    physics: 'Hydrodynamically, Volvox operates as a spherical bottom-heavy squirming swimmer. Thousands of surface flagella do not beat in unison; rather, hydrodynamic coupling across neighbors gives rise to a self-organized symplectic metachronal wave that travels from the anterior pole toward the posterior equator. The helical pitch of flagellar beating induces an angular velocity vector angled slightly to the swimming direction, causing the sphere to rotate continuously around its anterior-posterior axis. Inside the sphere, daughter colonies experience negligible viscous drag in the quiescent enclosed hydrogel lumen.',
    design: 'For generative designers and computational artists, Volvox represents an archetype of organic spherical hierarchy. It demonstrates nested 3D coordinate systems (rotating daughter spheres inside a rotating parent sphere), geodesic distribution with continuous surface relaxation, and metachronal phase fields mapped across spherical polar coordinates. The visual contrast between translucent envelope membranes, dense bright chloroplast nodes, delicate reticular networks, and peripheral beating flagellar halos provides an inexhaustible palette for generative micro-cosmos compositions.'
  },
  assets: [
    { id: 'fig1', label: 'Mature Volvox Colony & Daughters', cx: 305, cy: 535, r: 245 },
    { id: 'fig2', label: 'Metachronal Flagellar Wave (Symplectic)', cx: 745, cy: 215, r: 100 },
    { id: 'fig3', label: 'Somatic Cell & Cytoplasmic Reticulum', cx: 745, cy: 452, r: 85 },
    { id: 'fig4', label: 'Embryo Inversion Morphogenesis', cx: 745, cy: 690, r: 85 },
    { id: 'fig5', label: 'Low-Reynolds Stokes Flow Streamlines', cx: 745, cy: 905, r: 78 }
  ],
  sources: 'Kirk, D. L. (1998) Volvox: Molecular-Genetic Origins of Multicellularity; Goldstein, R. E. (2015) Green Algae as Model Organisms for Hydrodynamics; Brumley, D. R. et al. (2012) Flagellar Synchronization in Volvox.',

  create(seed) {
    const rng = createRng(seed ?? 41041);

    // 1. Precompute Fibonacci sphere distribution of somatic cells for Fig 1
    const N_SOMATIC = 480;
    const somaticNodes = [];
    const phi = (1 + Math.sqrt(5)) / 2;
    for (let i = 0; i < N_SOMATIC; i++) {
      const y = 1 - (i / (N_SOMATIC - 1)) * 2; // from 1 to -1
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = 2 * Math.PI * i / phi;
      const x = Math.cos(theta) * radiusAtY;
      const z = Math.sin(theta) * radiusAtY;
      // Latitude angle (from north pole to south pole)
      const lat = Math.acos(clamp(y, -1, 1));
      somaticNodes.push({ x, y, z, lat, theta, phase: theta * 2 + lat * 3 });
    }

    // Precompute Delaunay-like nearest-neighbor edges for cytoplasmic bridges
    const bridges = [];
    const maxBridgeDist = 0.22; // on unit sphere
    for (let i = 0; i < N_SOMATIC; i++) {
      for (let j = i + 1; j < N_SOMATIC; j++) {
        const dx = somaticNodes[i].x - somaticNodes[j].x;
        const dy = somaticNodes[i].y - somaticNodes[j].y;
        const dz = somaticNodes[i].z - somaticNodes[j].z;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < maxBridgeDist * maxBridgeDist) {
          bridges.push([i, j]);
        }
      }
    }

    // 2. Precompute 12 prospective daughter colony seed positions inside unit sphere
    const daughterSeeds = [];
    for (let i = 0; i < 12; i++) {
      const lat = rng() * Math.PI * 0.7 + 0.5; // mid-latitudes
      const lon = rng() * Math.PI * 2;
      const rDist = 0.38 + rng() * 0.26; // inside mother lumen
      const baseR = 0.16 + rng() * 0.09; // relative radius
      const spinSpeed = (rng() > 0.5 ? 1 : -1) * (0.4 + rng() * 0.6);
      daughterSeeds.push({
        x: rDist * Math.sin(lat) * Math.cos(lon),
        y: rDist * Math.cos(lat),
        z: rDist * Math.sin(lat) * Math.sin(lon),
        r: baseR,
        spinSpeed,
        phase: rng() * Math.PI * 2,
        cells: Array.from({ length: 64 }, (_, k) => {
          const cy = 1 - (k / 63) * 2;
          const crad = Math.sqrt(Math.max(0, 1 - cy * cy));
          const cth = 2 * Math.PI * k / phi;
          return {
            x: Math.cos(cth) * crad,
            y: cy,
            z: Math.sin(cth) * crad
          };
        })
      });
    }

    // Helper: 3D rotation around arbitrary Euler angles
    function rotate3D(p, ax, ay, az) {
      // Rotate around X
      const cosX = Math.cos(ax), sinX = Math.sin(ax);
      const y1 = p.y * cosX - p.z * sinX;
      const z1 = p.y * sinX + p.z * cosX;

      // Rotate around Y
      const cosY = Math.cos(ay), sinY = Math.sin(ay);
      const x2 = p.x * cosY + z1 * sinY;
      const z2 = -p.x * sinY + z1 * cosY;

      // Rotate around Z
      const cosZ = Math.cos(az), sinZ = Math.sin(az);
      const x3 = x2 * cosZ - y1 * sinZ;
      const y3 = x2 * sinZ + y1 * cosZ;

      return { x: x3, y: y3, z: z2 };
    }

    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        clearOrFillGround(ctx, T);

        const spinRate = params.spinRate ?? (param ?? 0.75);
        const numDaughters = Math.round(params.daughters ?? 7);
        const beatFreq = params.beatFreq ?? 22;

        const colonyRadius = 215;
        const mainAngleY = time * spinRate * 0.8;
        const mainAngleX = 0.32 + Math.sin(time * 0.15) * 0.08; // tilted polar axis
        const mainAngleZ = time * spinRate * 0.25;

        // =====================================================================
        // FULL-CANVAS TEXTURE ONLY MODE
        // =====================================================================
        if (textureOnly) {
          ctx.save();
          // Draw multiple floating colonies of various sizes drifting and rolling
          const fieldColonies = [
            { x: STAGE_W * 0.32, y: STAGE_H * 0.42, r: 190, speed: 0.7, dau: 6 },
            { x: STAGE_W * 0.78, y: STAGE_H * 0.22, r: 125, speed: 0.9, dau: 4 },
            { x: STAGE_W * 0.18, y: STAGE_H * 0.82, r: 110, speed: 0.6, dau: 3 },
            { x: STAGE_W * 0.72, y: STAGE_H * 0.75, r: 160, speed: 0.8, dau: 5 },
            { x: STAGE_W * 0.50, y: STAGE_H * 0.08, r: 85, speed: 1.1, dau: 2 },
            { x: STAGE_W * 0.92, y: STAGE_H * 0.52, r: 95, speed: 0.95, dau: 3 }
          ];

          for (const col of fieldColonies) {
            renderVolvoxSphere(
              ctx, T, col.x, col.y, col.r,
              time * col.speed * spinRate,
              col.dau, beatFreq,
              somaticNodes, bridges, daughterSeeds, rotate3D, true
            );
          }
          ctx.restore();
          return;
        }

        // =====================================================================
        // HEADER & FOOTER
        // =====================================================================
        drawHeader(ctx, T, plate.roman, `${plate.latin.toUpperCase()} · ${plate.common.toUpperCase()}`);
        drawFooter(ctx, T, 'STOKES HYDRODYNAMICS · u(r,θ) = (U/2)[(2 - 3a/r + a³/r³)cosθ e_r - (2 - 3a/r - a³/r³)sinθ e_θ]', 'GOLDSTEIN LAB / CAMBRIDGE BIOPHYSICS · RE ≈ 0.05');

        // =====================================================================
        // FIG 1: HERO VOLVOX GLOBATOR COLONY
        // =====================================================================
        const fig1X = 305;
        const fig1Y = 535;

        renderVolvoxSphere(
          ctx, T, fig1X, fig1Y, colonyRadius,
          time * spinRate,
          numDaughters, beatFreq,
          somaticNodes, bridges, daughterSeeds, rotate3D, false
        );

        cap(ctx, T, '1', 'VOLVOX GLOBATOR · 3D ROTATING SOMATIC ENVELOPE & MATURING DAUGHTERS', 40, 810);
        tag(ctx, T, 'SYNCHRONIZED METACHRONAL WAVEFRONT', 40, 830);

        // Leader callouts pointing from Fig 1 to insets
        leader(ctx, T, fig1X + 185, fig1Y - 105, 12, 645, 215); // to Fig 2: Flagellar surface
        leader(ctx, T, fig1X + 115, fig1Y + 140, 10, 660, 452); // to Fig 3: Somatic cell detail
        leader(ctx, T, fig1X - 25, fig1Y + 35, 14, 660, 690);   // to Fig 4: Inverting embryo
        leader(ctx, T, fig1X + 215, fig1Y + 45, 12, 665, 905);  // to Fig 5: Stokes streamlines

        // =====================================================================
        // FIG 2: METACHRONAL FLAGELLAR BEAT PHASE WAVE (Symplectic)
        // =====================================================================
        const f2 = plate.assets[1];
        clipCircle(ctx, f2.cx, f2.cy, f2.r, () => {
          renderMetachronalWave(ctx, T, f2.cx, f2.cy, f2.r, time, beatFreq);
        });
        ring(ctx, T, f2.cx, f2.cy, f2.r);
        cap(ctx, T, '2', 'METACHRONAL FLAGELLAR WAVE', 645, f2.cy + f2.r + 16);

        // =====================================================================
        // FIG 3: SOMATIC BIFLAGELLATE CELL ARCHITECTURE
        // =====================================================================
        const f3 = plate.assets[2];
        clipCircle(ctx, f3.cx, f3.cy, f3.r, () => {
          renderSomaticCell(ctx, T, f3.cx, f3.cy, f3.r, time, beatFreq);
        });
        ring(ctx, T, f3.cx, f3.cy, f3.r);
        cap(ctx, T, '3', 'CHLAMYDOMONAS-TYPE SOMATIC CELL', 645, f3.cy + f3.r + 16);

        // =====================================================================
        // FIG 4: COLONY INVERSION MORPHOGENESIS (Turn Inside-Out)
        // =====================================================================
        const f4 = plate.assets[3];
        clipCircle(ctx, f4.cx, f4.cy, f4.r, () => {
          renderInversionMorphogenesis(ctx, T, f4.cx, f4.cy, f4.r, time);
        });
        ring(ctx, T, f4.cx, f4.cy, f4.r);
        cap(ctx, T, '4', 'EMBRYO INVERSION THROUGH PHIALOPORE', 645, f4.cy + f4.r + 16);

        // =====================================================================
        // FIG 5: LOW-REYNOLDS STOKES FLOW STREAMLINES (SQUIRMER MODEL)
        // =====================================================================
        const f5 = plate.assets[4];
        clipCircle(ctx, f5.cx, f5.cy, f5.r, () => {
          renderStokesFlow(ctx, T, f5.cx, f5.cy, f5.r, time, spinRate);
        });
        ring(ctx, T, f5.cx, f5.cy, f5.r);
        cap(ctx, T, '5', 'STOKES FLOW STREAMLINES (Re ≈ 0.05)', 645, f5.cy + f5.r + 16);
      }
    };

    // -------------------------------------------------------------------------
    // RENDER HELPER 1: 3D VOLVOX SPHERE (HERO SPECIMEN)
    // -------------------------------------------------------------------------
    function renderVolvoxSphere(
      ctx, T, cx, cy, R,
      spinAngle,
      dauCount, beatFreq,
      nodes, edgeList, dSeeds, rotateFn,
      isBackgroundField
    ) {
      ctx.save();
      ctx.translate(cx, cy);

      // 1. Extracellular gelatinous matrix glow (coenobium envelope)
      const envGlow = ctx.createRadialGradient(0, 0, R * 0.2, 0, 0, R * 1.08);
      envGlow.addColorStop(0, ramp(0.2, 0.03));
      envGlow.addColorStop(0.7, ramp(0.15, 0.08));
      envGlow.addColorStop(0.95, ramp(0.4, 0.18));
      envGlow.addColorStop(1.0, ramp(0.6, 0.0));
      ctx.fillStyle = envGlow;
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.08, 0, Math.PI * 2);
      ctx.fill();

      // Outer boundary ring of the transparent matrix
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = ramp(0.35, 0.35);
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.stroke();

      // Secondary inner matrix boundary
      ctx.lineWidth = 0.6;
      ctx.strokeStyle = ramp(0.25, 0.2);
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.94, 0, Math.PI * 2);
      ctx.stroke();

      // 2. Rotate all somatic nodes
      const ax = 0.35;
      const ay = spinAngle;
      const az = spinAngle * 0.2;

      const projected = [];
      for (let i = 0; i < nodes.length; i++) {
        const p = rotateFn(nodes[i], ax, ay, az);
        // Perspective projection factor
        const depth = 2.4;
        const pers = depth / (depth + p.z);
        projected.push({
          x: p.x * R * pers,
          y: p.y * R * pers,
          z: p.z,
          orig: nodes[i]
        });
      }

      // 3. Render Internal Daughter Colonies (Gonidia Spheroids)
      // They sit INSIDE the mother lumen, so render them with subtle back-to-front depth
      const activeDaughters = dSeeds.slice(0, clamp(dauCount, 1, dSeeds.length));
      const rotatedDaughters = activeDaughters.map((d, idx) => {
        const pos = rotateFn(d, ax * 0.7, ay * 0.6 + d.phase, az * 0.7);
        return {
          d,
          idx,
          x: pos.x * R * 0.82,
          y: pos.y * R * 0.82,
          z: pos.z,
          r: d.r * R
        };
      });

      // Sort daughters by Z for correct depth
      rotatedDaughters.sort((a, b) => a.z - b.z);

      for (const d of rotatedDaughters) {
        ctx.save();
        ctx.translate(d.x, d.y);

        // Daughter envelope body
        const dR = d.r;
        const dGrad = ctx.createRadialGradient(-dR * 0.2, -dR * 0.2, dR * 0.1, 0, 0, dR);
        const col1 = ramp(0.1, 0.6);
        const col2 = ramp(0.3, 0.3);
        dGrad.addColorStop(0, col1);
        dGrad.addColorStop(0.85, col2);
        dGrad.addColorStop(1, ramp(0.5, 0.05));

        ctx.fillStyle = dGrad;
        ctx.beginPath();
        ctx.arc(0, 0, dR, 0, Math.PI * 2);
        ctx.fill();

        ctx.lineWidth = 1.0;
        ctx.strokeStyle = ramp(0.2, 0.5);
        ctx.stroke();

        // Small green gonidial cell clusters inside daughter
        const dSpin = spinAngle * d.d.spinSpeed * 1.5;
        const dCells = d.d.cells;
        ctx.fillStyle = ramp(0.08, 0.8);
        for (let k = 0; k < dCells.length; k += (isBackgroundField ? 4 : 2)) {
          const cp = rotateFn(dCells[k], 0.2, dSpin, 0.1);
          if (cp.z > -0.3) {
            const cxk = cp.x * dR * 0.85;
            const cyk = cp.y * dR * 0.85;
            const radK = (cp.z + 1.2) * (isBackgroundField ? 0.9 : 1.4);
            ctx.beginPath();
            ctx.arc(cxk, cyk, Math.max(0.6, radK), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // 4. Cytoplasmic Bridges Webbing (Hexagonal/Trigonal reticular network)
      // Only draw bridges where at least one node is facing front or slightly side
      ctx.lineWidth = isBackgroundField ? 0.4 : 0.6;
      for (let e = 0; e < edgeList.length; e += (isBackgroundField ? 2 : 1)) {
        const [i, j] = edgeList[e];
        const p1 = projected[i];
        const p2 = projected[j];
        const avgZ = (p1.z + p2.z) * 0.5;

        // Front-hemisphere emphasis
        if (avgZ > -0.4) {
          const alpha = clamp((avgZ + 0.4) / 1.4, 0.05, 0.45);
          ctx.strokeStyle = ramp(0.22, alpha);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }

      // 5. Somatic Cells (Individual biflagellate bodies with eyespot & chloroplast)
      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        const zNorm = (p.z + 1) * 0.5; // 0 (back) to 1 (front)

        // Only draw cells with positive depth visibility
        if (p.z > -0.6) {
          const cellAlpha = clamp(zNorm * 0.9 + 0.1, 0.1, 0.95);
          const cellRadius = Math.max(0.8, (zNorm * 2.2 + 0.8) * (isBackgroundField ? 0.7 : 1.0));

          // Somatic cell body (chloroplast green)
          ctx.fillStyle = ramp(0.12, cellAlpha);
          ctx.beginPath();
          ctx.arc(p.x, p.y, cellRadius, 0, Math.PI * 2);
          ctx.fill();

          // Bright micro-nucleus / starch pyrenoid highlight on front hemisphere
          if (p.z > 0.3 && !isBackgroundField) {
            ctx.fillStyle = hexAlpha(SCALE[4] ?? '#ffffff', cellAlpha * 0.8);
            ctx.beginPath();
            ctx.arc(p.x - cellRadius * 0.25, p.y - cellRadius * 0.25, cellRadius * 0.35, 0, Math.PI * 2);
            ctx.fill();

            // Tiny red carotenoid eyespot (stigma) oriented toward anterior pole
            ctx.fillStyle = hexAlpha(SCALE[0] ?? '#ff5533', cellAlpha * 0.7);
            ctx.beginPath();
            ctx.arc(p.x + cellRadius * 0.35, p.y - cellRadius * 0.2, cellRadius * 0.25, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 6. Beating Flagellar Halo along the outer colony perimeter
      // Each cell along the silhouette casts two whipping flagella into surrounding water
      const flagellaRings = 96;
      ctx.lineWidth = 0.8;
      for (let k = 0; k < flagellaRings; k++) {
        const theta = (k / flagellaRings) * Math.PI * 2;
        // Metachronal phase along perimeter
        const phase = theta * 4 - spinAngle * 3 + (beatFreq * 0.2);
        const wave = Math.sin(phase);
        const waveCos = Math.cos(phase);

        // Flagellar base on sphere surface
        const bx = Math.cos(theta) * R;
        const by = Math.sin(theta) * R;

        // Tangent & Normal vectors
        const nx = Math.cos(theta);
        const ny = Math.sin(theta);
        const tx = -ny;
        const ty = nx;

        // Twin flagella lengths ~ 25-35 px
        const flen = 24 + wave * 6;
        const tipX = bx + nx * flen + tx * (waveCos * 9);
        const tipY = by + ny * flen + ty * (waveCos * 9);
        const ctrlX = bx + nx * (flen * 0.5) + tx * (-wave * 7);
        const ctrlY = by + ny * (flen * 0.5) + ty * (-wave * 7);

        ctx.strokeStyle = ramp(0.28, 0.25 + 0.2 * Math.abs(wave));
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
        ctx.stroke();
      }

      ctx.restore();
    }

    // -------------------------------------------------------------------------
    // RENDER HELPER 2: METACHRONAL WAVE (INSET FIG 2)
    // -------------------------------------------------------------------------
    function renderMetachronalWave(ctx, T, cx, cy, R, time, beatFreq) {
      // Background gradient
      const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
      bg.addColorStop(0, ramp(0.18, 0.15));
      bg.addColorStop(1, ramp(0.05, 0.05));
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      // Render a curved arc representing colony surface with an array of somatic cells
      // beating with progressive phase shift (symplectic metachronal wave)
      const numCells = 16;
      const arcR = R * 0.65;
      const arcCenterY = cy + R * 0.25;

      // Arc base line
      ctx.lineWidth = 2.0;
      ctx.strokeStyle = ramp(0.3, 0.5);
      ctx.beginPath();
      ctx.arc(cx, arcCenterY, arcR, -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.stroke();

      for (let i = 0; i < numCells; i++) {
        const u = i / (numCells - 1);
        const ang = lerp(-Math.PI * 0.82, -Math.PI * 0.18, u);
        const bx = cx + Math.cos(ang) * arcR;
        const by = arcCenterY + Math.sin(ang) * arcR;

        // Metachronal phase
        const phase = u * Math.PI * 4 - time * (beatFreq * 0.4);
        const strokePhase = Math.sin(phase);
        const recPhase = Math.cos(phase);

        // Somatic cell body
        ctx.fillStyle = ramp(0.12, 0.9);
        ctx.beginPath();
        ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Eyespot dot
        ctx.fillStyle = hexAlpha(SCALE[0] ?? '#ff5533', 0.85);
        ctx.beginPath();
        ctx.arc(bx + 1.5, by - 1.5, 1.2, 0, Math.PI * 2);
        ctx.fill();

        // Twin Flagella (Power stroke vs Recovery stroke asymmetric kinematics)
        const normX = Math.cos(ang);
        const normY = Math.sin(ang);
        const tangX = -normY;
        const tangY = normX;

        const flagLen = 32;
        // Left flagellum
        const tipX1 = bx + normX * flagLen + tangX * (strokePhase * 16 - 6);
        const tipY1 = by + normY * flagLen + tangY * (strokePhase * 16 - 6);
        const cpX1 = bx + normX * 16 + tangX * (recPhase * 12 - 3);
        const cpY1 = by + normY * 16 + tangY * (recPhase * 12 - 3);

        // Right flagellum
        const tipX2 = bx + normX * flagLen + tangX * (strokePhase * 16 + 6);
        const tipY2 = by + normY * flagLen + tangY * (strokePhase * 16 + 6);
        const cpX2 = bx + normX * 16 + tangX * (recPhase * 12 + 3);
        const cpY2 = by + normY * 16 + tangY * (recPhase * 12 + 3);

        ctx.lineWidth = 1.2;
        ctx.strokeStyle = ramp(0.28, 0.7);
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(cpX1, cpY1, tipX1, tipY1);
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(cpX2, cpY2, tipX2, tipY2);
        ctx.stroke();

        // Wave crest indicators
        if (i % 4 === 0) {
          ctx.lineWidth = 0.5;
          ctx.strokeStyle = hexAlpha(T.mute, 0.3);
          ctx.setLineDash([2, 3]);
          ctx.beginPath();
          ctx.moveTo(tipX1, tipY1);
          ctx.lineTo(tipX1 + normX * 8, tipY1 + normY * 8);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      // Wave direction arrow & label
      ctx.fillStyle = hexAlpha(T.text, 0.7);
      ctx.font = '8px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('WAVE PROPAGATION →', cx, cy - R * 0.65);
      ctx.fillText('SYMPLECTIC METACHRONISM', cx, cy - R * 0.52);
    }

    // -------------------------------------------------------------------------
    // RENDER HELPER 3: SINGLE SOMATIC CELL DETAIL (INSET FIG 3)
    // -------------------------------------------------------------------------
    function renderSomaticCell(ctx, T, cx, cy, R, time, beatFreq) {
      // Background gradient
      const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
      bg.addColorStop(0, ramp(0.18, 0.12));
      bg.addColorStop(1, ramp(0.04, 0.02));
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      // Somatic pear-shaped cell centered slightly down
      const cellY = cy + 18;
      const cellW = 28;
      const cellH = 38;

      // 1. Radiating Cytoplasmic Bridges (Hexagonal interconnects to matrix)
      ctx.lineWidth = 1.0;
      ctx.strokeStyle = ramp(0.2, 0.5);
      const bridgeAngles = [0, Math.PI * 0.35, Math.PI * 0.65, Math.PI, Math.PI * 1.35, Math.PI * 1.65];
      for (const bAng of bridgeAngles) {
        ctx.beginPath();
        ctx.moveTo(cx, cellY);
        const bx = cx + Math.cos(bAng) * (R * 0.88);
        const by = cellY + Math.sin(bAng) * (R * 0.88);
        ctx.lineTo(bx, by);
        ctx.stroke();

        // Neighbor node junction
        ctx.fillStyle = ramp(0.15, 0.6);
        ctx.beginPath();
        ctx.arc(bx, by, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Extracellular matrix envelope outline
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = ramp(0.25, 0.3);
      ctx.beginPath();
      ctx.arc(cx, cellY, 34, 0, Math.PI * 2);
      ctx.stroke();

      // 3. Pear-shaped protoplast body
      ctx.save();
      ctx.translate(cx, cellY);

      // Cup-shaped Chloroplast
      const chloGrad = ctx.createRadialGradient(0, 4, 2, 0, 0, cellW * 0.9);
      chloGrad.addColorStop(0, ramp(0.08, 0.95));
      chloGrad.addColorStop(0.7, ramp(0.15, 0.85));
      chloGrad.addColorStop(1, ramp(0.25, 0.7));

      ctx.fillStyle = chloGrad;
      ctx.beginPath();
      ctx.moveTo(0, -cellH * 0.5);
      ctx.bezierCurveTo(cellW * 0.65, -cellH * 0.5, cellW * 0.85, cellH * 0.2, 0, cellH * 0.5);
      ctx.bezierCurveTo(-cellW * 0.85, cellH * 0.2, -cellW * 0.65, -cellH * 0.5, 0, -cellH * 0.5);
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = ramp(0.3, 0.9);
      ctx.stroke();

      // Central Nucleus with visible nucleolus
      ctx.fillStyle = hexAlpha(SCALE[4] ?? '#ffffff', 0.35);
      ctx.beginPath();
      ctx.arc(0, -2, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = hexAlpha(SCALE[4] ?? '#ffffff', 0.8);
      ctx.beginPath();
      ctx.arc(-1, -3, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Pyrenoid (starch storage center in chloroplast base)
      ctx.fillStyle = ramp(0.05, 0.8);
      ctx.beginPath();
      ctx.arc(0, 11, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = hexAlpha(T.mute, 0.4);
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Bright Stigma (Carotenoid Eyespot)
      ctx.fillStyle = hexAlpha(SCALE[0] ?? '#ff5533', 0.95);
      ctx.beginPath();
      ctx.arc(cellW * 0.35, -cellH * 0.15, 2.4, 0, Math.PI * 2);
      ctx.fill();

      // Basal bodies at cell apex (anterior)
      const apexY = -cellH * 0.5;
      ctx.fillStyle = hexAlpha(T.text, 0.9);
      ctx.fillRect(-2.5, apexY - 1.5, 2.0, 2.5);
      ctx.fillRect(0.5, apexY - 1.5, 2.0, 2.5);

      // Twin Flagella undulating from basal bodies
      const flagPhase = time * beatFreq * 0.35;
      const fWave1 = Math.sin(flagPhase);
      const fWave2 = Math.cos(flagPhase);

      ctx.lineWidth = 1.4;
      ctx.strokeStyle = ramp(0.28, 0.85);

      // Flagellum A
      ctx.beginPath();
      ctx.moveTo(-1.5, apexY - 1.5);
      ctx.bezierCurveTo(
        -16 + fWave1 * 10, apexY - 22,
        -28 - fWave2 * 8, apexY - 45,
        -18 + fWave1 * 12, apexY - 60
      );
      ctx.stroke();

      // Flagellum B
      ctx.beginPath();
      ctx.moveTo(1.5, apexY - 1.5);
      ctx.bezierCurveTo(
        16 - fWave1 * 10, apexY - 22,
        28 + fWave2 * 8, apexY - 45,
        18 - fWave1 * 12, apexY - 60
      );
      ctx.stroke();

      ctx.restore();

      // Labels
      ctx.fillStyle = hexAlpha(T.mute, 0.7);
      ctx.font = '7.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('STIGMA · PYRENOID · BRIDGES', cx, cy + R * 0.78);
    }

    // -------------------------------------------------------------------------
    // RENDER HELPER 4: EMBRYO INVERSION MORPHOGENESIS (INSET FIG 4)
    // -------------------------------------------------------------------------
    function renderInversionMorphogenesis(ctx, T, cx, cy, R, time) {
      // Background gradient
      const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
      bg.addColorStop(0, ramp(0.18, 0.12));
      bg.addColorStop(1, ramp(0.04, 0.02));
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      // Volvox embryo inversion: an initially inside-out hollow blastula flips itself
      // inside-out through a four-lobed aperture called the phialopore!
      // Continuous cyclic animation of the inversion stage:
      const cycle = (time * 0.35) % 1.0; // 0 to 1
      const invAngle = cycle * Math.PI * 2;

      ctx.save();
      ctx.translate(cx, cy);

      // Draw the cross-section of the inverting cell monolayer
      // Parametric cross-section shape morphing from flask-cell dent to inside-out sphere
      const nPts = 64;
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = ramp(0.15, 0.9);

      // Inversion curl factor
      const curl = Math.sin(invAngle) * 0.5 + 0.5; // 0 to 1

      ctx.beginPath();
      for (let i = 0; i <= nPts; i++) {
        const theta = (i / nPts) * Math.PI * 1.8 - Math.PI * 0.9;
        // Base sphere radius
        let rad = R * 0.52;

        // Denting / invaginating through phialopore (near top theta ≈ -PI/2)
        const dentDist = Math.abs(theta + Math.PI * 0.5);
        if (dentDist < 1.2) {
          const invAmount = Math.cos(dentDist * (Math.PI / 1.2)) * (R * 0.38) * curl;
          rad -= invAmount;
        }

        // Rolling lips around the phialopore pore
        const lipDist = Math.abs(dentDist - 0.7);
        if (lipDist < 0.5) {
          rad += Math.cos(lipDist * Math.PI) * (8 * curl);
        }

        const px = Math.cos(theta) * rad;
        const py = Math.sin(theta) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Somatic cells as beaded necklace along the inverting monolayer
      for (let i = 0; i < nPts; i += 3) {
        const theta = (i / nPts) * Math.PI * 1.8 - Math.PI * 0.9;
        let rad = R * 0.52;
        const dentDist = Math.abs(theta + Math.PI * 0.5);
        if (dentDist < 1.2) {
          rad -= Math.cos(dentDist * (Math.PI / 1.2)) * (R * 0.38) * curl;
        }
        const px = Math.cos(theta) * rad;
        const py = Math.sin(theta) * rad;

        ctx.fillStyle = ramp(0.1, 0.85);
        ctx.beginPath();
        ctx.arc(px, py, 2.2, 0, Math.PI * 2);
        ctx.fill();

        // Flagellar initials pointing outward after inversion, inward before!
        const flagDir = (curl > 0.5) ? 1 : -1;
        const fnx = Math.cos(theta) * flagDir;
        const fny = Math.sin(theta) * flagDir;
        ctx.lineWidth = 0.6;
        ctx.strokeStyle = ramp(0.3, 0.4);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + fnx * 6, py + fny * 6);
        ctx.stroke();
      }

      // Phialopore pore opening indicator at the apex
      ctx.fillStyle = hexAlpha(SCALE[1] ?? '#88dd55', 0.7);
      ctx.font = '8px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('PHIALOPORE LIPS', 0, -R * 0.62);

      // Stage progression gauge
      drawStageIndicator(ctx, T, -R * 0.65, R * 0.72, R * 1.3, cycle, 'FLASK-CELL INVERSION');

      ctx.restore();
    }

    // -------------------------------------------------------------------------
    // RENDER HELPER 5: STOKES FLOW STREAMLINES (INSET FIG 5)
    // -------------------------------------------------------------------------
    function renderStokesFlow(ctx, T, cx, cy, R, time, spinRate) {
      // Background gradient
      const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
      bg.addColorStop(0, ramp(0.18, 0.12));
      bg.addColorStop(1, ramp(0.04, 0.02));
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      // Low Reynolds number dipole squarmer flow field around sphere of radius `a`
      const a = R * 0.36; // colony radius
      const U = 18;       // swimming speed
      const flowT = time * (spinRate * 0.8 + 0.2);

      ctx.save();
      ctx.translate(cx, cy);

      // Central Volvox sphere obstacle
      const sphGrad = ctx.createRadialGradient(-a * 0.2, -a * 0.2, 2, 0, 0, a);
      sphGrad.addColorStop(0, ramp(0.15, 0.8));
      sphGrad.addColorStop(1, ramp(0.28, 0.35));
      ctx.fillStyle = sphGrad;
      ctx.beginPath();
      ctx.arc(0, 0, a, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 1.0;
      ctx.strokeStyle = ramp(0.35, 0.6);
      ctx.stroke();

      // Stokes dipole streamlines
      // Streamfunction: psi(r, theta) = (U/2) * (r^2 - 1.5*a*r + 0.5*a^3/r) * sin^2(theta)
      // We render animated stream trace lines with trailing advection particles
      const numStreamlines = 14;
      ctx.lineWidth = 0.8;

      for (let s = 1; s <= numStreamlines; s++) {
        // Streamline initial impact parameter (y-offset at infinity)
        const yInf = (s / (numStreamlines + 1) - 0.5) * (R * 2.1);
        if (Math.abs(yInf) < 4) continue;

        const pts = [];
        const sign = Math.sign(yInf);
        const yBase = Math.abs(yInf);

        // Integrate or trace streamline from x = -R to +R
        for (let x = -R * 0.95; x <= R * 0.95; x += 3.5) {
          const r = Math.hypot(x, yBase);
          let y = yBase;
          if (r > a) {
            // Stokes deflection factor: y ≈ yInf * (1 - (3*a)/(4*r) - (a^3)/(4*r^3))
            const defl = 1 - (3 * a) / (4 * r) - (a * a * a) / (4 * r * r * r);
            y = Math.max(a * 1.04, yBase / Math.max(0.1, defl));
          } else {
            y = Math.sqrt(Math.max(0, a * a * 1.08 - x * x));
          }
          pts.push({ x, y: y * sign });
        }

        // Draw streamline
        ctx.strokeStyle = ramp(0.28, 0.22);
        ctx.beginPath();
        for (let p = 0; p < pts.length; p++) {
          if (p === 0) ctx.moveTo(pts[p].x, pts[p].y);
          else ctx.lineTo(pts[p].x, pts[p].y);
        }
        ctx.stroke();

        // Animated flow tracer particle drifting along streamline
        const pFrac = (flowT * 0.4 + s * 0.17) % 1.0;
        const pIdx = Math.floor(pFrac * (pts.length - 1));
        const pt = pts[pIdx];
        if (pt) {
          ctx.fillStyle = hexAlpha(SCALE[3] ?? '#77ddbb', 0.75);
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Swimming velocity vector U arrow through colony center
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = hexAlpha(T.text, 0.85);
      ctx.beginPath();
      ctx.moveTo(-a * 1.4, 0);
      ctx.lineTo(a * 1.4, 0);
      ctx.stroke();
      // Arrowhead
      ctx.fillStyle = hexAlpha(T.text, 0.85);
      ctx.beginPath();
      ctx.moveTo(a * 1.4, 0);
      ctx.lineTo(a * 1.4 - 6, -3.5);
      ctx.lineTo(a * 1.4 - 6, 3.5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = hexAlpha(T.text, 0.8);
      ctx.font = '7.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('FORWARD DRIFT U', 0, -a * 1.15);

      ctx.restore();
    }
  }
};

export const facts = {
  domain: 'Eukaryotic Microbiology & Hydrodynamics',
  equation: 'u(r,θ) = (U/2) [(2 - 3a/r + a³/r³) cosθ e_r - (2 - 3a/r - a³/r³) sinθ e_θ]',
  equationNote: 'Stokesian squarmer model for low-Reynolds hydrodynamic swimming of a spherical ciliated body in viscous water.',
  facts: [
    {
      key: 'Reynolds Number',
      label: 'Colony Swimming Re',
      value: '0.03 – 0.08',
      status: 'verified',
      source: 'Goldstein, R. E., Ann. Rev. Fluid Mech. 47, 343–375 (2015)'
    },
    {
      key: 'Somatic Cell Count',
      label: 'Somatic Cells per Colony',
      value: '2,000 – 6,000 cells',
      status: 'verified',
      source: 'Kirk, D. L., Volvox: Molecular-Genetic Origins of Multicellularity (1998)'
    },
    {
      key: 'Flagellar Frequency',
      label: 'Flagellar Beat Frequency',
      value: '20 – 35 Hz',
      status: 'verified',
      source: 'Brumley, D. R. et al., Phys. Rev. Lett. 109, 268102 (2012)'
    },
    {
      key: 'Daughter Coelomic Count',
      label: 'Asexual Daughter Spheroids',
      value: '4 – 15 internal spheroids',
      status: 'verified',
      source: 'Starr, R. C., Arch. Protistenkd. 111, 204–222 (1969)'
    }
  ],
  params: [
    { id: 'spinRate', label: 'Colony Roll ω', unit: 'rad/s', min: 0.1, max: 2.0, default: 0.75, step: 0.05 },
    { id: 'daughters', label: 'Daughter Colonies', unit: 'count', min: 3, max: 12, default: 7, step: 1 },
    { id: 'beatFreq', label: 'Flagellar Beat f', unit: 'Hz', min: 5, max: 35, default: 22, step: 1 }
  ]
};
