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
 * Theme 4 — Luxury Spatial Glass.
 *
 * Pages arrive by scaling up from slightly behind the viewer, the way a
 * spatial OS pushes a window into place. No translation on the X axis at all —
 * depth is the only axis this theme moves on.
 */
const visionpro = {
  id: 'visionpro',
  Shell,
  Loader,
  Cursor,
  NotFound,
  transition: {
    initial: { opacity: 0, scale: 0.94, filter: 'blur(12px)' },
    animate: { opacity: 1, scale: 1, filter: 'blur(0px)' },
    exit: { opacity: 0, scale: 1.03, filter: 'blur(8px)' },
    transition: { duration: 0.55, ease: [0.32, 1.05, 0.42, 1] },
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

export default visionpro;
