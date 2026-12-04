// Server entry used only at build time by scripts/prerender.js to render each
// route's body to static HTML (real text and links without JavaScript).
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { ThemeProvider } from './components/ThemeContext';
import i18n from './i18n/i18n';
import App from './App';

export function render(url, lang) {
  i18n.changeLanguage(lang);
  return renderToString(
    <StaticRouter location={url}>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </StaticRouter>
  );
}
