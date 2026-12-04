// Single source of truth for per-route <head> metadata.
// Used by scripts/prerender.js (static HTML at build time) and by
// src/components/SEOHead.jsx (keeps the head in sync on client-side navigation).
export const BASE_URL = 'https://gembateam.com';
export const LANGS = ['en', 'bg', 'es'];
export const PAGES = ['home', 'about', 'team', 'careers', 'contact'];
export const OG_LOCALE = { en: 'en_US', bg: 'bg_BG', es: 'es_ES' };

export const META = {
  en: {
    home: {
      title: 'GEMBA Team — Where Industry Meets Innovation',
      desc: 'GEMBA Team combines 10+ years of hands-on refinery reactor work with 20+ years in IT. Industrial services and IT solutions under one roof, from Varna, Bulgaria.',
    },
    about: {
      title: 'About Us — GEMBA Team',
      desc: 'Our story: from reactor vessels to server rooms. Learn about the unique journey behind GEMBA Team.',
    },
    team: {
      title: 'Our Team — GEMBA Team',
      desc: 'Meet the leadership behind GEMBA Team. Over 20 years in IT and 10+ years in industrial services.',
    },
    careers: {
      title: 'Careers — GEMBA Team',
      desc: 'Join GEMBA Team. We are looking for talented people to help us grow our industrial and technology divisions.',
    },
    contact: {
      title: 'Contact — GEMBA Team',
      desc: 'Get in touch with GEMBA Team. Whether you need reactor specialists or technology solutions — we are here.',
    },
  },
  bg: {
    home: {
      title: 'ГЕМБА Тийм — Където индустрията среща иновацията',
      desc: 'ГЕМБА Тийм съчетава 10+ години практическа работа в реактори на рафинерии с 20+ години в IT. Индустриални услуги и IT решения под един покрив, от Варна.',
    },
    about: {
      title: 'За нас — ГЕМБА Тийм',
      desc: 'Нашата история: от реакторни съдове до сървърни стаи.',
    },
    team: {
      title: 'Екип — ГЕМБА Тийм',
      desc: 'Запознайте се с ръководството на ГЕМБА Тийм.',
    },
    careers: {
      title: 'Кариери — ГЕМБА Тийм',
      desc: 'Присъединете се към ГЕМБА Тийм. Търсим талантливи хора.',
    },
    contact: {
      title: 'Контакти — ГЕМБА Тийм',
      desc: 'Свържете се с ГЕМБА Тийм.',
    },
  },
  es: {
    home: {
      title: 'GEMBA Team — Donde la industria se encuentra con la innovación',
      desc: 'GEMBA Team combina más de 10 años de trabajo práctico en reactores de refinerías con más de 20 años en IT. Servicios industriales y soluciones IT bajo un mismo techo.',
    },
    about: {
      title: 'Sobre nosotros — GEMBA Team',
      desc: 'Nuestra historia: de recipientes de reactores a salas de servidores.',
    },
    team: {
      title: 'Equipo — GEMBA Team',
      desc: 'Conozca al liderazgo de GEMBA Team.',
    },
    careers: {
      title: 'Carreras — GEMBA Team',
      desc: 'Únete a GEMBA Team. Buscamos personas con talento.',
    },
    contact: {
      title: 'Contacto — GEMBA Team',
      desc: 'Ponte en contacto con GEMBA Team.',
    },
  },
};

// Breadcrumb labels (nav labels from the i18n files).
export const CRUMB = {
  en: { home: 'Home', about: 'About', team: 'Team', careers: 'Careers', contact: 'Contact' },
  bg: { home: 'Начало', about: 'За нас', team: 'Екип', careers: 'Кариери', contact: 'Контакти' },
  es: { home: 'Inicio', about: 'Sobre nosotros', team: 'Equipo', careers: 'Carreras', contact: 'Contacto' },
};

// One OG card per route (public/og/<card>.png, from scripts/generate-og-images.mjs).
const OG_CARDS = new Set(['about', 'team', 'careers', 'contact']);
export function ogCard(page) {
  return OG_CARDS.has(page) ? page : 'default';
}
export function ogImage(page) {
  return `${BASE_URL}/og/${ogCard(page)}.png`;
}

export function pathFor(lang, page) {
  return page === 'home' ? `/${lang}` : `/${lang}/${page}`;
}

export function pageFromPath(pathname) {
  const parts = String(pathname || '').split('/').filter(Boolean);
  const lang = LANGS.includes(parts[0]) ? parts[0] : 'en';
  const page = PAGES.includes(parts[1]) ? parts[1] : 'home';
  return { lang, page };
}
