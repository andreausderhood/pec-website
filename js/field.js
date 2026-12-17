// field.js: the page's one picture. Running code, lit by a parametric field of the Earth.
// Pass 1 computes the field (eight scenes, cross-dissolved) at half resolution.
// Pass 2 draws the code that runs through it, the clearings behind the words, and the lenses.
// A Gray-Scott growth simulation runs beside it for the "growth" scene.
// WebGL2, no libraries. The code you see on the page is this file and its two siblings.

export const SCENES = ['earth', 'dunes', 'phyllotaxis', 'growth', 'glacier', 'forest', 'traffic', 'clouds'];
const SPECIMEN_MODE = 8;

// Every palette is built from the Potentialˢ swatches (Violet, Magenta, Crimson, Vermilion, Gold,
// Sienna, Iris, Navy Ink, Slate Rock, Paper), the same combinations the asset atlas offers.
export const PALETTES = {
  potentials:  ['#4508b2', '#a421cd', '#ea333a', '#ed6f2d', '#f6c944'],
  violetgold:  ['#4508b2', '#7144bf', '#a421cd', '#ed6f2d', '#f6c944'],
  violet:      ['#2c0a78', '#4508b2', '#7144bf', '#a421cd', '#d4c3f5'],
  crimsongold: ['#b04c1e', '#ea333a', '#ed6f2d', '#f6c944', '#f0ede4'],
  crimson:     ['#8a1624', '#ea333a', '#ed6f2d', '#f6c944', '#f6c944'],
  paper:       ['#4508b2', '#55586f', '#7144bf', '#c8c4b8', '#f0ede4'],
};
export const PALETTE_NAMES = {
  potentials: 'Full scale', violetgold: 'Violet to gold', violet: 'Violet',
  crimsongold: 'Crimson to gold', crimson: 'Crimson', paper: 'Paper and violet',
};
export const SCENE_PALETTE = {
  earth: 'violetgold', dunes: 'crimsongold', phyllotaxis: 'potentials', growth: 'crimson',
  glacier: 'paper', forest: 'violet', traffic: 'crimsongold', clouds: 'paper',
};

const NOISE = `
float h1(float n){ return fract(sin(n)*43758.5453123); }
float h2(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
vec2 h22(vec2 p){ float n = h2(p); return vec2(n, h2(p+n+17.1)); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(h2(i), h2(i+vec2(1,0)), u.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), u.x), u.y);
}
float fbm(vec2 p){ float a = 0.5, s = 0.0; for(int i=0;i<5;i++){ s += a*vnoise(p); p = p*2.03+vec2(11.7,3.1); a *= 0.5; } return s; }
float h3(vec3 p){ p = fract(p*0.3183099+0.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vnoise3(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x), mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x), mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y), f.z);
}
float fbm3(vec3 p){ float a = 0.5, s = 0.0; for(int i=0;i<5;i++){ s += a*vnoise3(p); p *= 2.02; a *= 0.5; } return s; }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
`;

const VERT = `#version 300 es
in vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FIELD = `#version 300 es
precision highp float;
uniform vec2 uRes, uSize;
uniform float uTime, uMix, uPhi, uTurns, uFlow, uScale;
uniform int uModeA, uModeB;
uniform vec2 uFocusA, uFocusB;
uniform sampler2D uRD, uSpecA, uSpecB;
out vec4 o;
${NOISE}
vec2 gUv;

// The signet: one spiral band wound around the Earth, its circles drifting right as they grow.
vec2 earth(vec2 p){
  float R = 1.2*uScale;
  const float k = 0.48;
  vec2 q = p/R + vec2(k*0.5, 0.0);
  float s = (-k*q.x + sqrt(k*k*q.x*q.x + (1.0-k*k)*dot(q,q))) / (1.0-k*k);
  float core = 0.29;
  if (s < core) {
    vec2 e = q/core; float r2 = dot(e,e);
    float z = sqrt(max(0.0, 1.0-r2));
    vec3 n = vec3(e, z);
    n.xz = rot(uTime*0.035)*n.xz;
    float land = smoothstep(0.50, 0.53, fbm3(n*2.1+vec3(4.0,1.0,2.0)));
    float limb = smoothstep(1.0, 0.86, sqrt(r2));
    return vec2((0.1 + 0.85*land)*limb, 0.2 + 0.75*land);
  }
  if (s < core+0.04 || s > 1.0) return vec2(0.0, s);
  float ang = atan(q.y, q.x - k*s);
  // the spiral breathes: from a few arms to many and back, so the planet's rings expand outward
  float grow = 0.5 - 0.5*cos(uTime*0.16);
  float turns = uTurns*mix(0.22, 1.7, grow*grow*(3.0 - 2.0*grow));
  float band = fract(s*turns - ang/6.2831853 - uTime*uFlow*0.025);
  float w = 0.46 - 0.18*s;
  float stripe = smoothstep(0.0, 0.035, band) - smoothstep(w, w+0.035, band);
  return vec2(stripe*(1.0 - smoothstep(0.97, 1.0, s)), 0.42 + s*0.55);
}

// Aerial dunes and canyon rims, crossing slowly underneath.
vec2 dunes(vec2 p){
  vec2 w = p*1.3*uScale + vec2(uTime*0.012*uFlow, 0.0);
  w += 0.55*vec2(fbm(w*0.9 + uTime*0.004), fbm(w*0.9 + 7.3));
  float h = fbm(w*1.25);
  float t = h*uTurns*1.1 + p.x*0.4;
  float r = abs(fract(t) - 0.5)*2.0;
  float ridge = 1.0 - smoothstep(0.0, 0.22, r);
  float sun = smoothstep(0.42, 0.72, h);
  return vec2(clamp(ridge*0.85 + sun*0.35, 0.0, 1.0), h);
}

// Seeds at the divergence angle; a wave of breath runs out from the centre.
vec2 phyllo(vec2 p){
  float c = 0.043*uScale;
  vec2 q = rot(uTime*0.015*uFlow)*p;
  float r = length(q);
  if (r > 1.3) return vec2(0.0);
  float n0 = (r/c)*(r/c);
  float span = 4.0*r/c + 3.0;
  int lo = int(max(1.0, floor(n0 - span)));
  int hi = int(n0 + span);
  float phi = radians(uPhi);
  float best = 1e5, bn = 0.0;
  for (int n = lo; n <= hi; n++) {
    float fn = float(n); float a = fn*phi;
    vec2 s = c*sqrt(fn)*vec2(cos(a), sin(a));
    float d = distance(q, s);
    if (d < best) { best = d; bn = fn; }
  }
  float rad = c*0.5*(0.6 + 0.4*sin(uTime*0.9*uFlow - sqrt(bn)*0.9));
  float v = 1.0 - smoothstep(rad*0.7, rad, best);
  return vec2(v*(1.0 - smoothstep(1.1, 1.3, r)), fract(sqrt(bn)*0.11));
}

vec2 growth(vec2 p){
  vec2 s = texture(uRD, gUv).rg;
  return vec2(smoothstep(0.16, 0.34, s.g), s.g*2.2);
}

// A glacier: contour lines, and an ice field whose edge withdraws, cycle after cycle.
vec2 glacier(vec2 p){
  vec2 w = p*1.05*uScale + vec2(0.0, uTime*0.003);
  float h = fbm(w*1.35) + 0.35 - p.y*0.22;
  float t = h*uTurns*1.3;
  float iso = abs(fract(t) - 0.5)*2.0;
  float line = 1.0 - smoothstep(0.0, 0.16, iso);
  float edge = 0.48 + 0.24*fract(uTime*uFlow*0.006);
  float ice = smoothstep(edge, edge+0.015, h);
  return vec2(max(line*0.8, ice*(0.45 + 0.45*line)), h);
}

// Tree crowns, seen from above.
vec2 forest(vec2 p){
  vec2 w = p*4.2*uScale;
  vec2 g = floor(w), f = fract(w);
  float F1 = 9.0; vec2 id = vec2(0.0);
  for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++) {
    vec2 b = vec2(x,y); vec2 o = h22(g+b);
    o = 0.5 + 0.38*sin(uTime*0.12*uFlow + 6.2831*o);
    float d = length(b + o - f);
    if (d < F1) { F1 = d; id = g+b; }
  }
  float crown = 1.0 - smoothstep(0.28, 0.5, F1);
  float rings = step(0.5, fract(F1*7.0 - uTime*0.05));
  float v = crown*(0.55 + 0.35*rings)*(0.6 + 0.4*h2(id));
  return vec2(v, h2(id));
}

// Night traffic in time-lapse: lanes of light, white one way, red the other.
vec2 traffic(vec2 p){
  float lanes = 44.0*uScale;
  float y = p.y*lanes*0.5 + 0.5*sin(p.x*0.7);
  float li = floor(y), lf = fract(y);
  float dir = mod(li, 2.0) < 1.0 ? 1.0 : -1.0;
  float sp = (0.6 + h1(li*7.13)*1.6)*dir;
  float x = p.x*1.3 + uTime*uFlow*sp*0.9 + h1(li)*40.0;
  float cell = floor(x), cf = fract(x);
  float on = step(0.3, h2(vec2(cell, li)));
  float len = 0.45 + 0.5*h2(vec2(cell+3.1, li));
  float head = dir > 0.0 ? cf/len : (len - cf)/len;
  float s = on*step(cf, len)*(0.15 + 0.85*pow(clamp(head, 0.0, 1.0), 3.0));
  float lane = smoothstep(0.25, 0.42, lf)*smoothstep(0.75, 0.58, lf);
  return vec2(s*lane, dir > 0.0 ? 0.85 : 0.08);
}

// Clouds pouring like water.
vec2 clouds(vec2 p){
  vec2 w = p*1.15*uScale;
  float t = uTime*uFlow*0.035;
  float d = fbm(w + vec2(t, 0.0) + 0.6*vec2(fbm(w*1.8 - vec2(t*1.4, 0.0)), fbm(w*1.8 + 5.2)));
  return vec2(smoothstep(0.46, 0.74, d), d);
}

// A plate from the asset atlas, drawn in greys: brightness is its place on the colour scale.
vec2 specimen(sampler2D t, vec2 p){
  float vh = uRes.y/(0.5*min(uRes.x, uRes.y));
  float h = vh*1.04*uScale;
  vec2 uv = vec2(p.x/(h*0.75) + 0.5, 0.5 - p.y/h);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec2(0.0);
  // fine lines would vanish in the dot screen: a blurred, brightened copy gives them body
  float l0 = textureLod(t, uv, 0.0).r, l2 = textureLod(t, uv, 2.5).r;
  float l = max(l0, min(1.0, l2*2.6));
  vec2 e = smoothstep(vec2(0.0), vec2(0.2), uv)*smoothstep(vec2(1.0), vec2(0.8), uv);
  return vec2(smoothstep(0.04, 0.5, l)*e.x*e.y, clamp((l - 0.2)/0.8, 0.0, 1.0));
}

vec2 scene(int m, vec2 p, int slot){
  if (m == 8) return slot == 0 ? specimen(uSpecA, p) : specimen(uSpecB, p);
  if (m == 0) return earth(p);
  if (m == 1) return dunes(p);
  if (m == 2) return phyllo(p);
  if (m == 3) return growth(p);
  if (m == 4) return glacier(p);
  if (m == 5) return forest(p);
  if (m == 6) return traffic(p);
  return clouds(p);
}

void main(){
  gUv = gl_FragCoord.xy/uSize;
  vec2 px = gUv*uRes;
  vec2 p = (px - 0.5*uRes)/(0.5*min(uRes.x, uRes.y));
  vec2 b = scene(uModeB, p - uFocusB, 1);
  vec2 r = b;
  if (uMix < 0.999) {
    vec2 a = scene(uModeA, p - uFocusA, 0);
    // the new picture develops dot by dot from its centre: every dot of the screen samples one point here,
    // so a per-pixel threshold gives each dot its own moment; distance from the new focus orders them outward
    float h = fract(sin(dot(floor(px), vec2(12.9898, 78.233)))*43758.5453);
    float n = 0.62*clamp(length(p - uFocusB)/1.9, 0.0, 1.0) + 0.38*h;
    float m = smoothstep(n - 0.05, n + 0.05, uMix*1.12 - 0.04);
    r = mix(a, b, m);
  }
  o = vec4(r, 0.0, 1.0);
}`;

const RD = `#version 300 es
precision highp float;
uniform sampler2D uState;
uniform vec2 uSize;
uniform float uF, uK;
uniform vec4 uSeed;
uniform int uInit;
out vec4 o;
${NOISE}
void main(){
  vec2 uv = gl_FragCoord.xy/uSize;
  if (uInit == 1) {
    vec2 c = floor(gl_FragCoord.xy/9.0);
    float b = step(0.93, h2(c));
    o = vec4(1.0 - 0.5*b, 0.25*b, 0.0, 1.0); return;   // the classic seed: half fed, a quarter grown
  }
  vec2 t = 1.0/uSize;
  vec2 c = texture(uState, uv).rg;
  vec2 l = -c
    + 0.2*(texture(uState, uv+vec2(t.x,0)).rg + texture(uState, uv-vec2(t.x,0)).rg
         + texture(uState, uv+vec2(0,t.y)).rg + texture(uState, uv-vec2(0,t.y)).rg)
    + 0.05*(texture(uState, uv+t).rg + texture(uState, uv-t).rg
          + texture(uState, uv+vec2(t.x,-t.y)).rg + texture(uState, uv+vec2(-t.x,t.y)).rg);
  float a = c.r, b = c.g, abb = a*b*b;
  a += 1.0*l.r - abb + uF*(1.0-a);
  b += 0.5*l.g + abb - (uK+uF)*b;
  if (uSeed.w > 0.0) {
    vec2 d = (gl_FragCoord.xy - uSeed.xy);
    if (dot(d,d) < uSeed.z*uSeed.z) b = 0.9;
  }
  o = vec4(clamp(a,0.0,1.0), clamp(b,0.0,1.0), 0.0, 1.0);
}`;

// Living matter on the dot screen (the Contact page): one cell per dot of the 5 px screen, Conway's rule
// with an age, so every cell grows old and dies (entropy) instead of settling forever, and an afterglow
// as it goes. Sown where a hand moves, and now and then on its own. r alive, g age, b afterglow.
const LIFE = `#version 300 es
precision highp float;
uniform sampler2D uState;
uniform vec2 uSize;
uniform vec4 uSeed;      // x, y (cells), radius (cells), density
uniform float uRand;
out vec4 o;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uRand)*43758.5453); }
void main(){
  ivec2 c = ivec2(gl_FragCoord.xy), sz = ivec2(uSize);
  vec4 s = texelFetch(uState, c, 0);
  int n = 0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    if (i == 0 && j == 0) continue;
    n += texelFetch(uState, (c + ivec2(i, j) + sz) % sz, 0).r > 0.5 ? 1 : 0;
  }
  bool alive = s.r > 0.5;
  float age = s.g, glow = s.b*0.82;
  bool next = alive ? (n == 2 || n == 3) : (n == 3);
  if (alive && next) { age += 1.0/40.0; if (age >= 0.99) next = false; }
  if (!alive && next) age = 0.0;
  if (alive && !next) glow = 1.0;
  vec2 d = gl_FragCoord.xy - uSeed.xy;
  if (uSeed.z > 0.0 && dot(d, d) < uSeed.z*uSeed.z && hash(gl_FragCoord.xy) < uSeed.w) { next = true; age = 0.0; }
  o = vec4(next ? 1.0 : 0.0, next ? age : 0.0, next ? 0.0 : glow, 1.0);
}`;

// The section's title grows here: the same Gray-Scott growth, confined to the letters of one word.
// Its grid is the word's box on screen, a little over a point to a cell, so the growth moves with the word.
const TRD = `#version 300 es
precision highp float;
uniform sampler2D uState, uMask;
uniform vec2 uSize;
uniform float uF, uK, uSeedN;
uniform int uInit;
out vec4 o;
${NOISE}
void main(){
  vec2 uv = gl_FragCoord.xy/uSize;
  float m = smoothstep(0.25, 0.75, texture(uMask, uv).r);
  if (uInit == 1) {
    float b = step(0.8, h2(floor(gl_FragCoord.xy/7.0) + uSeedN))*step(0.9, m);
    o = vec4(1.0 - 0.5*b, 0.25*b, 0.0, 1.0); return;
  }
  vec2 t = 1.0/uSize;
  vec2 c = texture(uState, uv).rg;
  vec2 l = -c
    + 0.2*(texture(uState, uv+vec2(t.x,0)).rg + texture(uState, uv-vec2(t.x,0)).rg
         + texture(uState, uv+vec2(0,t.y)).rg + texture(uState, uv-vec2(0,t.y)).rg)
    + 0.05*(texture(uState, uv+t).rg + texture(uState, uv-t).rg
          + texture(uState, uv+vec2(t.x,-t.y)).rg + texture(uState, uv+vec2(-t.x,t.y)).rg);
  float a = c.r, b = c.g, abb = a*b*b;
  a += 1.0*l.r - abb + uF*(1.0-a);
  b += 0.5*l.g + abb - (uK+uF)*b;
  b *= m;                                  // nothing grows outside the letters
  o = vec4(clamp(a,0.0,1.0), clamp(b,0.0,1.0), 0.0, 1.0);
}`;

const SCREEN = `#version 300 es
precision highp float;
uniform sampler2D uCode, uField;
uniform vec2 uRes;
uniform float uTime, uDpr, uPulse, uBeat;
uniform float uPaneW, uCodeH, uCellH;
uniform vec4 uSpeed, uCursor;
uniform vec4 uRects[6];
uniform int uRectN;
uniform vec4 uLens[3];
uniform vec4 uLensP[3];
uniform vec3 uPal[5];
uniform vec3 uInk, uBg, uAccent;
uniform float uDay;           // 0 night, 1 day, all at once (the saved mode, reduced motion)
uniform vec4 uFront;          // the eclipse's daylight front: centre x, y (device px), radius, width of its edge
uniform float uDim;           // 0 to 1: the night darkening as the Earth covers the Sun
uniform vec3 uPaper;
uniform sampler2D uEarth, uLights;
uniform vec4 uGlobe;          // centre x, y, radius (device px), visibility
uniform float uSpin;
uniform vec4 uGlitch;         // band centre y, half height, shift, strength
uniform float uGlitchSeed;
uniform sampler2D uTitle, uTitleMask, uSym, uLife;
uniform float uLifeA;          // how much of the living matter shows
uniform float uCellW;
uniform vec4 uTitleR;         // the title's box: left, bottom, right, top (device px)
uniform float uTitleA;        // how much of it shows
uniform float uTitleE;        // its entropy: 0 whole, 1 fallen apart into loose dots
uniform vec3 uPtr;            // the pointer: x, y (device px), how hard it stirs
out vec4 o;
${NOISE}

vec3 ramp(float h){
  h = clamp(h, 0.0, 1.0)*4.0;
  int i = int(min(floor(h), 3.0));
  return mix(uPal[i], uPal[i+1], h - float(i));
}

// the palette in motion: slow waves carry the colours across the picture, so the scale itself drifts
vec3 rampM(float h, vec2 px){
  vec2 q = px/(uDpr*420.0);
  float w = 0.22*sin(uTime*0.23 + q.x*2.1 + q.y*1.3) + 0.14*sin(uTime*0.17 - q.y*2.7 + q.x*0.8);
  float t = mod(h + w + 2.0, 2.0);
  return ramp(t > 1.0 ? 2.0 - t : t);
}

// code ink at a device pixel, and whether that row is the one being "typed"
vec2 codeAt(vec2 px){
  float yTop = uRes.y - 1.0 - px.y;
  int pane = int(px.x/uPaneW) % 4;
  float off = floor(uTime*uSpeed[pane]*uDpr);
  float ty = mod(yTop + off, uCodeH);
  ivec2 tc = ivec2(int(clamp(px.x, 0.0, uRes.x-1.0)), int(ty));
  float ink = texelFetch(uCode, tc, 0).a;
  float row = floor(ty/uCellH);
  return vec2(ink, row == uCursor[pane] ? 1.0 : 0.0);
}

// the code as the title sees it: per character cell, the first of a few lines (5 rows apart) that has a glyph there
float cellInk(float rowTop, float x0){
  float n = 0.0;
  for (int j = 0; j < 3; j++) for (int i = 0; i < 2; i++) {
    vec2 q = vec2(x0 + uCellW*(0.25 + 0.25*float(j)), rowTop + uCellH*(0.3 + 0.22*float(i)));
    n += texelFetch(uCode, ivec2(clamp(q, vec2(0.0), uRes - 1.0)), 0).a;
  }
  return n;
}
float codeTitle(vec2 px){
  float yTop = uRes.y - 1.0 - px.y;
  int pane = int(px.x/uPaneW) % 4;
  float off = floor(uTime*uSpeed[pane]*uDpr);
  float ty = mod(yTop + off, uCodeH);
  float rowTop = floor(ty/uCellH)*uCellH, fy = ty - rowTop;
  float paneX = floor(px.x/uPaneW)*uPaneW;
  float x0 = paneX + floor((px.x - paneX)/uCellW)*uCellW;
  for (int k = 0; k < 8; k++) {
    float rt = mod(rowTop + float(k*3)*uCellH, uCodeH - uCellH);
    if (cellInk(rt, x0) > 0.4) return texelFetch(uCode, ivec2(int(clamp(px.x, 0.0, uRes.x-1.0)), int(rt + fy)), 0).a;
  }
  return 0.0;
}

vec2 fieldAt(vec2 px){ return texture(uField, px/uRes).rg; }

// the title at a device pixel: the letters lift the code a little, their growth lifts it more
float titleAt(vec2 p){
  if (uTitleA < 0.002) return 0.0;
  vec2 uv = vec2((p.x - uTitleR.x)/(uTitleR.z - uTitleR.x), (uTitleR.w - p.y)/(uTitleR.w - uTitleR.y));
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return 0.0;
  float m = texture(uTitleMask, uv).r;
  float b = texture(uTitle, uv).g;
  return uTitleA*m*(0.85 + 0.15*smoothstep(0.1, 0.3, b));
}

// 1 inside the title's box (with a soft edge), 0 outside: the code between the letters runs quieter there
float titleBox(vec2 p){
  if (uTitleA < 0.002) return 0.0;
  vec2 e = vec2(min(p.x - uTitleR.x, uTitleR.z - p.x), min(p.y - uTitleR.y, uTitleR.w - p.y));
  float s = 36.0*uDpr;
  return uTitleA*smoothstep(-s, s, e.x)*smoothstep(-s, s, e.y);
}

vec3 lensContent(int mode, vec2 c, vec2 rel, float zoom){
  float g = 7.0*uDpr;
  vec3 bg = uBg*0.55;
  if (mode == 0) {                      // dots
    vec2 cc = (floor(rel/g) + 0.5)*g;
    vec2 f = fieldAt(c + cc/zoom);
    float r = g*0.5*(0.14 + 0.86*sqrt(f.x));
    float d = 1.0 - smoothstep(r - uDpr, r + 0.5*uDpr, length(rel - cc));
    return mix(bg, mix(uInk*0.35, ramp(f.y), smoothstep(0.1, 0.5, f.x)), d);
  }
  if (mode == 1) {                      // contour lines
    vec2 f = fieldAt(c + rel/zoom);
    float t = (f.x*0.6 + f.y)*9.0 - uTime*0.08;
    float dl = min(fract(t), 1.0 - fract(t));
    float line = 1.0 - smoothstep(0.0, 1.4*fwidth(t), dl);
    float t2 = f.y*16.0;
    float d2 = min(fract(t2), 1.0 - fract(t2));
    float l2 = 1.0 - smoothstep(0.0, 1.2*fwidth(t2), d2);
    return bg + ramp(f.y)*line*(0.5 + f.x) + uInk*0.22*l2 + ramp(f.y)*f.x*0.18;
  }
  if (mode == 2) {                      // cells
    vec2 w = rel/(15.0*uDpr);
    vec2 gi = floor(w), gf = fract(w);
    float F1 = 9.0, F2 = 9.0; vec2 site = vec2(0.0);
    for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++) {
      vec2 b = vec2(x,y); vec2 o2 = h22(gi+b);
      o2 = 0.5 + 0.4*sin(uTime*0.4 + 6.2831*o2);
      float d = length(b + o2 - gf);
      if (d < F1) { F2 = F1; F1 = d; site = (gi + b + o2)*15.0*uDpr; }
      else if (d < F2) { F2 = d; }
    }
    vec2 f = fieldAt(c + site/zoom);
    float edge = smoothstep(0.03, 0.1, F2 - F1);
    return mix(bg, ramp(f.y)*(0.25 + 0.75*f.x), edge);
  }
  vec2 m = codeAt(c + rel/zoom);        // code, magnified
  vec2 f = fieldAt(c + rel/zoom);
  float lit = smoothstep(0.25, 0.6, f.x);
  return bg + mix(uInk*0.25, ramp(f.y), lit)*m.x*(0.35 + 0.65*lit) + uAccent*m.y*m.x*0.6;
}

// The planet, drawn like everything else: a dot screen and the code that runs behind the page.
// planetAt gives, for one point on the disc: tone (dot size), hue on the palette, cloud, city.
vec4 planetAt(vec2 d, float r2){
  float z = sqrt(max(0.0, 1.0 - r2));
  vec3 n = vec3(d, z);
  const float ct = 0.9178, st = 0.3971;                  // 23.4 degrees of axial tilt
  vec3 m = vec3(ct*n.x + st*n.y, -st*n.x + ct*n.y, n.z);
  float lon = atan(m.x, m.z) + uSpin;                     // the branch cut sits on the far side
  float lat = asin(clamp(m.y, -1.0, 1.0));
  vec2 tuv = vec2(lon/6.2831853 + 0.5, 0.5 - lat/3.1415927);
  // one map texel per dot at most: an explicit level, because a dot's own coordinate has no slope
  float lod = max(0.0, log2(4096.0*5.0*uDpr/(6.2831853*uGlobe.z*max(z, 0.25))));
  vec3 e = textureLod(uEarth, tuv, lod).rgb;              // r height, g land, b clouds
  float cl = textureLod(uEarth, tuv + vec2(uTime*0.0016, 0.0), lod).b;
  float city = textureLod(uLights, tuv, lod).r;
  vec3 L = normalize(vec3(-0.62, 0.34, 0.71));
  float dif = dot(n, L);
  float day = smoothstep(-0.15, 0.3, dif);
  float light = 0.1 + 0.9*max(dif, 0.0);
  float land = smoothstep(0.35, 0.65, e.g);
  float h = clamp(e.r*1.5, 0.0, 1.0);
  float tone = mix(0.07, 0.42 + 0.58*h, land)*light;
  float c = smoothstep(0.32, 0.85, cl)*0.8;
  tone = mix(tone, 0.75*light, c);
  float cty = city*(1.0 - day)*(1.0 - c);
  tone = max(tone, cty*0.9);
  float rim = pow(1.0 - z, 2.6)*(0.25 + 0.75*day);       // the air at the edge
  tone = max(tone, rim*0.55);
  float hue = mix(0.12, 0.45 + 0.55*h, land);
  return vec4(tone, hue, c, cty);
}

void main(){
  vec2 px = gl_FragCoord.xy;

  // a glitch: a band of rows tears sideways for a moment, the code inside it jumps
  vec2 cpx = px; float gl = 0.0, gr = 0.0;
  if (uGlitch.w > 0.0 && abs(px.y - uGlitch.x) < uGlitch.y) {
    gr = h2(vec2(floor(px.y/(7.0*uDpr)) + uGlitchSeed, floor(px.x/(110.0*uDpr))));
    gl = uGlitch.w*step(0.18, gr);
    cpx.x += gl*uGlitch.z*(gr - 0.5)*2.0;
    if (gr > 0.82) cpx.y += gl*floor(gr*9.0)*23.0*uDpr;
  }
  vec2 f = fieldAt(px);
  vec2 code = codeAt(cpx);

  float clr = 1.0;
  for (int i = 0; i < 6; i++) {
    if (i >= uRectN) break;
    vec4 r = uRects[i];
    vec2 c = 0.5*(r.xy + r.zw), hs = 0.5*(r.zw - r.xy);
    vec2 d = abs(px - c) - hs;
    float sd = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
    clr = min(clr, smoothstep(-24.0*uDpr, 70.0*uDpr, sd));
  }

  float lit = smoothstep(0.25, 0.62, f.x);
  float a = code.x*(0.035 + 0.5*lit)*mix(0.35, 1.0, clr);
  vec3 glyph = mix(uInk*0.85, rampM(f.y, px), 0.55*lit);
  if (code.y > 0.5) { a = max(a, code.x*mix(0.08, 0.22, clr)); }
  float g = gl*mix(0.3, 1.0, clr);                        // calmer over the words
  if (g > 0.0) { a = max(a, code.x*0.75*g); glyph = mix(glyph, ramp(fract(gr*3.7)), g); }

  vec2 uv = px/uRes;
  vec3 col = uBg + rampM(f.y, px)*f.x*mix(0.03, 0.07, clr);
  // halftone: the field as a fine screen of dots, the code runs over it
  float pitch = 5.0*uDpr;
  vec2 cc = (floor(px/pitch) + 0.5)*pitch;
  // the pointer is a hand in the matter: near it the picture's dots are pushed outward and some come loose
  vec2 pd = cc - uPtr.xy;
  float rad = 110.0*uDpr;
  float near = uPtr.z*exp(-dot(pd, pd)/(rad*rad));
  float hh = fract(sin(dot(floor(cc/pitch), vec2(41.3, 289.1)))*15731.743);
  vec2 fc = fieldAt(cc - normalize(pd + 0.001)*near*rad*0.32);
  fc.x *= smoothstep(near*0.55 - 0.08, near*0.55 + 0.08, hh);
  // the section's title is set in the dot screen: inside its letters each dot is a little fuller and brighter,
  // in the picture's own colours, so the word is there when you look for it and part of the same screen
  // the title is living matter: it gathers out of loose dots, holds, then falls into entropy and gathers again.
  // Its letters are read through a slow noise that bends them with the picture (the field leans on them a little)
  // and, as entropy rises, scatters them; dots leave the letters one by one, each at its own moment.
  float ent = uTitleE;
  vec2 q = cc/(uDpr*90.0) + vec2(uTime*0.05, -uTime*0.04);
  vec2 bendV = vec2(vnoise(q) - 0.5, vnoise(q + 17.3) - 0.5);
  float entL = max(ent, near*0.85);
  vec2 sc = cc + bendV*uDpr*(5.0 + 70.0*entL*entL) + (fc.x - 0.4)*uDpr*vec2(3.0, -2.0) - normalize(pd + 0.001)*near*rad*0.45;
  float tc = titleAt(sc)*smoothstep(entL - 0.08, entL + 0.08, hh*0.92 + 0.04);
  // no dots of its own: the letters lift the picture's own dots and shift them along the moving palette
  float fx = clamp(fc.x + tc*mix(0.48, 0.22, fc.x), 0.0, 1.0);
  float rr = pitch*0.47*fx;
  float hd = 1.0 - smoothstep(rr - 0.7*uDpr, rr + 0.5*uDpr, length(px - cc));
  col += rampM(fc.y + 0.38*tc, cc)*hd*(0.6*mix(0.25, 1.0, max(clr, 0.85*tc)) + 0.2*tc);
  col = mix(col, glyph, clamp(a, 0.0, 1.0));
  if (g > 0.0) {                                          // colour fringes at the tear
    col.r += codeAt(cpx + vec2(3.0*uDpr, 0.0)).x*g*0.35*uPal[2].r;
    col.b += codeAt(cpx - vec2(3.0*uDpr, 0.0)).x*g*0.35*uPal[0].b;
  }
  if (uGlobe.w > 0.002) {
    vec2 d = (px - uGlobe.xy)/uGlobe.z;
    float rr = length(d);
    float inside = 1.0 - smoothstep(1.0 - 1.4/uGlobe.z, 1.0, rr);
    col = mix(col, uBg, inside*uGlobe.w*0.94);            // the body, dark, so the dots read
    // the planet is set in money: every cell holds one of $ £ ¥ ₿, sized by the tone there,
    // and each cell trades its sign for the next one at its own moment, like a ticker
    float gp = 6.5*uDpr;
    vec2 gcell = floor(px/gp), gc = (gcell + 0.5)*gp;
    // the pointer reaches into the planet as well: its cells are pushed aside and some of them come loose
    vec2 gpd = gc - uPtr.xy;
    float gnear = uPtr.z*exp(-dot(gpd, gpd)/(rad*rad));
    vec2 dc = (gc - normalize(gpd + 0.001)*gnear*rad*0.4 - uGlobe.xy)/uGlobe.z;   // every cell asks the planet at its centre
    float r2c = dot(dc, dc), rc = sqrt(r2c);
    vec4 p = vec4(0.0);
    if (r2c < 1.0) p = planetAt(dc, r2c);
    else if (rc < 1.14) p = vec4(0.3*exp(-(rc - 1.0)*22.0), 0.08, 0.0, 0.0);
    float gh = h2(gcell + 7.3);
    p.x *= smoothstep(gnear*0.6 - 0.08, gnear*0.6 + 0.08, gh);
    if (p.x > 0.004) {
      float sym = mod(floor(uTime*0.4 + gh*9.0) + floor(gh*4.0), 4.0);
      float sz = gp*(0.32 + 1.0*sqrt(clamp(p.x, 0.0, 1.0)));
      vec2 q = vec2((px.x - gc.x)/sz + 0.5, 0.5 - (px.y - gc.y)/sz);
      float pd = 0.0;
      if (q.x > 0.0 && q.y > 0.0 && q.x < 1.0 && q.y < 1.0) pd = texture(uSym, vec2((sym + q.x)*0.25, q.y)).a;
      pd *= 0.2 + 0.95*smoothstep(0.05, 0.55, p.x);        // seas quiet, land and cities bright
      vec3 pc = mix(ramp(p.y), uInk, p.z*0.8);
      pc = mix(pc, uAccent, clamp(p.w*1.6, 0.0, 1.0));
      col += pc*pd*1.3*uGlobe.w;
      // the continents are written in the page's code
      float ca = code.x*smoothstep(0.3, 0.7, p.x)*(1.0 - p.z)*0.35*step(r2c, 1.0);
      col = mix(col, pc, ca*uGlobe.w);
    }
  }
  // living matter: each living cell is a full dot, violet when born, warming to gold as it ages;
  // a cell that has just died leaves a small fading dot. Quieter behind the words.
  if (uLifeA > 0.002) {
    vec4 L = texelFetch(uLife, ivec2(floor(cc/pitch)), 0);
    bool on = L.r > 0.5;
    float lr = pitch*(on ? 0.44 : 0.3*L.b);
    float ld = 1.0 - smoothstep(lr - 0.7*uDpr, lr + 0.5*uDpr, length(px - cc));
    vec3 lc = on ? rampM(0.1 + 0.85*L.g, cc)*1.15 : rampM(0.85, cc)*0.7;
    col = mix(col, lc, ld*uLifeA*mix(0.4, 1.0, clr)*(on ? 1.0 : L.b));
  }
  col *= 1.0 - 0.4*pow(length(uv - 0.5)*1.25, 2.4);

  for (int i = 0; i < 3; i++) {
    vec4 L = uLens[i];
    if (L.w < 0.005) continue;
    float R = L.z;
    vec2 rel = px - L.xy;
    float d = length(rel);
    if (d > R + 40.0*uDpr) continue;
    if (d > R) { col *= 1.0 - 0.55*L.w*smoothstep(R + 40.0*uDpr, R, d); continue; }
    float zoom = uLensP[i].y;
    float e = d/R;
    vec2 rr = rel*(1.0 - 0.2*e*e);
    vec3 lc = lensContent(int(uLensP[i].x), L.xy, rr, zoom);
    float ring = 1.0 - smoothstep(0.0, 1.3*uDpr, abs(d - (R - 1.5*uDpr)));
    float ang = atan(rel.y, rel.x) + uTime*0.04*(i == 1 ? -1.0 : 1.0) + uLensP[i].z;
    float tk = fract(ang/6.2831853*96.0);
    float lg = step(0.9, fract(ang/6.2831853*8.0 + 0.0625)) ;
    float zone = step(R - (lg > 0.5 ? 14.0 : 8.0)*uDpr, d)*step(d, R - 4.0*uDpr);
    float tick = zone*(1.0 - smoothstep(0.06, 0.16, tk));
    float rip = 1.0 - smoothstep(0.0, 2.0*uDpr, abs(d - uBeat*R));
    lc += uInk*(ring*0.6 + tick*0.2);
    col = mix(col, lc, L.w);
  }
  // the eclipse: the night dims as the Earth covers the Sun, then daylight spreads from the toggle,
  // dot by dot on the 5 px screen: each dot turns when the front's edge passes its own random threshold
  vec3 raw = col;
  col = uBg + (col - uBg)*(1.0 - 0.6*uDim);
  vec2 dcell = floor(px/(5.0*uDpr));
  float dh = fract(sin(dot(dcell, vec2(41.31, 289.17)))*43758.5453);
  float reach = clamp((uFront.z - length((dcell + 0.5)*5.0*uDpr - uFront.xy))/max(uFront.w, 1.0), 0.0, 1.0);
  float dayHere = max(uDay, step(dh, reach)*step(0.0001, reach));
  if (dayHere > 0.001) {
    // the style sheet's light mode: each dot printed on paper in its own colour at full strength, by how much light it had
    vec3 e = max(raw - uBg, 0.0);
    float l = max(max(e.r, e.g), e.b);
    vec3 ink = e/max(l, 1e-4);
    float sat = (l - min(min(e.r, e.g), e.b))/max(l, 1e-4);
    ink = mix(vec3(0.071, 0.094, 0.239), ink, smoothstep(0.15, 0.5, sat));   // greys (the code) print in the sheet's ink
    col = mix(col, mix(uPaper, ink, smoothstep(0.01, 0.28, l)), dayHere);
  }
  o = vec4(col, 1.0);
}`;

function hex(c) { const n = parseInt(c.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }

export function createField(canvas, { lines = ['// planet earth corp'], loadSpecimen = null } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const floatRT = !!gl.getExtension('EXT_color_buffer_float');

  function prog(fs) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, 'aPos'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i); const name = info.name.replace(/\[0\]$/, ''); u[name] = gl.getUniformLocation(p, info.name); }
    return { p, u };
  }
  const P = { field: prog(FIELD), screen: prog(SCREEN), rd: floatRT ? prog(RD) : null, trd: floatRT ? prog(TRD) : null, life: prog(LIFE) };

  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  function tex(w, h, { internal = gl.RGBA8, format = gl.RGBA, type = gl.UNSIGNED_BYTE, filter = gl.LINEAR, wrap = gl.CLAMP_TO_EDGE } = {}) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return t;
  }
  function target(w, h, opts) {
    const t = tex(w, h, opts); const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, fb, w, h };
  }

  const S = {
    dayAll: 0, dim: 0, front: [0, 0, 0, 1],
    W: 0, H: 0, dpr: 1, time: 0,
    modeA: 0, modeB: 0, mix: 1, focusA: [0, 0], focusB: [0, 0],
    phi: 137.508, turns: 9, flow: 1, scale: 1, feed: 0.0545, kill: 0.062,
    pal: PALETTES.violetgold.map(hex), palTarget: PALETTES.violetgold.map(hex),
    specA: null, specB: null, specT: 0, specTick: 0,
    spin: 0, globeA: 0, glitch: [0, 0, 0, 0], glitchSeed: 0,
    rects: [], lenses: [], pulse: 0, beat: 0, cursor: [0, 0, 0, 0], rows: 1,
    seed: null, paneW: 1, cellW: 8, cellH: 16, codeH: 1, speeds: [3, 5, 2.5, 6],
    lines,
  };
  let codeTex, fieldRT, rdA, rdB, codeCanvas;

  // the four signs the planet is set in, side by side in one strip, white on clear
  const symTex = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '850 54px "PEC Text", "PEC Text Fallback", system-ui, sans-serif';
    ['$', '£', '¥', '₿'].forEach((ch, i) => x.fillText(ch, i * 64 + 32, 34));
    const t = tex(256, 64);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c);
    return t;
  })();

  // the title: one word, its letters as a mask, and the growth inside them
  const T = { key: '', a: 0, want: 0, wait: 0, e: 1, life: 0, rect: [0, 0, 0, 0], steps: 0, n: 0 };
  let tA = null, tB = null, tMask = null, tCanvas = null;
  function setTitle(spec) {
    if (!P.trd) return;
    if (!spec) { T.want = 0; return; }
    // the word is set as large as its place allows: centred on (cx, cy), at most maxW wide and maxH tall (CSS px)
    const { word, cx, cy, maxW, maxH, family = '"PEC Text", sans-serif', weight = 800, settle = 0 } = spec;
    T.want = 1;
    const key = `${word}|${Math.round(cx)},${Math.round(cy)}|${Math.round(maxW)}x${Math.round(maxH)}`;
    if (key === T.key) return;
    T.key = key;
    // a new title comes after the words: it waits while they decode, then lights up in the code
    T.a = 0; T.wait = spec.delay ?? 0.9; T.life = 0; T.e = 1; T.still = settle > 0;   // reduced motion: the title simply stands
    tCanvas = tCanvas || document.createElement('canvas');
    const mc = tCanvas.getContext('2d');
    mc.font = `${weight} 100px ${family}`;
    if ('letterSpacing' in mc) mc.letterSpacing = '-4px';
    const mm = mc.measureText(word);
    const asc = mm.actualBoundingBoxAscent, desc = mm.actualBoundingBoxDescent;
    const size = 100 * Math.min(maxW / mm.width, maxH / (asc + desc));
    const w = mm.width * size / 100, h = (asc + desc) * size / 100;
    T.rect = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
    const spacing = -0.04 * size, font = `${weight} ${size}px ${family}`;
    const k = 1 / 1.25;                                  // a little over a point to a cell
    const gw = Math.max(8, Math.round(w * k)), gh = Math.max(8, Math.round(h * k));
    for (const t of [tA, tB]) if (t) { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.fb); }
    const o = { internal: gl.RGBA16F, type: gl.HALF_FLOAT };
    tA = target(gw, gh, o); tB = target(gw, gh, o);
    tCanvas.width = gw; tCanvas.height = gh;
    const c = tCanvas.getContext('2d');
    c.fillStyle = '#000'; c.fillRect(0, 0, gw, gh);
    c.fillStyle = '#fff'; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    c.font = font.replace(/[\d.]+px/, `${(size * k).toFixed(2)}px`);
    if ('letterSpacing' in c) c.letterSpacing = `${(spacing * k).toFixed(2)}px`;
    const m = c.measureText(word);
    c.fillText(word, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
    if (tMask) gl.deleteTexture(tMask);
    tMask = tex(gw, gh);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, tCanvas);
    // sow it: a sprinkle of growth inside the letters, a new sprinkle each time
    gl.useProgram(P.trd.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, tA.fb); gl.viewport(0, 0, gw, gh);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tMask); gl.uniform1i(P.trd.u.uMask, 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(P.trd.u.uInit, 1); gl.uniform2f(P.trd.u.uSize, gw, gh); gl.uniform1f(P.trd.u.uSeedN, (T.n++ * 17.31) % 97);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.uniform1i(P.trd.u.uInit, 0);
    T.steps = 0;
    for (let i = 0; i < settle; i++) stepTitle();
  }
  function stepTitle() {
    const u = P.trd.u;
    gl.useProgram(P.trd.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, tB.fb); gl.viewport(0, 0, tB.w, tB.h);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tA.t); gl.uniform1i(u.uState, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tMask); gl.uniform1i(u.uMask, 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform2f(u.uSize, tB.w, tB.h); gl.uniform1f(u.uF, 0.0545); gl.uniform1f(u.uK, 0.062);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    [tA, tB] = [tB, tA];
    T.steps++;
  }

  // the planet: its map and its city lights, loaded after the page shows
  let earthTex = null, lightsTex = null;
  function loadEarth(map, lights) {
    const up = (img) => {
      const t = tex(1, 1, { wrap: gl.REPEAT });
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      const af = gl.getExtension('EXT_texture_filter_anisotropic');
      if (af) gl.texParameterf(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      return t;
    };
    earthTex = up(map); lightsTex = up(lights);
  }

  // where the signet's Earth sits on screen: the core of the spiral in the earth scene
  const EARTH_R = 1.2, EARTH_K = 0.48, EARTH_CORE = 0.29;
  function globeAt(focus) {
    const m = 0.5 * Math.min(S.W, S.H) * S.dpr, R = EARTH_R * S.scale;
    const cx = focus[0] + R * (EARTH_K * EARTH_CORE - EARTH_K * 0.5);
    return [S.W * S.dpr / 2 + cx * m, S.H * S.dpr / 2 + focus[1] * m, EARTH_CORE * R * m];
  }

  // two slots for specimens, so one can dissolve into the next
  const slot = [0, 1].map(() => {
    const c = document.createElement('canvas'); c.width = 900; c.height = 1200;
    return { c, t: tex(1, 1), drawn: null };
  });
  function drawSlot(i, spec) {
    const sl = slot[i];
    if (!spec.draw(sl.c, S.specT)) return;
    gl.bindTexture(gl.TEXTURE_2D, sl.t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, sl.c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    sl.drawn = spec;
  }

  function buildCode() {
    const { W, H, dpr } = S;
    const w = Math.round(W * dpr), h = Math.round(H * dpr);
    codeCanvas = codeCanvas || document.createElement('canvas');
    codeCanvas.width = w; codeCanvas.height = h;
    const ctx = codeCanvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    const fs = Math.round((W < 700 ? 10 : 11.5) * dpr);
    ctx.font = `${fs}px "PEC Mono", "PEC Mono Fallback", ui-monospace, monospace`;
    ctx.textBaseline = 'top';
    const cw = ctx.measureText('0').width;
    const ch = Math.round(fs * 1.42);
    const panes = W > 1180 ? 4 : W > 760 ? 3 : 2;
    const paneW = w / panes;
    const cols = Math.max(8, Math.floor(paneW / cw) - 3);
    const rows = Math.floor(h / ch);
    const L = S.lines;
    for (let pnl = 0; pnl < panes; pnl++) {
      const start = Math.floor((pnl * L.length) / panes + pnl * 13);
      const x0 = Math.round(pnl * paneW + cw);
      for (let r = 0; r < rows; r++) {
        const n = (start + r) % L.length;
        const num = String(n + 1).padStart(4, ' ');
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillText(num, x0, r * ch + 2 * dpr);
        ctx.fillStyle = '#fff';
        ctx.fillText(L[n].slice(0, cols - 6), x0 + cw * 6, r * ch + 2 * dpr);
      }
    }
    S.paneW = paneW; S.cellW = cw; S.cellH = ch; S.codeH = rows * ch; S.rows = rows;
    if (codeTex) gl.deleteTexture(codeTex);
    codeTex = tex(w, h, { filter: gl.NEAREST });
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, codeCanvas);
  }

  let lifeA = null, lifeB = null, lifeT = 0;
  const LIFE_SEEDS = [];
  function stepLife() {
    const u = P.life.u, sd = LIFE_SEEDS.shift();
    gl.useProgram(P.life.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, lifeB.fb); gl.viewport(0, 0, lifeB.w, lifeB.h);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, lifeA.t); gl.uniform1i(u.uState, 0);
    gl.uniform2f(u.uSize, lifeB.w, lifeB.h); gl.uniform1f(u.uRand, Math.random() * 100);
    if (sd) gl.uniform4f(u.uSeed, sd[0] / 5, (S.H - sd[1]) / 5, sd[2], sd[3]); else gl.uniform4f(u.uSeed, 0, 0, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    [lifeA, lifeB] = [lifeB, lifeA];
  }

  function resize(W, H, dpr) {
    S.W = W; S.H = H; S.dpr = dpr;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const fw = Math.ceil(W / 2), fh = Math.ceil(H / 2);
    if (fieldRT) { gl.deleteTexture(fieldRT.t); gl.deleteFramebuffer(fieldRT.fb); }
    fieldRT = target(fw, fh);
    // one life cell per dot of the 5 px screen
    for (const t of [lifeA, lifeB]) if (t) { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.fb); }
    const lw = Math.ceil(canvas.width / (5 * dpr)), lh = Math.ceil(canvas.height / (5 * dpr));
    lifeA = target(lw, lh, { filter: gl.NEAREST }); lifeB = target(lw, lh, { filter: gl.NEAREST });
    for (const t of [lifeA, lifeB]) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
    if (P.rd) {
      const rw = Math.ceil(W / 3.2), rh = Math.ceil(H / 3.2);
      for (const t of [rdA, rdB]) if (t) { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.fb); }
      const o = { internal: gl.RGBA16F, type: gl.HALF_FLOAT, wrap: gl.REPEAT };
      rdA = target(rw, rh, o); rdB = target(rw, rh, o);
      gl.bindFramebuffer(gl.FRAMEBUFFER, rdA.fb); gl.viewport(0, 0, rw, rh);
      seedRD(400);
    }
    buildCode();
  }

  // sow the growth afresh, so a new pattern can grow where the old one died out
  function seedRD(steps) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, rdA.fb); gl.viewport(0, 0, rdA.w, rdA.h);
    gl.useProgram(P.rd.p); gl.uniform1i(P.rd.u.uInit, 1); gl.uniform2f(P.rd.u.uSize, rdA.w, rdA.h);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.uniform1i(P.rd.u.uInit, 0);
    for (let i = 0; i < steps; i++) stepRD();
  }

  function stepRD() {
    const u = P.rd.u;
    gl.useProgram(P.rd.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, rdB.fb); gl.viewport(0, 0, rdB.w, rdB.h);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, rdA.t);
    gl.uniform1i(u.uState, 0); gl.uniform2f(u.uSize, rdB.w, rdB.h);
    gl.uniform1f(u.uF, S.feed); gl.uniform1f(u.uK, S.kill);
    const sd = S.seed;
    if (sd) gl.uniform4f(u.uSeed, sd[0] / 3.2, rdB.h - sd[1] / 3.2, 4, 1); else gl.uniform4f(u.uSeed, 0, 0, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    [rdA, rdB] = [rdB, rdA];
  }

  function render(dt, rdSteps = 8) {
    const { W, H, dpr } = S;
    for (let i = 0; i < 5; i++) for (let c = 0; c < 3; c++) S.pal[i][c] += (S.palTarget[i][c] - S.pal[i][c]) * Math.min(1, dt * 2.2);
    // living matter: fades in and out with its page, lives at about twelve generations a second
    S.lifeA = (S.lifeA || 0) + ((S.lifeWant ? 1 : 0) - (S.lifeA || 0)) * Math.min(1, dt * 1.5);
    if (lifeA && S.lifeA > 0.01) {
      lifeT += dt;
      if (lifeT > 0.083) { lifeT = 0; stepLife(); if (LIFE_SEEDS.length) stepLife(); }
    }
    // the picture glides to a new place (as when the parameters open beside it)
    if (S.focusTo) { const k = Math.min(1, dt * 3); S.focusB = [S.focusB[0] + (S.focusTo[0] - S.focusB[0]) * k, S.focusB[1] + (S.focusTo[1] - S.focusB[1]) * k]; }
    const needRD = P.rd && (S.modeA === 3 || S.modeB === 3);
    // specimens move with the page's clock; redrawn every other frame, they cost little
    S.specT += dt * S.flow * 0.8;
    S.specTick++;
    const due = (sp, sl) => sl.drawn !== sp || S.specTick % (sp.every || 2) === 0;
    if (S.modeB === SPECIMEN_MODE && S.specB && due(S.specB, slot[1])) drawSlot(1, S.specB);
    if (S.mix < 1 && S.modeA === SPECIMEN_MODE && S.specA && due(S.specA, slot[0])) drawSlot(0, S.specA);
    if (needRD) for (let i = 0; i < rdSteps; i++) stepRD();
    // the title grows until it has filled its letters, then holds still and costs nothing
    if (T.wait > 0 && T.want > 0) T.wait -= dt;
    else T.a += (T.want - T.a) * Math.min(1, dt * 1.6);
    // one life of the title: gather 4 s, hold 14 s, fall into entropy 5 s, lie loose 3 s, then again
    if (T.still) T.e = 0;
    else if (T.want > 0 && T.wait <= 0) {
      T.life += dt;
      const g = 4, h = 14, d = 5, r = 3, x = T.life % (g + h + d + r), ez = (v) => v * v * (3 - 2 * v);
      T.e = x < g ? 1 - ez(x / g) : x < g + h ? 0 : x < g + h + d ? ez((x - g - h) / d) * 0.92 : 0.92 + 0.08 * ez((x - g - h - d) / r);
    }
    if (tA && T.a > 0.002 && T.steps < 2400) for (let i = 0; i < Math.max(rdSteps, 2) + 4; i++) stepTitle();

    // pass 1: the field
    const F = P.field, fu = F.u;
    gl.useProgram(F.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fieldRT.fb); gl.viewport(0, 0, fieldRT.w, fieldRT.h);
    gl.uniform2f(fu.uRes, W * dpr, H * dpr); gl.uniform2f(fu.uSize, fieldRT.w, fieldRT.h);
    gl.uniform1f(fu.uTime, S.time); gl.uniform1f(fu.uMix, S.mix);
    gl.uniform1f(fu.uPhi, S.phi); gl.uniform1f(fu.uTurns, S.turns); gl.uniform1f(fu.uFlow, S.flow); gl.uniform1f(fu.uScale, S.scale);
    const fallback = (m) => (m === 3 && !P.rd ? 5 : m);
    gl.uniform1i(fu.uModeA, fallback(S.modeA)); gl.uniform1i(fu.uModeB, fallback(S.modeB));
    gl.uniform2f(fu.uFocusA, ...S.focusA); gl.uniform2f(fu.uFocusB, ...S.focusB);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, rdA ? rdA.t : null); gl.uniform1i(fu.uRD, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, slot[0].t); gl.uniform1i(fu.uSpecA, 1);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, slot[1].t); gl.uniform1i(fu.uSpecB, 2);
    gl.activeTexture(gl.TEXTURE0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // pass 2: code, clearings, lenses
    const R = P.screen, u = R.u;
    gl.useProgram(R.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, codeTex); gl.uniform1i(u.uCode, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, fieldRT.t); gl.uniform1i(u.uField, 1);
    gl.uniform2f(u.uRes, canvas.width, canvas.height);
    gl.uniform1f(u.uTime, S.time); gl.uniform1f(u.uDpr, dpr); gl.uniform1f(u.uPulse, S.pulse); gl.uniform1f(u.uBeat, S.beat);
    gl.uniform1f(u.uPaneW, S.paneW); gl.uniform1f(u.uCodeH, S.codeH); gl.uniform1f(u.uCellH, S.cellH); gl.uniform1f(u.uCellW, S.cellW);
    gl.uniform4f(u.uSpeed, ...S.speeds); gl.uniform4f(u.uCursor, ...S.cursor);
    const rects = new Float32Array(24); const rn = Math.min(6, S.rects.length);
    for (let i = 0; i < rn; i++) { const r = S.rects[i]; rects.set([r.left * dpr, (H - r.bottom) * dpr, r.right * dpr, (H - r.top) * dpr], i * 4); }
    gl.uniform4fv(u.uRects, rects); gl.uniform1i(u.uRectN, rn);
    const L = new Float32Array(12), LP = new Float32Array(12);
    S.lenses.slice(0, 3).forEach((l, i) => { L.set([l.x * dpr, (H - l.y) * dpr, l.r * dpr, l.a], i * 4); LP.set([l.mode, l.zoom, l.phase || 0, 0], i * 4); });
    gl.uniform4fv(u.uLens, L); gl.uniform4fv(u.uLensP, LP);
    gl.uniform3fv(u.uPal, new Float32Array(S.pal.flat()));
    gl.uniform3f(u.uInk, 0.94, 0.93, 0.89); gl.uniform3f(u.uBg, 0.018, 0.024, 0.036); gl.uniform3f(u.uAccent, 0.965, 0.79, 0.27);
    gl.uniform1f(u.uDay, S.dayAll); gl.uniform1f(u.uDim, S.dim); gl.uniform4f(u.uFront, ...S.front);
    gl.uniform3f(u.uPaper, 0.941, 0.929, 0.894);
    // the planet shows wherever the earth scene is on screen
    const wB = S.modeB === 0 ? S.mix : 0, wA = S.modeA === 0 && S.mix < 1 ? 1 - S.mix : 0;
    const want = earthTex ? Math.max(wA, wB) : 0;
    S.globeA += (want - S.globeA) * Math.min(1, dt * 2.5);
    S.spin -= dt * S.flow * 0.11;            // west to east, as seen from space
    const gp = globeAt(wB >= wA ? S.focusB : S.focusA);
    gl.uniform4f(u.uGlobe, gp[0], gp[1], gp[2], S.globeA * S.globeA * (3 - 2 * S.globeA));
    gl.uniform1f(u.uSpin, S.spin);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, earthTex); gl.uniform1i(u.uEarth, 2);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, lightsTex); gl.uniform1i(u.uLights, 3);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform4f(u.uGlitch, ...S.glitch); gl.uniform1f(u.uGlitchSeed, S.glitchSeed);
    const tr = T.rect;
    gl.uniform4f(u.uTitleR, tr[0] * dpr, (H - tr[3]) * dpr, tr[2] * dpr, (H - tr[1]) * dpr);
    gl.uniform1f(u.uTitleA, tA ? T.a : 0); gl.uniform1f(u.uTitleE, T.e);
    { const pp = S.pointer || [-1e4, -1e4, 0]; gl.uniform3f(u.uPtr, pp[0] * dpr, (H - pp[1]) * dpr, pp[2]); }
    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, tA ? tA.t : null); gl.uniform1i(u.uTitle, 4);
    gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, tMask); gl.uniform1i(u.uTitleMask, 5);
    gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, symTex); gl.uniform1i(u.uSym, 6);
    gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, lifeA ? lifeA.t : null); gl.uniform1i(u.uLife, 7);
    gl.uniform1f(u.uLifeA, S.lifeA || 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  return {
    reseed: () => rdA && seedRD(0),
    // the saved mode, at once: all day or all night, no front
    day: (on) => { S.dayAll = on ? 1 : 0; S.dim = 0; S.front = [0, 0, 0, 1]; },
    // the eclipse in motion (main.js drives it from one progress value): front in device px, y counted from the bottom
    eclipse: ({ front, dim, day }) => { if (front) S.front = front; if (dim != null) S.dim = dim; if (day != null) S.dayAll = day; },
    state: S, resize, render, buildCode, loadEarth,
    hasGrowth: !!P.rd,
    hasTitles: !!P.trd,
    // the section's title: { word, cx, cy, maxW, maxH, settle } in CSS px, or null to let it fade
    title: setTitle,
    // living matter on the Contact page: on or off, and a handful sown at a point (CSS px)
    life(on) { S.lifeWant = !!on; },
    seedLife(x, y, r = 4, density = 0.5) { if (LIFE_SEEDS.length < 6) LIFE_SEEDS.push([x, y, r, density]); },
    // name: one of SCENES or a specimen id. Resolves once a specimen has loaded.
    async scene(name, focus, immediate = false) {
      let mode = SCENES.indexOf(name), spec = null;
      if (mode < 0) {
        if (!loadSpecimen) return;
        const want = (S.want = name);
        try { spec = await loadSpecimen(name); } catch (e) { console.warn(e); return; }
        if (S.want !== want) return;
        mode = SPECIMEN_MODE;
      } else S.want = name;
      if (immediate) { S.modeA = S.modeB = mode; S.specA = S.specB = spec; S.focusA = S.focusB = S.focusTo = focus; S.mix = 1; return; }
      if (mode === S.modeB && spec === S.specB) { S.focusTo = focus; return; }
      if (S.mix > 0.5) { S.modeA = S.modeB; S.specA = S.specB; S.focusA = S.focusB; slot.reverse(); }
      S.modeB = mode; S.specB = spec; S.focusB = S.focusTo = focus; S.mix = 0;
    },
    palette(name) {
      const p = Array.isArray(name) ? name : PALETTES[name] || PALETTES.potentials;   // a name, or five colours
      S.palTarget = p.map(hex);
      p.forEach((c, i) => document.documentElement.style.setProperty(`--p${i + 1}`, c));
    },
    bake() { render(0, 0); return canvas.toDataURL('image/png'); },
  };
}
