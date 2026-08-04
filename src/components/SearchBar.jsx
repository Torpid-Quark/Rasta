import { Search } from "lucide-react";
import { CATEGORIES } from "../lib/seedData";

export default function SearchBar({ query, onQueryChange, activeCategory, onCategoryChange }) {
  return (
    <div className="space-y-3">
      <label className="relative block">
        <span className="sr-only">Search accessible places</span>
        <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-subtle" />
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search a station, hospital, market\u2026"
          className="w-full rounded-full border border-border bg-card py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-subtle focus:border-primary"
        />
      </label>

      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin" role="group" aria-label="Filter by category">
        <button
          onClick={() => onCategoryChange(null)}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
            !activeCategory ? "bg-primary text-white" : "bg-surface text-subtle hover:bg-border"
          }`}
        >
          All
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onCategoryChange(cat.id)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              activeCategory === cat.id ? "bg-primary text-white" : "bg-surface text-subtle hover:bg-border"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>
    </div>
  );
}
