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
 * Theme 8 — Ocean Atlantis.
 *
 * Pages rise from below and sink away, the only theme whose transition moves
 * against gravity. Long and heavily damped, because water resists.
 */
const atlantis = {
  id: 'atlantis',
  Shell,
  Loader,
  Cursor,
  NotFound,
  transition: {
    initial: { opacity: 0, y: 44, scale: 0.98 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: -30, scale: 1.01 },
    transition: { duration: 0.7, ease: [0.3, 0.9, 0.25, 1] },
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

export default atlantis;
