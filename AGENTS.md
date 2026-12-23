<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Projeto

Portfólio estático de João Evangelista em Next.js (App Router), React e Tailwind. Todo o texto em `pt-BR`.

## Comandos

- `npm run dev`: desenvolvimento.
- `npm run build` e `npm run start`: produção.
- `npm run check`: lint, tipos, testes de unidade e Playwright (exige Google Chrome instalado; o e2e faz o build e usa a porta 3100).

## Regras

- O repositório é público. Nome de cliente e de produto pode aparecer. Métrica só medida no repositório ou nos registros do projeto, nunca estimada ou inventada. Prints só com dados fictícios. Sem telefone, segredo, depoimento inventado ou dado financeiro de cliente.
- A aparência aprovada está em `docs/design.md`, que prevalece sobre `docs/design/reference/index.html`. Não mudar composição, cores, fonte ou tempos sem pedido.
- Menor mudança completa. Sem dependência ou abstração não pedida.
- Todo o texto precisa estar no HTML sem JavaScript.
- Commits convencionais, sem linha de coautoria. Push, merge e deploy só com autorização.

## Onde procurar

- `PRODUCT.md`: público e escopo.
- `docs/design.md`: decisões visuais, movimento e acessibilidade.
- `docs/setup.md`: ferramentas adotadas e verificações.
- `content/site.ts`: textos e dados. `lib/ascii/`: desenhos em canvas. `components/`: interface.
