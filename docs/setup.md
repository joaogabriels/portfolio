# Setup

Adoção enxuta do Vibe Coding Toolkit (revisão `790a895`, 2026-10-18), em 2026-12-21. Node 24 ou mais recente.

## Adotado

| Item | Uso |
|---|---|
| `AGENTS.md`, `CLAUDE.md` | instruções dos agentes; `CLAUDE.md` só importa `AGENTS.md` |
| `PRODUCT.md`, `docs/design.md`, `docs/setup.md`, `README.md` | contexto do projeto |
| ESLint, `tsc`, `node --test`, Playwright | `npm run check` |
| shadcn | botão e etiqueta |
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

A página inicial não atinge a meta de desempenho (90). Restam duas tarefas longas, do documento e do react-dom. A página de projeto não foi medida de novo (antes: desempenho 95, TBT 243 ms). Repetir em máquina ociosa ou no PageSpeed depois da publicação.
