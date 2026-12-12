// Unico lugar donde se define "la semana" y se formatean fechas (KTD5).
// Toda fecha del sitio pasa por aqui para no mezclar la hora del servidor con la de Valdivia.

export const TIME_ZONE = "America/Santiago";
export const WINDOW_DAYS = 7;

const partsFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export type SantiagoParts = {
  date: string; // AAAA-MM-DD
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
};

/** Fecha y hora de un instante, vistas desde Santiago. */
export function santiagoParts(instant: Date): SantiagoParts {
  const values: Record<string, string> = {};
  for (const part of partsFormatter.formatToParts(instant)) {
    values[part.type] = part.value;
  }
  const year = Number(values.year);
  const month = Number(values.month);
  const day = Number(values.day);
  return {
    date: `${values.year}-${values.month}-${values.day}`,
    year,
    month,
    day,
    hour: Number(values.hour),
    minute: Number(values.minute),
  };
}

/** Primer instante en que el calendario de Santiago marca el dia dado (medianoche, o el salto de horario). */
export function startOfSantiagoDay(year: number, month: number, day: number): Date {
  // Santiago esta en UTC-3 o UTC-4, asi que su medianoche cae entre las 02:00 y las 05:00 UTC.
  const target = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  for (let hour = 2; hour <= 5; hour++) {
    const candidate = new Date(Date.UTC(year, month - 1, day, hour));
    if (
      santiagoParts(candidate).date === target &&
      santiagoParts(new Date(candidate.getTime() - 1)).date !== target
    ) {
      return candidate;
    }
  }
  throw new Error(`No se pudo calcular el inicio del dia ${target} en ${TIME_ZONE}`);
}

/** Los 7 dias desde el comienzo de hoy en Santiago: [start, end). */
export function getWeekWindow(now: Date = new Date()): { start: Date; end: Date } {
  const today = santiagoParts(now);
  const start = startOfSantiagoDay(today.year, today.month, today.day);
  // Date.UTC normaliza el desborde de dia/mes; solo se usa como calendario.
  const later = new Date(Date.UTC(today.year, today.month - 1, today.day + WINDOW_DAYS));
  const end = startOfSantiagoDay(later.getUTCFullYear(), later.getUTCMonth() + 1, later.getUTCDate());
  return { start, end };
}

export function inWeekWindow(startsAt: Date, now: Date = new Date()): boolean {
  const { start, end } = getWeekWindow(now);
  return startsAt >= start && startsAt < end;
}

/** Verdadero si el concierto ya empezo. */
export function hasPassed(startsAt: Date, now: Date = new Date()): boolean {
  return startsAt.getTime() < now.getTime();
}

const dayFormatter = new Intl.DateTimeFormat("es-CL", {
  timeZone: TIME_ZONE,
  weekday: "long",
  day: "numeric",
  month: "long",
});

const timeFormatter = new Intl.DateTimeFormat("es-CL", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Ej.: "viernes 17 de julio". */
export function formatConcertDay(startsAt: Date): string {
  return dayFormatter.format(startsAt).replace(",", "");
}

/** Ej.: "19:30". */
export function formatConcertTime(startsAt: Date): string {
  return timeFormatter.format(startsAt);
}

const blockFormatter = new Intl.DateTimeFormat("es-CL", {
  timeZone: TIME_ZONE,
  weekday: "short",
  day: "numeric",
  month: "short",
});

/** Partes para mostrar la fecha como en un afiche: { weekday: "sáb", day: "12", month: "dic" }. */
export function formatDateBlock(startsAt: Date): { weekday: string; day: string; month: string } {
  const parts: Record<string, string> = {};
  for (const part of blockFormatter.formatToParts(startsAt)) parts[part.type] = part.value;
  const clean = (s = "") => s.replace(".", "");
  return { weekday: clean(parts.weekday), day: parts.day ?? "", month: clean(parts.month) };
}

const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** Rango de dias de calendario. Ej.: "11 al 17 de diciembre" o "29 de diciembre al 4 de enero". */
function formatDayRange(first: { day: number; month: number }, last: { day: number; month: number }): string {
  const lastLabel = `${last.day} de ${MONTHS[last.month - 1]}`;
  return first.month === last.month
    ? `${first.day} al ${lastLabel}`
    : `${first.day} de ${MONTHS[first.month - 1]} al ${lastLabel}`;
}

/** Rango de la ventana de 7 dias. Ej.: "11 al 17 de diciembre". */
export function formatWeekRange(now: Date = new Date()): string {
  const { start, end } = getWeekWindow(now);
  return formatDayRange(santiagoParts(start), santiagoParts(new Date(end.getTime() - 1)));
}

/** Los 7 dias que siguen a la semana, para el grupo "Pronto" (ampliacion KTD6): [start, end). */
export function getSoonWindow(now: Date = new Date()): { start: Date; end: Date } {
  const { end: start } = getWeekWindow(now);
  const first = santiagoParts(start);
  const later = new Date(Date.UTC(first.year, first.month - 1, first.day + WINDOW_DAYS));
  const end = startOfSantiagoDay(later.getUTCFullYear(), later.getUTCMonth() + 1, later.getUTCDate());
  return { start, end };
}

/** Rango del grupo "Pronto". Ej.: "18 al 24 de diciembre". */
export function formatSoonRange(now: Date = new Date()): string {
  const { start, end } = getSoonWindow(now);
  return formatDayRange(santiagoParts(start), santiagoParts(new Date(end.getTime() - 1)));
}

/** "AAAA-MM-DD" a partes, o null si no tiene esa forma (no valida que el dia exista). */
export function parseIsoDay(value: string): { date: string; year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match ? { date: match[0], year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) } : null;
}

/** Ultimo dia de un evento solo cuando cae despues del dia de inicio; si no, el evento dura el dia de su inicio. */
function lastDayAfterStart(startDate: string, endsOn: string | null): ReturnType<typeof parseIsoDay> {
  const last = endsOn ? parseIsoDay(endsOn) : null;
  return last && last.date > startDate ? last : null;
}

/** Primera letra en mayuscula, para textos que empiezan el renglon ("Viernes 17 de julio"). */
export function capitalizeFirst(text: string): string {
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}

/** Fecha de un evento: un dia ("viernes 17 de julio") o un rango ("20 al 25 de enero"). `endsOn` es "AAAA-MM-DD". */
export function formatDateRange(startsAt: Date, endsOn: string | null): string {
  const first = santiagoParts(startsAt);
  const last = lastDayAfterStart(first.date, endsOn);
  return last ? formatDayRange(first, last) : formatConcertDay(startsAt);
}

/** Instante en que termina un evento: el fin de su ultimo dia en Santiago (ampliacion KTD7). */
export function eventEndsAt(startsAt: Date, endsOn: string | null): Date {
  const first = santiagoParts(startsAt);
  const last = lastDayAfterStart(first.date, endsOn) ?? first;
  const next = new Date(Date.UTC(last.year, last.month - 1, last.day + 1));
  return startOfSantiagoDay(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate());
}

/** Verdadero cuando el evento ya termino su ultimo dia. */
export function hasEnded(startsAt: Date, endsOn: string | null, now: Date = new Date()): boolean {
  return now.getTime() >= eventEndsAt(startsAt, endsOn).getTime();
}

/** Ej.: "Viernes 17 de julio, 19:30 h" (para textos fuera de la pagina, como el newsletter). */
export function formatConcertWhen(startsAt: Date): string {
  const day = formatConcertDay(startsAt);
  return `${capitalizeFirst(day)}, ${formatConcertTime(startsAt)} h`;
}

/** Valor para un input datetime-local ("AAAA-MM-DDTHH:mm") en hora de Santiago. */
export function toSantiagoInputValue(instant: Date): string {
  const p = santiagoParts(instant);
  return `${p.date}T${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`;
}

/** Convierte "AAAA-MM-DDTHH:mm" (hora de Santiago) en el instante real. Devuelve null si no es valido. */
export function fromSantiagoInputValue(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const [year, month, day, hour, minute] = match.slice(1).map(Number);
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59) return null;
  // Se prueban los dos desfases posibles de Santiago y se queda el que reproduce la hora pedida.
  for (const offsetHours of [3, 4]) {
    const candidate = new Date(Date.UTC(year, month - 1, day, hour + offsetHours, minute));
    const parts = santiagoParts(candidate);
    if (parts.date === match.slice(1, 4).join("-") && parts.hour === hour && parts.minute === minute) {
      return candidate;
    }
  }
  return null;
}
