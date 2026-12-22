import { expect, test } from "@playwright/test";

import { projects, site } from "../content/site.ts";

test.use({ javaScriptEnabled: false });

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
    await expect(page.locator("#contato p").first()).toHaveText("CONTATO"); // a numeração é só da home
    // Os links do cabeçalho e do rodapé voltam para a home.
    for (const anchor of ["inicio", "trajetoria", "projetos"]) {
      for (const link of await page.locator(`a[href$='#${anchor}']`).all()) {
        await expect(link).toHaveAttribute("href", `/#${anchor}`);
      }
    }
  });
}

for (const path of ["/projetos/x", "/nao-existe"]) {
  test(`${path} responde 404 com a página em pt-BR`, async ({ page }) => {
    expect((await page.goto(path))?.status()).toBe(404);
    await expect(page).toHaveTitle(`Página não encontrada - ${site.name}`);
    await expect(page.locator("h1")).toHaveText("Página não encontrada");
    await expect(page.getByText("O endereço mudou ou não existe.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Voltar ao início" })).toHaveAttribute("href", "/");
    await expect(page.locator('meta[name="robots"][content="noindex"]').first()).toBeAttached();
    await expect(page.locator("#contato")).toBeAttached(); // destino de "Vamos conversar" no cabeçalho
  });
}

test("cada cartão leva à sua página", async ({ page }) => {
  for (const project of projects) {
    await page.goto("/");
    await page.getByRole("link", { name: project.title }).click();
    await expect(page.locator("h1")).toHaveText(`${project.title}.`);
  }
});

const loaded = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0;

for (const project of projects) {
  test(`capa de ${project.slug} carrega na página e no cartão, com até 80 KB`, async ({ page, request }) => {
    const cover = await request.get(project.cover);
    expect(cover.status()).toBe(200);
    expect((await cover.body()).length).toBeLessThanOrEqual(80 * 1024);

    await page.goto(`/projetos/${project.slug}`);
    const image = page.getByRole("img", { name: project.coverAlt });
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate(loaded)).toBe(true);

    await page.goto("/");
    const card = page.locator(`a[href='/projetos/${project.slug}'] img`);
    await card.scrollIntoViewIfNeeded();
    await expect(card).toHaveAttribute("alt", "");
    await expect.poll(() => card.evaluate(loaded)).toBe(true);
  });
}
