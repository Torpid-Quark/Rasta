import { MapPin } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { CATEGORIES } from "../lib/seedData";

export default function PlaceCard({ place, isSelected, onClick }) {
  const categoryLabel = CATEGORIES.find((c) => c.id === place.category)?.label || place.category;

  return (
    <button
      onClick={onClick}
      className={`w-full rounded-xl2 border p-4 text-left transition ${
        isSelected ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/40"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display font-semibold text-ink">{place.name}</p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-subtle">
            <MapPin size={12} /> {place.address} &middot; {categoryLabel}
          </p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <StatusBadge status={place.status} />
        <span className="text-xs text-subtle">{place.verifiedCount || 0} verifications</span>
      </div>
    </button>
  );
}
