import Shell from './Shell';
import Loader from './Loader';
import Cursor from './Cursor';
import NotFound from './NotFound';
import Home from './pages/Home';
import About from './pages/About';
import Projects from './pages/Projects';
import MyApps from './pages/MyApps';
import Certifications from './pages/Certifications';
import Hobbies from './pages/Hobbies';
import Contact from './pages/Contact';

/**
 * Theme 5 — J.A.R.V.I.S. Interface.
 *
 * Pages wipe in behind a clip-path mask rather than moving — a HUD redraws its
 * overlay, it does not slide panels around. Fast, because an interface that
 * takes half a second to acknowledge an input does not read as responsive.
 */
const jarvis = {
  id: 'jarvis',
  Shell,
  Loader,
  Cursor,
  NotFound,
  transition: {
    initial: { opacity: 0, clipPath: 'inset(0 0 100% 0)' },
    animate: { opacity: 1, clipPath: 'inset(0 0 0% 0)' },
    exit: { opacity: 0, clipPath: 'inset(100% 0 0 0)' },
    transition: { duration: 0.34, ease: [0.7, 0, 0.3, 1] },
  },
  pages: {
    home: Home,
    about: About,
    projects: Projects,
    myapps: MyApps,
    certifications: Certifications,
    hobbies: Hobbies,
    contact: Contact,
  },
};

export default jarvis;
