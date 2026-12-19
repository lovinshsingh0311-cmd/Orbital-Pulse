import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, BookOpen, ExternalLink, MousePointer2, Orbit, ScanSearch } from "lucide-react";
import { z } from "zod";

import { BrandMark } from "@/components/orbital/BrandMark";
import { DataExplorer } from "@/components/orbital/DataExplorer";
import { DatasetCard } from "@/components/orbital/DatasetCard";
import { Hero } from "@/components/orbital/Hero";
import { LocalPulse } from "@/components/orbital/LocalPulse";
import { Starfield } from "@/components/orbital/Starfield";
import {
  DATASETS,
  getComparison,
  getDataset,
  getRange,
  type DatasetId,
  type RangeId,
} from "@/lib/datasets";

const searchSchema = z.object({
  dataset: z.string().optional(),
  range: z.string().optional(),
  compare: z.string().optional(),
  simple: z.boolean().optional(),
});

export const Route = createFileRoute("/")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Orbital Pulse | Explore Climate & Space Data" },
      {
        name: "description",
        content:
          "A living planet observatory that turns public climate and space datasets into clear charts and simple explanations for school students.",
      },
      { property: "og:title", content: "Orbital Pulse | Living Planet Observatory" },
      {
        property: "og:description",
        content:
          "Explore climate and space data through clear charts, comparison tools, and student-friendly explanations.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OrbitalPulse,
});

const GLOSSARY = [
  {
    term: "Anomaly",
    definition:
      "How much hotter or colder something is than normal. A temperature anomaly of +1°C means 1 degree above the reference level.",
  },
  {
    term: "Atmosphere",
    definition:
      "The blanket of gases surrounding Earth. It gives us air to breathe and helps control the planet’s temperature.",
  },
  {
    term: "CO₂ (carbon dioxide)",
    definition:
      "A gas made of carbon and oxygen. Living things produce it, and burning fossil fuels adds more. It traps heat in the atmosphere.",
  },
  {
    term: "Sea ice extent",
    definition:
      "The area of ocean covered by a meaningful amount of floating ice. Scientists often count areas with at least 15% ice cover.",
  },
  {
    term: "Sunspot",
    definition:
      "A cooler, darker-looking patch on the Sun linked to strong magnetic activity. More sunspots usually mean a more active Sun.",
  },
  {
    term: "Trend",
    definition:
      "The general direction data follows over time. A trend can rise or fall even when individual years jump around.",
  },
];

const SOURCES = [
  {
    name: "NASA GISTEMP",
    description: "Global surface temperature analysis",
    url: "https://data.giss.nasa.gov/gistemp/",
  },
  {
    name: "NOAA Global Monitoring Laboratory",
    description: "Atmospheric carbon dioxide records",
    url: "https://gml.noaa.gov/ccgg/trends/",
  },
  {
    name: "NASA Sea Level Change",
    description: "Satellite ocean observations",
    url: "https://sealevel.nasa.gov/",
  },
  {
    name: "National Snow & Ice Data Center",
    description: "Arctic sea ice analysis",
    url: "https://nsidc.org/arcticseaicenews/",
  },
  {
    name: "NOAA Space Weather Prediction Center",
    description: "Sunspots and solar cycle observations",
    url: "https://www.swpc.noaa.gov/products/solar-cycle-progression",
  },
];

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function OrbitalPulse() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const dataset = getDataset(search.dataset);
  const range = getRange(search.range);
  const secondary = getComparison(search.compare, dataset.id);
  const simple = search.simple ?? false;

  const changeDataset = (id: DatasetId, shouldScroll = false) => {
    void navigate({
      to: ".",
      search: (previous) => ({
        ...previous,
        dataset: id,
        compare: previous.compare === id ? undefined : previous.compare,
      }),
      resetScroll: false,
    });
    if (shouldScroll) scrollTo("explorer");
  };

  const changeRange = (nextRange: RangeId) => {
    void navigate({
      to: ".",
      search: (previous) => ({ ...previous, range: nextRange }),
      resetScroll: false,
    });
  };

  const changeComparison = (id: DatasetId | undefined) => {
    void navigate({
      to: ".",
      search: (previous) => ({ ...previous, compare: id }),
      resetScroll: false,
    });
  };

  const changeSimple = (nextSimple: boolean) => {
    void navigate({
      to: ".",
      search: (previous) => ({ ...previous, simple: nextSimple }),
      resetScroll: false,
    });
  };

  return (
    <div id="top" className="relative min-h-screen overflow-hidden bg-background/20">
      <a
        href="#main-content"
        className="sr-only z-[100] rounded-lg bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>
      <Starfield />

      <header className="sticky top-0 z-40 border-b border-border/50 bg-deep/75 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-5 px-5 sm:px-8 lg:px-10">
          <a
            href="#top"
            className="flex min-w-0 items-center gap-3"
            aria-label="Orbital Pulse home"
          >
            <BrandMark className="h-10 w-10 shrink-0" />
            <span className="font-display text-lg font-semibold tracking-[-0.03em] text-foreground">
              Orbital <span className="text-primary">Pulse</span>
            </span>
          </a>
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
            <a
              href="#datasets"
              className="text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
            >
              Datasets
            </a>
            <a
              href="#explorer"
              className="text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
            >
              Data Studio
            </a>
            <a
              href="#how-it-works"
              className="text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
            >
              How it works
            </a>
            <a
              href="#glossary"
              className="text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
            >
              Glossary
            </a>
          </nav>
          <button
            type="button"
            onClick={() => scrollTo("explorer")}
            className="group inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-primary/35 bg-primary/8 px-4 py-2 text-xs font-bold text-primary transition-all hover:scale-[1.03] hover:bg-primary/15 sm:px-5"
          >
            Open explorer
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </header>

      <main id="main-content" className="relative z-10">
        <Hero
          onExplore={() => scrollTo("datasets")}
          onHowItWorks={() => scrollTo("how-it-works")}
        />

        <LocalPulse />

        <section className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10" aria-label="Explorer summary">
          <div className="grid grid-cols-1 divide-y divide-border border-y border-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="flex items-center gap-4 px-2 py-6 sm:justify-center sm:px-5">
              <span className="font-display text-3xl font-medium text-primary">05</span>
              <span className="text-xs font-semibold uppercase tracking-[0.13em] text-muted-foreground">
                Public science
                <br />
                datasets
              </span>
            </div>
            <div className="flex items-center gap-4 px-2 py-6 sm:justify-center sm:px-5">
              <span className="font-display text-3xl font-medium text-aurora">03</span>
              <span className="text-xs font-semibold uppercase tracking-[0.13em] text-muted-foreground">
                Time ranges
                <br />
                to investigate
              </span>
            </div>
            <div className="flex items-center gap-4 px-2 py-6 sm:justify-center sm:px-5">
              <span className="font-display text-3xl font-medium text-coral">01</span>
              <span className="text-xs font-semibold uppercase tracking-[0.13em] text-muted-foreground">
                Shared planet
                <br />
                to understand
              </span>
            </div>
          </div>
        </section>

        <section
          id="datasets"
          className="mx-auto w-full max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8 lg:px-10 lg:py-28"
        >
          <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <div className="eyebrow-line">Signals from Earth &amp; Space</div>
              <h2 className="text-balance mt-5 font-display text-4xl font-medium tracking-[-0.04em] sm:text-5xl">
                Choose a signal.
                <br className="hidden sm:block" /> Follow the story.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-muted-foreground">
              Every line is a different way of noticing our changing world. Start with the one that
              sparks your curiosity.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-6">
            {DATASETS.map((item, index) => (
              <DatasetCard
                key={item.id}
                dataset={item}
                index={index}
                selected={dataset.id === item.id}
                onExplore={(id) => changeDataset(id, true)}
              />
            ))}
          </div>
        </section>

        <DataExplorer
          dataset={dataset}
          range={range}
          secondary={secondary}
          simple={simple}
          onDatasetChange={(id) => changeDataset(id)}
          onRangeChange={changeRange}
          onComparisonChange={changeComparison}
          onSimpleChange={changeSimple}
        />

        <section
          id="how-it-works"
          className="relative scroll-mt-24 border-y border-border/60 bg-secondary/15"
        >
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
            <div className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
              <div>
                <div className="eyebrow-line">From data to discovery</div>
                <h2 className="text-balance mt-5 font-display text-4xl font-medium tracking-[-0.04em] sm:text-5xl">
                  Science starts with noticing.
                </h2>
                <p className="mt-5 max-w-md text-base leading-7 text-muted-foreground">
                  You do not need to be a scientist to think like one. Begin with a question and let
                  the evidence guide you.
                </p>
                <div className="mt-8 rounded-2xl border border-primary/20 bg-primary/5 p-5">
                  <p className="text-sm leading-7 text-foreground/90">
                    <span className="font-semibold text-primary">A scientist’s habit:</span> Notice
                    a pattern, wonder about it, then ask what else could explain it.
                  </p>
                </div>
              </div>
              <ol className="grid gap-4 sm:grid-cols-3">
                <li className="holo-card rounded-3xl border border-border bg-surface p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm text-primary">01</span>
                    <MousePointer2 className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="mt-8 font-display text-xl font-medium">Pick a signal</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    Choose a climate or space dataset that makes you curious.
                  </p>
                </li>
                <li className="holo-card rounded-3xl border border-border bg-surface p-6 sm:mt-8">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm text-aurora">02</span>
                    <ScanSearch className="h-5 w-5 text-aurora" />
                  </div>
                  <h3 className="mt-8 font-display text-xl font-medium">Follow the line</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    Change the time range, inspect a year, or overlay another signal.
                  </p>
                </li>
                <li className="holo-card rounded-3xl border border-border bg-surface p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm text-coral">03</span>
                    <BookOpen className="h-5 w-5 text-coral" />
                  </div>
                  <h3 className="mt-8 font-display text-xl font-medium">Make meaning</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    Use the simple guide to connect the pattern with everyday life.
                  </p>
                </li>
              </ol>
            </div>
          </div>
        </section>

        <section
          id="glossary"
          className="mx-auto w-full max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8 lg:px-10 lg:py-28"
        >
          <div className="grid gap-12 lg:grid-cols-[0.72fr_1.28fr] lg:gap-20">
            <div>
              <div className="eyebrow-line">Small words, big universe</div>
              <h2 className="text-balance mt-5 font-display text-4xl font-medium tracking-[-0.04em] sm:text-5xl">
                Your everyday science dictionary.
              </h2>
              <p className="mt-5 text-base leading-7 text-muted-foreground">
                No jargon wall. Open a term to see what it means in language you can actually use.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {GLOSSARY.map((item) => (
                <details
                  key={item.term}
                  className="glossary-item group self-start rounded-2xl border border-border bg-surface px-5 py-4 transition-colors open:border-primary/40 open:bg-primary/5"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-foreground marker:hidden">
                    {item.term}
                    <span
                      className="glossary-plus grid h-7 w-7 shrink-0 place-items-center rounded-full border border-border text-lg font-normal text-primary"
                      aria-hidden="true"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-4 text-sm leading-6 text-muted-foreground">{item.definition}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section
          className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 lg:px-10 lg:pb-28"
          aria-labelledby="sources-title"
        >
          <div className="glass-panel rounded-[2rem] p-6 sm:p-9 lg:p-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="eyebrow-line">Follow the evidence</div>
                <h2
                  id="sources-title"
                  className="mt-4 font-display text-2xl font-medium tracking-tight sm:text-3xl"
                >
                  Public data sources
                </h2>
              </div>
              <p className="max-w-md text-xs leading-5 text-muted-foreground">
                Our realistic teaching samples are inspired by these open scientific records. Visit
                the sources for original research data.
              </p>
            </div>
            <div className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              {SOURCES.map((source) => (
                <a
                  key={source.name}
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="source-link group flex items-start justify-between gap-3 rounded-xl border border-transparent py-2 text-sm text-muted-foreground"
                >
                  <span>
                    <span className="block font-semibold text-foreground transition-colors group-hover:text-primary">
                      {source.name}
                    </span>
                    <span className="mt-1 block text-xs leading-5">{source.description}</span>
                  </span>
                  <ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-border/60 bg-deep/55">
        <div className="mx-auto flex max-w-7xl flex-col gap-7 px-5 py-9 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <div className="flex items-center gap-3">
            <BrandMark className="h-9 w-9" />
            <div>
              <p className="font-display text-base font-semibold">Orbital Pulse</p>
              <p className="mt-0.5 text-[0.65rem] uppercase tracking-[0.15em] text-muted-foreground">
                Living Planet Observatory
              </p>
            </div>
          </div>
          <p className="text-xs leading-6 text-muted-foreground lg:text-right">
            Made for school students • Open scientific data • Built with curiosity
            <br />
            <span className="text-foreground/70">Stay curious. Keep asking why.</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
