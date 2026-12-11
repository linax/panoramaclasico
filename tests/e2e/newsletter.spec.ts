import { expect, test } from "@playwright/test";
import {
  cleanupData,
  createTestAdmin,
  deleteTestUser,
  inDays,
  loginWithMagicLink,
  registerAdmin,
  seedConcert,
  RUN,
  type TestAdmin,
} from "./helpers";

let admin: TestAdmin;

test.beforeAll(async () => {
  admin = await createTestAdmin("news");
  await registerAdmin(admin.email);
});

test.afterAll(async () => {
  await cleanupData();
  await deleteTestUser(admin);
});

test.afterEach(async () => {
  await cleanupData();
});

test("Covers AE4. con cinco conciertos y uno recomendado, el borrador trae los cinco con el recomendado primero", async ({ page }) => {
  for (let i = 1; i <= 5; i++) {
    await seedConcert(`n${i}`, {
      startsAt: inDays(i),
      isFeatured: i === 4,
      artist: `Artista N${i} ${RUN}`,
    });
  }
  await loginWithMagicLink(page, admin.email);
  await page.goto("/admin/newsletter");

  const preview = page.getByTestId("draft-preview");
  await expect(preview).toBeVisible();
  for (let i = 1; i <= 5; i++) await expect(preview).toContainText(`Artista N${i} ${RUN}`);
  const text = await preview.innerText();
  expect(text.indexOf(`Artista N4 ${RUN}`)).toBeLessThan(text.indexOf(`Artista N1 ${RUN}`));
  await expect(preview).toContainText("Recomendado de la semana");
  await expect(page.getByTestId("size-warning")).toHaveText("");
  await expect(page.getByLabel("Texto plano del borrador")).toContainText(`/conciertos/${"e2e-"}`);
});

test("con 3 conciertos muestra el aviso y deja generar el borrador igual; quitar y agregar actualiza la vista previa", async ({
  page,
}) => {
  for (let i = 1; i <= 3; i++) {
    await seedConcert(`m${i}`, { startsAt: inDays(i), artist: `Artista M${i} ${RUN}` });
  }
  await loginWithMagicLink(page, admin.email);
  await page.goto("/admin/newsletter");
  await expect(page.getByTestId("size-warning")).toContainText("entre 4 y 6");
  await expect(page.getByRole("button", { name: "Copiar borrador" })).toBeEnabled();

  await page.getByLabel(new RegExp(`Artista M1 ${RUN}`)).uncheck();
  await expect(page.getByTestId("draft-preview")).not.toContainText(`Artista M1 ${RUN}`);
  await page.getByLabel(new RegExp(`Artista M1 ${RUN}`)).check();
  await expect(page.getByTestId("draft-preview")).toContainText(`Artista M1 ${RUN}`);
});

test("copiar muestra un aviso", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium", "El permiso de portapapeles solo se concede en Chromium.");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await seedConcert("c1", { startsAt: inDays(1), artist: `Artista C1 ${RUN}` });
  await loginWithMagicLink(page, admin.email);
  await page.goto("/admin/newsletter");
  await page.getByRole("button", { name: "Copiar borrador" }).click();
  await expect(page.getByTestId("copy-message")).toContainText(/Copiado|No se pudo copiar/);
});
