import { MotionConfig } from 'framer-motion';
import Architecture from './components/architecture/Architecture';
import Contact from './components/contact/Contact';
import Education from './components/education/Education';
import Experience from './components/experience/Experience';
import Footer from './components/footer/Footer';
import Highlights from './components/highlights/Highlights';
import Home from './components/home/Home';
import Navbar from './components/navbar/Navbar';
import Project from './components/project/Project';
import Skill from './components/skill/Skill';
import Stage from './components/stage/Stage';

const App = () => (
  <MotionConfig reducedMotion="user">
    <a href="#projetos" className="skip-link">
      Pular para os projetos
    </a>
    <Navbar />
    <Stage />
    <main className="overflow-x-clip">
      <Home />
      <Experience />
      <Highlights />
      <Architecture />
      <Project />
      <Skill />
      <Education />
      <Contact />
    </main>
    <Footer />
  </MotionConfig>
);

export default App;
