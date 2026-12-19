import { describe, expect, it } from "vitest";

import { buildChartSvg, filterByRange, mergeComparisonData } from "@/lib/chart-utils";
import { DATASETS } from "@/lib/datasets";

const temperature = DATASETS.find((dataset) => dataset.id === "temperature")!;
const co2 = DATASETS.find((dataset) => dataset.id === "co2")!;

describe("chart data", () => {
  it("keeps exactly ten years in the last-ten-years view", () => {
    const points = filterByRange(temperature.data, "10");

    expect(points).toHaveLength(10);
    expect(points[0]?.year).toBe(2015);
    expect(points.at(-1)?.year).toBe(2024);
  });

  it("merges two datasets by year without inventing values", () => {
    const points = mergeComparisonData(temperature.data, co2.data, "full");

    expect(points[0]).toEqual({ year: 1880, primary: temperature.data[0]?.value });
    expect(points.find((point) => point.year === 2024)).toEqual({
      year: 2024,
      primary: 1.28,
      secondary: 422.8,
    });
    expect(points).toHaveLength(145);
  });

  it("exports the selected datasets and range as a standalone SVG chart", () => {
    const points = mergeComparisonData(temperature.data, co2.data, "10");
    const svg = buildChartSvg(temperature, co2, points, "10");

    expect(svg).toContain("<svg");
    expect(svg).toContain("Temperature + CO₂ levels");
    expect(svg).toContain("Last 10 years");
    expect(svg).toContain("#67E8E0");
    expect(svg).toContain("#FF9B85");
  });
});
