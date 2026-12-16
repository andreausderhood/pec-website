// plate-kit.js — Universal Parametric Asset & Specimen Kit
// Supports dynamic 5-stop color palettes, custom combinations, transparent alpha export,
// chromeless singular-asset isolation, and WebGL dynamic palette uniforms.

import { hexToRgb } from './palettes.js';

export const STAGE_W = 900;
export const STAGE_H = 1200;

// Mutable in-place so every plate importing SCALE / SCALE_RGB / ramp() reflects live palette combinations
export const SCALE = ['#4508B2', '#A421CD', '#EA333A', '#ED6F2D', '#F6C944'];
export const SCALE_RGB = [
  [69, 8, 178],
  [164, 33, 205],
  [234, 51, 58],
  [237, 111, 45],
  [246, 201, 68],
];

const ACTIVE_SURFACE = {
  night: false,
  transparent: false,
  ground: '#F0EDE4',
  card: '#F7F5EE',
  text: '#12183D',
  mute: '#454B6E',
  hair: '#12183D',
  rim: '#12183D',
  chromeless: false,
  showLabels: true,
};

export function applyKitTheme(stops5, groundSpec, chromeless = false, showLabels = true) {
  if (Array.isArray(stops5) && stops5.length === 5) {
    for (let i = 0; i < 5; i++) {
      SCALE[i] = stops5[i];
      SCALE_RGB[i] = hexToRgb(stops5[i]);
    }
  }
  if (groundSpec) {
    ACTIVE_SURFACE.night = !!groundSpec.night;
    ACTIVE_SURFACE.transparent = !!groundSpec.transparent;
    ACTIVE_SURFACE.ground = groundSpec.bg;
    ACTIVE_SURFACE.card = groundSpec.card;
    ACTIVE_SURFACE.text = groundSpec.text;
    ACTIVE_SURFACE.mute = groundSpec.mute;
    ACTIVE_SURFACE.hair = groundSpec.hair;
    ACTIVE_SURFACE.rim = groundSpec.rim;
  }
  ACTIVE_SURFACE.chromeless = chromeless;
  ACTIVE_SURFACE.showLabels = showLabels;
}

export function getTokens(nightOverride) {
  const night = nightOverride !== undefined ? nightOverride : ACTIVE_SURFACE.night;
  const accent = night ? SCALE[4] : SCALE[0];
  return {
    night,
    transparent: ACTIVE_SURFACE.transparent,
    chromeless: ACTIVE_SURFACE.chromeless,
    showLabels: ACTIVE_SURFACE.showLabels,
    ground: ACTIVE_SURFACE.ground,
    card: ACTIVE_SURFACE.transparent ? hexAlpha(ACTIVE_SURFACE.card, 0.14) : ACTIVE_SURFACE.card,
    cardSolid: ACTIVE_SURFACE.card,
    text: ACTIVE_SURFACE.text,
    mute: ACTIVE_SURFACE.mute,
    accent,
    hair: ACTIVE_SURFACE.hair,
    rim: ACTIVE_SURFACE.rim,
    rock: night ? '#4E5563' : '#55586F',
    muted: night ? '#1A2030' : '#E2DED1',
    alert: night ? '#ED6F2D' : '#B04C1E',
    lensLine: night ? SCALE[4] : SCALE[0],
    lensDot: SCALE[2],
    lensCell: SCALE[1],
    lensChar: night ? SCALE[3] : SCALE[2],
    scale: SCALE,
    scaleRgb: SCALE_RGB,
  };
}

export function clearOrFillGround(ctx, T, w = ctx.canvas.width, h = ctx.canvas.height) {
  if (T.transparent) {
    ctx.clearRect(0, 0, w, h);
  } else {
    ctx.fillStyle = T.ground;
    ctx.fillRect(0, 0, w, h);
  }
}

export function ramp(t, alpha = 1) {
  const safeT = Number.isFinite(t) ? t : 0.5;
  const c = Math.max(0, Math.min(1, safeT)) * (SCALE_RGB.length - 1);
  const i = Math.min(Math.floor(c), SCALE_RGB.length - 2);
  const f = c - i;
  const a = SCALE_RGB[i], b = SCALE_RGB[i + 1];
  const r = Math.round(a[0] + (b[0] - a[0]) * f);
  const g = Math.round(a[1] + (b[1] - a[1]) * f);
  const bl = Math.round(a[2] + (b[2] - a[2]) * f);
  return alpha >= 1 ? `rgb(${r},${g},${bl})` : `rgba(${r},${g},${bl},${alpha})`;
}

export function rampRgb(t) {
  const safeT = Number.isFinite(t) ? t : 0.5;
  const c = Math.max(0, Math.min(1, safeT)) * (SCALE_RGB.length - 1);
  const i = Math.min(Math.floor(c), SCALE_RGB.length - 2);
  const f = c - i;
  const a = SCALE_RGB[i], b = SCALE_RGB[i + 1];
  return [
    a[0] + (b[0] - a[0]) * f,
    a[1] + (b[1] - a[1]) * f,
    a[2] + (b[2] - a[2]) * f,
  ];
}

export function hexAlpha(hex, a) {
  if (!hex || hex[0] !== '#') return hex;
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

export function lerp(a, b, t) { return a + (b - a) * t; }
export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
export function smooth01(a, b, v) {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

export function createRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createNoise2D(seed) {
  const rng = createRng(seed);
  const p = new Uint8Array(512);
  const perm = new Uint8Array(256);
  for (let i = 0; i < 256; i++) perm[i] = i;
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = perm[i]; perm[i] = perm[j]; perm[j] = tmp;
  }
  for (let i = 0; i < 512; i++) p[i] = perm[i & 255];
  const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
  const grad = (h, x, y) => {
    const u = (h & 1) ? -x : x;
    const v = (h & 2) ? -y : y;
    return u + v;
  };
  return function noise(x, y) {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255;
    x -= Math.floor(x); y -= Math.floor(y);
    const u = fade(x), v = fade(y);
    const A = p[X] + Y, B = p[X + 1] + Y;
    const res = lerp(
      lerp(grad(p[A], x, y), grad(p[B], x - 1, y), u),
      lerp(grad(p[A + 1], x, y - 1), grad(p[B + 1], x - 1, y - 1), u),
      v
    );
    return 0.5 + 0.5 * res;
  };
}

export function fbm2D(noise, x, y, octaves = 4) {
  let v = 0, amp = 0.5, freq = 1;
  for (let i = 0; i < octaves; i++) {
    v += amp * noise(x * freq, y * freq);
    freq *= 2.02;
    amp *= 0.5;
  }
  return v;
}

// ---------------------------------------------------------------------------
// Specimen & Chromeless Asset Drafting Primitives
// ---------------------------------------------------------------------------
export function put(ctx, text, x, y, sz, color, align = 'left', italic = false) {
  if (ACTIVE_SURFACE.chromeless && !ACTIVE_SURFACE.showLabels) return;
  ctx.save();
  const family = sz >= 16
    ? '"Potentials Text", "Potentials Mono", system-ui, sans-serif'
    : '"Potentials Mono", ui-monospace, monospace';
  const weight = sz >= 16 ? '600' : '400';
  ctx.font = `${italic ? 'italic ' : ''}${weight} ${sz}px ${family}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function cap(ctx, T, num, what, x, y) {
  if (T.chromeless) return;
  put(ctx, `FIG. ${num}`, x, y, 10.5, T.accent, 'left', false);
  put(ctx, what, x + 46, y, 10.5, T.mute, 'left', false);
}

export function tag(ctx, T, text, x, y) {
  if (T.chromeless && !T.showLabels) return;
  ctx.save();
  ctx.font = `400 9.5px "Potentials Mono", ui-monospace, monospace`;
  const w = ctx.measureText(text).width + 10;
  ctx.fillStyle = T.transparent ? hexAlpha(T.cardSolid, 0.82) : hexAlpha(T.ground, 0.92);
  ctx.fillRect(x - w / 2, y - 9.5, w, 13);
  ctx.strokeStyle = hexAlpha(T.rim, 0.35);
  ctx.lineWidth = 0.6;
  ctx.strokeRect(x - w / 2, y - 9.5, w, 13);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = T.text;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function cornerMarks(ctx, T) {
  if (T.chromeless) return;
  const m = 22, e = 12;
  ctx.save();
  ctx.strokeStyle = hexAlpha(T.mute, 0.72);
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(m, m); ctx.lineTo(m + e, m);
  ctx.moveTo(m, m); ctx.lineTo(m, m + e);
  ctx.moveTo(STAGE_W - m, m); ctx.lineTo(STAGE_W - m - e, m);
  ctx.moveTo(STAGE_W - m, m); ctx.lineTo(STAGE_W - m, m + e);
  ctx.moveTo(m, STAGE_H - m); ctx.lineTo(m + e, STAGE_H - m);
  ctx.moveTo(m, STAGE_H - m); ctx.lineTo(m, STAGE_H - m - e);
  ctx.moveTo(STAGE_W - m, STAGE_H - m); ctx.lineTo(STAGE_W - m - e, STAGE_H - m);
  ctx.moveTo(STAGE_W - m, STAGE_H - m); ctx.lineTo(STAGE_W - m, STAGE_H - m - e);
  ctx.moveTo(STAGE_W / 2 - 5, m); ctx.lineTo(STAGE_W / 2 + 5, m);
  ctx.moveTo(STAGE_W / 2, m - 4); ctx.lineTo(STAGE_W / 2, m + 4);
  ctx.moveTo(STAGE_W / 2 - 5, STAGE_H - m); ctx.lineTo(STAGE_W / 2 + 5, STAGE_H - m);
  ctx.moveTo(m, STAGE_H / 2 - 5); ctx.lineTo(m, STAGE_H / 2 + 5);
  ctx.moveTo(STAGE_W - m, STAGE_H / 2 - 5); ctx.lineTo(STAGE_W - m, STAGE_H / 2 + 5);
  ctx.stroke();
  ctx.restore();
}

export function drawHeader(ctx, T, roman, domainTag) {
  if (T.chromeless) return;
  cornerMarks(ctx, T);
  put(ctx, 'NATURE / CODE ASSET ATLAS', 40, 56, 10.5, T.mute, 'left');
  if (domainTag) put(ctx, domainTag, STAGE_W / 2, 56, 10, T.mute, 'center');
  put(ctx, `SPECIMEN ${roman}`, STAGE_W - 40, 56, 11, T.text, 'right');

  ctx.save();
  ctx.strokeStyle = hexAlpha(T.hair, T.night ? 0.85 : 0.75);
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(40, 68);
  ctx.lineTo(STAGE_W - 40, 68);
  ctx.stroke();

  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = SCALE[i];
    ctx.fillRect(STAGE_W - 40 - (5 - i) * 14, 71, 13, 3);
  }
  ctx.restore();
}

export function drawFooter(ctx, T, latin, paramsLine, disclaimer) {
  if (T.chromeless) return;
  ctx.save();
  ctx.strokeStyle = hexAlpha(T.hair, T.night ? 0.85 : 0.75);
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(40, 1124);
  ctx.lineTo(STAGE_W - 40, 1124);
  ctx.stroke();
  ctx.restore();
  put(ctx, latin, 40, 1150, 17, T.text, 'left', true);
  put(ctx, paramsLine, STAGE_W - 40, 1150, 10.5, T.mute, 'right', false);
  put(ctx, disclaimer, 40, 1170, 10.5, T.mute, 'left', false);
}

export function leader(ctx, T, cx, cy, r, tx, ty) {
  if (T.chromeless) return;
  ctx.save();
  const ang = Math.atan2(ty - cy, tx - cx);
  const sx = cx + Math.cos(ang) * r;
  const sy = cy + Math.sin(ang) * r;
  ctx.strokeStyle = hexAlpha(T.accent, 0.75);
  ctx.lineWidth = 1.0;
  ctx.setLineDash([3, 2.5]);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  const mx = lerp(sx, tx, 0.65);
  ctx.strokeStyle = hexAlpha(T.accent, 0.65);
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(mx, ty);
  ctx.lineTo(tx, ty);
  ctx.stroke();
  ctx.fillStyle = T.accent;
  ctx.beginPath();
  ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function ring(ctx, T, cx, cy, r, fillBg = false) {
  if (T.chromeless) return;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  if (fillBg && !T.transparent) {
    ctx.fillStyle = T.cardSolid;
    ctx.fill();
  }
  ctx.strokeStyle = T.rim;
  ctx.lineWidth = 1.25;
  ctx.stroke();

  if (r >= 78) {
    ctx.strokeStyle = hexAlpha(T.rim, 0.22);
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 3.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = hexAlpha(T.mute, 0.55);
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    for (let k = 0; k < 4; k++) {
      const a = k * (Math.PI / 2);
      ctx.moveTo(cx + Math.cos(a) * (r + 1), cy + Math.sin(a) * (r + 1));
      ctx.lineTo(cx + Math.cos(a) * (r + 6), cy + Math.sin(a) * (r + 6));
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function clipCircle(ctx, cx, cy, r, fn) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  fn();
  ctx.restore();
}

export function drawStageIndicator(ctx, T, cx, y, active) {
  if (!active || T.chromeless) return;
  ctx.save();
  ctx.fillStyle = SCALE[3];
  ctx.beginPath();
  ctx.moveTo(cx - 4.5, y + 12);
  ctx.lineTo(cx + 4.5, y + 12);
  ctx.lineTo(cx, y + 5.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Dynamic GLSL Palette Snippet & WebGL Runner (uploads live palette & ground!)
// ---------------------------------------------------------------------------
export const GLSL_DYNAMIC_PALETTE = `
uniform vec3 u_c0;
uniform vec3 u_c1;
uniform vec3 u_c2;
uniform vec3 u_c3;
uniform vec3 u_c4;
uniform vec3 u_bg;
uniform vec3 u_ink;
uniform float u_alpha;

vec3 potentialsRamp(float t) {
  float x = clamp(t, 0.0, 1.0) * 4.0;
  if (x < 1.0) return mix(u_c0, u_c1, x);
  if (x < 2.0) return mix(u_c1, u_c2, x - 1.0);
  if (x < 3.0) return mix(u_c2, u_c3, x - 2.0);
  return mix(u_c3, u_c4, x - 3.0);
}
`;

const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

export function createShaderCanvas(width, height, fragSrc) {
  const off = document.createElement('canvas');
  off.width = width;
  off.height = height;
  const gl = off.getContext('webgl', { preserveDrawingBuffer: true, antialias: true, alpha: true, premultipliedAlpha: false });
  if (!gl) return null;

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error('GLSL compile error:', gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  };

  const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
  const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) return null;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error('GLSL link error:', gl.getProgramInfoLog(prog));
    return null;
  }

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a_pos');

  const uniforms = {};
  const uNames = [
    'u_time', 'u_res', 'u_seed', 'u_night', 'u_param', 'u_p2', 'u_p3', 'u_mode',
    'u_c0', 'u_c1', 'u_c2', 'u_c3', 'u_c4', 'u_bg', 'u_ink', 'u_alpha'
  ];
  uNames.forEach(n => { uniforms[n] = gl.getUniformLocation(prog, n); });

  return {
    canvas: off,
    render(time, seed, night, param = 0.5, mode = 0, p2 = 0.5, p3 = 0.5) {
      gl.viewport(0, 0, off.width, off.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      if (uniforms.u_time) gl.uniform1f(uniforms.u_time, time);
      if (uniforms.u_res) gl.uniform2f(uniforms.u_res, off.width, off.height);
      if (uniforms.u_seed) gl.uniform1f(uniforms.u_seed, (seed % 1000) * 0.137);
      if (uniforms.u_night) gl.uniform1f(uniforms.u_night, night ? 1.0 : 0.0);
      if (uniforms.u_param) gl.uniform1f(uniforms.u_param, param);
      if (uniforms.u_p2) gl.uniform1f(uniforms.u_p2, p2);
      if (uniforms.u_p3) gl.uniform1f(uniforms.u_p3, p3);
      if (uniforms.u_mode) gl.uniform1f(uniforms.u_mode, mode);

      // Upload live 5-stop palette & surface ground colors [0..1]
      const setV3 = (uLoc, rgb) => {
        if (uLoc) gl.uniform3f(uLoc, rgb[0] / 255, rgb[1] / 255, rgb[2] / 255);
      };
      setV3(uniforms.u_c0, SCALE_RGB[0]);
      setV3(uniforms.u_c1, SCALE_RGB[1]);
      setV3(uniforms.u_c2, SCALE_RGB[2]);
      setV3(uniforms.u_c3, SCALE_RGB[3]);
      setV3(uniforms.u_c4, SCALE_RGB[4]);
      setV3(uniforms.u_bg, hexToRgb(ACTIVE_SURFACE.ground));
      setV3(uniforms.u_ink, hexToRgb(ACTIVE_SURFACE.hair));
      if (uniforms.u_alpha) gl.uniform1f(uniforms.u_alpha, ACTIVE_SURFACE.transparent ? 0.0 : 1.0);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return off;
    },
  };
}
