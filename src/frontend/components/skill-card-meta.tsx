import type { BookingState } from "@/shared/contracts";

type CategoryVisual = {
  bg: string;
  ink: string;
  border: string;
  glyph: string;
};

const categoryMap: Record<string, CategoryVisual> = {
  Programming: { bg: "var(--band-blue)", ink: "var(--band-blue-ink)", border: "#2c7da0", glyph: "</>" },
  Creative: { bg: "var(--band-pink)", ink: "var(--band-pink-ink)", border: "#c04f80", glyph: "✦" },
  Music: { bg: "var(--band-yellow)", ink: "var(--band-yellow-ink)", border: "#b89f00", glyph: "♪" },
  Communication: { bg: "var(--band-orange)", ink: "var(--band-orange-ink)", border: "#c45b18", glyph: "“”" },
  Academic: { bg: "var(--band-lavender)", ink: "var(--band-lavender-ink)", border: "#6e569c", glyph: "∑" },
  Productivity: { bg: "var(--tint)", ink: "var(--accent-deep)", border: "var(--accent)", glyph: "✓" },
  Languages: { bg: "var(--band-pink)", ink: "var(--band-pink-ink)", border: "#b55278", glyph: "Aa" },
  Lifestyle: { bg: "var(--band-green)", ink: "var(--band-green-ink)", border: "#3d6e22", glyph: "✿" },
  Other: { bg: "var(--soft)", ink: "var(--ink)", border: "var(--control)", glyph: "●" },
};

export function categoryVisual(category: string): CategoryVisual {
  return categoryMap[category] ?? categoryMap.Other;
}

const avatarPalette = [
  { bg: "var(--band-green)", ink: "var(--band-green-ink)" },
  { bg: "var(--band-pink)", ink: "var(--band-pink-ink)" },
  { bg: "var(--band-blue)", ink: "var(--band-blue-ink)" },
  { bg: "var(--band-yellow)", ink: "var(--band-yellow-ink)" },
  { bg: "var(--band-orange)", ink: "var(--band-orange-ink)" },
  { bg: "var(--band-lavender)", ink: "var(--band-lavender-ink)" },
];

export function memberAvatarColor(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  return avatarPalette[Math.abs(hash) % avatarPalette.length];
}

export function memberInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "M";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function bookingStateStyle(state: BookingState): { bg: string; ink: string; label: string } {
  switch (state) {
    case "pending":
      return { bg: "var(--band-yellow)", ink: "var(--band-yellow-ink)", label: "Pending" };
    case "accepted":
      return { bg: "var(--selected)", ink: "var(--accent-deep)", label: "Accepted" };
    case "completed":
      return { bg: "var(--band-blue)", ink: "var(--band-blue-ink)", label: "Completed" };
    case "disputed":
      return { bg: "var(--danger-bg)", ink: "var(--danger)", label: "Disputed" };
    case "rejected":
    case "cancelled":
    case "expired":
      return { bg: "var(--soft)", ink: "var(--muted)", label: state[0].toUpperCase() + state.slice(1) };
  }
}
