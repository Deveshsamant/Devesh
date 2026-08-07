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
 * Theme 7 — Matrix Terminal.
 *
 * Transitions use steps() rather than a smooth curve: a terminal repaints in
 * discrete frames, so easing anything would be the one thing that breaks the
 * illusion. It is the only theme in the set that deliberately animates at a
 * low frame quantisation.
 */
const matrix = {
  id: 'matrix',
  Shell,
  Loader,
  Cursor,
  NotFound,
  transition: {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -6 },
    // framer-motion takes named eases, cubic-bezier arrays or a function —
    // not a CSS `steps()` string. Quantising progress into 5 buckets by hand
    // gives the discrete repaint a terminal would actually have.
    transition: { duration: 0.26, ease: (t) => Math.floor(t * 5) / 5 },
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

export default matrix;
