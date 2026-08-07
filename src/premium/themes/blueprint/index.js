import Shell from './Shell';
import Loader from './Loader';
import Cursor from './Cursor';
import NotFound from './NotFound';
import Home from './pages/Home';
import About from './pages/About';
import Projects from './pages/Projects';
import MyApps from './pages/MyApps';
import Certifications from './pages/Certifications';
import Contact from './pages/Contact';

/**
 * Theme 9 — Architect Blueprint.
 *
 * Sheets are swapped, not animated: a hard, fast cross-fade with no movement
 * at all. Sliding a technical drawing around would undercut the premise that
 * these are flat sheets on a table.
 */
const blueprint = {
  id: 'blueprint',
  Shell,
  Loader,
  Cursor,
  NotFound,
  transition: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.22, ease: 'linear' },
  },
  pages: {
    home: Home,
    about: About,
    projects: Projects,
    myapps: MyApps,
    certifications: Certifications,
    contact: Contact,
  },
};

export default blueprint;
