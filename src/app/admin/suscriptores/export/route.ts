import { getAdminEmail } from "@/lib/admin/guard";
import { buildSubscribersCsv } from "@/lib/subscribers/export-csv";
import { santiagoParts } from "@/lib/concerts/week-window";
import { createServiceClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const PAGE = 1000;

// Descarga de la lista de suscriptores. Solo con sesion de administracion (KTD3).
export async function GET() {
  if (!(await getAdminEmail())) {
    return new Response("No autorizado", { status: 401, headers: { "Cache-Control": "no-store" } });
  }

  const supabase = createServiceClient();
  const emails: string[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("subscribers")
      .select("email")
      .order("created_at", { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) {
      console.error("No se pudo leer la lista de suscriptores:", error.message);
      return new Response("No pudimos generar la lista. Inténtalo de nuevo.", {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      });
    }
    emails.push(...data.map((row) => row.email));
    if (data.length < PAGE) break;
  }

  const filename = `suscriptores-${santiagoParts(new Date()).date}.csv`;
  return new Response(buildSubscribersCsv(emails), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
