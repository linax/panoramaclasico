import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { cleanupData, inDays, seedConcert } from "./helpers";

test.afterEach(async () => {
  await cleanupData();
});

test("la portada pasa las verificaciones automaticas de accesibilidad", async ({ page }) => {
  await seedConcert("a11y-1", { startsAt: inDays(2), isFeatured: true });
  await seedConcert("a11y-2", { startsAt: inDays(3), linkUrl: null });
  await page.goto("/");
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
});

test("la ficha de un concierto pasa las verificaciones automaticas de accesibilidad", async ({ page }) => {
  const concert = await seedConcert("a11y-ficha", { startsAt: inDays(2) });
  await page.goto(`/conciertos/${concert.slug}`);
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
});

test("la entrada al panel pasa las verificaciones automaticas de accesibilidad", async ({ page }) => {
  await page.goto("/admin/login");
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
});
