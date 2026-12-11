import { notFound } from "next/navigation";
import { ConcertForm } from "@/components/admin/concert-form";
import { DeleteConcertButton } from "@/components/admin/delete-concert-button";
import { updateConcertAction } from "@/lib/concerts/actions";
import { getConcertById } from "@/lib/concerts/queries";
import { toSantiagoInputValue } from "@/lib/concerts/week-window";

export default async function EditConcertPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const concert = await getConcertById(id);
  if (!concert) notFound();

  return (
    <main>
      <h1 className="mb-6 text-3xl font-semibold">Editar concierto</h1>
      <ConcertForm
        action={updateConcertAction.bind(null, concert.id)}
        submitLabel="Guardar cambios"
        initial={{
          artist: concert.artist,
          summary: concert.summary,
          startsAt: toSantiagoInputValue(concert.startsAt),
          venue: concert.venue,
          linkUrl: concert.linkUrl ?? "",
          isFeatured: concert.isFeatured,
        }}
      />
      <hr className="my-10 border-line" />
      <DeleteConcertButton id={concert.id} artist={concert.artist} />
      <p className="mt-4 text-base text-muted">
        Dirección pública: <code>/conciertos/{concert.slug}</code>
      </p>
    </main>
  );
}
