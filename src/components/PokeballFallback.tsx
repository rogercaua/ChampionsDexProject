interface PokeballFallbackProps {
  className?: string;
}

export function PokeballFallback({ className = "w-14 h-14" }: PokeballFallbackProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle
        cx="32"
        cy="32"
        r="26"
        stroke="currentColor"
        strokeWidth="2.5"
        opacity="0.28"
      />
      <path
        d="M6 32h18m16 0h18"
        stroke="currentColor"
        strokeWidth="2.5"
        opacity="0.28"
      />
      <circle
        cx="32"
        cy="32"
        r="8"
        stroke="currentColor"
        strokeWidth="2.5"
        opacity="0.38"
      />
    </svg>
  );
}
