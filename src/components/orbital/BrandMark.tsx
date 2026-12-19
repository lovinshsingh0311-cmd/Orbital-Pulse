interface BrandMarkProps {
  className?: string;
  title?: string;
}

export function BrandMark({ className = "h-10 w-10", title }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      fill="none"
    >
      <circle cx="24" cy="24" r="10" fill="var(--primary)" fillOpacity="0.16" />
      <circle cx="24" cy="24" r="8" stroke="var(--primary)" strokeWidth="1.8" />
      <path
        d="M17.5 27.5c2.8-1 5.3-4.3 6.7-9.5 3.1 3.5 5.2 7.6 5.7 12"
        stroke="var(--aurora)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <ellipse
        cx="24"
        cy="24"
        rx="21"
        ry="8.5"
        transform="rotate(-28 24 24)"
        stroke="var(--primary)"
        strokeWidth="1.5"
      />
      <circle cx="41" cy="14" r="2.8" fill="var(--coral)" />
    </svg>
  );
}
