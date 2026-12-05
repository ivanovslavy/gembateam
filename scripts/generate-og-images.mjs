#!/usr/bin/env node
/**
 * Share-card (og:image) generator for gembateam.com — ONE card per route AND per language.
 *
 *   node scripts/generate-og-images.mjs [--out dist/og]   → dist/og/<lang>/<page>.png (run by `npm run build`)
 *   node scripts/generate-og-images.mjs --icons           → also public/apple-touch-icon.png + public/logo.png
 *
 * Text comes from src/seo/meta.js (the same title/description the page's <head> uses),
 * so the card always says what the page says, in the page's language.
 * Same matte style as before (dark ground, brand accent bar, typography only), flat
 * background + palette PNG so each card is ~10–30 KB (WhatsApp shows the big preview only
 * for light images). Any failure exits 1 → the build fails. scripts/check-og.mjs then
 * verifies every built page against its card.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import { META, LANGS, PAGES, CRUMB, ogFile } from '../src/seo/meta.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const OUT = path.resolve(ROOT, argv.includes('--out') ? argv[argv.indexOf('--out') + 1] : 'dist/og');
const MAX_BYTES = 100_000;

const BG = '#0a0e1a';
const TEXT = '#e8e9ed';
const MUTED = '#9ba1b4';
const DIM = '#6b7180';
const A = '#4F46E5';
const B = '#06B6D4';
const FONT = 'DejaVu Sans, sans-serif';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Rough DejaVu Sans advance widths (em), on the generous side so text never overflows.
function textWidth(s, size, bold) {
  let w = 0;
  for (const ch of String(s)) {
    if (ch === ' ') w += 0.32;
    else if (/[iljI.,:;'!|ftr]/.test(ch)) w += 0.36;
    else if (/[mwMWШЩЖМЮшщжмю@%—]/.test(ch)) w += 0.98;
    else if (/[A-ZА-Я0-9€]/.test(ch)) w += 0.74;
    else w += 0.62;
  }
  return w * size * (bold ? 1.1 : 1);
}

function wrap(str, size, bold, maxW, maxLines) {
  const words = String(str).replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (cur && textWidth(next, size, bold) > maxW) { lines.push(cur); cur = w; } else cur = next;
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines || lines.some((l) => textWidth(l, size, bold) > maxW)) return null;
  return lines;
}

function fitTitle(str, maxW) {
  for (const s of [64, 58, 52, 46]) {
    const lines = wrap(str, s, true, maxW, 2);
    if (lines) return { lines, size: s };
  }
  throw new Error(`title does not fit on a card: "${str}"`);
}

// Whole description if it fits; else whole sentences from the start; else word-clamped with "…".
function fitDesc(str, size, maxW, maxLines) {
  const s = String(str || '').replace(/\s+/g, ' ').trim();
  const full = wrap(s, size, false, maxW, maxLines);
  if (full) return full;
  let acc = '';
  let best = null;
  for (const sen of s.split(/(?<=[.!?])\s+/)) {
    const lines = wrap(`${acc}${sen}`.trim(), size, false, maxW, maxLines);
    if (!lines) break;
    best = lines;
    acc = `${acc}${sen} `;
  }
  if (best) return best;
  const words = s.split(' ');
  for (let n = words.length - 1; n > 0; n--) {
    const lines = wrap(`${words.slice(0, n).join(' ').replace(/[,;:.—-]+$/, '')}…`, size, false, maxW, maxLines);
    if (lines) return lines;
  }
  return [];
}

function cardSvg({ eyebrow, title, desc }) {
  const W = 1020; // text column x 96 → 1116
  const t = fitTitle(title, W);
  const lineH = Math.round(t.size * 1.16);
  const titleY = 296;
  const descY = titleY + (t.lines.length - 1) * lineH + 70;
  const descLines = fitDesc(desc, 26, W, t.lines.length === 1 ? 4 : 3);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${A}"/><stop offset="100%" stop-color="${B}"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="${BG}"/>
  <rect x="64" y="180" width="6" height="300" rx="3" fill="url(#bar)"/>
  <text x="96" y="120" font-family="${FONT}" font-size="28" font-weight="700" fill="${TEXT}">GEMBA</text>
  <text x="96" y="222" font-family="${FONT}" font-size="19" font-weight="700" letter-spacing="2.6" fill="${B}">${esc(eyebrow)}</text>
  ${t.lines.map((l, i) => `<text x="96" y="${titleY + i * lineH}" font-family="${FONT}" font-size="${t.size}" font-weight="700" fill="${TEXT}">${esc(l)}</text>`).join('\n  ')}
  ${descLines.map((l, i) => `<text x="96" y="${descY + i * 36}" font-family="${FONT}" font-size="26" fill="${MUTED}">${esc(l)}</text>`).join('\n  ')}
  <text x="64" y="576" font-family="${FONT}" font-size="21" fill="${DIM}">gembateam.com</text>
</svg>
`;
}

async function main() {
  let n = 0;
  let max = 0;
  for (const lang of LANGS) {
    for (const page of PAGES) {
      const m = META[lang][page];
      const parts = String(m.title).split(' — ');
      // home: "GEMBA Team — Where Industry Meets Innovation" → headline is the part after the brand
      const title = page === 'home' ? parts.slice(1).join(' — ') || parts[0] : parts[0];
      const eyebrow = page === 'home' ? 'GEMBA EOOD' : String(CRUMB[lang][page]).toUpperCase();
      const file = path.join(OUT, ogFile(lang, page).replace(/^og\//, ''));
      fs.mkdirSync(path.dirname(file), { recursive: true });
      const buf = await sharp(Buffer.from(cardSvg({ eyebrow, title, desc: m.desc })))
        .png({ palette: true, colours: 128, compressionLevel: 9, effort: 10 }).toBuffer();
      if (buf.length > MAX_BYTES) throw new Error(`${file}: ${buf.length} bytes > ${MAX_BYTES}`);
      fs.writeFileSync(file, buf);
      max = Math.max(max, buf.length);
      n++;
    }
  }
  console.log(`OG cards: ${n} → ${OUT} (max ${Math.round(max / 1024)} KB)`);

  // Raster icons from public/favicon.svg (iOS and Google need PNG, not SVG) — tracked files,
  // so only on request:
  //   public/apple-touch-icon.png  180x180, white ground (iOS fills transparency with black)
  //   public/logo.png              512x512, the Organization logo in JSON-LD
  if (argv.includes('--icons')) {
    const PUB = path.join(ROOT, 'public');
    const fav = fs.readFileSync(path.join(PUB, 'favicon.svg'));
    const icon = await sharp(fav, { density: 300 }).resize(151, 151).png().toBuffer();
    await sharp({ create: { width: 180, height: 180, channels: 4, background: '#ffffff' } })
      .composite([{ input: icon, gravity: 'center' }]).png().toFile(path.join(PUB, 'apple-touch-icon.png'));
    await sharp(fav, { density: 300 }).resize(512, 512).png().toFile(path.join(PUB, 'logo.png'));
    console.log('  apple-touch-icon.png (180x180), logo.png (512x512)');
  }
}

main().catch((e) => {
  console.error('OG card generation FAILED:', e && e.stack ? e.stack : e);
  process.exit(1);
});
