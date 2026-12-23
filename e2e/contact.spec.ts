import { expect, test } from "@playwright/test";

test("sem agenda configurada, o contato aponta para o e-mail", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#contato form").getByText("A agenda não carregou agora.")).toBeVisible();
});

test("sugerir um horário envia o pedido e mostra a confirmação", async ({ page }) => {
  const slot = "2030-01-07T13:00:00.000Z"; // segunda, 10h em Brasília
  let sent: unknown;
  await page.route("**/api/agenda", (route) => {
    if (route.request().method() === "GET") return route.fulfill({ json: { slots: [slot, "2030-01-08T13:30:00.000Z"] } });
    sent = route.request().postDataJSON();
    return route.fulfill({ json: { ok: true } });
  });
  await page.goto("/");
  const form = page.locator("#contato form");
  await expect(form.getByRole("button", { name: "Sugerir horário" })).toBeDisabled();
  await form.getByRole("button", { name: "10:00" }).click();
  await form.getByLabel("Nome").fill("Ana Lima");
  await form.getByLabel("E-mail").fill("ana@exemplo.com");
  await form.getByRole("button", { name: "Sugerir horário" }).click();
  await expect(page.locator("#contato").getByText("Recebi a sugestão")).toBeVisible();
  expect(sent).toMatchObject({ name: "Ana Lima", email: "ana@exemplo.com", slot, website: "" });
});
