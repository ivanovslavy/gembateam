#!/usr/bin/env node
/**
 * OG image generator for gembateam.com
 *
 * gembateam was the only Gemba host whose og:image was an SVG favicon — Facebook,
 * LinkedIn, X and Slack all refuse to render SVG, so every share preview was blank.
 * This emits one 1200x630 SVG + PNG per route, in the same matte style the other
 * sites use: dark ground, a brand accent bar, typography only.
 *
 * Run: node scripts/generate-og-images.mjs
 */
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'public', 'og');
fs.mkdirSync(OUT, { recursive: true });

const BG = '#0a0e1a';
const TEXT = '#e8e9ed';
const MUTED = '#9ba1b4';
const DIM = '#5e6472';
const A = '#4F46E5';
const B = '#06B6D4';

/** One card per route. Keep the eyebrow short — it renders in caps. */
const PAGES = [
  { slug: 'default',      eyebrow: 'GEMBA EOOD',  title: 'Industrial services',    title2: 'and IT solutions',        sub: 'Reactor servicing · catalyst changeout · software' },
  { slug: 'about',        eyebrow: 'ABOUT',       title: 'Two worlds,',            title2: 'one company',             sub: 'Refineries across Europe · software built in Varna' },
  { slug: 'team',         eyebrow: 'TEAM',        title: 'The people',             title2: 'behind the work',         sub: 'SCC/VCA certified · BA/N2 inert entry qualified' },
  { slug: 'careers',      eyebrow: 'CAREERS',     title: 'Join GEMBA',             title2: '',                        sub: 'Industrial crews and engineers · Varna, Bulgaria' },
  { slug: 'contact',      eyebrow: 'CONTACT',     title: 'Talk to us',             title2: '',                        sub: 'Varna, Bulgaria · operating across Europe' },
];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function svg(p) {
  const second = p.title2
    ? `<text x="96" y="368" font-family="DejaVu Sans, sans-serif" font-size="64" font-weight="700" fill="${TEXT}">${esc(p.title2)}</text>`
    : '';
  const subY = p.title2 ? 440 : 372;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${A}"/><stop offset="100%" stop-color="${B}"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="${BG}"/>
  <rect x="64" y="180" width="6" height="300" rx="3" fill="url(#bar)"/>
  <text x="96" y="120" font-family="DejaVu Sans, sans-serif" font-size="28" font-weight="700" fill="${TEXT}">GEMBA</text>
  <text x="96" y="222" font-family="DejaVu Sans, sans-serif" font-size="19" font-weight="700" letter-spacing="2.6" fill="${B}">${esc(p.eyebrow)}</text>
  <text x="96" y="296" font-family="DejaVu Sans, sans-serif" font-size="64" font-weight="700" fill="${TEXT}">${esc(p.title)}</text>
  ${second}
  <text x="96" y="${subY}" font-family="DejaVu Sans, sans-serif" font-size="25" fill="${MUTED}">${esc(p.sub)}</text>
  <text x="64" y="576" font-family="DejaVu Sans, sans-serif" font-size="21" fill="${DIM}">gembateam.com</text>
</svg>
`;
}

let n = 0;
for (const p of PAGES) {
  const sp = path.join(OUT, `${p.slug}.svg`);
  const pp = path.join(OUT, `${p.slug}.png`);
  fs.writeFileSync(sp, svg(p), 'utf-8');
  execFileSync('rsvg-convert', ['-w', '1200', '-h', '630', sp, '-o', pp]);
  console.log(`  ${p.slug}.png  ${fs.statSync(pp).size} bytes`);
  n++;
}
console.log(`generated ${n} OG cards in public/og/`);

// Raster icons from public/favicon.svg (iOS and Google need PNG, not SVG):
//   public/apple-touch-icon.png  180x180, white ground (iOS fills transparency with black)
//   public/logo.png              512x512, used as the Organization logo in JSON-LD
{
  const PUB = path.join(ROOT, 'public');
  const fav = fs.readFileSync(path.join(PUB, 'favicon.svg'), 'utf-8');
  const inner = fav.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const padded = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#ffffff"/>
  <g transform="translate(40 40) scale(0.84375)">${inner}</g>
</svg>
`;
  const tmp = path.join(OUT, '.apple-touch.svg');
  fs.writeFileSync(tmp, padded, 'utf-8');
  execFileSync('rsvg-convert', ['-w', '180', '-h', '180', tmp, '-o', path.join(PUB, 'apple-touch-icon.png')]);
  fs.rmSync(tmp);
  execFileSync('rsvg-convert', ['-w', '512', '-h', '512', path.join(PUB, 'favicon.svg'), '-o', path.join(PUB, 'logo.png')]);
  console.log('  apple-touch-icon.png (180x180), logo.png (512x512)');
}
