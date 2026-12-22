import { expect, test } from "@playwright/test";

import { experiences, projects, recommendations, services, site } from "../content/site.ts";

test.use({ javaScriptEnabled: false });

test("conteúdo da home presente sem JavaScript", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toHaveText("Olá, eu sou João Evangelista.");

  for (const { title } of [...experiences, ...services, ...projects]) {
    await expect(page.getByRole("heading", { level: 3, name: title, exact: true })).toBeVisible();
  }

  const quotes = page.locator("#recomendacoes figure");
  await expect(quotes).toHaveCount(recommendations.length);
  for (const [index, { name, text }] of recommendations.entries()) {
    await expect(quotes.nth(index).locator("figcaption")).toContainText(name);
    await expect(quotes.nth(index).locator("blockquote p")).toHaveText(text);
    await expect(quotes.nth(index)).toBeVisible();
  }

  await expect(page.locator("#contato a[href^='mailto:']")).toHaveAttribute("href", `mailto:${site.email}`);
  for (const link of await page.locator("a[href^='mailto:']").all()) {
    await expect(link).toHaveAttribute("href", `mailto:${site.email}`);
  }
  expect(await page.locator("body").innerText()).not.toMatch(/\[[A-ZÁ]/);
});

test("sem rolagem horizontal nem texto cortado", async ({ page }) => {
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.locator("#contato")).toBeAttached();

    // A raiz recorta o excesso, então medir também cada texto.
    const overflow = await page.evaluate(() => {
      const max = document.documentElement.clientWidth;
      const clipped = [...document.querySelectorAll("h1, h2, h3, p, a, mark, li, span")]
        .filter((el) => el.getBoundingClientRect().right > max + 0.5)
        .map((el) => el.textContent);
      return { scroll: document.documentElement.scrollWidth - max, clipped };
    });
    expect(overflow, `largura ${width}`).toEqual({ scroll: 0, clipped: [] });
  }
});

test("trajetória é uma lista ordenada e o primeiro serviço vem aberto", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("region", { name: "Experiências" }).locator("ol > li")).toHaveCount(experiences.length);

  const rows = page.locator("#servicos details");
  const open = () => rows.evaluateAll((all) => all.map((row) => (row as HTMLDetailsElement).open));
  expect(await open()).toEqual([true, false, false, false]);
  for (const { text } of services) await expect(page.locator("#servicos").getByText(text)).toBeAttached();

  // Teclado: abrir o segundo fecha o primeiro (details name), com foco visível.
  await rows.first().locator("summary").focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  expect(await open()).toEqual([false, true, false, false]);
  await expect(rows.nth(1).locator("summary")).toHaveCSS("outline-style", "solid");
  for (const summary of await rows.locator("summary").all()) {
    expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
});

test("atalho para o conteúdo aparece no foco", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");

  const skip = page.getByRole("link", { name: "Pular para o conteúdo" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
});

test.describe("desenhos ASCII", () => {
  test.use({ javaScriptEnabled: true });

  test("esfera pausada fica parada", async ({ page }) => {
    await page.goto("/");
    const canvas = page.locator("[data-ascii='sphere'] canvas");
    await canvas.scrollIntoViewIfNeeded();
    const pixels = () => canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL());

    await page.evaluate(() => document.fonts.ready);
    await expect
      .poll(() => canvas.evaluate((c: HTMLCanvasElement) => c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data.some(Boolean)))
      .toBe(true);
    const first = await pixels();
    await expect.poll(pixels).not.toBe(first);

    await page.getByRole("button", { name: "Pausar animações" }).first().click();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "paused");
    await expect(page.getByRole("button", { name: "Retomar animações" })).toHaveCount(2);

    const paused = await pixels();
    await page.waitForTimeout(500);
    expect((await pixels()) === paused).toBe(true);
  });

  test("canvas acompanha a largura do espaço", async ({ page }) => {
    const canvas = page.locator("[data-ascii='sphere'] canvas");
    const sizes = () =>
      canvas.evaluate((c: HTMLCanvasElement) => ({
        css: c.clientWidth - c.parentElement!.clientWidth,
        bitmap: c.width - Math.round(c.clientWidth * Math.min(2, devicePixelRatio)),
      }));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect.poll(sizes).toEqual({ css: 0, bitmap: 0 });

    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(sizes).toEqual({ css: 0, bitmap: 0 });
  });
});
