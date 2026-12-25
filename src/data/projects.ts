export interface Project {
  id: string;
  title: string;
  description: string;
  stack: string[];
  image: string;
  imageAlt: string;
  links: { label: string; href: string }[];
}

export const projects: Project[] = [
  {
    id: 'furia',
    title: 'Furia Fans',
    description:
      'Rede social para a torcida da FURIA, com feed, eventos e perfis. A API em Spring Boot usa login com JWT e roda em PostgreSQL.',
    stack: ['Java 17', 'Spring Boot', 'Spring Security', 'PostgreSQL', 'React', 'TypeScript'],
    image: '/projetos/furia-fans.webp',
    imageAlt: 'Página inicial do Furia Fans, com destaque de fã, última postagem e próximo evento',
    links: [
      { label: 'Site', href: 'https://furia-fans.vercel.app' },
      { label: 'API', href: 'https://github.com/rudr1gu/api-dashboard-furia' },
      { label: 'Front', href: 'https://github.com/rudr1gu/furia-fans-projeto' },
    ],
  },
  {
    id: 'aikifome',
    title: 'AikiFome',
    description:
      'Delivery feito por uma equipe de 7 pessoas no projeto final do bootcamp da Generation Brasil, com Scrum e prazo curto.',
    stack: ['Java', 'Spring Boot', 'JUnit', 'Swagger', 'React', 'Tailwind'],
    image: '/projetos/aikifome.webp',
    imageAlt: 'Página inicial do AikiFome, com chamada para pedir comida',
    links: [
      { label: 'Site', href: 'https://aikfome.vercel.app' },
      { label: 'API', href: 'https://github.com/1portodosporum/ProjetoDelivery' },
      { label: 'Front', href: 'https://github.com/1portodosporum/FrontendProjetoDelivery' },
    ],
  },
  {
    id: 'gym',
    title: 'Gym Tracker',
    description:
      'Registro de treino com carga e repetições por exercício. O progresso fica salvo no navegador e o treino concluído sai em PDF.',
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind'],
    image: '/projetos/gym-tracker.webp',
    imageAlt: 'Painel do Gym Tracker com o resumo da semana e a lista de treinos',
    links: [
      { label: 'Site', href: 'https://gym-rudr1gu-project.vercel.app' },
      { label: 'Código', href: 'https://github.com/rudr1gu/gym-project' },
    ],
  },
  {
    id: 'blog',
    title: 'Blog Pessoal',
    description:
      'API do bootcamp em Spring Boot, com autenticação pelo Spring Security, documentação em Swagger e testes em JUnit.',
    stack: ['Java', 'Spring Boot', 'Spring Security', 'JUnit', 'Swagger', 'React'],
    image: '/projetos/blog-pessoal.webp',
    imageAlt: 'Tela de entrada do Blog Pessoal',
    links: [
      { label: 'Site', href: 'https://blog-pessoal-react-cyan.vercel.app' },
      { label: 'API', href: 'https://github.com/rudr1gu/BlogPessoal_Generation' },
      { label: 'Front', href: 'https://github.com/rudr1gu/BlogPessoal-React' },
    ],
  },
];
