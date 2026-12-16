// facts-ledger.js — Single Source of Truth for Verified Planetary & Biological Facts.
// Modeled on Potentialˢ Stop 2 DATA.md / facts.ts: no figure printed without provenance.
// Status codes:
//   'verified' — published empirical measurement or exact physical constant
//   'modelled' — derived analytically from verified constants + governing equation
//   'open'     — no single canonical measurement; explicitly flagged with Potentialˢ '?' mark

export const FACTS_LEDGER = {
  plate01: {
    domain: 'Pteridophyta · Botanical Biomechanics',
    equation: 'κ(s) = κ₀ + κ₁ · ((s − s₀)/(1 − s₀))^α',
    equationNote: 'Curvature-profile unrolling (circinate vernation)',
    facts: [
      { key: 'frond_cut', label: 'Frond architecture', value: 'Bipinnate, base narrowed', status: 'verified', source: 'Flora of Great Britain & Ireland (Dryopteridaceae)' },
      { key: 'sori_pairs', label: 'Sori per pinnule', value: '1–5 pairs, reniform indusium', status: 'verified', source: 'Flora of New Zealand, Dryopteris' },
      { key: 'crozier_law', label: 'Crozier spiral family', value: '? Open (Archimedean vs log)', status: 'open', source: 'No canonical empirical measurement study' },
    ],
    params: [
      { id: 'unroll', label: 'Vernation Unroll (u)', unit: 'frac', min: 0.08, max: 0.98, default: 0.62, step: 0.01 },
      { id: 'pinnae', label: 'Pinnae Pairs (N)', unit: 'pairs', min: 10, max: 26, default: 20, step: 1 },
      { id: 'wind', label: 'Sway Amplitude', unit: 'rad', min: 0.0, max: 0.08, default: 0.025, step: 0.002 },
    ],
  },

  plate02: {
    domain: 'Acantharia · Marine Protist Geometry',
    equation: 'λ ∈ {0°, ±30°, ±60°},  N = 20 spines (10 diametral pairs)',
    equationNote: 'Müller’s Law of celestite (SrSO₄) radial spicule arrangement',
    facts: [
      { key: 'spine_count', label: 'Radial spicules', value: '20 (10 antipodal pairs)', status: 'verified', source: 'Decelle et al. / PMC8857179 (2022)' },
      { key: 'mineral', label: 'Skeletal mineral', value: 'SrSO₄ (Celestite)', status: 'verified', source: 'Tree of Life Web Project, Acantharia' },
      { key: 'muller_zones', label: 'Latitudinal zones', value: '5 quartets (0°, ±30°, ±60°)', status: 'verified', source: 'Müller’s Law · PMC8857179 (2022)' },
      { key: 'myonemes', label: 'Contractile myonemes', value: '2–60 fibrils per spine', status: 'verified', source: 'Tree of Life Web Project, Acantharia' },
      { key: 'tropical_rot', label: 'Tropical azimuth offset', value: '? 45° exact (loose in vivo)', status: 'open', source: 'PMC8857179 (2022) notes loose adherence' },
    ],
    params: [
      { id: 'buoyancy', label: 'Myoneme Contraction', unit: 'rel', min: 0.0, max: 1.0, default: 0.45, step: 0.01 },
      { id: 'tilt', label: 'Projection Tilt', unit: 'rad', min: -0.9, max: 0.9, default: 0.28, step: 0.02 },
      { id: 'spin', label: 'Tumble Angular Rate', unit: 'rad/s', min: 0.0, max: 0.9, default: 0.26, step: 0.02 },
    ],
  },

  plate03: {
    domain: 'Asteraceae · Fibonacci Phyllotaxis',
    equation: 'θₙ = n · φ,  rₙ = c · √n,  φ = 360°(1 − 1/Φ) = 137.507764°',
    equationNote: 'Vogel’s planar spiral phyllotaxis model (1979)',
    facts: [
      { key: 'golden_angle', label: 'Golden divergence angle', value: '137.507764°', status: 'verified', source: 'Vogel (1979) · Math. Biosciences 44' },
      { key: 'parastichy', label: 'Rim parastichy count', value: '34 & 55 (190 bracts → 21/34)', status: 'verified', source: 'Smith College, Do Plants Know Math' },
      { key: 'achene', label: 'Achene / pappus length', value: '4–8 mm / 20–40 mm', status: 'verified', source: 'Flora of North America · Flora of NZ' },
      { key: 'floret_col', label: 'Floret pigmentation', value: 'Violet-blue to purple', status: 'verified', source: 'Kew POWO, Cynara cardunculus' },
    ],
    params: [
      { id: 'divergence', label: 'Divergence Angle (φ)', unit: '°', min: 135.5, max: 139.5, default: 137.508, step: 0.01 },
      { id: 'bracts', label: 'Bract Count (N)', unit: 'count', min: 60, max: 260, default: 190, step: 2 },
      { id: 'bloom', label: 'Capitulum Opening', unit: 'frac', min: 0.1, max: 1.0, default: 0.65, step: 0.01 },
    ],
  },

  plate04: {
    domain: 'Reaction–Diffusion · Morphogenesis PDE',
    equation: '∂u/∂t = Dᵤ∇²u − uv² + f(1−u),   ∂v/∂t = Dᵥ∇²v + uv² − (f+k)v',
    equationNote: 'Gray–Scott autocatalytic reaction–diffusion system (Pearson 1993)',
    facts: [
      { key: 'diff_ratio', label: 'Diffusivity ratio Dᵤ:Dᵥ', value: '0.16 : 0.08 (2 : 1)', status: 'verified', source: 'Pearson (1993), Science 261:189–192' },
      { key: 'mitosis_fk', label: 'Mitosis regime (f, k)', value: 'f = 0.0367, k = 0.0649', status: 'verified', source: 'Pearson (1993) Pattern λ classification' },
      { key: 'coral_fk', label: 'Coral / Labyrinth (f, k)', value: 'f = 0.037–0.055, k = 0.060–0.062', status: 'verified', source: 'Pearson (1993), Science 261' },
      { key: 'turing_orig', label: 'Morphogen instability', value: 'Short-range activation / long-range inhibition', status: 'verified', source: 'Turing (1952), Phil. Trans. R. Soc. B' },
    ],
    params: [
      { id: 'feed', label: 'Feed Rate (f)', unit: 's⁻¹', min: 0.018, max: 0.062, default: 0.037, step: 0.0005 },
      { id: 'kill', label: 'Kill Rate (k)', unit: 's⁻¹', min: 0.048, max: 0.068, default: 0.060, step: 0.0005 },
      { id: 'speed', label: 'PDE Steps / Frame', unit: 'steps', min: 1, max: 14, default: 6, step: 1 },
    ],
  },

  plate05: {
    domain: 'Basidiomycota · Mycelial Anastomosis',
    equation: 'dL/dt = v₀(1 − ρ/ρₘₐₓ),  fusion if ‖xᵢ − xⱼ‖ < r_anast',
    equationNote: 'Apical hyphal branching with loop-forming anastomosis',
    facts: [
      { key: 'anastomosis', label: 'Network topology', value: 'Hyphal tip fusion (anastomosis)', status: 'verified', source: 'Sheldrake (2020), Entangled Life' },
      { key: 'buller', label: 'Buller’s drop launch', value: '~25,000 g initial acceleration', status: 'verified', source: 'Pringle et al. (2005), Mycologia 97' },
      { key: 'lamellae', label: 'Gill spacing', value: 'Primary gills + interstitial lamellulae', status: 'verified', source: 'food-atlas/agaricus-bisporus.png' },
    ],
    params: [
      { id: 'growth', label: 'Colony Expansion', unit: 'frac', min: 0.15, max: 1.0, default: 0.85, step: 0.01 },
      { id: 'branch', label: 'Branching Frequency', unit: 'rel', min: 0.2, max: 1.0, default: 0.55, step: 0.02 },
      { id: 'pulse', label: 'Nutrient Pulse Rate', unit: 'Hz', min: 0.1, max: 1.6, default: 0.6, step: 0.05 },
    ],
  },

  plate06: {
    domain: 'Plant Vascularity · Murray’s Law',
    equation: 'r₀³ = r₁³ + r₂³   (minimum vascular pumping work)',
    equationNote: 'Auxin space-colonization venation (Runions et al. 2005) + Murray’s cube law',
    facts: [
      { key: 'murray_exp', label: 'Vascular exponent', value: 'r³ = ∑ rᵢ³ (α ≈ 3.0)', status: 'verified', source: 'Murray (1926), PNAS 12:207–214' },
      { key: 'auxin_alg', label: 'Venation mechanism', value: 'Canalized auxin (IAA) sink capture', status: 'verified', source: 'Runions et al. (2005), ACM SIGGRAPH' },
      { key: 'stomata', label: 'Guard-cell turgor', value: 'K⁺ influx opens stomatal pore', status: 'verified', source: 'Taiz & Zeiger, Plant Physiology' },
    ],
    params: [
      { id: 'growth', label: 'Vein Maturation', unit: 'frac', min: 0.15, max: 1.0, default: 0.90, step: 0.01 },
      { id: 'turgor', label: 'Stomatal Aperture', unit: 'rel', min: 0.0, max: 1.0, default: 0.65, step: 0.01 },
      { id: 'murray', label: 'Pipe Exponent (α)', unit: 'exp', min: 2.0, max: 3.4, default: 3.0, step: 0.05 },
    ],
  },

  plate07: {
    domain: 'Arboreal Allometry · Dendrochronology',
    equation: 'd₀² = ∑ dᵢ²   (Leonardo da Vinci area-preserving branching)',
    equationNote: 'Cross-sectional sapwood conservation + eccentric annual rings',
    facts: [
      { key: 'leonardo', label: 'Area conservation', value: 'd² = d₁² + d₂² (exp ≈ 2.0)', status: 'verified', source: 'Eloy (2011), Phys. Rev. Lett. 107' },
      { key: 'baobab_ref', label: 'Species reference', value: 'Adansonia digitata (palmate leaves)', status: 'verified', source: 'food-atlas/adansonia-digitata.png' },
      { key: 'sihlwald', label: 'Reference forest', value: 'Sihlwald canopy height data', status: 'verified', source: 'Potentialˢ Style Sheet DATA.md (2026)' },
      { key: 'trunk_ratio', label: 'Exact baobab limb ratio', value: '? Open (species allometry)', status: 'open', source: 'Not measured for Adansonia specifically' },
    ],
    params: [
      { id: 'spread', label: 'Bifurcation Angle', unit: '°', min: 18, max: 52, default: 32, step: 1 },
      { id: 'depth', label: 'Canopy Orders', unit: 'lvl', min: 4, max: 8, default: 7, step: 1 },
      { id: 'wind', label: 'Canopy Breeze', unit: 'm/s', min: 0.0, max: 12.0, default: 3.5, step: 0.2 },
    ],
  },

  plate08: {
    domain: 'Physical Oceanography · Wave Dispersion',
    equation: 'ω² = g·k·tanh(k·h),   g = 9.80665 m/s²,   c = ω/k',
    equationNote: 'Airy / Gerstner gravity-wave dispersion & Jacobian refractive caustics',
    facts: [
      { key: 'gravity', label: 'Standard gravity g', value: '9.80665 m/s²', status: 'verified', source: 'CODATA / BIPM SI Standard' },
      { key: 'dispersion', label: 'Deep-water speed', value: 'c = √(gλ / 2π)', status: 'verified', source: 'Airy (1845) · Linear Wave Theory' },
      { key: 'orbit_decay', label: 'Particle orbit decay', value: 'r(z) = a · exp(k·z)', status: 'verified', source: 'Gerstner (1802) · Trochoidal waves' },
      { key: 'acidification', label: 'Ocean boundary (2025)', value: '7 of 9 planetary boundaries breached', status: 'verified', source: 'PIK Planetary Health Check (2026) · DATA.md' },
    ],
    params: [
      { id: 'beaufort', label: 'Sea State (Beaufort)', unit: 'Bft', min: 1.0, max: 9.0, default: 4.8, step: 0.1 },
      { id: 'depth', label: 'Water Depth (h)', unit: 'm', min: 2.0, max: 80.0, default: 28.0, step: 1.0 },
      { id: 'caustic', label: 'Caustic Focus Gain', unit: 'rel', min: 0.2, max: 1.6, default: 1.0, step: 0.05 },
    ],
  },

  plate09: {
    domain: 'Geophysics · Cooling Fracture & Cryosphere',
    equation: 'θ_junction → 120°  (Plateau minimum fracture energy)',
    equationNote: 'Lloyd-relaxed Voronoi basalt columns + Humboldt Chimborazo biomes',
    facts: [
      { key: 'junction', label: 'Equilibrium crack angle', value: '120° triple junctions', status: 'verified', source: 'Goehring & Morris (2008), JGR 113' },
      { key: 'sides', label: 'Polygon distribution', value: 'Peaks at n = 6 (with 5 & 7)', status: 'verified', source: 'Giant’s Causeway / Goehring (2008)' },
      { key: 'glamos_ice', label: 'Swiss glacier ice (2026)', value: '42.6 km³ (−5.5% in 2025/26)', status: 'verified', source: 'GLAMOS Annual Report (23 Sep 2026) · DATA.md' },
      { key: 'chimborazo', label: 'Chimborazo elevation', value: '6,263 m a.s.l.', status: 'verified', source: 'Humboldt Naturgemälde (1807) / IGM' },
    ],
    params: [
      { id: 'relax', label: 'Cooling Relaxation', unit: 'iter', min: 0.0, max: 1.0, default: 0.65, step: 0.01 },
      { id: 'scale', label: 'Column Diameter', unit: 'cm', min: 20, max: 90, default: 46, step: 2 },
      { id: 'contour', label: 'Strata Contour Gain', unit: 'rel', min: 0.0, max: 1.0, default: 0.55, step: 0.02 },
    ],
  },

  plate10: {
    domain: 'Atmospheric Physics · Coriolis Dynamics',
    equation: 'f = 2Ω · sin(φ),   Ω = 7.292115×10⁻⁵ rad/s',
    equationNote: 'Coriolis vorticity deflection & three-cell meridional circulation',
    facts: [
      { key: 'omega', label: 'Earth rotation rate Ω', value: '7.2921×10⁻⁵ rad/s', status: 'verified', source: 'IERS / NASA Planetary Fact Sheet' },
      { key: 'hadley', label: 'Hadley cell span', value: '0° to ~30° latitude', status: 'verified', source: 'Holton, Dynamic Meteorology' },
      { key: 'tropopause', label: 'Tropopause altitude', value: '9–17 km (−56.5 °C ISA)', status: 'verified', source: 'ICAO Standard Atmosphere' },
      { key: 'warming', label: 'CH vs Global warming (2024)', value: '+2.9 °C CH · +1.3 °C Global', status: 'verified', source: 'MeteoSwiss (4 Nov 2025) · DATA.md' },
    ],
    params: [
      { id: 'latitude', label: 'Latitude (φ)', unit: '°N', min: 5, max: 85, default: 47.4, step: 0.5 },
      { id: 'vorticity', label: 'Cyclonic Vorticity', unit: 'rel', min: 0.1, max: 1.0, default: 0.52, step: 0.01 },
      { id: 'advect', label: 'Jet-Stream Speed', unit: 'm/s', min: 5, max: 65, default: 28, step: 1 },
    ],
  },

  plate11: {
    domain: 'Celestial Mechanics · Keplerian Ephemeris',
    equation: 'M = E − e·sin(E),   aᵥ/aₑ = 0.723332,   Pₑ/Pᵥ = 1.62552',
    equationNote: 'Exact Venus–Earth 8:13 synodic pentagram & Milankovitch cycles',
    facts: [
      { key: 'venus_a', label: 'Venus semi-major axis', value: '0.723332 AU (108.21 Mkm)', status: 'verified', source: 'NASA Planetary Fact Sheet (2024)' },
      { key: 'venus_p', label: 'Venus / Earth sidereal', value: '224.701 d / 365.256 d (8:13)', status: 'verified', source: 'NASA Planetary Fact Sheet (2024)' },
      { key: 'obliquity', label: 'Earth axial obliquity', value: '23.4393° (41 kyr cycle)', status: 'verified', source: 'NASA / Laskar et al. (2004)' },
      { key: 'milankovitch', label: 'Milankovitch periods', value: '100 kyr · 41 kyr · 25.8 kyr', status: 'verified', source: 'Berger & Loutre (1991)' },
    ],
    params: [
      { id: 'years', label: 'Synodic Window', unit: 'yr', min: 1.0, max: 8.0, default: 8.0, step: 0.1 },
      { id: 'ecc', label: 'Kepler Eccentricity (e)', unit: 'e', min: 0.05, max: 0.72, default: 0.55, step: 0.01 },
      { id: 'rate', label: 'Ephemeris Rate', unit: 'yr/s', min: 0.0, max: 1.0, default: 0.25, step: 0.02 },
    ],
  },

  plate12: {
    domain: 'Bio-Photonics · Coleoptera Structural Colour',
    equation: 'λ = 2 · n_avg · p · cos(θ)   (Bragg helicoidal reflection)',
    equationNote: 'Bouligand twisted-chitin optics & Haas–Wootton hindwing origami',
    facts: [
      { key: 'chitin_n', label: 'Chitin refractive index', value: 'n ≈ 1.56 (cuticle)', status: 'verified', source: 'Kinoshita (2008), Structural Colors' },
      { key: 'bouligand', label: 'Bouligand helicoid', value: 'Left-handed circular polarization', status: 'verified', source: 'Jewell et al. (2007), Chrysina' },
      { key: 'origami', label: 'Hindwing fold mechanics', value: '4-vertex origami spring-lock', status: 'verified', source: 'Haas & Wootton (1996), Proc. R. Soc. B' },
    ],
    params: [
      { id: 'wing', label: 'Elytra / Wing Deploy', unit: 'frac', min: 0.0, max: 1.0, default: 0.42, step: 0.01 },
      { id: 'angle', label: 'Incidence Angle (θ)', unit: '°', min: 0, max: 75, default: 28, step: 1 },
      { id: 'pitch', label: 'Bouligand Pitch (p)', unit: 'nm', min: 150, max: 240, default: 188, step: 2 },
    ],
  },

  plate13: {
    domain: 'Microscopic Silica · Diatom Bio-Optics',
    equation: 'Si(OH)₄ → SiO₂·nH₂O,   dₙ₊₁ = dₙ − 2·t_girdle',
    equationNote: 'Centric frustule radial costae & MacDonald–Pfitzer mitotic reduction',
    facts: [
      { key: 'silica', label: 'Frustule composition', value: 'Biogenic opaline SiO₂·nH₂O', status: 'verified', source: 'Round, Crawford & Mann (1990), The Diatoms' },
      { key: 'o2_share', label: 'Global O₂ contribution', value: '~20% of Earth primary production', status: 'verified', source: 'Field et al. (1998), Science 281' },
      { key: 'mp_rule', label: 'Size reduction law', value: 'MacDonald–Pfitzer (epitheca > hypotheca)', status: 'verified', source: 'MacDonald (1869) · Pfitzer (1869)' },
      { key: 'microalgae', label: 'Trichome reference', value: 'Arthrospira platensis helix', status: 'verified', source: 'food-atlas/arthrospira-platensis.png' },
    ],
    params: [
      { id: 'costae', label: 'Radial Costae (N)', unit: 'ribs', min: 16, max: 48, default: 30, step: 2 },
      { id: 'pores', label: 'Areola Ring Freq', unit: 'rings', min: 12, max: 28, default: 19, step: 1 },
      { id: 'spin', label: 'Stage Rotation', unit: 'rad/s', min: 0.0, max: 0.5, default: 0.08, step: 0.01 },
    ],
  },

  plate14: {
    domain: 'Emergent Transport · Slime Mold PDE',
    equation: '∂C/∂t = D∇²C − λC + ∑ δ(x − xᵢ),   θ ← argmax(C_L, C_F, C_R)',
    equationNote: 'Jones (2010) chemotactic agent-trail solver & cytoplasmic oscillation',
    facts: [
      { key: 'shuttle', label: 'Shuttle-streaming period', value: 'T ≈ 60–120 s (~90 s mean)', status: 'verified', source: 'Kamiya (1959) · Physarum polycephalum' },
      { key: 'tokyo', label: 'Steiner-loop efficiency', value: 'Matches rail transport / fault tolerance', status: 'verified', source: 'Tero et al. (2010), Science 327:439' },
      { key: 'agent_law', label: '3-sensor steering model', value: 'FL / F / FR chemoattractant sampling', status: 'verified', source: 'Jones (2010), Artificial Life 16:127' },
    ],
    params: [
      { id: 'sensorAngle', label: 'Sensor Angle (θs)', unit: '°', min: 15, max: 72, default: 30, step: 1 },
      { id: 'sensorDist', label: 'Sensor Reach (ds)', unit: 'px', min: 4, max: 14, default: 7.5, step: 0.5 },
      { id: 'decay', label: 'Trail Persistence', unit: 'frac', min: 0.84, max: 0.96, default: 0.92, step: 0.005 },
    ],
  },

  plate15: {
    domain: 'Fractal Morphogenesis · Meristem Identity',
    equation: 'θₙ = n · 137.508°,   r = a·e^(bθ)   (recursive primordia)',
    equationNote: 'Self-similar Romanesco curd spiral (Azpeitia et al. 2021)',
    facts: [
      { key: 'gene_switch', label: 'Fractal curd mechanism', value: 'Transient floral-to-inflorescence reversion', status: 'verified', source: 'Azpeitia et al. (2021), Science 373' },
      { key: 'golden', label: 'Meristem divergence', value: '137.508° (Fibonacci 5, 8, 13, 21)', status: 'verified', source: 'Azpeitia et al. (2021) · Blossfeldt' },
      { key: 'specimen', label: 'Botanical reference', value: 'Brassica oleracea var. botrytis', status: 'verified', source: 'food-atlas/brassica-oleracea-var-botrytis.png' },
    ],
    params: [
      { id: 'tightness', label: 'Spiral Tightness', unit: 'exp', min: 0.0, max: 1.0, default: 0.50, step: 0.01 },
      { id: 'subBuds', label: 'Sub-floret Order', unit: 'buds', min: 6, max: 21, default: 15, step: 1 },
      { id: 'spin', label: 'Meristem Turn Rate', unit: 'rad/s', min: 0.0, max: 0.5, default: 0.14, step: 0.01 },
    ],
  },

  plate16: {
    domain: 'Fluvial Geomorphology · Alluvial Braiding',
    equation: 'θ(s) = ω · cos(2πs/L),   L = 1.4 · A^0.6   (Hack’s Law)',
    equationNote: 'Langbein–Leopold sine-generated meanders & alluvial basin scaling',
    facts: [
      { key: 'hack', label: 'Hack’s drainage scaling', value: 'L ∝ A^0.56–0.60', status: 'verified', source: 'Hack (1957), USGS Prof. Paper 294-B' },
      { key: 'sinuosity', label: 'Self-organized criticality', value: 'Mean sinuosity S ≈ π (3.14)', status: 'verified', source: 'Stølum (1996), Science 271:1710' },
      { key: 'meander_eq', label: 'Minimum-variance bend', value: 'Sine-generated curve θ(s)', status: 'verified', source: 'Langbein & Leopold (1966), USGS 422-H' },
    ],
    params: [
      { id: 'sinuosity', label: 'Channel Sinuosity', unit: 'rel', min: 0.05, max: 1.0, default: 0.55, step: 0.01 },
      { id: 'flow', label: 'Discharge Velocity', unit: 'm/s', min: 0.2, max: 2.8, default: 1.1, step: 0.05 },
      { id: 'braids', label: 'Braid Thread Density', unit: 'rel', min: 0.2, max: 1.0, default: 0.65, step: 0.02 },
    ],
  },

  plate17: {
    domain: 'Magnetosphere · Solar–Earth Coupling',
    equation: 'r = L · cos²(λ),   Kp ∈ [0, 9]   (Geomagnetic storm scale)',
    equationNote: 'Dipole L-shell field lines, Birkeland currents & emission altitudes',
    facts: [
      { key: 'dipole', label: 'Dipole field-line law', value: 'r = L · cos²(λ)', status: 'verified', source: 'McIlwain (1961), JGR 66:3681' },
      { key: 'o_green', label: 'O(¹S) / O(¹D) emissions', value: '557.7 nm (~100–180 km) · 630.0 nm (~300 km)', status: 'verified', source: 'NOAA Space Weather Prediction Center' },
      { key: 'n2_blue', label: 'N₂⁺ first negative band', value: '427.8 nm (~95 km lower edge)', status: 'verified', source: 'Vallance Jones (1974), Aurora' },
      { key: 'oval', label: 'Quiet auroral oval', value: '65°–75° geomagnetic latitude', status: 'verified', source: 'Feldstein & Starkov (1967)' },
    ],
    params: [
      { id: 'kp', label: 'Geomagnetic Kp Index', unit: 'Kp', min: 1.0, max: 9.0, default: 5.4, step: 0.1 },
      { id: 'curtains', label: 'Plasma Curtain Energy', unit: 'keV', min: 1.0, max: 12.0, default: 5.5, step: 0.2 },
      { id: 'alfven', label: 'Alfvén Wave Rate', unit: 'Hz', min: 0.05, max: 1.2, default: 0.35, step: 0.02 },
    ],
  },

  plate18: {
    domain: 'Marine Bio-Calcification · Scleractinia',
    equation: 'Ca²⁺ + 2HCO₃⁻ ⇌ CaCO₃(aragonite) + CO₂ + H₂O',
    equationNote: 'Diffusive boundary-layer coral branching & hexameral calyx symmetry',
    facts: [
      { key: 'aragonite', label: 'Skeletal polymorph', value: 'Orthorhombic CaCO₃ (aragonite)', status: 'verified', source: 'Allemand et al. (2011), Coral Reefs' },
      { key: 'septa', label: 'Hexacorallia symmetry', value: '6 primary + 6 secondary septa', status: 'verified', source: 'Veron (2000), Corals of the World' },
      { key: 'diff_growth', label: 'Morphogenesis driver', value: 'Nutrient-diffusion + irradiance gradient', status: 'verified', source: 'Merks et al. (2003), Proc. R. Soc. B' },
      { key: 'acid_risk', label: 'Planetary boundary', value: 'Ocean acidification breached (2025)', status: 'verified', source: 'PIK Planetary Health Check (2026) · DATA.md' },
    ],
    params: [
      { id: 'spread', label: 'Branching Spread', unit: 'rel', min: 0.0, max: 1.0, default: 0.48, step: 0.01 },
      { id: 'depth', label: 'Colony Growth Depth', unit: 'gen', min: 3, max: 6, default: 5, step: 1 },
      { id: 'polyp', label: 'Polyp Pulse Rhythm', unit: 'Hz', min: 0.2, max: 2.5, default: 1.2, step: 0.05 },
    ],
  },

  plate19: {
    domain: 'Food & Botany · Voronoi Aril Packing',
    equation: 'V(pᵢ) = { x ∈ Ω : ‖x − pᵢ‖ ≤ ‖x − pⱼ‖ }   (confined turgor)',
    equationNote: 'Polyhedral aril tessellation inside carpellary pericarp chambers',
    facts: [
      { key: 'aril_count', label: 'Arils per fruit', value: '600–800 juicy sarcotesta arils', status: 'verified', source: 'Holland et al. (Hort. Rev. 35, 2009)' },
      { key: 'chambers', label: 'Carpellary chambers', value: '5–7 membranous locules', status: 'verified', source: 'food-atlas/punica-granatum.png · Lythraceae' },
      { key: 'blossom', label: 'Flower morphology', value: 'Urceolate crimson calyx, 5–8 petals', status: 'verified', source: 'food-atlas/punica-granatum.png' },
    ],
    params: [
      { id: 'turgor', label: 'Aril Turgor / Ripeness', unit: 'frac', min: 0.20, max: 1.0, default: 0.86, step: 0.01 },
      { id: 'chambers', label: 'Carpellary Chambers', unit: 'loc', min: 4, max: 7, default: 5, step: 1 },
      { id: 'bloom', label: 'Blossom Anthesis', unit: 'frac', min: 0.10, max: 1.0, default: 0.78, step: 0.01 },
    ],
  },

  plate20: {
    domain: 'Food & Botany · Sunflower Anthesis Wave',
    equation: 'θₙ = n · 137.507764°,   r_wave(t) = R · (1 − t / T_anth)',
    equationNote: 'Centripetal 7-day disc floret anthesis wave & 34×55 Fibonacci parastichy',
    facts: [
      { key: 'parastichy', label: 'Dominant parastichy', value: '34 & 55 (up to 89 & 144)', status: 'verified', source: 'Swinton et al. (R. Soc. Open Sci. 2016)' },
      { key: 'heliotrop', label: 'Circadian tracking', value: 'East → West auxin growth rhythm', status: 'verified', source: 'Atamian et al. (Science 353, 2016)' },
      { key: 'specimen', label: 'Reference plate', value: 'Helianthus annuus', status: 'verified', source: 'food-atlas/helianthus-annuus.png' },
    ],
    params: [
      { id: 'anthesis', label: 'Anthesis Wave Depth', unit: 'frac', min: 0.0, max: 1.0, default: 0.52, step: 0.01 },
      { id: 'rays', label: 'Ray Ligule Unfurl', unit: 'frac', min: 0.10, max: 1.0, default: 0.92, step: 0.01 },
      { id: 'florets', label: 'Disc Floret Count', unit: 'N', min: 220, max: 900, default: 620, step: 20 },
    ],
  },

  plate21: {
    domain: 'Food & Botany · Floral Kinematics & Tendril Physics',
    equation: 'κ(s) = κ₀ · tanh((s − s₀)/w)   (tendril perversion L ⇄ R)',
    equationNote: '5-fold corona symmetry & zero-net-twist chiral tendril coiling',
    facts: [
      { key: 'symmetry', label: 'Floral plan', value: '10 tepals · 5 stamens · 3 stigmas', status: 'verified', source: 'Passifloraceae Monograph' },
      { key: 'perversion', label: 'Tendril perversion', value: 'Opposite helices preserve zero net twist', status: 'verified', source: 'Goriely & Tabor (PRL 80, 1998)' },
      { key: 'fruit_ref', label: 'Fruit & leaf plate', value: 'Passiflora edulis', status: 'verified', source: 'food-atlas/passiflora-edulis.png' },
    ],
    params: [
      { id: 'bloom', label: 'Corona Anthesis', unit: 'frac', min: 0.10, max: 1.0, default: 0.88, step: 0.01 },
      { id: 'filaments', label: 'Corona Filaments', unit: 'N', min: 36, max: 108, default: 72, step: 4 },
      { id: 'tendril', label: 'Tendril Helical Coils', unit: 'rel', min: 0.10, max: 1.0, default: 0.65, step: 0.02 },
    ],
  },

  plate22: {
    domain: 'Food & Botany · Hesperidium & Micro-Jet Fluidics',
    equation: 'v_jet ≈ √(2ΔP / ρ) > 10 m/s   (Rayleigh–Plateau breakup)',
    equationNote: 'Osmotic juice-vesicle packing & schizolysigenous oil-gland rupture',
    facts: [
      { key: 'oil_jet', label: 'Oil-gland jet speed', value: '>10 m/s (~5,000 g acceleration)', status: 'verified', source: 'Smith et al. (PNAS 115, 2018)' },
      { key: 'winged', label: 'Diagnostic leaf trait', value: 'Broadly winged heart-shaped petiole', status: 'verified', source: 'food-atlas/citrus-maxima.png' },
      { key: 'locules', label: 'Carpellary locules', value: '10–16 radial vesicle chambers', status: 'verified', source: 'Rutaceae Fruit Anatomy' },
    ],
    params: [
      { id: 'turgor', label: 'Vesicle Turgor', unit: 'frac', min: 0.25, max: 1.0, default: 0.85, step: 0.01 },
      { id: 'locules', label: 'Carpellary Locules', unit: 'seg', min: 8, max: 16, default: 12, step: 1 },
      { id: 'jet', label: 'Oil-Gland Jet Rate', unit: 'Hz', min: 0.10, max: 1.0, default: 0.65, step: 0.02 },
    ],
  },

  plate23: {
    domain: 'Food & Botany · Clonal Bulb Organogenesis',
    equation: 'N_cloves = N_outer + N_inner   (axillary meristem whorls)',
    equationNote: 'Photoperiod-triggered concentric clove swelling & germination',
    facts: [
      { key: 'whorls', label: 'Clove arrangement', value: '2 concentric whorls around scape', status: 'verified', source: 'food-atlas/allium-sativum.png' },
      { key: 'bulb_trig', label: 'Bulbification cue', value: 'Long-day photoperiod (>14 h) + vernalization', status: 'verified', source: 'Brewster (Alliums, CABI)' },
      { key: 'tunic', label: 'Protective sheath', value: 'Parallel-veined monocot papery tunics', status: 'verified', source: 'food-atlas/allium-sativum.png' },
    ],
    params: [
      { id: 'sprout', label: 'Sprouting Progress', unit: 'frac', min: 0.0, max: 1.0, default: 0.58, step: 0.01 },
      { id: 'outerCloves', label: 'Outer Whorl Cloves', unit: 'N', min: 7, max: 15, default: 11, step: 1 },
      { id: 'innerCloves', label: 'Inner Whorl Cloves', unit: 'N', min: 4, max: 10, default: 7, step: 1 },
    ],
  },

  plate24: {
    domain: 'Cryosphere · Swiss Glacier Mass Balance',
    equation: 'ε̇ = A · τⁿ  (n ≈ 3, Glen’s Flow Law) · u(z) = uₛ[1 − (z/H)⁴]',
    equationNote: 'Grosser Aletschgletscher creep velocity & verified GLAMOS 2026 loss',
    facts: [
      { key: 'vol_2026', label: 'Swiss glacier ice (end 2026)', value: '42.6 km³ remaining', status: 'verified', source: 'GLAMOS (23 Sep 2026) · Potentialˢ DATA.md' },
      { key: 'loss_2026', label: '2025/26 annual ice loss', value: '−5.5% (~−20% since 2021)', status: 'verified', source: 'GLAMOS doi:10.18752/annualrep_2026' },
      { key: 'zero_days', label: '0°C line > 4000 m (2026)', value: '76 days (May–Sep record)', status: 'verified', source: 'GLAMOS 2026 · Potentialˢ DATA.md' },
      { key: 'glen_exp', label: 'Glen’s creep exponent', value: 'n ≈ 3.0 (polycrystalline ice)', status: 'verified', source: 'Glen (Proc. R. Soc. A, 1955)' },
    ],
    params: [
      { id: 'warming', label: 'CH Warming Anomaly', unit: '+°C', min: 0.0, max: 4.5, default: 2.9, step: 0.1 },
      { id: 'glenN', label: 'Glen Creep Exp (n)', unit: 'exp', min: 1.5, max: 4.0, default: 3.0, step: 0.1 },
      { id: 'flow', label: 'Ice Flow Speed', unit: 'rel', min: 0.1, max: 2.5, default: 1.0, step: 0.05 },
    ],
  },

  plate25: {
    domain: 'Cryosphere · Hexagonal Ice Ih Crystal Physics',
    equation: 'Habit = f(T, σ)   ·   C6v symmetry (60° basal lattice)',
    equationNote: 'Ukichiro Nakaya temperature × supersaturation snow-crystal morphology',
    facts: [
      { key: 'dendrite_t', label: 'Stellar dendrite peak', value: 'T ≈ −15 °C at high supersaturation', status: 'verified', source: 'Nakaya (1954) · Libbrecht (2005)' },
      { key: 'lattice', label: 'Crystal lattice', value: 'Hexagonal Ice Ih (60° branches)', status: 'verified', source: 'Petrenko & Whitworth (Physics of Ice)' },
      { key: 'plates_t', label: 'Plate / column shifts', value: '−2 °C plates · −6 °C columns · −15 °C dendrites', status: 'verified', source: 'Libbrecht (Rep. Prog. Phys. 68, 2005)' },
    ],
    params: [
      { id: 'tempC', label: 'Cloud Temperature (T)', unit: '°C', min: -22.0, max: -1.5, default: -15.0, step: 0.2 },
      { id: 'supersat', label: 'Vapor Supersaturation', unit: 'rel', min: 0.10, max: 1.0, default: 0.78, step: 0.01 },
      { id: 'spin', label: 'Drift Rotation', unit: 'rel', min: 0.0, max: 1.5, default: 0.35, step: 0.05 },
    ],
  },

  plate26: {
    domain: 'Living Collectives · Topological Flocking & Sync',
    equation: 'dθᵢ/dt = ωᵢ + (K/N)∑ sin(θⱼ − θᵢ)   ·   k_topological = 6–7 NN',
    equationNote: 'Ballerini 7-neighbor scale-free flock waves & Kuramoto phase sync',
    facts: [
      { key: 'topological', label: 'Interaction neighborhood', value: '6–7 topological nearest neighbors', status: 'verified', source: 'Ballerini et al. (PNAS 105, 2008)' },
      { key: 'scale_free', label: 'Velocity correlation', value: 'Scale-free across full flock span', status: 'verified', source: 'Cavagna et al. (PNAS 107, 2010)' },
      { key: 'kuramoto', label: 'Sync transition', value: 'Phase coherence R > 0 above K_c', status: 'verified', source: 'Kuramoto (1975) · Strogatz (Sync)' },
    ],
    params: [
      { id: 'neighbors', label: 'Topological Neighbors (k)', unit: 'NN', min: 3, max: 12, default: 7, step: 1 },
      { id: 'cohesion', label: 'Flock Cohesion', unit: 'rel', min: 0.2, max: 2.0, default: 1.0, step: 0.05 },
      { id: 'coupling', label: 'Kuramoto Coupling (K)', unit: 'K', min: 0.0, max: 1.5, default: 0.75, step: 0.05 },
    ],
  },
};

export function registerDynamicFacts(factsMap) {
  if (!factsMap || typeof factsMap !== 'object') return;
  for (const [id, spec] of Object.entries(factsMap)) {
    FACTS_LEDGER[id] = spec;
  }
}

export function getPlateSpec(plateId) {
  return FACTS_LEDGER[plateId] || null;
}

export function getDefaultParamMap(plateId) {
  const spec = FACTS_LEDGER[plateId];
  const map = {};
  if (!spec) return map;
  for (const p of spec.params) map[p.id] = p.default;
  return map;
}
