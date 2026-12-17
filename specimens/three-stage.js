// three-stage.js — Pooled Photorealistic WebGL2 PBR + GLSL Studio Engine (Three.js r172)
// Uses ONE single shared WebGLRenderer across the entire Atlas (zero mobile WebGL context exhaustion!),
// procedural macro-photography HDRI PMREM softbox reflections, ACES Filmic tone mapping,
// dynamic Potentialˢ 5-stop color synchronization, transparent alpha support, and silky touch-drag 3D orbit.

import * as THREE from './vendor/three.module.min.js';
import {
  SCALE, SCALE_RGB, clearOrFillGround, drawHeader, drawFooter, cap, hexAlpha, clamp, lerp, createRng
} from './plate-kit.js';
import { fitExistingRootInPlace, attachUnifiedMuseumStyles } from './overt-engine.js';

export { THREE };

let sharedRenderer = null;
let sharedEnvMap = null;
let sharedTexCache = null;

// Build a procedural macro-photography studio light-tent environment map via PMREMGenerator
// Gives every MeshPhysicalMaterial real softbox specular reflections, wet gloss & Fresnel rim contrast!
function buildStudioEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0c0e14);

  const addPanel = (color, intensity, w, h, x, y, z, rx, ry, rz) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    envScene.add(mesh);
  };

  // Overhead warm-white main softbox diffuser
  addPanel(0xfff7ec, 3.6, 14, 14, 0, 10, 2, Math.PI / 2, 0, 0);
  // Crisp left studio rim strip (sculpts wet edges & translucent membranes)
  addPanel(0xeef6ff, 3.2, 4, 12, -10, 3, -2, 0, Math.PI / 2, 0);
  // Warm right key bounce strip
  addPanel(0xffe6cc, 2.5, 5, 10, 10, 4, 3, 0, -Math.PI / 2, 0);
  // Back halo panel for subsurface backlighting
  addPanel(0xdbe8ff, 2.8, 12, 8, 0, 2, -11, 0, 0, 0);
  // Soft warm floor bounce
  addPanel(0x504842, 0.85, 22, 22, 0, -8, 0, -Math.PI / 2, 0, 0);

  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return rt.texture;
}

// Reusable procedural organic micro-bump & bokeh sprite textures (generated once on CPU canvas)
function getSharedTextures() {
  if (sharedTexCache) return sharedTexCache;

  const makeNoiseCanvas = (size, octaves, freqBase, contrast, striae = false) => {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(size, size);
    const d = img.data;
    const rng = createRng(9917 + size);
    // Tileable value lattice
    const gridN = 32;
    const grid = new Float32Array(gridN * gridN);
    for (let i = 0; i < grid.length; i++) grid[i] = rng();
    const sampleGrid = (u, v) => {
      const gx = ((u % gridN) + gridN) % gridN;
      const gy = ((v % gridN) + gridN) % gridN;
      const x0 = Math.floor(gx), y0 = Math.floor(gy);
      const x1 = (x0 + 1) % gridN, y1 = (y0 + 1) % gridN;
      const fx = gx - x0, fy = gy - y0;
      const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
      const a = grid[y0 * gridN + x0], b = grid[y0 * gridN + x1];
      const e = grid[y1 * gridN + x0], f = grid[y1 * gridN + x1];
      return lerp(lerp(a, b, sx), lerp(e, f, sx), sy);
    };

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        let sum = 0, amp = 0.5, freq = freqBase, norm = 0;
        for (let o = 0; o < octaves; o++) {
          const ux = (x / size) * freq * (striae ? 3.5 : 1.0);
          const uy = (y / size) * freq * (striae ? 0.35 : 1.0);
          sum += sampleGrid(ux, uy) * amp;
          norm += amp;
          amp *= 0.5;
          freq *= 2.0;
        }
        let v = sum / norm;
        if (striae) {
          v = v * 0.45 + (0.5 + 0.5 * Math.sin((x / size) * Math.PI * 36)) * 0.55;
        }
        v = clamp(0.5 + (v - 0.5) * contrast, 0, 1);
        const byte = (v * 255) | 0;
        const p = (y * size + x) * 4;
        d[p] = byte; d[p + 1] = byte; d[p + 2] = byte; d[p + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    return tex;
  };

  // Soft glowing bokeh spore sprite
  const sc = document.createElement('canvas');
  sc.width = 64; sc.height = 64;
  const sctx = sc.getContext('2d');
  const g = sctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,1.0)');
  g.addColorStop(0.28, 'rgba(255,255,255,0.72)');
  g.addColorStop(0.65, 'rgba(255,255,255,0.18)');
  g.addColorStop(1, 'rgba(255,255,255,0.0)');
  sctx.fillStyle = g;
  sctx.fillRect(0, 0, 64, 64);
  const sporeTex = new THREE.CanvasTexture(sc);

  sharedTexCache = {
    organicBump: makeNoiseCanvas(256, 4, 6, 1.85, false),
    spongeBump:  makeNoiseCanvas(256, 5, 10, 2.35, false),
    striaeBump:  makeNoiseCanvas(256, 3, 6, 1.9, true),
    sporeSprite: sporeTex,
  };
  return sharedTexCache;
}

export function ensureThreeRenderer() {
  if (sharedRenderer) return { renderer: sharedRenderer, envMap: sharedEnvMap };
  const canvas = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1, 2));
  renderer.setSize(900, 900, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.localClippingEnabled = true;

  sharedRenderer = renderer;
  sharedEnvMap = buildStudioEnvMap(renderer);
  if (typeof window !== 'undefined') {
    window.__threeRenderer = renderer;
  }
  return { renderer: sharedRenderer, envMap: sharedEnvMap };
}

// Dynamic Potentialˢ color bridge for 3D materials (reads live SCALE array every frame!)
export function scaleColor(t, target = new THREE.Color()) {
  const c = clamp(t, 0, 1) * (SCALE_RGB.length - 1);
  const i = Math.min(Math.floor(c), SCALE_RGB.length - 2);
  const f = c - i;
  const a = SCALE_RGB[i], b = SCALE_RGB[i + 1];
  target.setRGB(
    lerp(a[0], b[0], f) / 255,
    lerp(a[1], b[1], f) / 255,
    lerp(a[2], b[2], f) / 255,
    THREE.SRGBColorSpace
  );
  return target;
}

// Smooth 3D pseudo-simplex hash noise for organic sculptural mesh displacement
export function fbm3(x, y, z) {
  const n1 = Math.sin(x * 1.7 + y * 1.3 + z * 1.9) * Math.cos(y * 2.1 - z * 1.5 + x * 0.8);
  const n2 = Math.sin(x * 3.7 - y * 2.9 + z * 3.1) * Math.cos(z * 4.1 + x * 2.7 - y * 1.9) * 0.5;
  const n3 = Math.sin(x * 7.3 + y * 6.7 - z * 5.9) * Math.cos(x * 6.1 - y * 7.9 + z * 4.3) * 0.25;
  return (n1 + n2 + n3) / 1.75;
}

// Build standard photorealistic 3D scene rig (macro 3-point lights + PMREM env + fog + shadow floor)
export function createMacroStudioRig(seed = 303) {
  const { renderer, envMap } = ensureThreeRenderer();
  const textures = getSharedTextures();

  const scene = new THREE.Scene();
  scene.environment = envMap;

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);
  camera.position.set(0, 1.35, 5.4);
  camera.lookAt(0, 0, 0);

  // Macro photography 3-point lighting
  const hemi = new THREE.HemisphereLight(0xf6f8ff, 0x261d18, 0.72);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.55);
  keyLight.position.set(4.2, 6.4, 4.8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 20;
  keyLight.shadow.camera.left = -3.8;
  keyLight.shadow.camera.right = 3.8;
  keyLight.shadow.camera.top = 3.8;
  keyLight.shadow.camera.bottom = -3.8;
  keyLight.shadow.bias = -0.0006;
  scene.add(keyLight);

  // Back subsurface rim light (tinted dynamically from live Potentialˢ SCALE[4]!)
  const rimLight = new THREE.DirectionalLight(0xf6c944, 2.15);
  rimLight.position.set(-4.5, 3.2, -5.0);
  scene.add(rimLight);

  // Accent under-bounce point light (tinted dynamically from live Potentialˢ SCALE[1]!)
  const bounceLight = new THREE.PointLight(0xa421cd, 1.8, 12, 1.6);
  bounceLight.position.set(0, -2.4, 2.2);
  scene.add(bounceLight);

  // Soft shadow-catching transparent contact disc beneath specimen
  const shadowFloor = new THREE.Mesh(
    new THREE.CircleGeometry(3.4, 48),
    new THREE.ShadowMaterial({ opacity: 0.24 })
  );
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.position.y = -1.65;
  shadowFloor.receiveShadow = true;
  scene.add(shadowFloor);

  const root = new THREE.Group();
  scene.add(root);

  const kit = {
    THREE,
    scene,
    camera,
    root,
    renderer,
    textures,
    lights: { hemi, keyLight, rimLight, bounceLight },
    shadowFloor,
    scaleColor,
    fbm3,
    createRng,
    clamp,
    lerp,
    // Helper: create a physically-based translucent organic / glossy wet material
    makePhysical(opts = {}) {
      return new THREE.MeshPhysicalMaterial({
        color: scaleColor(opts.colorT ?? 0.5),
        roughness: opts.roughness ?? 0.35,
        metalness: opts.metalness ?? 0.0,
        clearcoat: opts.clearcoat ?? 0.25,
        clearcoatRoughness: opts.clearcoatRoughness ?? 0.12,
        transmission: opts.transmission ?? 0.0,
        thickness: opts.thickness ?? 0.6,
        ior: opts.ior ?? 1.42,
        iridescence: opts.iridescence ?? 0.0,
        iridescenceIOR: opts.iridescenceIOR ?? 1.52,
        iridescenceThicknessRange: opts.iridescenceThicknessRange ?? [240, 560],
        sheen: opts.sheen ?? 0.0,
        sheenRoughness: opts.sheenRoughness ?? 0.5,
        bumpMap: opts.bumpMap ?? null,
        bumpScale: opts.bumpScale ?? 0.03,
        emissive: opts.emissiveT !== undefined ? scaleColor(opts.emissiveT) : new THREE.Color(0x000000),
        emissiveIntensity: opts.emissiveIntensity ?? 0.0,
        side: opts.side ?? THREE.FrontSide,
        transparent: opts.transparent ?? false,
        opacity: opts.opacity ?? 1.0,
      });
    },
    // Helper: build drifting glowing bokeh spore / pollen / dust particle field
    makeBokehField(count = 140, radius = 3.2, size = 0.14) {
      const rng = createRng(seed + 777);
      const pos = new Float32Array(count * 3);
      const phase = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        const a = rng() * Math.PI * 2;
        const r = 0.65 + Math.pow(rng(), 0.7) * radius;
        pos[i * 3] = Math.cos(a) * r;
        pos[i * 3 + 1] = (rng() - 0.5) * radius * 1.45;
        pos[i * 3 + 2] = Math.sin(a) * r;
        phase[i] = rng() * Math.PI * 2;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({
        size,
        map: textures.sporeSprite,
        color: scaleColor(0.85),
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const pts = new THREE.Points(geo, mat);
      pts.userData = { basePos: Float32Array.from(pos), phase, count };
      return pts;
    },
    animateBokeh(pts, time, drift = 1.0) {
      const arr = pts.geometry.attributes.position.array;
      const base = pts.userData.basePos;
      const ph = pts.userData.phase;
      const n = pts.userData.count;
      for (let i = 0; i < n; i++) {
        const p = ph[i];
        arr[i * 3]     = base[i * 3]     + Math.sin(time * 0.45 * drift + p) * 0.16;
        arr[i * 3 + 1] = base[i * 3 + 1] + Math.sin(time * 0.35 * drift + p * 1.7) * 0.22;
        arr[i * 3 + 2] = base[i * 3 + 2] + Math.cos(time * 0.42 * drift + p * 1.3) * 0.16;
      }
      pts.geometry.attributes.position.needsUpdate = true;
      scaleColor(0.92, pts.material.color);
    },
    syncEnvironment(T) {
      scaleColor(0.95, rimLight.color);
      scaleColor(0.25, bounceLight.color);
      bounceLight.intensity = T.night ? 2.6 : 1.15;
      keyLight.intensity = T.night ? 2.35 : 2.65;
      rimLight.intensity = T.night ? 2.85 : 1.85;
      hemi.intensity = T.night ? 0.58 : 0.92;
      shadowFloor.material.opacity = T.transparent ? 0.12 : (T.night ? 0.35 : 0.18);
      if (T.transparent) {
        scene.background = null;
        renderer.setClearColor(0x000000, 0);
      } else {
        const bgCol = new THREE.Color(T.ground);
        scene.background = bgCol;
        renderer.setClearColor(bgCol, 1);
      }
    },
    renderFrame(targetW, targetH, orbitState, isThumb = false) {
      const dpr = isThumb ? 1 : Math.min(typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1, 2);
      if (renderer.getPixelRatio() !== dpr) renderer.setPixelRatio(dpr);
      const wantW = Math.round(targetW * dpr), wantH = Math.round(targetH * dpr);
      if (renderer.domElement.width !== wantW || renderer.domElement.height !== wantH) {
        renderer.setSize(targetW, targetH, false);
      }
      renderer.shadowMap.enabled = !isThumb;
      camera.aspect = targetW / Math.max(1, targetH);
      camera.updateProjectionMatrix();

      if (orbitState) {
        const r = clamp(orbitState.radius ?? 5.4, 2.2, 10.5);
        const theta = orbitState.theta ?? 0;
        const phi = clamp(orbitState.phi ?? 1.22, 0.22, Math.PI - 0.22);
        const ty = orbitState.targetY ?? 0;
        camera.position.set(
          r * Math.sin(phi) * Math.sin(theta),
          ty + r * Math.cos(phi),
          r * Math.sin(phi) * Math.cos(theta)
        );
        camera.lookAt(0, ty, 0);
      }
      renderer.render(scene, camera);
      return renderer.domElement;
    },
    dispose() {
      // Properly dispose EVERY non-shared geometry, material, shadowFloor & shadowMap texture (zero GPU leaks!)
      const disposedGeos = new Set();
      const disposedMats = new Set();
      scene.traverse(obj => {
        if (obj.geometry && !obj.geometry.userData?.sharedGeo && !disposedGeos.has(obj.geometry)) {
          obj.geometry.dispose();
          disposedGeos.add(obj.geometry);
        }
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            if (m && !disposedMats.has(m)) {
              m.dispose();
              disposedMats.add(m);
            }
          }
        }
      });
      if (keyLight.shadow && keyLight.shadow.map) {
        keyLight.shadow.map.dispose();
        keyLight.shadow.map = null;
      }
      scene.clear();
    },
  };

  return kit;
}

// Inertial Touch + Pointer 3D Camera Orbit Controller (works smoothly on mobile Safari/Chrome & desktop!)
export function createOrbitController() {
  const st = {
    theta: 0.45,
    phi: 1.18,
    radius: 5.2,
    targetY: 0.0,
    vTheta: 0,
    vPhi: 0,
    dragging: false,
    moved: false,
    lastX: 0,
    lastY: 0,
    autoOrbit: true,
    idleSec: 0,
  };

  let boundEl = null;

  const onDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    st.dragging = true;
    st.moved = false;
    st.lastX = e.clientX;
    st.lastY = e.clientY;
    st.vTheta = 0;
    st.vPhi = 0;
    st.idleSec = 0;
  };
  const onMove = (e) => {
    if (!st.dragging) return;
    const dx = e.clientX - st.lastX;
    const dy = e.clientY - st.lastY;
    if (Math.abs(dx) + Math.abs(dy) > 3) st.moved = true;
    st.lastX = e.clientX;
    st.lastY = e.clientY;
    st.vTheta = -dx * 0.0072;
    st.vPhi = -dy * 0.0062;
    st.theta += st.vTheta;
    st.phi = clamp(st.phi + st.vPhi, 0.25, Math.PI - 0.28);
  };
  const onUp = () => {
    st.dragging = false;
  };
  const onWheel = (e) => {
    if (!boundEl) return;
    st.radius = clamp(st.radius + e.deltaY * 0.0032, 2.4, 9.5);
  };
  const onDblClick = () => {
    st.theta = 0.45;
    st.phi = 1.18;
    st.radius = 5.2;
  };

  return {
    state: st,
    attach(el) {
      if (boundEl === el) return;
      if (boundEl) this.detach();
      boundEl = el;
      el.addEventListener('pointerdown', onDown);
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      el.addEventListener('wheel', onWheel, { passive: true });
      el.addEventListener('dblclick', onDblClick);
    },
    detach() {
      if (!boundEl) return;
      boundEl.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      boundEl.removeEventListener('wheel', onWheel);
      boundEl.removeEventListener('dblclick', onDblClick);
      boundEl = null;
    },
    step(dt, speed = 1.0) {
      if (!st.dragging) {
        st.theta += st.vTheta;
        st.phi = clamp(st.phi + st.vPhi, 0.25, Math.PI - 0.28);
        st.vTheta *= 0.90;
        st.vPhi *= 0.90;
        st.idleSec += dt;
        if (st.autoOrbit && st.idleSec > 1.2) {
          st.theta += dt * 0.24 * speed;
        }
      }
    },
    reset(phi = 1.18, radius = 5.2, targetY = 0) {
      st.theta = 0.45;
      st.phi = phi;
      st.radius = radius;
      st.targetY = targetY;
      st.vTheta = 0;
      st.vPhi = 0;
    },
  };
}

// Universal wrapper turning any Three.js PBR / Museum GLB buildSceneFn(rig, seed) into a full Atlas Specimen
// Handles pooled WebGL rendering, automatic Box3 viewport fitting, unified 5-style museum renderer
// ('ct-glass' | 'surface-cloud' | 'silk-threads' | 'overt-xray' | 'studio-pbr'),
// fast thumbnail sizing, Sheet archival drafting, Solo/Tile 1200×1200, Transparent Alpha, Touch-Orbit & GPU disposal!
export function wrap3DSpecimen(meta, buildSceneFn) {
  return {
    ...meta,
    is3D: true,
    _buildSceneFn: buildSceneFn,
    create(seed) {
      let rig = null;
      let sceneApi = null;
      let autoStyler = null;

      function ensureRig(onReady, T, params) {
        if (!rig) {
          rig = createMacroStudioRig(seed);
          sceneApi = buildSceneFn(rig, seed, onReady);
          // Auto-fit & attach unified 5-style museum engine to procedural 3D specimens!
          if (!sceneApi.handlesOwnFit) {
            // Run one initial update so instanced meshes & animated hierarchies have real transforms BEFORE measuring bounds!
            try { sceneApi.update(0.5, meta.paramDefault ?? 0.5, params || {}, T || { night: true, ground: '#08090B' }); } catch {}
            const fit = fitExistingRootInPlace(rig.root, 2.82);
            if (rig.shadowFloor) rig.shadowFloor.position.y = -(fit.halfHeight + 0.14);
          }
          if (!sceneApi.handlesOwnStyles) {
            autoStyler = attachUnifiedMuseumStyles(rig, rig.root, meta.defaultStyle || 'overt-xray', {
              inPlaceRoot: true,
              preserveOriginalPBR: true,
              cloudCount: 16000,
              silkAnchors: 1800,
              cacheKey: meta.id,
            });
            autoStyler.setFloorY(rig.shadowFloor ? rig.shadowFloor.position.y + 0.01 : -1.42);
          }
        }
        return rig;
      }

      return {
        is3D: true,
        isReady() {
          return sceneApi?.isReady ? sceneApi.isReady() : true;
        },
        render(ctx, T, time, param, textureOnly, params = {}, orbitState = null, style3D = 'overt-xray', onReady = null) {
          const r = ensureRig(onReady, T, params);
          r.syncEnvironment(T);

          const ready = sceneApi.isReady ? sceneApi.isReady() : true;
          if (ready) {
            sceneApi.update(time, param, params, T, style3D);
            if (autoStyler) autoStyler.update(time, params, T, style3D);
          }

          clearOrFillGround(ctx, T);

          const activeStyleLabel = (() => {
            const s = (style3D && style3D !== 'auto') ? style3D : (meta.defaultStyle || 'overt-xray');
            const map = {
              'ct-glass': 'CT GLASS',
              'surface-cloud': 'SURFACE CLOUD',
              'silk-threads': 'SILK THREADS',
              'overt-xray': 'OVERT CT SCAN',
              'studio-pbr': 'STUDIO PBR',
            };
            return map[s] || '3D MUSEUM';
          })();

          if (textureOnly || T.chromeless) {
            const w = ctx.canvas.width, h = ctx.canvas.height;
            if (!ready) {
              ctx.save();
              ctx.strokeStyle = hexAlpha(T.ink, 0.25);
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(w * 0.5, h * 0.5, Math.min(w, h) * 0.12, time * 2, time * 2 + Math.PI * 1.35);
              ctx.stroke();
              ctx.restore();
              return;
            }
            // params.turn: an extra turn of the view around the specimen (radians), set by a visitor's click on the site
            let orbit = orbitState || sceneApi.defaultOrbit(time);
            if (params.turn) orbit = { ...orbit, theta: orbit.theta + params.turn };
            const glCanvas = r.renderFrame(w, h, orbit, false);
            ctx.drawImage(glCanvas, 0, 0, w, h);
            return;
          }

          // Full Archival Specimen Sheet Mode (fast 420px GPU buffer for gallery thumbs, full 820px for Studio!)
          drawHeader(ctx, T, meta.roman, `${(meta.group || 'SPECIMEN').toUpperCase()} · ${activeStyleLabel}`);

          if (!ready) {
            ctx.save();
            ctx.strokeStyle = hexAlpha(T.hair, 0.35);
            ctx.lineWidth = 1.1;
            ctx.strokeRect(40, 118, 820, 820);
            ctx.strokeStyle = hexAlpha(T.ink, 0.32);
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(450, 528, 36, time * 2.5, time * 2.5 + Math.PI * 1.4);
            ctx.stroke();
            ctx.fillStyle = hexAlpha(T.ink, 0.55);
            ctx.font = '500 14px "IBM Plex Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('LOADING 3D MUSEUM SCAN…', 450, 592);
            ctx.restore();
          } else {
            const isThumb = ctx.canvas.width < 600;
            const glSize = isThumb ? 400 : 820;
            const glCanvas = r.renderFrame(glSize, glSize, orbitState || sceneApi.defaultOrbit(time), isThumb);
            ctx.save();
            ctx.beginPath();
            ctx.rect(40, 118, 820, 820);
            ctx.clip();
            ctx.drawImage(glCanvas, 40, 118, 820, 820);
            ctx.restore();

            ctx.strokeStyle = hexAlpha(T.hair, 0.42);
            ctx.lineWidth = 1.0;
            ctx.strokeRect(40, 118, 820, 820);
          }

          cap(ctx, T, 'A', `${(meta.common || meta.latin).toUpperCase()} · ${activeStyleLabel} · DRAG TO ORBIT`, 44, 964);
          drawFooter(ctx, T, meta.latin, meta.equationShort || meta.language || 'Three.js WebGL2 Museum 3D', meta.sources || '');
        },
        dispose() {
          if (autoStyler) {
            autoStyler.dispose();
            autoStyler = null;
          }
          if (sceneApi && typeof sceneApi.dispose === 'function') {
            sceneApi.dispose();
          }
          if (rig) {
            rig.dispose();
            rig = null;
            sceneApi = null;
          }
        },
      };
    },
  };
}
