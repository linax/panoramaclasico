import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-16">
      <h1 className="text-4xl font-semibold">No encontramos esa página</h1>
      <p className="mt-4 text-xl">
        Puede que el enlace esté incompleto o que el concierto ya no esté publicado.
      </p>
      <p className="mt-8">
        <Link
          href="/#agenda"
          className="inline-flex min-h-12 items-center rounded-lg bg-accent px-6 text-lg font-semibold text-white hover:bg-accent-dark"
        >
          Ver los conciertos de esta semana
        </Link>
      </p>
    </main>
  );
}
