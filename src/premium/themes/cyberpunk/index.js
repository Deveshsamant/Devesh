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
 * Theme 1 — Cyberpunk 2099 Command Center.
 *
 * Everything reachable from this file lands in the `pt-cyberpunk` chunk, which
 * is only fetched when the theme is actually selected.
 *
 * Page transitions use a hard horizontal wipe rather than a fade — the OS
 * conceit is that windows are being swapped by a compositor, not that content
 * is dissolving.
 */
const cyberpunk = {
  id: 'cyberpunk',
  Shell,
  Loader,
  Cursor,
  NotFound,
  transition: {
    initial: { opacity: 0, x: 28, filter: 'blur(6px)' },
    animate: { opacity: 1, x: 0, filter: 'blur(0px)' },
    exit: { opacity: 0, x: -20, filter: 'blur(6px)' },
    transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] },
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

export default cyberpunk;
