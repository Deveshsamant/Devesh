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
 * Theme 3 — AAA Gaming Lobby.
 *
 * Pages punch in from below with a slight overshoot, the way a console menu
 * slams a submenu into place. Faster and harder than either of the first two
 * themes; the camera behind it is simultaneously dollying to a new framing.
 */
const lobby = {
  id: 'lobby',
  Shell,
  Loader,
  Cursor,
  NotFound,
  transition: {
    initial: { opacity: 0, y: 40, skewY: 1.2 },
    animate: { opacity: 1, y: 0, skewY: 0 },
    exit: { opacity: 0, y: -24, skewY: -0.8 },
    transition: { duration: 0.36, ease: [0.16, 1, 0.3, 1] },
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

export default lobby;
