import { Ornament } from "./ornaments";
import { SubscribeForm } from "./subscribe-form";

export function ClosingSubscribe() {
  return (
    <section id="suscribete" aria-labelledby="closing-title" className="scroll-mt-6 bg-night text-cream">
      <Ornament label="Intermedio" className="mx-auto max-w-6xl px-5 pb-12" />
      <div className="curtain grain">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-2 md:items-center md:py-28">
          <div>
            <p className="font-serif text-xl text-gold italic">El newsletter</p>
            <h2 id="closing-title" className="mt-3 text-5xl md:text-6xl">
              Un correo a la semana. <em className="text-gold">Nada más.</em>
            </h2>
            <p className="mt-6 max-w-md text-xl text-cream/85">
              Los conciertos de Valdivia en tu bandeja, explicados en dos líneas. Para ir sin saber de música y salir
              con ganas de volver.
            </p>
          </div>
          <div className="bg-night/70 p-6 ring-1 ring-gold/30 backdrop-blur-sm sm:p-8">
            <SubscribeForm id="cierre" />
          </div>
        </div>
      </div>
    </section>
  );
}
