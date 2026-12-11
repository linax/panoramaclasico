import { z } from "zod";

export type SubscribeState = {
  status: "idle" | "success" | "error";
  message: string;
};

export const SUBSCRIBE_MESSAGES = {
  success: "¡Listo! Ya estás en la lista. Cada semana te escribiremos con los conciertos de Valdivia.",
  invalid: "Ese correo no parece estar completo. Revisa que tenga la forma nombre@ejemplo.com.",
  failure: "No pudimos guardar tu correo en este momento. Inténtalo de nuevo en unos minutos.",
} as const;

const emailSchema = z.email().max(254);

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

type InsertResult = { error: { code?: string; message: string } | null };
export type InsertSubscriber = (email: string) => Promise<InsertResult>;

const UNIQUE_VIOLATION = "23505";

/**
 * Valida, normaliza y guarda un correo. Un correo ya suscrito recibe la misma confirmacion que uno
 * nuevo, para no revelar quien esta en la lista. El campo trampa (`website`) lo llenan solo los robots.
 */
export async function handleSubscription(
  input: { email: string; website: string },
  insert: InsertSubscriber,
): Promise<SubscribeState> {
  const success: SubscribeState = { status: "success", message: SUBSCRIBE_MESSAGES.success };

  if (input.website.trim() !== "") return success;

  const email = normalizeEmail(input.email);
  if (!emailSchema.safeParse(email).success) {
    return { status: "error", message: SUBSCRIBE_MESSAGES.invalid };
  }

  try {
    const { error } = await insert(email);
    if (error && error.code !== UNIQUE_VIOLATION) {
      return { status: "error", message: SUBSCRIBE_MESSAGES.failure };
    }
  } catch {
    return { status: "error", message: SUBSCRIBE_MESSAGES.failure };
  }
  return success;
}
