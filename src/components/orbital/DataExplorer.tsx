import { useEffect, useState, type ComponentProps } from "react";
import { ClientOnly } from "@tanstack/react-router";
import {
  ArrowDownToLine,
  BookOpen,
  Check,
  Eye,
  GitCompareArrows,
  HeartHandshake,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { buildChartSvg, downloadBlob, filterByRange, mergeComparisonData } from "@/lib/chart-utils";
import {
  DATASETS,
  getComparisonInsight,
  type Dataset,
  type DatasetId,
  type RangeId,
} from "@/lib/datasets";
import { cn } from "@/lib/utils";

interface DataExplorerProps {
  dataset: Dataset;
  range: RangeId;
  secondary: Dataset | undefined;
  simple: boolean;
  onDatasetChange: (id: DatasetId) => void;
  onRangeChange: (range: RangeId) => void;
  onComparisonChange: (id: DatasetId | undefined) => void;
  onSimpleChange: (simple: boolean) => void;
}

function SafeSwitch(props: ComponentProps<typeof Switch>) {
  return (
    <ClientOnly
      fallback={
        <span
          className="inline-flex h-5 w-9 shrink-0 items-center rounded-full bg-input"
          aria-hidden="true"
        >
          <span className="block h-4 w-4 translate-x-0.5 rounded-full bg-background" />
        </span>
      }
    >
      <Switch {...props} />
    </ClientOnly>
  );
}

function ChartLoading() {
  return (
    <div
      className="flex h-full flex-col items-center justify-center gap-4 text-sm text-muted-foreground"
      role="status"
    >
      <span className="orbital-loader" aria-hidden="true" />
      Opening the observatory…
    </div>
  );
}

const RANGE_OPTIONS: { id: RangeId; label: string }[] = [
  { id: "10", label: "Last 10 years" },
  { id: "50", label: "Last 50 years" },
  { id: "full", label: "Full record" },
];

export function DataExplorer({
  dataset,
  range,
  secondary,
  simple,
  onDatasetChange,
  onRangeChange,
  onComparisonChange,
  onSimpleChange,
}: DataExplorerProps) {
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    setReduceMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  const points = secondary
    ? mergeComparisonData(dataset.data, secondary.data, range)
    : filterByRange(dataset.data, range).map((point) => ({
        year: point.year,
        primary: point.value,
      }));
  const explanation = simple ? dataset.simple : dataset.standard;

  const downloadChart = () => {
    const svg = buildChartSvg(dataset, secondary, points, range);
    const filename = `orbital-pulse-${dataset.id}${secondary ? `-${secondary.id}` : ""}-${range}.svg`;
    downloadBlob(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }), filename);
  };

  return (
    <section
      id="explorer"
      className="relative mx-auto w-full max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8 lg:px-10 lg:py-28"
    >
      <div className="mb-9 max-w-2xl">
        <div className="eyebrow-line">The Data Studio</div>
        <h2 className="text-balance mt-5 font-display text-4xl font-medium tracking-[-0.04em] sm:text-5xl">
          One chart. A clearer planet.
        </h2>
        <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">
          Follow a line across time, then use the guide to turn what you see into what you
          understand.
        </p>
      </div>

      <div
        className="hide-scrollbar mb-5 flex gap-2 overflow-x-auto pb-2"
        role="group"
        aria-label="Choose a dataset"
      >
        {DATASETS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={dataset.id === item.id}
            onClick={() => onDatasetChange(item.id)}
            className={cn(
              "flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-all hover:border-primary/60 hover:text-primary",
              dataset.id === item.id
                ? "border-primary/60 bg-primary/12 text-primary soft-glow"
                : "border-border bg-surface text-muted-foreground",
            )}
          >
            {dataset.id === item.id && <Check className="h-3.5 w-3.5" />}
            {item.shortTitle}
          </button>
        ))}
      </div>

      <div className="gradient-frame rounded-[2rem] p-3 shadow-[var(--shadow-glow)] sm:p-5 lg:p-7">
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(19rem,0.72fr)]">
          <div className="min-w-0 rounded-3xl border border-border/70 bg-deep/45 p-4 sm:p-6">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 sm:flex sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="text-[0.65rem] font-bold uppercase tracking-[0.17em] text-primary">
                  {dataset.eyebrow}
                </p>
                <h3 className="mt-2 font-display text-xl font-medium tracking-tight text-foreground sm:text-2xl">
                  {dataset.title}
                </h3>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">{dataset.unitLabel}</p>
              </div>
              <button
                type="button"
                onClick={downloadChart}
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-border bg-secondary/55 px-3.5 py-2 text-xs font-semibold text-foreground transition-all hover:scale-[1.02] hover:border-primary/60 hover:text-primary sm:px-4"
              >
                <ArrowDownToLine className="h-4 w-4" />
                <span className="hidden sm:inline">Download chart</span>
                <span className="sm:hidden">Download</span>
              </button>
            </div>

            <div
              className="hide-scrollbar mt-6 flex gap-1 overflow-x-auto rounded-xl border border-border bg-background/45 p-1 sm:w-fit"
              aria-label="Chart time range"
            >
              {RANGE_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={range === option.id}
                  onClick={() => onRangeChange(option.id)}
                  className={cn(
                    "min-h-9 flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors sm:flex-none",
                    range === option.id
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:bg-secondary/45 hover:text-foreground",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div
              className="mt-5 h-[21rem] w-full sm:h-[25rem]"
              aria-label={`${dataset.title} interactive chart`}
            >
              <ClientOnly fallback={<ChartLoading />}>
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={points}
                    margin={{ top: 12, right: secondary ? 2 : 12, left: -10, bottom: 2 }}
                  >
                    <defs>
                      <linearGradient id="primary-area" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.34} />
                        <stop offset="90%" stopColor="var(--primary)" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid className="chart-grid" vertical={false} stroke="var(--border)" />
                    <XAxis
                      dataKey="year"
                      type="number"
                      domain={["dataMin", "dataMax"]}
                      tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                      tickLine={false}
                      axisLine={{ stroke: "var(--border)" }}
                      minTickGap={34}
                      tickFormatter={(year) => String(year)}
                    />
                    <YAxis
                      yAxisId="primary"
                      width={56}
                      domain={["auto", "auto"]}
                      tick={{ fill: "var(--primary)", fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => String(value)}
                    />
                    {secondary && (
                      <YAxis
                        yAxisId="secondary"
                        orientation="right"
                        width={58}
                        domain={["auto", "auto"]}
                        tick={{ fill: "var(--coral)", fontSize: 10 }}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => String(value)}
                      />
                    )}
                    <Tooltip
                      cursor={{
                        stroke: "var(--primary)",
                        strokeWidth: 1,
                        strokeDasharray: "4 4",
                        className: "chart-cursor",
                      }}
                      contentStyle={{
                        backgroundColor: "var(--popover)",
                        border: "1px solid var(--border)",
                        borderRadius: "var(--radius)",
                        color: "var(--popover-foreground)",
                        boxShadow: "var(--shadow-glow)",
                        fontSize: "12px",
                      }}
                      labelStyle={{ color: "var(--muted-foreground)", marginBottom: "6px" }}
                      labelFormatter={(year) => `Year: ${year}`}
                    />
                    <Area
                      yAxisId="primary"
                      type="monotone"
                      dataKey="primary"
                      name={`${dataset.shortTitle} (${dataset.unit})`}
                      stroke="var(--primary)"
                      strokeWidth={2.5}
                      fill="url(#primary-area)"
                      activeDot={{
                        r: 5,
                        fill: "var(--primary)",
                        stroke: "var(--background)",
                        strokeWidth: 2,
                      }}
                      connectNulls
                      isAnimationActive={!reduceMotion}
                      animationDuration={650}
                    />
                    {secondary && (
                      <Line
                        yAxisId="secondary"
                        type="monotone"
                        dataKey="secondary"
                        name={`${secondary.shortTitle} (${secondary.unit})`}
                        stroke="var(--coral)"
                        strokeWidth={2.5}
                        dot={false}
                        activeDot={{
                          r: 5,
                          fill: "var(--coral)",
                          stroke: "var(--background)",
                          strokeWidth: 2,
                        }}
                        connectNulls
                        isAnimationActive={!reduceMotion}
                        animationDuration={650}
                      />
                    )}
                  </ComposedChart>
                </ResponsiveContainer>
              </ClientOnly>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-2">
                <span className="h-0.5 w-5 bg-primary" />
                {dataset.shortTitle} · {dataset.unit}
              </span>
              {secondary && (
                <span className="flex items-center gap-2">
                  <span className="h-0.5 w-5 bg-coral" />
                  {secondary.shortTitle} · {secondary.unit}
                </span>
              )}
              <span className="ml-auto">Hover or touch the chart to inspect a year</span>
            </div>

            <div className="mt-6 border-t border-border/70 pt-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <GitCompareArrows className="h-4 w-4 shrink-0 text-primary" />
                  <label
                    htmlFor="comparison-mode"
                    className="cursor-pointer text-sm font-semibold text-foreground"
                  >
                    Comparison mode
                  </label>
                  <SafeSwitch
                    id="comparison-mode"
                    checked={Boolean(secondary)}
                    onCheckedChange={(checked) =>
                      onComparisonChange(
                        checked ? DATASETS.find((item) => item.id !== dataset.id)?.id : undefined,
                      )
                    }
                  />
                </div>
                {secondary && (
                  <Select
                    value={secondary.id}
                    onValueChange={(value) => onComparisonChange(value as DatasetId)}
                  >
                    <SelectTrigger
                      className="h-11 w-full rounded-xl border-border bg-secondary/40 sm:w-60"
                      aria-label="Dataset to compare"
                    >
                      <SelectValue placeholder="Choose a second dataset" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-border">
                      {DATASETS.filter((item) => item.id !== dataset.id).map((item) => (
                        <SelectItem key={item.id} value={item.id} className="py-2.5">
                          {item.shortTitle}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
              {secondary && (
                <div className="mt-4 rounded-2xl border border-coral/25 bg-coral/7 p-4">
                  <div className="flex items-start gap-3">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-coral" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.13em] text-coral">
                        What the lines suggest
                      </p>
                      <p className="mt-2 text-sm leading-6 text-foreground/90">
                        {getComparisonInsight(dataset, secondary)}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <p className="mt-5 text-[0.68rem] leading-5 text-muted-foreground">
              Realistic teaching samples, simplified from public records. Source: {dataset.source}
              {secondary ? ` + ${secondary.source}` : ""}. Not for research use.
            </p>
          </div>

          <aside
            className="rounded-3xl border border-border/70 bg-secondary/25 p-5 sm:p-6"
            aria-label="Plain-language chart guide"
          >
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary">
                <BookOpen className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-primary">
                  Your guide
                </p>
                <h3 className="font-display text-lg font-medium">Read this chart</h3>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-4 rounded-xl border border-border bg-deep/35 px-4 py-3">
              <label
                htmlFor="simple-language"
                className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-foreground"
              >
                <Sparkles className="h-3.5 w-3.5 text-aurora" />
                Explain like I’m 12
              </label>
              <SafeSwitch id="simple-language" checked={simple} onCheckedChange={onSimpleChange} />
            </div>

            <div className="mt-7 space-y-7">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  <Eye className="h-4 w-4 text-primary" />
                  What the data shows
                </div>
                <p className="mt-3 text-sm leading-7 text-foreground/90">{explanation.what}</p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  <GitCompareArrows className="h-4 w-4 text-primary" />
                  Why it matters
                </div>
                <p className="mt-3 text-sm leading-7 text-foreground/90">{explanation.why}</p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  <Lightbulb className="h-4 w-4 text-primary" />
                  One interesting fact
                </div>
                <p className="mt-3 text-sm leading-7 text-foreground/90">{explanation.fact}</p>
              </div>
            </div>

            <div className="mt-7 rounded-2xl border border-aurora/25 bg-aurora/7 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-aurora">
                <HeartHandshake className="h-4 w-4" />
                Why should I care?
              </div>
              <p className="mt-3 text-sm leading-6 text-foreground/90">{explanation.care}</p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
