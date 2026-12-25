import { motion } from 'framer-motion';
import { profile } from '../../data/profile';
import { stageInputs } from '../stage/bus';

const [firstName, ...lastNames] = profile.name.split(' ');

const preview = (scene: string | null) => {
  stageInputs.preview = scene;
};

/** Passar o mouse em uma skill remonta o desenho; o clique leva até ela */
const Highlights = () => (
  <ul className="highlights" onPointerLeave={() => preview(null)}>
    {profile.highlights.map((item) => (
      <li key={item.href}>
        <a
          href={item.href}
          onPointerEnter={(event) => event.pointerType === 'mouse' && preview(item.scene)}
          onFocus={(event) => event.currentTarget.matches(':focus-visible') && preview(item.scene)}
          onBlur={() => preview(null)}
          onClick={() => preview(null)}
        >
          {item.label}
        </a>
      </li>
    ))}
  </ul>
);

const Home = () => (
  <section id="inicio" data-scene="inicio" className="home">
    <h1 className="name">
      <span className="block">{firstName}</span>
      <span className="block">{lastNames.join(' ')}</span>
    </h1>
    <motion.div
      className="home-text"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.5, ease: [0.2, 0.7, 0.2, 1] }}
    >
      <div>
        <p className="subtitle lg:whitespace-nowrap">Backend Java com Kafka e AWS.</p>
        <p className="mt-4 text-muted">
          Sou engenheiro de software na Inmetrics, em uma mesa de projetos do Santander Brasil. Meu foco de evolução é
          System Design.
        </p>
        <p className="mt-3 flex flex-wrap gap-x-7">
          <a className="link" href={profile.links.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a className="link" href={profile.links.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a className="link" href="#contato">
            Falar comigo
          </a>
        </p>
      </div>
      <Highlights />
    </motion.div>
    <a href="#experiencia" className="scroll-cue note">
      Role para seguir a história
      <span aria-hidden="true" className="scroll-cue-line" />
    </a>
  </section>
);

export default Home;
