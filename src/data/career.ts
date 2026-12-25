export interface Period {
  id: string;
  place: string;
  role: string;
  kind: 'estudo' | 'trabalho';
  /** Formato AAAA-MM */
  start: string;
  /** Formato AAAA-MM. Sem data final = até hoje. */
  end?: string;
}

export const currentJob: Period = {
  id: 'inmetrics',
  place: 'Inmetrics',
  role: 'Analista de Engenharia de Software Jr',
  kind: 'trabalho',
  start: '2025-10',
};

export const schedule: Period[] = [
  {
    id: 'etec',
    place: 'ETEC',
    role: 'Técnico em Desenvolvimento de Sistemas',
    kind: 'estudo',
    start: '2023-07',
    end: '2024-11',
  },
  {
    id: 'generation',
    place: 'Generation Brasil',
    role: 'Bootcamp Java Full Stack',
    kind: 'estudo',
    start: '2024-10',
    end: '2025-02',
  },
  {
    id: 'anhanguera',
    place: 'Anhanguera',
    role: 'Tecnólogo em Análise e Desenvolvimento de Sistemas',
    kind: 'estudo',
    start: '2025-02',
    end: '2027-06',
  },
  currentJob,
];
