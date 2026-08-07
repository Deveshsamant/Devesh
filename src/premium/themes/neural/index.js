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
 * Theme 10 — AI Neural Universe.
 *
 * Pages resolve rather than move: they arrive slightly blurred and out of
 * focus, then sharpen — inference settling on an answer. The only transition
 * in the set whose primary channel is focus.
 */
const neural = {
  id: 'neural',
  Shell,
  Loader,
  Cursor,
  NotFound,
  transition: {
    initial: { opacity: 0, filter: 'blur(16px)', scale: 1.03 },
    animate: { opacity: 1, filter: 'blur(0px)', scale: 1 },
    exit: { opacity: 0, filter: 'blur(10px)', scale: 0.99 },
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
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

export default neural;
