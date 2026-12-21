export type DiagramId = "screen" | "migration" | "hub" | "platform" | "idea";
export type Chapter = { period: string; title: string; text: string; tags: string[]; diagram: DiagramId; diagramLabel: string };
export type Project = { slug: string; title: string; year: string; summary: string; problem: string; built: string[]; role: string; stack: string[]; cover: string; coverAlt: string };

export const site = {
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://joaoevangelista.dev",
  name: "João Evangelista",
  role: "Desenvolvedor full-stack",
  email: "joaogabrielsevangelista@gmail.com",
  github: "https://github.com/joaogabriels",
  linkedin: "https://linkedin.com/in/joaogabrielse",
  resume: "/curriculo-joao-evangelista.pdf",
  base: "Belo Horizonte, MG",
  since: "2022",
  current: "Tech Lead · Pro Apps",
  areas: ["Front-end", "Back-end", "Infraestrutura"],
  summary:
    "Comecei no front-end em 2022. Hoje trabalho no sistema inteiro: a tela, as regras do negócio, as integrações e o servidor.",
};

export const chapters: Chapter[] = [
  {
    period: "mai 2022 – mar 2023 · GPM Tecnologia",
    title: "O começo",
    text: "Entrei como estagiário enquanto cursava Sistemas de Informação na PUC Minas. Fiz dashboards, chat em tempo real e checkout, parte disso na Witure, um produto da empresa.",
    tags: ["Next.js", "Mantine", "Checkout"],
    diagram: "screen",
    diagramLabel: "Tela de sistema com gráfico e balões de chat",
  },
  {
    period: "mar 2023 – dez 2024 · GPM Tecnologia",
    title: "Do estágio ao time",
    text: "Virei Analista de Sistemas Jr. Migrei o site principal de WordPress para Nuxt 3, trabalhei com rastreamento de eventos e e-commerce e mantive o Notificações Inteligentes, outro produto da casa.",
    tags: ["Nuxt 3", "Node.js", "Cypress"],
    diagram: "migration",
    diagramLabel: "Site antigo dando lugar a um site novo",
  },
  {
    period: "dez 2024 – mar 2026 · Pro Apps e Onfly",
    title: "Do front-end ao full-stack",
    text: "Fiz projetos de clientes na Pro Apps e segui para a Onfly. Entrei pelo front-end e fui promovido a full-stack construindo o Onfly Connect, que integra a plataforma a ERPs.",
    tags: ["Vue 3", "NestJS", "Fastify"],
    diagram: "hub",
    diagramLabel: "Núcleo ligado a vários conectores",
  },
  {
    period: "Desde abr 2026 · Pro Apps",
    title: "Tech Lead",
    text: "Voltei à Pro Apps para liderar a parte técnica sem parar de programar. Defino arquitetura, reviso código e falo com clientes em produtos com pagamentos, notas fiscais, rastreamento e WhatsApp.",
    tags: ["Laravel", "React", "NestJS"],
    diagram: "platform",
    diagramLabel: "Base única sustentando web, aplicativo, API e dados",
  },
  {
    period: "Próximo capítulo · Projetos freelance",
    title: "O seu projeto",
    text: "Quero trabalhar com quem tem um problema para resolver, do primeiro rascunho ao sistema no ar.",
    tags: ["Sites", "Sistemas", "Integrações"],
    diagram: "idea",
    diagramLabel: "Janela vazia com cursor, à espera de uma ideia",
  },
];

export const projects: Project[] = [
  {
    slug: "marketplace-veterinario",
    title: "Marketplace para clínicas e veterinários",
    year: "2026",
    summary: "Clínicas e profissionais precisavam se encontrar em um só lugar.",
    problem: "Clínicas e profissionais precisavam se encontrar em um só lugar.",
    built: [
      "App para clínicas e veterinários",
      "painel de administração e moderação",
      "API com login em duas etapas",
      "notificações no celular",
    ],
    role: "Desenvolvimento do app, do painel e da API, dentro da equipe da Pro Apps",
    stack: ["React Native", "React", "NestJS", "PostgreSQL", "Redis"],
    cover: "/projetos/marketplace-veterinario.webp",
    coverAlt: "Celular em vista explodida, com as camadas separadas",
  },
  {
    slug: "gestao-de-locadoras",
    title: "Gestão para locadoras de veículos",
    year: "2026",
    summary: "Um sistema antigo em PHP precisava ser substituído sem perder os dados da operação.",
    problem: "Um sistema antigo em PHP precisava ser substituído sem perder os dados da operação.",
    built: [
      "Migração do sistema e do banco",
      "contratos, cobranças e vistorias",
      "rastreamento de veículos",
      "dados separados por locadora",
    ],
    role: "Modelagem, arquitetura e desenvolvimento com outro desenvolvedor da Pro Apps",
    stack: ["Laravel", "React", "PostgreSQL", "Redis"],
    cover: "/projetos/gestao-de-locadoras.webp",
    coverAlt: "Carro ligado a contrato, cobrança e rastreador",
  },
  {
    slug: "operacao-crm-whatsapp",
    title: "Operação com CRM e WhatsApp",
    year: "2026",
    summary: "Vendas, suporte e atendimento ficavam espalhados em várias ferramentas.",
    problem: "Vendas, suporte e atendimento ficavam espalhados em várias ferramentas.",
    built: [
      "CRM e funil de vendas",
      "chamados com prazo",
      "atendimento por WhatsApp com vários atendentes",
      "filas com novas tentativas em caso de falha",
    ],
    role: "Responsabilidade técnica e desenvolvimento do atendimento, com a equipe da Pro Apps",
    stack: ["NestJS", "React", "PostgreSQL", "RabbitMQ"],
    cover: "/projetos/operacao-crm-whatsapp.webp",
    coverAlt: "Núcleo ligando suporte, CRM e WhatsApp",
  },
];
