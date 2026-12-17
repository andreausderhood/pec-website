// specimens.js: plates from the Nature / Code asset atlas (fui-dashboards), drawn in their
// full-field texture mode and handed to the field as a picture.
// Each plate is drawn in greys on black: brightness carries the plate's own colour scale,
// so the field can recolour it with whichever Potentialˢ palette is live.
import { applyKitTheme, getTokens } from '../specimens/plate-kit.js';
import { FACTS_LEDGER } from '../specimens/facts-ledger.js';

// label: what a visitor reads in the panel. file/name: where the plate lives. palette: its default colours.
// tune: the plate's parameters that visibly change the picture, measured with tools/param-test.html
// (a change of at least 4 grey levels above the plate's own frame-to-frame noise); the rest are left out.
// link: other parameters a control sets with it (the Earth's year holds still only with its time-lapse off).
export const SPECIMENS = [
  { id: 'aletsch',   label: 'Aletsch glacier',        file: 'plates/plates-xxiii-xxvi.js', name: 'plateXXIV', ledger: 'plate24', palette: 'paper', tune: ['warming'] },
  { id: 'snow',      label: 'Snow crystal',           file: 'plates/plates-xxiii-xxvi.js', name: 'plateXXV', ledger: 'plate25', palette: 'paper', tune: ['tempC', 'supersat', 'spin'] },
  { id: 'starlings', label: 'Starling murmuration',   file: 'plates/plates-xxiii-xxvi.js', name: 'plateXXVI', ledger: 'plate26', palette: 'violet', tune: [] },
  { id: 'sunflower', label: 'Sunflower seed spiral',  file: 'plates/plates-xix-xxii.js',   name: 'plateXX', ledger: 'plate20', palette: 'crimsongold', tune: ['anthesis', 'rays', 'florets'] },
  { id: 'lichen',    label: 'Lichen',                 file: 'plates/generated/plate35_lichenes_diffusus.js', palette: 'violetgold', tune: ['buckling', 'lobes'],
    // the rosette grows and breathes: its margin swings from a taut disc to wild ruffles,
    // and its own clock runs three times as fast, so it moves as clearly as the other pictures
    speed: 3,
    animate: (t) => ({ buckling: 0.85 + 0.64 * Math.sin(t * 0.55) }) },
  { id: 'seismic',   label: 'Seismic waves',          file: 'plates/generated/plate34_seismos_telluris.js', palette: 'potentials', tune: ['rayCount'] },
  { id: 'lightning', label: 'Lightning',              file: 'plates/generated/plate54_fulmen_atmosphericum.js', palette: 'violet', tune: [] },
  { id: 'sun',       label: 'Solar magnetism',        file: 'plates/generated/plate43_magnetohydrodynamica_solaris.js', palette: 'crimsongold', tune: ['windKms'] },
  { id: 'chladni',   label: 'Sound on a plate',       file: 'plates/generated/plate55_cymatica_chladni.js', palette: 'potentials', tune: ['modeN', 'modeM'],
    // the plate is swept slowly through its tones: the sand figure morphs from one mode into the next
    animate: (t) => ({ modeN: 3 + 1.4 * Math.sin(t * 0.16), modeM: 7 + 1.8 * Math.sin(t * 0.11 + 1) }) },
  { id: 'volvox',    label: 'Volvox colony',          file: 'plates/generated/plate41_volvox_globator.js', palette: 'violetgold', tune: ['spinRate'] },
  { id: 'plankton',  label: 'Glowing plankton',       file: 'plates/generated/plate36_noctiluca_scintillans.js', palette: 'violet', tune: ['density'] },
  { id: 'sardines',  label: 'Sardine shoal',          file: 'plates/generated/plate95_sardinops_sagax.js', palette: 'paper', tune: ['tighten'] },
  { id: 'ants',      label: 'Leafcutter ants',        file: 'plates/generated/plate93_atta_cephalotes.js', palette: 'crimsongold', tune: [] },
  { id: 'cocco',     label: 'Chalk plankton',         file: 'plates/generated/plate102_emiliania_huxleyi.js', palette: 'violet', tune: ['spin'] },
  { id: 'kh',        label: 'Cloud waves',            file: 'plates/generated/plate103_kelvin_helmholtz.js', palette: 'paper', tune: ['shear', 'riNum', 'billows'] },
  { id: 'web',       label: 'Spider web',             file: 'plates/generated/plate92_araneus_diadematus.js', palette: 'paper', tune: [] },
  { id: 'dna',       label: 'DNA helix',              file: 'plates/generated/plate98_helix_deoxyribonucleica.js', palette: 'violet', tune: [] },
  { id: 'peacock',   label: 'Peacock feather',        file: 'plates/generated/plate96_pavo_cristatus.js', palette: 'potentials', tune: [] },
  { id: 'earthtemp', label: 'Warming Earth',          file: 'plates/plates-3d-earth.js', name: 'plate3D_EarthTemp', factsSet: 'EARTH_3D_FACTS', palette: 'crimsongold', tune: ['year'], link: { year: { autoCycle: 0 } } },
  { id: 'romanesco', label: 'Romanesco fractal',      file: 'plates/plates-3d-collection.js', name: 'plate3D_Romanesco', factsSet: 'COLLECTION_3D_FACTS', palette: 'potentials', tune: ['spirals', 'relief'] },
  { id: 'foxfire',   label: 'Foxfire mushrooms',      file: 'plates/plates-3d-collection.js', name: 'plate3D_FoxfireWeb', factsSet: 'COLLECTION_3D_FACTS', palette: 'violetgold', tune: ['glow', 'mycelium'] },
  { id: 'veiled',    label: 'Veiled lady mushroom',   file: 'plates/plates-3d-collection.js', name: 'plate3D_VeiledLady', factsSet: 'COLLECTION_3D_FACTS', palette: 'violetgold', tune: ['unfurl', 'sway'] },
  { id: 'jelly',     label: 'Moon jellyfish',         file: 'plates/plates-3d-collection.js', name: 'plate3D_MoonJelly', factsSet: 'COLLECTION_3D_FACTS', palette: 'violet', tune: ['pulseHz'] },
  { id: 'rossby',    label: 'Jet stream waves',       file: 'plates/generated/plate134_rossby_planetaria.js', palette: 'violetgold', tune: ['waveM', 'amp', 'jetU'] },
  { id: 'cyclone',   label: 'Tropical cyclone',       file: 'plates/generated/plate135_cyclona_tropicalis.js', palette: 'paper', tune: ['windKt', 'eyeR'] },
  { id: 'vents',     label: 'Deep-sea vents',         file: 'plates/generated/plate139_fumaria_abyssalis.js', palette: 'crimsongold', tune: ['ventTemp', 'buoyancy'] },
  { id: 'gneiss',    label: 'Folded rock',            file: 'plates/generated/plate144_gneiss_metamorphica.js', palette: 'crimson', tune: ['strain', 'layers', 'viscRatio'] },
  { id: 'chameleon', label: 'Chameleon skin',         file: 'plates/generated/plate176_chamaeleo_calyptratus.js', palette: 'potentials', tune: ['spacingNm', 'wave'] },
  { id: 'trametes',  label: 'Turkey tail fungus',     file: 'plates/generated/plate210_trametes_versicolor.js', palette: 'violetgold', tune: ['ruffle'] },
];

const GREYS = ['#3a3a3a', '#626262', '#8f8f8f', '#c2c2c2', '#ffffff'];
const GROUND = { night: true, transparent: false, bg: '#000000', card: '#000000', text: '#777777', mute: '#555555', hair: '#555555', rim: '#777777' };

const cache = new Map();

export async function loadSpecimen(id) {
  if (cache.has(id)) return cache.get(id);
  const s = SPECIMENS.find((x) => x.id === id);
  if (!s) throw new Error(`unknown specimen ${id}`);
  const mod = await import(`../specimens/${s.file}`);
  const plate = mod[s.name || 'plate'];
  const inst = plate.create(1);
  const param = plate.paramDefault;
  // the plate's own rule and parameters: from its facts block, or for the core plates the atlas ledger
  const f = (s.factsSet ? mod[s.factsSet]?.[plate.id] : mod.facts) || FACTS_LEDGER[s.ledger] || {};
  const out = {
    id, label: s.label, latin: plate.latin,
    rule: { equation: f.equation || '', note: f.equationNote || '', domain: f.domain || '', params: f.params || [] },
    tune: (f.params || []).filter((q) => (s.tune || []).includes(q.id)).map((q) => ({ ...q, with: s.link?.[q.id] })),
    params: {},   // what the reader set in the parameters; empty means the plate's own defaults
    // what a visitor's clicks have added on top, eased in by the page; and the values last drawn
    bump: {}, shown: {},
    defaults: Object.fromEntries((f.params || []).map((q) => [q.id, q.default ?? q.def])),
    // a 3D plate builds its scene (and fetches its data) on the first draw; until then it shows a small spinner
    ready: () => (inst.isReady ? inst.isReady() : true),
    // a 3D plate costs a full three.js frame: it is drawn at half size and every third frame,
    // which the dot screen cannot tell apart from full size
    // on a phone, half as often again (3D every sixth frame, flat plates every third)
    every: (inst.is3D ? 3 : 2) * (matchMedia('(pointer: coarse)').matches ? 2 : 1) - (inst.is3D ? 0 : matchMedia('(pointer: coarse)').matches ? 1 : 0),
    // Draws one frame into the canvas; returns false if the plate failed.
    draw(canvas, time) {
      applyKitTheme(GREYS, GROUND, true, false);
      const small = inst.is3D ? (out.small ||= Object.assign(document.createElement('canvas'), { width: canvas.width / 2, height: canvas.height / 2 })) : null;
      const ctx = (small || canvas).getContext('2d');
      ctx.save();
      try {
        // a plate that would stand nearly still is moved through its own parameters; what the reader set wins
        const p = s.animate ? { ...s.animate(time), ...out.params } : { ...out.params };
        // a click moves the value the picture is showing right now, wherever it is in its own cycle
        for (const k in out.bump) if (out.bump[k]) p[k] = (p[k] ?? out.defaults[k] ?? 0) + out.bump[k];
        out.shown = p;
        inst.render(ctx, getTokens(true), time * (s.speed || 1), param, true, p);
        if (small) { const c = canvas.getContext('2d'); c.drawImage(small, 0, 0, canvas.width, canvas.height); }
        return true;
      } catch (e) { console.warn(`specimen ${id}:`, e); return false; }
      finally { ctx.restore(); }
    },
  };
  cache.set(id, out);
  return out;
}
