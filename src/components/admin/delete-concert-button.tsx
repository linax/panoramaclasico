"use client";

import { useState } from "react";
import { deleteConcertAction } from "@/lib/concerts/actions";

export function DeleteConcertButton({ id, artist }: { id: string; artist: string }) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="min-h-12 rounded-lg border border-[#9b1c1c] px-6 text-base font-semibold text-[#9b1c1c]"
      >
        Eliminar concierto
      </button>
    );
  }

  return (
    <div role="alertdialog" aria-labelledby="delete-title" className="rounded-xl border border-[#9b1c1c] bg-white p-5">
      <p id="delete-title" className="text-lg font-semibold">
        ¿Eliminar a {artist}?
      </p>
      <p className="mt-1 text-base text-muted">Se borra de la agenda y su ficha deja de existir. No se puede deshacer.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <form action={deleteConcertAction.bind(null, id)}>
          <button type="submit" className="min-h-12 rounded-lg bg-[#9b1c1c] px-6 text-base font-semibold text-white">
            Sí, eliminar
          </button>
        </form>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="min-h-12 rounded-lg border border-accent px-6 text-base font-semibold text-accent"
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}
