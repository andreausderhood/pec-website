// palettes.js — Potentialˢ Official Color Combinator, Universal Palettes & Surface Ground Engine
// Grounded directly in Potentialˢ Stop 3 Design Tokens (planet-earth-corp/designsystem/3-components/tokens.css).
// Lets users choose any 1–5 individual Potentialˢ colors to compose custom monochrome, duotone, or
// multi-stop Potentialˢ combinations, alongside curated natural/botanical palettes and transparent alpha grounds.

// Official Potentialˢ brand & data-scale color tokens (exact hexes from tokens.css)
export const POTENTIALS_SWATCHES = [
  { id: 'violet',    name: 'Violet',     role: 'Scale 1 · Line',  hex: '#4508B2' },
  { id: 'magenta',   name: 'Magenta',    role: 'Scale 2 · Cell',  hex: '#A421CD' },
  { id: 'crimson',   name: 'Crimson',    role: 'Scale 3 · Dot',   hex: '#EA333A' },
  { id: 'vermilion', name: 'Vermilion',  role: 'Scale 4 · Char',  hex: '#ED6F2D' },
  { id: 'gold',      name: 'Gold',       role: 'Scale 5 · Ramp',  hex: '#F6C944' },
  { id: 'sienna',    name: 'Sienna',     role: 'Alert · Paper',   hex: '#B04C1E' },
  { id: 'iris',      name: 'Iris',       role: 'Rim · Night',     hex: '#7144BF' },
  { id: 'navy',      name: 'Navy Ink',   role: 'Text · Paper',    hex: '#12183D' },
  { id: 'slate',     name: 'Slate Rock', role: 'Rock · Contour',  hex: '#55586F' },
  { id: 'paper',     name: 'Paper',      role: 'Ground · Light',  hex: '#F0EDE4' },
  { id: 'night',     name: 'Night',      role: 'Ground · Dark',   hex: '#060A10' },
];

export const PALETTES = [
  // Official Potentialˢ combinations first (exact Stop 3 tokens, calibrated luminance ramp)
  {
    id: 'potentials',
    name: 'Potentialˢ Full Scale',
    tag: 'Potentialˢ',
    stops: ['#4508B2', '#A421CD', '#EA333A', '#ED6F2D', '#F6C944'],
  },
  {
    id: 'potentials-mix',
    name: 'Potentialˢ Picked Mix',
    tag: 'Potentialˢ',
    stops: ['#4508B2', '#A421CD', '#EA333A', '#ED6F2D', '#F6C944'],
  },
  {
    id: 'radiographic',
    name: 'Radiographic Monograph',
    tag: 'Museum',
    stops: ['#222933', '#526473', '#8FA3B0', '#CFCBC2', '#F4F1EA'],
  },
  {
    id: 'nasa-thermal',
    name: 'NASA Thermal Anomaly',
    tag: 'Earth Data',
    stops: ['#193568', '#3B78A8', '#E4DFD4', '#E46A2E', '#F6C944'],
  },
  {
    id: 'ps-violet-gold',
    name: 'Potentialˢ Violet → Gold',
    tag: 'Potentialˢ',
    stops: ['#1A1247', '#4508B2', '#7E4BC8', '#ED6F2D', '#F6C944'],
  },
  {
    id: 'ps-violet-magenta',
    name: 'Potentialˢ Violet → Ivory',
    tag: 'Potentialˢ',
    stops: ['#1A1247', '#4508B2', '#8B35C9', '#C87AE0', '#F4F1EA'],
  },
  {
    id: 'ps-crimson-gold',
    name: 'Potentialˢ Crimson → Gold',
    tag: 'Potentialˢ',
    stops: ['#2B0E24', '#8F1B33', '#EA333A', '#ED6F2D', '#F6C944'],
  },
  {
    id: 'ps-navy-paper',
    name: 'Potentialˢ Indigo → Paper',
    tag: 'Potentialˢ',
    stops: ['#12183D', '#32297A', '#5F55A0', '#9EA0B8', '#F0EDE4'],
  },
  // Curated Natural & Scientific Palettes (strict monotonic shadow -> highlight contrast)
  {
    id: 'botanical',
    name: 'Chlorophyll & Sprout',
    tag: 'Flora',
    stops: ['#123323', '#236640', '#4CA35C', '#93CF6D', '#E8F0B4'],
  },
  {
    id: 'pomegranate',
    name: 'Ruby, Aril & Ivory',
    tag: 'Food',
    stops: ['#330D1B', '#7A162D', '#C92B42', '#EB714E', '#F4E4CE'],
  },
  {
    id: 'citrus',
    name: 'Botanical Ochre & Saffron',
    tag: 'Food',
    stops: ['#2B331C', '#617C2E', '#B5A630', '#ECA92A', '#F9EDB2'],
  },
  {
    id: 'pelagic',
    name: 'Pelagic & Glacier',
    tag: 'Water & Ice',
    stops: ['#0D2140', '#19507E', '#2B89AB', '#72C2D4', '#E4F4F7'],
  },
  {
    id: 'abyssal',
    name: 'Bioluminescent Abyss',
    tag: 'Deep Sea',
    stops: ['#0D1A33', '#164663', '#1E8D7B', '#5AD6AE', '#DCFAC4'],
  },
  {
    id: 'terracotta',
    name: 'Soil, Bark & Mycelium',
    tag: 'Earth',
    stops: ['#2B1912', '#683622', '#AD5E3A', '#DC9656', '#F2E5CE'],
  },
  {
    id: 'iridescent',
    name: 'Scarab Bragg Optics',
    tag: 'Fauna',
    stops: ['#1A184D', '#186675', '#2EB072', '#A8D954', '#F7EA78'],
  },
  {
    id: 'ink',
    name: 'Archival Graphite Etching',
    tag: 'Etching',
    stops: ['#151924', '#384052', '#646E82', '#A2ABBC', '#EAE7DF'],
  },
  {
    id: 'custom',
    name: 'Custom 5-Color Mix',
    tag: 'Custom',
    stops: ['#4508B2', '#A421CD', '#EA333A', '#ED6F2D', '#F6C944'],
  },
];

export const GROUNDS = [
  { id: 'paper',            name: 'Paper',            night: false, transparent: false, bg: '#F0EDE4', card: '#F7F5EE', text: '#12183D', mute: '#454B6E', hair: '#12183D', rim: '#12183D' },
  { id: 'night',            name: 'Obsidian',         night: true,  transparent: false, bg: '#08090B', card: '#0C0E12', text: '#F4F1EA', mute: '#8FA3B0', hair: '#4E5661', rim: '#8FA3B0' },
  { id: 'white',            name: 'Pure White',       night: false, transparent: false, bg: '#FFFFFF', card: '#F6F6F6', text: '#111318', mute: '#555B6E', hair: '#111318', rim: '#111318' },
  { id: 'obsidian',         name: 'Pure Black',       night: true,  transparent: false, bg: '#000000', card: '#08090B', text: '#F4F1EA', mute: '#8FA3B0', hair: '#3F4650', rim: '#7C8794' },
  { id: 'transparent',      name: 'Transparent',      night: false, transparent: true,  bg: '#F0EDE4', card: '#F7F5EE', text: '#12183D', mute: '#454B6E', hair: '#12183D', rim: '#12183D' },
  { id: 'transparent-dark', name: 'Transp. Light',    night: true,  transparent: true,  bg: '#08090B', card: '#0C0E12', text: '#F4F1EA', mute: '#8FA3B0', hair: '#8FA3B0', rim: '#C8C4B8' },
];

export function hexToRgb(hex) {
  const clean = String(hex || '#12183D').replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex(r, g, b) {
  const toH = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${toH(r)}${toH(g)}${toH(b)}`.toUpperCase();
}

function mixRgb(a, b, t) {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

// Build an exact 5-stop ramp from ANY 1..N chosen Potentialˢ colors!
// - 1 color picked -> rich tonal monochrome shading anchored on that exact Potentialˢ hue
// - 2..N colors picked -> smooth linear interpolation spanning all picked Potentialˢ colors in order
export function buildStopsFromSwatches(hexList) {
  if (!Array.isArray(hexList) || hexList.length === 0) {
    return ['#4508B2', '#A421CD', '#EA333A', '#ED6F2D', '#F6C944'];
  }
  if (hexList.length === 1) {
    const c = hexToRgb(hexList[0]);
    const dark = [10, 14, 34];   // Potentialˢ deep navy-night shadow
    const light = [245, 241, 232]; // Potentialˢ warm paper highlight
    return [
      rgbToHex(...mixRgb(c, dark, 0.58)),
      rgbToHex(...mixRgb(c, dark, 0.25)),
      hexList[0].toUpperCase(),
      rgbToHex(...mixRgb(c, light, 0.34)),
      rgbToHex(...mixRgb(c, light, 0.68)),
    ];
  }
  const rgbs = hexList.map(hexToRgb);
  const out = [];
  for (let i = 0; i < 5; i++) {
    const pos = (i / 4) * (rgbs.length - 1);
    const i0 = Math.floor(pos);
    const i1 = Math.min(rgbs.length - 1, i0 + 1);
    const f = pos - i0;
    out.push(rgbToHex(...mixRgb(rgbs[i0], rgbs[i1], f)));
  }
  return out;
}

// Compute effective 5 hex stops after applying reverse + continuous cyclic phase shift [0..1]
export function computeEffectiveStops(baseStops, reverse = false, shift = 0) {
  const arr = reverse ? [...baseStops].reverse() : [...baseStops];
  if (!shift || Math.abs(shift) < 0.001) return arr;
  const rgbs = arr.map(hexToRgb);
  const n = rgbs.length;
  const out = [];
  for (let i = 0; i < n; i++) {
    const pos = ((i + shift * n) % n + n) % n;
    const i0 = Math.floor(pos);
    const i1 = (i0 + 1) % n;
    const f = pos - i0;
    const r = rgbs[i0][0] + (rgbs[i1][0] - rgbs[i0][0]) * f;
    const g = rgbs[i0][1] + (rgbs[i1][1] - rgbs[i0][1]) * f;
    const b = rgbs[i0][2] + (rgbs[i1][2] - rgbs[i0][2]) * f;
    out.push(rgbToHex(r, g, b));
  }
  return out;
}
