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
 * Theme 2 — Space Observatory.
 *
 * Pages drift in and out on a slow scale-and-fade rather than Cyberpunk's hard
 * horizontal wipe: the observatory's whole motion language is inertia, so a
 * transition that snaps would break it.
 */
const observatory = {
  id: 'observatory',
  Shell,
  Loader,
  Cursor,
  NotFound,
  transition: {
    initial: { opacity: 0, scale: 0.97, y: 24 },
    animate: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 1.02, y: -16 },
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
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

export default observatory;
