export function Logo() {
  return (
    <span className="inline-flex items-center gap-3">
      <svg viewBox="0 0 44 32" className="h-7 w-10 text-gold" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M1 14 43 2" />
          <path d="M9 12v18M35 5v25" />
        </g>
      </svg>
      <span className="text-sm font-semibold tracking-[0.18em]">KANOPI STUDIO</span>
    </span>
  );
}
