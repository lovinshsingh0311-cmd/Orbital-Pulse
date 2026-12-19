import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Pause, Play } from "lucide-react";

const TAGLINES = [
  "Small observations. Planetary understanding.",
  "From orbiting satellites to your next big idea.",
  "Real science, translated for curious minds.",
];

interface HeroProps {
  onExplore: () => void;
  onHowItWorks: () => void;
}

export function Hero({ onExplore, onHowItWorks }: HeroProps) {
  const [taglineIndex, setTaglineIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const parallaxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setTaglineIndex((current) => (current + 1) % TAGLINES.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [playing]);

  useEffect(() => {
    const element = parallaxRef.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      element.style.transform = `translate3d(0, ${Math.min(window.scrollY * 0.055, 36)}px, 0)`;
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className="relative mx-auto grid w-full max-w-7xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 lg:grid-cols-[1.03fr_0.97fr] lg:px-10 lg:pb-24 lg:pt-24">
      <div className="relative z-10 max-w-2xl">
        <div className="eyebrow-line">Living Planet Observatory</div>
        <h1 className="text-balance mt-7 font-display text-6xl font-medium leading-[0.94] tracking-[-0.055em] sm:text-7xl lg:text-[6.3rem]">
          Orbital
          <span className="text-gradient block pb-2 font-normal italic">Pulse</span>
        </h1>
        <p className="text-balance mt-6 max-w-xl text-xl font-medium leading-relaxed text-foreground sm:text-2xl">
          Explore Climate &amp; Space Data in Simple Language
        </p>
        <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
          Look beyond the numbers. Discover what Earth’s changes mean, one clear chart and one
          curious question at a time.
        </p>

        <div className="mt-7 flex min-h-7 max-w-lg items-center gap-3 text-sm text-primary">
          <span className="h-px w-5 shrink-0 bg-primary/50" aria-hidden="true" />
          <p
            key={taglineIndex}
            className="min-w-0 flex-1 animate-in fade-in slide-in-from-bottom-1 duration-500"
            aria-live="off"
          >
            {TAGLINES[taglineIndex]}
          </p>
          <button
            type="button"
            onClick={() => setPlaying((current) => !current)}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            aria-label={playing ? "Pause rotating facts" : "Play rotating facts"}
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
        </div>

        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onExplore}
            className="group inline-flex min-h-13 items-center justify-center gap-3 rounded-full bg-primary px-7 py-3.5 text-sm font-bold text-primary-foreground shadow-[var(--shadow-glow)] transition duration-300 hover:scale-[1.03] hover:bg-primary/90"
          >
            Start Exploring
            <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-1" />
          </button>
          <button
            type="button"
            onClick={onHowItWorks}
            className="group inline-flex min-h-13 items-center justify-center gap-3 rounded-full border border-border bg-surface px-7 py-3.5 text-sm font-semibold text-foreground backdrop-blur-md transition duration-300 hover:scale-[1.03] hover:border-primary/60 hover:bg-secondary"
          >
            How it Works
            <ArrowUpRight className="h-4 w-4 text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>

        <div className="mt-9 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="relative flex h-2 w-2">
            <span className="status-pulse absolute inline-flex h-full w-full rounded-full bg-aurora" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-aurora" />
          </span>
          No account needed · Made for curious students
        </div>
      </div>

      <div
        ref={parallaxRef}
        className="relative mx-auto w-full max-w-[590px] will-change-transform"
      >
        <div className="hero-orb relative aspect-square">
          <svg
            viewBox="0 0 600 600"
            className="h-full w-full"
            role="img"
            aria-labelledby="planet-title planet-desc"
          >
            <title id="planet-title">Earth surrounded by scientific data orbits</title>
            <desc id="planet-desc">
              A glowing blue-green planet with orbital rings and small satellite signals.
            </desc>
            <defs>
              <radialGradient id="ocean" cx="35%" cy="28%" r="72%">
                <stop offset="0%" stopColor="var(--sky)" stopOpacity="0.9" />
                <stop offset="45%" stopColor="var(--chart-2)" stopOpacity="0.58" />
                <stop offset="100%" stopColor="var(--deep)" />
              </radialGradient>
              <linearGradient id="land" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="var(--aurora)" stopOpacity="0.82" />
                <stop offset="1" stopColor="var(--primary)" stopOpacity="0.22" />
              </linearGradient>
              <radialGradient id="atmosphere">
                <stop offset="66%" stopColor="var(--primary)" stopOpacity="0" />
                <stop offset="86%" stopColor="var(--primary)" stopOpacity="0.08" />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
              </radialGradient>
              <filter id="planet-glow" x="-70%" y="-70%" width="240%" height="240%">
                <feGaussianBlur stdDeviation="9" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <clipPath id="earth-clip">
                <circle cx="300" cy="300" r="128" />
              </clipPath>
            </defs>

            <circle cx="300" cy="300" r="212" fill="url(#atmosphere)" />
            <g className="orbit-ring">
              <ellipse
                cx="300"
                cy="300"
                rx="256"
                ry="100"
                transform="rotate(-24 300 300)"
                stroke="var(--border)"
                strokeWidth="1"
                strokeDasharray="4 9"
                fill="none"
              />
              <circle
                cx="91"
                cy="197"
                r="5"
                fill="var(--coral)"
                filter="url(#planet-glow)"
                className="satellite-pulse"
              />
            </g>
            <g className="orbit-ring-reverse">
              <ellipse
                cx="300"
                cy="300"
                rx="230"
                ry="76"
                transform="rotate(62 300 300)"
                stroke="var(--primary)"
                strokeOpacity="0.24"
                strokeWidth="1"
                fill="none"
              />
              <circle
                cx="440"
                cy="108"
                r="4"
                fill="var(--primary)"
                filter="url(#planet-glow)"
                className="satellite-pulse"
              />
            </g>
            <ellipse
              cx="300"
              cy="300"
              rx="185"
              ry="185"
              stroke="var(--border)"
              strokeWidth="0.7"
              strokeDasharray="2 12"
              fill="none"
            />

            <circle
              cx="300"
              cy="300"
              r="136"
              fill="none"
              stroke="var(--primary)"
              strokeOpacity="0.16"
              strokeWidth="9"
              filter="url(#planet-glow)"
            />
            <circle
              cx="300"
              cy="300"
              r="128"
              fill="url(#ocean)"
              stroke="var(--primary)"
              strokeOpacity="0.52"
              strokeWidth="1.4"
            />
            <g clipPath="url(#earth-clip)">
              <g fill="none" stroke="var(--primary)" strokeOpacity="0.13" strokeWidth="0.8">
                <ellipse cx="300" cy="300" rx="128" ry="46" />
                <ellipse cx="300" cy="300" rx="128" ry="91" />
                <ellipse cx="300" cy="300" rx="48" ry="128" />
                <ellipse cx="300" cy="300" rx="94" ry="128" />
                <path d="M172 300h256M177 256h246M177 344h246" />
              </g>
              <g fill="url(#land)">
                <path d="M212 212c19-20 43-31 60-29l11 16-8 16 12 12-9 21-20 7-9 28-18-4-6-27-17-10 4-30Z" />
                <path d="M260 293l25 9 17 25-8 28-16 16-7 37-16-13-4-37-15-24 7-28 17-13Z" />
                <path d="M333 204l29-4 23 13 19 2 18 23-10 15-28-3-16 14-12 28-22-4-8-27-19-17 3-23 23-17Z" />
                <path d="M362 302l26-5 25 21-3 26-23 7-10 35-21 17-19-17 5-29-17-25 11-20 26-10Z" />
                <path d="M402 375l24 5 9 14-17 15-24-8-7-15 15-11Z" />
              </g>
              <path
                d="M190 244c55-51 134-78 211-39"
                stroke="var(--foreground)"
                strokeOpacity="0.16"
                strokeWidth="12"
                strokeLinecap="round"
                fill="none"
              />
              <ellipse
                cx="258"
                cy="242"
                rx="69"
                ry="42"
                fill="var(--foreground)"
                opacity="0.07"
                transform="rotate(-30 258 242)"
              />
            </g>
            <circle
              cx="300"
              cy="300"
              r="128"
              fill="none"
              stroke="var(--foreground)"
              strokeOpacity="0.18"
              strokeWidth="1"
            />
            <g fill="var(--primary)">
              <circle cx="173" cy="367" r="2.5" />
              <circle cx="419" cy="231" r="2.5" />
              <circle cx="394" cy="426" r="2" />
            </g>
          </svg>

          <div className="glass-panel absolute left-0 top-[17%] rounded-2xl px-4 py-3 sm:left-[-2%]">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.17em] text-muted-foreground">
              CO₂ signal
            </p>
            <p className="mt-1 font-display text-xl font-medium text-foreground">
              422.8 <span className="text-xs text-primary">ppm</span>
            </p>
          </div>
          <div className="glass-panel absolute bottom-[17%] right-0 rounded-2xl px-4 py-3 sm:right-[-2%]">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.17em] text-muted-foreground">
              Temperature
            </p>
            <p className="mt-1 font-display text-xl font-medium text-coral">+1.28°C</p>
          </div>
          <div className="absolute bottom-[4%] left-[17%] flex items-center gap-2 rounded-full border border-border bg-deep/80 px-3 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.13em] text-muted-foreground backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-primary soft-glow" />
            Earth observation
          </div>
        </div>
      </div>
    </section>
  );
}
