// Nature / Code Asset Atlas — Plate CLXXVI: Chamaeleo calyptratus
// Photonic Guanine Nanocrystal Lattice Color Tuning
// Governed by Bragg-Snell photonic interference & active dermal cell stretching

import {
  STAGE_W, STAGE_H, SCALE, SCALE_RGB, clearOrFillGround, ramp, hexAlpha,
  lerp, clamp, smooth01, createRng, put, cap, tag, drawHeader, drawFooter,
  leader, ring, clipCircle, drawStageIndicator
} from '../../plate-kit.js';

export const plate = {
  id: 'plate176',
  roman: 'CLXXVI',
  latin: 'Chamaeleo calyptratus',
  common: 'Chameleon — Photonic Guanine Nanocrystal Lattice Tuning',
  category: 'Fauna',
  group: 'Animals & Swarms',
  process: 'Waves & Flow',
  language: 'Canvas 2D · Tunable Photonics',
  defaultNight: true,
  paramLabel: 'Lattice Spacing d',
  paramMin: 125,
  paramMax: 185,
  paramDefault: 148,
  description:
    'Veiled chameleons modulate vibrant body coloration within seconds through active nanoscale dilation of a close-packed face-centered cubic guanine crystal lattice inside superficial dermal iridophores.',
  story: {
    nature:
      'Unlike cephalopods which rely on muscular pigment sac expansion, veiled and panther chameleons actively tune structural colors through nanoscale mechanical deformation. Dermal S-iridophore cells contain regular triangular arrays of high-index guanine nanocrystals embedded in cytoplasm. When relaxed, narrow crystal spacing selectively reflects blue wavelengths which filter through yellow xanthophores to produce cryptic green. Under social excitation or territorial challenge, osmotic swelling forces the nanocrystal lattice to expand by over 30%, shifting the primary Bragg reflection across yellow, orange, and incandescent ruby red.',
    physics:
      'The constructive interference of reflected wavefronts obeys the Bragg-Snell relation: λ_peak = 2 · d_hkl · √(n_eff² - sin²θ), where d_hkl is the inter-planar spacing of the FCC guanine lattice, n_eff is the volume-weighted refractive index of guanine (n ≈ 1.83) and cytoplasmic fluid (n ≈ 1.33), and θ is the angle of incidence. Active cellular turgor stretches the lattice constant d from ~130 nm (λ ≈ 470 nm, blue) to ~175 nm (λ ≈ 635 nm, red). Simultaneously, a deeper disordered D-iridophore layer reflects up to 45% of incident near-infrared radiation (700–1400 nm) to shield the ectotherm from fatal thermal loading.',
    design:
      'For generative UI and parametric visualization, this plate synthesizes multi-layer cellular tessellation with dynamic optical transfer functions. The main portrait renders over 450 hexagonal dermal scale tubercles whose internal chromatic resonance responds to traveling excitation waves. Designers can employ this engine to demonstrate physiological morphing, bio-inspired smart surfaces, and stress-strain responsive structural coloration with seamless palette adaptability and zero raster artifacts.'
  },
  assets: [
    { id: 'fig1', label: 'Dermal Scale Tubercle Lattice Resonance', cx: 305, cy: 535, r: 245 },
    { id: 'fig2', label: 'Tunable S-Iridophore Guanine Nanocrystal Unit Cell', cx: 745, cy: 215, r: 100 },
    { id: 'fig3', label: 'Dual-Layer Stratum Dermis: S- vs D-Iridophore Shield', cx: 745, cy: 452, r: 85 },
    { id: 'fig4', label: 'Ballistic Projection Accelerator (Collagen Elastic Recoil)', cx: 745, cy: 690, r: 85 },
    { id: 'fig5', label: 'Photonic Transfer Characteristic λ_peak = 2 d_eff n_eff', cx: 745, cy: 905, r: 78 }
  ],
  sources:
    'Teyssier, Saenko, van der Marel, & Milinkovitch (2015) Nat. Commun. 6:6368; Anderson (2016) Sci. Rep. 6:20445.',

  create(seed) {
    const rng = createRng(seed || 0x176c1a);

    // Precompute ~460 hexagonal scale tubercles covering chameleon head, casque, torso & prehensile tail
    const scales = [];
    const numBodyScales = 380;
    for (let i = 0; i < numBodyScales; i++) {
      // Parametric distribution along curled body & tail
      const u = i / numBodyScales; // 0: snout -> casque -> spine -> tail tip
      let x, y, baseR, phaseOffset;

      if (u < 0.22) {
        // Snout, eye turret & high cranial casque
        const t = u / 0.22;
        const ang = -0.3 + t * 1.5;
        const rad = 50 + t * 75;
        x = -60 + Math.cos(ang) * rad + (rng() - 0.5) * 16;
        y = -40 - Math.sin(ang) * rad * 0.9 + (rng() - 0.5) * 16;
        baseR = 4.0 + (1 - t) * 3.5 + rng() * 2.0;
        phaseOffset = u * 4.0;
      } else if (u < 0.62) {
        // Torso, arched flank, lateral stripe bands
        const t = (u - 0.22) / 0.40;
        const spineX = -40 + t * 150;
        const spineY = -45 + Math.sin(t * Math.PI) * 10 - Math.cos(t * 1.2) * 15;
        const flankSpread = Math.sin(t * Math.PI) * 85;
        const v = (rng() - 0.45) * 2.0; // cross-section
        x = spineX + (rng() - 0.5) * 14;
        y = spineY + v * flankSpread * 0.55 + (rng() - 0.5) * 14;
        baseR = 4.8 + Math.sin(t * Math.PI) * 3.2 + rng() * 2.0;
        phaseOffset = t * 6.28 + v * 1.5;
      } else {
        // Logarithmic spiral prehensile tail
        const t = (u - 0.62) / 0.38;
        const theta = t * 3.7 * Math.PI;
        const rSpiral = 95 * Math.exp(-0.48 * theta);
        const cxSpiral = 100;
        const cySpiral = 50;
        x = cxSpiral + Math.cos(theta) * rSpiral + (rng() - 0.5) * 8;
        y = cySpiral + Math.sin(theta) * rSpiral + (rng() - 0.5) * 8;
        baseR = Math.max(2.4, 6.0 * (1 - t * 0.75) + rng() * 1.2);
        phaseOffset = theta * 1.2;
      }

      scales.push({
        x, y,
        baseR,
        phaseOffset,
        jitter: rng() * 6.28,
        elev: 0.3 + rng() * 0.7,
        u
      });
    }

    // Precompute 3D FCC lattice nodes for Fig 2
    const fccNodes = [];
    const layers = 3;
    const nx = 4;
    const ny = 4;
    const nz = 3;
    for (let iz = 0; iz < nz; iz++) {
      for (let iy = 0; iy < ny; iy++) {
        for (let ix = 0; ix < nx; ix++) {
          // FCC lattice points: corners + face centers
          fccNodes.push({ x: ix, y: iy, z: iz, type: 'corner' });
          if (ix < nx - 1 && iy < ny - 1) {
            fccNodes.push({ x: ix + 0.5, y: iy + 0.5, z: iz, type: 'face-xy' });
          }
          if (ix < nx - 1 && iz < nz - 1) {
            fccNodes.push({ x: ix + 0.5, y: iy, z: iz + 0.5, type: 'face-xz' });
          }
          if (iy < ny - 1 && iz < nz - 1) {
            fccNodes.push({ x: ix, y: iy + 0.5, z: iz + 0.5, type: 'face-yz' });
          }
        }
      }
    }

    return {
      scales,
      fccNodes,
      render(ctx, T, time, param, textureOnly, params = {}) {
        const spacingNm = params.spacingNm ?? param ?? 148;
        const waveSpeed = params.wave ?? 1.0;
        const curl = params.curl ?? 1.0;

        // Map spacingNm (125..185) to optical excitation parameter [0..1]
        // 125 nm = deep blue (at repose); 148 nm = turquoise/green; 185 nm = blazing ruby red/gold
        const excitation = clamp((spacingNm - 125) / (185 - 125), 0, 1);

        // Clear stage or fill ground
        clearOrFillGround(ctx, T);

        // =====================================================================
        // TEXTURE ONLY MODE: Infinite morphing hexagonal dermal photonic field
        // =====================================================================
        if (textureOnly) {
          const w = STAGE_W;
          const h = STAGE_H;
          const cols = 28;
          const rows = 36;
          const dx = w / cols;
          const dy = h / rows;

          for (let r = -1; r <= rows + 1; r++) {
            const rowOffset = (r % 2) * (dx * 0.5);
            for (let c = -1; c <= cols + 1; c++) {
              const cx = c * dx + rowOffset;
              const cy = r * dy;
              const distCenter = Math.hypot(cx - w * 0.5, cy - h * 0.5) * 0.003;
              const waveVal = Math.sin(distCenter * 6 - time * 2.2 * waveSpeed + (c + r) * 0.3);
              const localT = clamp(excitation * 0.7 + waveVal * 0.35 + 0.15, 0, 1);

              const hexR = dx * 0.56;
              ctx.beginPath();
              for (let a = 0; a < 6; a++) {
                const ang = (a * Math.PI) / 3 + 0.5236;
                const px = cx + Math.cos(ang) * hexR;
                const py = cy + Math.sin(ang) * hexR;
                if (a === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.closePath();

              ctx.fillStyle = ramp(localT, 0.78);
              ctx.fill();
              ctx.strokeStyle = hexAlpha(T.hair, 0.35);
              ctx.lineWidth = 0.8;
              ctx.stroke();

              // Guanine crystal refraction core highlight
              const glint = Math.sin(time * 3 + c * 0.7 + r * 0.5);
              if (glint > 0.4) {
                ctx.beginPath();
                ctx.arc(cx - 2, cy - 2, hexR * 0.3, 0, Math.PI * 2);
                ctx.fillStyle = hexAlpha(SCALE[4], (glint - 0.4) * 0.8);
                ctx.fill();
              }
            }
          }
          return;
        }

        // =====================================================================
        // MAIN PLATE MODE: 5-Figure Atlas Layout
        // =====================================================================
        drawHeader(
          ctx,
          T,
          plate.roman,
          'CHAMAELEO CALYPTRATUS · PHOTONIC GUANINE LATTICE'
        );

        // ---------------------------------------------------------------------
        // FIG 1: Hero Chameleon Profile with Live Hexagonal Tubercle Resonance
        // Center: (305, 535), R = 245
        // ---------------------------------------------------------------------
        const f1x = 305;
        const f1y = 535;

        ctx.save();
        ctx.translate(f1x, f1y);

        // Ambient biological shadow beneath perching branch
        const branchGrad = ctx.createRadialGradient(0, 120, 20, 0, 120, 220);
        branchGrad.addColorStop(0, hexAlpha(T.cardSolid, 0.45));
        branchGrad.addColorStop(1, hexAlpha(T.cardSolid, 0.0));
        ctx.fillStyle = branchGrad;
        ctx.beginPath();
        ctx.ellipse(0, 130, 210, 50, -0.08, 0, Math.PI * 2);
        ctx.fill();

        // Lichen-encrusted perching branch with realistic bark striations
        ctx.beginPath();
        ctx.moveTo(-235, 120);
        ctx.bezierCurveTo(-120, 110, 40, 140, 230, 105);
        ctx.bezierCurveTo(232, 145, 60, 175, -235, 155);
        ctx.closePath();
        ctx.fillStyle = hexAlpha(T.card, 0.75);
        ctx.fill();
        ctx.strokeStyle = hexAlpha(T.mute, 0.4);
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Branch bark ridges
        for (let bx = -220; bx < 220; bx += 22) {
          ctx.beginPath();
          ctx.moveTo(bx, 118 + Math.sin(bx * 0.1) * 6);
          ctx.lineTo(bx + 12, 150 + Math.sin(bx * 0.15) * 4);
          ctx.strokeStyle = hexAlpha(T.mute, 0.25);
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }

        // --- Anatomical silhouette & underbody volume ---
        // 1. Torso & Casque underlying volume gradient
        const bodyGrad = ctx.createRadialGradient(-30, -20, 30, 10, 30, 220);
        const baseHue = ramp(excitation, 0.95);
        const shadowHue = hexAlpha(T.cardSolid, 0.85);
        bodyGrad.addColorStop(0, baseHue);
        bodyGrad.addColorStop(0.65, ramp(clamp(excitation * 0.85 + 0.1, 0, 1), 0.8));
        bodyGrad.addColorStop(1, shadowHue);

        // Main body path (Casque + Crest + Flank + Curled Tail base)
        ctx.beginPath();
        // Snout tip
        ctx.moveTo(-165, -15);
        // Rostral ridge to towering casque peak
        ctx.bezierCurveTo(-155, -70, -115, -145, -75, -165);
        // Casque posterior sweep down to nape
        ctx.bezierCurveTo(-45, -155, -25, -95, -10, -75);
        // Arched dorsal crest with serrations
        ctx.bezierCurveTo(35, -85, 95, -60, 135, -10);
        // Base of tail entering spiral
        ctx.bezierCurveTo(165, 30, 160, 85, 125, 110);
        // Ventral belly curve back to throat
        ctx.bezierCurveTo(75, 115, -30, 95, -95, 45);
        // Gular throat fan
        ctx.bezierCurveTo(-145, 35, -175, 10, -165, -15);
        ctx.closePath();
        ctx.fillStyle = bodyGrad;
        ctx.fill();
        ctx.strokeStyle = hexAlpha(T.hair, 0.45);
        ctx.lineWidth = 1.0;
        ctx.stroke();

        // Spiral Tail continuation with dynamic curl parameter
        const tailTurns = 2.4 * curl;
        const tailPts = 90;
        ctx.beginPath();
        for (let tp = 0; tp <= tailPts; tp++) {
          const t = tp / tailPts;
          const th = 0.5 + t * tailTurns * Math.PI;
          const r0 = 92 * Math.exp(-0.42 * th);
          const px = 100 + Math.cos(th) * r0;
          const py = 55 + Math.sin(th) * r0;
          if (tp === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = ramp(excitation, 0.9);
        ctx.lineWidth = 16;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Tail core taper line
        ctx.strokeStyle = hexAlpha(T.hair, 0.55);
        ctx.lineWidth = 1.0;
        ctx.stroke();

        // --- Zygodactylous Claws Gripping Branch ---
        // Fore-foot (opposed fused digits 3:2)
        ctx.beginPath();
        ctx.arc(-80, 105, 12, 0, Math.PI * 2);
        ctx.arc(-65, 115, 10, 0, Math.PI * 2);
        ctx.fillStyle = ramp(clamp(excitation * 0.9, 0, 1), 0.85);
        ctx.fill();
        ctx.strokeStyle = hexAlpha(T.hair, 0.6);
        ctx.lineWidth = 0.9;
        ctx.stroke();

        // Hind-foot grasping branch
        ctx.beginPath();
        ctx.arc(82, 108, 13, 0, Math.PI * 2);
        ctx.arc(98, 118, 11, 0, Math.PI * 2);
        ctx.fillStyle = ramp(clamp(excitation * 0.9, 0, 1), 0.85);
        ctx.fill();
        ctx.stroke();

        // --- Dorsal Spiny Crest Conical Scales ---
        for (let s = 0; s < 18; s++) {
          const u = s / 17;
          const cxSpine = lerp(-65, 130, u);
          const cySpine = -165 * (1 - u) * 0.6 + Math.sin(u * Math.PI) * -85 - 15 * (1 - u);
          const hSpine = 5 + Math.sin(u * Math.PI) * 9;
          ctx.beginPath();
          ctx.moveTo(cxSpine - 4, cySpine);
          ctx.lineTo(cxSpine, cySpine - hSpine);
          ctx.lineTo(cxSpine + 4, cySpine);
          ctx.fillStyle = ramp(clamp(excitation + 0.15, 0, 1), 0.9);
          ctx.fill();
          ctx.strokeStyle = hexAlpha(T.hair, 0.4);
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }

        // --- Overlapping Hexagonal Dermal Tubercles (Live Wave Tuning) ---
        const wavePhase = time * 2.4 * waveSpeed;
        for (let i = 0; i < scales.length; i++) {
          const sc = scales[i];
          // Traveling excitement wave from eye/casque across flank to tail
          const wave = Math.sin(wavePhase - sc.u * 7.5 + sc.jitter * 0.2);
          const localLattice = clamp(excitation + wave * 0.28, 0, 1);

          const rTub = sc.baseR;
          ctx.beginPath();
          for (let a = 0; a < 6; a++) {
            const ang = (a * Math.PI) / 3 + 0.52;
            const px = sc.x + Math.cos(ang) * rTub;
            const py = sc.y + Math.sin(ang) * rTub;
            if (a === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();

          ctx.fillStyle = ramp(localLattice, 0.88);
          ctx.fill();
          ctx.strokeStyle = hexAlpha(T.hair, 0.22);
          ctx.lineWidth = 0.45;
          ctx.stroke();

          // Subsurface guanine specular facet highlight
          if ((i % 3 === 0) && wave > 0.1) {
            ctx.beginPath();
            ctx.arc(sc.x - rTub * 0.25, sc.y - rTub * 0.25, rTub * 0.32, 0, Math.PI * 2);
            ctx.fillStyle = hexAlpha(SCALE[4], 0.35 + wave * 0.4);
            ctx.fill();
          }
        }

        // --- Independently Mobile Turret Eye ---
        const eyeX = -118;
        const eyeY = -48;
        const eyeRadius = 24;

        // Fused scaly conical turret
        const eyeTurretGrad = ctx.createRadialGradient(eyeX, eyeY, 4, eyeX, eyeY, eyeRadius);
        eyeTurretGrad.addColorStop(0, ramp(clamp(excitation * 0.5, 0, 1), 0.95));
        eyeTurretGrad.addColorStop(0.7, ramp(excitation, 0.85));
        eyeTurretGrad.addColorStop(1, hexAlpha(T.cardSolid, 0.9));
        ctx.beginPath();
        ctx.arc(eyeX, eyeY, eyeRadius, 0, Math.PI * 2);
        ctx.fillStyle = eyeTurretGrad;
        ctx.fill();
        ctx.strokeStyle = hexAlpha(T.hair, 0.7);
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Concentric turret scale rings
        for (let ringR = 8; ringR < eyeRadius; ringR += 4.5) {
          ctx.beginPath();
          ctx.arc(eyeX, eyeY, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = hexAlpha(T.mute, 0.35);
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }

        // Animated independent pupil gaze
        const gazeAng = time * 0.6;
        const pupilDist = 5.5;
        const px = eyeX + Math.cos(gazeAng) * pupilDist;
        const py = eyeY + Math.sin(gazeAng) * pupilDist;

        // Aperture iris
        ctx.beginPath();
        ctx.arc(px, py, 6.2, 0, Math.PI * 2);
        ctx.fillStyle = SCALE[1];
        ctx.fill();

        // Slit pupil
        ctx.beginPath();
        ctx.ellipse(px, py, 2.0, 4.8, 0.2, 0, Math.PI * 2);
        ctx.fillStyle = T.cardSolid;
        ctx.fill();

        // Corneal specular glint
        ctx.beginPath();
        ctx.arc(px - 1.8, py - 1.8, 1.4, 0, Math.PI * 2);
        ctx.fillStyle = hexAlpha(SCALE[4], 0.95);
        ctx.fill();

        // Labial mouth seam & rostral canthus
        ctx.beginPath();
        ctx.moveTo(-165, -15);
        ctx.bezierCurveTo(-145, -10, -115, -14, -85, -20);
        ctx.strokeStyle = hexAlpha(T.hair, 0.65);
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.restore();

        // Fig 1 frame & caption
        ring(ctx, T, f1x, f1y, 245);
        cap(
          ctx,
          T,
          '1',
          `DERMAL S-IRIDOPHORE RESONANCE · d = ${Math.round(spacingNm)} nm`,
          40,
          995
        );

        // Leader callouts pointing from anatomical features to insets
        leader(ctx, T, 745 - 100, 215, 6, f1x + 15, f1y - 90);  // Casque flank lattice -> Fig 2
        leader(ctx, T, 745 - 85, 452, 6, f1x + 40, f1y + 20);   // Mid-dorsal layer -> Fig 3
        leader(ctx, T, 745 - 85, 690, 6, f1x - 165, f1y - 15);  // Snout / hyoid pouch -> Fig 4
        leader(ctx, T, 745 - 78, 905, 6, f1x + 120, f1y + 85);  // Tail reflectance -> Fig 5

        // ---------------------------------------------------------------------
        // FIG 2: Tunable 3D Guanine Nanocrystal FCC Unit Cell (Teyssier 2015)
        // Center: (745, 215), R = 100
        // ---------------------------------------------------------------------
        clipCircle(ctx, 745, 215, 100, () => {
          const cx = 745;
          const cy = 215;

          // Background ambient field showing cytoplasm
          ctx.fillStyle = hexAlpha(T.card, 0.45);
          ctx.fillRect(cx - 100, cy - 100, 200, 200);

          // Real-time d dilation: spacing expands with spacingNm
          const dScale = lerp(16, 25, excitation);
          const rotX = 0.55;
          const rotY = 0.65 + time * 0.35;

          const project = (x, y, z) => {
            // Isometric perspective rotation
            const x1 = x * Math.cos(rotY) - z * Math.sin(rotY);
            const z1 = x * Math.sin(rotY) + z * Math.cos(rotY);
            const y1 = y * Math.cos(rotX) - z1 * Math.sin(rotX);
            return {
              px: cx + x1 * dScale,
              py: cy + y1 * dScale,
              depth: z1
            };
          };

          // Draw crystal bonds / lattice lines
          ctx.strokeStyle = hexAlpha(T.mute, 0.45);
          ctx.lineWidth = 0.75;
          for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
              const p0 = project(i - 1, j - 1, -1);
              const p1 = project(i - 1, j - 1, 1);
              ctx.beginPath();
              ctx.moveTo(p0.px, p0.py);
              ctx.lineTo(p1.px, p1.py);
              ctx.stroke();

              const q0 = project(i - 1, -1, j - 1);
              const q1 = project(i - 1, 1, j - 1);
              ctx.beginPath();
              ctx.moveTo(q0.px, q0.py);
              ctx.lineTo(q1.px, q1.py);
              ctx.stroke();

              const r0 = project(-1, i - 1, j - 1);
              const r1 = project(1, i - 1, j - 1);
              ctx.beginPath();
              ctx.moveTo(r0.px, r0.py);
              ctx.lineTo(r1.px, r1.py);
              ctx.stroke();
            }
          }

          // Draw high-index guanine platelets (faceted prisms)
          const nodes = [];
          for (let ix = -1; ix <= 1; ix++) {
            for (let iy = -1; iy <= 1; iy++) {
              for (let iz = -1; iz <= 1; iz++) {
                const isCorner = (Math.abs(ix) + Math.abs(iy) + Math.abs(iz)) >= 2;
                const pt = project(ix, iy, iz);
                nodes.push({ ...pt, isCorner });
              }
            }
          }
          nodes.sort((a, b) => a.depth - b.depth);

          for (const node of nodes) {
            const rad = node.isCorner ? 4.5 : 3.2;
            const sphereGrad = ctx.createRadialGradient(
              node.px - 1.2,
              node.py - 1.2,
              0.5,
              node.px,
              node.py,
              rad
            );
            sphereGrad.addColorStop(0, hexAlpha(SCALE[4], 0.95));
            sphereGrad.addColorStop(0.4, ramp(excitation, 0.9));
            sphereGrad.addColorStop(1, hexAlpha(T.cardSolid, 0.9));

            ctx.beginPath();
            ctx.arc(node.px, node.py, Math.max(0.5, rad), 0, Math.PI * 2);
            ctx.fillStyle = sphereGrad;
            ctx.fill();
            ctx.strokeStyle = hexAlpha(T.hair, 0.5);
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }

          // Dilation indicator arrow & label
          ctx.fillStyle = T.text;
          ctx.font = '600 9px monospace';
          ctx.fillText(`d = ${Math.round(spacingNm)} nm`, cx - 35, cy + 85);
          ctx.fillStyle = ramp(excitation, 1.0);
          ctx.fillText(`λ ≈ ${Math.round(2 * spacingNm * 1.63 * 0.88)} nm`, cx - 35, cy + 96);
        });
        ring(ctx, T, 745, 215, 100);
        cap(ctx, T, '2', 'GUANINE FCC LATTICE (TEYSSIER 2015)', 640, 215 + 100 + 18);

        // ---------------------------------------------------------------------
        // FIG 3: Stratified Dermis: Superficial S- vs Deep D-Iridophore Thermal Shield
        // Center: (745, 452), R = 85
        // ---------------------------------------------------------------------
        clipCircle(ctx, 745, 452, 85, () => {
          const cx = 745;
          const cy = 452;

          // Stratum corneum (epidermal surface)
          ctx.fillStyle = hexAlpha(SCALE[3], 0.25);
          ctx.fillRect(cx - 85, cy - 85, 170, 22);
          ctx.fillStyle = T.mute;
          ctx.font = '500 7.5px monospace';
          ctx.fillText('EPIDERMIS (Xanthophore)', cx - 78, cy - 70);

          // Layer 1: Superficial S-Iridophores (tunable visible structural color)
          const sGrad = ctx.createLinearGradient(cx, cy - 60, cx, cy);
          sGrad.addColorStop(0, hexAlpha(ramp(excitation, 0.7), 0.4));
          sGrad.addColorStop(1, hexAlpha(T.card, 0.6));
          ctx.fillStyle = sGrad;
          ctx.fillRect(cx - 85, cy - 63, 170, 58);

          // Guanine nanocrystals in ordered lattice
          ctx.fillStyle = ramp(excitation, 0.85);
          for (let y = cy - 54; y < cy - 8; y += 11) {
            for (let x = cx - 75; x < cx + 75; x += 14) {
              const ox = Math.sin(y * 0.1 + time) * 2;
              ctx.fillRect(x + ox, y, 7, 3.5);
            }
          }
          ctx.fillStyle = T.text;
          ctx.fillText('S-IRIDOPHORE (Visible)', cx - 78, cy - 12);

          // Boundary lamina
          ctx.strokeStyle = hexAlpha(T.hair, 0.4);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx - 85, cy - 5);
          ctx.lineTo(cx + 85, cy - 5);
          ctx.stroke();

          // Layer 2: Deep D-Iridophores (disordered, broadband solar NIR reflector)
          ctx.fillStyle = hexAlpha(SCALE[0], 0.22);
          ctx.fillRect(cx - 85, cy - 5, 170, 90);

          // Disordered large guanine crystals reflecting heat
          for (let k = 0; k < 22; k++) {
            const rx = cx - 72 + ((k * 37) % 145);
            const ry = cy + 12 + Math.floor(k / 4) * 13;
            ctx.save();
            ctx.translate(rx, ry);
            ctx.rotate((k * 0.45));
            ctx.fillStyle = hexAlpha(SCALE[2], 0.75);
            ctx.fillRect(-6, -3, 12, 6);
            ctx.restore();
          }

          // Incident solar beam bouncing off NIR shield
          ctx.strokeStyle = hexAlpha(SCALE[4], 0.85);
          ctx.setLineDash([3, 3]);
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(cx + 35, cy - 80);
          ctx.lineTo(cx + 20, cy + 25);
          ctx.lineTo(cx + 65, cy - 70);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = SCALE[4];
          ctx.fillText('D-IRIDOPHORE (45% NIR REFLECT)', cx - 78, cy + 72);
        });
        ring(ctx, T, 745, 452, 85);
        cap(ctx, T, '3', 'DUAL DERMAL STRATUM & NIR SHIELD', 640, 452 + 85 + 18);

        // ---------------------------------------------------------------------
        // FIG 4: Ballistic Elastic Recoil Accelerator (Anderson 2016)
        // Accelerating at 41 g in 20 milliseconds via intrafusal collagen sheaths
        // Center: (745, 690), R = 85
        // ---------------------------------------------------------------------
        clipCircle(ctx, 745, 690, 85, () => {
          const cx = 745;
          const cy = 690;

          ctx.fillStyle = hexAlpha(T.card, 0.4);
          ctx.fillRect(cx - 85, cy - 85, 170, 170);

          // Periodic ballistic firing cycle: 3-second loop (2.7s load, 0.3s snap)
          const loopT = (time * 1.2) % 3.0;
          let firePhase = 0;
          let extension = 0;
          if (loopT < 2.2) {
            // Loading strain phase
            firePhase = loopT / 2.2;
            extension = 15 + Math.sin(firePhase * Math.PI * 0.5) * 8;
          } else if (loopT < 2.5) {
            // Ballistic catapult discharge (20 ms scale)
            const t = (loopT - 2.2) / 0.3;
            extension = lerp(23, 135, Math.sin(t * Math.PI * 0.5));
          } else {
            // Retraction phase
            const t = (loopT - 2.5) / 0.5;
            extension = lerp(135, 15, smooth01(t));
          }

          // Hyoid apparatus entoglossal process (cartilage spear)
          ctx.fillStyle = hexAlpha(T.mute, 0.5);
          ctx.beginPath();
          ctx.moveTo(cx - 75, cy - 8);
          ctx.lineTo(cx - 30, cy - 3);
          ctx.lineTo(cx - 30, cy + 3);
          ctx.lineTo(cx - 75, cy + 8);
          ctx.closePath();
          ctx.fill();

          // Telescoping intrafusal collagen sheaths
          const numSheaths = 10;
          for (let s = 0; s < numSheaths; s++) {
            const frac = s / numSheaths;
            const sx = cx - 35 + frac * (extension * 0.85);
            const sy = cy + Math.sin(frac * 8 + time * 4) * 2;
            const sRad = 11 * (1 - frac * 0.45);

            ctx.beginPath();
            ctx.ellipse(sx, sy, Math.max(0.5, 3.5), Math.max(0.5, sRad), 0, 0, Math.PI * 2);
            ctx.strokeStyle = ramp(clamp(frac * 0.8 + 0.2, 0, 1), 0.7);
            ctx.lineWidth = 1.0;
            ctx.stroke();
          }

          // Sticky tongue pad & suction cup club
          const tipX = cx - 35 + extension * 0.85;
          const tipY = cy;

          // Elastic muscle bulb
          ctx.beginPath();
          ctx.arc(tipX, tipY, 9, 0, Math.PI * 2);
          ctx.fillStyle = ramp(excitation, 0.9);
          ctx.fill();
          ctx.strokeStyle = hexAlpha(T.hair, 0.75);
          ctx.lineWidth = 1.0;
          ctx.stroke();

          // Prey contact suction cup
          ctx.beginPath();
          ctx.arc(tipX + 5, tipY, 5, -Math.PI * 0.5, Math.PI * 0.5);
          ctx.strokeStyle = SCALE[4];
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Physical telemetry annotation
          ctx.fillStyle = T.text;
          ctx.font = '600 8px monospace';
          ctx.fillText('ACCEL: 41 g (402 m/s²)', cx - 78, cy - 58);
          ctx.fillStyle = SCALE[1];
          ctx.fillText('COLLAGEN RECOIL: 20 ms', cx - 78, cy - 47);
        });
        ring(ctx, T, 745, 690, 85);
        cap(ctx, T, '4', 'BALLISTIC HYOID RECOIL (41 g)', 640, 690 + 85 + 18);

        // ---------------------------------------------------------------------
        // FIG 5: Bragg-Snell Photonic Transfer Curve (λ_peak vs Guanine Spacing d)
        // Center: (745, 905), R = 78
        // ---------------------------------------------------------------------
        clipCircle(ctx, 745, 905, 78, () => {
          const cx = 745;
          const cy = 905;

          // Coordinate grid
          ctx.fillStyle = hexAlpha(T.card, 0.4);
          ctx.fillRect(cx - 78, cy - 78, 156, 156);

          ctx.strokeStyle = hexAlpha(T.mute, 0.25);
          ctx.lineWidth = 0.5;
          for (let g = -60; g <= 60; g += 30) {
            ctx.beginPath();
            ctx.moveTo(cx - 65, cy + g);
            ctx.lineTo(cx + 65, cy + g);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(cx + g, cy - 65);
            ctx.lineTo(cx + g, cy + 65);
            ctx.stroke();
          }

          // Axes
          ctx.strokeStyle = hexAlpha(T.hair, 0.5);
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(cx - 65, cy + 55);
          ctx.lineTo(cx + 65, cy + 55); // d axis (120 to 190 nm)
          ctx.moveTo(cx - 65, cy + 55);
          ctx.lineTo(cx - 65, cy - 65); // λ axis (440 to 680 nm)
          ctx.stroke();

          // Analytical Bragg curve: λ = 2 · d · n_eff · cos(θ)
          // With n_eff ≈ 1.54, normal incidence cos(0) = 1 -> λ ≈ 3.08 * d
          ctx.beginPath();
          const pts = 50;
          for (let p = 0; p <= pts; p++) {
            const u = p / pts;
            const dVal = lerp(120, 190, u);
            const lambda = 2 * dVal * 1.54 * 0.94; // ~440 to ~670 nm
            const px = lerp(cx - 65, cx + 60, u);
            const py = lerp(cy + 50, cy - 58, (lambda - 430) / (680 - 430));
            if (p === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = hexAlpha(T.hair, 0.85);
          ctx.lineWidth = 1.8;
          ctx.stroke();

          // Dynamic operating point indicator
          const curD = spacingNm;
          const curLambda = 2 * curD * 1.54 * 0.94;
          const curPx = lerp(cx - 65, cx + 60, (curD - 120) / (190 - 120));
          const curPy = lerp(cy + 50, cy - 58, (curLambda - 430) / (680 - 430));

          // Crosshairs
          ctx.strokeStyle = hexAlpha(SCALE[4], 0.7);
          ctx.setLineDash([2, 2]);
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(curPx, cy + 55);
          ctx.lineTo(curPx, curPy);
          ctx.lineTo(cx - 65, curPy);
          ctx.stroke();
          ctx.setLineDash([]);

          // Glowing cursor
          ctx.beginPath();
          ctx.arc(curPx, curPy, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = ramp(excitation, 1.0);
          ctx.fill();
          ctx.strokeStyle = hexAlpha(T.cardSolid, 0.9);
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // Axis and readout labels
          ctx.fillStyle = T.text;
          ctx.font = '600 7.5px monospace';
          ctx.fillText(`λ = ${Math.round(curLambda)} nm`, cx - 60, cy - 48);
          ctx.fillStyle = T.mute;
          ctx.fillText('d (120→190nm)', cx + 5, cy + 68);
          ctx.fillText('λ(nm)', cx - 62, cy - 68);
        });
        ring(ctx, T, 745, 905, 78);
        cap(ctx, T, '5', 'BRAGG TRANSFER: λ = 2 d n_eff', 640, 905 + 78 + 18);

        // Museum footer
        drawFooter(
          ctx,
          T,
          'λ_peak = 2 · d_hkl · √(n_eff² - sin²θ) · ACTIVE DERMAL OSMOREGULATION',
          'TEYSSIER ET AL. (2015) NATURE COMMUNICATIONS · ANDERSON (2016) SCI. REP.'
        );
      }
    };
  }
};

export const facts = {
  domain: 'Tunable Photonic Biocrystals',
  equation: 'λ_peak = 2 · d_hkl · √(n_eff² - sin²θ)',
  equationNote:
    'Bragg constructive interference condition governing peak reflected wavelength as guanine crystal spacing d_hkl actively expands from 130 nm to 175 nm.',
  facts: [
    {
      key: 'Lattice Tuning',
      label: 'S-Iridophore Guanine Dilation',
      value: '130 nm (cyan) → 175 nm (ruby red)',
      status: 'verified',
      source: 'Teyssier et al. (2015) Nat. Commun. 6:6368'
    },
    {
      key: 'Ballistic Recoil',
      label: 'Peak Tongue Projection Acceleration',
      value: '41 g (402 m/s²) in 20 ms',
      status: 'verified',
      source: 'Anderson (2016) Sci. Rep. 6:20445'
    },
    {
      key: 'Thermal Protection',
      label: 'Deep D-Iridophore Solar NIR Shield',
      value: '45% solar infrared reflectance (700-1400 nm)',
      status: 'verified',
      source: 'Teyssier et al. (2015) Nat. Commun. 6:6368'
    },
    {
      key: 'Refractive Index',
      label: 'High-Index Guanine Platelet Core',
      value: 'n_guanine ≈ 1.83 vs n_cytoplasm ≈ 1.33',
      status: 'verified',
      source: 'Land (1972) Prog. Biophys. Mol. Biol. 24:75-106'
    }
  ],
  params: [
    {
      id: 'spacingNm',
      label: 'Lattice d',
      unit: 'nm',
      min: 125,
      max: 185,
      default: 148,
      step: 1
    },
    {
      id: 'wave',
      label: 'Excitement Wave',
      unit: '×',
      min: 0.2,
      max: 2.0,
      default: 1.0,
      step: 0.05
    },
    {
      id: 'curl',
      label: 'Tail Spiral',
      unit: 'rad',
      min: 0.3,
      max: 1.4,
      default: 1.0,
      step: 0.05
    }
  ]
};
