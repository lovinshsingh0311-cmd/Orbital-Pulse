import { describe, expect, it, vi, afterEach } from "vitest";
import {
  airQualityBand,
  fetchLocalPulse,
  localClock,
  nearestHourlyValue,
  temperatureExplanation,
  uvExplanation,
} from "@/lib/local-pulse";

afterEach(() => vi.unstubAllGlobals());

describe("live local pulse", () => {
  it("uses the simplified US AQI bands with inclusive boundaries", () => {
    expect([0, 50, 51, 100, 101, 250].map((value) => airQualityBand(value).label)).toEqual([
      "Good",
      "Good",
      "Moderate",
      "Moderate",
      "Poor",
      "Poor",
    ]);
    expect(airQualityBand(null).label).toBe("Unavailable");
  });
  it("explains 32°C as hot and UV 8 as strong sunlight", () => {
    expect(temperatureExplanation(32)).toContain("Stay hydrated");
    expect(uvExplanation(8)).toContain("sunscreen and a hat");
  });
  it("selects the nearest current-hour UV rather than the daily maximum", () => {
    expect(
      nearestHourlyValue(
        ["2026-06-01T10:00", "2026-06-01T11:00", "2026-06-01T12:00"],
        [3, 8, 10],
        "2026-06-01T10:45",
      ),
    ).toBe(8);
    expect(nearestHourlyValue(["2026-06-01T08:00"], [3], "2026-06-01T10:45")).toBeNull();
  });
  it("keeps sunrise and sunset in the selected place's local time", () => {
    expect(localClock("2026-06-01T05:43")).toBe("05:43");
    expect(localClock(null)).toBe("Unavailable");
  });
  it("keeps weather visible if air quality fails, without inventing readings", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.includes("air-quality")) throw new Error("Offline");
        return new Response(
          JSON.stringify({
            timezone: "Asia/Kolkata",
            current: {
              time: "2026-06-01T10:45",
              temperature_2m: 32,
              apparent_temperature: 36,
              relative_humidity_2m: 70,
              wind_speed_10m: 12,
            },
            daily: { sunrise: ["2026-06-01T05:43"], sunset: ["2026-06-01T19:04"] },
          }),
        );
      }),
    );
    const result = await fetchLocalPulse(
      { latitude: 19, longitude: 72, name: "Mumbai" },
      new AbortController().signal,
    );
    expect(result.temperature).toBe(32);
    expect(result.aqi).toBeNull();
    expect(result.uv).toBeNull();
  });
});
