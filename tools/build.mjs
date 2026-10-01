// Génère le site statique à partir de src/ et vérifie les règles SEO.
// Usage : node tools/build.mjs
// Les fichiers HTML, sitemap.xml, robots.txt, netlify.toml et site.webmanifest
// à la racine sont générés : modifier src/, jamais ces fichiers directement.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SITE } from '../src/site.mjs';
import { renderPage, pathOf } from '../src/layout.mjs';
import { SMS_REGISTRY } from '../src/components.mjs';
import { LEGACY_301, LEGACY_410 } from '../src/redirects.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const warnings = [];
const err = (p, m) => errors.push(`${p}: ${m}`);
const warn = (p, m) => warnings.push(`${p}: ${m}`);

// ---------- CSS ----------
function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,>])\s*/g, '$1')
    .replace(/:\s+/g, ':')
    .replace(/;}/g, '}')
    .trim();
}
const css = minifyCss(readFileSync(join(ROOT, 'src/styles.css'), 'utf8'));

// ---------- Pages ----------
const pageDir = join(ROOT, 'src/pages');
const pages = [];
for (const f of readdirSync(pageDir).filter((f) => f.endsWith('.mjs')).sort()) {
  const mod = await import(pathToFileURL(join(pageDir, f)).href);
  const page = { contact: true, ...mod.default };
  page.source = f;
  page.file = page.slug ? `${page.slug}.html` : 'index.html';
  if (!page.noindex) page.ogImage = page.ogImage || `/assets/og/${page.slug || 'accueil'}.png`;
  pages.push(page);
}
const byPath = new Map(pages.map((p) => [pathOf(p), p]));

// ---------- Typographie française ----------
// Espaces insécables dans le texte visible uniquement (ni balises, ni <script>, ni <style>).
// Le bouton « Copier » remplace les espaces insécables par des espaces normaux.
function frenchTypo(doc) {
  const parts = doc.split(/(<[^>]+>)/);
  let skip = 0;
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (part.startsWith('<')) {
      if (/^<(script|style)\b/i.test(part)) skip += 1;
      else if (/^<\/(script|style)>/i.test(part)) skip = Math.max(0, skip - 1);
      continue;
    }
    if (skip || !part.trim()) continue;
    parts[i] = part
      .replace(/(\d) (?=\d{3}\b)/g, '$1&nbsp;')
      .replace(/(\d) (€|%|h\b|min\b|jours?\b|mois\b|ans?\b|m³)/g, '$1&nbsp;$2')
      .replace(/\bh (\d)/g, 'h&nbsp;$1')
      .replace(/ ([:;?!»])/g, '&nbsp;$1')
      .replace(/« /g, '«&nbsp;')
      .replace(/\b0\d(?: \d\d){4}\b/g, (m) => m.replace(/ /g, '&nbsp;'))
      .replace(/\b([LDR]?\d{3,4}-\d+)\b/g, '<span class="nw">$1</span>');
  }
  return parts.join('');
}

// Tableaux : chaque cellule reçoit le nom de sa colonne (data-label),
// pour un affichage en cartes empilées sur mobile (voir table.stack dans styles.css).
function stackTables(doc) {
  return doc.replace(/<table>([\s\S]*?)<\/table>/g, (whole, inner) => {
    const head = (inner.match(/<thead>[\s\S]*?<\/thead>/) || [''])[0];
    const labels = [...head.matchAll(/<th>([\s\S]*?)<\/th>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').replace(/"/g, '&quot;'));
    if (!labels.length) return whole;
    const body = inner.replace(/<tr>([\s\S]*?)<\/tr>/g, (row, cells) => {
      let i = 0;
      return `<tr>${cells.replace(/<td>/g, () => `<td data-label="${labels[i++] || ''}">`)}</tr>`;
    });
    return `<table class="stack">${body}</table>`;
  });
}

// ---------- Rendu ----------
const html = new Map();
for (const p of pages) html.set(p.file, frenchTypo(stackTables(renderPage(p, { css }))));

// ---------- Contrôles ----------
const strip = (s) => s
  .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/\s+/g, ' ').trim();
const len = (s) => [...s].length;
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, ' ');
const STOP = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'un', 'une', 'pour', 'et', 'en', 'a', 'au', 'aux', 'dans', 'sur', 'd', 'l']);
const GENERIC = ['cliquez ici', 'ici', 'en savoir plus', 'lire la suite', 'voir plus', 'plus', 'cliquer ici', 'lien'];
const SUSPECT = [
  /n['’]h[ée]sitez pas/i, /dans un monde/i, /en conclusion/i, /incontournable/i, /booster/i, /\blevier/i,
  /r[ée]volution/i, /garanti/i, /satisfaction client/i, /\d+\s?% de (vos |nos )?clients/i, /(?<!ni )témoignage/i,
  /clients? satisfaits?/i, /optimis/i, /sereinement/i, /véritable/i, /clé en main/i,
];
const assetExists = (p) => existsSync(join(ROOT, decodeURIComponent(p).replace(/^\//, '')));

const idsOf = new Map();
for (const p of pages) idsOf.set(pathOf(p), new Set([...html.get(p.file).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));

const seen = { title: new Map(), desc: new Map(), h1: new Map() };
const report = [];
for (const p of pages) {
  const out = html.get(p.file);
  const where = pathOf(p);
  const main = out.slice(out.indexOf('<main'), out.indexOf('</main>'));
  const words = strip(main).split(' ').filter((w) => /[\p{L}\d]/u.test(w)).length;
  const h1s = [...main.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => strip(m[1]));
  const tl = len(p.title);
  const dl = p.description ? len(p.description) : 0;

  if (!p.noindex) {
    if (tl < 50 || tl > 60) err(where, `title ${tl} car. (50–60) « ${p.title} »`);
    if (dl < 140 || dl > 155) err(where, `description ${dl} car. (140–155)`);
    for (const [k, v] of [['title', p.title], ['desc', p.description], ['h1', h1s[0] || '']]) {
      const key = norm(v);
      if (seen[k].has(key)) err(where, `${k} identique à ${seen[k].get(key)}`);
      seen[k].set(key, where);
    }
    if (p.keyword) {
      const kw = norm(p.keyword).split(/[^a-z0-9]+/).filter((w) => w && !STOP.has(w));
      for (const [label, v] of [['title', p.title], ['H1', h1s[0] || ''], ['description', p.description]]) {
        // Racine du mot : « automatiser » couvre « automatisation ».
        const miss = kw.filter((w) => !norm(v).includes(w.length > 7 ? w.slice(0, 7) : w.replace(/s$/, '')));
        if (miss.length) warn(where, `mot clé « ${p.keyword} » : manque ${miss.join(', ')} dans ${label}`);
      }
    } else warn(where, 'pas de mot clé principal déclaré');
  }
  if (h1s.length !== 1) err(where, `${h1s.length} H1`);
  if (p.h1 && h1s[0] !== strip(p.h1)) warn(where, `page.h1 (« ${p.h1} ») ≠ H1 rendu (« ${h1s[0]} »)`);

  // Hiérarchie des intertitres dans <main>
  let prev = 0;
  for (const m of main.matchAll(/<h([1-6])[\s>]/g)) {
    const lvl = Number(m[1]);
    if (prev && lvl > prev + 1) err(where, `saut de niveau h${prev} → h${lvl}`);
    prev = lvl;
  }

  // Liens internes, ancres
  for (const m of out.matchAll(/<a\s[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
    const href = m[1];
    const text = strip(m[2]).toLowerCase().replace(/[→›»]/g, '').trim();
    if (GENERIC.includes(text)) err(where, `ancre générique « ${text} » → ${href}`);
    if (href.startsWith('#')) {
      if (href.length > 1 && !idsOf.get(where).has(href.slice(1))) err(where, `ancre interne introuvable ${href}`);
      continue;
    }
    if (!href.startsWith('/')) continue;
    const [path, frag] = href.split('#');
    const clean = path.split('?')[0];
    if (byPath.has(clean)) {
      if (byPath.get(clean).noindex && clean !== '/') warn(where, `lien vers une page noindex ${clean}`);
      if (frag && !idsOf.get(clean).has(frag)) err(where, `ancre #${frag} introuvable sur ${clean}`);
    } else if (!assetExists(clean)) err(where, `lien interne cassé ${href}`);
  }

  // Images
  for (const m of out.matchAll(/<img\s([^>]+)>/g)) {
    const a = m[1];
    const src = (a.match(/src="([^"]+)"/) || [])[1] || '';
    if (!/\salt="/.test(` ${a}`)) err(where, `image sans alt ${src}`);
    if (!/width="\d+"/.test(a) || !/height="\d+"/.test(a)) err(where, `image sans dimensions ${src}`);
    if (!/\.(webp|svg)$/.test(src)) warn(where, `image non WebP ${src}`);
    if (src.startsWith('/') && !assetExists(src)) err(where, `image introuvable ${src}`);
  }

  // JSON-LD
  for (const m of out.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(m[1]);
      const s = JSON.stringify(data);
      if (/"FAQPage"|"HowTo"/.test(s)) err(where, 'FAQPage/HowTo interdit');
    } catch (e) { err(where, `JSON-LD invalide : ${e.message}`); }
  }

  // Formulations à relire
  const txt = strip(main);
  for (const re of SUSPECT) {
    const hit = txt.match(new RegExp(`.{0,40}${re.source}.{0,40}`, re.flags));
    if (hit) warn(where, `à relire : « ${hit[0].trim()} »`);
  }
  if (!p.noindex && p.ogImage && !assetExists(p.ogImage)) warn(where, `image de partage absente ${p.ogImage} (lancer python tools/og.py)`);

  report.push({ where, tl, dl, words, kind: p.kind || '' });
}

for (const s of SMS_REGISTRY) {
  if (s.bad.length) warn(`SMS ${s.id}`, `caractères hors alphabet SMS standard : ${s.bad.map((c) => JSON.stringify(c)).join(' ')}`);
  if (s.est > 160) warn(`SMS ${s.id}`, `≈ ${s.est} unités une fois rempli > 160 (2 SMS)`);
}

// ---------- Fichiers générés ----------
const indexable = pages.filter((p) => !p.noindex);
for (const [file, content] of html) writeFileSync(join(ROOT, file), content);

writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexable.map((p) => `  <url>
    <loc>${SITE.url}${pathOf(p)}</loc>
    <lastmod>${p.modified}</lastmod>
  </url>`).join('\n')}
</urlset>
`);

writeFileSync(join(ROOT, 'robots.txt'), `User-agent: *
Allow: /

Sitemap: ${SITE.url}/sitemap.xml
`);

writeFileSync(join(ROOT, 'site.webmanifest'), `${JSON.stringify({
  name: 'Fluxairum : automatisation pour le bâtiment',
  short_name: 'Fluxairum',
  start_url: '/',
  display: 'browser',
  theme_color: '#1F3A5A',
  background_color: '#FAF8F4',
  icons: [
    { src: '/assets/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/assets/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
  ],
}, null, 2)}\n`);

const rule = (from, to, status, force = true) => `[[redirects]]
  from = "${from}"
  to = "${to}"
  status = ${status}${force ? '\n  force = true' : ''}
`;
const header = (path, values) => `[[headers]]
  for = "${path}"
  [headers.values]
${Object.entries(values).map(([k, v]) => `    ${k} = "${v}"`).join('\n')}
`;
const toml = [
  '# Fichier généré par tools/build.mjs : ne pas modifier à la main.',
  '# Redirections des anciennes URL : src/redirects.mjs',
  '',
  header('/*', {
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'geolocation=(), microphone=(), camera=(), payment=(), usb=(), bluetooth=(), magnetometer=(), accelerometer=(), gyroscope=()',
  }),
  header('/assets/fonts/*', { 'Cache-Control': 'public, max-age=31536000, immutable' }),
  header('/404.html', { 'X-Robots-Tag': 'noindex, follow' }),
  header('/merci', { 'X-Robots-Tag': 'noindex, follow' }),
  '# Sources du générateur : jamais servies',
  rule('/src/*', '/404.html', 404),
  rule('/tools/*', '/404.html', 404),
  '# URL propres : /page.html -> /page',
  ...pages.filter((p) => p.file !== '404.html').map((p) => rule(`/${p.file}`, pathOf(p), 301)),
  '# Anciennes URL avec un équivalent',
  ...LEGACY_301.map(([from, to]) => rule(from, to, 301)),
  '# Anciennes URL supprimées définitivement',
  ...LEGACY_410.map((from) => rule(from, '/404.html', 410)),
].join('\n');
writeFileSync(join(ROOT, 'netlify.toml'), toml);

writeFileSync(join(ROOT, 'tools/og-pages.json'), `${JSON.stringify(indexable.map((p) => ({
  file: p.ogImage.replace(/^\//, ''),
  title: strip(p.h1 || p.title),
  kicker: p.ogKicker || (p.kind === 'article' ? 'Guide' : p.service ? 'Prestation' : 'Fluxairum'),
})), null, 2)}\n`);

// ---------- Rapport ----------
const pad = (s, n) => String(s).padEnd(n);
console.log(`${pad('page', 40)}${pad('title', 7)}${pad('desc', 6)}mots`);
for (const r of report) console.log(`${pad(r.where, 40)}${pad(r.tl, 7)}${pad(r.dl, 6)}${r.words}`);
console.log(`\n${pages.length} pages (${indexable.length} indexables), ${SMS_REGISTRY.length} modèles SMS contrôlés.`);
if (warnings.length) console.log(`\nAvertissements (${warnings.length}) :\n- ${warnings.join('\n- ')}`);
if (errors.length) {
  console.log(`\nERREURS (${errors.length}) :\n- ${errors.join('\n- ')}`);
  process.exitCode = 1;
} else console.log('\nAucune erreur.');
