import { profile } from '../../data/profile';

const Footer = () => (
  <footer className="note relative z-10 flex flex-wrap items-center justify-between gap-x-8 px-5 pb-6 md:px-8">
    <p>
      © {new Date().getFullYear()} {profile.name}
    </p>
    <p className="flex gap-6">
      <a className="link" href={profile.links.instagram} target="_blank" rel="noreferrer">
        Instagram
      </a>
      <a className="link" href={profile.links.youtube} target="_blank" rel="noreferrer">
        YouTube
      </a>
      <a className="link" href="#inicio">
        Voltar ao início
      </a>
    </p>
  </footer>
);

export default Footer;
