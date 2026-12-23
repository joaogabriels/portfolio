import type { PieceName } from "../lib/ascii/pieces.ts";

export type Entry = { title: string; text: string; tags: string[] };
export type Experience = Entry & { period: string; points: string[] };
// Print de tela com dados fictícios. phone: tela de celular, em pé.
export type Shot = { src: string; caption: string; phone?: boolean };
// Número medido no repositório ou nos registros do projeto, nunca estimado.
export type Metric = { value: string; label: string };
export type Project = {
  slug: string;
  title: string;
  year: string;
  summary: string;
  problem: string;
  built: string[];
  role: string;
  stack: string[];
  metrics: Metric[];
  shots: Shot[];
  cover: string;
  coverAlt: string;
  piece: PieceName;
};

export const site = {
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://www.joaoevangelista.dev", // com www: sem ele o domínio redireciona, e a canônica apontaria para um redirecionamento
  name: "João Evangelista",
  role: "Desenvolvedor full-stack",
  email: "joaogabrielsevangelista@gmail.com",
  github: "https://github.com/joaogabriels",
  linkedin: "https://linkedin.com/in/joaogabrielse",
  resume: "/curriculo-joao-evangelista.pdf",
  base: "Betim, MG",
  since: "2022",
  current: "Tech Lead · Pro Apps",
  areas: ["Front-end", "Back-end", "Infraestrutura"],
  // Para buscadores e assistentes de IA: título e descrição das páginas, e o que o JSON-LD diz que eu sei fazer.
  title: "Desenvolvedor full-stack em Betim e BH",
  description: "Desenvolvedor full-stack e Tech Lead em Betim, na Grande BH. Faço sistemas sob medida, sites, apps, integrações e agentes de IA para empresas de todo o Brasil.",
  serves: ["Betim", "Belo Horizonte", "Minas Gerais", "Brasil"],
  skills: ["Desenvolvimento de software", "Sistemas sob medida", "SaaS", "Agentes de IA", "Integrações", "React", "Next.js", "Vue", "React Native", "NestJS", "Laravel", "PostgreSQL"],
  employer: "Pro Apps",
  school: "PUC Minas",
  // Um rótulo por ponto da esfera do topo.
  orbit: ["Full-stack", "Betim, MG", "Na área desde 2022", "React, Next.js, Vue", "NestJS, Laravel", "PostgreSQL, Redis"],
  // Piadas que aparecem de vez em quando no rótulo em destaque da esfera (e em todos, depois de cinco cliques).
  // Memes primeiro; as referências a séries e filmes ficam no fim, que é a parte da lista que menos sai.
  orbitEgg: [
    "larper de sênior",
    "isso muda tudo",
    "na minha máquina funciona",
    "deploy na sexta",
    "é sobre isso",
    "farmando aura",
    "POV: funcionou de primeira",
    "sem tempo, irmão",
    "confia no processo",
    "that's what she said",
    "Dunder Mifflin, filial Betim",
    "gabagool",
    "o código deve fluir",
    "city of stars, e de bugs",
    "que o deploy esteja com você",
  ],
  summary:
    "Sou desenvolvedor full-stack e Tech Lead, de Betim, na Grande BH. Trabalho com produto web, mobile e SaaS desde 2022. Comecei no front-end e hoje pego o projeto inteiro, da modelagem até a infraestrutura.",
  // O que aparece digitado acima do nome, um de cada vez.
  roles: ["Desenvolvedor full-stack", "Agentes de IA", "Sistemas sob medida", "Apps e integrações"],
  about: [
    "Hoje lidero a parte técnica na Pro Apps. A gente faz plataformas pra clientes de áreas bem diferentes: locadora de veículos, clínica veterinária, contabilidade, operação com CRM e WhatsApp. Eu defino a arquitetura, reviso o código, falo direto com o cliente e continuo programando todo dia.",
    "Nos últimos projetos comecei a colocar agentes de IA pra atender e fazer pré-venda no WhatsApp. O modelo é só uma parte. O trabalho maior é o que fica em volta dele: guardar o contexto da conversa, definir o que o agente pode responder e passar pra uma pessoa quando precisa.",
  ],
  education: "Sistemas de Informação, PUC Minas (2026)",
  languages: "Português e inglês fluente",
  hobbies: "Música, leitura, esporte e jiu-jítsu",
};

export const experiences: Experience[] = [
  {
    period: "mai 2022 – mar 2023 · GPM Tecnologia",
    title: "Estagiário de desenvolvimento",
    text: "Meu primeiro emprego na área, em Betim. Parte desse tempo trabalhei na Witure, um produto da empresa.",
    points: [
      "Dashboards em Next.js com chat em tempo real e controle hierárquico de usuários",
      "Checkout renderizado no servidor, integrado a meios de pagamento",
      "Design system em Mantine, usado pelos produtos da casa",
    ],
    tags: ["Next.js", "React", "Mantine"],
  },
  {
    period: "mar 2023 – dez 2024 · GPM Tecnologia",
    title: "Analista de sistemas",
    text: "Aqui comecei a cuidar de aplicações inteiras, do código até a publicação, em Vue, Nuxt, React e Node.js.",
    points: [
      "Migração do site principal de WordPress para Nuxt 3, com foco em SEO e Core Web Vitals",
      "Pixel de rastreamento: captura de navegação e processamento de eventos em Node.js e funções serverless",
      "Carrinho, login e pagamentos da loja",
      "Pipelines de CI/CD, testes de ponta a ponta com Cypress e monitoramento",
    ],
    tags: ["Nuxt 3", "Node.js", "Cypress"],
  },
  {
    period: "dez 2024 – mar 2025 · Pro Apps",
    title: "Desenvolvedor de software",
    text: "Minha primeira passagem pela Pro Apps, que é uma fábrica de software. Trabalhei em projetos de clientes com Next.js e React.",
    points: [
      "Interfaces responsivas integradas às APIs e aos back-ends dos clientes",
      "Padronização da arquitetura de front-end e dos componentes reutilizáveis",
      "Correção de bugs e ganho de desempenho em sistemas já em produção",
    ],
    tags: ["Next.js", "React"],
  },
  {
    period: "mar 2025 – mar 2026 · Onfly",
    title: "Desenvolvedor full-stack",
    text: "Entrei como front-end no Onfly Connect, a plataforma que integra a Onfly com ERPs e que a empresa apresentou no ERP Summit 2026. Em 2026 fui promovido a full-stack.",
    points: [
      "Dashboards e fluxos interativos em Vue 3, Nuxt e PrimeVue, com tradução para vários idiomas",
      "APIs e fluxos de back-end em NestJS, Fastify e TypeORM",
      "Conectores que o próprio cliente configura, o que reduziu a implantação manual de integrações",
    ],
    tags: ["Vue 3", "NestJS", "Fastify"],
  },
  {
    period: "Desde abr 2026 · Pro Apps",
    title: "Tech Lead",
    text: "Voltei pra Pro Apps pra liderar a parte técnica. São plataformas SaaS pra várias empresas ao mesmo tempo. Algumas a gente começou do zero, outras eu assumi de times que já existiam.",
    points: [
      "Migração de um sistema legado em PHP para Laravel, Inertia e React, com modelagem do domínio e migração dos dados",
      "Financeiro com Asaas, Getnet e Pix: conciliação, divisão de pagamentos, comissões, estornos e régua de cobrança",
      "Emissão de NFS-e com assinatura digital e relatórios contábeis: razão, balancete, DRE e balanço",
      "Rastreamento em tempo real com Traccar: cercas virtuais, bloqueio remoto e alertas",
      "Agentes de IA pra atendimento e pré-venda no WhatsApp, com orquestração própria em cima dos modelos",
      "Monorepos com contratos compartilhados entre API, web e app; CI/CD, Docker e AWS",
      "Planejamento técnico, divisão das tarefas e acompanhamento das entregas da equipe",
    ],
    tags: ["Laravel", "NestJS", "React", "React Native", "PostgreSQL"],
  },
];

export const services: Entry[] = [
  {
    title: "Sistemas sob medida",
    text: "Painel, cadastro, permissão, cobrança e relatório, do jeito que a rotina da empresa pede. Eu cuido da modelagem, da interface, da API e da publicação.",
    tags: ["Laravel", "NestJS", "React", "PostgreSQL"],
  },
  {
    title: "Sites e aplicativos",
    text: "Site rápido e bem indexado, aplicação web e app pra celular. Faço da interface até a publicação.",
    tags: ["Next.js", "Nuxt", "React Native"],
  },
  {
    title: "Agentes de IA",
    text: "Agente que atende, qualifica e cobra pelo WhatsApp. Ele segue regras fixas, só usa ferramentas com entrada validada e chama uma pessoa quando o caso pede.",
    tags: ["Anthropic", "OpenAI", "WhatsApp"],
  },
  {
    title: "Integrações",
    text: "Ligo o sistema com meio de pagamento, nota fiscal, WhatsApp, ERP e rastreador. Sempre com fila e nova tentativa, pra quando alguma coisa falhar do outro lado.",
    tags: ["APIs", "Webhooks", "RabbitMQ"],
  },
  {
    title: "Sistemas que já existem",
    text: "Pego sistema que já está em uso pra corrigir, melhorar ou migrar, incluindo o banco de dados.",
    tags: ["PHP", "Laravel", "Migração de dados"],
  },
];

export const recommendations = [
  {
    name: "Danniel Magno Pereira",
    role: "Líder de Engenharia",
    relation: "Foi meu líder direto na Witure",
    text: [
      "Fui líder direto do João no Witure, onde ele foi o meu primeiro contratado. Ele entrou como estagiário de front-end e, mesmo assim, tinha um nível de autonomia absurdo.",
      "Eu delegava tarefas a ele com total confiança: sabia que sairiam com qualidade e no prazo. Ele é talentoso, dedicado e entregava tudo o que eu pedia.",
      "Um tempo depois, ele também passou pela Onfly, onde eu atuava, embora em times diferentes. Foi legal acompanhar a evolução dele até Tech Lead. Recomendo o João sem ressalvas para qualquer time que precise de alguém com autonomia, comprometimento e capacidade de entrega.",
    ],
  },
  {
    name: "Matheus Magalhães",
    role: "Desenvolvedor full-stack",
    relation: "Trabalhou na minha equipe",
    text: [
      "Bem dedicado, ótimo líder e bem didático. Aprendi muito com ele e tenho certeza que irá contribuir muito em qualquer empresa.",
      "Lidou bem em condições adversas em uma software house, trabalhando com tecnologias novas e mantendo contato de perto com os clientes ao mesmo tempo avaliando as entregas para manter uma boa qualidade.",
    ],
  },
];

const tela = (name: string) => `/projetos/telas/${name}.webp`;

export const projects: Project[] = [
  {
    slug: "marketplace-veterinario",
    title: "Medicina Pet",
    year: "2026",
    summary: "Marketplace que conecta clínicas a veterinários especialistas e plantonistas. Tem app, painel e API.",
    problem: "A clínica precisava achar o especialista, contratar e pagar em um lugar só, e com o registro profissional dele já conferido.",
    built: [
      "App para clínica, veterinário e tutor, com 84 telas",
      "Painel com validação de CRMV e especialidades, moderação, catálogo de preços, financeiro e auditoria",
      "API com 28 módulos, login em duas etapas e contratos de dados compartilhados com o app",
      "Filas, notificações no celular e atualização em tempo real",
    ],
    role: "Desenvolvi o app, o painel e a API, junto com a equipe da Pro Apps",
    stack: ["React Native", "Expo", "React", "NestJS", "PostgreSQL", "Redis", "BullMQ"],
    metrics: [
      { value: "3", label: "perfis no mesmo app: clínica, veterinário e tutor" },
      { value: "18", label: "especialidades veterinárias atendidas" },
      { value: "128", label: "serviços no catálogo" },
      { value: "163", label: "faixas de preço, calculadas pelo peso do animal" },
    ],
    shots: [
      { src: tela("vet-app-clinica"), caption: "Início da clínica no app", phone: true },
      { src: tela("vet-app-busca"), caption: "No app, a clínica busca o especialista", phone: true },
      { src: tela("vet-painel"), caption: "Painel: receita, repasses e volume do período" },
      { src: tela("vet-validacao"), caption: "Fila de validação de CRMV" },
      { src: tela("vet-catalogo"), caption: "Catálogo de serviços e preços, com versões" },
    ],
    cover: "/projetos/marketplace-veterinario.webp",
    coverAlt: "Celular em vista explodida, com as camadas separadas",
    piece: "phone",
  },
  {
    slug: "gestao-de-locadoras",
    title: "Ilocar",
    year: "2026",
    summary: "Sistema pra locadoras que alugam carro pra motorista de aplicativo: contratos, cobranças, vistorias e rastreamento da frota.",
    problem: "O sistema antigo, em PHP e MySQL, tinha que ser trocado sem parar as locadoras e sem perder o histórico de contratos e cobranças.",
    built: [
      "Migração feita em cima de uma cópia do banco antigo, sem encostar na produção. Cada carga roda duas vezes e as contagens têm que bater",
      "Contratos, cobranças com multa e juros, vistorias e manutenção",
      "Mapa da frota em tempo real, com cercas virtuais e trajeto",
      "Pagamentos, nota fiscal de serviço, WhatsApp e consulta de multas",
      "Uma instalação para várias locadoras, com dados e permissões separados",
    ],
    role: "Modelagem, arquitetura e liderança técnica, com a equipe da Pro Apps",
    stack: ["Laravel", "Inertia", "React", "PostgreSQL", "Redis", "Traccar", "MapLibre"],
    metrics: [
      { value: "+220 mil", label: "parcelas de cobrança gerenciadas" },
      { value: "+390 mil", label: "diárias de locação processadas" },
      { value: "+1.600", label: "contratos de locação, de 574 veículos" },
      { value: "+2.400", label: "multas de trânsito controladas" },
    ],
    shots: [
      { src: tela("loc-mapa"), caption: "Mapa da frota, com rastreadores e cercas" },
      { src: tela("loc-veiculo"), caption: "Veículo no mapa: motorista, velocidade, cercas e trajeto" },
      { src: tela("loc-painel"), caption: "Painel da locadora: receita, inadimplência e ocupação" },
      { src: tela("loc-financeiro"), caption: "Contas a receber, com multa e juros" },
    ],
    cover: "/projetos/gestao-de-locadoras.webp",
    coverAlt: "Carro ligado a contrato, cobrança e rastreador",
    piece: "car",
  },
  {
    slug: "operacao-crm-whatsapp",
    title: "Operação com CRM e WhatsApp",
    year: "2026",
    summary: "Vendas, chamados, atendimento por WhatsApp e automações em um sistema só, no lugar de cinco ferramentas.",
    problem: "Vendas, suporte e atendimento ficavam espalhados em ferramentas que não conversavam entre si. Toda passagem de um setor pro outro era feita na mão.",
    built: [
      "CRM com funil, propostas e painéis por área",
      "Chamados com prazo de atendimento e alerta de atraso",
      "WhatsApp com vários atendentes, transferência e nota interna",
      "Motor de automação entre setores",
      "Importação do histórico das ferramentas antigas",
      "Filas com novas tentativas em caso de falha",
    ],
    role: "Responsável técnico e desenvolvedor da parte de atendimento, com a equipe da Pro Apps",
    stack: ["NestJS", "React", "PostgreSQL", "RabbitMQ", "PWA"],
    metrics: [
      { value: "+3 milhões", label: "de mensagens de WhatsApp" },
      { value: "+105 mil", label: "conversas de atendimento" },
      { value: "+2.200", label: "tarefas e chamados gerenciados" },
      { value: "5", label: "ferramentas substituídas por um sistema" },
    ],
    shots: [
      { src: tela("crm-funil"), caption: "Funil de vendas" },
      { src: tela("crm-automacao"), caption: "Automação: quando o prazo estoura, avisa os responsáveis" },
      { src: tela("crm-automacoes"), caption: "Regras de automação entre setores" },
      { src: tela("crm-atendimento"), caption: "Atendimento por WhatsApp, com o cliente e o negócio ao lado" },
      { src: tela("crm-chamados"), caption: "Chamados com prazo de atendimento" },
      { src: tela("crm-painel"), caption: "Painel executivo" },
    ],
    cover: "/projetos/operacao-crm-whatsapp.webp",
    coverAlt: "Núcleo ligando suporte, CRM e WhatsApp",
    piece: "hub",
  },
];

export const agents = {
  title: "Agentes de IA em produção",
  intro: "Desenvolvo agentes de IA de ponta a ponta: harness, tool calling, RAG, guardrails e evals. Tenho agentes rodando em produção em mais de um produto, atendendo, qualificando e cobrando pelo WhatsApp.",
  // O que eu construo em um agente, e não o que o produto do cliente faz.
  steps: [
    {
      title: "Harness próprio",
      text: "Escrevo o laço do agente à mão: chamada ao modelo, execução das ferramentas, limite de respostas e de tempo por turno.",
    },
    {
      title: "Tool calling",
      text: "O modelo só age por ferramentas com entrada validada. Hoje são seis, como consultar parcelas, mandar link de pagamento e anotar no CRM.",
    },
    {
      title: "RAG e contexto",
      text: "O agente responde em cima da base de conhecimento da empresa e guarda o contexto da conversa entre uma mensagem e outra.",
    },
    {
      title: "Guardrails e handoff",
      text: "Regras de segurança fixas no código. Se o caso pede negociação, o agente não promete nada e passa pra uma pessoa, com o resumo da conversa.",
    },
    {
      title: "Evals e observabilidade",
      text: "129 casos de teste só do agente. Cada execução registra tokens, latência e as ferramentas chamadas.",
    },
  ],
  how: [
    "Anthropic ou API compatível com OpenAI, e troco de um pro outro sem mexer no agente",
    "Prompt, tom de voz e base de conhecimento a empresa edita no painel, sem programador",
  ],
};
