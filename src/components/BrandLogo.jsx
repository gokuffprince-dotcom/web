export default function BrandLogo({ inverted = false, compact = false }) {
  return (
    <span className="inline-flex items-center gap-2.5 shrink-0 select-none">
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="2"
          y="2"
          width="28"
          height="28"
          rx="7"
          fill={inverted ? '#FFFFFF' : 'var(--erp-accent, #0D9488)'}
        />
        <rect
          x="8"
          y="8"
          width="6.5"
          height="6.5"
          rx="1.5"
          fill={inverted ? '#0F172A' : '#FFFFFF'}
        />
        <rect
          x="17.5"
          y="8"
          width="6.5"
          height="6.5"
          rx="1.5"
          fill={inverted ? '#0D9488' : '#FFFFFF'}
          fillOpacity={inverted ? '1' : '0.65'}
        />
        <rect
          x="8"
          y="17.5"
          width="6.5"
          height="6.5"
          rx="1.5"
          fill={inverted ? '#0D9488' : '#FFFFFF'}
          fillOpacity={inverted ? '1' : '0.65'}
        />
        <rect
          x="17.5"
          y="17.5"
          width="6.5"
          height="6.5"
          rx="1.5"
          fill={inverted ? '#0F172A' : '#FFFFFF'}
        />
      </svg>
      {!compact && (
        <span
          className={`font-display text-lg font-bold tracking-tight whitespace-nowrap ${
            inverted ? 'text-white' : 'text-slate-900 dark:text-slate-100'
          }`}
        >
          ScholarGrid
        </span>
      )}
    </span>
  );
}
