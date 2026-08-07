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
 * Theme 6 — Fantasy Realm.
 *
 * Pages turn like a page: a slight rotation on the Y axis with the origin at
 * the left edge, so the new content swings in rather than sliding. Nothing
 * else in the set rotates in 3D on navigation.
 */
const realm = {
  id: 'realm',
  Shell,
  Loader,
  Cursor,
  NotFound,
  transition: {
    initial: { opacity: 0, rotateY: -8, x: 40, transformPerspective: 1400 },
    animate: { opacity: 1, rotateY: 0, x: 0, transformPerspective: 1400 },
    exit: { opacity: 0, rotateY: 6, x: -30, transformPerspective: 1400 },
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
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

export default realm;
