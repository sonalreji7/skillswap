export function SkillSwapLogo({
  size = 40,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Tactile flat offset shadow */}
      <rect x="7" y="8" width="52" height="52" rx="15" fill="#14221d" />
      {/* Bold emerald rounded-square emblem */}
      <rect
        x="4"
        y="4"
        width="52"
        height="52"
        rx="15"
        fill="#16793b"
        stroke="#14221d"
        strokeWidth="3.2"
      />
      {/* Upper curved swap-right ribbon (cream/white) */}
      <path
        d="M15 26C15 19.5 20.5 16 28 16H40"
        stroke="#ffffff"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M34 10.5L42 16L34 21.5"
        stroke="#ffffff"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Lower curved swap-left ribbon (butter yellow) */}
      <path
        d="M45 34C45 40.5 39.5 44 32 44H20"
        stroke="#f9f18f"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M26 38.5L18 44L26 49.5"
        stroke="#f9f18f"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Center interlocking exchange dot */}
      <circle cx="30" cy="30" r="3.4" fill="#f4c0d6" stroke="#14221d" strokeWidth="2.2" />
    </svg>
  );
}
