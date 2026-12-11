import { expect, test } from "@playwright/test";
import { cleanupData, inDays, seedConcert } from "./helpers";

test.describe("ficha de concierto", () => {
  test.afterEach(async () => {
    await cleanupData();
  });

  test("la ficha de un concierto futuro muestra sus datos y el boton de entradas", async ({ page }) => {
    const concert = await seedConcert("futuro", { startsAt: inDays(3) });
    await page.goto(`/conciertos/${concert.slug}`);
    await expect(page.getByRole("heading", { level: 1, name: concert.artist })).toBeVisible();
    await expect(page.getByText("Sala futuro")).toBeVisible();
    await expect(page.getByRole("link", { name: /Entradas e información/ })).toBeVisible();
    await expect(page.getByText("Este concierto ya se realizó.")).toHaveCount(0);
  });

  test("la ficha de un concierto pasado carga, avisa que ya se realizo, sin boton de entradas, y ofrece volver y suscribirse", async ({
    page,
  }) => {
    const concert = await seedConcert("pasado", { startsAt: inDays(-5) });
    await page.goto(`/conciertos/${concert.slug}`);
    await expect(page.getByRole("heading", { level: 1, name: concert.artist })).toBeVisible();
    await expect(page.getByText("Este concierto ya se realizó.")).toBeVisible();
    await expect(page.getByRole("link", { name: /Entradas e información/ })).toHaveCount(0);
    await expect(page.getByRole("link", { name: /Volver a la agenda/ })).toBeVisible();
    await expect(page.getByTestId("subscribe-ficha")).toBeVisible();
  });

  test("una direccion inexistente muestra una pagina de no encontrado clara", async ({ page }) => {
    const response = await page.goto("/conciertos/no-existe-2020-01-01");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "No encontramos esa página" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Ver los conciertos de esta semana/ })).toBeVisible();
  });
});
