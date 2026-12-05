# GEMBA Team — Where Industry Meets Innovation

Marketing site for **GEMBA Team** — uniting 10+ years of hands‑on refinery reactor work with
20+ years in IT, modern technology and software delivery.

🌐 **Live:** https://gembateam.com

---

## Overview

GEMBA Team brings together two worlds: hands‑on industrial services (reactor servicing,
catalyst changeout) and modern technology (software development, DevOps, Web3 /
blockchain). The result is a single partner that can plan a refinery turnaround and ship
the software that runs the business. This repository holds the source of the public site
— a fast, bilingual (BG/EN), SEO‑optimised single‑page application.

## Tech stack

- **Frontend:** React 19 + Vite, Tailwind CSS
- **i18n:** in‑app BG/EN translations
- **Server:** Node.js (`server.cjs`) for static serving, prerendering and SEO endpoints
- **Quality:** ESLint, Vite production build

## Getting started

```bash
# prerequisites: Node.js 20+
npm install
npm run dev        # local dev server with HMR
npm run build      # production build → dist/
npm run preview    # preview the production build
```

Serve the built site:

```bash
node server.cjs    # serves dist/ + API/SEO routes
```

## Project structure

```
src/            UI components, pages, i18n
public/         static assets
dist/           production build (generated)
server.cjs      Node static + SEO/prerender server
vite.config.js  build configuration
```

## Deployment

The site is built to `dist/` and served by `server.cjs` behind Apache (reverse proxy)
with TLS terminated through Cloudflare (Full strict). Secrets live only in a local,
untracked `.env` file.

## Share cards (og:image) — automatic

Every page has its **own** share card in its **own** language (`og/<lang>/<page>.png?v=N`).
Nothing is committed; `npm run build` makes them:

1. `scripts/generate-og-images.mjs --out dist/og` draws one 1200×630 card per route and
   language from the page's own title/description in `src/seo/meta.js` (flat background +
   palette PNG, ~10–30 KB — WhatsApp shows the big preview only for light images).
2. `src/seo/meta.js` holds `ogFile()` / `ogImage()` and `OG_VERSION` (the `?v=N` cache-buster);
   prerender and SEOHead use the same functions. Change the design → bump `OG_VERSION`.
3. `scripts/check-og.mjs` runs last and **fails the build** if a sitemap URL or any other
   indexable page has no card, shares one, or the card is missing, over 100 KB, not 1200×630,
   or og:image:type / twitter:image / `?v=` do not match.

A new page or language added to `src/seo/meta.js` gets its card on the next build.
`node scripts/generate-og-images.mjs --icons` re-draws `public/apple-touch-icon.png` and `public/logo.png`.

## License

Released under the [MIT License](./LICENSE).

---

© 2026 GEMBA Team · Varna, Bulgaria
