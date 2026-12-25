import { useEffect, useState } from 'react';
import { profile } from '../../data/profile';
import { partitionFor } from '../../utils/kafka';
import Reveal from '../reveal/Reveal';
import { stageInputs } from '../stage/bus';
import Step from '../step/Step';

/** O contato também vira um evento no tópico do desenho */
const announce = () => stageInputs.events.push({ key: 'contato', partition: partitionFor('contato') });

const Contact = () => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2500);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    announce();
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <section aria-labelledby="contato-titulo">
      <Step scene="contato" id="contato">
        <Reveal>
          <h2 id="contato-titulo" className="title">
            Vamos conversar?
          </h2>
          <p className="mt-6">Estou sempre interessado em novos projetos e oportunidades de colaboração.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={`mailto:${profile.email}`} onClick={announce} className="button button-main">
              Enviar e-mail
            </a>
            <button type="button" onClick={copy} className="button">
              <span aria-live="polite">{copied ? 'E-mail copiado' : 'Copiar e-mail'}</span>
            </button>
          </div>
          <p className="note mt-4">{profile.email}</p>
          <p className="mt-4 flex flex-wrap gap-x-7">
            <a className="link" href={profile.links.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <a className="link" href={profile.links.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
          </p>
        </Reveal>
      </Step>
    </section>
  );
};

export default Contact;
