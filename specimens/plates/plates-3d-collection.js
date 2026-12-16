// plates-3d-collection.js — 9 Additional Museum-Grade Three.js WebGL2 PBR + GLSL 3D Specimens
// Spanning Fungi & Mycelium, Blooming Food & Fractals, Marine Life, Ice Crystals, Molecular Biology & Cosmos.
// Zero external APIs or CDNs — pure procedural 3D PBR geometry + live Potentialˢ Color Combinator sync!

import { THREE, wrap3DSpecimen, scaleColor, fbm3 } from '../three-stage.js';
import { clamp, lerp, createRng } from '../plate-kit.js';

// ===========================================================================
// 3D·IV — Bioluminescent Foxfire & Wood Wide Web (Mycena chlorophos + Mycorrhiza)
// ===========================================================================
export const plate3D_FoxfireWeb = wrap3DSpecimen({
  id: 'hero04',
  roman: '3D·IV',
  latin: 'Mycena chlorophos',
  common: 'Bioluminescent Foxfire & Mycelium — 3D PBR 530 nm Glowing Forest Caps',
  category: 'Mycology',
  group: 'Trees & Fungi',
  process: 'Waves & Flow',
  language: 'Three.js WebGL2 · PBR',
  equationShort: '3-Hydroxyhispidin + O₂ → Oxyluciferin + hν (530 nm)',
  defaultNight: true,
  paramLabel: '530 nm Bioluminescence',
  paramMin: 0.2,
  paramMax: 2.0,
  paramDefault: 1.25,
  description: 'Interactive 3D cluster of 9 translucent pleated bioluminescent ghost mushrooms sprouting from mossy bark above a glowing branching subterranean Wood-Wide-Web mycelium network pulsing nutrient light signals.',
  story: {
    nature: 'Around 100 mushroom species glow eerie emerald-green in dark tropical forests via a caffeic-acid luciferin pathway, attracting nocturnal beetles and gnats that carry their spores through windless rainforest air.',
    physics: 'Rendered with translucent MeshPhysicalMaterial bell caps (transmission 0.72, radial pleat displacement), internal point-light illumination, and a 3D branching Catmull-Rom mycelium network transmitting traveling light pulses.',
    design: 'Orbit beneath the translucent caps to inspect the glowing radial underside gills. Switch Potentialˢ swatches to shift the bioluminescent glow from emerald-gold to violet-magenta or pure crimson.',
  },
  assets: [
    { id: 'fig1', label: '3D Glowing Foxfire Mushroom Cluster', cx: 450, cy: 528, r: 410 },
    { id: 'fig2', label: 'Translucent Pleated Bell Cap', cx: 450, cy: 360, r: 220 },
    { id: 'fig3', label: 'Glowing Radial Gill Underside', cx: 450, cy: 480, r: 240 },
    { id: 'fig4', label: 'Branching Wood Wide Web Mycelium', cx: 450, cy: 760, r: 240 },
    { id: 'fig5', label: 'Nocturnal Spore Bokeh Cloud', cx: 450, cy: 528, r: 360 },
  ],
  sources: 'Kotlobay et al. (PNAS 2018) · Oliveira et al. (Curr. Biol. 2015) · Sheldrake (Entangled Life)',
}, (rig, seed) => {
  const rng = createRng(seed + 404);
  const { root, textures } = rig;

  // Sculpted mossy bark mound
  const barkGeo = new THREE.CylinderGeometry(1.45, 1.75, 0.52, 40, 8);
  const bp = barkGeo.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i);
    const n = fbm3(x * 2.2, y * 3.0, z * 2.2);
    bp.setXYZ(i, x + n * 0.14, y + n * 0.09, z + n * 0.14);
  }
  barkGeo.computeVertexNormals();
  const barkMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0x1f1916),
    roughness: 0.9,
    sheen: 0.5,
    bumpMap: textures.spongeBump,
    bumpScale: 0.06,
  });
  const bark = new THREE.Mesh(barkGeo, barkMat);
  bark.position.y = -0.95;
  bark.receiveShadow = true;
  root.add(bark);

  const capMat = new THREE.MeshPhysicalMaterial({
    color: scaleColor(0.85),
    emissive: scaleColor(0.85),
    emissiveIntensity: 0.9,
    roughness: 0.18,
    transmission: 0.72,
    thickness: 0.55,
    ior: 1.38,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
    side: THREE.DoubleSide,
    bumpMap: textures.striaeBump,
    bumpScale: 0.025,
  });

  const stipeMat = new THREE.MeshPhysicalMaterial({
    color: scaleColor(0.65),
    emissive: scaleColor(0.75),
    emissiveIntensity: 0.55,
    roughness: 0.28,
    transmission: 0.55,
    thickness: 0.35,
    clearcoat: 0.6,
  });

  const gillMat = new THREE.MeshPhysicalMaterial({
    color: scaleColor(0.95),
    emissive: scaleColor(0.92),
    emissiveIntensity: 1.15,
    roughness: 0.35,
    side: THREE.DoubleSide,
  });

  // Build 9 varied Mycena bell mushrooms with radially pleated caps & glowing gills
  const capSpecs = [
    { x: 0.0,  z: 0.0,  h: 1.55, r: 0.72, leanX: 0.06, leanZ: 0.04 },
    { x: -0.68, z: 0.36, h: 1.18, r: 0.52, leanX: -0.22, leanZ: 0.12 },
    { x: 0.64, z: 0.28, h: 1.24, r: 0.56, leanX: 0.24, leanZ: 0.08 },
    { x: -0.45, z: -0.58, h: 1.05, r: 0.44, leanX: -0.18, leanZ: -0.22 },
    { x: 0.48, z: -0.52, h: 0.96, r: 0.42, leanX: 0.20, leanZ: -0.18 },
    { x: -0.96, z: -0.12, h: 0.76, r: 0.34, leanX: -0.35, leanZ: -0.05 },
    { x: 0.92, z: -0.18, h: 0.82, r: 0.36, leanX: 0.32, leanZ: -0.08 },
    { x: 0.14, z: 0.78, h: 0.68, r: 0.30, leanX: 0.05, leanZ: 0.32 },
    { x: -0.18, z: 0.65, h: 0.54, r: 0.24, leanX: -0.12, leanZ: 0.28 },
  ];

  const mushrooms = [];
  for (let mIdx = 0; mIdx < capSpecs.length; mIdx++) {
    const sp = capSpecs[mIdx];
    const grp = new THREE.Group();
    grp.position.set(sp.x, -0.78, sp.z);

    // Graceful curved translucent stipe
    const stipeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(sp.leanX * 0.45, sp.h * 0.52, sp.leanZ * 0.45),
      new THREE.Vector3(sp.leanX, sp.h, sp.leanZ),
    ]);
    const stipe = new THREE.Mesh(new THREE.TubeGeometry(stipeCurve, 16, sp.r * 0.085, 10, false), stipeMat);
    grp.add(stipe);

    // Pleated parabolic translucent bell cap!
    const capProfile = [];
    for (let k = 0; k <= 12; k++) {
      const f = k / 12;
      const rr = Math.pow(f, 0.82) * sp.r;
      const yy = Math.cos(f * Math.PI * 0.52) * sp.r * 0.62 - sp.r * 0.14;
      capProfile.push(new THREE.Vector2(rr, yy));
    }
    const cGeo = new THREE.LatheGeometry(capProfile, 44);
    const cp = cGeo.attributes.position;
    for (let i = 0; i < cp.count; i++) {
      const x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i);
      const rad = Math.hypot(x, z);
      const ang = Math.atan2(z, x);
      const pleat = Math.sin(ang * 22) * 0.022 * (rad / Math.max(0.05, sp.r));
      cp.setY(i, y + pleat);
    }
    cGeo.computeVertexNormals();
    const capHead = new THREE.Group();
    capHead.position.set(sp.leanX, sp.h, sp.leanZ);
    capHead.rotation.set(sp.leanZ * 0.45, rng() * Math.PI, -sp.leanX * 0.45);
    const capMesh = new THREE.Mesh(cGeo, capMat);
    capMesh.castShadow = true;
    capHead.add(capMesh);

    // Delicate glowing radial gill fins underneath!
    const nGills = 22;
    const gillGeo = new THREE.PlaneGeometry(sp.r * 0.88, sp.r * 0.24);
    const gillInst = new THREE.InstancedMesh(gillGeo, gillMat, nGills);
    const dummy = new THREE.Object3D();
    for (let g = 0; g < nGills; g++) {
      const ga = (g / nGills) * Math.PI * 2;
      dummy.position.set(Math.cos(ga) * sp.r * 0.46, 0.04, Math.sin(ga) * sp.r * 0.46);
      dummy.rotation.set(0, -ga, 0);
      dummy.updateMatrix();
      gillInst.setMatrixAt(g, dummy.matrix);
    }
    capHead.add(gillInst);
    grp.add(capHead);
    root.add(grp);
    mushrooms.push({ grp, capHead, phase: mIdx * 0.8 });
  }

  // Luminous subterranean branching 3D Wood Wide Web mycelium threads + pulsing signal nodes!
  const mycMat = new THREE.MeshPhysicalMaterial({
    color: scaleColor(0.55),
    emissive: scaleColor(0.65),
    emissiveIntensity: 0.95,
    roughness: 0.3,
  });
  const pulseOrbs = [];
  const orbGeo = new THREE.SphereGeometry(0.045, 10, 10);
  const orbMat = new THREE.MeshBasicMaterial({ color: scaleColor(0.96) });
  for (let i = 0; i < 24; i++) {
    const a0 = (i / 24) * Math.PI * 2 + rng() * 0.25;
    const pts = [];
    for (let s = 0; s <= 6; s++) {
      const f = s / 6;
      const r = lerp(0.18, 2.15, f);
      const a = a0 + Math.sin(f * 3.8 + i) * 0.42;
      pts.push(new THREE.Vector3(Math.cos(a) * r, -1.16 - f * 0.55 + Math.sin(f * 5 + i) * 0.12, Math.sin(a) * r));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    root.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, lerp(0.026, 0.009, rng()), 6, false), mycMat));
    if (i % 2 === 0) {
      const orb = new THREE.Mesh(orbGeo, orbMat);
      root.add(orb);
      pulseOrbs.push({ orb, curve, phase: rng() });
    }
  }

  const bioLight = new THREE.PointLight(0x45e0b0, 3.2, 8.0, 1.5);
  bioLight.position.set(0, 0.45, 0);
  root.add(bioLight);

  const bokeh = rig.makeBokehField(200, 3.2, 0.13);
  root.add(bokeh);

  return {
    defaultOrbit: (time) => ({ theta: 0.4 + time * 0.22, phi: 1.18 + Math.sin(time * 0.3) * 0.12, radius: 5.2, targetY: -0.1 }),
    update(time, param, params, T) {
      const glow = clamp(params.glow ?? param ?? 1.25, 0.2, 2.0);
      const pulseHz = clamp(params.pulse ?? 0.9, 0.2, 2.2);
      const wave = clamp(params.mycelium ?? 1.0, 0.2, 1.8);

      const breathe = 0.78 + 0.26 * Math.sin(time * 1.4 * pulseHz);
      scaleColor(0.85, capMat.color);
      scaleColor(0.88, capMat.emissive);
      capMat.emissiveIntensity = (T.night ? 1.05 : 0.42) * glow * breathe;
      scaleColor(0.68, stipeMat.color);
      scaleColor(0.75, stipeMat.emissive);
      stipeMat.emissiveIntensity = (T.night ? 0.65 : 0.24) * glow;
      scaleColor(0.96, gillMat.color);
      scaleColor(0.95, gillMat.emissive);
      gillMat.emissiveIntensity = (T.night ? 1.35 : 0.48) * glow * breathe;
      scaleColor(0.55, mycMat.color);
      scaleColor(0.68, mycMat.emissive);
      mycMat.emissiveIntensity = (T.night ? 1.1 : 0.35) * wave;
      scaleColor(0.96, orbMat.color);
      scaleColor(0.85, bioLight.color);
      bioLight.intensity = (T.night ? 3.5 : 1.2) * glow * breathe;

      for (const m of mushrooms) {
        m.capHead.rotation.z += Math.sin(time * 0.9 + m.phase) * 0.0008;
      }
      for (const po of pulseOrbs) {
        const u = (time * 0.32 * pulseHz + po.phase) % 1;
        po.curve.getPointAt(u, po.orb.position);
      }
      rig.animateBokeh(bokeh, time, pulseHz);
    },
  };
});

// ===========================================================================
// 3D·V — Veiled Lady Fungus (Phallus indusiatus) — 3D Unfurling Voronoi Lace Skirt
// ===========================================================================
export const plate3D_VeiledLady = wrap3DSpecimen({
  id: 'hero05',
  roman: '3D·V',
  latin: 'Phallus indusiatus',
  common: 'Veiled Lady Fungus — 3D PBR Unfurling Voronoi Lace Skirt',
  category: 'Mycology',
  group: 'Trees & Fungi',
  process: 'Blooming & Unfurling',
  language: 'Three.js WebGL2 · PBR',
  equationShort: 'Hydraulic Turgor Expansion · Conical Voronoi Lace Mesh',
  defaultNight: true,
  paramLabel: 'Veil Unfurling',
  paramMin: 0.12,
  paramMax: 1.0,
  paramDefault: 0.88,
  description: 'Interactive 3D sculpture of Phallus indusiatus: porous ivory stalk rising from a translucent basal egg cup beneath a pitted olive-dark cap, deploying a full-length 3D flaring Voronoi polygonal lace skirt.',
  story: {
    nature: 'Erupting at rainforest dawn from a gelatinous egg, the Veiled Lady unrolls a dramatic lace skirt (indusium) in under two hours—using pure hydraulic water pressure to unfold pre-compressed cellular walls.',
    physics: 'Constructed in 3D from a flaring conical dual-lattice of interlocking organic lace struts (TubeGeometry), paired with a honeycombed gleba cap and a wet transmissive volva cup.',
    design: 'Drag the Veil Unfurling slider to watch the entire 3D lacy skirt deploy smoothly like time-lapse cinema, or switch Potentialˢ swatches for glowing architectural lace studies.',
  },
  assets: [
    { id: 'fig1', label: '3D Veiled Lady & Lace Indusium', cx: 450, cy: 528, r: 410 },
    { id: 'fig2', label: 'Honeycombed Conical Gleba Cap', cx: 450, cy: 270, r: 190 },
    { id: 'fig3', label: 'Flaring Voronoi Lace Mesh', cx: 450, cy: 560, r: 280 },
    { id: 'fig4', label: 'Gelatinous Basal Volva Cup', cx: 450, cy: 810, r: 210 },
    { id: 'fig5', label: 'Spore Dispersion Halo', cx: 450, cy: 528, r: 360 },
  ],
  sources: 'The Book of Fungi (Roberts & Evans, mineru-1856.jpg) · Phallales Morphology',
}, (rig, seed) => {
  const rng = createRng(seed + 505);
  const { root, textures } = rig;

  // 1. Porous cylindrical hollow stalk
  const stalkMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xf6f1e6),
    roughness: 0.52,
    sheen: 0.7,
    bumpMap: textures.spongeBump,
    bumpScale: 0.055,
  });
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 2.55, 24, 12), stalkMat);
  stalk.position.y = -0.05;
  stalk.castShadow = true;
  root.add(stalk);

  // 2. Pitted conical olive-dark gleba cap with apical white ring pore
  const capGeo = new THREE.ConeGeometry(0.46, 0.82, 32, 12, true);
  const cp = capGeo.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i);
    const n = fbm3(x * 7.5, y * 7.5, z * 7.5);
    cp.setXYZ(i, x * (1 + n * 0.14), y, z * (1 + n * 0.14));
  }
  capGeo.computeVertexNormals();
  const capMat = new THREE.MeshPhysicalMaterial({
    color: scaleColor(0.12),
    roughness: 0.22,
    clearcoat: 0.95,
    clearcoatRoughness: 0.12,
    bumpMap: textures.spongeBump,
    bumpScale: 0.07,
    side: THREE.DoubleSide,
  });
  const capMesh = new THREE.Mesh(capGeo, capMat);
  capMesh.position.y = 1.24;
  capMesh.castShadow = true;
  root.add(capMesh);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.038, 12, 24), stalkMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.63;
  root.add(collar);

  // 3. Flaring 3D Conical Voronoi/Hexagonal Lace Indusium Skirt!
  const skirtGroup = new THREE.Group();
  skirtGroup.position.y = 0.92;
  root.add(skirtGroup);

  const laceMat = new THREE.MeshPhysicalMaterial({
    color: scaleColor(0.92),
    emissive: scaleColor(0.82),
    emissiveIntensity: 0.18,
    roughness: 0.36,
    sheen: 0.85,
    clearcoat: 0.35,
    bumpMap: textures.organicBump,
    bumpScale: 0.02,
  });

  const rings = 9;
  const cols = 16;
  const ringNodes = [];
  for (let r = 0; r <= rings; r++) {
    const f = r / rings;
    const rad = lerp(0.32, 1.38, Math.pow(f, 0.92));
    const yy = -f * 2.15;
    const row = [];
    for (let c = 0; c < cols; c++) {
      const a = ((c + (r % 2) * 0.5) / cols) * Math.PI * 2 + (rng() - 0.5) * 0.09;
      const rr = rad * (1 + (rng() - 0.5) * 0.07);
      row.push(new THREE.Vector3(Math.cos(a) * rr, yy + (rng() - 0.5) * 0.06, Math.sin(a) * rr));
    }
    ringNodes.push(row);
  }

  // Build lacy diagonal & horizontal polygonal Voronoi cells via InstancedMesh cylinders!
  const struts = [];
  for (let r = 0; r < rings; r++) {
    for (let c = 0; c < cols; c++) {
      const p0 = ringNodes[r][c];
      const pRight = ringNodes[r][(c + 1) % cols];
      const pDownA = ringNodes[r + 1][c];
      const pDownB = ringNodes[r + 1][(c + (r % 2 ? 1 : cols - 1)) % cols];
      if ((r + c) % 2 === 0) struts.push([p0, pRight]);
      struts.push([p0, pDownA]);
      struts.push([p0, pDownB]);
    }
  }
  const strutGeo = new THREE.CylinderGeometry(0.022, 0.022, 1, 6);
  const laceInst = new THREE.InstancedMesh(strutGeo, laceMat, struts.length);
  const dummy = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0);
  const dir = new THREE.Vector3();
  for (let i = 0; i < struts.length; i++) {
    const [a, b] = struts[i];
    const len = a.distanceTo(b);
    dir.subVectors(b, a).normalize();
    dummy.position.addVectors(a, b).multiplyScalar(0.5);
    dummy.quaternion.setFromUnitVectors(up, dir);
    dummy.scale.set(1, len * 1.04, 1);
    dummy.updateMatrix();
    laceInst.setMatrixAt(i, dummy.matrix);
  }
  laceInst.castShadow = true;
  skirtGroup.add(laceInst);

  // 4. Translucent wet basal egg volva
  const volvaPts = [
    new THREE.Vector2(0.0, -1.55),
    new THREE.Vector2(0.45, -1.48),
    new THREE.Vector2(0.58, -1.12),
    new THREE.Vector2(0.44, -0.78),
  ];
  const volvaMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xeae4da),
    roughness: 0.16,
    transmission: 0.68,
    thickness: 0.65,
    ior: 1.40,
    clearcoat: 0.92,
    side: THREE.DoubleSide,
  });
  root.add(new THREE.Mesh(new THREE.LatheGeometry(volvaPts, 36), volvaMat));

  const bokeh = rig.makeBokehField(150, 3.0, 0.11);
  root.add(bokeh);

  return {
    defaultOrbit: (time) => ({ theta: 0.35 + time * 0.22, phi: 1.24 + Math.sin(time * 0.3) * 0.1, radius: 5.2, targetY: 0.05 }),
    update(time, param, params, T) {
      const unfurl = clamp(params.unfurl ?? param ?? 0.88, 0.12, 1.0);
      const swayAmp = clamp(params.sway ?? 0.7, 0.0, 1.5);
      const glow = clamp(params.glow ?? 0.9, 0.1, 1.8);

      scaleColor(0.90, laceMat.color);
      scaleColor(0.78, laceMat.emissive);
      laceMat.emissiveIntensity = (T.night ? 0.32 : 0.08) * glow;
      scaleColor(0.14, capMat.color);

      const u = clamp(unfurl + Math.sin(time * 0.6) * 0.05, 0.1, 1.0);
      skirtGroup.scale.set(lerp(0.35, 1.0, u), lerp(0.12, 1.0, u), lerp(0.35, 1.0, u));
      skirtGroup.rotation.z = Math.sin(time * 1.1) * 0.045 * swayAmp;
      skirtGroup.rotation.x = Math.cos(time * 0.9) * 0.035 * swayAmp;
      rig.animateBokeh(bokeh, time, 0.9);
    },
  };
});

// ===========================================================================
// 3D·VI — Pomegranate Ruby Glass Arils (Punica granatum)
// ===========================================================================
export const plate3D_Pomegranate = wrap3DSpecimen({
  id: 'hero06',
  roman: '3D·VI',
  latin: 'Punica granatum',
  common: 'Pomegranate — 3D PBR Refractive Ruby Glass Arils & Pericarp',
  category: 'Botanical',
  group: 'Plants & Food',
  process: 'Packing & Cells',
  language: 'Three.js WebGL2 · PBR',
  equationShort: '3D Confined Turgor Packing → Polyhedral Voronoi Arils',
  defaultNight: true,
  paramLabel: 'Aril Turgor Swell',
  paramMin: 0.4,
  paramMax: 1.25,
  paramDefault: 1.0,
  description: 'Interactive 3D halved pomegranate showcasing 180+ physical glass-ruby refractive arils (transmission 0.90, IOR 1.44, wet clearcoat) packed inside pale spongy carpellary pith walls and a sculpted calyx crown.',
  story: {
    nature: 'Each pomegranate aril begins as a spherical ovule; growing tightly inside the tough leathery rind presses neighboring juicy arils into glittering faceted crystal-like polyhedra.',
    physics: 'Every aril uses real refractive MeshPhysicalMaterial transmission with internal pale woody seed kernels, catching studio rim highlights like cut rubies.',
    design: 'Try the Ruby, Blossom & Pith palette or Potentialˢ Crimson + Gold, then spin in 3D to see light refract through the translucent aril clusters.',
  },
  assets: [
    { id: 'fig1', label: '3D Halved Pomegranate & Ruby Arils', cx: 450, cy: 528, r: 410 },
    { id: 'fig2', label: 'Refractive Faceted Aril Cluster', cx: 450, cy: 528, r: 240 },
    { id: 'fig3', label: 'Sculpted Persistent Calyx Crown', cx: 450, cy: 250, r: 190 },
    { id: 'fig4', label: 'Carpellary Septa Chambers', cx: 450, cy: 528, r: 280 },
    { id: 'fig5', label: 'Juice Mist Bokeh', cx: 450, cy: 528, r: 340 },
  ],
  sources: 'food-atlas/punica-granatum.png · Holland et al. (2009) · Three.js WebGL2 PBR',
}, (rig, seed) => {
  const rng = createRng(seed + 606);
  const { root, textures } = rig;

  // Sculpted open hemispherical pericarp bowl facing +Z so orbit reveals both rind & ruby jewel interior!
  const rindGeo = new THREE.SphereGeometry(1.48, 48, 36, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58);
  rindGeo.rotateX(-Math.PI / 2);
  const rp = rindGeo.attributes.position;
  for (let i = 0; i < rp.count; i++) {
    const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i);
    const ang = Math.atan2(y, x);
    const lob = 1.0 + 0.045 * Math.cos(ang * 5);
    rp.setXYZ(i, x * lob, y * lob, z);
  }
  rindGeo.computeVertexNormals();
  const rindMat = new THREE.MeshPhysicalMaterial({
    color: scaleColor(0.35),
    roughness: 0.48,
    clearcoat: 0.35,
    bumpMap: textures.organicBump,
    bumpScale: 0.04,
    side: THREE.DoubleSide,
  });
  const rind = new THREE.Mesh(rindGeo, rindMat);
  rind.castShadow = true;
  rind.receiveShadow = true;
  root.add(rind);

  // Creamy spongy mesocarp pith inner bowl + 5 radial septa walls
  const pithMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xf4ead6),
    roughness: 0.82,
    sheen: 0.55,
    bumpMap: textures.spongeBump,
    bumpScale: 0.04,
    side: THREE.DoubleSide,
  });
  const pithRim = new THREE.Mesh(new THREE.TorusGeometry(1.40, 0.11, 14, 48), pithMat);
  pithRim.position.z = 0.30;
  root.add(pithRim);

  // Organic thin curved carpellary septa dividing the 5 aril chambers cleanly inside the pericarp
  const sepShape = new THREE.Shape();
  sepShape.moveTo(0.06, -0.30);
  sepShape.quadraticCurveTo(0.70, -0.34, 1.24, -0.02);
  sepShape.quadraticCurveTo(1.26, 0.24, 1.18, 0.28);
  sepShape.quadraticCurveTo(0.60, 0.20, 0.06, 0.24);
  sepShape.closePath();
  const sepGeo = new THREE.ExtrudeGeometry(sepShape, { depth: 0.026, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 });
  sepGeo.translate(0, 0, -0.013);
  sepGeo.rotateX(Math.PI / 2);
  for (let s = 0; s < 5; s++) {
    const a = (s / 5) * Math.PI * 2;
    const septum = new THREE.Mesh(sepGeo, pithMat);
    septum.rotation.z = a;
    root.add(septum);
  }

  // Persistent 6-lobed calyx crown atop the fruit (+Y)
  for (let c = 0; c < 6; c++) {
    const a = (c / 6) * Math.PI * 2;
    const lobe = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 6), rindMat);
    lobe.position.set(Math.cos(a) * 0.22, 1.54, Math.sin(a) * 0.22 - 0.15);
    lobe.rotation.set(Math.sin(a) * 0.38, 0, -Math.cos(a) * 0.38);
    root.add(lobe);
  }

  // 180 Faceted Jewel-Like Refractive Ruby Glass Arils + Inner Seeds!
  const arilGeo = new THREE.DodecahedronGeometry(0.135, 1);
  const arilMat = new THREE.MeshPhysicalMaterial({
    color: scaleColor(0.55),
    roughness: 0.04,
    metalness: 0.0,
    transmission: 0.88,
    ior: 1.44,
    thickness: 0.95,
    attenuationColor: scaleColor(0.45),
    attenuationDistance: 0.45,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    emissive: scaleColor(0.45),
    emissiveIntensity: 0.12,
  });

  const seedGeo = new THREE.SphereGeometry(0.048, 8, 8);
  const seedMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(0xf6e6c4), roughness: 0.65 });

  const arilData = [];
  for (let ch = 0; ch < 5; ch++) {
    const a0 = (ch / 5) * Math.PI * 2 + 0.12;
    const a1 = ((ch + 1) / 5) * Math.PI * 2 - 0.12;
    for (let k = 0; k < 36; k++) {
      const rf = Math.sqrt((k + 0.4) / 36);
      const rad = lerp(0.16, 1.24, rf);
      const ang = lerp(a0, a1, rng());
      const zz = lerp(0.32, 0.08, rf * rf) + (rng() - 0.5) * 0.26;
      arilData.push({
        pos: new THREE.Vector3(Math.cos(ang) * rad, Math.sin(ang) * rad, zz),
        rot: new THREE.Euler(rng() * 6, rng() * 6, rng() * 6),
        scale: lerp(0.82, 1.24, rng()),
        phase: rng() * Math.PI * 2,
      });
    }
  }

  const arilInst = new THREE.InstancedMesh(arilGeo, arilMat, arilData.length);
  const seedInst = new THREE.InstancedMesh(seedGeo, seedMat, arilData.length);
  arilInst.castShadow = true;
  root.add(arilInst);
  root.add(seedInst);

  const dummy = new THREE.Object3D();
  const bokeh = rig.makeBokehField(120, 3.0, 0.10);
  root.add(bokeh);

  return {
    defaultOrbit: (time) => ({ theta: Math.sin(time * 0.38) * 0.72, phi: 1.42 + Math.cos(time * 0.3) * 0.14, radius: 4.8, targetY: 0.05 }),
    update(time, param, params, T) {
      const turgor = clamp(params.turgor ?? param ?? 1.0, 0.4, 1.25);
      const pulse = clamp(params.pulse ?? 0.8, 0.0, 1.6);
      const glow = clamp(params.glow ?? 1.0, 0.2, 2.0);

      scaleColor(0.35, rindMat.color);
      scaleColor(0.55, arilMat.color);
      scaleColor(0.45, arilMat.attenuationColor);
      scaleColor(0.45, arilMat.emissive);
      arilMat.emissiveIntensity = (T.night ? 0.24 : 0.08) * glow;

      for (let i = 0; i < arilData.length; i++) {
        const a = arilData[i];
        const s = a.scale * turgor * (0.94 + 0.07 * Math.sin(time * 1.4 * pulse + a.phase));
        dummy.position.copy(a.pos);
        dummy.rotation.copy(a.rot);
        dummy.scale.set(s * 1.05, s * 0.92, s * 1.15);
        dummy.updateMatrix();
        arilInst.setMatrixAt(i, dummy.matrix);

        dummy.scale.set(s, s * 1.25, s);
        dummy.updateMatrix();
        seedInst.setMatrixAt(i, dummy.matrix);
      }
      arilInst.instanceMatrix.needsUpdate = true;
      seedInst.instanceMatrix.needsUpdate = true;
      rig.animateBokeh(bokeh, time, 0.8);
    },
  };
});

// ===========================================================================
// 3D·VII — Passionflower 72-Filament Corona (Passiflora edulis)
// ===========================================================================
export const plate3D_Passionflower = wrap3DSpecimen({
  id: 'hero07',
  roman: '3D·VII',
  latin: 'Passiflora edulis',
  common: 'Passionflower — 3D PBR 72-Filament Corona & Perversion Tendril',
  category: 'Botanical',
  group: 'Plants & Food',
  process: 'Blooming & Unfurling',
  language: 'Three.js WebGL2 · PBR',
  equationShort: '72 Radial Corona Filaments + Chirality-Reversing Tendril',
  defaultNight: true,
  paramLabel: 'Corona Anthesis',
  paramMin: 0.15,
  paramMax: 1.0,
  paramDefault: 0.88,
  description: 'Interactive 3D Passiflora edulis flower with 10 curving translucent satin petals, 72 gently undulating 3D radial corona filaments, elevated 5-anther & 3-stigma reproductive column, and a chirality-reversing vine tendril.',
  story: {
    nature: 'One of botany’s most theatrical architectures: Passiflora displays concentric rings of wavy violet-and-white filaments above 10 bright tepals and a central tower of 5 hanging pollen anthers and 3 dark stigmas.',
    physics: 'The vine’s climbing tendril cannot twist its fixed ends—so it solves topological conservation by forming a left-handed helix joined to a right-handed helix across a central perversion kink (Goriely & Tabor, PRL 1998).',
    design: 'Orbit around the elevated stamen column and sweep the Corona Anthesis slider to animate full 3D blooming on any Potentialˢ color combination.',
  },
  assets: [
    { id: 'fig1', label: '3D Passionflower Corona Bloom', cx: 450, cy: 528, r: 410 },
    { id: 'fig2', label: '72 Undulating Corona Filaments', cx: 450, cy: 528, r: 280 },
    { id: 'fig3', label: 'Central 5-Anther & 3-Stigma Tower', cx: 450, cy: 460, r: 190 },
    { id: 'fig4', label: 'Chirality-Reversing Perversion Tendril', cx: 450, cy: 760, r: 210 },
    { id: 'fig5', label: 'Pollen Bokeh Atmosphere', cx: 450, cy: 528, r: 350 },
  ],
  sources: 'food-atlas/passiflora-edulis.png · Goriely & Tabor (PRL 80, 1998)',
}, (rig, seed) => {
  const { root, textures } = rig;
  const flower = new THREE.Group();
  flower.rotation.x = 0.55;
  root.add(flower);

  const petalMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xf8f5ee),
    roughness: 0.34,
    sheen: 0.85,
    sheenColor: scaleColor(0.85),
    transmission: 0.35,
    thickness: 0.35,
    clearcoat: 0.25,
    side: THREE.DoubleSide,
    bumpMap: textures.striaeBump,
    bumpScale: 0.015,
  });

  const filMat = new THREE.MeshPhysicalMaterial({
    color: scaleColor(0.22),
    emissive: scaleColor(0.18),
    emissiveIntensity: 0.22,
    roughness: 0.26,
    clearcoat: 0.72,
    iridescence: 0.5,
  });

  const goldMat = new THREE.MeshPhysicalMaterial({
    color: scaleColor(0.92),
    roughness: 0.38,
    metalness: 0.15,
    clearcoat: 0.5,
  });

  // 10 curving sculpted petals & sepals
  const pShape = new THREE.Shape();
  pShape.moveTo(0, 0);
  pShape.bezierCurveTo(-0.32, 0.45, -0.34, 1.35, 0, 1.72);
  pShape.bezierCurveTo(0.34, 1.35, 0.32, 0.45, 0, 0);
  const pGeo = new THREE.ShapeGeometry(pShape, 18);
  const pp = pGeo.attributes.position;
  for (let i = 0; i < pp.count; i++) {
    const x = pp.getX(i), y = pp.getY(i);
    pp.setZ(i, -0.18 * Math.pow(y / 1.72, 2) + 0.08 * Math.cos((x / 0.34) * Math.PI * 0.5));
  }
  pGeo.computeVertexNormals();
  pGeo.rotateX(-Math.PI / 2);

  const petals = [];
  for (let i = 0; i < 10; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.y = (i / 10) * Math.PI * 2;
    const pm = new THREE.Mesh(pGeo, petalMat);
    pm.position.y = (i % 2) * 0.06;
    pm.castShadow = true;
    pivot.add(pm);
    flower.add(pivot);
    petals.push({ pivot, pm, odd: i % 2 });
  }

  // 72 wavy 3D spline corona filaments radiating outward!
  const filaments = [];
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const pts = [];
    for (let s = 0; s <= 6; s++) {
      const f = s / 6;
      const r = lerp(0.28, 1.36, f);
      const y = 0.16 + Math.sin(f * Math.PI * 2.5) * 0.08;
      const lateral = Math.sin(f * Math.PI * 3.0 + i) * 0.05;
      pts.push(new THREE.Vector3(Math.cos(a) * r - Math.sin(a) * lateral, y, Math.sin(a) * r + Math.cos(a) * lateral));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const fm = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.017, 5, false), filMat);
    flower.add(fm);
    filaments.push({ fm, a, phase: i * 0.26 });
  }

  // Central elevated androgynophore tower (ovary + 5 anthers + 3 clubbed stigmas!)
  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.72, 16), goldMat);
  column.position.y = 0.36;
  flower.add(column);

  const ovary = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 20), goldMat);
  ovary.scale.set(1, 1.18, 1);
  ovary.position.y = 0.68;
  flower.add(ovary);

  for (let aIdx = 0; aIdx < 5; aIdx++) {
    const a = (aIdx / 5) * Math.PI * 2;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.56, 8), goldMat);
    arm.position.set(Math.cos(a) * 0.28, 0.58, Math.sin(a) * 0.28);
    arm.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2);
    flower.add(arm);

    const anther = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.12), goldMat);
    anther.position.set(Math.cos(a) * 0.52, 0.54, Math.sin(a) * 0.52);
    anther.rotation.y = -a;
    flower.add(anther);
  }

  for (let sIdx = 0; sIdx < 3; sIdx++) {
    const a = (sIdx / 3) * Math.PI * 2 + 0.5;
    const style = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, 0.52, 8), filMat);
    style.position.set(Math.cos(a) * 0.22, 0.96, Math.sin(a) * 0.22);
    style.rotation.set(Math.sin(a) * 0.75, 0, -Math.cos(a) * 0.75);
    flower.add(style);

    const stigma = new THREE.Mesh(new THREE.SphereGeometry(0.10, 14, 14), filMat);
    stigma.scale.set(1.2, 0.72, 1.2);
    stigma.position.set(Math.cos(a) * 0.40, 1.16, Math.sin(a) * 0.40);
    flower.add(stigma);
  }

  // Chirality-reversing Goriely–Tabor perversion vine tendril curving beneath flower!
  const tPts = [];
  for (let k = 0; k <= 64; k++) {
    const f = k / 64;
    const sgn = f < 0.5 ? 1 : -1;
    const u = Math.abs(f - 0.5) * 2;
    const ang = sgn * u * Math.PI * 7.5;
    const rr = 0.16 * Math.sin(Math.PI * Math.min(1, u * 1.2));
    tPts.push(new THREE.Vector3(-1.35 + f * 2.7, -0.95 - Math.sin(f * Math.PI) * 0.22 + Math.cos(ang) * rr, -0.45 + Math.sin(ang) * rr));
  }
  const tendril = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tPts), 72, 0.022, 6, false), goldMat);
  root.add(tendril);

  const bokeh = rig.makeBokehField(130, 3.2, 0.11);
  root.add(bokeh);

  return {
    defaultOrbit: (time) => ({ theta: 0.4 + time * 0.24, phi: 0.85 + Math.sin(time * 0.35) * 0.15, radius: 5.0, targetY: 0.1 }),
    update(time, param, params, T) {
      const bloom = clamp(params.bloom ?? param ?? 0.88, 0.15, 1.0);
      const ripple = clamp(params.ripple ?? 0.9, 0.0, 1.8);
      const glow = clamp(params.glow ?? 1.0, 0.2, 1.8);

      scaleColor(0.20, filMat.color);
      scaleColor(0.32, filMat.emissive);
      filMat.emissiveIntensity = (T.night ? 0.35 : 0.10) * glow;
      scaleColor(0.88, goldMat.color);
      scaleColor(0.85, petalMat.sheenColor);

      const b = clamp(bloom + Math.sin(time * 0.7) * 0.06, 0.12, 1.0);
      for (const p of petals) {
        p.pm.rotation.x = lerp(1.15, p.odd ? -0.14 : -0.02, b);
      }
      for (const f of filaments) {
        f.fm.scale.setScalar(lerp(0.42, 1.0, b));
        f.fm.position.y = Math.sin(time * 2.2 * ripple + f.phase) * 0.035 * ripple;
      }
      rig.animateBokeh(bokeh, time, 0.9);
    },
  };
});

// ===========================================================================
// 3D·VIII — Romanesco Conical Fractal (Brassica oleracea)
// ===========================================================================
export const plate3D_Romanesco = wrap3DSpecimen({
  id: 'hero08',
  roman: '3D·VIII',
  latin: 'Brassica oleracea (Romanesco)',
  common: 'Romanesco Broccoli — 3D PBR Recursive Golden-Angle Fractal',
  category: 'Botanical',
  group: 'Plants & Food',
  process: 'Growth & Branching',
  language: 'Three.js WebGL2 · PBR',
  equationShort: 'θₙ = n · 137.508° · 2-Level Self-Similar Conical Spirals',
  defaultNight: false,
  paramLabel: 'Spiral Cohesion',
  paramMin: 0.5,
  paramMax: 1.4,
  paramDefault: 1.0,
  description: 'Interactive 3D two-level recursive Romanesco fractal sculpted from 640+ golden-angle (137.508°) logarithmic spiral conical turrets shaded with velvety organic PBR sheen.',
  story: {
    nature: 'Romanesco grows buds that attempt to become flowers, abort, and instead sprout stems making more miniature buds—trapping the plant in a breathtaking self-similar 3D Fibonacci fractal (Azpeitia et al., Science 2021).',
    physics: 'Built in real-time 3D from nested golden-angle parastichy cones: 38 primary logarithmic spiral turrets each crowned with 16 nested miniature spiral conelets.',
    design: 'Spin directly over the apex to watch the 8, 13, and 21 Fibonacci spirals lock into view—looks extraordinary under Potentialˢ Violet → Gold or Botanical Chlorophyll.',
  },
  assets: [
    { id: 'fig1', label: '3D Romanesco Fractal Dome', cx: 450, cy: 528, r: 410 },
    { id: 'fig2', label: 'Apical 8×13×21 Spiral Vortex', cx: 450, cy: 420, r: 230 },
    { id: 'fig3', label: 'Nested Sub-Turret Fractal Detail', cx: 450, cy: 540, r: 210 },
    { id: 'fig4', label: 'Basal Spiral Silhouette', cx: 450, cy: 650, r: 260 },
    { id: 'fig5', label: 'Meristem Spore Mist', cx: 450, cy: 528, r: 350 },
  ],
  sources: 'Azpeitia et al. (Science 373, 2021) · Vogel (1979) · Three.js WebGL2 PBR',
}, (rig, seed) => {
  const { root, textures } = rig;
  const PHI_RAD = 137.507764 * Math.PI / 180;

  const coneGeo = new THREE.ConeGeometry(0.18, 0.44, 14);
  coneGeo.translate(0, 0.22, 0);
  const mat = new THREE.MeshPhysicalMaterial({
    color: scaleColor(0.75),
    roughness: 0.52,
    sheen: 0.85,
    sheenColor: scaleColor(0.95),
    clearcoat: 0.22,
    bumpMap: textures.organicBump,
    bumpScale: 0.03,
  });

  // Precompute 2-level nested Fibonacci fractal turrets (40 primary × 16 mini-turrets = 680 cones!)
  const instances = [];
  const nPrimary = 40;
  for (let i = 0; i < nPrimary; i++) {
    const f = (i + 0.5) / nPrimary;
    const ang = i * PHI_RAD;
    const r = Math.pow(f, 0.65) * 1.48;
    const y = (1.0 - Math.pow(f, 0.72)) * 1.55 - 0.65;
    const pScale = lerp(0.55, 1.45, Math.pow(f, 0.55));
    const tilt = lerp(0.08, 1.18, Math.pow(f, 0.68));
    const pPos = new THREE.Vector3(Math.cos(ang) * r, y, Math.sin(ang) * r);
    const upDir = new THREE.Vector3(Math.cos(ang) * Math.sin(tilt), Math.cos(tilt), Math.sin(ang) * Math.sin(tilt)).normalize();
    instances.push({ pos: pPos, dir: upDir, sc: pScale, level: 0, tCol: f, phase: i * 0.2 });

    // Build basis around upDir for 16 recursive mini-turrets spiralling up each primary turret!
    const tmp = Math.abs(upDir.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const bx = new THREE.Vector3().crossVectors(upDir, tmp).normalize();
    const bz = new THREE.Vector3().crossVectors(upDir, bx).normalize();
    const nSub = 16;
    for (let j = 0; j < nSub; j++) {
      const sf = (j + 0.5) / nSub;
      const sa = j * PHI_RAD;
      const sr = Math.pow(sf, 0.75) * 0.16 * pScale;
      const sy = (1.0 - sf) * 0.36 * pScale;
      const sTilt = lerp(0.15, 1.05, sf);
      const localRad = bx.clone().multiplyScalar(Math.cos(sa)).addScaledVector(bz, Math.sin(sa));
      const sPos = pPos.clone().addScaledVector(upDir, sy).addScaledVector(localRad, sr);
      const sDir = upDir.clone().multiplyScalar(Math.cos(sTilt)).addScaledVector(localRad, Math.sin(sTilt)).normalize();
      instances.push({ pos: sPos, dir: sDir, sc: pScale * lerp(0.22, 0.44, sf), level: 1, tCol: clamp(f * 0.7 + sf * 0.3, 0, 1), phase: (i + j) * 0.18 });
    }
  }

  const instMesh = new THREE.InstancedMesh(coneGeo, mat, instances.length);
  instMesh.castShadow = true;
  instMesh.receiveShadow = true;
  root.add(instMesh);

  const dummy = new THREE.Object3D();
  const upVec = new THREE.Vector3(0, 1, 0);
  const col = new THREE.Color();

  return {
    defaultOrbit: (time) => ({ theta: 0.4 + time * 0.25, phi: 0.92 + Math.sin(time * 0.3) * 0.22, radius: 4.85, targetY: 0.1 }),
    update(time, param, params, T) {
      const spread = clamp(params.spirals ?? param ?? 1.0, 0.5, 1.4);
      const relief = clamp(params.relief ?? 1.0, 0.4, 1.5);
      const breath = clamp(params.breath ?? 0.7, 0.0, 1.5);

      mat.color.set(0xffffff);
      scaleColor(0.92, mat.sheenColor);

      for (let i = 0; i < instances.length; i++) {
        const it = instances[i];
        const pulse = 1.0 + Math.sin(time * 1.3 - it.tCol * 4.0) * 0.045 * breath;
        dummy.position.copy(it.pos).multiplyScalar(spread);
        dummy.quaternion.setFromUnitVectors(upVec, it.dir);
        dummy.scale.set(it.sc * pulse, it.sc * relief * pulse, it.sc * pulse);
        dummy.updateMatrix();
        instMesh.setMatrixAt(i, dummy.matrix);
        scaleColor(clamp(0.15 + it.tCol * 0.82, 0, 1), col);
        instMesh.setColorAt(i, col);
      }
      instMesh.instanceMatrix.needsUpdate = true;
      if (instMesh.instanceColor) instMesh.instanceColor.needsUpdate = true;
    },
  };
});

// ===========================================================================
// 3D·IX — Moon Jellyfish (Aurelia aurita) — Refractive Glass Bell & Vortex Propulsion
// ===========================================================================
export const plate3D_MoonJelly = wrap3DSpecimen({
  id: 'hero09',
  roman: '3D·IX',
  latin: 'Aurelia aurita',
  common: 'Moon Jellyfish — 3D PBR Refractive Glass Bell & Vortex Rings',
  category: 'Marine',
  group: 'Animals & Swarms',
  process: 'Waves & Flow',
  language: 'Three.js WebGL2 · PBR',
  equationShort: 'Passive Stopping-Vortex Recapture (Lowest COT in Nature)',
  defaultNight: true,
  paramLabel: 'Bell Pulse Hz',
  paramMin: 0.25,
  paramMax: 1.5,
  paramDefault: 0.65,
  description: 'Interactive 3D translucent Moon Jellyfish pulsing through pelagic darkness with a refractive iridescent mesoglea bell, 4 glowing internal horseshoe gonads, 4 flowing braided oral arms, 40 marginal tentacles, and expanding wake vortex rings.',
  story: {
    nature: 'Moon jellyfish are the most energy-efficient swimmers on Earth: after each bell contraction, passive elastic recoil pulls a spinning vortex ring under the umbrella that gives the jellyfish free forward propulsion.',
    physics: 'Built with physical glass-like transmission (0.86), thin-film iridescence (0.72), internal emissive C4 cloverleaf gonads, and traveling sinusoidal wave deformations down 44 trailing 3D filaments.',
    design: 'Switch Ground to Night or Transparent, pick Potentialˢ Violet + Magenta + Gold or Bioluminescent Abyss, and watch the translucent bell pulse in 3D.',
  },
  assets: [
    { id: 'fig1', label: '3D Pulsing Moon Jellyfish', cx: 450, cy: 528, r: 410 },
    { id: 'fig2', label: 'Refractive Bell & 4 Horseshoe Gonads', cx: 450, cy: 380, r: 230 },
    { id: 'fig3', label: 'Braided Oral Arms & Tentacles', cx: 450, cy: 660, r: 250 },
    { id: 'fig4', label: 'Passive Vortex-Ring Wake', cx: 450, cy: 760, r: 240 },
    { id: 'fig5', label: 'Pelagic Plankton Bokeh', cx: 450, cy: 528, r: 360 },
  ],
  sources: 'Gemmell et al. (PNAS 110, 2013) · Three.js WebGL2 PBR',
}, (rig, seed) => {
  const { root } = rig;
  const jelly = new THREE.Group();
  root.add(jelly);

  // Translucent refractive iridescent medusa dome
  const bellGeo = new THREE.SphereGeometry(1.18, 48, 28, 0, Math.PI * 2, 0, Math.PI * 0.54);
  bellGeo.scale(1.0, 0.72, 1.0);
  const bellBase = Float32Array.from(bellGeo.attributes.position.array);
  const bellMat = new THREE.MeshPhysicalMaterial({
    color: scaleColor(0.75),
    emissive: scaleColor(0.35),
    emissiveIntensity: 0.25,
    roughness: 0.06,
    transmission: 0.86,
    thickness: 0.55,
    ior: 1.35,
    iridescence: 0.78,
    iridescenceIOR: 1.42,
    clearcoat: 1.0,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.88,
  });
  const bellMesh = new THREE.Mesh(bellGeo, bellMat);
  bellMesh.position.y = 0.45;
  jelly.add(bellMesh);

  // 4 glowing horseshoe C4 cloverleaf gonads glowing inside the glass bell!
  const gonadMat = new THREE.MeshPhysicalMaterial({
    color: scaleColor(0.95),
    emissive: scaleColor(0.88),
    emissiveIntensity: 1.35,
    roughness: 0.25,
  });
  for (let g = 0; g < 4; g++) {
    const a = (g / 4) * Math.PI * 2 + Math.PI / 4;
    const ringM = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.048, 12, 24, Math.PI * 1.45), gonadMat);
    ringM.rotation.x = Math.PI / 2;
    ringM.rotation.z = a;
    ringM.position.set(Math.cos(a) * 0.36, 0.62, Math.sin(a) * 0.36);
    jelly.add(ringM);
  }

  // 4 flowing central braided oral arms + 36 marginal tentacles (dynamic Line / Tube segments)
  const tentacleMat = new THREE.MeshPhysicalMaterial({
    color: scaleColor(0.65),
    emissive: scaleColor(0.55),
    emissiveIntensity: 0.45,
    roughness: 0.25,
    transmission: 0.55,
    transparent: true,
    opacity: 0.82,
  });
  const oralArms = [];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const segs = 18;
    const g = new THREE.CylinderGeometry(0.065, 0.012, 2.25, 8, segs);
    g.translate(0, -1.125, 0);
    const m = new THREE.Mesh(g, tentacleMat);
    m.position.set(Math.cos(a) * 0.24, 0.42, Math.sin(a) * 0.24);
    jelly.add(m);
    oralArms.push({ mesh: m, base: Float32Array.from(g.attributes.position.array), a, phase: i * 1.5 });
  }

  // 36 fine marginal trailing filaments via single BufferGeometry LineSegments!
  const nMarg = 36, mSegs = 14;
  const linePos = new Float32Array(nMarg * mSegs * 2 * 3);
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
  const lineMat = new THREE.LineBasicMaterial({ color: scaleColor(0.85), transparent: true, opacity: 0.65 });
  const margLines = new THREE.LineSegments(lineGeo, lineMat);
  jelly.add(margLines);

  // Expanding passive vortex wake rings drifting downward
  const wakeRings = [];
  const wMat = new THREE.MeshBasicMaterial({ color: scaleColor(0.45), transparent: true, opacity: 0.24, side: THREE.DoubleSide });
  for (let w = 0; w < 3; w++) {
    const wm = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.025, 10, 48), wMat.clone());
    wm.rotation.x = Math.PI / 2;
    root.add(wm);
    wakeRings.push({ mesh: wm, offset: w / 3 });
  }

  const bokeh = rig.makeBokehField(180, 3.4, 0.12);
  root.add(bokeh);

  return {
    defaultOrbit: (time) => ({ theta: 0.35 + time * 0.2, phi: 1.28 + Math.sin(time * 0.3) * 0.14, radius: 5.4, targetY: -0.15 }),
    update(time, param, params, T) {
      const hz = clamp(params.pulseHz ?? param ?? 0.65, 0.25, 1.5);
      const waveAmp = clamp(params.tentacles ?? 1.0, 0.2, 1.8);
      const glow = clamp(params.glow ?? 1.0, 0.2, 1.8);

      scaleColor(0.75, bellMat.color);
      scaleColor(0.32, bellMat.emissive);
      bellMat.emissiveIntensity = (T.night ? 0.34 : 0.10) * glow;
      scaleColor(0.95, gonadMat.color);
      scaleColor(0.88, gonadMat.emissive);
      gonadMat.emissiveIntensity = (T.night ? 1.5 : 0.65) * glow;
      scaleColor(0.65, tentacleMat.color);
      scaleColor(0.55, tentacleMat.emissive);
      scaleColor(0.88, lineMat.color);

      const cyc = time * hz * Math.PI * 2;
      const contract = Math.sin(cyc);
      jelly.position.y = Math.sin(cyc - 0.8) * 0.22;

      // Deform bell margin smoothly in rhythmic propulsion
      const bp = bellGeo.attributes.position.array;
      for (let i = 0; i < bp.length; i += 3) {
        const bx = bellBase[i], by = bellBase[i + 1], bz = bellBase[i + 2];
        const edgeF = clamp(1.0 - by / 0.85, 0, 1);
        const radMod = 1.0 - contract * 0.19 * edgeF * edgeF;
        bp[i] = bx * radMod;
        bp[i + 1] = by * (1.0 + contract * 0.10);
        bp[i + 2] = bz * radMod;
      }
      bellGeo.attributes.position.needsUpdate = true;

      // Undulate oral ribbon arms
      for (const oa of oralArms) {
        const arr = oa.mesh.geometry.attributes.position.array;
        for (let i = 0; i < arr.length; i += 3) {
          const y = oa.base[i + 1];
          const d = Math.abs(y) / 2.25;
          const sw = Math.sin(d * 5.2 - cyc * 0.85 + oa.phase) * 0.24 * d * waveAmp;
          arr[i] = oa.base[i] + Math.cos(oa.a) * sw;
          arr[i + 2] = oa.base[i + 2] + Math.sin(oa.a) * sw;
        }
        oa.mesh.geometry.attributes.position.needsUpdate = true;
      }

      // Undulate 36 marginal trailing filaments
      let ptr = 0;
      const rimR = 1.12 * (1.0 - contract * 0.18);
      for (let t = 0; t < nMarg; t++) {
        const a = (t / nMarg) * Math.PI * 2;
        const len = 1.65 + (t % 3) * 0.32;
        for (let s = 0; s < mSegs; s++) {
          const f0 = s / mSegs, f1 = (s + 1) / mSegs;
          const w0 = Math.sin(f0 * 5.5 - cyc + t * 0.4) * 0.16 * f0 * waveAmp;
          const w1 = Math.sin(f1 * 5.5 - cyc + t * 0.4) * 0.16 * f1 * waveAmp;
          linePos[ptr++] = Math.cos(a) * (rimR + w0);
          linePos[ptr++] = 0.42 - f0 * len;
          linePos[ptr++] = Math.sin(a) * (rimR + w0);
          linePos[ptr++] = Math.cos(a) * (rimR + w1);
          linePos[ptr++] = 0.42 - f1 * len;
          linePos[ptr++] = Math.sin(a) * (rimR + w1);
        }
      }
      lineGeo.attributes.position.needsUpdate = true;

      // Drifting vortex wake rings
      for (const wr of wakeRings) {
        const u = ((time * hz * 0.45 + wr.offset) % 1);
        wr.mesh.position.y = lerp(0.18, -2.05, u);
        wr.mesh.scale.setScalar(lerp(0.85, 1.85, u));
        scaleColor(lerp(0.85, 0.15, u), wr.mesh.material.color);
        wr.mesh.material.opacity = (1 - u) * (T.night ? 0.42 : 0.22);
      }

      rig.animateBokeh(bokeh, time, 0.7);
    },
  };
});

// ===========================================================================
// 3D·X — Nakaya Hexagonal Snow Crystal (Nix dendritica) — Real Crystal Glass Prism
// ===========================================================================
export const plate3D_SnowCrystal = wrap3DSpecimen({
  id: 'hero10',
  roman: '3D·X',
  latin: 'Nix dendritica',
  common: 'Snow Crystal — 3D PBR Faceted Hexagonal Ice Ih Glass Prism',
  category: 'Cryosphere',
  group: 'Water & Ice',
  process: 'Growth & Branching',
  language: 'Three.js WebGL2 · PBR',
  equationShort: 'Habit = f(T, σ) · C6v Hexagonal Ice Ih (IOR = 1.31)',
  defaultNight: true,
  paramLabel: 'Cloud Temp (T °C)',
  paramMin: -20.0,
  paramMax: -2.0,
  paramDefault: -15.0,
  description: 'Interactive 3D crystalline Ice Ih snow crystal built from faceted hexagonal glass prisms (IOR 1.31, refractive transmission 0.94, clearcoat 1.0, thin-film ice iridescence) morphing live from hexagonal plates to stellar dendrites with cloud temperature.',
  story: {
    nature: 'Water molecules lock into 60° hexagonal rings as they freeze. As a snow crystal falls through shifting cloud temperatures and humidity, its 6 arms record an exact frozen biography of the sky.',
    physics: 'Modeled after Ukichiro Nakaya’s morphology diagram: near −2 °C and −18 °C ice favors crisp hexagonal plates, while −15 °C at high supersaturation drives explosive branching stellar dendrites.',
    design: 'Drag Cloud Temp to morph the 3D crystal geometry smoothly between solid plate prisms and delicate fern-like dendrites; looks mesmerizing on Night or Transparent backgrounds.',
  },
  assets: [
    { id: 'fig1', label: '3D Faceted Hexagonal Snow Crystal', cx: 450, cy: 528, r: 410 },
    { id: 'fig2', label: 'Basal Hexagonal Prism Core', cx: 450, cy: 528, r: 220 },
    { id: 'fig3', label: '60° Dendritic Arm Branching', cx: 610, cy: 440, r: 220 },
    { id: 'fig4', label: 'Refractive Facet Edge Glints', cx: 450, cy: 528, r: 300 },
    { id: 'fig5', label: 'Diamond-Dust Ice Sparkles', cx: 450, cy: 528, r: 360 },
  ],
  sources: 'Nakaya (1954) · Libbrecht (Rep. Prog. Phys. 68, 2005) · Three.js WebGL2 PBR',
}, (rig, seed) => {
  const { root } = rig;
  const crystal = new THREE.Group();
  root.add(crystal);

  const iceMat = new THREE.MeshPhysicalMaterial({
    color: scaleColor(0.88),
    roughness: 0.04,
    metalness: 0.05,
    transmission: 0.92,
    ior: 1.31,
    thickness: 0.85,
    attenuationColor: scaleColor(0.55),
    attenuationDistance: 1.6,
    iridescence: 0.65,
    iridescenceIOR: 1.31,
    iridescenceThicknessRange: [220, 480],
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    emissive: scaleColor(0.45),
    emissiveIntensity: 0.14,
  });

  // Central basal hexagonal prism core (C6v symmetry!)
  const corePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.14, 6), iceMat);
  corePlate.rotation.x = Math.PI / 2;
  crystal.add(corePlate);

  const innerHex = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.20, 6), iceMat);
  innerHex.rotation.x = Math.PI / 2;
  crystal.add(innerHex);

  // 6 primary dendritic arms + 60° secondary & tertiary faceted ice branches!
  const arms = [];
  const mainPrismGeo = new THREE.CylinderGeometry(0.052, 0.075, 1.38, 6);
  const subPrismGeo = new THREE.CylinderGeometry(0.028, 0.045, 0.52, 6);
  const tipPlateGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.09, 6);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const armGrp = new THREE.Group();
    armGrp.rotation.z = a;

    const spine = new THREE.Mesh(mainPrismGeo, iceMat);
    spine.position.y = 0.86;
    armGrp.add(spine);

    const tipPlate = new THREE.Mesh(tipPlateGeo, iceMat);
    tipPlate.rotation.x = Math.PI / 2;
    tipPlate.position.y = 1.56;
    armGrp.add(tipPlate);

    const subs = [];
    for (let b = 0; b < 4; b++) {
      const bf = 0.34 + b * 0.18;
      const lenSc = 1.05 - b * 0.18;
      for (const sd of [-1, 1]) {
        const sub = new THREE.Mesh(subPrismGeo, iceMat);
        sub.position.set(sd * 0.20 * lenSc, bf * 1.48 + 0.12, 0);
        sub.rotation.z = -sd * (Math.PI / 3); // exact 60° Ice Ih lattice angle!
        sub.scale.set(1, lenSc, 1);
        armGrp.add(sub);
        subs.push(sub);
      }
    }
    crystal.add(armGrp);
    arms.push({ armGrp, subs, tipPlate });
  }

  const bokeh = rig.makeBokehField(160, 3.3, 0.11);
  root.add(bokeh);

  return {
    defaultOrbit: (time) => ({ theta: Math.sin(time * 0.32) * 0.85, phi: 1.45 + Math.cos(time * 0.28) * 0.25, radius: 4.85, targetY: 0.0 }),
    update(time, param, params, T) {
      const tempC = clamp(params.tempC ?? param ?? -15.0, -20.0, -2.0);
      const supersat = clamp(params.supersat ?? 0.85, 0.2, 1.0);
      const spin = clamp(params.spin ?? 0.6, 0.0, 2.0);

      scaleColor(0.90, iceMat.color);
      scaleColor(0.55, iceMat.attenuationColor);
      scaleColor(0.35, iceMat.emissive);
      iceMat.emissiveIntensity = T.night ? 0.22 : 0.05;

      // Nakaya dendritic factor peaks sharply near -15 °C!
      const dendriteF = clamp(Math.exp(-Math.pow((tempC + 15.0) / 4.2, 2)) * supersat, 0.08, 1.0);
      const plateF = 1.0 - dendriteF * 0.65;

      corePlate.scale.set(lerp(1.0, 1.95, plateF), 1.0, lerp(1.0, 1.95, plateF));
      for (const a of arms) {
        a.armGrp.scale.set(lerp(0.65, 1.0, dendriteF), lerp(0.52, 1.06, dendriteF), 1.0);
        for (const s of a.subs) {
          s.visible = dendriteF > 0.22;
          s.scale.x = lerp(0.3, 1.0, dendriteF);
          s.scale.z = lerp(0.3, 1.0, dendriteF);
        }
        a.tipPlate.scale.setScalar(lerp(1.45, 0.72, dendriteF));
      }

      crystal.rotation.z = time * 0.18 * spin;
      rig.animateBokeh(bokeh, time, 0.7);
    },
  };
});

// ===========================================================================
// 3D·XI — DNA B-Form Double Helix (Helix deoxyribonucleica)
// ===========================================================================
export const plate3D_DNA = wrap3DSpecimen({
  id: 'hero11',
  roman: '3D·XI',
  latin: 'Helix deoxyribonucleica',
  common: 'DNA Double Helix — 3D PBR 10.5 bp/Turn & Replication Fork',
  category: 'Molecular',
  group: 'Micro & Cells',
  process: 'Cycles & Orbits',
  language: 'Three.js WebGL2 · PBR',
  equationShort: 'B-DNA · 10.5 bp/turn · 3.4 nm Pitch · Major/Minor Grooves',
  defaultNight: true,
  paramLabel: 'Replication Fork',
  paramMin: 0.0,
  paramMax: 1.0,
  paramDefault: 0.22,
  description: 'Interactive 3D right-handed B-DNA double helix displaying authentic asymmetric major (2.2 nm) and minor (1.2 nm) grooves, glossy phosphate backbones, refractive complementary A=T and G≡C base-pair rungs, and a live unzipping replication fork.',
  story: {
    nature: 'Every living cell stores its blueprint in two antiparallel molecular strands twisted at exactly 10.5 base pairs per full 3.4-nanometer turn, unzipping cleanly down hydrogen bonds whenever cells divide.',
    physics: 'Asymmetric 140° strand offset creates the biological major and minor grooves where regulatory proteins read genetic sequences without even opening the helix.',
    design: 'Slide Replication Fork to watch the hydrogen-bonded base pairs smoothly unzip in 3D, or recolor with Potentialˢ Violet + Crimson + Gold for iconic scientific editorial assets.',
  },
  assets: [
    { id: 'fig1', label: '3D B-DNA Double Helix', cx: 450, cy: 528, r: 410 },
    { id: 'fig2', label: 'Major & Minor Groove Geometry', cx: 450, cy: 480, r: 240 },
    { id: 'fig3', label: 'Complementary Base-Pair Rungs', cx: 450, cy: 528, r: 220 },
    { id: 'fig4', label: 'Unzipping Replication Fork', cx: 450, cy: 760, r: 230 },
    { id: 'fig5', label: 'Cellular Ion Bokeh Field', cx: 450, cy: 528, r: 350 },
  ],
  sources: 'Franklin & Gosling (Nature 1953) · Watson & Crick (Nature 1953) · Three.js WebGL2 PBR',
}, (rig, seed) => {
  const { root } = rig;
  const dna = new THREE.Group();
  root.add(dna);

  const strandAMat = new THREE.MeshPhysicalMaterial({ color: scaleColor(0.18), roughness: 0.16, metalness: 0.22, clearcoat: 1.0, iridescence: 0.55 });
  const strandBMat = new THREE.MeshPhysicalMaterial({ color: scaleColor(0.88), roughness: 0.16, metalness: 0.22, clearcoat: 1.0, iridescence: 0.55 });
  const baseMat1 = new THREE.MeshPhysicalMaterial({ color: scaleColor(0.45), roughness: 0.12, transmission: 0.65, thickness: 0.45, clearcoat: 0.9, emissive: scaleColor(0.45), emissiveIntensity: 0.22 });
  const baseMat2 = new THREE.MeshPhysicalMaterial({ color: scaleColor(0.68), roughness: 0.12, transmission: 0.65, thickness: 0.45, clearcoat: 0.9, emissive: scaleColor(0.68), emissiveIntensity: 0.22 });

  const nBp = 26;
  const pairs = [];
  const phosGeo = new THREE.SphereGeometry(0.105, 16, 16);
  const rungGeo = new THREE.CylinderGeometry(0.044, 0.044, 0.68, 12);
  rungGeo.rotateZ(Math.PI / 2);

  for (let i = 0; i < nBp; i++) {
    const grpA = new THREE.Group();
    const grpB = new THREE.Group();
    const phA = new THREE.Mesh(phosGeo, strandAMat);
    const phB = new THREE.Mesh(phosGeo, strandBMat);
    const rA = new THREE.Mesh(rungGeo, i % 2 ? baseMat1 : baseMat2);
    const rB = new THREE.Mesh(rungGeo, i % 2 ? baseMat2 : baseMat1);
    rA.position.x = -0.34;
    rB.position.x = 0.34;
    grpA.add(phA); grpA.add(rA);
    grpB.add(phB); grpB.add(rB);
    dna.add(grpA); dna.add(grpB);
    pairs.push({ i, grpA, grpB });
  }

  // Backbone connecting links
  const linkGeo = new THREE.CylinderGeometry(0.052, 0.052, 1, 10);
  const linksA = new THREE.InstancedMesh(linkGeo, strandAMat, nBp - 1);
  const linksB = new THREE.InstancedMesh(linkGeo, strandBMat, nBp - 1);
  dna.add(linksA); dna.add(linksB);

  const dummy = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0);
  const vDir = new THREE.Vector3();
  const posA = Array.from({ length: nBp }, () => new THREE.Vector3());
  const posB = Array.from({ length: nBp }, () => new THREE.Vector3());

  const bokeh = rig.makeBokehField(150, 3.2, 0.11);
  root.add(bokeh);

  return {
    defaultOrbit: (time) => ({ theta: 0.4 + time * 0.22, phi: 1.48 + Math.sin(time * 0.3) * 0.12, radius: 5.5, targetY: 0.0 }),
    update(time, param, params, T) {
      const unzip = clamp(params.unzip ?? param ?? 0.22, 0.0, 1.0);
      const twistRate = clamp(params.twist ?? 1.0, 0.2, 2.2);
      const glow = clamp(params.glow ?? 1.0, 0.2, 1.8);

      scaleColor(0.15, strandAMat.color);
      scaleColor(0.92, strandBMat.color);
      scaleColor(0.45, baseMat1.color); scaleColor(0.45, baseMat1.emissive);
      scaleColor(0.72, baseMat2.color); scaleColor(0.72, baseMat2.emissive);
      baseMat1.emissiveIntensity = (T.night ? 0.35 : 0.10) * glow;
      baseMat2.emissiveIntensity = (T.night ? 0.35 : 0.10) * glow;

      const rad = 0.72;
      const grooveOffset = 2.44; // ~140° authentic B-DNA major/minor groove asymmetry!
      for (let i = 0; i < nBp; i++) {
        const f = i / (nBp - 1);
        const y = (f - 0.5) * 3.55;
        const forkOpen = clamp((unzip * 1.15 - f) * 2.4, 0, 1);
        const angA = i * (Math.PI * 2 / 10.5) + time * 0.55 * twistRate;
        const angB = angA + grooveOffset;
        const spread = forkOpen * 0.68;

        posA[i].set(Math.cos(angA) * (rad + spread), y, Math.sin(angA) * (rad + spread));
        posB[i].set(Math.cos(angB) * (rad + spread), y, Math.sin(angB) * (rad + spread));

        pairs[i].grpA.position.copy(posA[i]);
        pairs[i].grpA.rotation.y = -angA;
        pairs[i].grpB.position.copy(posB[i]);
        pairs[i].grpB.rotation.y = -angB + Math.PI;
      }

      for (let i = 0; i < nBp - 1; i++) {
        const lenA = posA[i].distanceTo(posA[i + 1]);
        vDir.subVectors(posA[i + 1], posA[i]).normalize();
        dummy.position.addVectors(posA[i], posA[i + 1]).multiplyScalar(0.5);
        dummy.quaternion.setFromUnitVectors(up, vDir);
        dummy.scale.set(1, lenA, 1);
        dummy.updateMatrix();
        linksA.setMatrixAt(i, dummy.matrix);

        const lenB = posB[i].distanceTo(posB[i + 1]);
        vDir.subVectors(posB[i + 1], posB[i]).normalize();
        dummy.position.addVectors(posB[i], posB[i + 1]).multiplyScalar(0.5);
        dummy.quaternion.setFromUnitVectors(up, vDir);
        dummy.scale.set(1, lenB, 1);
        dummy.updateMatrix();
        linksB.setMatrixAt(i, dummy.matrix);
      }
      linksA.instanceMatrix.needsUpdate = true;
      linksB.instanceMatrix.needsUpdate = true;
      rig.animateBokeh(bokeh, time, 0.8);
    },
  };
});

// ===========================================================================
// 3D·XII — Saturn's Rings & Cassini Division (Saturnus cassini)
// ===========================================================================
export const plate3D_Saturn = wrap3DSpecimen({
  id: 'hero12',
  roman: '3D·XII',
  latin: 'Saturnus cassini',
  common: 'Saturn & Cassini Rings — 3D PBR Keplerian Ice Ring Shear',
  category: 'Astrophysics',
  group: 'Earth, Sky & Cosmos',
  process: 'Cycles & Orbits',
  language: 'Three.js WebGL2 · PBR',
  equationShort: 'ω(r) = √(GM / r³) · 2:1 Mimas Cassini Resonance Gap',
  defaultNight: true,
  paramLabel: 'Ring Tilt (°)',
  paramMin: 4,
  paramMax: 35,
  paramDefault: 22,
  description: 'Interactive 3D oblate banded Saturn globe encircled by 3,200 differentially-orbiting icy ring particles obeying Kepler’s third law (ω ∝ r^−3/2), sharply sculpted by the 4,800 km Cassini Division and orbiting shepherd moon Mimas.',
  story: {
    nature: 'Saturn’s rings stretch 282,000 km wide yet average just 10–30 meters thick—billions of glistening water-ice boulders sorted into razor-sharp ringlets by orbital resonances with Saturn’s icy moons.',
    physics: 'Inner ice particles race around Saturn much faster than outer ones via Kepler’s 3rd Law, while moon Mimas orbits in an exact 2:1 Lindblad resonance that sweeps the dark Cassini Division clear.',
    design: 'Orbit smoothly above and below the razor-thin ring plane, shift the Tilt slider, or remap the entire planetary atmosphere into Potentialˢ Violet → Gold.',
  },
  assets: [
    { id: 'fig1', label: '3D Saturn & Keplerian Ice Rings', cx: 450, cy: 528, r: 410 },
    { id: 'fig2', label: 'Oblate Banded Atmosphere', cx: 450, cy: 528, r: 220 },
    { id: 'fig3', label: '2:1 Cassini Division Resonance Gap', cx: 640, cy: 528, r: 220 },
    { id: 'fig4', label: 'Shepherd Moon Mimas Orbit', cx: 680, cy: 528, r: 190 },
    { id: 'fig5', label: 'Deep Space Starfield', cx: 450, cy: 528, r: 390 },
  ],
  sources: 'Cassini-Huygens Mission (NASA/ESA) · Murray & Dermott (Solar System Dynamics)',
}, (rig, seed) => {
  const rng = createRng(seed + 1212);
  const { root, textures } = rig;

  const saturnSys = new THREE.Group();
  root.add(saturnSys);

  // Oblate banded gas giant globe (Saturn polar flattening ~9.8%!)
  const globeGeo = new THREE.SphereGeometry(0.92, 48, 36);
  globeGeo.scale(1.0, 0.902, 1.0);
  const globeMat = new THREE.MeshPhysicalMaterial({
    color: scaleColor(0.82),
    roughness: 0.62,
    sheen: 0.45,
    sheenColor: scaleColor(0.96),
    bumpMap: textures.striaeBump,
    bumpScale: 0.018,
  });
  const globe = new THREE.Mesh(globeGeo, globeMat);
  globe.castShadow = true;
  globe.receiveShadow = true;
  saturnSys.add(globe);

  // Translucent banded ring sheets (B ring & A ring separated by crisp Cassini Division gap!)
  const ringBMat = new THREE.MeshPhysicalMaterial({
    color: scaleColor(0.88),
    roughness: 0.35,
    clearcoat: 0.45,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });
  const ringAMat = new THREE.MeshPhysicalMaterial({
    color: scaleColor(0.55),
    roughness: 0.42,
    transparent: true,
    opacity: 0.54,
    side: THREE.DoubleSide,
  });
  const ringB = new THREE.Mesh(new THREE.RingGeometry(1.16, 1.78, 96), ringBMat);
  ringB.rotation.x = Math.PI / 2;
  saturnSys.add(ringB);
  const ringA = new THREE.Mesh(new THREE.RingGeometry(1.94, 2.38, 96), ringAMat);
  ringA.rotation.x = Math.PI / 2;
  saturnSys.add(ringA);

  // 3,200 Differentially-Orbiting Keplerian Ice Particles (ω ~ r^-1.5!)
  const nIce = 3200;
  const pPos = new Float32Array(nIce * 3);
  const pRad = new Float32Array(nIce);
  const pAng = new Float32Array(nIce);
  const pY   = new Float32Array(nIce);
  for (let i = 0; i < nIce; i++) {
    // Skip Cassini Division [1.78..1.94]!
    let r = rng() < 0.62 ? lerp(1.14, 1.78, rng()) : lerp(1.94, 2.42, rng());
    const a = rng() * Math.PI * 2;
    pRad[i] = r; pAng[i] = a; pY[i] = (rng() - 0.5) * 0.028;
    pPos[i * 3] = Math.cos(a) * r;
    pPos[i * 3 + 1] = pY[i];
    pPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const iceGeo = new THREE.BufferGeometry();
  iceGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const icePtsMat = new THREE.PointsMaterial({
    size: 0.042,
    map: textures.sporeSprite,
    color: scaleColor(0.95),
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const icePts = new THREE.Points(iceGeo, icePtsMat);
  saturnSys.add(icePts);

  // Resonant Moon Mimas orbiting outside the A ring!
  const mimas = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 20, 16),
    new THREE.MeshPhysicalMaterial({ color: 0xdedad2, roughness: 0.82, bumpMap: textures.spongeBump, bumpScale: 0.04 })
  );
  saturnSys.add(mimas);

  const stars = rig.makeBokehField(220, 4.8, 0.08);
  root.add(stars);

  return {
    defaultOrbit: (time) => ({ theta: 0.4 + time * 0.14, phi: 1.12 + Math.sin(time * 0.25) * 0.12, radius: 5.9, targetY: 0.0 }),
    update(time, param, params, T) {
      const tiltDeg = clamp(params.tilt ?? param ?? 22, 4, 35);
      const speed = clamp(params.shear ?? 1.0, 0.2, 2.5);
      const gapMod = clamp(params.resonance ?? 1.0, 0.4, 1.6);

      scaleColor(0.80, globeMat.color);
      scaleColor(0.96, globeMat.sheenColor);
      scaleColor(0.88, ringBMat.color);
      scaleColor(0.52, ringAMat.color);
      scaleColor(0.96, icePtsMat.color);

      saturnSys.rotation.z = (tiltDeg * Math.PI) / 180;
      globe.rotation.y = time * 0.35 * speed;

      // Update Keplerian differential shear ω(r) ∝ r^(-3/2)!
      const arr = iceGeo.attributes.position.array;
      for (let i = 0; i < nIce; i++) {
        const r = pRad[i];
        const omega = 0.72 * Math.pow(r, -1.5) * speed;
        const a = pAng[i] + time * omega;
        const rMod = r > 1.85 ? r + (gapMod - 1.0) * 0.08 : r;
        arr[i * 3] = Math.cos(a) * rMod;
        arr[i * 3 + 1] = pY[i];
        arr[i * 3 + 2] = Math.sin(a) * rMod;
      }
      iceGeo.attributes.position.needsUpdate = true;

      // Mimas 2:1 orbital resonance outside A ring
      const mAng = time * 0.72 * Math.pow(2.85, -1.5) * speed;
      mimas.position.set(Math.cos(mAng) * 2.85, 0, Math.sin(mAng) * 2.85);
      rig.animateBokeh(stars, time, 0.25);
    },
  };
});

export const COLLECTION_3D_PLATES = [
  plate3D_FoxfireWeb,
  plate3D_VeiledLady,
  plate3D_Pomegranate,
  plate3D_Passionflower,
  plate3D_Romanesco,
  plate3D_MoonJelly,
  plate3D_SnowCrystal,
  plate3D_DNA,
  plate3D_Saturn,
];

export const COLLECTION_3D_FACTS = {
  hero04: {
    domain: 'Mycology · Fungal Bioluminescence & Wood Wide Web',
    equation: '3-Hydroxyhispidin + O₂ → Oxyluciferin + hν (530 nm)',
    equationNote: 'Caffeic-acid luciferin emission peaking near 530 nm attracting nocturnal spore-dispersing insects',
    facts: [
      { key: 'peak', label: 'Emission peak', value: '520–530 nm emerald-green bioluminescence', status: 'verified', source: 'Kotlobay et al. (PNAS 115, 2018)' },
      { key: 'clock', label: 'Circadian gate', value: 'Peaks strictly in darkness under circadian regulation', status: 'verified', source: 'Oliveira et al. (Current Biology 25, 2015)' },
      { key: 'cmn', label: 'Forest web', value: '>90% of land plants connect to mycorrhizal networks', status: 'verified', source: 'Sheldrake (Entangled Life, 2020)' },
    ],
    params: [
      { id: 'glow', label: '530 nm Luminescence', unit: 'rel', min: 0.2, max: 2.0, default: 1.25, step: 0.05 },
      { id: 'pulse', label: 'Circadian Breath', unit: '×', min: 0.2, max: 2.2, default: 0.9, step: 0.05 },
      { id: 'mycelium', label: 'Mycelial Flux', unit: 'rel', min: 0.2, max: 1.8, default: 1.0, step: 0.05 },
    ],
  },
  hero05: {
    domain: 'Mycology · Hydraulic Turgor & Voronoi Lace',
    equation: 'V_indusium(t) → 10× Hydraulic Cell Unfolding',
    equationNote: 'Pre-folded indusium cells inflate rapidly via water pressure without new cell division',
    facts: [
      { key: 'deploy', label: 'Unfurl speed', value: 'Full lacy skirt deploys in ~1–2 hours at dawn', status: 'verified', source: 'The Book of Fungi (Roberts & Evans)' },
      { key: 'lace', label: 'Indusium geometry', value: 'Conical hollow polygonal Voronoi lace mesh', status: 'verified', source: 'Roberts & Evans (mineru-1856.jpg)' },
      { key: 'vector', label: 'Dispersal', value: 'Apical dark gleba recruits flies & beetles', status: 'verified', source: 'Phallales Field Mycology' },
    ],
    params: [
      { id: 'unfurl', label: 'Veil Unfurling', unit: '0–1', min: 0.12, max: 1.0, default: 0.88, step: 0.02 },
      { id: 'sway', label: 'Rainforest Sway', unit: 'rel', min: 0.0, max: 1.5, default: 0.7, step: 0.05 },
      { id: 'glow', label: 'Lace Illumination', unit: 'rel', min: 0.1, max: 1.8, default: 0.95, step: 0.05 },
    ],
  },
  hero06: {
    domain: 'Botany · 3D Confined Voronoi Turgor Packing',
    equation: 'Voronoi(xᵢ) = { x : ‖x − xᵢ‖ ≤ ‖x − xⱼ‖ }',
    equationNote: 'Swelling juicy sarcotesta press spherical ovules into polyhedral crystal facets inside rigid carpels',
    facts: [
      { key: 'arils', label: 'Aril count', value: '~600–800 faceted ruby arils per fruit', status: 'verified', source: 'Holland et al. (Horticultural Reviews 35, 2009)' },
      { key: 'chambers', label: 'Carpellary chambers', value: '5–7 chambers separated by pale mesocarp septa', status: 'verified', source: 'food-atlas/punica-granatum.png' },
      { key: 'ior', label: 'Juice refraction', value: 'Translucent sarcotesta optical refraction (n ≈ 1.44)', status: 'open', source: 'PBR refractive approximation' },
    ],
    params: [
      { id: 'turgor', label: 'Aril Turgor Swell', unit: 'rel', min: 0.4, max: 1.25, default: 1.0, step: 0.02 },
      { id: 'pulse', label: 'Turgor Rhythm', unit: '×', min: 0.0, max: 1.6, default: 0.8, step: 0.05 },
      { id: 'glow', label: 'Ruby Transmission', unit: 'rel', min: 0.2, max: 2.0, default: 1.0, step: 0.05 },
    ],
  },
  hero07: {
    domain: 'Botany · Corona Anthesis & Tendril Perversion',
    equation: 'Lk = Tw + Wr = 0   (Left + Right Helices = Zero Twist)',
    equationNote: 'Climbing vine tendrils preserve zero net end-twist by forming a central chirality reversal',
    facts: [
      { key: 'perversion', label: 'Tendril perversion', value: 'Simultaneous opposite helices conserve topology', status: 'verified', source: 'Goriely & Tabor (Phys. Rev. Lett. 80, 1998)' },
      { key: 'tower', label: 'Floral architecture', value: 'Elevated 5-anther & 3-stigma androgynophore tower', status: 'verified', source: 'food-atlas/passiflora-edulis.png' },
      { key: 'corona', label: 'Corona filaments', value: 'Multi-ring radial wavy nectar-guide filaments', status: 'verified', source: 'Passifloraceae Botanical Monographs' },
    ],
    params: [
      { id: 'bloom', label: 'Corona Anthesis', unit: '0–1', min: 0.15, max: 1.0, default: 0.88, step: 0.02 },
      { id: 'ripple', label: 'Filament Ripple', unit: '×', min: 0.0, max: 1.8, default: 0.9, step: 0.05 },
      { id: 'glow', label: 'Corona Sheen', unit: 'rel', min: 0.2, max: 1.8, default: 1.0, step: 0.05 },
    ],
  },
  hero08: {
    domain: 'Botany · Recursive Golden-Angle Meristem Fractal',
    equation: 'θₙ = n · 137.507764°   ·   8 × 13 × 21 Parastichies',
    equationNote: 'Transient floral-identity gene memory causes buds to recurse into self-similar logarithmic cones',
    facts: [
      { key: 'science21', label: 'Fractal mechanism', value: 'Transient floral memory drives self-similar bud recursion', status: 'verified', source: 'Azpeitia et al. (Science 373, 2021)' },
      { key: 'golden', label: 'Divergence angle', value: '137.508° golden-angle phyllotaxis', status: 'verified', source: 'Vogel (Math. Biosci. 44, 1979)' },
      { key: 'spirals', label: 'Fibonacci counts', value: '5, 8, 13, 21 parastichy spiral families', status: 'verified', source: 'Douady & Couder (1992)' },
    ],
    params: [
      { id: 'spirals', label: 'Spiral Spread', unit: 'rel', min: 0.5, max: 1.4, default: 1.0, step: 0.02 },
      { id: 'relief', label: 'Conical Relief', unit: 'rel', min: 0.4, max: 1.5, default: 1.0, step: 0.05 },
      { id: 'breath', label: 'Meristem Pulse', unit: 'amp', min: 0.0, max: 1.5, default: 0.7, step: 0.05 },
    ],
  },
  hero09: {
    domain: 'Marine Bio-Fluidics · Passive Vortex-Ring Recapture',
    equation: 'COT = P / (m · v)   (Lowest Cost of Transport of Any Swimmer)',
    equationNote: 'Elastic bell relaxation pulls a stopping vortex under the bell, yielding free passive thrust',
    facts: [
      { key: 'cot', label: 'Swimming efficiency', value: 'Lowest Cost of Transport among metazoan swimmers', status: 'verified', source: 'Gemmell et al. (PNAS 110, 2013)' },
      { key: 'gonads', label: 'C4 radial anatomy', value: '4 iconic horseshoe cloverleaf gonads in bell center', status: 'verified', source: 'Scyphozoa Marine Zoology' },
      { key: 'vortex', label: 'Energy recapture', value: 'Stopping vortex imparts secondary thrust during rest phase', status: 'verified', source: 'Gemmell et al. (PNAS 2013)' },
    ],
    params: [
      { id: 'pulseHz', label: 'Bell Pulse Hz', unit: 'Hz', min: 0.25, max: 1.5, default: 0.65, step: 0.05 },
      { id: 'tentacles', label: 'Tentacle Wave', unit: 'amp', min: 0.2, max: 1.8, default: 1.0, step: 0.05 },
      { id: 'glow', label: 'Bioluminescent Rim', unit: 'rel', min: 0.2, max: 1.8, default: 1.0, step: 0.05 },
    ],
  },
  hero10: {
    domain: 'Cryosphere · Hexagonal Ice Ih Crystal Physics',
    equation: 'Habit = f(T, σ)   ·   C6v Symmetry (60° Basal Lattice)',
    equationNote: 'Ukichiro Nakaya temperature × supersaturation snow crystal habit transition',
    facts: [
      { key: 'peak', label: 'Stellar dendrite peak', value: 'T ≈ −15 °C at high vapor supersaturation', status: 'verified', source: 'Nakaya (1954) · Libbrecht (2005)' },
      { key: 'ior', label: 'Ice refractive index', value: 'n = 1.309–1.310 for visible wavelengths', status: 'verified', source: 'Petrenko & Whitworth (Physics of Ice)' },
      { key: 'plates', label: 'Habit shifts', value: '−2 °C plates · −6 °C columns · −15 °C dendrites', status: 'verified', source: 'Libbrecht (Rep. Prog. Phys. 68, 2005)' },
    ],
    params: [
      { id: 'tempC', label: 'Cloud Temp (T)', unit: '°C', min: -20.0, max: -2.0, default: -15.0, step: 0.2 },
      { id: 'supersat', label: 'Supersaturation', unit: 'rel', min: 0.2, max: 1.0, default: 0.85, step: 0.02 },
      { id: 'spin', label: 'Crystal Drift Spin', unit: '×', min: 0.0, max: 2.0, default: 0.6, step: 0.05 },
    ],
  },
  hero11: {
    domain: 'Molecular Biology · B-Form DNA Double Helix',
    equation: 'Pitch = 3.4 nm · 10.5 bp/turn · Dia = 2.0 nm',
    equationNote: 'Antiparallel double helix with 140° asymmetric major & minor grooves',
    facts: [
      { key: 'pitch', label: 'Helical geometry', value: '10.5 base pairs per 3.4 nm turn (B-DNA in solution)', status: 'verified', source: 'Franklin & Gosling (Nature 1953); Wang (PNAS 1979)' },
      { key: 'grooves', label: 'Asymmetric grooves', value: 'Major groove 2.2 nm wide · Minor groove 1.2 nm wide', status: 'verified', source: 'Watson & Crick (Nature 1953) · Alberts MBoC' },
      { key: 'bonds', label: 'Complementarity', value: 'A=T (2 H-bonds) · G≡C (3 H-bonds)', status: 'verified', source: 'Chargaff (1950) · Watson & Crick (1953)' },
    ],
    params: [
      { id: 'unzip', label: 'Replication Fork', unit: '0–1', min: 0.0, max: 1.0, default: 0.22, step: 0.02 },
      { id: 'twist', label: 'Helix Rotation', unit: '×', min: 0.2, max: 2.2, default: 1.0, step: 0.05 },
      { id: 'glow', label: 'Base-Pair Glow', unit: 'rel', min: 0.2, max: 1.8, default: 1.0, step: 0.05 },
    ],
  },
  hero12: {
    domain: 'Astrophysics · Keplerian Ring Shear & Orbital Resonance',
    equation: 'ω(r) = √(G M / r³)   ·   2:1 Mimas Cassini Resonance',
    equationNote: 'Differential Keplerian shear across a 282,000 km × 20 m water-ice ring monolayer',
    facts: [
      { key: 'thickness', label: 'Ring thickness', value: '282,000 km wide yet only ~10–30 m thick', status: 'verified', source: 'NASA/ESA Cassini-Huygens Mission' },
      { key: 'cassini', label: 'Cassini Division', value: '4,800 km gap cleared by 2:1 Lindblad resonance with Mimas', status: 'verified', source: 'Murray & Dermott (Solar System Dynamics)' },
      { key: 'oblate', label: 'Polar flattening', value: '9.8% oblateness from rapid 10.65-hour rotation', status: 'verified', source: 'NASA Planetary Fact Sheet' },
    ],
    params: [
      { id: 'tilt', label: 'Ring Plane Tilt', unit: '°', min: 4, max: 35, default: 22, step: 1 },
      { id: 'shear', label: 'Keplerian Shear', unit: '×', min: 0.2, max: 2.5, default: 1.0, step: 0.05 },
      { id: 'resonance', label: 'Cassini Gap Width', unit: 'rel', min: 0.4, max: 1.6, default: 1.0, step: 0.05 },
    ],
  },
};
