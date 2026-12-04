import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from './components/ThemeContext';
import i18n from './i18n/i18n';
import { pageFromPath } from './seo/meta';
import './index.css';
import App from './App';

// Start in the URL's language so the first client render matches the prerendered HTML.
i18n.changeLanguage(pageFromPath(window.location.pathname).lang);

// #root already holds the prerendered markup (scripts/prerender.js); the client
// render replaces it with the interactive app.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>
);
