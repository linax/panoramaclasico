import { expect, test } from "@playwright/test";
import { cleanupData, inDays, isoDayIn, seedConcert } from "./helpers";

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

  test("la ficha de un evento Vale el viaje muestra el rango, la localidad, el tiempo de viaje y la nota, sin sello de recomendado", async ({
    page,
  }) => {
    const trip = await seedConcert("trip", {
      startsAt: inDays(20),
      endsOn: isoDayIn(25),
      isWorthTrip: true,
      citySlug: "frutillar",
      travelTime: "2 h 30 min en auto",
    });
    await page.goto(`/conciertos/${trip.slug}`);
    await expect(page.getByRole("heading", { level: 1, name: trip.artist })).toBeVisible();
    await expect(page.getByText("Sala trip · Frutillar")).toBeVisible();
    await expect(page.getByText("2 h 30 min en auto")).toBeVisible();
    await expect(page.getByText(/Confirma la fecha y las entradas/)).toBeVisible();
    await expect(page.getByText("Recomendado de la semana")).toHaveCount(0);
    await expect(page.getByRole("link", { name: /Entradas e información/ })).toBeVisible();
  });

  test("Covers AE2. la ficha de un evento que ya termino sigue abriendo y avisa que termino", async ({ page }) => {
    const trip = await seedConcert("trip-fin", {
      startsAt: inDays(-4),
      endsOn: isoDayIn(-1),
      isWorthTrip: true,
      citySlug: "frutillar",
    });
    const response = await page.goto(`/conciertos/${trip.slug}`);
    expect(response?.status()).toBe(200);
    await expect(page.getByText("Este evento ya terminó.")).toBeVisible();
    await expect(page.getByRole("link", { name: /Entradas e información/ })).toHaveCount(0);
  });

  test("una direccion inexistente muestra una pagina de no encontrado clara", async ({ page }) => {
    const response = await page.goto("/conciertos/no-existe-2020-01-01");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "No encontramos esa página" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Ver los conciertos de esta semana/ })).toBeVisible();
  });
});
