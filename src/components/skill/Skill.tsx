import { useEffect, useRef, useState } from 'react';
import { stackLayers } from '../../data/stack';
import Reveal from '../reveal/Reveal';
import { stageInputs } from '../stage/bus';
import Step from '../step/Step';

const Skill = () => {
  const list = useRef<HTMLOListElement>(null);
  const [scrolled, setScrolled] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const active = hovered ?? scrolled;

  // A camada mais próxima do meio da tela acende; o mouse tem prioridade
  useEffect(() => {
    const update = () => {
      const rows = Array.from(list.current?.children ?? []);
      const middle = window.innerHeight * 0.52;
      const distances = rows.map((row) => {
        const rect = row.getBoundingClientRect();
        return Math.abs(rect.top + rect.height / 2 - middle);
      });
      setScrolled(distances.indexOf(Math.min(...distances)));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    stageInputs.layer = active;
  }, [active]);

  const rows = (
    <ol ref={list} onPointerLeave={() => setHovered(null)}>
      {stackLayers.map((layer, index) => (
        <li
          key={layer.id}
          onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(index)}
          className={`layer ${active === index ? 'is-active' : ''}`}
        >
          <h3 className="font-semibold">{layer.title}</h3>
          <p>
            <strong className="font-semibold text-fg">{layer.main.join(', ')}</strong>, {layer.others.join(', ')}
          </p>
        </li>
      ))}
    </ol>
  );

  return (
    <section aria-labelledby="stack-titulo">
      <Step scene="stack" id="stack" side="right" extra={rows}>
        <Reveal>
          <h2 id="stack-titulo" className="title">
            Minha stack em camadas.
          </h2>
        </Reveal>
      </Step>
    </section>
  );
};

export default Skill;
