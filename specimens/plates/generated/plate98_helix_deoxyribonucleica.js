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
  id: 'plate98',
  roman: 'XCVIII',
  latin: 'Helix deoxyribonucleica',
  common: 'DNA B-Form Double Helix — 10.5 bp/Turn & Chromatin Supercoiling',
  category: 'Cellular',
  group: 'Micro & Cells',
  process: 'Cycles & Orbits',
  language: 'Canvas 2D · Molecular 3D',
  defaultNight: true,
  paramLabel: 'Twist Rate',
  paramMin: 0.3,
  paramMax: 2.0,
  paramDefault: 1.0,
  description:
    'Antiparallel B-DNA double helix with asymmetric major/minor grooves, rotating base-pair stacks, Rosalind Franklin diffraction cross, nucleosome spooling, and topological writhe.',
  story: {
    nature:
      'In physiological aqueous environments, double-stranded DNA settles into its canonical right-handed B-form. Two antiparallel poly-deoxyribonucleotide chains wind around a shared helical axis with a 2.0 nm outer diameter and a pitch of ~3.4 nm containing 10.4–10.5 base pairs per complete turn. Because the glycosidic bonds do not lie diametrically opposite each other across the base pairs, the helix surfaces are carved into an asymmetric wide major groove (2.2 nm) and a narrow minor groove (1.2 nm), presenting distinctive hydrogen-bond acceptor and donor signatures that allow regulatory proteins to read sequence without unzipping the genetic code.',
    physics:
      'The stability of the duplex is governed by vertical π–π aromatic ring stacking interactions between adjacent bases, entropic hydrophobic expulsion of water, and precise Watson–Crick hydrogen bonding (two bonds for Adenine=Thymine; three for Guanine≡Cytosine). At larger cellular scales, topological conservation mandates White’s formula Lk = Tw + Wr: twisting of the double helix converts directly into writhe (plectonemic supercoiling and toroidal looping) as 147 base pairs of duplex wrap 1.65 left-handed turns around octameric histone cores to compact two meters of human genome into a microscopic cell nucleus.',
    design:
      'This generative specimen renders the macromolecule through depth-sorted 3D projection, copperplate stippling, and volumetric ambient-occlusion shading. Designers can modulate the rotation speed, helical pitch, and replication-fork unzipping to drive fluid organic textures, technical biotech infographics, and kinetic title sequences. The plate responds dynamically across all atlas palettes, highlighting purine-pyrimidine complementarity and X-ray crystallographic reflections in luminous vector lines.'
  },
  assets: [
    { id: 'fig1', label: 'B-DNA Antiparallel Duplex & Fork', cx: 305, cy: 535, r: 245 },
    { id: 'fig2', label: 'Photo 51 Fiber Diffraction', cx: 745, cy: 215, r: 100 },
    { id: 'fig3', label: 'Nucleosome Core Spool (147 bp)', cx: 745, cy: 452, r: 85 },
    { id: 'fig4', label: 'Supercoiling Topology (Lk=Tw+Wr)', cx: 745, cy: 690, r: 85 },
    { id: 'fig5', label: 'Watson-Crick H-Bond Stacking', cx: 745, cy: 905, r: 78 }
  ],
  sources:
    'Watson & Crick (1953) Nature 171:737; Franklin & Gosling (1953) Nature 171:740; Richmond & Davey (2003) Nature 423:145.',
  create(seed) {
    const rng = createRng(seed);
    const basePairs = [];
    const NUM_BP = 54;
    // Generate synthetic genome sequence
    const types = ['AT', 'TA', 'GC', 'CG'];
    for (let i = 0; i < NUM_BP; i++) {
      basePairs.push({
        type: types[Math.floor(rng() * 4)],
        phiOffset: (rng() - 0.5) * 0.08,
        tilt: (rng() - 0.5) * 0.05
      });
    }

    return {
      render(ctx, T, time, param, textureOnly, params = {}) {
        const twistRate = params.twist ?? param ?? 1.0;
        const unzipAmount = params.unzip ?? 0.25;
        const pitchNm = params.pitch ?? 3.4;

        if (textureOnly) {
          clearOrFillGround(ctx, T);
          renderTextureField(ctx, T, time, twistRate, pitchNm, unzipAmount);
          return;
        }

        clearOrFillGround(ctx, T);
        drawHeader(ctx, T, plate.roman, 'DNA B-FORM DUPLEX · HELIX DEOXYRIBONUCLEICA');

        // Leaders pointing from Fig 1 to insets
        leader(ctx, T, 395, 380, 24, 645, 215);
        leader(ctx, T, 445, 480, 20, 660, 452);
        leader(ctx, T, 420, 620, 22, 660, 690);
        leader(ctx, T, 380, 715, 22, 667, 905);

        // FIGURE 1: Primary B-DNA Hero Specimen
        renderHeroDuplex(ctx, T, 305, 535, 245, time, twistRate, pitchNm, unzipAmount, basePairs);
        cap(ctx, T, '1', 'B-DNA DUPLEX · 10.5 bp/TURN WITH REPLICATION FORK', 40, 995);

        // FIGURE 2: Photo 51 X-ray Fiber Diffraction
        clipCircle(ctx, 745, 215, 100, () => {
          renderDiffractionPhoto51(ctx, T, 745, 215, 100, time, twistRate, pitchNm);
        });
        ring(ctx, T, 745, 215, 100);
        cap(ctx, T, '2', 'PHOTO 51 · X-RAY FIBER DIFFRACTION', 640, 333);

        // FIGURE 3: Nucleosome Core Particle
        clipCircle(ctx, 745, 452, 85, () => {
          renderNucleosomeCore(ctx, T, 745, 452, 85, time, twistRate);
        });
        ring(ctx, T, 745, 452, 85);
        cap(ctx, T, '3', 'NUCLEOSOME CORE · 147 bp HISTONE SPOOL', 640, 555);

        // FIGURE 4: DNA Supercoiling & Writhe
        clipCircle(ctx, 745, 690, 85, () => {
          renderSupercoilingPlectoneme(ctx, T, 745, 690, 85, time, twistRate);
        });
        ring(ctx, T, 745, 690, 85);
        cap(ctx, T, '4', 'WRITHE & PLECTONEME · Lk = Tw + Wr', 640, 793);

        // FIGURE 5: Watson-Crick Base Stacking & Hydrogen Bonds
        clipCircle(ctx, 745, 905, 78, () => {
          renderBasePairChemistry(ctx, T, 745, 905, 78, time);
        });
        ring(ctx, T, 745, 905, 78);
        cap(ctx, T, '5', 'A=T & G≡C HYDROGEN BOND GEOMETRY', 640, 1001);

        drawFooter(ctx, T, 'Lk = Tw + Wr  |  Δz = 0.34 nm · Ø = 2.0 nm', 'FRANKLIN, WATSON & CRICK · 1953');
      }
    };
  }
};

export const facts = {
  domain: 'Structural Molecular Biology & Biophysics',
  equation: 'Lk = Tw + Wr · r(θ) = r₀ e^(bθ)',
  equationNote: 'White–Fuller topological conservation theorem and canonical B-DNA cylindrical coordinates.',
  facts: [
    {
      key: 'pitch',
      label: 'Helical Pitch (h)',
      value: '3.4 nm (34.0 Å / 10.5 bp)',
      status: 'verified',
      source: 'Watson & Crick (1953) Nature 171:737-738'
    },
    {
      key: 'rise',
      label: 'Base-Pair Axial Rise (Δz)',
      value: '0.34 nm (3.4 Å / bp)',
      status: 'verified',
      source: 'Franklin & Gosling (1953) Nature 171:740-741'
    },
    {
      key: 'grooves',
      label: 'Major / Minor Asymmetry',
      value: '2.2 nm (Major) / 1.2 nm (Minor)',
      status: 'verified',
      source: 'Dickerson et al. (1982) Science 216:475-485'
    },
    {
      key: 'nucleosome',
      label: 'Core Chromatin Wrap',
      value: '147 bp · 1.65 left turns',
      status: 'verified',
      source: 'Richmond & Davey (2003) Nature 423:145-150'
    }
  ],
  params: [
    { id: 'twist', label: 'Helix Twist Rate', unit: '×', min: 0.3, max: 2.0, default: 1.0, step: 0.05 },
    { id: 'unzip', label: 'Replication Fork', unit: 'frac', min: 0.0, max: 1.0, default: 0.25, step: 0.02 },
    { id: 'pitch', label: 'Helical Pitch', unit: 'nm', min: 2.6, max: 4.4, default: 3.4, step: 0.1 }
  ]
};

// ==========================================
// HERO SPECIMEN: 3D ANTIPARALLEL B-DNA
// ==========================================

function renderHeroDuplex(ctx, T, cx, cy, r, time, twistRate, pitchNm, unzipAmount, basePairs) {
  ctx.save();

  // Ambient electrostatic counterion hydration glow
  const grad = ctx.createRadialGradient(cx, cy, 30, cx, cy, r);
  grad.addColorStop(0, ramp(0.1, 0.16));
  grad.addColorStop(0.5, ramp(0.5, 0.06));
  grad.addColorStop(1, 'transparent');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Coordinate frame:
  // Duplex spans vertically along Y: from cy - 220 to cy + 220
  const topY = cy - 225;
  const bottomY = cy + 225;
  const spanHeight = bottomY - topY;
  const numSteps = basePairs.length;
  const dy = spanHeight / (numSteps - 1);

  // Biological parameters:
  // Major groove = 2.2 nm, Minor groove = 1.2 nm -> Angular offset is ~144 deg (2.513 rad) instead of 180 deg
  const strandOffsetAngle = 2.513; 
  const helixRadius = 88;
  const camDist = 320;

  // Unzipping boundary (top-down replication fork)
  const forkSplitY = topY + unzipAmount * spanHeight * 0.75;

  // Calculate 3D points for base-pair rungs and both strands
  const elements = [];

  for (let i = 0; i < numSteps; i++) {
    const y = topY + i * dy;
    const bp = basePairs[i];

    // Angular phase along the helix
    // pitchNm default 3.4 nm = 10.5 bp -> 2*PI per 10.5 * dy
    const pitchPx = (pitchNm / 0.34) * dy;
    const baseTheta = (y / pitchPx) * Math.PI * 2 + time * 0.75 * twistRate + bp.phiOffset;

    // Unzipping displacement
    let splitFactor = 0;
    if (y < forkSplitY) {
      splitFactor = Math.pow((forkSplitY - y) / (forkSplitY - topY + 0.001), 1.6);
    }

    const unzippedSpread = splitFactor * 85;

    // Strand 1 (5' -> 3')
    const theta1 = baseTheta;
    const x1_3d = Math.cos(theta1) * helixRadius - unzippedSpread;
    const z1_3d = Math.sin(theta1) * helixRadius;
    const p1_scale = camDist / (camDist + z1_3d);
    const x1 = cx + x1_3d * p1_scale;
    const y1 = y + bp.tilt * 20;

    // Strand 2 (3' -> 5') antiparallel, offset by minor groove angle
    const theta2 = baseTheta + strandOffsetAngle;
    const x2_3d = Math.cos(theta2) * helixRadius + unzippedSpread;
    const z2_3d = Math.sin(theta2) * helixRadius;
    const p2_scale = camDist / (camDist + z2_3d);
    const x2 = cx + x2_3d * p2_scale;
    const y2 = y + bp.tilt * 20;

    // Mean depth for sorting
    const avgZ = (z1_3d + z2_3d) * 0.5;

    elements.push({
      type: 'rung',
      idx: i,
      split: splitFactor,
      bpType: bp.type,
      y,
      x1, y1, z1: z1_3d, s1: p1_scale,
      x2, y2, z2: z2_3d, s2: p2_scale,
      avgZ
    });
  }

  // Pre-generate smooth strand segments
  const strand1Points = elements.map(e => ({ x: e.x1, y: e.y1, z: e.z1, s: e.s1 }));
  const strand2Points = elements.map(e => ({ x: e.x2, y: e.y2, z: e.z2, s: e.s2 }));

  // Draw background strand halves (z < 0)
  drawStrandSegments(ctx, T, strand1Points, true, 0);
  drawStrandSegments(ctx, T, strand2Points, true, 1);

  // Depth-sort and draw base-pair rungs
  elements.sort((a, b) => a.avgZ - b.avgZ);

  for (const elem of elements) {
    drawBaseRung(ctx, T, elem, time);
  }

  // Draw foreground strand halves (z >= 0)
  drawStrandSegments(ctx, T, strand1Points, false, 0);
  drawStrandSegments(ctx, T, strand2Points, false, 1);

  // Central axis faint guide and helicase wedge indicator if unzipped
  if (unzipAmount > 0.05) {
    drawHelicaseFork(ctx, T, cx, forkSplitY, time);
  }

  // Subtle major/minor groove bracket annotations
  drawGrooveAnnotations(ctx, T, cx, cy, helixRadius);

  ctx.restore();
}

function drawStrandSegments(ctx, T, points, isBackground, strandIdx) {
  for (let i = 0; i < points.length - 1; i++) {
    const pA = points[i];
    const pB = points[i + 1];
    const midZ = (pA.z + pB.z) * 0.5;

    // Filter background vs foreground
    if (isBackground && midZ > 5) continue;
    if (!isBackground && midZ <= 5) continue;

    const normZ = clamp((midZ + 88) / 176, 0, 1);
    const strandWidth = lerp(3.2, 7.5, normZ);
    const strandCol = strandIdx === 0
      ? ramp(lerp(0.0, 0.4, normZ), isBackground ? 0.45 : 0.95)
      : ramp(lerp(0.5, 0.9, normZ), isBackground ? 0.45 : 0.95);

    // Deep shadow under strand for cylindrical volume
    if (!isBackground) {
      ctx.beginPath();
      ctx.moveTo(pA.x, pA.y + 1.5);
      ctx.lineTo(pB.x, pB.y + 1.5);
      ctx.strokeStyle = hexAlpha(T.cardSolid, 0.4);
      ctx.lineWidth = strandWidth + 2.5;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // Main backbone ribbon
    ctx.beginPath();
    ctx.moveTo(pA.x, pA.y);
    ctx.lineTo(pB.x, pB.y);
    ctx.strokeStyle = strandCol;
    ctx.lineWidth = strandWidth;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Specular highlight core
    if (!isBackground && normZ > 0.55) {
      ctx.beginPath();
      ctx.moveTo(pA.x, pA.y);
      ctx.lineTo(pB.x, pB.y);
      ctx.strokeStyle = ramp(0.95, normZ * 0.65);
      ctx.lineWidth = strandWidth * 0.35;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // Phosphate group nodules
    if (i % 2 === 0) {
      const phosR = lerp(2.2, 5.0, normZ);
      ctx.beginPath();
      ctx.arc(pA.x, pA.y, phosR, 0, Math.PI * 2);
      ctx.fillStyle = ramp(strandIdx === 0 ? 0.2 : 0.7, 0.9);
      ctx.fill();
      ctx.strokeStyle = T.cardSolid;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
  }
}

function drawBaseRung(ctx, T, elem, time) {
  const { x1, y1, x2, y2, z1, z2, split, bpType } = elem;
  const isGC = bpType.startsWith('G') || bpType.startsWith('C');
  const purineFirst = bpType.startsWith('A') || bpType.startsWith('G');
  const midZ = (z1 + z2) * 0.5;
  const normZ = clamp((midZ + 88) / 176, 0, 1);

  if (split > 0.05) {
    // Unzipped / peeled apart base stubs
    const stubLen = 1.0 - Math.min(1.0, split * 1.4);
    if (stubLen > 0.05) {
      const mx = (x1 + x2) * 0.5;
      const my = (y1 + y2) * 0.5;
      const p1x = lerp(x1, mx, stubLen * 0.45);
      const p1y = lerp(y1, my, stubLen * 0.45);
      const p2x = lerp(x2, mx, stubLen * 0.45);
      const p2y = lerp(y2, my, stubLen * 0.45);

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(p1x, p1y);
      ctx.strokeStyle = ramp(0.2, 0.75);
      ctx.lineWidth = lerp(2, 4.5, normZ);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(p2x, p2y);
      ctx.strokeStyle = ramp(0.8, 0.75);
      ctx.lineWidth = lerp(2, 4.5, normZ);
      ctx.stroke();
    }
    return;
  }

  // Base pair rung intact
  // Purine takes up ~58% of span, Pyrimidine takes ~42%
  const purineRatio = purineFirst ? 0.58 : 0.42;
  const splitX = lerp(x1, x2, purineRatio);
  const splitY = lerp(y1, y2, purineRatio);

  const lw = lerp(2.2, 5.0, normZ);

  // Left base (Purine or Pyrimidine)
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(splitX, splitY);
  ctx.strokeStyle = purineFirst ? ramp(0.18, 0.85) : ramp(0.72, 0.85);
  ctx.lineWidth = lw;
  ctx.lineCap = 'butt';
  ctx.stroke();

  // Right base
  ctx.beginPath();
  ctx.moveTo(splitX, splitY);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = !purineFirst ? ramp(0.18, 0.85) : ramp(0.72, 0.85);
  ctx.lineWidth = lw;
  ctx.lineCap = 'butt';
  ctx.stroke();

  // Hydrogen bonds between bases (2 for A=T, 3 for G≡C)
  const numBonds = isGC ? 3 : 2;
  const bondSpan = 7;
  const perpX = -(y2 - y1);
  const perpY = (x2 - x1);
  const len = Math.hypot(perpX, perpY) || 1;
  const nx = perpX / len;
  const ny = perpY / len;

  ctx.strokeStyle = hexAlpha(T.hair, lerp(0.4, 0.95, normZ));
  ctx.lineWidth = 1.0;

  for (let b = 0; b < numBonds; b++) {
    const offset = (b - (numBonds - 1) * 0.5) * (bondSpan / numBonds);
    const ox = nx * offset;
    const oy = ny * offset;

    ctx.beginPath();
    ctx.setLineDash([2, 2]);
    ctx.moveTo(splitX + ox - 4 * (x2 - x1) / len, splitY + oy - 4 * (y2 - y1) / len);
    ctx.lineTo(splitX + ox + 4 * (x2 - x1) / len, splitY + oy + 4 * (y2 - y1) / len);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Fine base stippling / copperplate tick
  if (normZ > 0.65) {
    ctx.strokeStyle = hexAlpha(T.cardSolid, 0.5);
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.arc(splitX, splitY, 1.8, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawHelicaseFork(ctx, T, cx, fy, time) {
  ctx.save();
  const pulse = Math.sin(time * 3) * 2;
  ctx.fillStyle = hexAlpha(SCALE[2], 0.25);
  ctx.strokeStyle = SCALE[2];
  ctx.lineWidth = 1.5;

  ctx.beginPath();
  ctx.moveTo(cx - 24, fy - 20 + pulse);
  ctx.lineTo(cx + 24, fy - 20 + pulse);
  ctx.lineTo(cx, fy + 16 + pulse);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  tag(ctx, T, 'HELICASE FORK', cx + 32, fy + 4);
  ctx.restore();
}

function drawGrooveAnnotations(ctx, T, cx, cy, r) {
  ctx.save();
  // Minor groove indicator bracket
  const mgY = cy - 35;
  ctx.strokeStyle = hexAlpha(T.mute, 0.5);
  ctx.lineWidth = 0.8;
  ctx.setLineDash([2, 3]);

  ctx.beginPath();
  ctx.moveTo(cx - r - 12, mgY - 14);
  ctx.lineTo(cx - r - 4, mgY - 14);
  ctx.lineTo(cx - r - 4, mgY + 14);
  ctx.lineTo(cx - r - 12, mgY + 14);
  ctx.stroke();

  ctx.setLineDash([]);
  tag(ctx, T, 'MINOR GROOVE 1.2 nm', cx - r - 16, mgY, 'right');

  // Major groove indicator bracket
  const majY = cy + 55;
  ctx.strokeStyle = hexAlpha(T.mute, 0.5);
  ctx.lineWidth = 0.8;
  ctx.setLineDash([2, 3]);

  ctx.beginPath();
  ctx.moveTo(cx - r - 12, majY - 26);
  ctx.lineTo(cx - r - 4, majY - 26);
  ctx.lineTo(cx - r - 4, majY + 26);
  ctx.lineTo(cx - r - 12, majY + 26);
  ctx.stroke();

  ctx.setLineDash([]);
  tag(ctx, T, 'MAJOR GROOVE 2.2 nm', cx - r - 16, majY, 'right');

  ctx.restore();
}

// ==========================================
// FIGURE 2: PHOTO 51 X-RAY FIBER DIFFRACTION
// ==========================================

function renderDiffractionPhoto51(ctx, T, cx, cy, r, time, twistRate, pitchNm) {
  // Rosalind Franklin & Raymond Gosling's iconic B-DNA X-ray diffraction fiber photograph
  // Clear dark ground inside clip
  ctx.fillStyle = hexAlpha(T.cardSolid, 0.95);
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Faint central beam stop and film grain radial rings
  for (let ringR = 18; ringR <= r - 10; ringR += 18) {
    ctx.beginPath();
    ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
    ctx.strokeStyle = hexAlpha(T.hair, 0.12);
    ctx.lineWidth = 0.5;
    ctx.stroke();
  }

  // Characteristic X-shaped layer lines (layer line spacing = 1 / pitch)
  // Layer line 1 to 10. Layer line 4 is missing due to minor groove interference!
  const layerSpacing = (r * 0.78) / 10;
  const numLayers = 10;
  const armSlope = 0.72; // ~40° helix angle

  // Central dark beam-stop cross & lead shadow
  ctx.fillStyle = hexAlpha(T.mute, 0.4);
  ctx.fillRect(cx - 3, cy - r + 8, 6, (r - 8) * 2);
  ctx.fillRect(cx - r + 8, cy - 2, (r - 8) * 2, 4);

  // Bessel function reflection spots on layer lines
  for (let l = 1; l <= numLayers; l++) {
    const dy = l * layerSpacing;
    const isMissing = (l === 4); // The famous missing 4th layer line of B-DNA!
    const spotIntensity = isMissing ? 0.0 : Math.max(0.2, Math.cos((l - 1) * 0.45));
    const spotX = dy * armSlope;

    // Both top and bottom halves (symmetric)
    for (const sgnY of [-1, 1]) {
      const yPos = cy + sgnY * dy;

      // Faint guideline for layer line
      ctx.beginPath();
      ctx.moveTo(cx - r + 15, yPos);
      ctx.lineTo(cx + r - 15, yPos);
      ctx.strokeStyle = hexAlpha(T.hair, 0.08);
      ctx.lineWidth = 0.5;
      ctx.stroke();

      if (isMissing) continue;

      // Draw diamond-shaped Bessel diffraction reflections along X branches
      for (const sgnX of [-1, 1]) {
        const xPos = cx + sgnX * spotX;
        const spotRadius = lerp(2.0, 5.5, spotIntensity);

        const radialGlow = ctx.createRadialGradient(xPos, yPos, 0, xPos, yPos, spotRadius * 2.2);
        radialGlow.addColorStop(0, ramp(0.1 + l * 0.07, 0.95));
        radialGlow.addColorStop(0.5, ramp(0.1 + l * 0.07, 0.45));
        radialGlow.addColorStop(1, 'transparent');

        ctx.fillStyle = radialGlow;
        ctx.beginPath();
        ctx.ellipse(xPos, yPos, Math.max(0.5, spotRadius * 1.6), Math.max(0.5, spotRadius), (sgnX * sgnY) * 0.6, 0, Math.PI * 2);
        ctx.fill();

        // Stipple core
        ctx.fillStyle = T.hair;
        ctx.beginPath();
        ctx.arc(xPos, yPos, 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 10th layer line meridian reflection (corresponds to 3.4 Å base stacking)
  const l10Y_top = cy - 10 * layerSpacing;
  const l10Y_bot = cy + 10 * layerSpacing;
  for (const my of [l10Y_top, l10Y_bot]) {
    const mg = ctx.createRadialGradient(cx, my, 0, cx, my, 12);
    mg.addColorStop(0, ramp(0.05, 0.95));
    mg.addColorStop(0.4, ramp(0.2, 0.4));
    mg.addColorStop(1, 'transparent');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.ellipse(cx, my, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Annotation text
  tag(ctx, T, '3.4 Å MERIDIAN', cx, cy - r + 18, 'center');
  tag(ctx, T, 'MISSING l = 4', cx + 45, cy - 4 * layerSpacing + 2, 'left');
}

// ==========================================
// FIGURE 3: NUCLEOSOME CORE PARTICLE (147 bp)
// ==========================================

function renderNucleosomeCore(ctx, T, cx, cy, r, time, twistRate) {
  ctx.fillStyle = hexAlpha(T.cardSolid, 0.9);
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Histone octamer disc cylinder in 3D isometric perspective
  const rot = time * 0.3 * twistRate;
  const coreR = 36;
  const coreH = 28;

  // Background DNA superhelix wrapping (1.65 left-handed turns around histone)
  drawNucleosomeDNAWrap(ctx, T, cx, cy, coreR + 7, coreH, rot, true);

  // Histone octamer cylindrical barrel
  // Consists of 2 copies each of H2A, H2B, H3, H4
  ctx.save();
  ctx.translate(cx, cy);

  const histoneGrad = ctx.createLinearGradient(-coreR, -coreH, coreR, coreH);
  histoneGrad.addColorStop(0, ramp(0.4, 0.65));
  histoneGrad.addColorStop(0.5, ramp(0.6, 0.85));
  histoneGrad.addColorStop(1, ramp(0.8, 0.65));

  // Histone barrel body
  ctx.beginPath();
  ctx.ellipse(0, coreH * 0.45, coreR, coreR * 0.52, 0, 0, Math.PI);
  ctx.ellipse(0, -coreH * 0.45, coreR, coreR * 0.52, 0, Math.PI, 0, true);
  ctx.closePath();
  ctx.fillStyle = histoneGrad;
  ctx.fill();
  ctx.strokeStyle = hexAlpha(T.hair, 0.35);
  ctx.lineWidth = 1.0;
  ctx.stroke();

  // Histone octamer top face
  ctx.beginPath();
  ctx.ellipse(0, -coreH * 0.45, coreR, coreR * 0.52, 0, 0, Math.PI * 2);
  ctx.fillStyle = ramp(0.5, 0.9);
  ctx.fill();
  ctx.stroke();

  // Histone subunit division lines (H2A / H2B / H3 / H4 quadrants)
  for (let a = 0; a < 4; a++) {
    const ang = rot + a * (Math.PI / 2);
    const px = Math.cos(ang) * coreR;
    const py = Math.sin(ang) * (coreR * 0.52) - coreH * 0.45;
    ctx.beginPath();
    ctx.moveTo(0, -coreH * 0.45);
    ctx.lineTo(px, py);
    ctx.strokeStyle = hexAlpha(T.cardSolid, 0.6);
    ctx.lineWidth = 1.0;
    ctx.stroke();
  }
  ctx.restore();

  // Foreground DNA superhelix wrapping (147 bp)
  drawNucleosomeDNAWrap(ctx, T, cx, cy, coreR + 7, coreH, rot, false);

  // Labeling entry & exit duplex DNA
  tag(ctx, T, '147 bp WRAP', cx, cy + r - 14, 'center');
  tag(ctx, T, 'OCTAMER CORE', cx, cy - r + 14, 'center');
}

function drawNucleosomeDNAWrap(ctx, T, cx, cy, wrapR, wrapH, rot, isBack) {
  const turns = 1.65;
  const numPts = 70;
  const points = [];

  for (let i = 0; i <= numPts; i++) {
    const t = (i / numPts) * (Math.PI * 2 * turns) - (Math.PI * turns);
    const z = Math.sin(t + rot);
    const x = cx + Math.cos(t + rot) * wrapR;
    const y = cy + (t / (Math.PI * 2 * turns)) * wrapH * 1.5;
    points.push({ x, y, z });
  }

  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    const midZ = (p1.z + p2.z) * 0.5;

    if (isBack && midZ > 0.05) continue;
    if (!isBack && midZ <= 0.05) continue;

    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.strokeStyle = ramp(lerp(0.05, 0.35, (midZ + 1) * 0.5), isBack ? 0.45 : 0.95);
    ctx.lineWidth = isBack ? 3.0 : 5.5;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Internal base pair rungs across wrapped duplex
    if (i % 3 === 0 && !isBack) {
      ctx.beginPath();
      ctx.arc(p1.x, p1.y, 1.2, 0, Math.PI * 2);
      ctx.fillStyle = T.hair;
      ctx.fill();
    }
  }
}

// ==========================================
// FIGURE 4: DNA SUPERCOILING & PLECTONEME
// ==========================================

function renderSupercoilingPlectoneme(ctx, T, cx, cy, r, time, twistRate) {
  ctx.fillStyle = hexAlpha(T.cardSolid, 0.9);
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // White's formula: Lk = Tw + Wr
  // Illustrating interwound plectonemic writhe vs circular relaxation
  const numNodes = 60;
  const plectonemeLength = r * 1.35;
  const startY = cy - plectonemeLength * 0.48;
  const endY = cy + plectonemeLength * 0.48;

  const writheSpeed = time * 0.8 * twistRate;
  const loopRadius = 18;

  // Draw circular top terminal loop
  ctx.beginPath();
  ctx.arc(cx, startY, loopRadius, Math.PI, 0, false);
  ctx.strokeStyle = ramp(0.15, 0.9);
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Interwound braid strands
  const strandAPts = [];
  const strandBPts = [];

  for (let i = 0; i <= numNodes; i++) {
    const frac = i / numNodes;
    const y = lerp(startY, endY - 14, frac);
    const taper = Math.sin(frac * Math.PI);
    const braidAmp = taper * 22;
    const phase = frac * Math.PI * 6 + writheSpeed;

    const xA = cx + Math.sin(phase) * braidAmp;
    const zA = Math.cos(phase);

    const xB = cx + Math.sin(phase + Math.PI) * braidAmp;
    const zB = Math.cos(phase + Math.PI);

    strandAPts.push({ x: xA, y, z: zA });
    strandBPts.push({ x: xB, y, z: zB });
  }

  // Draw back strand segments
  drawPlectonemeStrand(ctx, T, strandAPts, true, 0);
  drawPlectonemeStrand(ctx, T, strandBPts, true, 1);

  // Draw front strand segments
  drawPlectonemeStrand(ctx, T, strandAPts, false, 0);
  drawPlectonemeStrand(ctx, T, strandBPts, false, 1);

  // Bottom terminal loop
  ctx.beginPath();
  ctx.arc(cx, endY - 14, 8, 0, Math.PI, false);
  ctx.strokeStyle = ramp(0.2, 0.9);
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Topological equations & annotations
  tag(ctx, T, 'Lk = Tw + Wr', cx, cy - r + 16, 'center');
  tag(ctx, T, 'WRITHE (Wr < 0)', cx, cy + r - 14, 'center');
}

function drawPlectonemeStrand(ctx, T, pts, isBack, colIdx) {
  for (let i = 0; i < pts.length - 1; i++) {
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const mz = (p1.z + p2.z) * 0.5;

    if (isBack && mz > 0) continue;
    if (!isBack && mz <= 0) continue;

    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.strokeStyle = ramp(colIdx === 0 ? 0.15 : 0.75, isBack ? 0.35 : 0.95);
    ctx.lineWidth = isBack ? 2.2 : 4.0;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

// ==========================================
// FIGURE 5: BASE PAIR HYDROGEN BOND CHEMISTRY
// ==========================================

function renderBasePairChemistry(ctx, T, cx, cy, r, time) {
  ctx.fillStyle = hexAlpha(T.cardSolid, 0.9);
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Alternates smoothly between A=T (2 H-bonds) and G≡C (3 H-bonds)
  const isGCPhase = Math.floor(time * 0.25) % 2 === 1;
  const pairLabel = isGCPhase ? 'GUANINE ≡ CYTOSINE' : 'ADENINE = THYMINE';
  const numBonds = isGCPhase ? 3 : 2;

  // Purine (Left: double ring, 6-mer + 5-mer)
  const purineCX = cx - 28;
  const purineCY = cy;
  drawPurineSkeletal(ctx, T, purineCX, purineCY, 18);

  // Pyrimidine (Right: single ring, 6-mer)
  const pyrimCX = cx + 28;
  const pyrimCY = cy;
  drawPyrimidineSkeletal(ctx, T, pyrimCX, pyrimCY, 17);

  // Hydrogen bonds across center
  const bondSpacing = 11;
  const startBondY = cy - ((numBonds - 1) * bondSpacing) * 0.5;

  for (let b = 0; b < numBonds; b++) {
    const by = startBondY + b * bondSpacing;
    const x1 = purineCX + 14;
    const x2 = pyrimCX - 14;

    // Glowing dashed hydrogen bond
    ctx.beginPath();
    ctx.setLineDash([2, 3]);
    ctx.moveTo(x1, by);
    ctx.lineTo(x2, by);
    ctx.strokeStyle = ramp(0.1 + b * 0.3, 0.95);
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.setLineDash([]);

    // Electrostatic partial charge donor/acceptor dots (δ+ / δ-)
    ctx.fillStyle = ramp(0.05, 0.8);
    ctx.beginPath();
    ctx.arc(x1, by, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = ramp(0.85, 0.8);
    ctx.beginPath();
    ctx.arc(x2, by, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Skeletal bond labels
  tag(ctx, T, pairLabel, cx, cy - r + 15, 'center');
  tag(ctx, T, `${numBonds} HYDROGEN BONDS`, cx, cy + r - 13, 'center');
}

function drawPurineSkeletal(ctx, T, x, y, size) {
  // 6-membered ring fused to 5-membered ring
  ctx.strokeStyle = ramp(0.15, 0.85);
  ctx.lineWidth = 1.4;

  // 6-membered ring
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const ang = (i * Math.PI) / 3;
    const px = x + Math.cos(ang) * (size * 0.85);
    const py = y + Math.sin(ang) * (size * 0.85);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  // Fused 5-membered ring on left side
  const ang1 = (2 * Math.PI) / 3;
  const ang2 = (4 * Math.PI) / 3;
  const p1x = x + Math.cos(ang1) * (size * 0.85);
  const p1y = y + Math.sin(ang1) * (size * 0.85);
  const p2x = x + Math.cos(ang2) * (size * 0.85);
  const p2y = y + Math.sin(ang2) * (size * 0.85);
  const pApexX = x - size * 1.5;
  const pApexY = y;

  ctx.beginPath();
  ctx.moveTo(p1x, p1y);
  ctx.lineTo(pApexX, pApexY - size * 0.4);
  ctx.lineTo(pApexX, pApexY + size * 0.4);
  ctx.lineTo(p2x, p2y);
  ctx.stroke();

  // Aromatic circle inside
  ctx.beginPath();
  ctx.arc(x, y, size * 0.45, 0, Math.PI * 2);
  ctx.strokeStyle = hexAlpha(T.hair, 0.25);
  ctx.setLineDash([2, 2]);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawPyrimidineSkeletal(ctx, T, x, y, size) {
  // 6-membered ring
  ctx.strokeStyle = ramp(0.75, 0.85);
  ctx.lineWidth = 1.4;

  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const ang = (i * Math.PI) / 3;
    const px = x + Math.cos(ang) * (size * 0.85);
    const py = y + Math.sin(ang) * (size * 0.85);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  // Aromatic delocalization ring
  ctx.beginPath();
  ctx.arc(x, y, size * 0.45, 0, Math.PI * 2);
  ctx.strokeStyle = hexAlpha(T.hair, 0.25);
  ctx.setLineDash([2, 2]);
  ctx.stroke();
  ctx.setLineDash([]);
}

// ==========================================
// TEXTURE-ONLY AMBIENT FIELD
// ==========================================

function renderTextureField(ctx, T, time, twistRate, pitchNm, unzipAmount) {
  // Seamless microscopic continuum of rotating B-DNA duplexes and interference lattices
  const cols = 5;
  const colWidth = STAGE_W / cols;
  const numSteps = 70;
  const dy = STAGE_H / numSteps;

  for (let c = 0; c < cols; c++) {
    const cx = c * colWidth + colWidth * 0.5;
    const colPhase = c * 1.15;
    const pitchPx = (pitchNm / 0.34) * dy * 1.1;

    for (let i = 0; i < numSteps; i++) {
      const y = i * dy;
      const theta = (y / pitchPx) * Math.PI * 2 + time * 0.6 * twistRate + colPhase;
      const strandOffset = 2.513;

      const rX = 38;
      const x1 = cx + Math.cos(theta) * rX;
      const z1 = Math.sin(theta);
      const x2 = cx + Math.cos(theta + strandOffset) * rX;
      const z2 = Math.sin(theta + strandOffset);

      const normZ = (z1 + 1) * 0.5;

      // Draw base rung line
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      ctx.strokeStyle = ramp(lerp(0.1, 0.8, normZ), lerp(0.1, 0.45, normZ));
      ctx.lineWidth = lerp(1.0, 2.5, normZ);
      ctx.stroke();

      // Backbone nodes
      ctx.beginPath();
      ctx.arc(x1, y, lerp(1.5, 3.2, (z1 + 1) * 0.5), 0, Math.PI * 2);
      ctx.fillStyle = ramp(0.15, 0.7);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x2, y, lerp(1.5, 3.2, (z2 + 1) * 0.5), 0, Math.PI * 2);
      ctx.fillStyle = ramp(0.85, 0.7);
      ctx.fill();
    }
  }
}
