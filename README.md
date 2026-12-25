# Portfólio de Rodrigo Santos Silva

[![GitHub followers](https://img.shields.io/github/followers/rudr1gu?style=social)](https://github.com/rudr1gu)
[![GitHub stars](https://img.shields.io/github/stars/rudr1gu?style=social)](https://github.com/rudr1gu)

Site no ar: [rudr1gu.vercel.app](https://rudr1gu.vercel.app)

Página única que conta minha evolução pelo scroll: da sustentação de sistemas em produção para uma mesa de projetos e,
agora, System Design. O mesmo conjunto de linhas se transforma a cada parada: tópico do Kafka, servidores, Arquitetura
Hexagonal, cluster Kubernetes, esteira de CI/CD e a arquitetura do projeto Conectados.

Duas paradas são interativas:

- **Kafka:** publique um evento e veja em qual partição ele cai. O cálculo é o do particionador padrão do Kafka
  (murmur2), conferido com os vetores de teste do projeto oficial.
- **Kubernetes:** mude o número de réplicas ou derrube um pod e veja o cluster criar outro. É uma simulação no
  navegador, sem servidor por trás.

## Tecnologias

- **React 18** e **TypeScript**
- **Vite 5**
- **Tailwind CSS 3**, com as cores definidas em variáveis CSS
- **Framer Motion** nas entradas de texto
- **Canvas 2D** no desenho, sem biblioteca 3D
- **Mona Sans** e **Monaspace Neon**, servidas pelo próprio site

## Como rodar

Requer Node.js 18 ou superior.

```bash
git clone https://github.com/rudr1gu/Portifolio.git
cd Portifolio
npm install
npm run dev
```

O site abre em `http://localhost:5173`.

| Comando           | O que faz                     |
| ----------------- | ----------------------------- |
| `npm run dev`     | Servidor de desenvolvimento   |
| `npm run build`   | Versão de produção em `dist/` |
| `npm run preview` | Abre a versão de produção     |
| `npm run lint`    | Verifica o código com ESLint  |

## Onde mudar o conteúdo

| Quero mudar                               | Arquivo                                        |
| ----------------------------------------- | ---------------------------------------------- |
| Nome, e-mail, links e skills da abertura  | `src/data/profile.ts`                          |
| Emprego atual e cursos                    | `src/data/career.ts`                           |
| Textos da experiência                     | `src/components/experience/Experience.tsx`     |
| Textos de Kafka, AWS, Hexagonal e CI/CD   | `src/components/highlights/Highlights.tsx`     |
| Textos e links do Conectados              | `src/data/architecture.ts`                     |
| Projetos                                  | `src/data/projects.ts` e `public/projetos/`    |
| Stack                                     | `src/data/stack.ts`                            |
| Cores                                     | `src/index.css` (`:root` e `data-light=claro`) |

O tempo de empresa, a marca de "hoje" nos cursos e o ano do rodapé são calculados pela data atual.

## Estrutura

```
src/
├── data/                  # Conteúdo do site
├── utils/
│   ├── dates.ts           # Datas e durações
│   └── kafka.ts           # Partição de uma chave, igual ao Kafka
└── components/
    ├── stage/             # Desenho de fundo
    │   ├── scenes.ts      # Roteiro: forma, ângulo e luz de cada cena
    │   ├── engine.ts      # Liga o scroll às cenas e desenha
    │   ├── segments.ts    # Conjunto de linhas usado por todas as formas
    │   ├── bus.ts         # Troca de dados entre a página e o desenho
    │   └── shapes/        # stream, system, hexagon, cluster, pipeline, services, layers, glyph
    ├── step/              # Uma parada da história
    ├── home/              # Abertura, com prévia das skills
    ├── experience/        # Sustentação e mesa de projetos
    ├── highlights/        # Hexagonal, Kafka, AWS e CI/CD, com as demonstrações
    ├── architecture/      # System Design: projeto Conectados
    ├── project/           # Outros projetos
    ├── skill/             # Stack
    ├── education/         # Formação
    └── contact/           # Contato
```

### Como o desenho acompanha o texto

Cada bloco de texto tem um `data-scene`. Quando ele chega ao centro da tela, a cena de mesmo nome em `scenes.ts` está
completa. Entre dois blocos, o motor mistura as duas cenas conforme a posição do scroll.

Para criar uma cena nova: adicione um item em `scenes.ts` e um `<Step scene="nome-da-cena">` na mesma ordem da página.
Cada forma pode usar até 520 linhas (`SEGMENTS`) e precisa desenhar sempre a mesma quantidade.

## Acessibilidade

- Com "reduzir movimento" ativo no sistema, o desenho troca de cena sem animação.
- O desenho é decorativo para leitores de tela. Tudo o que ele mostra também está no texto.
- Menu, links, slider, formulário e botões funcionam pelo teclado.

## Contato

- [LinkedIn](https://www.linkedin.com/in/rudr1gu)
- [GitHub](https://github.com/rudr1gu)
- [Instagram](https://instagram.com/rudr1gu)
