# Setup

Adoção enxuta do Vibe Coding Toolkit (revisão `790a895`, 2026-10-18), em 2026-12-21. Node 24 ou mais recente.

## Adotado

| Item | Uso |
|---|---|
| `AGENTS.md`, `CLAUDE.md` | instruções dos agentes; `CLAUDE.md` só importa `AGENTS.md` |
| `PRODUCT.md`, `docs/design.md`, `docs/setup.md`, `README.md` | contexto do projeto |
| ESLint, `tsc`, `node --test`, Playwright | `npm run check` |
| shadcn | botão |
| three | luz viva do topo da home, num chunk à parte (568 KB, 141 KB em gzip) carregado com a página ociosa |
| `spectral.glsl` (spectral.js 3.0.0, MIT) | mistura de pigmento da luz; copiado em `lib/atmosphere/spectral.glsl.ts`, porque o pacote do npm não traz o arquivo |
| impeccable (4.13.16), perfis do unslop | auditoria pontual, via `npx` e leitura |
| Context7, RTK, Ponytail, Caveman | configurados na máquina, não no repositório |

## Dispensado

| Item | Motivo |
|---|---|
| `docs/architecture.md`, `docs/onboarding.md`, `docs/quality.md` | site estático pequeno; o essencial está em `AGENTS.md` e aqui |
| Módulos de quality gate e lint tipado | a spec pede adoção enxuta; o lint do Next e o `tsc` bastam |
| CI | não existia e não foi pedido |
| Graphify | código pequeno, lido direto |
| Sentry, skills de banco de dados | não há serviço de erros nem banco |
| Harness2 | não executado; sem falha de agente a comparar |

## Verificação manual

Lighthouse móvel no build de produção, três execuções em sequência, usando a mediana:

```bash
npm run build && npm run start
npx lighthouse http://localhost:3000/ --chrome-flags="--headless=new"
```

Medição de 2026-12-21 (Lighthouse 13.9.1, máquina compartilhada e carregada, `benchmarkIndex` entre 1036 e 1384, carga de 5,6 a 7,7):

| Página | Desempenho | Acessibilidade | CLS | LCP | TBT |
|---|---|---|---|---|---|
| Inicial (`/`) | 86 | 100 | 0 | 0,95 s | 552 ms |
| Inicial sem abertura (`/#inicio`) | 87 | 100 | 0 | 1,11 s | 447 ms |

Medição de 2026-12-23, depois da luz em WebGL (mesma máquina, quatro execuções, WebGL na GPU): desempenho de 86 a 92 (mediana 90), acessibilidade 100, CLS 0, LCP 0,9 s no `h1`, TBT de 330 a 560 ms (mediana 380 ms). O chunk do three.js responde por duas tarefas de 130 a 180 ms com a CPU quatro vezes mais lenta. No perfil de desktop: 100, 100, CLS 0, LCP 0,2 s, TBT 0 ms.

Depois de adiar o three.js para depois da abertura e de qualquer toque ou rolagem (mesmo dia, quatro execuções): desempenho de 90 a 95 (mediana 94), TBT de 260 a 420 ms, CLS 0, LCP 0,9 s. As duas tarefas do three.js continuam existindo, mas caem com a página ociosa, fora da janela medida.

Na medição de 2026-12-21 a página inicial não atingia a meta de desempenho (90). Restavam duas tarefas longas, do documento e do react-dom. A página de projeto não foi medida de novo (antes: desempenho 95, TBT 243 ms). Repetir em máquina ociosa ou no PageSpeed depois da publicação.

## Agenda do contato

`/api/agenda` roda como função na Vercel; o resto do site continua estático. Sem as variáveis da Google, a rota responde 503 e o contato mostra só o e-mail.

| Variável | Para quê |
| --- | --- |
| `GOOGLE_CLIENT_EMAIL` | E-mail da conta de serviço do Google Cloud (API Google Calendar ativada). |
| `GOOGLE_PRIVATE_KEY` | Chave privada da conta de serviço, com `\n` no lugar das quebras de linha. |
| `GOOGLE_CALENDAR_ID` | Agenda lida e escrita; compartilhar com o e-mail da conta de serviço, com permissão para alterar eventos. |
| `RESEND_API_KEY` | Opcional. Avisa o `site.email` a cada pedido. |
| `RESEND_FROM` | Opcional. Remetente de um domínio verificado no Resend, como `Portfólio <contato@dominio>`. |
| `NEXT_PUBLIC_WHATSAPP` | Opcional. Número com DDI, só dígitos; mostra o botão do WhatsApp. Lida no build. |

Horários: segunda a sexta, 9h às 18h de Brasília, do dia seguinte até 14 dias (`lib/booking.ts`). O pedido vira evento provisório, que já tira o horário da lista. Nenhuma dessas variáveis entra no repositório.

## Busca e assistentes de IA

- Título, descrição, área atendida e tecnologias ficam em `content/site.ts` (`title`, `description`, `serves`, `skills`).
- JSON-LD em `lib/structured-data.ts`: na home, `Person`, `WebSite`, `ProfilePage` e um `Service` por serviço; em cada projeto, `CreativeWork` e `BreadcrumbList`.
- `/llms.txt` (`app/llms.txt/route.ts`) é o resumo do site em Markdown para assistentes de IA, gerado do mesmo conteúdo.
- A URL canônica usa `www`, que é para onde o domínio redireciona.
