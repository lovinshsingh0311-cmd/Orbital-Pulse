import { ArrowUpRight, Snowflake, Sun, Thermometer, Waves, Wind } from "lucide-react";
import type { Dataset } from "@/lib/datasets";
import { cn } from "@/lib/utils";

const ICONS = {
  temperature: Thermometer,
  molecule: Wind,
  waves: Waves,
  ice: Snowflake,
  sun: Sun,
};

function Sparkline({ dataset, index }: { dataset: Dataset; index: number }) {
  const data = dataset.data.filter(
    (_, pointIndex) => pointIndex % Math.max(1, Math.floor(dataset.data.length / 24)) === 0,
  );
  const values = data.map((point) => point.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const points = data
    .map((point, pointIndex) => {
      const x = (pointIndex / Math.max(1, data.length - 1)) * 280;
      const y = 58 - ((point.value - min) / Math.max(0.001, max - min)) * 46;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  const gradientId = `spark-${dataset.id}`;

  return (
    <svg viewBox="0 0 280 70" className="h-[4.4rem] w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={`var(--chart-${index + 1})`} stopOpacity="0.3" />
          <stop offset="100%" stopColor={`var(--chart-${index + 1})`} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,68 ${points} 280,68`} fill={`url(#${gradientId})`} />
      <polyline
        points={points}
        fill="none"
        stroke={`var(--chart-${index + 1})`}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="280"
        cy={points.split(" ").at(-1)?.split(",")[1] ?? 12}
        r="3.5"
        fill={`var(--chart-${index + 1})`}
        className="satellite-pulse"
      />
    </svg>
  );
}

interface DatasetCardProps {
  dataset: Dataset;
  index: number;
  selected: boolean;
  onExplore: (id: Dataset["id"]) => void;
}

export function DatasetCard({ dataset, index, selected, onExplore }: DatasetCardProps) {
  const Icon = ICONS[dataset.icon];
  return (
    <article
      className={cn(
        "holo-card glass-panel flex min-h-[22rem] flex-col rounded-3xl p-6",
        index > 2 ? "lg:col-span-3" : "lg:col-span-2",
        selected && "border-primary/60 soft-glow",
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-border bg-secondary/70 text-primary">
          <Icon className="h-5 w-5" strokeWidth={1.7} />
        </div>
        <span className="rounded-full border border-border bg-deep/30 px-3 py-1 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
          {dataset.eyebrow}
        </span>
      </div>
      <h3 className="mt-5 font-display text-xl font-medium tracking-tight text-foreground">
        {dataset.title}
      </h3>
      <p className="mt-2 min-h-12 text-sm leading-6 text-muted-foreground">{dataset.description}</p>
      <div className="mt-3 flex items-end justify-between gap-4">
        <div>
          <p className="font-display text-2xl font-medium tracking-tight text-foreground">
            {dataset.latestDisplay}
          </p>
          <p className="mt-1 text-[0.68rem] text-muted-foreground">{dataset.changeDisplay}</p>
        </div>
        <span className="pb-1 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-muted-foreground">
          {dataset.data[0]?.year}—2024
        </span>
      </div>
      <div className="mt-auto pt-2">
        <Sparkline dataset={dataset} index={index} />
      </div>
      <button
        type="button"
        onClick={() => onExplore(dataset.id)}
        className="group mt-4 flex min-h-11 w-full items-center justify-between rounded-xl border border-border bg-deep/30 px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/60 hover:bg-primary/10 hover:text-primary"
        aria-label={`Explore ${dataset.title}`}
      >
        Explore
        <ArrowUpRight className="h-4 w-4 text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </button>
    </article>
  );
}
