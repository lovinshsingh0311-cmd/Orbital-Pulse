import { useCallback, useEffect, useRef, useState } from "react";
import {
  Droplets,
  Earth,
  LocateFixed,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  Sun,
  Sunrise,
  Sunset,
  Thermometer,
  Wind,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  airQualityBand,
  fetchLocalPulse,
  localClock,
  nameDeviceLocation,
  searchCities,
  temperatureExplanation,
  uvExplanation,
  type LocalPlace,
  type LocalPulseData,
} from "@/lib/local-pulse";

function Reading({
  title,
  value,
  explanation,
  icon: Icon,
  color = "text-primary",
}: {
  title: string;
  value: string;
  explanation: string;
  icon: LucideIcon;
  color?: string;
}) {
  return (
    <article className="holo-card glass-panel rounded-2xl p-5">
      <div className="flex items-center gap-3">
        <Icon className={`h-5 w-5 shrink-0 ${color}`} aria-hidden="true" />
        <h3 className="text-sm font-semibold text-muted-foreground">{title}</h3>
      </div>
      <p className={`mt-4 font-display text-2xl font-medium ${color}`}>{value}</p>
      <p className="mt-3 text-xs leading-6 text-muted-foreground">{explanation}</p>
    </article>
  );
}

const display = (value: number | null, unit: string) =>
  value === null ? "Unavailable" : `${Math.round(value * 10) / 10}${unit}`;

export function LocalPulse() {
  const [place, setPlace] = useState<LocalPlace | null>(null);
  const [data, setData] = useState<LocalPulseData | null>(null);
  const [status, setStatus] = useState(
    "Allow location access to see live climate data for your area",
  );
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<LocalPlace[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchMessage, setSearchMessage] = useState("");
  const request = useRef<AbortController | null>(null);
  const cityRequest = useRef<AbortController | null>(null);
  const locationVersion = useRef(0);

  const load = useCallback(async (selected: LocalPlace, deviceLocation = false) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setPlace(selected);
    setLoading(true);
    setData(null);
    setError("");
    setResults([]);
    setSearchMessage("");
    setStatus("Connecting to your local pulse…");
    const naming = deviceLocation
      ? nameDeviceLocation(selected, controller.signal).then((named) => {
          if (!controller.signal.aborted) setPlace(named);
        })
      : Promise.resolve();
    try {
      const next = await fetchLocalPulse(selected, controller.signal);
      if (controller.signal.aborted) return;
      setData(next);
      setStatus("Your latest local conditions");
    } catch {
      if (!controller.signal.aborted)
        setError("Couldn’t load live data. Try searching for a city.");
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
    await naming;
  }, []);

  const locate = useCallback(() => {
    const version = ++locationVersion.current;
    setLocating(true);
    setError("");
    setStatus("Allow location access to see live climate data for your area");
    const fail = () => {
      if (version !== locationVersion.current) return;
      setLocating(false);
      setStatus(
        "Location isn’t available. Search for your city below—no location permission needed.",
      );
    };
    if (!navigator.geolocation) {
      fail();
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (version !== locationVersion.current) return;
        setLocating(false);
        void load(
          {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            name: `Near ${position.coords.latitude.toFixed(2)}°, ${position.coords.longitude.toFixed(2)}°`,
          },
          true,
        );
      },
      fail,
      { timeout: 10_000, maximumAge: 300_000, enableHighAccuracy: false },
    );
  }, [load]);

  useEffect(() => {
    locate();
    return () => {
      locationVersion.current++;
      request.current?.abort();
      cityRequest.current?.abort();
    };
  }, [locate]);

  async function search(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (query.trim().length < 2) {
      setSearchMessage("Type at least two letters to find a city.");
      return;
    }
    cityRequest.current?.abort();
    const controller = new AbortController();
    cityRequest.current = controller;
    setSearching(true);
    setResults([]);
    setSearchMessage("");
    try {
      const cities = await searchCities(query, controller.signal);
      if (controller.signal.aborted) return;
      setResults(cities);
      setSearchMessage(
        cities.length
          ? "Choose your location:"
          : "No cities found. Try a city name followed by its country.",
      );
    } catch {
      if (!controller.signal.aborted)
        setSearchMessage("City search couldn’t connect. Please try again.");
    } finally {
      if (!controller.signal.aborted) setSearching(false);
    }
  }

  const band = airQualityBand(data?.aqi ?? null);
  return (
    <section
      id="local-pulse"
      aria-labelledby="local-pulse-title"
      className="mx-auto max-w-7xl scroll-mt-24 px-5 pb-16 pt-6 sm:px-8 lg:px-10"
    >
      <div className="gradient-frame rounded-3xl p-5 sm:p-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div>
            <p className="eyebrow-line">A signal from where you are</p>
            <h2
              id="local-pulse-title"
              className="mt-3 flex items-center gap-3 font-display text-3xl font-medium tracking-tight"
            >
              <Earth className="satellite-pulse h-7 w-7 shrink-0 text-primary" aria-hidden="true" />
              Your Local Pulse
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
              Your corner of our shared planet. Explore today’s weather, air, and sunlight.
            </p>
          </div>
          <button
            type="button"
            onClick={locate}
            disabled={locating || loading}
            className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full border border-primary/40 px-4 text-xs font-semibold text-primary hover:bg-primary/10 disabled:opacity-50"
          >
            <LocateFixed className="h-4 w-4" aria-hidden="true" />
            Use my location
          </button>
        </div>

        <div className="mt-6 rounded-2xl border border-border bg-deep/40 p-4 sm:p-5">
          <p role="status" className="text-sm leading-6 text-foreground">
            {status}
          </p>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            With permission, coordinates go to Open-Meteo for conditions and BigDataCloud for your
            place name. Or search a city instead.
          </p>
          <form onSubmit={search} className="mt-4 flex flex-col gap-2 sm:flex-row">
            <label htmlFor="local-city" className="sr-only">
              City or city and country
            </label>
            <div className="relative min-w-0 flex-1">
              <Search
                className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                id="local-city"
                type="search"
                value={query}
                onChange={(event) => {
                  cityRequest.current?.abort();
                  setSearching(false);
                  setQuery(event.target.value);
                  setResults([]);
                  setSearchMessage("");
                }}
                placeholder="Search a city, e.g. Mumbai, India"
                autoComplete="off"
                maxLength={120}
                className="min-h-11 w-full rounded-xl border border-input bg-background py-3 pl-10 pr-3 text-sm text-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="min-h-11 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground disabled:opacity-60"
            >
              {searching ? "Searching…" : "Search city"}
            </button>
          </form>
          <p aria-live="polite" className="mt-2 text-xs text-muted-foreground">
            {searchMessage}
          </p>
          {results.length > 0 && (
            <ul aria-label="Matching cities" className="mt-3 grid gap-2 sm:grid-cols-2">
              {results.map((city) => (
                <li key={`${city.latitude}-${city.longitude}`}>
                  <button
                    type="button"
                    onClick={() => {
                      locationVersion.current++;
                      setLocating(false);
                      void load(city);
                    }}
                    className="flex min-h-12 w-full items-center gap-2 rounded-xl border border-border bg-secondary/60 px-3 py-2 text-left text-sm hover:border-primary"
                  >
                    <MapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    {city.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {loading && (
          <div role="status" className="flex min-h-40 flex-col items-center justify-center gap-4">
            <div className="orbital-loader" aria-hidden="true" />
            <p className="text-sm text-muted-foreground">Reading the weather and air around you…</p>
          </div>
        )}
        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-coral/40 bg-coral/5 p-4 text-sm leading-6 text-coral"
          >
            {error}
          </div>
        )}
        {place && !loading && (
          <div className="mt-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <MapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              {place.name}
            </p>
            <button
              type="button"
              onClick={() => {
                locationVersion.current++;
                setLocating(false);
                void load(place);
              }}
              className="inline-flex min-h-11 items-center gap-2 self-start rounded-xl border border-border px-3 text-xs text-primary hover:bg-primary/10"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Refresh local data
            </button>
          </div>
        )}
        {place?.name.startsWith("Near ") && !loading && (
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            Your coordinates are available, but the place name hasn’t loaded. Search your city above
            to show its name.
          </p>
        )}
        {data && !loading && (
          <div className="local-pulse-reveal">
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              Weather: {data.updated.replace("T", " · ")} · {data.timezone}.{" "}
              {data.airUpdated
                ? `Air quality: ${data.airUpdated.replace("T", " · ")}.`
                : "Air quality temporarily unavailable."}{" "}
              Times are local to this place.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Reading
                title="Current temperature"
                value={display(data.temperature, "°C")}
                explanation={temperatureExplanation(data.temperature)}
                icon={Thermometer}
              />
              <Reading
                title="Feels like"
                value={display(data.feelsLike, "°C")}
                explanation={
                  data.feelsLike === null
                    ? "A feels-like estimate is not available."
                    : "Wind, humidity, and sunlight can make it feel different from the thermometer reading."
                }
                icon={Thermometer}
                color="text-coral"
              />
              <Reading
                title="Humidity"
                value={display(data.humidity, "%")}
                explanation={
                  data.humidity === null
                    ? "Humidity is not available right now."
                    : data.humidity >= 70
                      ? "The air holds a lot of moisture. Sweat may dry more slowly, making warm days feel sticky."
                      : "This tells you how close the air is to being full of water vapour."
                }
                icon={Droplets}
                color="text-sky"
              />
              <Reading
                title="Air quality · US AQI"
                value={data.aqi === null ? band.label : `${Math.round(data.aqi)} · ${band.label}`}
                explanation={band.explanation}
                icon={ShieldCheck}
                color={band.color}
              />
              <Reading
                title="UV index · current hour"
                value={display(data.uv, "")}
                explanation={uvExplanation(data.uv)}
                icon={Sun}
                color="text-coral"
              />
              <Reading
                title="Wind speed"
                value={display(data.wind, " km/h")}
                explanation={
                  data.wind === null
                    ? "Wind speed is not available right now."
                    : data.wind >= 40
                      ? "It’s windy. Be careful outdoors and check local weather warnings."
                      : "Moving air carries heat and moisture. This is wind speed about 10 metres above the ground."
                }
                icon={Wind}
              />
              <Reading
                title="Sunrise"
                value={localClock(data.sunrise)}
                explanation={
                  data.sunrise
                    ? "The time the Sun appears above the horizon, beginning your local day."
                    : "No sunrise time is available today. Near the poles, the Sun may stay up or down all day."
                }
                icon={Sunrise}
                color="text-aurora"
              />
              <Reading
                title="Sunset"
                value={localClock(data.sunset)}
                explanation={
                  data.sunset
                    ? "The time the Sun drops below the horizon. Plan to head home before it gets dark."
                    : "No sunset time is available today. Near the poles, the Sun may stay up or down all day."
                }
                icon={Sunset}
                color="text-sky"
              />
            </div>
            <p className="mt-5 rounded-xl border border-primary/20 bg-primary/5 p-4 text-xs leading-6 text-muted-foreground">
              <span className="font-semibold text-primary">
                Weather is today. Climate is the long view.
              </span>{" "}
              Your local temperature is not a global temperature anomaly. Explore the global charts
              below to see patterns across many years.
            </p>
          </div>
        )}
        <p className="mt-5 text-[0.68rem] leading-5 text-muted-foreground">
          Latest available weather and air-quality model estimates—not readings from a sensor at
          your home. US AQI: Good 0–50 · Moderate 51–100 · Poor above 100 (simplified). Sources:{" "}
          <a
            href="https://open-meteo.com/"
            target="_blank"
            rel="noreferrer"
            className="text-primary underline"
          >
            Open-Meteo
          </a>{" "}
          and{" "}
          <a
            href="https://atmosphere.copernicus.eu/"
            target="_blank"
            rel="noreferrer"
            className="text-primary underline"
          >
            CAMS
          </a>
          ; place names:{" "}
          <a
            href="https://www.bigdatacloud.com/"
            target="_blank"
            rel="noreferrer"
            className="text-primary underline"
          >
            BigDataCloud
          </a>
          .
        </p>
      </div>
    </section>
  );
}
