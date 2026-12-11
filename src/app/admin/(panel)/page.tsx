import Link from "next/link";

export default function AdminHome() {
  const card = "block rounded-2xl border border-line bg-card p-6 shadow-sm hover:border-accent";
  return (
    <main>
      <h1 className="text-3xl font-semibold">Panel de administración</h1>
      <p className="mt-2 text-lg text-muted">Carga los conciertos, prepara el borrador de la semana y descarga a los suscriptores.</p>
      <ul className="mt-8 grid gap-6 md:grid-cols-3">
        <li>
          <Link href="/admin/conciertos" className={card}>
            <span className="text-xl font-semibold">Conciertos</span>
            <span className="mt-1 block text-base text-muted">Crear, editar y borrar.</span>
          </Link>
        </li>
        <li>
          <Link href="/admin/newsletter" className={card}>
            <span className="text-xl font-semibold">Borrador del newsletter</span>
            <span className="mt-1 block text-base text-muted">Elegir conciertos y copiar el texto.</span>
          </Link>
        </li>
        <li>
          <a href="/admin/suscriptores/export" className={card}>
            <span className="text-xl font-semibold">Descargar suscriptores</span>
            <span className="mt-1 block text-base text-muted">Archivo CSV para la herramienta de envío.</span>
          </a>
        </li>
      </ul>
    </main>
  );
}
