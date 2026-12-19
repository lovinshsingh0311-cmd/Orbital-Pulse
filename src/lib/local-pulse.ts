import { z } from "zod";

export interface LocalPlace {
  latitude: number;
  longitude: number;
  name: string;
}

const metric = z.number().finite().nullable();
const weatherSchema = z.object({
  timezone: z.string(),
  current: z.object({
    time: z.string(),
    temperature_2m: metric,
    apparent_temperature: metric,
    relative_humidity_2m: metric,
    wind_speed_10m: metric,
  }),
  daily: z.object({
    sunrise: z.array(z.string().nullable()),
    sunset: z.array(z.string().nullable()),
  }),
});
const airSchema = z.object({
  current: z.object({ time: z.string(), us_aqi: metric }),
  hourly: z.object({ time: z.array(z.string()), uv_index: z.array(metric) }),
});
const citySchema = z.object({
  results: z
    .array(
      z.object({
        id: z.number(),
        name: z.string(),
        latitude: z.number(),
        longitude: z.number(),
        admin1: z.string().optional(),
        country: z.string().optional(),
      }),
    )
    .optional(),
});

async function readJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const timeout = AbortSignal.timeout(15_000);
  const response = await fetch(url, {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  if (!response.ok) throw new Error("The live service is unavailable.");
  return response.json();
}

export async function searchCities(query: string, signal: AbortSignal): Promise<LocalPlace[]> {
  const params = new URLSearchParams({
    name: query.trim(),
    count: "6",
    language: "en",
    format: "json",
  });
  const result = citySchema.parse(
    await readJson(`https://geocoding-api.open-meteo.com/v1/search?${params}`, signal),
  );
  return (result.results ?? []).map((city) => ({
    latitude: city.latitude,
    longitude: city.longitude,
    name: [city.name, city.admin1, city.country].filter(Boolean).join(", "),
  }));
}

// This free endpoint only receives the device's own, permission-approved coordinates.
export async function nameDeviceLocation(
  place: LocalPlace,
  signal: AbortSignal,
): Promise<LocalPlace> {
  try {
    const params = new URLSearchParams({
      latitude: String(place.latitude),
      longitude: String(place.longitude),
      localityLanguage: "en",
    });
    const result = z
      .object({
        city: z.string().optional(),
        locality: z.string().optional(),
        countryName: z.string().optional(),
      })
      .parse(
        await readJson(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?${params}`,
          signal,
        ),
      );
    const locality = result.city || result.locality;
    return locality
      ? { ...place, name: [locality, result.countryName].filter(Boolean).join(", ") }
      : place;
  } catch {
    return place;
  }
}

export function nearestHourlyValue(
  times: string[],
  values: (number | null)[],
  current: string,
): number | null {
  const reference = Date.parse(`${current}Z`);
  let distance = Infinity;
  let value: number | null = null;
  times.forEach((time, index) => {
    const nextDistance = Math.abs(Date.parse(`${time}Z`) - reference);
    if (nextDistance < distance) {
      distance = nextDistance;
      value = values[index] ?? null;
    }
  });
  // Don't present a remote hour as a current UV reading.
  return distance <= 60 * 60 * 1000 ? value : null;
}

export async function fetchLocalPulse(place: LocalPlace, signal: AbortSignal) {
  const coords = {
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    timezone: "auto",
    forecast_days: "1",
  };
  const weatherParams = new URLSearchParams({
    ...coords,
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m",
    daily: "sunrise,sunset",
    wind_speed_unit: "kmh",
  });
  const airParams = new URLSearchParams({ ...coords, current: "us_aqi", hourly: "uv_index" });
  const [weather, air] = await Promise.all([
    readJson(`https://api.open-meteo.com/v1/forecast?${weatherParams}`, signal).then((data) =>
      weatherSchema.parse(data),
    ),
    readJson(`https://air-quality-api.open-meteo.com/v1/air-quality?${airParams}`, signal)
      .then((data) => airSchema.parse(data))
      .catch(() => null),
  ]);
  return {
    temperature: weather.current.temperature_2m,
    feelsLike: weather.current.apparent_temperature,
    humidity: weather.current.relative_humidity_2m,
    wind: weather.current.wind_speed_10m,
    aqi: air?.current.us_aqi ?? null,
    uv: air ? nearestHourlyValue(air.hourly.time, air.hourly.uv_index, weather.current.time) : null,
    sunrise: weather.daily.sunrise[0] ?? null,
    sunset: weather.daily.sunset[0] ?? null,
    updated: weather.current.time,
    airUpdated: air?.current.time ?? null,
    timezone: weather.timezone,
  };
}

export type LocalPulseData = Awaited<ReturnType<typeof fetchLocalPulse>>;

export function airQualityBand(aqi: number | null) {
  if (aqi === null)
    return {
      label: "Unavailable",
      color: "text-muted-foreground",
      explanation: "Air quality is not available here right now. Try refreshing later.",
    };
  if (aqi <= 50)
    return {
      label: "Good",
      color: "text-aurora",
      explanation: "The air quality is good. A pleasant time to enjoy being outdoors.",
    };
  if (aqi <= 100)
    return {
      label: "Moderate",
      color: "text-coral",
      explanation:
        "Sensitive people should take breaks and limit outdoor activity if they feel unwell.",
    };
  return {
    label: "Poor",
    color: "text-destructive",
    explanation:
      aqi > 200
        ? "The air is very unhealthy. Avoid outdoor exercise and follow local health advice."
        : "The air may affect your health. Limit outdoor exercise, especially if you have asthma.",
  };
}

export function temperatureExplanation(value: number | null): string {
  if (value === null) return "Temperature is not available right now.";
  if (value >= 30) return "It’s quite hot right now. Stay hydrated and take breaks in the shade.";
  if (value <= 5) return "It’s cold outside. Wear warm layers to stay comfortable.";
  if (value >= 20) return "It’s warm outside. Keep water nearby when you are active.";
  return "It’s fairly cool outside. A light layer may help you feel comfortable.";
}

export function uvExplanation(value: number | null): string {
  if (value === null)
    return "A current UV estimate is not available. Follow local sun-safety advice.";
  if (value >= 8)
    return "The sun’s rays are very strong. Wear sunscreen and a hat, and seek shade.";
  if (value >= 3) return "The sun’s rays can affect your skin. Use sunscreen and a hat outdoors.";
  return "UV is low right now, but it can change through the day.";
}

// API timestamps are already in the selected place's time zone, not the device's.
export function localClock(time: string | null): string {
  return time?.match(/T(\d{2}:\d{2})/)?.[1] ?? "Unavailable";
}
