import { describe, expect, it, vi } from "vitest";
import { handleSubscription, normalizeEmail, SUBSCRIBE_MESSAGES } from "@/lib/subscribers/subscribe";

const ok = () => Promise.resolve({ error: null });

describe("normalizeEmail", () => {
  it("quita espacios y pasa a minusculas", () => {
    expect(normalizeEmail("  Ana@Correo.CL ")).toBe("ana@correo.cl");
  });
});

describe("handleSubscription", () => {
  it("Covers AE3. un correo valido se guarda y muestra la confirmacion", async () => {
    const insert = vi.fn(ok);
    const result = await handleSubscription({ email: "ana@correo.cl", website: "" }, insert);
    expect(insert).toHaveBeenCalledWith("ana@correo.cl");
    expect(result).toEqual({ status: "success", message: SUBSCRIBE_MESSAGES.success });
  });

  it("Covers AE3. un correo mal formado no guarda nada y dice como corregirlo", async () => {
    const insert = vi.fn(ok);
    for (const email of ["", "ana", "ana@", "ana@correo", "@correo.cl", "ana correo@x.cl"]) {
      const result = await handleSubscription({ email, website: "" }, insert);
      expect(result.status).toBe("error");
      expect(result.message).toBe(SUBSCRIBE_MESSAGES.invalid);
    }
    expect(insert).not.toHaveBeenCalled();
  });

  it("el mismo correo en mayusculas y con espacios guarda el correo normalizado", async () => {
    const insert = vi.fn(ok);
    await handleSubscription({ email: "  ANA@Correo.cl  ", website: "" }, insert);
    expect(insert).toHaveBeenCalledWith("ana@correo.cl");
  });

  it("un correo ya suscrito ve la misma confirmacion que uno nuevo", async () => {
    const duplicate = () => Promise.resolve({ error: { code: "23505", message: "duplicate key" } });
    const fresh = await handleSubscription({ email: "ana@correo.cl", website: "" }, ok);
    const repeated = await handleSubscription({ email: "ana@correo.cl", website: "" }, duplicate);
    expect(repeated).toEqual(fresh);
  });

  it("un envio con el campo trampa lleno no guarda nada", async () => {
    const insert = vi.fn(ok);
    const result = await handleSubscription({ email: "ana@correo.cl", website: "http://spam" }, insert);
    expect(insert).not.toHaveBeenCalled();
    expect(result.status).toBe("success"); // no se le avisa al robot
  });

  it("si la base de datos falla, el visitante ve un mensaje de reintento y no una excepcion", async () => {
    const failing = () => Promise.resolve({ error: { code: "XX000", message: "boom" } });
    const result = await handleSubscription({ email: "ana@correo.cl", website: "" }, failing);
    expect(result).toEqual({ status: "error", message: SUBSCRIBE_MESSAGES.failure });

    const throwing = () => Promise.reject(new Error("red caida"));
    const thrown = await handleSubscription({ email: "ana@correo.cl", website: "" }, throwing);
    expect(thrown).toEqual({ status: "error", message: SUBSCRIBE_MESSAGES.failure });
  });
});
