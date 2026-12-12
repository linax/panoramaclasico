import Image from "next/image";
import heroImage from "../../public/images/hero-violonchelo.jpg";
import { formatWeekRange } from "@/lib/concerts/week-window";
import { SubscribeForm } from "./subscribe-form";

// Texto provisional: la administradora entrega el definitivo (ver Outstanding Questions del plan).
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="grain relative overflow-hidden bg-night text-cream">
      <div aria-hidden="true" className="spotlight absolute -top-10 right-[-10%] h-[44rem] w-[34rem] md:right-[2%]" />
      <p
        aria-hidden="true"
        className="absolute top-1/2 left-2 hidden -translate-y-1/2 -rotate-180 font-serif text-sm tracking-[0.4em] text-gold/60 uppercase [writing-mode:vertical-rl] lg:block"
      >
        Temporada de cámara · Valdivia
      </p>

      <div className="relative mx-auto grid max-w-6xl gap-12 px-5 pt-10 pb-16 md:grid-cols-12 md:items-end md:gap-10 md:pt-16 md:pb-24">
        <div className="md:col-span-7">
          <p className="text-sm font-semibold tracking-[0.14em] text-gold uppercase sm:text-base sm:tracking-[0.18em]">
            Esta semana · {formatWeekRange()}
          </p>
          <h1
            id="hero-title"
            className="mt-6 text-[2.75rem] font-normal sm:text-7xl lg:text-[6.25rem]"
            style={{ lineHeight: 0.95 }}
          >
            La música clásica de Valdivia,
            <em className="mt-2 block text-gold sm:pl-[0.6em]">contada en simple.</em>
          </h1>
          <p className="mt-8 max-w-xl text-xl text-haze">
            No necesitas saber de música. Cada semana te contamos qué conciertos de cámara hay en la ciudad, quién
            toca y por qué vale la pena ir.
          </p>

          <div className="mt-8 max-w-xl">
            <SubscribeForm id="hero" />
          </div>

          <a
            href="#agenda"
            className="mt-6 inline-flex min-h-11 items-center gap-2 text-lg font-semibold text-cream underline decoration-gold decoration-1 underline-offset-[7px] hover:decoration-2"
          >
            Ver los conciertos de esta semana <span aria-hidden="true">↓</span>
          </a>
        </div>

        <figure className="relative mx-auto w-full max-w-sm md:col-span-5 md:max-w-none">
          <div aria-hidden="true" className="absolute inset-0 translate-x-3 translate-y-3 border border-gold/50" />
          <div className="duotone relative aspect-[3/4] overflow-hidden">
            <Image
              src={heroImage}
              alt="Manos de una violonchelista tocando, en penumbra"
              fill
              priority
              sizes="(min-width: 768px) 40vw, 90vw"
              className="object-cover object-[30%_50%]"
              placeholder="blur"
            />
          </div>
          <figcaption className="mt-5 font-serif text-base text-haze italic">
            Violonchelo, justo antes del primer acorde.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
