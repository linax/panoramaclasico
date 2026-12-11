import { expect, test } from "@playwright/test";
import { cleanupData, hasForeignConcertsInWindow, inDays, seedConcert } from "./helpers";

test.describe("portada y agenda", () => {
  test.afterEach(async () => {
    await cleanupData();
  });

  test("Covers AE1. la agenda muestra el concierto de la semana y no el que ya paso", async ({ page }) => {
    const upcoming = await seedConcert("proximo", { startsAt: inDays(3) });
    const past = await seedConcert("pasado", { startsAt: inDays(-1) });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: upcoming.artist })).toBeVisible();
    await expect(page.getByRole("heading", { name: past.artist })).toHaveCount(0);
  });

  test("el recomendado aparece primero con su etiqueta, aunque otro tenga fecha anterior", async ({ page }) => {
    const early = await seedConcert("temprano", { startsAt: inDays(1) });
    const featured = await seedConcert("destacado", { startsAt: inDays(4), isFeatured: true });
    await page.goto("/");
    const cards = page.getByTestId("concert-card").filter({ hasText: "Artista" });
    const names = await cards.locator("h3").allTextContents();
    expect(names.indexOf(featured.artist)).toBeLessThan(names.indexOf(early.artist));
    await expect(page.getByTestId("concert-card").filter({ hasText: featured.artist })).toContainText(
      "Recomendado de la semana",
    );
    await expect(page.getByTestId("concert-card").filter({ hasText: early.artist })).not.toContainText(
      "Recomendado de la semana",
    );
  });

  test("una tarjeta sin enlace no muestra el boton de mas informacion", async ({ page }) => {
    const sinLink = await seedConcert("sin-link", { startsAt: inDays(2), linkUrl: null });
    await page.goto("/");
    const card = page.getByTestId("concert-card").filter({ hasText: sinLink.artist });
    await expect(card).toBeVisible();
    await expect(card.getByRole("link", { name: /Entradas e información/ })).toHaveCount(0);
    await expect(card.getByRole("link", { name: /Ver detalle/ })).toBeVisible();
  });

  test("Covers AE2. sin conciertos en la semana muestra el mensaje y el formulario sigue visible", async ({ page }) => {
    test.skip(await hasForeignConcertsInWindow(), "Hay conciertos reales en la semana; no se puede probar la agenda vacia.");
    await page.goto("/");
    await expect(page.getByText("Aún no hay conciertos publicados para esta semana")).toBeVisible();
    await expect(page.getByTestId("subscribe-hero")).toBeVisible();
    await expect(page.getByTestId("subscribe-cierre")).toBeVisible();
  });

  test("la portada tiene hero, agenda y cierre con formulario, en ese orden", async ({ page }) => {
    await page.goto("/");
    const hero = page.getByTestId("subscribe-hero");
    const agenda = page.locator("#agenda");
    const closing = page.getByTestId("subscribe-cierre");
    const [h, a, c] = await Promise.all([hero.boundingBox(), agenda.boundingBox(), closing.boundingBox()]);
    expect(h!.y).toBeLessThan(a!.y);
    expect(a!.y).toBeLessThan(c!.y);
    await expect(page.getByRole("link", { name: /Ver los conciertos de esta semana/ })).toHaveAttribute("href", "#agenda");
    await expect(page.getByRole("combobox")).toHaveCount(0); // sin selector de ciudad (R11)
  });

  test("en celular el campo del formulario del hero se ve completo, con texto de 16 px o mas y area tactil de 44 px", async ({
    page,
  }) => {
    await page.goto("/");
    const field = page.locator("#hero-email");
    await expect(field).toBeVisible();
    const box = await field.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    const fontSize = await field.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(fontSize).toBeGreaterThanOrEqual(16);
    const viewport = page.viewportSize()!;
    expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width);
  });
});
