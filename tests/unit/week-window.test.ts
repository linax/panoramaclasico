import { describe, expect, it } from "vitest";
import {
  eventEndsAt,
  formatDateRange,
  formatSoonRange,
  formatWeekRange,
  getSoonWindow,
  getWeekWindow,
  hasEnded,
  inWeekWindow,
  santiagoParts,
} from "@/lib/concerts/week-window";

// Todas las instantes se dan en UTC; Santiago es UTC-3 en verano y UTC-4 en invierno.

describe("getWeekWindow", () => {
  it("empieza al comienzo de hoy en hora de Santiago y dura 7 dias de calendario", () => {
    // Viernes 2026-07-10 15:00 en Santiago (invierno, UTC-4) = 19:00 UTC
    const { start, end } = getWeekWindow(new Date("2026-07-10T19:00:00Z"));
    expect(santiagoParts(start)).toMatchObject({ date: "2026-07-10", hour: 0, minute: 0 });
    expect(santiagoParts(end)).toMatchObject({ date: "2026-07-17", hour: 0, minute: 0 });
  });

  it("Covers AE1. un concierto del jueves siguiente entra en la ventana de un viernes y uno de ayer queda fuera", () => {
    const now = new Date("2026-07-10T19:00:00Z"); // viernes
    const thursdayNext = new Date("2026-07-16T23:00:00Z"); // jueves 19:00 Santiago
    const yesterday = new Date("2026-07-09T23:00:00Z"); // jueves anterior
    expect(inWeekWindow(thursdayNext, now)).toBe(true);
    expect(inWeekWindow(yesterday, now)).toBe(false);
  });

  it("un concierto de hoy mas temprano que la hora actual sigue dentro de la ventana", () => {
    const now = new Date("2026-07-10T23:00:00Z"); // viernes 19:00 Santiago
    const morning = new Date("2026-07-10T14:00:00Z"); // viernes 10:00 Santiago
    expect(inWeekWindow(morning, now)).toBe(true);
  });

  it("una fecha a las 23:30 de Santiago de hoy entra aunque en UTC ya sea manana", () => {
    const now = new Date("2026-07-10T15:00:00Z"); // viernes 11:00 Santiago
    const lateTonight = new Date("2026-07-11T03:30:00Z"); // viernes 23:30 Santiago
    expect(lateTonight.getUTCDate()).toBe(11);
    expect(inWeekWindow(lateTonight, now)).toBe(true);
  });

  it("usa el dia de Santiago cuando en UTC ya cambio el dia", () => {
    // Viernes 23:30 Santiago = sabado 03:30 UTC. Hoy sigue siendo viernes.
    const { start } = getWeekWindow(new Date("2026-07-11T03:30:00Z"));
    expect(santiagoParts(start).date).toBe("2026-07-10");
  });

  it("el limite superior es exclusivo: la medianoche del dia 7 ya no entra", () => {
    const now = new Date("2026-07-10T19:00:00Z");
    const { end } = getWeekWindow(now);
    expect(inWeekWindow(end, now)).toBe(false);
    expect(inWeekWindow(new Date(end.getTime() - 1), now)).toBe(true);
  });

  it("el dia del cambio de horario la ventana sigue siendo de 7 dias de calendario y no de 168 horas", () => {
    // En Chile el horario de verano empieza el primer sabado de septiembre a las 24:00 (2026-09-06).
    const { start, end } = getWeekWindow(new Date("2026-09-04T19:00:00Z"));
    expect(santiagoParts(start)).toMatchObject({ date: "2026-09-04", hour: 0, minute: 0 });
    expect(santiagoParts(end)).toMatchObject({ date: "2026-09-11", hour: 0, minute: 0 });
    const hours = (end.getTime() - start.getTime()) / 3_600_000;
    expect(hours).not.toBe(168);
  });

  it("cuando la medianoche no existe por el cambio de horario, empieza en el primer instante del dia", () => {
    // 2026-09-06 00:00 no existe en Santiago: el reloj salta a las 01:00.
    const { start } = getWeekWindow(new Date("2026-09-06T12:00:00Z"));
    expect(santiagoParts(start).date).toBe("2026-09-06");
    expect(santiagoParts(new Date(start.getTime() - 1)).date).toBe("2026-09-05");
  });
});

describe("formatWeekRange", () => {
  it("nombra el mes una sola vez cuando la semana no cambia de mes", () => {
    expect(formatWeekRange(new Date("2026-07-10T19:00:00Z"))).toBe("10 al 16 de julio");
  });

  it("nombra ambos meses cuando la semana cruza de mes", () => {
    expect(formatWeekRange(new Date("2026-12-29T15:00:00Z"))).toBe("29 de diciembre al 4 de enero");
  });
});

describe("getSoonWindow", () => {
  it("son los 7 dias de calendario que siguen a la semana", () => {
    const now = new Date("2026-07-10T19:00:00Z");
    const soon = getSoonWindow(now);
    expect(soon.start.getTime()).toBe(getWeekWindow(now).end.getTime());
    expect(santiagoParts(soon.start)).toMatchObject({ date: "2026-07-17", hour: 0 });
    expect(santiagoParts(soon.end)).toMatchObject({ date: "2026-07-24", hour: 0 });
    expect(formatSoonRange(now)).toBe("17 al 23 de julio");
  });

  it("empieza en el primer instante del dia cuando la medianoche no existe por el cambio de horario", () => {
    const soon = getSoonWindow(new Date("2026-08-30T12:00:00Z"));
    expect(santiagoParts(soon.start).date).toBe("2026-09-06");
    expect(santiagoParts(new Date(soon.start.getTime() - 1)).date).toBe("2026-09-05");
    // La ventana atraviesa el salto de horario: dura 167 h y termina en la medianoche del 13, no a las 01:00.
    expect(santiagoParts(soon.end)).toMatchObject({ date: "2026-09-13", hour: 0, minute: 0 });
    expect((soon.end.getTime() - soon.start.getTime()) / 3_600_000).toBe(167);
  });
});

describe("formatDateRange", () => {
  const start = new Date("2026-07-20T23:00:00Z"); // lunes 20 de julio, 19:00 Santiago

  it("escribe el dia cuando no hay ultimo dia o es el mismo dia", () => {
    expect(formatDateRange(start, null)).toBe("lunes 20 de julio");
    expect(formatDateRange(start, "2026-07-20")).toBe("lunes 20 de julio");
  });

  it("nombra el mes una vez dentro de un mes y ambos al cruzar", () => {
    expect(formatDateRange(start, "2026-07-25")).toBe("20 al 25 de julio");
    expect(formatDateRange(start, "2026-08-03")).toBe("20 de julio al 3 de agosto");
  });
});

describe("hasEnded", () => {
  const start = new Date("2026-07-20T23:00:00Z"); // 19:00 Santiago

  it("Covers AE2. un evento de varios dias sigue vigente hasta el fin de su ultimo dia en Santiago", () => {
    expect(hasEnded(start, "2026-07-25", new Date("2026-07-22T15:00:00Z"))).toBe(false);
    expect(hasEnded(start, "2026-07-25", new Date("2026-07-26T03:59:59Z"))).toBe(false); // 25 jul 23:59:59 Santiago
    expect(hasEnded(start, "2026-07-25", new Date("2026-07-26T04:00:00Z"))).toBe(true); // 26 jul 00:00 Santiago
  });

  it("un evento sin ultimo dia dura el dia de su inicio", () => {
    expect(hasEnded(start, null, new Date("2026-07-21T03:59:00Z"))).toBe(false);
    expect(hasEnded(start, null, new Date("2026-07-21T04:00:00Z"))).toBe(true);
  });

  it("ignora un ultimo dia anterior al de inicio", () => {
    expect(eventEndsAt(start, "2026-07-01").getTime()).toBe(eventEndsAt(start, null).getTime());
  });
});
