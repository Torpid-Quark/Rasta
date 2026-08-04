import { Accessibility, TriangleAlert } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

export default function Header() {
  const location = useLocation();
  const onReportPage = location.pathname === "/report";

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
            <Accessibility size={20} strokeWidth={2.25} />
          </span>
          <span>
            <span className="block font-display text-lg font-semibold leading-none text-ink">Rasta</span>
            <span className="block text-xs text-subtle">Every path, verified.</span>
          </span>
        </Link>

        {!onReportPage && (
          <Link
            to="/report"
            className="flex items-center gap-1.5 rounded-full bg-barrier px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-barrier/90"
          >
            <TriangleAlert size={16} />
            Report a Barrier
          </Link>
        )}
      </div>
    </header>
  );
}
