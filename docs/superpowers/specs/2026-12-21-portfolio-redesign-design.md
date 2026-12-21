# Redesign do portfólio: documento de design

Status: aprovado por João em 2026-12-21, com as respostas dele incorporadas. Este repositório é público: nomes de clientes, dados internos e informações pessoais não publicadas não entram aqui.

## Intenção

João vai começar a oferecer projetos como freelancer. O portfólio precisa atrair clientes em potencial, inclusive não técnicos, e levá-los a iniciar uma conversa. O site atual está desatualizado, tem o link de email quebrado e não mostra projetos.

## Objetivos

- Reproduzir fielmente o design feito por João no Claude Design.
- Apresentar trajetória e projetos atuais, só com fatos confirmados.
- Carregar rápido em celular e ser legível por buscadores e assistentes de IA.

## Fora do escopo

Blog, CMS, formulário com backend, analytics, versão em inglês, modo escuro e Three.js.

## O que faria isto fracassar

- Reinterpretar o design. Dois protótipos com outro topo (camadas isométricas; cachorro, carro e casa em ASCII) foram rejeitados. A esfera fica.
- Parecer página genérica de SaaS: duas colunas no topo, ilustração isométrica, grade de cartões com ícones.
- Inventar métricas, depoimentos, clientes ou experiências.

## Fonte visual

O arquivo `project/Main.dc.html` do [canvas do Claude Design](https://claude.ai/code/artifact/53a4e795-e4b2-443c-9332-c39e17a696dc) é a referência. Valores de cor, tipografia, espaçamento, raio, sombra e tempo de animação vêm dele. Em conflito entre este texto e o canvas sobre aparência, vale o canvas, exceto nas adaptações listadas abaixo.

- Fundo `#f5fbff` com gradiente radial azul e granulado; texto `#05263d` e `#345c79`; azuis `#0e96f9` e `#0069b4`.
- Archivo para texto; JetBrains Mono para os caracteres ASCII.
- Títulos grandes, peso 500, com marca-texto azul nas palavras-chave.

## Abordagens consideradas

1. **Portar o design para React, Tailwind e shadcn, mantendo os desenhos em canvas 2D (escolhida).** Fiel e leve; exige separar o código de desenho do código de página.
2. **Embutir o HTML exportado.** Mais rápido, mas ruim para manutenção, acessibilidade e indexação.
3. **Refazer a esfera em Three.js.** Acrescenta cerca de 135 KB gzip sem ganho visual, pois a esfera já funciona em canvas 2D.

## Página inicial, na ordem

1. **Abertura:** chuva de caracteres com "CARREGANDO". Aparece uma vez por sessão, termina com clique, tecla ou rolagem, e não aparece com movimento reduzido. O conteúdo já está no HTML por baixo; uma falha de JavaScript nunca pode deixá-lo coberto.
2. **Cabeçalho:** marca, Trajetória, Projetos e "Vamos conversar".
3. **Topo:** "Olá, eu sou João Evangelista.", função, dois botões e a esfera. Ao rolar, ela se abre em facetas. Os rótulos da esfera são Front-end, Back-end e Infraestrutura.
4. **01, Trajetória:** frase de atuação, resumo e os dados Base, Na área desde e Hoje. "Projetos: quantidade" sai, porque não há número confirmado.
5. **Cinco capítulos** com numeral ASCII e diagrama, animados pela rolagem:
   1. 2022–2023: estágio na GPM Tecnologia, com trabalho na Witure, produto da empresa.
   2. 2023–2024: Analista de Sistemas Jr. na GPM Tecnologia, incluindo o Notificações Inteligentes, outro produto da empresa.
   3. 2024–2026: primeira passagem pela Pro Apps e depois Onfly, também como funcionário, onde entrou como Front-end Jr. III e foi promovido a Full-stack Jr. III.
   4. 2026: Tech Lead na Pro Apps.
   5. Próximo capítulo: projetos como freelancer.
   João não tem fotos. No espaço delas entra um diagrama em ASCII sobre o mesmo painel azul arredondado, com a mesma animação de revelação do canvas:
   1. Uma tela com gráfico e balões de chat.
   2. Um site antigo dando lugar a um novo.
   3. Um núcleo ligado a vários conectores.
   4. Uma base que sustenta web, app, API e dados.
   5. Uma janela vazia com cursor, à espera da ideia do cliente.
6. **02, Provas:** GitHub, LinkedIn, currículo e três projetos. O bloco de depoimento só entra quando existir um depoimento real autorizado.
7. **03, Contato:** "Tem um projeto em mente?" com `mailto:` correto e o endereço visível.
8. **Rodapé:** links e o monumento da Praça Milton Campos, em Betim, em ASCII.

## Projetos

Uma página estática por projeto em `/projetos/[slug]`, com problema, o que foi construído, papel de João, tecnologias e chamada para contato. Sem nome, logo, captura ou dado de cliente até haver autorização.

| Projeto | Desenho da capa | Observação |
|---|---|---|
| Marketplace para clínicas e veterinários | Celular em vista explodida | App, painel e API |
| Gestão para locadoras de veículos | Carro ligado a contrato, cobrança e rastreador | Dizer que foi trabalho em equipe |
| Operação com atendimento, CRM e WhatsApp | Central que une os canais | Projeto recente; descrever só o que existe |

As capas são desenhos técnicos convertidos para o mesmo ASCII azul do design, gerados como imagem estática durante o desenvolvimento. João aprova a primeira antes das outras.

- Os três foram feitos na Pro Apps, em equipe. O texto diz isso e separa a contribuição de João do resultado do time.
- Nicho e funcionalidades gerais podem ser descritos. Nome, números internos, detalhes de segurança e integrações que identifiquem o cliente não.
- O canvas não define a página de projeto. Antes de construir as três, João aprova uma, feita com os elementos já existentes no design: marca-texto, tipografia, etiquetas e capa ASCII.

## Textos

O agente redige a partir do perfil profissional mantido por João no projeto local de candidaturas e do código dos projetos. João aprova antes da publicação. Sem fonte, a informação não entra; a etiqueta "[Resultado]" sai quando não houver resultado confirmado. O perfil e os repositórios de clientes são apenas lidos, e nada sensível deles é copiado para cá.

- Função: Desenvolvedor Full-stack.
- Áreas: front-end, back-end e infraestrutura.
- Base: Belo Horizonte, MG. O monumento de Betim no rodapé é uma referência pessoal e continua.
- Email: o mesmo endereço já exibido no site, com o link corrigido.

## Página de Interesses

Entra em uma segunda entrega, em `/interesses`, porque todo o conteúdo ainda é placeholder. A página inicial do canvas não tem link para ela. Não publicar versão vazia.

## Construção

- Next.js 16 e React 19 estáveis, Tailwind 4 e shadcn inicializado. A atualização do Next vem primeiro: a versão 15.1.6 é afetada pela CVE-2025-66478.
- shadcn para botões e etiquetas, com os tokens do design. Não criar componentes sem uso.
- Textos e dados em um único arquivo tipado, usado pela página e pelos dados estruturados.
- Páginas em Server Components. Os desenhos ASCII ficam em módulos TypeScript sem React, com partes comuns compartilhadas e um componente cliente pequeno para montá-los.
- GSAP com ScrollTrigger substitui o cálculo manual de rolagem do topo e dos capítulos. Carrega depois do conteúdo.
- O granulado vira uma textura pequena repetida, em vez de um filtro SVG sobre a página inteira.
- Canvas pausa fora da tela e com a aba oculta.

### Uso das referências

- **impeccable** e **unslop:** auditoria e revisão. Não podem mudar composição, cores ou tipografia aprovadas; sugestões assim voltam para João.
- **dimensional-drawing:** método para compor os desenhos técnicos das capas.
- **spectral.js:** só se faltar algum tom intermediário; uso no desenvolvimento, sem ir ao navegador.
- **ascii.rest:** referência visual.
- **Vibe Coding Toolkit:** adoção enxuta, com `PRODUCT.md`, `AGENTS.md`, `CLAUDE.md`, `docs/design.md` e `docs/setup.md`. Este último registra o que foi dispensado e por quê.

## Adaptações permitidas em relação ao canvas

- Celular: cabeçalho em uma linha, textos e canvas redimensionados, capítulos sem fixação na tela.
- Movimento reduzido: sem abertura, esfera parada e capítulos já visíveis.
- Botão discreto para pausar as animações contínuas, exigência de acessibilidade.
- Contraste corrigido onde ficar abaixo de WCAG AA.

## Busca e assistentes de IA

- Todo o texto no HTML do servidor, em `pt-BR`, com título, descrição, URL canônica e imagem de compartilhamento por página.
- JSON-LD com `Person`, `WebSite` e `Service`, igual ao que está visível.
- `sitemap.xml` e `robots.txt` liberando buscadores e os robôs de busca da OpenAI, Anthropic e Perplexity. Robôs de treinamento também ficam liberados.
- Sem `llms.txt`: não há evidência de benefício. Citação por IA não é garantida.
- O domínio vem de uma única configuração. `joaoevangelista.dev` não resolvia em 2026-12-21 e precisa estar ativo antes da indexação.

## Critérios de aceite

- João compara cada seção com o canvas, lado a lado, em 1440 px e 390 px, e aprova.
- Lighthouse móvel no build de produção: desempenho ≥ 90, acessibilidade, boas práticas e SEO ≥ 95; LCP < 2,5 s e CLS < 0,1.
- Texto completo presente sem JavaScript.
- Navegação por teclado, zoom de 200%, movimento reduzido e larguras de 360, 768 e 1440 px sem quebra.
- Lint, tipos e build passam; links e `mailto:` funcionam; nenhum placeholder publicado.

## Execução

Opus planeja e revisa; Sonnet 5.6 implementa. Ordem: base e segurança; página estática fiel; desenhos ASCII e rolagem; projetos; busca; verificação. O trabalho fica em uma branch e nada é publicado sem autorização de João.

## Currículo

O PDF sai do currículo base de João no projeto local de candidaturas, sem o telefone, porque o repositório e o site são públicos. O link antigo do OneDrive sai.

## Pendências que dependem de João

- Domínio ativo antes da indexação.
- Aprovação visual do primeiro diagrama, da primeira capa e da primeira página de projeto.
