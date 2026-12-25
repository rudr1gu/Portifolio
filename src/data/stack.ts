export interface StackLayer {
  id: string;
  title: string;
  /** Skills em evidência, mostradas com mais peso */
  main: string[];
  others: string[];
}

// De cima para baixo, na mesma ordem das placas do desenho (stage/shapes/layers.ts)
export const stackLayers: StackLayer[] = [
  { id: 'interface', title: 'Interface', main: ['Angular'], others: ['TypeScript', 'React', 'Tailwind'] },
  {
    id: 'servicos',
    title: 'Serviços',
    main: ['Java 17', 'Spring Boot', 'Microsserviços'],
    others: ['Spring Security', 'JPA', 'APIs REST', 'Arquitetura Hexagonal', 'Node.js'],
  },
  {
    id: 'dados',
    title: 'Eventos e dados',
    main: ['Kafka', 'Amazon MSK'],
    others: ['PostgreSQL', 'MySQL', 'MongoDB'],
  },
  { id: 'nuvem', title: 'Nuvem', main: ['AWS', 'Kubernetes', 'EKS'], others: ['OpenShift', 'Docker'] },
  {
    id: 'entrega',
    title: 'Entrega e observabilidade',
    main: ['GitHub Actions', 'Grafana', 'Dynatrace'],
    others: ['SonarQube', 'Fortify', 'Trivy', 'JUnit', 'Mockito'],
  },
];
