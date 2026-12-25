import { currentJob } from '../../data/career';
import { durationInMonths, formatDuration } from '../../utils/dates';
import Reveal from '../reveal/Reveal';
import Step from '../step/Step';

const Experience = () => (
  <section aria-labelledby="experiencia-titulo">
    <Step scene="sustentacao" id="experiencia">
      <Reveal>
        <h2 id="experiencia-titulo" className="title">
          Comecei mantendo sistemas no ar.
        </h2>
        <p className="mt-6">
          Entrei na Inmetrics em outubro de 2025, no projeto Santander Brasil. Na sustentação, eu investigava
          incidentes em produção: lia os logs, seguia o rastro no Grafana e no Dynatrace e buscava a causa.
        </p>
      </Reveal>
    </Step>
    <Step scene="mesa" id="mesa">
      <Reveal>
        <h2 className="title">Hoje construo em uma mesa de projetos.</h2>
        <p className="mt-6">
          Saí da sustentação e passei a desenvolver APIs REST e microsserviços em Java 17 e Spring Boot, da análise do
          requisito até a implantação.
        </p>
        <p className="note mt-5">
          {currentJob.role}, há {formatDuration(durationInMonths(currentJob.start))} na {currentJob.place}
        </p>
      </Reveal>
    </Step>
  </section>
);

export default Experience;
