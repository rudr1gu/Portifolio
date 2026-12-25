import Reveal from '../reveal/Reveal';
import Step from '../step/Step';
import Schedule from './schedule/Schedule';

const Education = () => (
  <section aria-labelledby="formacao-titulo">
    <Step scene="formacao" id="formacao" extra={<Schedule />}>
      <Reveal>
        <h2 id="formacao-titulo" className="title lg:w-[38rem]">
          Um curso emendou no outro.
        </h2>
        <p className="mt-6">
          A ETEC me apresentou à tecnologia em 2023. De lá para cá, não fiquei um mês sem estudar.
        </p>
      </Reveal>
    </Step>
  </section>
);

export default Education;
