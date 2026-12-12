import { expect, test } from "@playwright/test";
import { cleanupData, emailPrefix, service } from "./helpers";

test.describe("suscripcion", () => {
  test.afterEach(async () => {
    await cleanupData();
  });

  test("Covers AE3. un correo valido guarda un suscriptor y muestra la confirmacion", async ({ page }) => {
    const email = `${emailPrefix}valido@example.com`;
    await page.goto("/");
    const form = page.getByTestId("subscribe-hero");
    await form.getByLabel("Tu correo").fill(email);
    await form.getByRole("button", { name: "Suscribirme gratis" }).click();
    await expect(form.getByRole("status")).toContainText("Ya estás en la lista");
    const { data } = await service.from("subscribers").select("email").eq("email", email);
    expect(data).toHaveLength(1);
  });

  test("Covers AE3. un correo mal formado no guarda nada y dice como corregirlo", async ({ page }) => {
    await page.goto("/");
    const form = page.getByTestId("subscribe-hero");
    await form.getByLabel("Tu correo").fill("esto-no-es-un-correo");
    await form.getByRole("button", { name: "Suscribirme gratis" }).click();
    await expect(form.getByRole("status")).toContainText("nombre@ejemplo.com");
    const { data } = await service.from("subscribers").select("email").like("email", "esto-no-es%");
    expect(data ?? []).toHaveLength(0);
  });

  test("el mismo correo en mayusculas y repetido no crea un segundo registro y ve la misma confirmacion", async ({ page }) => {
    const email = `${emailPrefix}repetido@example.com`;
    await page.goto("/");
    const form = page.getByTestId("subscribe-hero");
    await form.getByLabel("Tu correo").fill(email.toUpperCase());
    await form.getByRole("button", { name: "Suscribirme gratis" }).click();
    await expect(form.getByRole("status")).toContainText("Ya estás en la lista");

    await page.goto("/");
    const again = page.getByTestId("subscribe-cierre");
    await again.getByLabel("Tu correo").fill(`  ${email}  `);
    await again.getByRole("button", { name: "Suscribirme gratis" }).click();
    await expect(again.getByRole("status")).toContainText("Ya estás en la lista");

    const { data } = await service.from("subscribers").select("email").eq("email", email);
    expect(data).toHaveLength(1);
  });

  test("enviar uno de los dos formularios no cambia el estado del otro", async ({ page }) => {
    await page.goto("/");
    const hero = page.getByTestId("subscribe-hero");
    const closing = page.getByTestId("subscribe-cierre");
    await hero.getByLabel("Tu correo").fill(`${emailPrefix}hero@example.com`);
    await hero.getByRole("button", { name: "Suscribirme gratis" }).click();
    await expect(hero.getByRole("status")).toContainText("Ya estás en la lista");
    await expect(closing.getByRole("status")).toHaveText("");
    await expect(closing.getByRole("button", { name: "Suscribirme gratis" })).toBeVisible();
  });
});
