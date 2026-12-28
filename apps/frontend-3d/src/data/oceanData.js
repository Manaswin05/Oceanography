// Ocean depth zones, visual atmosphere palettes, and creature metadata

export const OCEAN_ZONES = [
  {
    id: 'surface',
    label: 'Surface',
    scientificName: 'Air–Sea Interface',
    depthRange: '0 m',
    jumpDepth: 0,
    progressStart: 0.0,
    progressEnd: 0.09,
    align: 'center',
    tagline: 'Journey 10,984 meters beneath the waves.',
    description:
      'Scroll to descend through five pelagic worlds — from sunlit turquoise reefs to the crushing silence of the Challenger Deep.',
    accent: '#7ce8ff',
    bgColor: '#0c5c78',
    fogColor: '#0a526e',
    fogDensity: 0.016,
    ambientIntensity: 1.35,
  },
  {
    id: 'sunlight',
    label: 'Sunlight Zone',
    scientificName: 'Epipelagic Zone',
    depthRange: '0 – 200 m',
    jumpDepth: 95,
    progressStart: 0.1,
    progressEnd: 0.25,
    align: 'left',
    tagline: 'Where solar rays ignite 90% of marine life.',
    description:
      'Warm turquoise water alive with shimmering baitfish schools, gliding sea turtles, and sweeping manta rays dancing inside golden caustic shafts.',
    accent: '#4de1ff',
    bgColor: '#064266',
    fogColor: '#053b5e',
    fogDensity: 0.02,
    ambientIntensity: 1.05,
  },
  {
    id: 'twilight',
    label: 'Twilight Zone',
    scientificName: 'Mesopelagic Zone',
    depthRange: '200 – 1,000 m',
    jumpDepth: 560,
    progressStart: 0.27,
    progressEnd: 0.44,
    align: 'right',
    tagline: 'Sunlight fractures into drifting bioluminescence.',
    description:
      'Less than 1% of surface light reaches this indigo frontier. Translucent moon jellyfish pulse gently through falling marine snow while lanternfish flicker below.',
    accent: '#a78bfa',
    bgColor: '#061a3b',
    fogColor: '#051530',
    fogDensity: 0.026,
    ambientIntensity: 0.55,
  },
  {
    id: 'midnight',
    label: 'Midnight Zone',
    scientificName: 'Bathypelagic Zone',
    depthRange: '1,000 – 4,000 m',
    jumpDepth: 2300,
    progressStart: 0.46,
    progressEnd: 0.66,
    align: 'left',
    tagline: 'Perpetual darkness lit only by living light.',
    description:
      'No photon of sun has ever touched these waters. Pressure exceeds 300 atmospheres as anglerfish dangle hypnotic lures and glowing squid drift in silence.',
    accent: '#38bdf8',
    bgColor: '#020817',
    fogColor: '#020714',
    fogDensity: 0.032,
    ambientIntensity: 0.28,
  },
  {
    id: 'abyssal',
    label: 'Abyssal Zone',
    scientificName: 'Abyssopelagic Zone',
    depthRange: '4,000 – 6,000 m',
    jumpDepth: 4950,
    progressStart: 0.68,
    progressEnd: 0.84,
    align: 'right',
    tagline: 'Volcanic vents bloom on an alien seafloor.',
    description:
      'Near-freezing plains broken by hydrothermal chimneys belching mineral plumes. Here, dumbo octopuses hover and iridescent comb jellies refract spectral light.',
    accent: '#ff8a4c',
    bgColor: '#02030a',
    fogColor: '#020309',
    fogDensity: 0.034,
    ambientIntensity: 0.24,
  },
  {
    id: 'hadal',
    label: 'Hadal Zone',
    scientificName: 'Challenger Deep · Mariana Trench',
    depthRange: '6,000 – 10,984 m',
    jumpDepth: 10984,
    progressStart: 0.86,
    progressEnd: 1.0,
    align: 'center',
    tagline: 'The deepest frontier on Earth.',
    description:
      'Crushing pressure equivalent to fifty jumbo jets stacked overhead. Delicate translucent snailfish glide between towering trench walls in eternal night.',
    accent: '#f472b6',
    bgColor: '#010105',
    fogColor: '#010104',
    fogDensity: 0.036,
    ambientIntensity: 0.22,
  },
]

export const CREATURES = {
  turtle: {
    id: 'turtle',
    name: 'Green Sea Turtle',
    scientificName: 'Chelonia mydas',
    zone: 'Sunlight Zone',
    depthRange: '0 – 140 m',
    size: '1.0 – 1.5 m shell',
    diet: 'Seagrass, marine algae',
    accent: '#4de1ff',
    fact: 'Can hold its breath for up to five hours while resting under coral ledges by slowing its heart rate to just one beat every nine minutes.',
    adaptation: 'Hydrodynamic paddle-shaped front flippers let it cruise effortlessly across entire ocean basins.',
  },
  manta: {
    id: 'manta',
    name: 'Giant Oceanic Manta Ray',
    scientificName: 'Mobula birostris',
    zone: 'Sunlight Zone',
    depthRange: '0 – 180 m',
    size: 'Up to 7.0 m wingspan',
    diet: 'Plankton & tiny crustaceans',
    accent: '#7ce8ff',
    fact: 'Possesses the largest brain-to-body ratio of any fish on Earth and demonstrates self-recognition traits during behavioral studies.',
    adaptation: 'Wing-like pectoral fins produce lift like an underwater glider while funneling plankton through gill plates.',
  },
  fishSchool: {
    id: 'fishSchool',
    name: 'Silverside Reef School',
    scientificName: 'Atherinidae spp.',
    zone: 'Sunlight Zone',
    depthRange: '0 – 120 m',
    size: '10 – 18 cm each',
    diet: 'Copepods & micro-plankton',
    accent: '#9ef0ff',
    fact: 'Synchronize turns in milliseconds using their lateral line sensory organs, creating a shimmering optical illusion that confuses predators.',
    adaptation: 'Mirror-like silvery scales reflect ambient blue sunlight to vanish against the open water column.',
  },
  moonJelly: {
    id: 'moonJelly',
    name: 'Moon Jellyfish',
    scientificName: 'Aurelia aurita',
    zone: 'Twilight Zone',
    depthRange: '200 – 950 m',
    size: '25 – 40 cm bell',
    diet: 'Plankton, fish eggs, mollusks',
    accent: '#c084fc',
    fact: 'Made of 95% water with no brain, heart, or bones — pulsing via a decentralized nerve net that creates gentle propulsion vortices.',
    adaptation: 'Translucent tissues camouflage its silhouette against faint twilight light from above.',
  },
  lanternfish: {
    id: 'lanternfish',
    name: 'Bioluminescent Lanternfish',
    scientificName: 'Myctophidae spp.',
    zone: 'Twilight Zone',
    depthRange: '300 – 1,000 m',
    size: '8 – 15 cm',
    diet: 'Zooplankton & krill',
    accent: '#38bdf8',
    fact: 'Accounts for roughly 65% of all deep-sea fish biomass and conducts the largest daily vertical migration on the planet.',
    adaptation: 'Rows of ventral photophores match downwelling light to erase their shadow from predators below.',
  },
  anglerfish: {
    id: 'anglerfish',
    name: 'Abyssal Anglerfish',
    scientificName: 'Melanocetus johnsonii',
    zone: 'Midnight Zone',
    depthRange: '1,000 – 3,500 m',
    size: '15 – 22 cm',
    diet: 'Deep-sea fish & crustaceans',
    accent: '#67e8f9',
    fact: 'Its glowing fishing lure (esca) is powered by symbiotic bioluminescent bacteria that emit cool blue-green light invisible to many prey.',
    adaptation: 'An expandable jaw and translucent curved teeth prevent prey from escaping once lured into strike range.',
  },
  giantSquid: {
    id: 'giantSquid',
    name: 'Bioluminescent Deep Squid',
    scientificName: 'Architeuthis / Vampyroteuthis',
    zone: 'Midnight Zone',
    depthRange: '1,200 – 3,800 m',
    size: 'Up to 10 m with tentacles',
    diet: 'Deep-sea fish & smaller squid',
    accent: '#60a5fa',
    fact: 'Possesses eyes the size of dinner plates — the largest in the animal kingdom — engineered to detect faint bioluminescent flashes miles away.',
    adaptation: 'Jet-propulsion mantle and pulsing photophore fins allow rapid escapes through pitch-black abyssal currents.',
  },
  dumboOctopus: {
    id: 'dumboOctopus',
    name: 'Dumbo Octopus',
    scientificName: 'Grimpoteuthis spp.',
    zone: 'Abyssal Zone',
    depthRange: '3,000 – 6,000 m',
    size: '20 – 30 cm',
    diet: 'Crustaceans, worms, amphipods',
    accent: '#f9a8d4',
    fact: 'The deepest-living octopus known to science — glides silently by flapping two ear-like fins protruding from its mantle.',
    adaptation: 'Soft gelatinous body lacks an ink sac and withstands immense pressure without gas-filled organs.',
  },
  combJelly: {
    id: 'combJelly',
    name: 'Iridescent Comb Jelly',
    scientificName: 'Ctenophora spp.',
    zone: 'Abyssal Zone',
    depthRange: '3,500 – 5,800 m',
    size: '12 – 25 cm',
    diet: 'Tiny marine larvae & plankton',
    accent: '#34d399',
    fact: 'Its pulsing rainbow shimmer is not bioluminescence — it is pure light scattering off eight rows of beating microscopic cilia called combs.',
    adaptation: 'One of the oldest animal lineages on Earth, evolving over 500 million years ago.',
  },
  snailfish: {
    id: 'snailfish',
    name: 'Mariana Hadal Snailfish',
    scientificName: 'Pseudoliparis swirei',
    zone: 'Hadal Zone',
    depthRange: '6,800 – 8,200 m',
    size: '15 – 28 cm',
    diet: 'Trench amphipods & shrimp',
    accent: '#fda4af',
    fact: 'Thrives under pressure 800 times greater than sea level — enough to crush conventional steel submarines.',
    adaptation: 'Scaleless, semi-translucent body with unfused skull bones and high concentrations of pressure-stabilizing TMAO molecules.',
  },
}

// Physical ocean telemetry model based on depth in meters
export function getTelemetryAtDepth(depth) {
  const d = Math.max(0, Math.min(10984, depth))
  // Pressure increases ~1 atm per 10.07 meters
  const pressure = 1 + d / 10.07
  // Realistic thermocline curve: 25°C surface -> 4°C at 1000m -> 1.4°C in trench
  let temp
  if (d < 100) {
    temp = 25.0 - (d / 100) * 4.5
  } else if (d < 1000) {
    const t = (d - 100) / 900
    temp = 20.5 - Math.pow(t, 0.7) * 16.5
  } else {
    const t = (d - 1000) / 9984
    temp = 4.0 - t * 2.6
  }
  // Light attenuation (exponential decay, effectively 0 below 1000m)
  const light = d > 1000 ? 0 : Math.max(0, 100 * Math.exp(-d / 135))
  return {
    depth: Math.round(d),
    pressure: pressure < 100 ? pressure.toFixed(1) : Math.round(pressure).toLocaleString(),
    temp: temp.toFixed(1),
    light: light >= 1 ? Math.round(light) : light >= 0.05 ? light.toFixed(1) : '0',
  }
}

export function getActiveZone(progress) {
  for (let i = OCEAN_ZONES.length - 1; i >= 0; i--) {
    if (progress >= OCEAN_ZONES[i].progressStart - 0.03) {
      return OCEAN_ZONES[i]
    }
  }
  return OCEAN_ZONES[0]
}
