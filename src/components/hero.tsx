import { SubscribeForm } from "./subscribe-form";

// Texto provisional: la administradora entrega el definitivo (ver Outstanding Questions del plan).
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="bg-[#f1e9dd]">
      <div className="mx-auto grid max-w-5xl gap-10 px-5 py-12 md:grid-cols-2 md:items-center md:py-20">
        <div>
          <p className="text-base font-semibold uppercase tracking-wide text-accent">Valdivia</p>
          <h1 id="hero-title" className="mt-2 text-4xl font-semibold md:text-5xl">
            Música de cámara en tu ciudad, explicada en simple
          </h1>
          <p className="mt-5 text-xl">
            No necesitas saber de música clásica. Cada semana te contamos qué conciertos hay en Valdivia, quién toca
            y por qué vale la pena ir.
          </p>
          <ul className="mt-6 space-y-2 text-lg">
            <li>Los conciertos de la semana, en un solo lugar.</li>
            <li>Cada uno contado en una o dos líneas, sin tecnicismos.</li>
            <li>Un correo semanal para no perderte ninguno.</li>
          </ul>
          <p className="mt-6">
            <a
              href="#agenda"
              className="inline-flex min-h-11 items-center text-lg font-semibold text-accent underline underline-offset-4"
            >
              Ver los conciertos de esta semana ↓
            </a>
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-card p-6 shadow-sm">
          <h2 className="text-2xl font-semibold">Recibe los conciertos cada semana</h2>
          <p className="mt-2 mb-5 text-base text-muted">Un correo corto, con lo mejor de la semana en Valdivia.</p>
          <SubscribeForm id="hero" />
        </div>
      </div>
    </section>
  );
}
