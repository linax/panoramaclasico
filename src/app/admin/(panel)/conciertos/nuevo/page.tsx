import { ConcertForm } from "@/components/admin/concert-form";
import { createConcertAction } from "@/lib/concerts/actions";
import { getCities } from "@/lib/concerts/queries";
import { HOME_CITY_SLUG } from "@/lib/concerts/types";

export default async function NewConcertPage() {
  const cities = await getCities();

  return (
    <main>
      <h1 className="mb-6 text-3xl font-semibold">Agregar concierto</h1>
      <ConcertForm
        action={createConcertAction}
        cities={cities}
        submitLabel="Guardar concierto"
        initial={{
          artist: "",
          summary: "",
          startsAt: "",
          venue: "",
          linkUrl: "",
          isFeatured: false,
          citySlug: HOME_CITY_SLUG,
          isWorthTrip: false,
          endsOn: "",
          travelTime: "",
        }}
      />
    </main>
  );
}
