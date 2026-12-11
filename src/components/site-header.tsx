import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-paper">
      <div className="mx-auto flex min-h-16 max-w-5xl items-center justify-between px-5">
        <Link href="/" className="font-serif text-xl font-semibold text-accent">
          Panorama Clásico
        </Link>
        <Link href="/#agenda" className="inline-flex min-h-11 items-center px-2 text-base font-medium underline underline-offset-4">
          Esta semana
        </Link>
      </div>
    </header>
  );
}
