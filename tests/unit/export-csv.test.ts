import { describe, expect, it } from "vitest";
import { buildSubscribersCsv } from "@/lib/subscribers/export-csv";

describe("buildSubscribersCsv", () => {
  it("trae un correo por fila, con cabecera y sin repetidos", () => {
    const csv = buildSubscribersCsv(["ana@correo.cl", "luis@correo.cl", "ana@correo.cl"]);
    expect(csv.split("\r\n")).toEqual(["email", "ana@correo.cl", "luis@correo.cl", ""]);
  });

  it("escapa comas y comillas", () => {
    const csv = buildSubscribersCsv(['"raro,nombre"@correo.cl']);
    expect(csv).toBe('email\r\n"""raro,nombre""@correo.cl"\r\n');
  });

  it("con cero suscriptores entrega solo la cabecera", () => {
    expect(buildSubscribersCsv([])).toBe("email\r\n");
  });
});
