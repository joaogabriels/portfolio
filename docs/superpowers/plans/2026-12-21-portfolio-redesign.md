# Redesign do Portfólio: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publicar o design de João no Claude Design como um site Next.js rápido, acessível, indexável e com conteúdo real.

**Architecture:** Páginas estáticas em Server Components, alimentadas por `content/site.ts`. Os desenhos ASCII são módulos sem React sobre um motor comum em canvas 2D. Um componente cliente carrega GSAP depois do conteúdo e envia o progresso da rolagem aos desenhos.

**Tech Stack:** Next.js 16.5.3, React 19.3.1, Tailwind CSS 4.3, shadcn, GSAP 3.15.1, TypeScript 5, Node 26 (`node --test`), Playwright.

**Spec:** `docs/superpowers/specs/2026-12-21-portfolio-redesign-design.md`

## Global Constraints

- `docs/design/reference/index.html` é a fonte visual. Copiar valores de lá; não reinterpretar composição, cores, fonte ou tempos. Abrir no navegador para comparar.
- Proibido: Three.js, topo em duas colunas, ilustração isométrica, nome de cliente, métrica, depoimento inventado, telefone.
- Repositório público. Projetos em `~/www/protapps` e `../ai-job-search` são só leitura.
- Cores: `#f5fbff`, `#05263d`, `#345c79`, `#0e96f9`, `#0069b4`, `#ddf0fd`. Fontes: Archivo e JetBrains Mono por `next/font`.
- Todo o texto em `pt-BR` e presente no HTML sem JavaScript.
- Animação só com `transform`, `opacity` e `clip-path`; sem movimento com `prefers-reduced-motion: reduce`.
- JavaScript de animação carregado depois do conteúdo: no máximo 75 KB gzip somados.
- TypeScript permanece na versão 5. Consultar a documentação atual no Context7 antes de usar API de Next, Tailwind, shadcn ou GSAP.
- Trabalhar na branch `redesign-portfolio`. Commits convencionais, sem linha de coautoria. Sem push, merge ou deploy.
- Execução: Sonnet 5.6. Revisão: Opus.

## Review Focus

- JavaScript falha ou é bloqueado: a abertura não pode cobrir a página (Task 5).
- Visitante chega por `/#projetos`: a âncora fica visível, sem abertura por cima (Task 5).
- Janela muda de tamanho ou o celular gira: canvas e capítulos se recalculam (Task 4 e Task 6).
- `sessionStorage` bloqueado: a página funciona e a abertura termina (Task 5).
- Projeto inexistente em `/projetos/x`: resposta 404 (Task 7).

---

### Task 1: Base atualizada e segura

**Files:**
- Modify: `package.json`, `package-lock.json`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `tsconfig.json`, `app/globals.css`, `app/layout.tsx`, `.gitignore`
- Create: `components.json`, `playwright.config.ts`, `e2e/base.spec.ts`, `components/ui/button.tsx`
- Delete: `tailwind.config.ts`

**Interfaces:**
- Produces: scripts `lint` (`eslint .`), `typecheck` (`tsc --noEmit`), `test` (`node --test "lib/**/*.test.ts" "content/**/*.test.ts"`), `e2e` (`playwright test`), `check` (todos mais `build`); tokens Tailwind `ground`, `ink`, `soft`, `sky`, `deep`, `pale`; `font-sans`, `font-mono`; `Button` do shadcn com variantes `primary`, `ghost`, `pill`.

- [ ] Criar a branch `redesign-portfolio` e registrar o resultado de `npm run build` antes das mudanças.
- [ ] Escrever `e2e/base.spec.ts`: `/` responde 200, `html[lang]` é `pt-BR` e não há erro no console. Playwright usa `channel: "chrome"`, projetos de 1440x900 e 390x844, e `npm run build && npm run start` como servidor.
- [ ] Rodar `npm run e2e` e ver a falha em `lang`.
- [ ] Atualizar dependências para as versões acima, migrar Tailwind para CSS (`@theme`), iniciar shadcn e aplicar tokens e fontes. Remover `tailwindcss-animate` se ficar sem uso. ESLint ignora `docs/` e `.next/`.
- [ ] Rodar `npm run check` e `npm audit --omit=dev`. Esperado: tudo passa, sem vulnerabilidade alta ou crítica.
- [ ] Commit: `build: atualiza Next, Tailwind e base de testes`

### Task 2: Conteúdo

**Files:**
- Create: `content/site.ts`, `content/site.test.ts`, `public/curriculo-joao-evangelista.pdf`

**Interfaces:**
- Produces:

```ts
export type Chapter = { period: string; title: string; text: string; tags: string[]; diagram: DiagramId; diagramLabel: string };
export type DiagramId = "screen" | "migration" | "hub" | "platform" | "idea";
export type Project = { slug: string; title: string; year: string; summary: string; problem: string; built: string[]; role: string; stack: string[]; cover: string; coverAlt: string };
export const site: { url: string; name: string; role: string; email: string; github: string; linkedin: string; resume: string; base: string; since: string; current: string; areas: string[]; summary: string };
export const chapters: Chapter[];
export const projects: Project[];
```

- [ ] Escrever `content/site.test.ts`:

```ts
const all = JSON.stringify({ site, chapters, projects });
test("sem placeholder nem dado proibido", () => {
  assert.doesNotMatch(all, /\(31\)|mgail|\[(Ano|Seu|Sua|Área|Resultado)/i);
});
test("cinco capítulos e três projetos com slug único", () => {
  assert.equal(chapters.length, 5);
  assert.equal(new Set(projects.map((p) => p.slug)).size, 3);
});
```

- [ ] Rodar `npm test` e ver a falha por módulo ausente.
- [ ] Criar `content/site.ts` com os dados e textos abaixo. `url` lê `NEXT_PUBLIC_SITE_URL`, com padrão `https://joaoevangelista.dev`.

**Dados:** João Evangelista; Desenvolvedor full-stack; email, GitHub e LinkedIn já exibidos em `app/page.tsx`; Belo Horizonte, MG; 2022; Tech Lead · Pro Apps; áreas Front-end, Back-end e Infraestrutura.

**Resumo:** "Comecei no front-end em 2022. Hoje trabalho no sistema inteiro: a tela, as regras do negócio, as integrações e o servidor."

| Período | Título | Texto | Etiquetas |
|---|---|---|---|
| mai 2022 – mar 2023 · GPM Tecnologia | O começo | Entrei como estagiário enquanto cursava Sistemas de Informação na PUC Minas. Fiz dashboards, chat em tempo real e checkout, parte disso na Witure, um produto da empresa. | Next.js, Mantine, Checkout |
| mar 2023 – dez 2024 · GPM Tecnologia | Do estágio ao time | Virei Analista de Sistemas Jr. Migrei o site principal de WordPress para Nuxt 3, trabalhei com rastreamento de eventos e e-commerce e mantive o Notificações Inteligentes, outro produto da casa. | Nuxt 3, Node.js, Cypress |
| dez 2024 – mar 2026 · Pro Apps e Onfly | Do front-end ao full-stack | Fiz projetos de clientes na Pro Apps e segui para a Onfly. Entrei pelo front-end e fui promovido a full-stack construindo o Onfly Connect, que integra a plataforma a ERPs. | Vue 3, NestJS, Fastify |
| Desde abr 2026 · Pro Apps | Tech Lead | Voltei à Pro Apps para liderar a parte técnica sem parar de programar. Defino arquitetura, reviso código e falo com clientes em produtos com pagamentos, notas fiscais, rastreamento e WhatsApp. | Laravel, React, NestJS |
| Próximo capítulo · Projetos freelance | O seu projeto | Quero trabalhar com quem tem um problema para resolver, do primeiro rascunho ao sistema no ar. | Sites, Sistemas, Integrações |

| Slug | Título | Problema | Construído | Papel | Stack |
|---|---|---|---|---|---|
| `marketplace-veterinario` | Marketplace para clínicas e veterinários | Clínicas e profissionais precisavam se encontrar em um só lugar. | App para clínicas e veterinários; painel de administração e moderação; API com login em duas etapas; notificações no celular | Desenvolvimento do app, do painel e da API, dentro da equipe da Pro Apps | React Native, React, NestJS, PostgreSQL, Redis |
| `gestao-de-locadoras` | Gestão para locadoras de veículos | Um sistema antigo em PHP precisava ser substituído sem perder os dados da operação. | Migração do sistema e do banco; contratos, cobranças e vistorias; rastreamento de veículos; dados separados por locadora | Modelagem, arquitetura e desenvolvimento com outro desenvolvedor da Pro Apps | Laravel, React, PostgreSQL, Redis |
| `operacao-crm-whatsapp` | Operação com CRM e WhatsApp | Vendas, suporte e atendimento ficavam espalhados em várias ferramentas. | CRM e funil de vendas; chamados com prazo; atendimento por WhatsApp com vários atendentes; filas com novas tentativas em caso de falha | Responsabilidade técnica e desenvolvimento do atendimento, com a equipe da Pro Apps | NestJS, React, PostgreSQL, RabbitMQ |

- [ ] Gerar o currículo: copiar `../ai-job-search/cv/main_example.tex` para uma pasta temporária, remover a linha `\phone` e o comentário de "Example CV", compilar com `lualatex` e salvar em `public/`. Se `lualatex` não existir, parar e avisar; nunca usar o PDF com telefone.
- [ ] Conferir com `pdftotext public/curriculo-joao-evangelista.pdf - | grep -E '\(31\)'`. Esperado: nenhuma linha.
- [ ] `npm test` passa. Commit: `feat: adiciona conteúdo e currículo`

### Task 3: Página inicial estática

**Files:**
- Create: `components/mark.tsx`, `components/sections/{header,hero,career,chapters,proof,contact,footer}.tsx`, `public/grain.webp`, `e2e/home.spec.ts`
- Modify: `app/page.tsx`, `app/layout.tsx`, `app/globals.css`, `components/ui/badge.tsx`
- Delete: `components/ui/{blob-container,experience-card}.tsx`, `public/{notificacoesinteligentes.png,protecnologia.jpeg,witure.svg}`

**Interfaces:**
- Consumes: `site`, `chapters`, `projects`, `Button`.
- Produces: espaços com tamanho reservado `<div data-ascii="sphere|numeral|diagram|monument" data-ascii-id="...">`; ids `inicio`, `trajetoria`, `projetos`, `contato`; atributos `data-hero`, `data-hero-text`, `data-chapter`, `data-chapter-panel`, `data-chapter-body`, `data-reveal`.

- [ ] Escrever `e2e/home.spec.ts` com JavaScript desativado: um único `h1` "Olá, eu sou João Evangelista."; todos os títulos de capítulos e projetos visíveis; `mailto:` igual a `site.email`; nenhum texto casa com `/\[[A-ZÁ]/`; sem rolagem horizontal em 360, 390, 768 e 1440 px. Ver falhar.
- [ ] Construir as seções, na ordem da referência, com os valores dela. No celular: cabeçalho em uma linha, margens de 20 px e capítulos empilhados.
- [ ] Trocar o filtro SVG do granulado por `public/grain.webp`, até 20 KB, repetido e com a mesma aparência.
- [ ] Rodar `npm run check`; comparar capturas com a referência em 1440 px e corrigir diferenças.
- [ ] Commit: `feat: monta página inicial fiel ao design`

### Task 4: Motor ASCII, esfera, numerais e monumento

**Files:**
- Create: `lib/ascii/{engine,sphere,numeral,monument}.ts`, `lib/ascii/engine.test.ts`, `components/ascii/{ascii-canvas,motion-toggle}.tsx`
- Modify: `components/sections/{hero,chapters,footer}.tsx`, `e2e/home.spec.ts`

**Interfaces:**
- Produces:

```ts
export type Frame = { t: number; progress: number; still: boolean };
export type Piece = {
  fps: number;
  draw(g: CanvasRenderingContext2D, w: number, h: number, f: Frame): void;      // imagem de luminância
  overlay?(ctx: CanvasRenderingContext2D, w: number, h: number, f: Frame): void; // rótulos e anel
  options?(f: Frame): { reveal?: number; gain?: number; solid?: number };
};
export function glyphFor(lum: number, gx: number, gy: number): string;
export function mount(canvas: HTMLCanvasElement, piece: Piece): { setProgress(p: number): void; destroy(): void };
export function handleOf(canvas: HTMLCanvasElement): ReturnType<typeof mount> | undefined;
export const createSphere: (labels: string[]) => Piece;
export const createNumeral: (n: number) => Piece;
export const createMonument: () => Piece;
```

- [ ] Testar `glyphFor`: fundo claro devolve espaço, área escura devolve caractere denso e bordas devolvem `|`, `-`, `/` ou `\`, conforme `blit` da referência. Ver falhar.
- [ ] Portar `hash`, `atlas`, `lumCanvas`, `blit`, `buildMesh`, `drawSphere`, `drawNumbers` e `drawMC`. Preservar as fórmulas; mudar só a organização.
- [ ] `mount`: `IntersectionObserver` e `visibilitychange` pausam; `ResizeObserver` redesenha; DPR máximo 2; movimento reduzido ou pausa desenha um quadro parado e reage à mudança da preferência.
- [ ] `ascii-canvas.tsx` importa a peça sob demanda. Canvas decorativo recebe `aria-hidden`; esfera e monumento recebem `role="img"` e rótulo.
- [ ] `motion-toggle.tsx`: botão "Pausar animações" / "Retomar animações" no rodapé e junto à esfera, com `aria-pressed`, que alterna `data-motion="paused"` em `html` e emite `motionchange`.
- [ ] Testar no Playwright: após pausar, duas capturas do canvas da esfera com 500 ms de intervalo são iguais; ao mudar a janela de 1440 para 390 px, o canvas acompanha a largura do espaço.
- [ ] `npm run check` passa. Commit: `feat: adiciona desenhos ASCII`

### Task 5: Abertura

**Files:**
- Create: `components/ascii/intro.tsx`, `lib/ascii/intro.ts`, `e2e/intro.spec.ts`
- Modify: `app/layout.tsx`, `app/globals.css`

**Interfaces:**
- Consumes: atlas do motor. Produces: classe `intro` em `html` enquanto a cobertura existe; chave `sessionStorage` `intro-seen`.

- [ ] Escrever os testes: aparece na primeira visita e some em até 3,5 s; não reaparece ao recarregar; some com tecla, clique e rolagem; não aparece com movimento reduzido, em `/#projetos` nem em página de projeto; com os arquivos `/_next/static/**/*.js` bloqueados, some em até 4 s; com `sessionStorage` lançando erro, some normalmente. Ver falhar.
- [ ] Um script curto no `head` adiciona `intro` antes da pintura, dentro de `try/catch`. Uma animação CSS remove a cobertura aos 3,5 s, sem depender de JavaScript. Portar `drawIntro`, com 2,6 s.
- [ ] Rodar os testes. Commit: `feat: adiciona abertura`

### Task 6: Rolagem e diagramas dos capítulos

**Files:**
- Create: `components/scroll-motion.tsx`, `lib/ascii/diagrams.ts`, `e2e/motion.spec.ts`
- Modify: `app/page.tsx`, `components/sections/chapters.tsx`

**Interfaces:**
- Consumes: atributos da Task 3, `handleOf`, `DiagramId`. Produces: `createDiagram(id: DiagramId): Piece`.

- [ ] Desenhar somente `screen` e integrar ao primeiro capítulo. **Parar e enviar a captura a João.** Seguir após aprovação.
- [ ] Desenhar `migration`, `hub`, `platform` e `idea` no mesmo traço, conforme a spec. Cada painel usa `diagramLabel` como texto alternativo.
- [ ] Escrever `e2e/motion.spec.ts`: rolar até a metade do topo muda o canvas; o quinto capítulo fica visível ao chegar nele; com movimento reduzido, todos têm opacidade 1 sem rolar; após mudar de 1440 para 390 px, nenhum capítulo fica oculto ou fixado. Ver falhar.
- [ ] `scroll-motion.tsx` importa GSAP e ScrollTrigger após a página ficar ociosa e usa `gsap.matchMedia()`: efeitos completos a partir de 861 px sem movimento reduzido. Copiar as faixas e curvas de `frame` e `animChapters`. O conteúdo só é escondido depois que o GSAP estiver pronto e apenas abaixo da área visível.
- [ ] Conferir o orçamento de 75 KB pela rede do build de produção. Commit: `feat: anima topo e capítulos`

### Task 7: Projetos

**Files:**
- Create: `app/projetos/[slug]/page.tsx`, `public/projetos/*.webp`, `scripts/render-covers.mjs`, `e2e/projects.spec.ts`
- Modify: `components/sections/proof.tsx`

**Interfaces:**
- Consumes: `projects`, motor ASCII. Produces: `generateStaticParams`, `dynamicParams = false`.

- [ ] Escrever os testes: as três páginas respondem 200 com problema, papel e tecnologias; `/projetos/x` responde 404; cada cartão leva à página certa. Ver falhar.
- [ ] Gerar a capa e a página de `marketplace-veterinario`: celular em vista explodida, em ASCII azul, exportado por `scripts/render-covers.mjs` com Playwright. **Parar e enviar as duas a João.** Seguir após aprovação.
- [ ] Fazer as outras duas capas e páginas. Imagens com `next/image`, dimensões definidas e até 80 KB cada.
- [ ] `npm run check` passa. Commit: `feat: adiciona páginas de projetos`

### Task 8: Busca e assistentes de IA

**Files:**
- Create: `app/sitemap.ts`, `app/robots.ts`, `app/opengraph-image.tsx`, `lib/structured-data.ts`, `lib/structured-data.test.ts`, `e2e/seo.spec.ts`
- Modify: `app/layout.tsx`, `app/page.tsx`, `app/projetos/[slug]/page.tsx`

**Interfaces:**
- Produces: `homeJsonLd(): object` com `Person`, `WebSite` e `Service`; `jsonLdString(data: object): string`, que troca `<` por `\u003c`.

- [ ] Escrever os testes: `jsonLdString` escapa `</script>`; cada página tem título, descrição e canônica próprios; o sitemap tem quatro URLs; `robots.txt` permite tudo e aponta o sitemap; dados do JSON-LD iguais a `content/site.ts`. Ver falhar e implementar.
- [ ] `npm run check` passa. Commit: `feat: adiciona metadados e dados estruturados`

### Task 9: Documentação e verificação final

**Files:**
- Create: `PRODUCT.md`, `AGENTS.md`, `CLAUDE.md`, `docs/design.md`, `docs/setup.md`
- Modify: `README.md`

- [ ] Escrever a documentação enxuta conforme `../vibe-coding-toolkit/docs/prompts/12-existing-project-setup.md`; `docs/setup.md` lista o que foi adotado, dispensado e o motivo. Registrar que a página de Interesses é a segunda entrega.
- [ ] Rodar `npx impeccable detect` no site e uma revisão com unslop. Corrigir defeitos objetivos; registrar sugestões visuais sem aplicá-las.
- [ ] Rodar Lighthouse móvel três vezes no build de produção e usar a mediana. Esperado: desempenho ≥ 90; demais ≥ 95; LCP < 2,5 s; CLS < 0,1.
- [ ] Percorrer teclado, zoom de 200%, contraste AA e larguras de 360, 768 e 1440 px.
- [ ] Enviar a João o comparativo por seção com a referência em 1440 e 390 px.
- [ ] Commit: `docs: documenta o portfólio`
