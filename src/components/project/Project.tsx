import { useEffect, useRef, useState } from 'react';
import { profile } from '../../data/profile';
import { projects } from '../../data/projects';
import Reveal from '../reveal/Reveal';

const Project = () => {
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLElement | null)[]>([]);

  // O projeto que cruza o meio da tela define a imagem fixa ao lado
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    items.current.forEach((item) => item && observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="projetos" data-scene="projetos" aria-labelledby="projetos-titulo" className="projects">
      <Reveal>
        <h2 id="projetos-titulo" className="title">
          Outros projetos
        </h2>
      </Reveal>

      <div className="projects-grid">
        <div>
          {projects.map((project, index) => (
            <article
              key={project.id}
              ref={(element) => {
                items.current[index] = element;
              }}
              data-index={index}
              className={`project ${active === index ? 'is-active' : ''}`}
            >
              <img
                src={project.image}
                alt={project.imageAlt}
                width={1280}
                height={800}
                loading="lazy"
                className="project-image md:hidden"
              />
              <h3 className="subtitle">{project.title}</h3>
              <p className="mt-3">{project.description}</p>
              <p className="note mt-4">{project.stack.join(', ')}</p>
              <p className="mt-2 flex flex-wrap gap-x-7">
                {project.links.map((link) => (
                  <a
                    key={link.href}
                    className="link"
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${link.label} do projeto ${project.title}`}
                  >
                    {link.label}
                  </a>
                ))}
              </p>
            </article>
          ))}
        </div>
        <div aria-hidden="true" className="hidden md:block">
          <div className="project-stage">
            {projects.map((project, index) => (
              <img
                key={project.id}
                src={project.image}
                alt=""
                width={1280}
                height={800}
                loading="lazy"
                className={`project-image ${active === index ? 'is-active' : ''}`}
              />
            ))}
          </div>
        </div>
      </div>

      <p className="mt-4">
        <a className="link" href={`${profile.links.github}?tab=repositories`} target="_blank" rel="noreferrer">
          Ver todos os repositórios no GitHub
        </a>
      </p>
    </section>
  );
};

export default Project;
