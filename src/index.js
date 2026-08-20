import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import './styles.css';
// Modernist theme pack. Must come after styles.css so its per-theme
// overrides win; every rule is scoped to [data-theme^="modernist-"],
// so the other 30 themes are untouched.
import './modernist-themes.css';
import 'devicon/devicon.min.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

const savedTheme = localStorage.getItem('selectedTheme') || 'original';
document.documentElement.setAttribute('data-theme', savedTheme);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

reportWebVitals();
