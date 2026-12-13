import { Link } from "@tanstack/react-router";

const navClass =
  "eyebrow border-b border-transparent py-2 text-muted-foreground transition-colors hover:text-foreground data-[status=active]:border-brass data-[status=active]:text-foreground";

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 pt-6 pb-3 sm:px-6">
        <Link to="/" className="text-center" aria-label="CHUVAL ana sayfa">
          <span className="block font-display text-4xl font-semibold tracking-[0.32em] text-foreground sm:text-5xl">
            CHUVAL
          </span>
          <span className="eyebrow mt-1 block text-brass-deep">Her gün üç parça · Saat 12:00</span>
        </Link>
        <nav aria-label="Ana menü" className="flex items-center gap-6 sm:gap-10">
          <Link to="/" activeOptions={{ exact: true }} className={navClass}>
            Günün Seçkisi
          </Link>
          <Link to="/arsiv" className={navClass}>
            Geçmiş Parçalar / Arşiv
          </Link>
        </nav>
      </div>
    </header>
  );
}
