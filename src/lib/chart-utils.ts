import type { DataPoint, Dataset, RangeId } from "@/lib/datasets";

export interface ComparisonPoint {
  year: number;
  primary?: number;
  secondary?: number;
}

export function filterByRange(data: DataPoint[], range: RangeId): DataPoint[] {
  if (range === "full" || data.length === 0) return data;
  const latestYear = data[data.length - 1]?.year ?? 0;
  const cutoff = latestYear - (range === "10" ? 9 : 49);
  return data.filter((point) => point.year >= cutoff);
}

export function mergeComparisonData(
  primary: DataPoint[],
  secondary: DataPoint[],
  range: RangeId,
): ComparisonPoint[] {
  const byYear = new Map<number, ComparisonPoint>();

  for (const point of filterByRange(primary, range)) {
    byYear.set(point.year, { year: point.year, primary: point.value });
  }
  for (const point of filterByRange(secondary, range)) {
    const existing = byYear.get(point.year);
    byYear.set(point.year, { ...existing, year: point.year, secondary: point.value });
  }

  return [...byYear.values()].sort((a, b) => a.year - b.year);
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function makePolyline(
  points: ComparisonPoint[],
  key: "primary" | "secondary",
  x: (year: number) => number,
  y: (value: number) => number,
): string {
  return points
    .filter((point) => point[key] !== undefined)
    .map((point) => `${x(point.year).toFixed(1)},${y(point[key] ?? 0).toFixed(1)}`)
    .join(" ");
}

export function buildChartSvg(
  primary: Dataset,
  secondary: Dataset | undefined,
  points: ComparisonPoint[],
  range: RangeId,
): string {
  const width = 1200;
  const height = 680;
  const left = 92;
  const right = secondary ? 112 : 54;
  const top = 142;
  const bottom = 100;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const years = points.map((point) => point.year);
  const minYear = Math.min(...years);
  const maxYear = Math.max(...years);
  const primaryValues = points.flatMap((point) =>
    point.primary === undefined ? [] : [point.primary],
  );
  const secondaryValues = points.flatMap((point) =>
    point.secondary === undefined ? [] : [point.secondary],
  );
  const primaryMin = Math.min(...primaryValues);
  const primaryMax = Math.max(...primaryValues);
  const secondaryMin = secondaryValues.length ? Math.min(...secondaryValues) : 0;
  const secondaryMax = secondaryValues.length ? Math.max(...secondaryValues) : 1;
  const x = (year: number) =>
    left + ((year - minYear) / Math.max(1, maxYear - minYear)) * plotWidth;
  const scaleY = (value: number, min: number, max: number) =>
    top +
    plotHeight -
    ((value - min) / Math.max(0.0001, max - min)) * (plotHeight * 0.82) -
    plotHeight * 0.08;
  const primaryY = (value: number) => scaleY(value, primaryMin, primaryMax);
  const secondaryY = (value: number) => scaleY(value, secondaryMin, secondaryMax);
  const rangeLabel = range === "full" ? "Full record" : `Last ${range} years`;
  const title = secondary ? `${primary.shortTitle} + ${secondary.shortTitle}` : primary.title;
  const subtitle = `${rangeLabel} · Realistic teaching sample from public scientific records`;
  const yearTicks = Array.from({ length: 6 }, (_, index) =>
    Math.round(minYear + ((maxYear - minYear) * index) / 5),
  );
  const grid = yearTicks
    .map((year) => {
      const position = x(year);
      return `<line x1="${position}" y1="${top}" x2="${position}" y2="${top + plotHeight}" stroke="#23334A" stroke-width="1"/><text x="${position}" y="${top + plotHeight + 34}" fill="#A9B8CA" font-size="16" text-anchor="middle" font-family="Arial, sans-serif">${year}</text>`;
    })
    .join("");
  const primaryLine = makePolyline(points, "primary", x, primaryY);
  const secondaryLine = secondary ? makePolyline(points, "secondary", x, secondaryY) : "";
  const legend = secondary
    ? `<circle cx="${left}" cy="100" r="5" fill="#67E8E0"/><text x="${left + 14}" y="106" fill="#EAF4F7" font-size="17" font-family="Arial, sans-serif">${escapeXml(primary.shortTitle)} (${escapeXml(primary.unit)})</text><circle cx="${left + 320}" cy="100" r="5" fill="#FF9B85"/><text x="${left + 334}" y="106" fill="#EAF4F7" font-size="17" font-family="Arial, sans-serif">${escapeXml(secondary.shortTitle)} (${escapeXml(secondary.unit)})</text>`
    : `<text x="${left}" y="106" fill="#A9B8CA" font-size="17" font-family="Arial, sans-serif">${escapeXml(primary.unitLabel)}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
<title id="title">${escapeXml(title)}</title><desc id="desc">${escapeXml(subtitle)}</desc>
<rect width="${width}" height="${height}" rx="24" fill="#07111F"/>
<text x="${left}" y="54" fill="#EAF4F7" font-size="28" font-weight="700" font-family="Arial, sans-serif">${escapeXml(title)}</text>
<text x="${left}" y="80" fill="#A9B8CA" font-size="14" font-family="Arial, sans-serif">${escapeXml(subtitle)}</text>
${legend}${grid}
<polyline points="${primaryLine}" fill="none" stroke="#67E8E0" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
${secondary ? `<polyline points="${secondaryLine}" fill="none" stroke="#FF9B85" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>` : ""}
<text x="28" y="${top + plotHeight / 2}" fill="#67E8E0" font-size="15" text-anchor="middle" font-family="Arial, sans-serif" transform="rotate(-90 28 ${top + plotHeight / 2})">${escapeXml(primary.unit)}</text>
${secondary ? `<text x="1170" y="${top + plotHeight / 2}" fill="#FF9B85" font-size="15" text-anchor="middle" font-family="Arial, sans-serif" transform="rotate(90 1170 ${top + plotHeight / 2})">${escapeXml(secondary.unit)}</text>` : ""}
<text x="${left}" y="646" fill="#7F93AA" font-size="13" font-family="Arial, sans-serif">Orbital Pulse · Simplified for learning, not for research use</text>
</svg>`;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
