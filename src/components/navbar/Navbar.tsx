import { profile } from '../../data/profile';
import { useStageScene } from '../stage/useStageScene';

const links = [
  { href: '#experiencia', label: 'Experiência', scenes: ['sustentacao', 'mesa', 'hexagonal'] },
  { href: '#kafka', label: 'Kafka', scenes: ['kafka'] },
  { href: '#aws', label: 'AWS', scenes: ['nuvem'] },
  { href: '#system-design', label: 'System Design', scenes: ['arquitetura', 'fluxo'] },
  { href: '#projetos', label: 'Projetos', scenes: ['projetos'], always: true },
  { href: '#contato', label: 'Contato', scenes: ['contato'], always: true },
];

const Navbar = () => {
  const scene = useStageScene();

  return (
    <header className="topbar fixed inset-x-0 top-0 z-20 pb-6">
      <nav aria-label="Principal" className="flex items-center justify-between px-5 md:px-8">
        <a href="#inicio" className="flex min-h-11 items-center gap-2 py-4 font-semibold">
          <svg viewBox="0 0 24 24" className="h-6 w-6 fill-accent" aria-hidden="true">
            <path d="m7.375 16.781 1.25-1.562L4.601 12l4.024-3.219-1.25-1.562-5 4a1 1 0 0 0 0 1.562l5 4zm9.25-9.562-1.25 1.562L19.399 12l-4.024 3.219 1.25 1.562 5-4a1 1 0 0 0 0-1.562l-5-4zm-1.649-4.003-4 18-1.953-.434 4-18z" />
          </svg>
          {profile.handle}
        </a>
        <ul className="flex gap-5 text-base md:gap-8">
          {links.map((link) => {
            const active = link.scenes.some((prefix) => scene.startsWith(prefix));
            return (
              <li key={link.href} className={link.always ? '' : 'hidden md:block'}>
                <a
                  href={link.href}
                  aria-current={active ? 'true' : undefined}
                  className={`flex min-h-11 items-center transition-colors hover:text-accent ${
                    active ? 'text-accent' : 'text-fg'
                  }`}
                >
                  {link.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
};

export default Navbar;
