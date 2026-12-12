import { BrandMark } from "./ornaments";

export function SiteFooter() {
  return (
    <footer className="border-t border-cream/10 bg-night text-haze">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-10 text-base sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2.5 text-cream">
          <BrandMark className="h-5 w-7" />
          <span className="font-serif text-xl">
            Panorama <em className="text-gold">Clásico</em>
          </span>
        </p>
        <p>Música de cámara en Valdivia, contada en simple. Fotografías: Unsplash.</p>
      </div>
    </footer>
  );
}
