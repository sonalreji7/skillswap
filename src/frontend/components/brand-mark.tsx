export function SkillSwapMascot({ size = 56, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Left speech/skill bubble (green) */}
      <rect x="6" y="10" width="34" height="28" rx="12" fill="#58cc02" stroke="#14221d" strokeWidth="3.5" />
      <path d="M16 37L12 46L24 38" fill="#58cc02" stroke="#14221d" strokeWidth="3.5" strokeLinejoin="round" />
      <circle cx="18" cy="23" r="2.8" fill="#14221d" />
      <circle cx="28" cy="23" r="2.8" fill="#14221d" />
      <path d="M19 29C21.2 31.4 24.8 31.4 27 29" stroke="#14221d" strokeWidth="2.8" strokeLinecap="round" />
      {/* Right speech/skill bubble (warm pink/coral) */}
      <rect x="26" y="24" width="32" height="26" rx="11" fill="#f4c0d6" stroke="#14221d" strokeWidth="3.5" />
      <path d="M48 49L52 57L40 50" fill="#f4c0d6" stroke="#14221d" strokeWidth="3.5" strokeLinejoin="round" />
      <circle cx="37" cy="36" r="2.5" fill="#14221d" />
      <circle cx="47" cy="36" r="2.5" fill="#14221d" />
      <path d="M38 42C40 44 44 44 46 42" stroke="#14221d" strokeWidth="2.6" strokeLinecap="round" />
      {/* Spark accent */}
      <path d="M51 9L52.8 14.2L58 16L52.8 17.8L51 23L49.2 17.8L44 16L49.2 14.2L51 9Z" fill="#f9f18f" stroke="#14221d" strokeWidth="2.2" strokeLinejoin="round" />
    </svg>
  );
}
