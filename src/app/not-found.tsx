import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grain bg-night text-cream">
      <div className="mx-auto max-w-3xl px-5 py-24">
        <p className="font-serif text-xl text-gold italic">Tacet</p>
        <h1 className="mt-3 text-5xl md:text-6xl">No encontramos esa página</h1>
        <p className="mt-6 text-xl text-haze">
          Puede que el enlace esté incompleto o que el concierto ya no esté publicado.
        </p>
        <p className="mt-10">
          <Link
            href="/#agenda"
            className="inline-flex min-h-14 items-center rounded-sm bg-gold px-7 text-lg font-semibold text-night hover:bg-gold-bright"
          >
            Ver los conciertos de esta semana
          </Link>
        </p>
      </div>
    </main>
  );
}
