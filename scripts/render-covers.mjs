// Gera as capas dos projetos com o mesmo motor ASCII do site: node scripts/render-covers.mjs
// Precisa de rede (JetBrains Mono do Google Fonts) e do Chrome do sistema.
import { readFile, writeFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";

import { chromium } from "@playwright/test";

const covers = [
  ["marketplace-veterinario", "phone", "createPhoneCover"],
  ["gestao-de-locadoras", "car", "createCarCover"],
  ["operacao-crm-whatsapp", "desk", "createDeskCover"],
];
const root = new URL("..", import.meta.url);
const font = "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@600&display=block";

const browser = await chromium.launch({ channel: "chrome" });
// 570 x 428 a 4/3 dá 760 x 570: o dobro do cartão de 380 px, com glifos ainda legíveis nele.
const page = await browser.newPage({ deviceScaleFactor: 4 / 3, reducedMotion: "reduce" });
await page.route("http://covers/**", async (route) => {
  const { pathname } = new URL(route.request().url());
  if (pathname === "/") {
    return route.fulfill({
      contentType: "text/html",
      body: `<link rel="stylesheet" href="${font}"><style>:root{--font-jetbrains-mono:"JetBrains Mono"}</style><canvas style="display:block;width:570px;height:428px"></canvas>`,
    });
  }
  const source = await readFile(new URL(`.${pathname}.ts`, root), "utf8");
  return route.fulfill({ contentType: "text/javascript", body: stripTypeScriptTypes(source) });
});

for (const [slug, module, factory] of covers) {
  await page.goto("http://covers/", { waitUntil: "networkidle" });
  const url = await page.evaluate(async ([module, factory]) => {
    await document.fonts.load('600 10px "JetBrains Mono"');
    if (!document.fonts.check('600 10px "JetBrains Mono"')) throw new Error("JetBrains Mono não carregou");
    const { mount } = await import("/lib/ascii/engine");
    const piece = (await import(`/lib/ascii/${module}`))[factory]();
    const canvas = document.querySelector("canvas");
    mount(canvas, piece);
    await new Promise((resolve) => setTimeout(resolve, 500));
    for (let quality = 0.9; quality > 0.3; quality -= 0.05) {
      const url = canvas.toDataURL("image/webp", quality);
      if (((url.length - url.indexOf(",") - 1) * 3) / 4 <= 80 * 1024) return url;
    }
    throw new Error("capa não coube em 80 KB");
  }, [module, factory]);
  const bytes = Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
  await writeFile(new URL(`public/projetos/${slug}.webp`, root), bytes);
  console.log(slug, `${(bytes.length / 1024).toFixed(1)} KB`);
}

await browser.close();
