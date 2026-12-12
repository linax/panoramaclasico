import { expect, test } from "@playwright/test";
import {
  cleanupData,
  createTestAdmin,
  deleteTestUser,
  inDays,
  isoDayIn,
  loginWithMagicLink,
  registerAdmin,
  seedConcert,
  service,
  slugPrefix,
  RUN,
  type TestAdmin,
} from "./helpers";

let admin: TestAdmin;
let outsider: TestAdmin;

test.beforeAll(async () => {
  admin = await createTestAdmin("admin");
  await registerAdmin(admin.email);
  outsider = await createTestAdmin("outsider"); // con usuario pero sin estar en administradores
});

test.afterAll(async () => {
  await cleanupData();
  await deleteTestUser(admin);
  await deleteTestUser(outsider);
});

test.afterEach(async () => {
  await service.from("concerts").delete().like("slug", `${slugPrefix}%`);
  await service.from("concerts").delete().like("artist", `%${RUN}%`);
});

function localInput(daysAhead: number, time = "19:30") {
  const d = new Date(Date.now() + daysAhead * 86_400_000);
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Santiago" }).format(d); // AAAA-MM-DD
  return `${parts}T${time}`;
}

test.describe("acceso", () => {
  test("un visitante sin sesion que abre cualquier ruta de /admin llega a la entrada", async ({ page }) => {
    for (const path of ["/admin", "/admin/conciertos", "/admin/conciertos/nuevo", "/admin/newsletter"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/admin\/login/);
      await expect(page.getByRole("heading", { name: "Panel de administración" })).toBeVisible();
    }
  });

  test("pedir entrada con un correo no autorizado muestra el mismo mensaje que con uno autorizado y no da acceso", async ({
    page,
  }) => {
    await page.goto("/admin/login");
    await page.getByLabel("Correo de administración").fill(`${outsider.email}`);
    await page.getByRole("button", { name: "Enviarme el enlace" }).click();
    const unauthorizedMessage = await page.getByRole("status").first().textContent();
    expect(unauthorizedMessage).toContain("Si ese correo tiene acceso");

    await page.goto("/admin/login");
    await page.getByLabel("Correo de administración").fill(admin.email);
    await page.getByRole("button", { name: "Enviarme el enlace" }).click();
    await expect(page.getByRole("status").first()).toContainText("Si ese correo tiene acceso");

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("un enlace de entrada invalido vuelve a la entrada con un mensaje", async ({ page }) => {
    await page.goto("/auth/confirm?token_hash=invalido&type=magiclink");
    await expect(page).toHaveURL(/\/admin\/login\?error=enlace/);
    await expect(page.getByRole("alert")).toContainText("venció o ya se usó");
  });

  test("un usuario con sesion que no esta en administradores no entra al panel", async ({ page }) => {
    await loginWithMagicLink(page, outsider.email);
    await page.goto("/admin/conciertos/nuevo");
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("un enlace valido abre la sesion y lleva al panel", async ({ page }) => {
    await loginWithMagicLink(page, admin.email);
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole("heading", { name: "Panel de administración" })).toBeVisible();
  });
});

test.describe("conciertos: crear, editar y borrar", () => {
  test("la administradora crea un concierto con todos los datos y lo ve en la agenda publica sin esperar", async ({ page }) => {
    await loginWithMagicLink(page, admin.email);
    await page.goto("/admin/conciertos/nuevo");
    const artist = `Trio Prueba ${RUN}`;
    await page.getByLabel("Artista o ensamble").fill(artist);
    await page.getByLabel("Una o dos líneas sobre el concierto").fill("Tres instrumentos, una conversación.");
    await page.getByLabel(/Día y hora/).fill(localInput(2));
    await page.getByLabel("Lugar").fill("Sala de Pruebas");
    await page.getByLabel(/Enlace a entradas/).fill("https://example.com/entradas");
    await page.getByRole("button", { name: "Guardar concierto" }).click();
    await expect(page).toHaveURL(/\/admin\/conciertos\?guardado=1/);

    await page.goto("/");
    await expect(page.getByRole("heading", { name: artist })).toBeVisible();
  });

  test("editar un concierto cambia la agenda publica y no cambia su direccion", async ({ page }) => {
    const concert = await seedConcert("editar", { startsAt: inDays(2), artist: `Antes ${RUN}` });
    await loginWithMagicLink(page, admin.email);
    await page.goto("/admin/conciertos");
    await page.getByRole("link", { name: new RegExp(`Editar.*Antes ${RUN}`) }).click();
    await page.getByLabel("Artista o ensamble").fill(`Despues ${RUN}`);
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page).toHaveURL(/guardado=1/);

    await page.goto("/");
    await expect(page.getByRole("heading", { name: `Despues ${RUN}` })).toBeVisible();
    await expect(page.getByRole("heading", { name: `Antes ${RUN}` })).toHaveCount(0);
    const { data } = await service.from("concerts").select("slug").eq("slug", concert.slug);
    expect(data).toHaveLength(1);
    await page.goto(`/conciertos/${concert.slug}`);
    await expect(page.getByRole("heading", { level: 1, name: `Despues ${RUN}` })).toBeVisible();
  });

  test("borrar un concierto pide confirmacion: cancelar no cambia nada y confirmar lo quita y su ficha deja de existir", async ({
    page,
  }) => {
    const concert = await seedConcert("borrar", { startsAt: inDays(2), artist: `Borrable ${RUN}` });
    await loginWithMagicLink(page, admin.email);
    await page.goto("/admin/conciertos");
    await page.getByRole("link", { name: new RegExp(`Editar.*Borrable ${RUN}`) }).click();

    await page.getByRole("button", { name: "Eliminar concierto" }).click();
    await page.getByRole("button", { name: "Cancelar" }).click();
    const { data: stillThere } = await service.from("concerts").select("id").eq("id", concert.id);
    expect(stillThere).toHaveLength(1);

    await page.getByRole("button", { name: "Eliminar concierto" }).click();
    await page.getByRole("button", { name: "Sí, eliminar" }).click();
    await expect(page).toHaveURL(/borrado=1/);

    await page.goto("/");
    await expect(page.getByRole("heading", { name: `Borrable ${RUN}` })).toHaveCount(0);
    const response = await page.goto(`/conciertos/${concert.slug}`);
    expect(response?.status()).toBe(404);
  });

  test("un resumen de mas de 280 caracteres se rechaza con un mensaje claro y conserva lo escrito", async ({ page }) => {
    await loginWithMagicLink(page, admin.email);
    await page.goto("/admin/conciertos/nuevo");
    await page.getByLabel("Artista o ensamble").fill(`Largo ${RUN}`);
    await page.getByLabel("Una o dos líneas sobre el concierto").fill("x".repeat(281));
    await page.getByLabel(/Día y hora/).fill(localInput(2));
    await page.getByLabel("Lugar").fill("Sala");
    await page.getByRole("button", { name: "Guardar concierto" }).click();
    await expect(page.getByText(/hasta 280 caracteres/).first()).toBeVisible();
    await expect(page.getByLabel("Artista o ensamble")).toHaveValue(`Largo ${RUN}`);
    await expect(page).toHaveURL(/conciertos\/nuevo/);
  });

  test("una fecha ya pasada se acepta, para cargar conciertos atrasados", async ({ page }) => {
    await loginWithMagicLink(page, admin.email);
    await page.goto("/admin/conciertos/nuevo");
    await page.getByLabel("Artista o ensamble").fill(`Atrasado ${RUN}`);
    await page.getByLabel("Una o dos líneas sobre el concierto").fill("Ya pasó.");
    await page.getByLabel(/Día y hora/).fill(localInput(-30));
    await page.getByLabel("Lugar").fill("Sala");
    await page.getByRole("button", { name: "Guardar concierto" }).click();
    await expect(page).toHaveURL(/guardado=1/);
  });

  test("marcar un concierto como recomendado desmarca el anterior", async ({ page }) => {
    const first = await seedConcert("rec1", { startsAt: inDays(2), isFeatured: true, artist: `Primero ${RUN}` });
    const second = await seedConcert("rec2", { startsAt: inDays(3), artist: `Segundo ${RUN}` });
    await loginWithMagicLink(page, admin.email);
    await page.goto(`/admin/conciertos/${second.id}`);
    await page.getByLabel(/Recomendado de la semana/).check();
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page).toHaveURL(/guardado=1/);
    const { data } = await service.from("concerts").select("id, is_featured").in("id", [first.id, second.id]);
    const byId = Object.fromEntries((data ?? []).map((r) => [r.id, r.is_featured]));
    expect(byId[first.id]).toBe(false);
    expect(byId[second.id]).toBe(true);
  });
});

test.describe("localidades y Vale el viaje", () => {
  test("Covers AE4. un concierto se carga en una localidad de Los Rios y la portada la muestra", async ({ page }) => {
    await loginWithMagicLink(page, admin.email);
    await page.goto("/admin/conciertos/nuevo");
    const artist = `Trio Rios ${RUN}`;
    await page.getByLabel("Artista o ensamble").fill(artist);
    await page.getByLabel("Una o dos líneas sobre el concierto").fill("Cámara junto al lago.");
    await page.getByLabel(/Día y hora/).fill(localInput(2));
    await page.getByLabel("Lugar").fill("Iglesia");
    await page.locator("#citySlug").selectOption("panguipulli");
    await page.getByRole("button", { name: "Guardar concierto" }).click();
    await expect(page).toHaveURL(/guardado=1/);

    await page.goto("/");
    await expect(page.getByTestId("concert-card").filter({ hasText: artist })).toContainText("Panguipulli");
  });

  test("un evento Vale el viaje con una localidad nueva queda en el bloque, y sin tiempo de viaje muestra el error", async ({
    page,
  }) => {
    await loginWithMagicLink(page, admin.email);
    await page.goto("/admin/conciertos/nuevo");
    const artist = `Festival ${RUN}`;
    await page.getByLabel("Artista o ensamble").fill(artist);
    await page.getByLabel("Una o dos líneas sobre el concierto").fill("Varios dias de musica.");
    await page.getByLabel(/Día y hora/).fill(localInput(20));
    await page.getByLabel("Lugar").fill("Teatro");
    await page.getByRole("checkbox", { name: /Vale el viaje/ }).check();
    // Con Vale el viaje la localidad se elige a proposito: no queda en Valdivia por descuido.
    await expect(page.locator("#citySlug")).toHaveValue("");
    await expect(page.getByLabel(/Recomendado de la semana/)).toHaveCount(0);
    await page.locator("#citySlug").selectOption({ label: "Otra localidad…" });
    await page.getByLabel("Nombre de la localidad").fill(`E2E ${RUN} Localidad`);

    await page.getByRole("button", { name: "Guardar concierto" }).click();
    await expect(page.getByText(/cuánto se demora llegar/)).toBeVisible();
    await expect(page).toHaveURL(/conciertos\/nuevo/);

    await page.getByLabel("Tiempo de viaje desde Valdivia").fill("3 h en bus");
    await page.getByLabel(/Último día/).fill(isoDayIn(24));
    await page.getByRole("button", { name: "Guardar concierto" }).click();
    await expect(page).toHaveURL(/guardado=1/);
    await expect(page.getByText("Vale el viaje").first()).toBeVisible();

    await page.goto("/");
    const card = page.locator("#vale-el-viaje").getByTestId("trip-card").filter({ hasText: artist });
    await expect(card).toContainText(`E2E ${RUN} Localidad`);
    await expect(card).toContainText("Desde Valdivia: 3 h en bus");
  });

  test("Otra localidad con un nombre que ya existe reutiliza esa localidad y no crea un duplicado", async ({ page }) => {
    await loginWithMagicLink(page, admin.email);
    await page.goto("/admin/conciertos/nuevo");
    const artist = `Reuso ${RUN}`;
    await page.getByLabel("Artista o ensamble").fill(artist);
    await page.getByLabel("Una o dos líneas sobre el concierto").fill("Prueba de reutilización.");
    await page.getByLabel(/Día y hora/).fill(localInput(2));
    await page.getByLabel("Lugar").fill("Sala");
    await page.locator("#citySlug").selectOption({ label: "Otra localidad…" });
    await page.getByLabel("Nombre de la localidad").fill("Puerto  Varas");
    await page.getByRole("button", { name: "Guardar concierto" }).click();
    await expect(page).toHaveURL(/guardado=1/);

    const { data: cities } = await service.from("cities").select("id").eq("slug", "puerto-varas");
    expect(cities).toHaveLength(1);
    const { data: concert } = await service.from("concerts").select("city_id").like("artist", `%${artist}%`).single();
    expect(concert?.city_id).toBe(cities![0].id);
  });

  test("marcar como recomendado un concierto de otra localidad desmarca el de Valdivia (recomendado unico)", async ({ page }) => {
    const first = await seedConcert("g1", { startsAt: inDays(2), isFeatured: true, artist: `Valdivia ${RUN}` });
    const second = await seedConcert("g2", { startsAt: inDays(3), citySlug: "panguipulli", artist: `Panguipulli ${RUN}` });
    await loginWithMagicLink(page, admin.email);
    await page.goto(`/admin/conciertos/${second.id}`);
    await page.getByLabel(/Recomendado de la semana/).check();
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page).toHaveURL(/guardado=1/);
    const { data } = await service.from("concerts").select("id, is_featured").in("id", [first.id, second.id]);
    const byId = Object.fromEntries((data ?? []).map((r) => [r.id, r.is_featured]));
    expect(byId[first.id]).toBe(false);
    expect(byId[second.id]).toBe(true);
  });
});

test.describe("lista de suscriptores (CSV)", () => {
  test("sin sesion de administracion no entrega la lista", async ({ request }) => {
    const response = await request.get("/admin/suscriptores/export", { maxRedirects: 0 });
    expect([302, 307, 308, 401]).toContain(response.status());
    expect(response.headers()["content-type"] ?? "").not.toContain("text/csv");
  });

  test("con sesion de administracion entrega un CSV con la cabecera y los correos", async ({ page }) => {
    await service.from("subscribers").insert({ email: `e2e-${RUN}-csv@example.com` });
    await loginWithMagicLink(page, admin.email);
    const response = await page.request.get("/admin/suscriptores/export");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/csv");
    const body = await response.text();
    expect(body.startsWith("email\r\n")).toBe(true);
    expect(body).toContain(`e2e-${RUN}-csv@example.com`);
  });
});
