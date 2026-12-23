# Design

A referência original é `docs/design/reference/index.html` (abre direto no navegador) e o porquê dela está em `docs/superpowers/specs/2026-12-21-portfolio-redesign-design.md`. Onde este documento diverge dos dois, vale este documento.

## Direção

- Uma prancheta técnica: papel azul-claro com luz azul granulada, tinta azul-marinho e desenhos feitos de caracteres. Texto direto, voltado a quem pode contratar.
- Dois momentos ricos: a esfera do topo e o monumento do rodapé. As capas são a imagem dos projetos; o resto é quieto.
- A cor `#0069b4` destaca só o nome no topo e "projeto" no contato, sem barra nem sublinhado.

## Base

- Cores: `#f5fbff`, `#05263d`, `#345c79`, `#0e96f9`, `#0069b4`, `#ddf0fd`. Sem vidro nem sombra; a separação vem de fio fino (`ink` a 14%).
- Archivo para texto. JetBrains Mono só nos desenhos ASCII e nos carimbos do rodapé (cidade, fuso com a hora e ano da última publicação, a 12 px). Tudo por `next/font`.
- Escala em `app/globals.css`: `text-display` (h1), `text-title` (h2) e os tamanhos `2xl` a `sm` do Tailwind. Pesos 400 e 500. Entreletra negativa só nos dois maiores.
- Sem rótulo acima dos títulos e sem caixa-alta espaçada. Tecnologias são texto pequeno separado por vírgulas.
- Espaços na grade de 4 px. Botões em pílula (raio total), 12 px nas capas e 16 px na capa da página de projeto.
- Detalhes: seleção em tinta sobre `#ddf0fd`, barra de rolagem fina na cor da tinta, sublinhado de 1 px afastado do texto nos links ao passar o mouse (`link-line`) e algarismos tabulares em datas, anos e na hora.
- Botões: `primary` (claro sobre a tinta `#05263d`; ao passar o mouse, claro sobre `#0069b4`, 5,5:1) e `outline` (borda de tinta a 25%).
- Cabeçalho sem marca nem nome: uma pílula com os links das seções à esquerda e "Vamos conversar" à direita. Abaixo de 640 px fica só "Início".
- Os seis pontos da esfera levam rótulos com cargo, cidade, tempo de área e tecnologias (`site.orbit`).
- A esfera, o robô e o monumento se arrastam (`drag` em `lib/ascii/engine.ts`): a esfera continua girando e perde força; o robô e o monumento voltam ao lugar balançando, como mola. No toque só o arrasto para os lados gira; para cima e para baixo a página rola. O robô olha para o cursor.
- A esfera tem brincadeiras escondidas (`lib/ascii/sphere.ts`): de vez em quando o rótulo em destaque vira uma piada de `site.orbitEgg` (memes mais vezes, referências a séries e filmes mais raramente); com mouse, cada clique dá um giro e, a cada cinco, ela se abre e fecha e todos os rótulos viram piada, ou voltam.
- "Pausar animações" é um botão em pílula com ícone de pausa ou de reprodução, só no rodapé.

## Atmosfera

- O azul granulado é parte da linguagem do site: luz sobre o papel, e não enfeite. Fica em `.atmosphere` (`app/globals.css`), dentro de `PageShell`.
- Duas poças de `#0e96f9`: a mais forte (22%) atrás da esfera do topo e outra (15%) atrás do monumento. Entre elas o papel fica limpo, sob o texto de leitura.
- A queda é suavizada em onze paradas e o grão cobre as faixas do degradê. O grão é de 1 px, parado, na cor da tinta e só no canal alfa (`public/grain.png`, gerado por `node scripts/render-grain.mjs`); a mesma máscara da poça o prende à luz.
- Uma família de cor só. Sem blur, `mix-blend`, camada fixa ou grão animado: a camada fica sob o conteúdo e rola com a página. O texto continua AA sobre o ponto mais forte.
- Na home a poça do topo é `.hero-light`, uma caixa centrada na esfera, onde quer que ela esteja, e que vai com ela ao centro quando a esfera se abre. A versão em CSS é a primeira pintura e o que fica sem JavaScript, sem WebGL (ou com WebGL por software) e com movimento reduzido.
- Por cima dela entra, em fusão de 900 ms, a versão viva (`lib/atmosphere/light.ts`, three.js): a mesma poça com mais duas, `#0069b4` e `#ddf0fd`, que derivam com períodos de 21 a 34 s, o bastante para se notar em cinco segundos, e se misturam como pigmento (`spectral_mix`, do spectral.js, em `lib/atmosphere/spectral.glsl.ts`). Qualquer quadro parado se parece com a versão em CSS. O grão é calculado por pixel e não pisca. Com ponteiro fino, o cursor inclina a poça mais próxima na direção dele, com atraso. Uma janela no shader garante que as poças não chegam à borda da caixa nem à coluna do texto.
- Custo da versão viva: carregada à parte, depois que a abertura sai, com a página ociosa e sem toque, rolagem ou tecla no último segundo; mistura calculada a 1/8 da resolução; no máximo 30 quadros por segundo e 1,5 de densidade de pixels; parada com o topo fora da tela, a aba escondida ou as animações pausadas.
- Nas páginas de projeto a poça do topo continua em CSS, à altura da capa.

## Composição

- Topo dividido a partir de 861 px: texto à esquerda, alinhado ao conteúdo das outras seções, e esfera na metade direita, até a borda. Abaixo disso, texto, ações e esfera, nessa ordem.
- Ao rolar, o texto some e a esfera vai ao centro da tela enquanto se abre; as facetas ficam claras e saem com a página.
- A partir de 1024 px o título de trajetória, serviços e recomendações fica preso à esquerda (`sticky`) enquanto as linhas passam à direita. Na trajetória a apresentação inteira fica presa, ao lado das experiências. A lista de serviços termina no texto do último, sem fio nem respiro depois, para o título soltar junto com ele.
- Cada lista tem a sua escala, separada por fio fino e com tudo à vista: experiências num registro com data, no corpo de leitura da página, com o cargo atual em corpo maior; serviços em frases grandes; recomendações com a primeira frase grande e o resto pequeno.
- Projetos: três cartões quadrados lado a lado a partir de 640 px; abaixo disso, empilhados.
- No toque, o cartão leva à página do projeto. Com mouse, clicar num cartão o abre no lugar (`components/project-list.tsx`): ele toma a linha de cima, com a capa numa moldura quadrada, do tamanho da moldura em destaque, ao lado de título, resumo, problema, o que foi feito, papel e tecnologias; os outros dois ficam lado a lado abaixo. Clicar de novo, o botão "Fechar" ou Esc o devolve ao cartão. Só um fica aberto; abrir outro fecha o primeiro no mesmo movimento. Abaixo de 640 px ele abre sem mudar de ordem.
- Abaixo da capa e dos detalhes, na largura toda, o cartão aberto mostra os números do projeto e as telas inteiras (`components/shots.tsx`): as do sistema numa moldura de janela, em meia largura, e as do app numa moldura de aparelho, em um quarto; a legenda fica embaixo. Depois das telas, uma linha pequena avisa que os dados são fictícios. Os números são medidos no repositório ou nos registros do projeto, e os prints usam dados fictícios. A página do projeto mostra os mesmos números e telas.
- Com o mouse sobre um cartão fechado, uma janela flutuante de 420 px com a primeira tela do projeto segue o ponteiro, à direita dele (ou à esquerda, perto da borda). Entra e troca de projeto em 300 ms, de desfocada a nítida. No toque, com as animações pausadas ou com movimento reduzido ela não existe: as telas aparecem ao abrir o cartão.
- "Agentes de IA em produção" vem depois dos projetos e segue a composição de serviços: título, apresentação e a lista "Também" presos à esquerda; à direita, um busto de robô em ASCII (`lib/ascii/robot.ts`) e quatro linhas curtas, cada uma com número em fonte mono, título e uma frase. O texto fala do que eu construo no agente (harness, tool calling, RAG, guardrails, evals), em primeira pessoa, e não do produto do cliente.
- No celular, experiências, serviços e as linhas dos agentes viram uma fila (`.swipe`, em `app/globals.css`), com o próximo item aparecendo na borda e, acima, traços que mostram a posição (`components/swipe-hint.tsx`). Serviços e agentes ficam presos na tela e andam para o lado enquanto a página rola para baixo ("Continua rolando"); também dá para arrastar. Experiências só se arrasta ("Arrasta pro lado"), porque o cartão do cargo atual é mais alto que a tela. Em tela larga, sem JavaScript ou com movimento reduzido, nada fica preso.
- O topo tem o papel em fonte mono, que se escreve e se apaga em rodízio (`components/role-rotator.tsx`), acima do nome em corpo grande. Parado, mostra o primeiro papel; todos estão no HTML para leitores de tela.
- "Sobre mim" abre com a foto, o resumo e os fatos (base, formação, idiomas, fora do trabalho), ao lado das experiências, cada uma com os pontos do que foi feito.
- As recomendações são um carrossel com fusão, botões de anterior e próximo e contador (`components/testimonials.tsx`). Sem JavaScript, uma lista com todas.
- Sem JavaScript o cartão é um link para `/projetos/[slug]` e os detalhes já estão no HTML, escondidos. Com JavaScript nada na home leva a essa página: tudo aparece ao abrir o cartão.
- O cartão é um link com `aria-expanded` e `aria-controls`; ao abrir, o foco vai para os detalhes e, ao fechar, volta ao cartão. Com mouse ou toque o foco muda de lugar sem anel; com o teclado, com ele.

## Desenhos ASCII

- Objetos 3D de poucas faces, com uma luz pontual, em `lib/ascii/solid.ts`: sólidos convexos, z-buffer e perspectiva. Uma peça por arquivo, registrada em `lib/ascii/pieces.ts`.
- Células de 5 x 9 px (até a metade disso em canvas estreito, com o bitmap a 2x). Áreas lisas seguem uma rampa de densidade e a cor vai do azul claro à tinta; na silhueta entra o caractere cuja forma mais se parece com a célula (`nearest`, em `engine.ts`).
- As capas são canvas vivos. O webp, gerado por `node scripts/render-covers.mjs`, aparece sem JavaScript e com movimento reduzido; gerar de novo ao mudar uma peça.
- O monumento do rodapé segue a obra real da Praça Milton Campos, em Betim: vigas de aço que contornam a antiga igreja, e não uma igreja maciça. Quase sem perspectiva, de três quartos, para as duas torres ficarem do mesmo tamanho, como são.
- A capa do marketplace é um celular em vista explodida: três lâminas finas e claras, com as peças em tom mais escuro.

## Movimento e acessibilidade

- Um sistema só: curva `--ease-out`, `cubic-bezier(0.16, 1, 0.3, 1)` (`expo.out` no GSAP), e três durações: 200 ms (estados), 600 ms (entradas) e 900 ms (títulos e projeto). Os valores estão em `app/globals.css` e `lib/motion.ts`.
- Só `transform` e `opacity` são animados; `will-change` existe apenas durante o movimento.
- Títulos (`h1`, `h2`): as linhas sobem de trás de uma máscara (SplitText), uma vez, ao entrar na tela. O texto continua no HTML, o elemento ganha `aria-label` e a divisão é desfeita ao terminar; antes disso, refeita se a largura ou as fontes mudarem.
- Blocos e linhas das listas sobem 16 px; os que chegam juntos entram com 70 ms de intervalo. Só se esconde o que está abaixo da tela.
- Uma frase só, o resumo da trajetória, vai de `#345c79` à tinta palavra por palavra com a rolagem. O estado baixo já é AA.
- Nas listas de experiências e serviços, a linha sob o cursor fica e o título das irmãs recua para `#345c79`, sem se mover e sem perder contraste (`:has()`).
- A máscara das linhas dos títulos corta por `clip-path`, que não entra no layout: a divisão das linhas não desloca a página.
- Contato: como em recomendações, o título fica à esquerda e o resto à direita: uma frase e a folha "Sugira um horário" (`components/booking.tsx`), sem cartão: cada campo é uma linha entre fios, com o rótulo pequeno à esquerda. Dias em grade de cinco (uma semana útil por linha) e horários em grade de quatro, com fio fino em volta, para parecerem botões no toque; só o escolhido fica em tinta. Abaixo, o e-mail e os botões "Mandar e-mail" e, se houver número configurado, "WhatsApp". Sem agenda no ar, a folha manda para o e-mail.
- Só o botão "Mandar e-mail" do contato puxa para o cursor (`gsap.quickTo`, ponteiro fino). O cursor é o do sistema.
- A abertura dura 1,5 s, aparece a cada carga direta da home e entrega a tela ao título do topo, que entra quando ela sai.
- Projeto aberto: a moldura e a capa do cartão viajam juntas do lugar antigo ao novo, a capa com escala uniforme (FLIP feito à mão: o plugin Flip estica o que muda de proporção). O texto do cartão e os outros cartões se fundem, 120 ms para sair e 600 ms para entrar no lugar novo, em vez de voar: o texto muda de quebra de linha e os caminhos se cruzariam. Ao trocar de projeto, a moldura e a capa do que estava aberto voltam ao seu lugar enquanto as do novo saem do dele, 140 ms depois e por cima, com as molduras opacas durante o voo; só o texto se funde. Ao fechar, o cartão passa por baixo dos que reaparecem, que entram depois que ele saiu do caminho. O resto da página acompanha com `translate`.
- Esse voo é uma linha do tempo só, que apenas escreve `transform` e `opacity`: as posições são medidas antes de qualquer escrita, as camadas são criadas durante a fusão, o foco sai dos detalhes antes da troca e os desenhos esperam parados, redesenhando no tamanho novo depois. O pior quadro fica em 33 ms com a CPU quatro vezes mais lenta.
- Página de projeto: na carga direta a capa entra desenhando-se em 900 ms e as linhas sobem como nas listas. Vindo da home, a moldura e a capa viajam do cartão à página (View Transitions do React, `<ViewTransition>`, com a mesma curva e 600 ms) e o título se funde com o resto, sem imagem dupla entre dois corpos. Pousada a capa, as linhas já na tela entram em sequência, como na carga direta. Onde a API não existe, a navegação é comum. Voltar pelo navegador não anima.
- "Pausar animações" interrompe o movimento automático: entradas, títulos, frase e atração do botão são desfeitos, a luz do topo para no quadro em que está, e o projeto abre, fecha e troca de página sem movimento.
- Com movimento reduzido não há abertura, entradas, trechos presos à rolagem nem transição entre páginas, a luz do topo fica na versão em CSS (o three.js nem é carregado), os desenhos ficam parados e o projeto abre e fecha sem movimento.
- Os canvas ASCII só desenham quando estão perto da tela.
- O cursor (só com ponteiro fino) afasta e clareia os caracteres num raio de 110 px, com atraso na entrada e na saída. Para com movimento reduzido ou animações pausadas.
- A abertura e os desenhos rodam em `lib/ascii/worker.ts`; sem Worker ou OffscreenCanvas, na thread principal.
- As fontes ficam na thread principal: o worker recebe os caracteres e os rótulos já desenhados, e os rótulos da esfera são desenhados fora dele.
