export type SensorObject = {
  id: string;
  name: string;
  type: "SATELLITE" | "AIRCRAFT" | "SHIP" | "GROUND";
  sensorType: "SAR" | "EO" | "RF" | "MSI";
  country: string;
  altitudeKm: number;
  orbit: "LEO" | "MEO" | "GEO";
  color: string;
  launchYear?: number;
  resolution?: string;
};

export type AOICoverage = {
  id: string;
  name: string;
  lat: number;
  lon: number;
  radiusKm: number;
};

// Generate mock sensors with reproducible randomness
function seededRandom(seed: number) {
  let value = seed;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

const countries = ["US", "CIS", "UK", "PRC", "JPN", "FRA", "DEU", "ITA"];
const sensorTypes: Array<"SAR" | "EO" | "RF" | "MSI"> = ["SAR", "EO", "RF", "MSI"];
const orbits: Array<"LEO" | "MEO" | "GEO"> = ["LEO", "MEO", "GEO"];
const resolutions = ["0.25m", "0.5m", "0.9m", "1m", "3.3m", "5m"];

const colors = {
  SAR: "#3b82f6", // blue
  EO: "#10b981", // green
  RF: "#f59e0b", // amber
  MSI: "#8b5cf6", // purple
};

export function generateMockSensors(count: number = 800): SensorObject[] {
  const sensors: SensorObject[] = [];
  const rng = seededRandom(12345);

  for (let i = 0; i < count; i++) {
    const sensorType = sensorTypes[Math.floor(rng() * sensorTypes.length)];
    const orbit = orbits[Math.floor(rng() * orbits.length)];
    const country = countries[Math.floor(rng() * countries.length)];
    
    let altitudeKm = 400;
    if (orbit === "LEO") altitudeKm = 200 + rng() * 600;
    else if (orbit === "MEO") altitudeKm = 2000 + rng() * 20000;
    else altitudeKm = 35786; // GEO

    sensors.push({
      id: `SENSOR-${String(i + 1).padStart(6, "0")}`,
      name: `${country}-${sensorType}-${i + 1}`,
      type: orbit === "GEO" ? "SATELLITE" : rng() > 0.7 ? "SATELLITE" : rng() > 0.5 ? "AIRCRAFT" : "SATELLITE",
      sensorType,
      country,
      altitudeKm,
      orbit,
      color: colors[sensorType],
      launchYear: 1957 + Math.floor(rng() * 67),
      resolution: resolutions[Math.floor(rng() * resolutions.length)],
    });
  }

  return sensors;
}

export const MOCK_SENSORS = generateMockSensors(800);

export const MOCK_AOIS: AOICoverage[] = [
  {
    id: "aoi-black-sea",
    name: "Black Sea AOI",
    lat: 44.0,
    lon: 30.0,
    radiusKm: 500,
  },
  {
    id: "aoi-eastern-europe",
    name: "Eastern Europe AOI",
    lat: 48.0,
    lon: 28.0,
    radiusKm: 800,
  },
  {
    id: "aoi-middle-east",
    name: "Middle East AOI",
    lat: 30.0,
    lon: 40.0,
    radiusKm: 1200,
  },
];


