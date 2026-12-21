import { expect, type Locator, type Page, test } from "@playwright/test";

import { chapters } from "../content/site.ts";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
});

const figure = (page: Page, i: number) => page.getByRole("img", { name: chapters[i].diagramLabel });
const drawing = (el: Locator) => el.locator("svg").innerHTML();
const show = (el: Locator) => el.evaluate((node) => node.scrollIntoView({ behavior: "instant", block: "center" }));

/** Duas leituras separadas por mais que uma parada do passeio. */
async function expectStill(page: Page, el: Locator) {
  await page.waitForTimeout(2500); // as molas assentam
  const before = await drawing(el);
  await page.waitForTimeout(3000);
  expect(await drawing(el)).toBe(before);
}

test("as cinco figuras montam ao rolar, sem rolagem horizontal", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");

  for (const [i, chapter] of chapters.entries()) {
    const el = figure(page, i);
    await show(el);
    await expect(el).toHaveAttribute("data-hairline", chapter.diagram);
    await expect(el.locator("svg path").first()).toBeAttached();
    await expect(el).toHaveCount(1); // um só nome acessível
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  expect(errors).toEqual([]);
});

test("a figura se move sozinha e a pausa a interrompe", async ({ page }) => {
  await page.goto("/");
  const el = figure(page, 2);
  await show(el);
  await expect(el).toHaveAttribute("data-hairline", "hub");
  const rest = await drawing(el);
  await expect.poll(() => drawing(el), { timeout: 15_000 }).not.toBe(rest);

  await page.getByRole("button", { name: "Pausar animações" }).first().evaluate((b: HTMLButtonElement) => b.click());
  await expectStill(page, el);
});

test.describe("movimento reduzido", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("a figura fica parada", async ({ page }) => {
    await page.goto("/");
    const el = figure(page, 2);
    await show(el);
    await expect(el).toHaveAttribute("data-hairline", "hub");
    await expectStill(page, el);
  });
});

test.describe("sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("os painéis têm rótulo", async ({ page }) => {
    await page.goto("/");
    for (const i of chapters.keys()) await expect(figure(page, i)).toBeVisible();
  });
});
