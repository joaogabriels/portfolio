# Design

A fonte visual é `docs/design/reference/index.html` (abre direto no navegador). O porquê está em `docs/superpowers/specs/2026-12-21-portfolio-redesign-design.md`.

## Base

- Cores: `#f5fbff`, `#05263d`, `#345c79`, `#0e96f9`, `#0069b4`, `#ddf0fd`.
- Archivo para texto e JetBrains Mono para os desenhos ASCII, por `next/font`.
- Trajetória e serviços são listas separadas por fio fino (`ink` a 14%), sem painéis nem figuras, na linguagem de cesaroeduardo.com.

## Decisões

- A varredura do marca-texto anima `background-size` de propósito: o nome quebra em duas linhas.
- "Pausar animações" interrompe o movimento automático.
- Com movimento reduzido não há abertura nem trechos presos à rolagem, e os desenhos ficam parados.
- Os canvas ASCII só desenham quando estão perto da tela.
- A abertura e o desenho da esfera rodam em `lib/ascii/worker.ts`; sem Worker ou OffscreenCanvas, na thread principal.
- As fontes ficam na thread principal: o worker recebe atlas e rótulos prontos em bitmap, e os rótulos da esfera são desenhados fora dele.
- O rótulo "PROJETO" das páginas de projeto usa `#345c79`, por contraste.

## Sugestões visuais não aplicadas

Apontadas por `impeccable detect` e pelos perfis do unslop. Dependem de aprovação.

- Rótulos pequenos numerados acima dos títulos ("01 — TRAJETÓRIA").
- Última linha com uma palavra só em alguns parágrafos (`text-wrap: pretty`).
- Topo centralizado com dois botões e brilho radial, padrões comuns em páginas geradas.
