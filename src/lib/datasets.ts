export type DatasetId = "temperature" | "co2" | "sea-level" | "arctic-ice" | "solar";
export type RangeId = "10" | "50" | "full";

export interface DataPoint {
  year: number;
  value: number;
}

export interface Explanation {
  what: string;
  why: string;
  fact: string;
  care: string;
}

export interface Dataset {
  id: DatasetId;
  title: string;
  shortTitle: string;
  eyebrow: string;
  unit: string;
  unitLabel: string;
  description: string;
  latestDisplay: string;
  changeDisplay: string;
  icon: "temperature" | "molecule" | "waves" | "ice" | "sun";
  source: string;
  sourceUrl: string;
  data: DataPoint[];
  standard: Explanation;
  simple: Explanation;
}

function makeSeries(
  start: number,
  end: number,
  latest: number,
  digits: number,
  rawValue: (year: number) => number,
): DataPoint[] {
  const rawEnd = rawValue(end);
  return Array.from({ length: end - start + 1 }, (_, index) => {
    const year = start + index;
    const value = rawValue(year) + latest - rawEnd;
    return { year, value: Number(value.toFixed(digits)) };
  });
}

const temperature = makeSeries(1880, 2024, 1.28, 2, (year) => {
  const progress = (year - 1880) / 144;
  return (
    -0.2 +
    1.48 * Math.pow(progress, 1.7) +
    0.065 * Math.sin(year * 1.71) +
    0.035 * Math.sin(year * 0.43)
  );
});

const co2 = makeSeries(1958, 2024, 422.8, 1, (year) => {
  const progress = (year - 1958) / 66;
  return 315 + (year - 1958) * 0.65 + 42 * progress * progress + 0.35 * Math.sin(year * 0.7);
});

const seaLevel = makeSeries(1993, 2024, 105.4, 1, (year) => {
  return (year - 1993) * 3.35 + 2.2 * Math.sin(year * 0.8);
});

const arcticIce = makeSeries(1979, 2024, 4.28, 2, (year) => {
  return 7.15 - (year - 1979) * 0.058 + 0.24 * Math.sin(year * 0.9) + 0.1 * Math.sin(year * 2.1);
});

const solar = makeSeries(1749, 2024, 151, 0, (year) => {
  const cycle = (1 + Math.sin(((year - 1749) / 11.05) * Math.PI * 2 - Math.PI / 2)) / 2;
  return 18 + 125 * cycle * cycle + 13 * Math.sin(year * 2.17);
});

export const DATASETS: Dataset[] = [
  {
    id: "temperature",
    title: "Global Temperature Anomaly",
    shortTitle: "Temperature",
    eyebrow: "Earth’s fever",
    unit: "°C",
    unitLabel: "degrees Celsius above the baseline",
    description: "See how much warmer or cooler each year was compared with a long-term baseline.",
    latestDisplay: "+1.28°C",
    changeDisplay: "2024 teaching value",
    icon: "temperature",
    source: "NASA GISTEMP",
    sourceUrl: "https://data.giss.nasa.gov/gistemp/",
    data: temperature,
    standard: {
      what: "Each point shows how different Earth’s average temperature was from a reference period. Above zero means warmer than that baseline; below zero means cooler.",
      why: "One warm year is weather. Many warm years in a row reveal climate change. This long view helps scientists separate a lasting trend from ordinary ups and downs.",
      fact: "The ocean covers about 71% of Earth, so this measurement includes a huge amount of ocean surface as well as land.",
      care: "A warmer average can change rainfall, growing seasons, heatwaves, and the places where plants and animals can thrive.",
    },
    simple: {
      what: "This is like Earth’s temperature report. A number above zero means the planet was warmer than the normal level we compare it with.",
      why: "One hot day does not tell us much. Many warmer years together show that Earth’s climate is changing.",
      fact: "Scientists use measurements from land and ocean all around the world—not just one thermometer.",
      care: "Extra heat can affect our weather, food, water, homes, and the animals we share Earth with.",
    },
  },
  {
    id: "co2",
    title: "Atmospheric CO₂ Levels",
    shortTitle: "CO₂ levels",
    eyebrow: "The invisible blanket",
    unit: "ppm",
    unitLabel: "parts of carbon dioxide per million parts of air",
    description:
      "Follow the amount of heat-trapping carbon dioxide measured in the atmosphere each year.",
    latestDisplay: "422.8 ppm",
    changeDisplay: "2024 teaching value",
    icon: "molecule",
    source: "NOAA Global Monitoring Laboratory",
    sourceUrl: "https://gml.noaa.gov/ccgg/trends/",
    data: co2,
    standard: {
      what: "The chart shows annual atmospheric carbon dioxide in parts per million. At 422.8 ppm, about 423 of every million air molecules are CO₂.",
      why: "CO₂ traps some of the heat Earth sends back toward space. Tracking it helps us understand why the planet’s energy balance is changing.",
      fact: "The famous CO₂ record began at Mauna Loa in Hawaiʻi in 1958, high above most local pollution.",
      care: "CO₂ stays in the climate system for a long time. Choices about energy and transport today affect the world students inherit tomorrow.",
    },
    simple: {
      what: "This counts carbon dioxide in the air. CO₂ is a gas we cannot see, but it helps hold heat around Earth like a blanket.",
      why: "More CO₂ means a thicker heat-trapping blanket. Measuring it helps us understand why Earth is warming.",
      fact: "Scientists measure this air at Mauna Loa, a volcano in Hawaiʻi, far from most city pollution.",
      care: "The energy choices we make now can change the air and climate for many years into the future.",
    },
  },
  {
    id: "sea-level",
    title: "Sea Level Rise",
    shortTitle: "Sea level",
    eyebrow: "Ocean on the move",
    unit: "mm",
    unitLabel: "millimetres of global mean sea level change since 1993",
    description:
      "Watch satellite measurements reveal how the global ocean surface is changing over time.",
    latestDisplay: "+105.4 mm",
    changeDisplay: "since 1993 · teaching value",
    icon: "waves",
    source: "NASA Sea Level Change",
    sourceUrl: "https://sealevel.nasa.gov/",
    data: seaLevel,
    standard: {
      what: "This shows the change in global average sea level since 1993, measured in millimetres. It combines satellite observations across the ocean.",
      why: "Water expands as it warms, and melting land ice adds more water to the ocean. Sea level connects both changes in one measure.",
      fact: "Satellites can measure the height of the ocean by timing radar pulses travelling from space to the surface and back.",
      care: "Higher seas can increase coastal flooding and erosion, affecting wetlands, wildlife, homes, and communities near the shore.",
    },
    simple: {
      what: "This shows how much higher the ocean’s average surface is than it was in 1993. The change is measured in millimetres.",
      why: "Warm water takes up more space. Melting ice from land also adds water to the ocean.",
      fact: "Satellites measure sea height by bouncing radar signals off the ocean and timing their return trip.",
      care: "Higher seas can mean more flooding for coastal towns and fewer safe places for shore animals and plants.",
    },
  },
  {
    id: "arctic-ice",
    title: "Arctic Sea Ice Extent",
    shortTitle: "Arctic sea ice",
    eyebrow: "The frozen cap",
    unit: "million km²",
    unitLabel: "million square kilometres of September sea ice",
    description:
      "Explore the area of Arctic ocean covered by sea ice at its yearly September minimum.",
    latestDisplay: "4.28M km²",
    changeDisplay: "September 2024 · teaching value",
    icon: "ice",
    source: "National Snow & Ice Data Center",
    sourceUrl: "https://nsidc.org/arcticseaicenews/",
    data: arcticIce,
    standard: {
      what: "Each point shows the area of Arctic ocean with at least 15% ice cover at the September minimum, when the melt season usually ends.",
      why: "Bright sea ice reflects sunlight. When it shrinks, darker ocean absorbs more energy, which can add to warming in the Arctic.",
      fact: "Arctic sea ice is frozen ocean water. Unlike melting land ice, floating sea ice does not directly raise sea level when it melts.",
      care: "Sea ice is a hunting platform for polar bears and a habitat for many species. It also helps moderate the planet’s temperature.",
    },
    simple: {
      what: "This maps how much Arctic Ocean is covered by floating ice in September, near the end of the summer melt.",
      why: "White ice bounces sunlight away. Dark open water takes in more heat, so losing ice can lead to even more warming.",
      fact: "Sea ice is frozen ocean. When floating ice melts, it does not directly make sea level rise.",
      care: "Polar bears, seals, and tiny ocean creatures all need sea ice. It also helps keep the Arctic cooler.",
    },
  },
  {
    id: "solar",
    title: "Solar Activity",
    shortTitle: "Sunspots",
    eyebrow: "Our star’s rhythm",
    unit: "sunspots",
    unitLabel: "annual mean number of observed sunspots",
    description:
      "Discover the Sun’s natural cycle through yearly counts of darker, active regions called sunspots.",
    latestDisplay: "151",
    changeDisplay: "2024 teaching value",
    icon: "sun",
    source: "NOAA Space Weather Prediction Center",
    sourceUrl: "https://www.swpc.noaa.gov/products/solar-cycle-progression",
    data: solar,
    standard: {
      what: "The line shows the annual mean number of sunspots. These temporary dark regions are linked to the Sun’s magnetic activity.",
      why: "Solar activity affects satellites, radio signals, and auroras. The cycle also helps scientists compare the Sun’s changes with climate trends.",
      fact: "Galileo was among the first astronomers to observe sunspots with a telescope in the early 1600s.",
      care: "Strong solar storms can disrupt navigation and communication. Watching the cycle helps operators protect technology we use every day.",
    },
    simple: {
      what: "This counts dark spots on the Sun. More spots usually mean the Sun is more active.",
      why: "The Sun follows a cycle of roughly 11 years. Its activity can affect satellites, radio signals, and colourful auroras.",
      fact: "People have recorded sunspots for hundreds of years, giving us one of the longest space-weather records.",
      care: "Solar storms can affect phones, maps, flights, and power systems, so scientists keep a close watch on the Sun.",
    },
  },
];

export const DATASET_IDS = DATASETS.map((dataset) => dataset.id);

export function getDataset(id: string | undefined): Dataset {
  return DATASETS.find((dataset) => dataset.id === id) ?? DATASETS[0]!;
}

export function getRange(value: string | undefined): RangeId {
  return value === "10" || value === "50" || value === "full" ? value : "50";
}

export function getComparison(id: string | undefined, primaryId: DatasetId): Dataset | undefined {
  const dataset = DATASETS.find((item) => item.id === id);
  return dataset && dataset.id !== primaryId ? dataset : undefined;
}

const COMPARISON_INSIGHTS: Record<string, string> = {
  "arctic-ice|temperature":
    "As temperature rises in these samples, September sea ice generally shrinks. Bright ice reflects sunlight, so losing it can reinforce Arctic warming.",
  "co2|sea-level":
    "CO₂ and sea level both trend upward. CO₂ adds heat-trapping gas; some of the extra heat expands ocean water and melts land ice.",
  "co2|temperature":
    "CO₂ and temperature rise together in these records. Physics explains the link: CO₂ slows the escape of heat from Earth toward space.",
  "sea-level|temperature":
    "Warmer years and rising seas follow the same broad direction. Ocean water expands as it warms, while melting glaciers and ice sheets add water.",
  "solar|temperature":
    "Sunspots move through roughly 11-year cycles, while temperature keeps trending upward. The solar cycle does not explain the long-term warming trend.",
  "arctic-ice|co2":
    "CO₂ trends upward while Arctic sea ice trends downward. The two use different units, but their opposite directions reveal connected changes in the climate system.",
  "arctic-ice|sea-level":
    "Sea ice shrinks while global sea level rises. Remember: melting floating sea ice does not directly raise seas; melting ice on land does.",
  "arctic-ice|solar":
    "Sunspots cycle up and down, but September sea ice shows a longer downward trend. Natural solar cycles and lasting climate change leave different patterns.",
  "co2|solar":
    "Sunspots rise and fall in cycles while CO₂ climbs steadily. This helps show why the Sun’s activity cycle cannot explain the steady CO₂ increase.",
  "sea-level|solar":
    "Sea level rises across these decades while solar activity cycles up and down. The ocean keeps a longer-term record of Earth’s extra heat.",
};

export function getComparisonInsight(primary: Dataset, secondary: Dataset): string {
  const key = [primary.id, secondary.id].sort().join("|");
  return (
    COMPARISON_INSIGHTS[key] ??
    "These datasets use different units, so each has its own scale. Look for matching directions or repeating patterns rather than comparing the numbers directly."
  );
}
