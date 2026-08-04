import { X, Check, Navigation, ShieldCheck } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { CATEGORIES, FEATURES } from "../lib/seedData";

export default function PlaceDetailPanel({ place, onClose, onVerify, onGetRoute, routeLoading }) {
  if (!place) return null;
  const categoryLabel = CATEGORIES.find((c) => c.id === place.category)?.label || place.category;
  const featureKeys = Object.keys(FEATURES);

  return (
    <div className="flex h-full flex-col overflow-y-auto rounded-t-xl2 border border-border bg-card p-5 shadow-xl sm:rounded-xl2">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-lg font-semibold text-ink">{place.name}</p>
          <p className="text-sm text-subtle">
            {place.address} &middot; {categoryLabel}
          </p>
        </div>
        <button
          onClick={onClose}
          aria-label="Close details"
          className="shrink-0 rounded-full p-1.5 text-subtle hover:bg-surface"
        >
          <X size={18} />
        </button>
      </div>

      <div className="mt-3">
        <StatusBadge status={place.status} size="md" />
      </div>

      {place.notes && <p className="mt-3 text-sm text-ink/80">{place.notes}</p>}

      <div className="mt-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-subtle">Reported accessibility features</p>
        <ul className="mt-2 space-y-1.5">
          {featureKeys.map((key) => {
            const has = place.accessibilityFeatures?.includes(key);
            return (
              <li key={key} className={`flex items-center gap-2 text-sm ${has ? "text-ink" : "text-subtle/60"}`}>
                <Check size={15} className={has ? "text-verified" : "text-border"} strokeWidth={3} />
                {FEATURES[key]}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <button
          onClick={() => onGetRoute(place)}
          disabled={routeLoading}
          className="flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-light disabled:opacity-60"
        >
          <Navigation size={16} />
          {routeLoading ? "Finding route\u2026" : "Get accessible route"}
        </button>
        <button
          onClick={() => onVerify(place.id)}
          className="flex flex-1 items-center justify-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-verified hover:text-verified"
        >
          <ShieldCheck size={16} />
          Confirm this is accessible
        </button>
      </div>

      <p className="mt-3 text-center text-xs text-subtle">
        {place.verifiedCount || 0} community members have verified this place
      </p>
    </div>
  );
}
