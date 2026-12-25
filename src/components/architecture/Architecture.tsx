import { architectureLinks, flowSteps, versions } from '../../data/architecture';
import Reveal from '../reveal/Reveal';
import Step from '../step/Step';

const withCode = (text: string) =>
  text.split('`').map((part, i) =>
    i % 2 ? (
      <code key={i} className="code">
        {part}
      </code>
    ) : (
      part
    ),
  );

const Architecture = () => (
  <section aria-labelledby="system-design-titulo">
    <Step scene="arquitetura" id="system-design">
      <Reveal>
        <h2 id="system-design-titulo" className="title">
          Meu próximo passo é System Design.
        </h2>
        <p className="mt-6">
          Pratico no Conectados, uma rede em que alunos tiram dúvidas uns dos outros e ganham pontos por ajudar. Ele
          nasceu em um hackathon, e a cada etapa da carreira eu redesenho a arquitetura.
        </p>
        <ol className="mt-7 space-y-2">
          {versions.map((version) => (
            <li key={version.year} className="flex items-baseline gap-5">
              <span className="note shrink-0 text-accent">{version.year}</span>
              {version.text}
            </li>
          ))}
        </ol>
      </Reveal>
    </Step>
    {flowSteps.map((step) => (
      <Step key={step.scene} scene={step.scene} short>
        <Reveal>
          <h3 className="subtitle">{step.title}</h3>
          <p className="mt-4">{withCode(step.text)}</p>
        </Reveal>
      </Step>
    ))}
    <Step scene="arquitetura-codigo" short>
      <Reveal>
        <h3 className="subtitle">Do diagrama para o código.</h3>
        <p className="mt-4">
          A arquitetura está documentada em C4. O primeiro serviço, de usuários, já tem código: Java 21, Spring Boot 4,
          arquitetura hexagonal e testes automatizados.
        </p>
        <p className="mt-3 flex flex-wrap gap-x-7">
          {architectureLinks.map((link) => (
            <a key={link.href} className="link" href={link.href} target="_blank" rel="noreferrer">
              {link.label}
            </a>
          ))}
        </p>
      </Reveal>
    </Step>
  </section>
);

export default Architecture;
