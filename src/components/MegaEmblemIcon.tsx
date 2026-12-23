interface MegaEmblemIconProps {
  className?: string;
}

/** Crisp prismatic Mega Evolution DNA emblem icon */
export function MegaEmblemIcon({ className = "w-4 h-4" }: MegaEmblemIconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="mega-emblem-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00e5ff" />
          <stop offset="35%" stopColor="#9333ea" />
          <stop offset="68%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#facc15" />
        </linearGradient>
      </defs>
      {/* Outer ring */}
      <circle cx="16" cy="16" r="13.5" stroke="url(#mega-emblem-grad)" strokeWidth="2.4" />
      {/* Iconic dual interlocking helix arcs */}
      <path
        d="M9.2 10.5C12.8 10.5 14 14 16 16C18 18 19.2 21.5 22.8 21.5"
        stroke="url(#mega-emblem-grad)"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M22.8 10.5C19.2 10.5 18 14 16 16C14 18 12.8 21.5 9.2 21.5"
        stroke="#ffffff"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.92"
      />
      {/* Top & bottom glowing strand dots */}
      <circle cx="16" cy="8.2" r="1.4" fill="#00e5ff" />
      <circle cx="16" cy="23.8" r="1.4" fill="#ec4899" />
    </svg>
  );
}
