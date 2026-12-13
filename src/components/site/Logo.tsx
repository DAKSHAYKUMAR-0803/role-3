export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="vm-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--primary)" />
          <stop offset="1" stopColor="var(--accent)" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="var(--surface)" />
      <path
        d="M8 32c6-11 14.5-16 24-16s18 5 24 16c-6 11-14.5 16-24 16S14 43 8 32Z"
        fill="none"
        stroke="url(#vm-mark)"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="32" r="8.5" fill="url(#vm-mark)" />
      <circle cx="29" cy="29" r="2.5" fill="var(--foreground)" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="font-display text-lg font-semibold tracking-tight">VisionMate</span>
    </span>
  );
}
