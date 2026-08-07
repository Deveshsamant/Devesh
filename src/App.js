import React, { useState, useEffect, useCallback, useMemo, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
// Import the original website styles first to ensure theme definitions are available
import './styles.css';
import './App.css';
// Additive: styles only the new Regular/Premium switch inside the theme modal.
import './modeSwitch.css';
// Additive responsive layer for the original themes. Imported last so it wins
// at equal specificity; the original stylesheets are left byte-identical.
import './responsive.css';
import Navigation from './components/Navigation';
import Hero from './components/Hero';
import GamingCSShowcase from './components/GamingCSShowcase';
import Footer from './components/Footer';
import About from './components/About';
import Projects from './components/Projects';
import Certifications from './components/Certifications';
import Hobbies from './components/Hobbies';
import Contact from './components/Contact';
import MyApps from './components/MyApps';
import useCustomCursor from './hooks/useCustomCursor';
import useRobotAssistant from './hooks/useRobotAssistant';
import useThemeEffects from './hooks/useThemeEffects';
import { themes } from './themeConfig';
import { usePremiumMode } from './premium/mode';

// The entire Premium Themes module — three.js, drei, postprocessing,
// framer-motion and all ten theme chunks — sits behind this one dynamic import.
// Visitors on the original themes never download any of it.
const PremiumRoot = lazy(() => import(/* webpackChunkName: "premium" */ './premium'));

// Create a component to handle scroll to top on route changes
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

// The original site, unchanged. Extracted from App() so that its hooks —
// custom cursor, robot assistant, theme effects — only ever mount in Regular
// mode. Hooks cannot be called conditionally, so the mode branch has to happen
// one level up, in App().
function RegularApp({ onEnterPremium }) {
  const [isLoading, setIsLoading] = useState(true);
  const [currentTheme, setCurrentTheme] = useState('original');
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [themeSearch, setThemeSearch] = useState('');

  useEffect(() => {
    // Simulate loading time
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 3000);

    // Load saved theme from localStorage
    const savedTheme = localStorage.getItem('selectedTheme') || 'original';
    setCurrentTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);

    return () => clearTimeout(timer);
  }, []);

  // Initialize custom cursor, robot assistant, and theme effects
  useCustomCursor();
  useRobotAssistant(!isLoading);
  useThemeEffects(currentTheme, !isLoading);

  // Filter themes based on search - memoized for performance
  const filteredThemes = useMemo(() => {
    if (!themeSearch) return themes;
    return themes.filter(theme => 
      theme.name.toLowerCase().includes(themeSearch.toLowerCase()) || 
      theme.description.toLowerCase().includes(themeSearch.toLowerCase())
    );
  }, [themeSearch]);

  // Group themes by category for organized display - memoized for performance
  const groupedThemes = useMemo(() => {
    const grouped = {};
    filteredThemes.forEach(theme => {
      if (!grouped[theme.category]) {
        grouped[theme.category] = [];
      }
      grouped[theme.category].push(theme);
    });
    return grouped;
  }, [filteredThemes]);

  // Change theme function - optimized with useCallback
  const changeTheme = useCallback((themeId) => {
    setCurrentTheme(themeId);
    document.documentElement.setAttribute('data-theme', themeId);
    localStorage.setItem('selectedTheme', themeId);
    
    setIsThemeModalOpen(false);
    setThemeSearch('');
    
    // Show theme confirmation
    showThemeConfirmation(themeId);
  }, []);

  // Show theme confirmation message
  const showThemeConfirmation = useCallback((themeId) => {
    // Find the theme name
    const theme = themes.find(t => t.id === themeId);
    if (!theme) return;
    
    // Create confirmation element
    const confirmation = document.createElement('div');
    confirmation.className = 'theme-confirmation';
    confirmation.textContent = `Theme changed to: ${theme.name}`;
    confirmation.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: var(--gradient-primary);
        color: white;
        padding: 12px 24px;
        border-radius: var(--radius-lg);
        box-shadow: var(--shadow-lg);
        z-index: 10002;
        font-weight: 600;
        animation: slideUp 0.3s ease, fadeOut 0.5s ease 2.5s forwards;
    `;
    
    document.body.appendChild(confirmation);
    
    // Add animation styles if not already present
    if (!document.querySelector('#theme-confirmation-styles')) {
      const style = document.createElement('style');
      style.id = 'theme-confirmation-styles';
      style.textContent = `
          @keyframes slideUp {
              from { 
                  transform: translate(-50%, 20px);
                  opacity: 0;
              }
              to { 
                  transform: translate(-50%, 0);
                  opacity: 1;
              }
          }
          
          @keyframes fadeOut {
              from { opacity: 1; }
              to { opacity: 0; }
          }
      `;
      document.head.appendChild(style);
    }
    
    // Remove element after animation
    setTimeout(() => {
      if (confirmation.parentNode) {
        confirmation.parentNode.removeChild(confirmation);
      }
    }, 3000);
  }, []);

  // Open theme modal - optimized with useCallback
  const openThemeModal = useCallback(() => {
    setIsThemeModalOpen(true);
  }, []);

  // Close theme modal - optimized with useCallback
  const closeThemeModal = useCallback(() => {
    setIsThemeModalOpen(false);
    setThemeSearch('');
  }, []);

  // Handle search input change - optimized with useCallback
  const handleSearchChange = useCallback((e) => {
    setThemeSearch(e.target.value);
  }, []);

  if (isLoading) {
    return (
      <div id="cosmic-loader" className="cosmic-loader">
        <div className="warp-tunnel">
          <div className="stars"></div>
          <div className="stars"></div>
          <div className="stars"></div>
        </div>
        
        {/* Gaming Icons Animation */}
        <div className="gaming-icons">
          {/* Rockets */}
          <div className="gaming-icon rocket" style={{'--delay': '0s', '--orbit': '150px'}}>
            <i className="fas fa-rocket"></i>
          </div>
          <div className="gaming-icon rocket" style={{'--delay': '1s', '--orbit': '180px'}}>
            <i className="fas fa-rocket"></i>
          </div>
          
          {/* Gaming Console */}
          <div className="gaming-icon console" style={{'--delay': '0.5s', '--orbit': '200px'}}>
            <i className="fas fa-gamepad"></i>
          </div>
          <div className="gaming-icon console" style={{'--delay': '1.5s', '--orbit': '120px'}}>
            <i className="fas fa-gamepad"></i>
          </div>
          
          {/* Laptops */}
          <div className="gaming-icon laptop" style={{'--delay': '0.3s', '--orbit': '170px'}}>
            <i className="fas fa-laptop"></i>
          </div>
          <div className="gaming-icon laptop" style={{'--delay': '1.3s', '--orbit': '220px'}}>
            <i className="fas fa-laptop"></i>
          </div>
        </div>
        
        <div className="loader-content">
          <div className="terminal-text">
            <span className="terminal-prompt">$</span>
            <span className="typing-text" id="typing-text">Booting Portfolio.exe...</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="App">
        {/* Scroll to top on route changes */}
        <ScrollToTop />
        
        {/* Robot Assistant */}
        <div id="robot-assistant" className="robot-assistant" data-tooltip="Click me to get helpful tips!">
          <div className="robot-body">
            <div className="robot-head">
              <div className="robot-eyes">
                <div className="eye left-eye"></div>
                <div className="eye right-eye"></div>
              </div>
            </div>
          </div>
          <div className="tooltip" id="tooltip">
            <span className="tooltip-text">Welcome to my cosmic portfolio!</span>
          </div>
        </div>

        {/* Theme Modal */}
        {isThemeModalOpen && (
          <div id="theme-modal" className="theme-modal" style={{display: 'block'}}>
            <div className="theme-modal-content">
              <div className="theme-modal-header">
                <h2><i className="fas fa-palette"></i> Select a Theme</h2>
                <span className="theme-modal-close" onClick={closeThemeModal}>&times;</span>
              </div>
              <div className="theme-modal-body">
                {/* Regular ⇄ Premium switch. Additive: every original control
                    below it is untouched, and Regular stays selected until the
                    visitor explicitly opts in. */}
                <div className="mode-switch" role="group" aria-label="Theme collection">
                  <button
                    type="button"
                    className="mode-switch-option active"
                    aria-pressed="true"
                  >
                    <i className="fas fa-palette"></i>
                    Regular Themes
                    <span className="mode-switch-count">{themes.length}</span>
                  </button>
                  <button
                    type="button"
                    className="mode-switch-option"
                    aria-pressed="false"
                    onClick={onEnterPremium}
                  >
                    <i className="fas fa-cube"></i>
                    Premium Themes
                    <span className="mode-switch-badge">3D</span>
                  </button>
                </div>
                <div className="theme-search">
                  <input 
                    type="text" 
                    id="theme-search-input" 
                    placeholder="Search themes..." 
                    className="theme-search-input"
                    value={themeSearch}
                    onChange={handleSearchChange}
                  />
                </div>
                <div className="theme-grid">
                  {/* Group themes by category */}
                  {Object.keys(groupedThemes).map(category => (
                    <React.Fragment key={category}>
                      <div className="theme-category-heading">
                        <h2>{category}</h2>
                      </div>
                      {groupedThemes[category].map((theme) => (
                        <div 
                          key={theme.id} 
                          className={`theme-option ${currentTheme === theme.id ? 'selected' : ''}`}
                          data-theme={theme.id}
                          onClick={() => changeTheme(theme.id)}
                        >
                          <div className="theme-preview" style={{background: theme.preview}}>
                            <div className="preview-elements">
                              <div className="preview-header"></div>
                              <div className="preview-content">
                                <div className="preview-box"></div>
                                <div className="preview-box"></div>
                                <div className="preview-box"></div>
                              </div>
                            </div>
                          </div>
                          <h3 className="theme-name">{theme.name}</h3>
                          <p className="theme-description">{theme.description}</p>
                        </div>
                      ))}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <Routes>
          <Route path="/" element={
            <>
              <Navigation openThemeModal={openThemeModal} />
              {/* Pass openThemeModal function to Hero component */}
              <Hero currentTheme={currentTheme} openThemeModal={openThemeModal} />
              <GamingCSShowcase />
              <Footer />
            </>
          } />
          <Route path="/about" element={
            <>
              <Navigation openThemeModal={openThemeModal} />
              <About currentTheme={currentTheme} />
              <Footer />
            </>
          } />
          <Route path="/projects" element={
            <>
              <Navigation openThemeModal={openThemeModal} />
              <Projects />
              <Footer />
            </>
          } />
          <Route path="/certifications" element={
            <>
              <Navigation openThemeModal={openThemeModal} />
              <Certifications />
              <Footer />
            </>
          } />
          <Route path="/hobbies" element={
            <>
              <Navigation openThemeModal={openThemeModal} />
              <Hobbies />
              <Footer />
            </>
          } />
          <Route path="/contact" element={
            <>
              <Navigation openThemeModal={openThemeModal} />
              <Contact />
              <Footer />
            </>
          } />
          <Route path="/myapps" element={
            <>
              <Navigation openThemeModal={openThemeModal} />
              <MyApps />
              <Footer />
            </>
          } />
        </Routes>
      </div>
    </Router>
  );
}

/**
 * Shown while the premium chunk downloads. Intentionally minimal and
 * self-contained — it must not depend on anything inside src/premium, because
 * the whole point is that none of that has arrived yet.
 */
function PremiumBoot() {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: 'fixed',
        inset: 0,
        display: 'grid',
        placeItems: 'center',
        background: '#05060a',
        color: '#f4f6fb',
        fontFamily: "'Exo 2', system-ui, sans-serif",
        fontSize: '0.8rem',
        letterSpacing: '0.24em',
        textTransform: 'uppercase',
        zIndex: 10050,
      }}
    >
      Entering premium
    </div>
  );
}

/**
 * Mode router.
 *
 * Regular mode renders exactly what this app always rendered. Premium mode
 * swaps in a completely separate tree that shares no components, styles or
 * hooks with it — the two only meet here.
 */
function App() {
  const [premiumEnabled, setPremiumMode] = usePremiumMode();

  const enterPremium = useCallback(() => setPremiumMode(true), [setPremiumMode]);
  const exitPremium = useCallback(() => setPremiumMode(false), [setPremiumMode]);

  if (premiumEnabled) {
    return (
      <Suspense fallback={<PremiumBoot />}>
        <PremiumRoot onExitPremium={exitPremium} />
      </Suspense>
    );
  }

  return <RegularApp onEnterPremium={enterPremium} />;
}

export default App;
