function escapeCell(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/** CSV con un correo por fila y sin repetidos, listo para subir a la herramienta de envio. */
export function buildSubscribersCsv(emails: readonly string[]): string {
  const unique = [...new Set(emails)];
  return ["email", ...unique.map(escapeCell)].join("\r\n") + "\r\n";
}
