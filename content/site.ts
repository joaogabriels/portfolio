export type Entry = { title: string; text: string; tags: string[] };
export type Experience = Entry & { period: string };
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
    "Sou desenvolvedor full-stack e trabalho com produtos digitais desde 2022. Comecei pelo front-end e hoje cuido também das regras de negócio, das integrações e do servidor.",
};

export const experiences: Experience[] = [
  {
    period: "mai 2022 – mar 2023 · GPM Tecnologia",
    title: "Estagiário de desenvolvimento",
    text: "Desenvolvi dashboards, chat em tempo real e checkout em Next.js, com integração a meios de pagamento. Também ajudei a construir o design system em Mantine. Parte desse trabalho foi na Witure, produto da empresa.",
    tags: ["Next.js", "React", "Mantine"],
  },
  {
    period: "mar 2023 – dez 2024 · GPM Tecnologia",
    title: "Analista de sistemas",
    text: "Migrei o site principal de WordPress para Nuxt 3, com foco em SEO e desempenho. Criei o rastreamento de navegação e eventos em Node.js, desenvolvi carrinho e checkout e mantive o Notificações Inteligentes, outro produto da casa.",
    tags: ["Nuxt 3", "Node.js", "Cypress"],
  },
  {
    period: "dez 2024 – mar 2025 · Pro Apps",
    title: "Desenvolvedor de software",
    text: "Desenvolvi projetos para clientes com Next.js e React, integrando as telas às APIs. Padronizei componentes, corrigi bugs e melhorei o desempenho de sistemas em produção.",
    tags: ["Next.js", "React"],
  },
  {
    period: "mar 2025 – mar 2026 · Onfly",
    title: "Desenvolvedor full-stack",
    text: "Entrei como front-end e trabalhei no Onfly Connect, que integra a Onfly a ERPs: primeiro nas telas em Vue, depois nas APIs em NestJS e Fastify. Fui promovido a full-stack em 2026.",
    tags: ["Vue 3", "NestJS", "Fastify"],
  },
  {
    period: "Desde abr 2026 · Pro Apps",
    title: "Tech Lead",
    text: "Defino arquitetura, reviso código, falo com clientes e continuo programando. São plataformas com pagamentos, notas fiscais, rastreamento de veículos e atendimento por WhatsApp. Algumas começaram do zero, outras assumi de times existentes.",
    tags: ["Laravel", "NestJS", "React"],
  },
];

export const services: Entry[] = [
  {
    title: "Sistemas sob medida",
    text: "Painéis, cadastros, permissões, cobrança e relatórios para a rotina da empresa. Cuido da modelagem, da interface, da API e da publicação.",
    tags: ["Laravel", "NestJS", "React", "PostgreSQL"],
  },
  {
    title: "Sites e aplicativos",
    text: "Sites rápidos e bem indexados, aplicações web e apps para celular, da interface à publicação.",
    tags: ["Next.js", "Nuxt", "React Native"],
  },
  {
    title: "Integrações",
    text: "Conexão com meios de pagamento, notas fiscais, WhatsApp, ERPs e rastreadores, com filas e novas tentativas quando algo falha.",
    tags: ["APIs", "Webhooks", "RabbitMQ"],
  },
  {
    title: "Sistemas que já existem",
    text: "Assumo, corrijo ou migro sistemas em uso, incluindo o banco de dados.",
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

export const projects: Project[] = [
  {
    slug: "marketplace-veterinario",
    title: "Marketplace para clínicas e veterinários",
    year: "2026",
    summary: "App, painel e API que conectam clínicas a veterinários.",
    problem: "Clínicas e profissionais precisavam se encontrar em um só lugar.",
    built: [
      "App para clínicas e veterinários",
      "Painel de administração e moderação",
      "API com login em duas etapas",
      "Notificações no celular",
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
    summary: "Sistema novo para contratos, cobranças, vistorias e rastreamento da frota.",
    problem: "Um sistema antigo em PHP precisava ser substituído sem perder os dados da operação.",
    built: [
      "Migração do sistema e do banco",
      "Contratos, cobranças e vistorias",
      "Rastreamento de veículos",
      "Dados separados por locadora",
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
    summary: "Vendas, chamados e WhatsApp em um só sistema.",
    problem: "Vendas, suporte e atendimento ficavam espalhados em várias ferramentas.",
    built: [
      "CRM e funil de vendas",
      "Chamados com prazo",
      "Atendimento por WhatsApp com vários atendentes",
      "Filas com novas tentativas em caso de falha",
    ],
    role: "Responsabilidade técnica e desenvolvimento do atendimento, com a equipe da Pro Apps",
    stack: ["NestJS", "React", "PostgreSQL", "RabbitMQ"],
    cover: "/projetos/operacao-crm-whatsapp.webp",
    coverAlt: "Núcleo ligando suporte, CRM e WhatsApp",
  },
];
