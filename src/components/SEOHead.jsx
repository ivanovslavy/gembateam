import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { META, LANGS, OG_LOCALE, BASE_URL, pathFor, pageFromPath, ogImage } from '../seo/meta';

// The full <head> (title, description, canonical, hreflang, OG/Twitter, JSON-LD) is
// written into every route's static HTML by scripts/prerender.js. This component only
// keeps those SAME tags in sync during client-side navigation — it updates them in
// place and never adds a second copy (no duplicate canonical / description).
function setAttr(selector, attr, value) {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

export default function SEOHead() {
  const { pathname } = useLocation();

  useEffect(() => {
    const { lang, page } = pageFromPath(pathname);
    const m = META[lang][page];
    const url = `${BASE_URL}${pathFor(lang, page)}`;
    document.documentElement.lang = lang;
    document.title = m.title;
    setAttr('meta[name="description"]', 'content', m.desc);
    setAttr('link[rel="canonical"]', 'href', url);
    LANGS.forEach((l) => setAttr(`link[rel="alternate"][hreflang="${l}"]`, 'href', `${BASE_URL}${pathFor(l, page)}`));
    setAttr('link[rel="alternate"][hreflang="x-default"]', 'href', `${BASE_URL}${pathFor('en', page)}`);
    setAttr('meta[property="og:url"]', 'content', url);
    setAttr('meta[property="og:title"]', 'content', m.title);
    setAttr('meta[property="og:description"]', 'content', m.desc);
    setAttr('meta[property="og:image"]', 'content', ogImage(page, lang));
    setAttr('meta[property="og:image:alt"]', 'content', m.title);
    setAttr('meta[property="og:locale"]', 'content', OG_LOCALE[lang]);
    setAttr('meta[name="twitter:title"]', 'content', m.title);
    setAttr('meta[name="twitter:description"]', 'content', m.desc);
    setAttr('meta[name="twitter:image"]', 'content', ogImage(page, lang));
    setAttr('meta[name="twitter:image:alt"]', 'content', m.title);
  }, [pathname]);

  return null;
}
