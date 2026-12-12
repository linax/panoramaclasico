import Link from "next/link";
import { BrandMark } from "./ornaments";

export function SiteHeader() {
  return (
    <header className="border-b border-cream/10 bg-night text-cream">
      <div className="mx-auto flex min-h-18 max-w-6xl items-center justify-between gap-4 px-5">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandMark className="h-5 w-7 shrink-0 sm:h-6 sm:w-8" />
          <span className="whitespace-nowrap font-serif text-lg tracking-tight sm:text-2xl">
            Panorama <em className="text-gold">Clásico</em>
          </span>
        </Link>
        <nav aria-label="Principal" className="flex items-center gap-2">
          <Link
            href="/#agenda"
            className="hidden min-h-11 items-center px-3 text-base font-medium text-haze hover:text-cream sm:inline-flex"
          >
            Esta semana
          </Link>
          <Link
            href="/#suscribete"
            className="inline-flex min-h-11 items-center whitespace-nowrap rounded-sm border border-gold px-3 text-base sm:px-4 font-semibold text-gold hover:bg-gold hover:text-night"
          >
            Suscríbete
          </Link>
        </nav>
      </div>
    </header>
  );
}
