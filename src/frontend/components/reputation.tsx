import type { Reputation } from "@/shared/contracts";

export function ReputationLabel({ value }: { value: Reputation }) {
  return (
    <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-line bg-soft px-3 py-1 font-mono text-xs font-bold text-muted">
      <span aria-hidden="true" className="text-amber-500">
        {value.averageRating === null ? "☆" : "★"}
      </span>
      <span>
        {value.averageRating === null
          ? "No ratings yet."
          : `${value.averageRating.toFixed(2)} / 5 · ${value.ratingCount} ${
              value.ratingCount === 1 ? "rating" : "ratings"
            }`}
      </span>
    </p>
  );
}
