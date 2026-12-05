// Build-time prerender: writes one static HTML file per route (3 languages x 5 pages)
// with the full <head> (title, description, canonical, hreflang, OG/Twitter, JSON-LD)
// AND the server-rendered page body, so every URL has real text and links without JS.
//
// Pipeline (package.json "build"):
//   vite build                                         -> dist/ (client bundle)
//   vite build --ssr src/entry-server.jsx --outDir dist-ssr  -> server render module
//   node scripts/prerender.js                          -> dist/<lang>/<page>/index.html
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { META, LANGS, PAGES, OG_LOCALE, BASE_URL, CRUMB, pathFor, ogImage } from '../src/seo/meta.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SSR_DIR = path.join(ROOT, 'dist-ssr');

function escapeAttr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
const jsonLd = (obj) => `    <script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

// Services offered (B2B only). The site publishes no prices: quotes are individual,
// in EUR and exclusive of VAT, so the offers carry currency + VAT flag but no price.
function servicesLd(lang) {
  const offer = {
    '@type': 'Offer',
    priceCurrency: 'EUR',
    eligibleCustomerType: 'https://schema.org/Business',
    priceSpecification: { '@type': 'PriceSpecification', priceCurrency: 'EUR', valueAddedTaxIncluded: false },
  };
  const provider = { '@type': 'Organization', name: 'GEMBA EOOD', url: BASE_URL };
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: 'Industrial services — catalyst changeout and reactor servicing',
        serviceType: 'Catalyst changeout, reactor servicing, turnaround supervision',
        url: 'https://gembaindustrial.com',
        provider,
        areaServed: 'Europe',
        inLanguage: lang,
        offers: offer,
      },
      {
        '@type': 'Service',
        name: 'IT solutions — software development, DevOps, payment integrations, monitoring',
        serviceType: 'Software development, DevOps, payment integrations, monitoring',
        url: 'https://gembait.com',
        provider,
        areaServed: 'Europe',
        inLanguage: lang,
        offers: offer,
      },
    ],
  };
}

function breadcrumbLd(lang, page) {
  const items = [{ '@type': 'ListItem', position: 1, name: CRUMB[lang].home, item: `${BASE_URL}${pathFor(lang, 'home')}` }];
  if (page !== 'home') items.push({ '@type': 'ListItem', position: 2, name: CRUMB[lang][page], item: `${BASE_URL}${pathFor(lang, page)}` });
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items };
}

function buildHeadBlock(lang, page) {
  const m = META[lang][page];
  const url = `${BASE_URL}${pathFor(lang, page)}`;
  const img = ogImage(page, lang);
  const alternates = LANGS.map(
    (l) => `    <link rel="alternate" hreflang="${l}" href="${BASE_URL}${pathFor(l, page)}" />`,
  ).join('\n');
  const xDefault = `    <link rel="alternate" hreflang="x-default" href="${BASE_URL}${pathFor('en', page)}" />`;
  const localeAlt = LANGS.filter((l) => l !== lang)
    .map((l) => `    <meta property="og:locale:alternate" content="${OG_LOCALE[l]}" />`).join('\n');
  return [
    `    <title>${escapeAttr(m.title)}</title>`,
    `    <meta name="description" content="${escapeAttr(m.desc)}" />`,
    `    <meta name="author" content="GEMBA EOOD" />`,
    `    <meta name="robots" content="index, follow" />`,
    `    <link rel="canonical" href="${url}" />`,
    alternates,
    xDefault,
    ``,
    `    <meta property="og:type" content="website" />`,
    `    <meta property="og:url" content="${url}" />`,
    `    <meta property="og:title" content="${escapeAttr(m.title)}" />`,
    `    <meta property="og:description" content="${escapeAttr(m.desc)}" />`,
    `    <meta property="og:image" content="${img}" />`,
    `    <meta property="og:image:width" content="1200" />`,
    `    <meta property="og:image:height" content="630" />`,
    `    <meta property="og:image:type" content="image/png" />`,
    `    <meta property="og:image:alt" content="${escapeAttr(m.title)}" />`,
    `    <meta property="og:site_name" content="GEMBA Team" />`,
    `    <meta property="og:locale" content="${OG_LOCALE[lang]}" />`,
    localeAlt,
    ``,
    `    <meta name="twitter:card" content="summary_large_image" />`,
    `    <meta name="twitter:title" content="${escapeAttr(m.title)}" />`,
    `    <meta name="twitter:description" content="${escapeAttr(m.desc)}" />`,
    `    <meta name="twitter:image" content="${img}" />`,
    `    <meta name="twitter:image:alt" content="${escapeAttr(m.title)}" />`,
    ``,
    jsonLd(breadcrumbLd(lang, page)),
    ...(page === 'home' ? [jsonLd(servicesLd(lang))] : []),
  ].join('\n');
}

function renderRoute(template, render, lang, page) {
  const body = render(pathFor(lang, page), lang);
  if (!body || body.length < 500) throw new Error(`prerender: empty body for ${pathFor(lang, page)}`);
  return template
    .replace(/<html lang="[^"]*">/, `<html lang="${lang}">`)
    .replace(/<!--SEO_HEAD_START-->[\s\S]*?<!--SEO_HEAD_END-->/, `<!--SEO_HEAD_START-->\n${buildHeadBlock(lang, page)}\n    <!--SEO_HEAD_END-->`)
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
}

async function main() {
  const indexPath = path.join(DIST, 'index.html');
  if (!fs.existsSync(indexPath)) {
    console.error(`prerender: ${indexPath} not found — run \`vite build\` first.`);
    process.exit(1);
  }
  const template = fs.readFileSync(indexPath, 'utf-8');
  if (!template.includes('<!--SEO_HEAD_START-->') || !template.includes('<!--SEO_HEAD_END-->') || !template.includes('<div id="root"></div>')) {
    console.error('prerender: SEO_HEAD markers or <div id="root"></div> missing in dist/index.html.');
    process.exit(1);
  }
  const ssrEntry = ['entry-server.js', 'entry-server.mjs'].map((f) => path.join(SSR_DIR, f)).find((f) => fs.existsSync(f));
  if (!ssrEntry) {
    console.error('prerender: dist-ssr/entry-server.js missing — run `vite build --ssr src/entry-server.jsx --outDir dist-ssr`.');
    process.exit(1);
  }
  const { render } = await import(pathToFileURL(ssrEntry).href);

  let count = 0;
  for (const lang of LANGS) {
    for (const page of PAGES) {
      const html = renderRoute(template, render, lang, page);
      const outDir = path.join(DIST, pathFor(lang, page).slice(1));
      fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(path.join(outDir, 'index.html'), html);
      count++;
    }
  }

  // Root index.html = x-default (en home), so any SPA-fallback hit has a correct canonical.
  fs.writeFileSync(indexPath, renderRoute(template, render, 'en', 'home'));
  fs.rmSync(SSR_DIR, { recursive: true, force: true });

  console.log(`prerender: wrote ${count} per-route HTML files (head + rendered body) + refreshed root index.html`);
}

main().catch((e) => { console.error(e); process.exit(1); });
