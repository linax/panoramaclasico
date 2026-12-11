import { ConcertForm } from "@/components/admin/concert-form";
import { createConcertAction } from "@/lib/concerts/actions";

export default function NewConcertPage() {
  return (
    <main>
      <h1 className="mb-6 text-3xl font-semibold">Agregar concierto</h1>
      <ConcertForm
        action={createConcertAction}
        submitLabel="Guardar concierto"
        initial={{ artist: "", summary: "", startsAt: "", venue: "", linkUrl: "", isFeatured: false }}
      />
    </main>
  );
}
