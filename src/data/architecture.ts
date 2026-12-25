export const versions = [
  { year: '2024', text: 'Fórum em Angular com API em AdonisJS' },
  { year: '2025', text: 'API reescrita em Java com Spring Boot' },
  { year: '2026', text: 'Microsserviços com Kafka, documentados em C4' },
];

export interface FlowStep {
  scene: string;
  title: string;
  /** Trechos entre crases viram código */
  text: string;
}

// Decisões documentadas em github.com/rudr1gu/rede-conectados (docs/architecture e services/*)
export const flowSteps: FlowStep[] = [
  {
    scene: 'fluxo-1',
    title: 'Uma porta de entrada.',
    text: 'Um aluno responde uma dúvida. O front em Angular chama o API Gateway, que valida o JWT e encaminha para o Forum Service.',
  },
  {
    scene: 'fluxo-2',
    title: 'Evento no lugar de espera.',
    text: 'O fórum grava a resposta no MongoDB, publica `answer.created` no Kafka e segue em frente.',
  },
  {
    scene: 'fluxo-3',
    title: 'Serviços desacoplados.',
    text: 'O Ranking Service consome o evento e calcula os pontos. Se ele parar, o fórum continua respondendo.',
  },
  {
    scene: 'fluxo-4',
    title: 'Cache para a leitura.',
    text: 'A pontuação fica no Redis, de onde o ranking é lido sem passar pelo banco do fórum.',
  },
];

export const architectureLinks = [
  { label: 'Ver a arquitetura', href: 'https://github.com/rudr1gu/rede-conectados' },
  { label: 'Ver o serviço de usuários', href: 'https://github.com/rudr1gu/user-conectados' },
  { label: 'Abrir a versão de 2024', href: 'https://rede-conectados.vercel.app' },
];
