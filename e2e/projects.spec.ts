import { expect, test } from "@playwright/test";

import { projects, site } from "../content/site.ts";

test.use({ javaScriptEnabled: false });

const pilot = projects[0];

for (const project of projects) {
  test(`página de ${project.slug} mostra problema, papel e tecnologias`, async ({ page }) => {
    const response = await page.goto(`/projetos/${project.slug}`);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveText(`${project.title}.`);
    await expect(page.getByText(project.problem)).toBeVisible();
    await expect(page.getByText(project.role)).toBeVisible();
    for (const item of [...project.built, ...project.stack]) {
      await expect(page.locator("li").getByText(item, { exact: true })).toBeVisible();
    }
    await expect(page.locator("#contato a[href^='mailto:']")).toHaveAttribute("href", `mailto:${site.email}`);
    // Os links do cabeçalho e do rodapé voltam para a home.
    for (const anchor of ["inicio", "trajetoria", "projetos"]) {
      for (const link of await page.locator(`a[href$='#${anchor}']`).all()) {
        await expect(link).toHaveAttribute("href", `/#${anchor}`);
      }
    }
  });
}

test("projeto desconhecido responde 404", async ({ page }) => {
  expect((await page.goto("/projetos/x"))?.status()).toBe(404);
});

test("cada cartão leva à sua página", async ({ page }) => {
  await page.goto("/");
  for (const project of projects) {
    await expect(page.getByRole("link", { name: project.title })).toHaveAttribute("href", `/projetos/${project.slug}`);
  }
});

test("capa do piloto carrega na página e no cartão, com até 80 KB", async ({ page, request }) => {
  const cover = await request.get(pilot.cover);
  expect(cover.status()).toBe(200);
  expect((await cover.body()).length).toBeLessThanOrEqual(80 * 1024);

  const loaded = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0;
  await page.goto(`/projetos/${pilot.slug}`);
  const image = page.getByRole("img", { name: pilot.coverAlt });
  await image.scrollIntoViewIfNeeded();
  await expect.poll(() => image.evaluate(loaded)).toBe(true);

  await page.goto("/");
  const card = page.locator(`a[href='/projetos/${pilot.slug}'] img`);
  await card.scrollIntoViewIfNeeded();
  await expect(card).toHaveAttribute("alt", "");
  await expect.poll(() => card.evaluate(loaded)).toBe(true);
});
