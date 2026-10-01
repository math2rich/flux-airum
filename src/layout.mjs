// Gabarit commun : <head>, en-tête, fil d'Ariane, bloc contact, pied de page, JSON-LD.
import { SITE, NAV, FOOTER } from './site.mjs';
import { esc, waLink } from './components.mjs';

const BRAND_MARK = `<svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true" focusable="false"><path fill="#C2410C" d="M7 3h21l-3.6 7H7z"/><path fill="#1F3A5A" d="M7 10h7.2v13.6L7 29.5z"/><path fill="#1F3A5A" d="M14.2 14.2h6.2l3.1 5.6h-9.3z"/></svg>`;

const COPY_JS = `(function(){var b=document.querySelectorAll('[data-copy]');for(var i=0;i<b.length;i++){b[i].hidden=false;b[i].addEventListener('click',function(){var btn=this,el=document.getElementById(btn.getAttribute('data-copy'));if(!el)return;var t=el.innerText.replace(/\\u00a0/g,' ').trim();function ok(){btn.textContent='Copié';setTimeout(function(){btn.textContent='Copier'},2000)}function sel(){var r=document.createRange();r.selectNodeContents(el);var s=window.getSelection();s.removeAllRanges();s.addRange(r);btn.textContent='Texte sélectionné : Ctrl+C'}if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(t).then(ok,sel)}else{sel()}})}})();`;

export const pathOf = (page) => (page.slug ? `/${page.slug}` : '/');
export const urlOf = (page) => SITE.url + pathOf(page);

const ORG_ID = `${SITE.url}/#entreprise`;
const PERSON_ID = `${SITE.url}/a-propos#mathys`;
const AREA = [
  { '@type': 'AdministrativeArea', name: 'Loire', containedInPlace: { '@type': 'Country', name: 'France' } },
  { '@type': 'Country', name: 'France' },
];

function header(page) {
  const here = pathOf(page);
  const current = (href) => (href === here || href === page.navParent ? ' aria-current="page"' : '');
  const links = NAV.map((n) => `<a href="${n.href}"${current(n.href)}>${n.label}</a>`).join('\n      ');
  return `
<header class="site-header">
  <div class="wrap">
    <a class="brand" href="/">${BRAND_MARK}<span>Fluxairum</span></a>
    <nav class="nav" aria-label="Navigation principale">
      ${links}
    </nav>
    <a class="btn header-cta" href="/contact">Me contacter</a>
    <details class="menu">
      <summary>Menu</summary>
      <nav class="menu-panel" aria-label="Menu mobile">
        ${NAV.map((n) => `<a href="${n.href}">${n.label}</a>`).join('\n        ')}
        <a href="tel:${SITE.phone}">Appeler le ${SITE.phoneDisplay}</a>
        <a class="btn" href="/contact">Me contacter</a>
      </nav>
    </details>
  </div>
</header>`;
}

function breadcrumbs(page) {
  if (!page.crumbs) return '';
  const items = [['Accueil', '/'], ...page.crumbs];
  const tinted = /^\s*<section class="hero"/.test(page.body);
  return `
<div class="crumbs-bar${tinted ? ' on-tint' : ''}">
<nav class="crumbs wrap" aria-label="Fil d'Ariane">
  <ol>
    ${items.map(([label, href], i) => (i === items.length - 1
      ? `<li aria-current="page">${label}</li>`
      : `<li><a href="${href}">${label}</a></li>`)).join('\n    ')}
  </ol>
</nav>
</div>`;
}

// Bandeau de contact compact en bas des pages ; le formulaire est sur /contact.
export function contactBlock(page) {
  const title = page.contactTitle || 'Parlons de votre projet';
  const intro = page.contactIntro || 'Un appel de 15 minutes suffit pour voir si une automatisation vaut le coup chez vous.';
  const msg = page.waMessage || "Bonjour, je souhaite discuter d'un projet d'automatisation.";
  return `
<section class="band" id="contact" aria-labelledby="contact-titre">
  <div class="wrap">
    <div>
      <h2 id="contact-titre">${title}</h2>
      <p>${intro}</p>
    </div>
    <div>
      <a class="band-tel" href="tel:${SITE.phone}">${SITE.phoneDisplay}</a>
      <p class="band-links"><a class="btn" href="/contact">Laisser un message</a><a href="${esc(waLink(msg))}" rel="noopener" target="_blank">Écrire sur WhatsApp</a><a href="${SITE.cal}" rel="noopener" target="_blank">Réserver un créneau</a></p>
    </div>
  </div>
</section>`;
}

export function contactForm(page) {
  return `<form class="contact-form" name="contact" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="/merci">
      <input type="hidden" name="form-name" value="contact">
      <input type="hidden" name="page" value="${pathOf(page)}">
      <p class="hp" aria-hidden="true"><label>Ne pas remplir : <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
      <div class="field"><label for="nom">Nom</label><input id="nom" name="nom" type="text" autocomplete="name" required></div>
      <div class="field"><label for="telephone">Téléphone</label><input id="telephone" name="telephone" type="tel" autocomplete="tel" required></div>
      <div class="field"><label for="sujet">Votre besoin en quelques mots</label><textarea id="sujet" name="sujet" rows="4" required></textarea></div>
      <button class="btn" type="submit">Envoyer ma demande</button>
      <p class="consent">Vos nom et téléphone servent uniquement à vous répondre. Voir la <a href="/confidentialite">politique de confidentialité</a>.</p>
    </form>`;
}

function footer() {
  const cols = FOOTER.map((c) => `
    <div>
      <p class="ft">${c.title}</p>
      <ul>
        ${c.links.map(([href, label]) => `<li><a href="${href}"${href.startsWith('http') ? ' rel="noopener" target="_blank"' : ''}>${label}</a></li>`).join('\n        ')}
      </ul>
    </div>`).join('');
  return `
<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
    <div class="footer-brand">
      <a class="brand" href="/">${BRAND_MARK}<span>Fluxairum</span></a>
      <p>Automatisation pour les entreprises du bâtiment. ${SITE.city}, Loire et partout en France.</p>
      <p><a href="tel:${SITE.phone}">${SITE.phoneDisplay}</a><br><a href="mailto:${SITE.email}">${SITE.email}</a></p>
    </div>${cols}
    </div>
    <div class="footer-legal">
      <span>Fluxairum · ${SITE.person} · Auto-entrepreneur · SIRET ${SITE.siret}</span>
      <a href="/mentions-legales">Mentions légales</a>
      <a href="/confidentialite">Confidentialité</a>
    </div>
  </div>
</footer>`;
}

function jsonLd(page) {
  const url = urlOf(page);
  const graph = [];
  const image = SITE.url + (page.ogImage || SITE.defaultOgImage);
  if (page.crumbs) {
    const items = [['Accueil', '/'], ...page.crumbs];
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: items.map(([name, href], i) => ({
        '@type': 'ListItem', position: i + 1, name: name.replace(/<[^>]+>/g, ''),
        item: i === items.length - 1 ? url : SITE.url + (href === '/' ? '/' : href),
      })),
    });
  }
  if (page.kind === 'home') {
    graph.push({
      '@type': 'ProfessionalService',
      '@id': ORG_ID,
      name: SITE.name,
      description: 'Automatisation pour les entreprises du bâtiment : relance de devis, gestion des impayés, demandes d\'avis, réponse client et facturation. Basé à Saint-Étienne (Loire), interventions partout en France.',
      url: `${SITE.url}/`,
      logo: `${SITE.url}/assets/icons/icon-512.png`,
      image,
      telephone: SITE.phone,
      email: SITE.email,
      priceRange: `À partir de ${SITE.priceFrom}`,
      address: { '@type': 'PostalAddress', addressLocality: SITE.city, addressRegion: 'Auvergne-Rhône-Alpes', addressCountry: 'FR' },
      areaServed: AREA,
      founder: { '@id': PERSON_ID },
      hasMap: SITE.gbp,
      sameAs: [SITE.gbp],
    }, {
      '@type': 'Person',
      '@id': PERSON_ID,
      name: SITE.person,
      jobTitle: 'Consultant en automatisation pour les entreprises du bâtiment',
      image: `${SITE.url}/assets/img/mathys.webp`,
      url: `${SITE.url}/a-propos`,
      worksFor: { '@id': ORG_ID },
    }, {
      '@type': 'WebSite',
      '@id': `${SITE.url}/#site`,
      name: SITE.name,
      url: `${SITE.url}/`,
      inLanguage: 'fr-FR',
      publisher: { '@id': ORG_ID },
    });
  }
  if (page.service) {
    graph.push({
      '@type': 'Service',
      name: page.service.name,
      serviceType: page.service.type || page.service.name,
      description: page.description,
      url,
      provider: { '@type': 'ProfessionalService', '@id': ORG_ID, name: SITE.name, telephone: SITE.phone, url: `${SITE.url}/` },
      areaServed: page.service.area || AREA,
      ...(page.service.audience ? { audience: { '@type': 'BusinessAudience', audienceType: page.service.audience } } : {}),
      offers: { '@type': 'Offer', priceCurrency: 'EUR', price: '800', description: 'Mise en place à partir de 800 €, puis forfait mensuel ; montants annoncés avant de commencer.' },
    });
  }
  if (page.kind === 'article') {
    graph.push({
      '@type': 'Article',
      headline: page.h1,
      description: page.description,
      image,
      datePublished: page.published,
      dateModified: page.modified,
      inLanguage: 'fr-FR',
      mainEntityOfPage: url,
      author: { '@type': 'Person', '@id': PERSON_ID, name: SITE.person, url: `${SITE.url}/a-propos` },
      publisher: { '@type': 'Organization', '@id': ORG_ID, name: SITE.name, logo: { '@type': 'ImageObject', url: `${SITE.url}/assets/icons/icon-512.png` } },
    });
  }
  if (page.kind === 'about') {
    graph.push({
      '@type': 'ProfilePage',
      url,
      dateModified: page.modified,
      mainEntity: {
        '@type': 'Person', '@id': PERSON_ID, name: SITE.person,
        jobTitle: 'Consultant en automatisation pour les entreprises du bâtiment',
        image: `${SITE.url}/assets/img/mathys.webp`, url,
        worksFor: { '@id': ORG_ID },
        address: { '@type': 'PostalAddress', addressLocality: SITE.city, addressCountry: 'FR' },
      },
    });
  }
  if (page.kind === 'contact') graph.push({ '@type': 'ContactPage', url, name: page.h1 });
  if (page.kind === 'collection') graph.push({ '@type': 'CollectionPage', url, name: page.h1 });
  if (!graph.length) return '';
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>`;
}

const frDate = (iso) => {
  const d = new Date(`${iso}T12:00:00`);
  const s = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  return s.replace(/^1 /, '1er ');
};

// Ligne « Par … · date · lecture » des articles, et temps de lecture calculé.
function fillMeta(page) {
  const words = page.body.replace(/<[^>]+>/g, ' ').replace(/\$\{[^}]*\}/g, ' ').split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  const date = page.modified && page.modified !== page.published
    ? `Mis à jour le ${frDate(page.modified)}`
    : `Publié le ${frDate(page.published || page.modified)}`;
  const meta = `<p class="meta"><span>Par <a href="/a-propos">${SITE.person}</a></span><span>${date}</span><span>Lecture : ${minutes} min</span></p>`;
  return page.body.replace('{{meta}}', meta);
}

export function renderPage(page, { css }) {
  page = { ...page, body: fillMeta(page) };
  const url = urlOf(page);
  const image = SITE.url + (page.ogImage || SITE.defaultOgImage);
  const ogTitle = page.ogTitle || page.title;
  const ogDesc = page.ogDescription || page.description;
  const isArticle = page.kind === 'article';
  const usesCopy = page.body.includes('data-copy');
  const head = [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${esc(page.title)}</title>`,
    page.description ? `<meta name="description" content="${esc(page.description)}">` : '',
    page.noindex ? '<meta name="robots" content="noindex, follow">' : '',
    page.canonical === false ? '' : `<link rel="canonical" href="${url}">`,
    '<link rel="preload" href="/assets/fonts/barlow-400.woff2" as="font" type="font/woff2" crossorigin>',
    '<link rel="preload" href="/assets/fonts/barlow-600.woff2" as="font" type="font/woff2" crossorigin>',
    '<link rel="icon" href="/favicon.ico" sizes="32x32">',
    '<link rel="icon" href="/assets/icons/icon.svg" type="image/svg+xml">',
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
    '<link rel="manifest" href="/site.webmanifest">',
    '<meta name="theme-color" content="#1F3A5A">',
  ];
  if (!page.noindex) {
    head.push(
      `<meta property="og:type" content="${isArticle ? 'article' : 'website'}">`,
      '<meta property="og:locale" content="fr_FR">',
      `<meta property="og:site_name" content="${SITE.name}">`,
      `<meta property="og:title" content="${esc(ogTitle)}">`,
      `<meta property="og:description" content="${esc(ogDesc)}">`,
      `<meta property="og:url" content="${url}">`,
      `<meta property="og:image" content="${image}">`,
      '<meta property="og:image:width" content="1200">',
      '<meta property="og:image:height" content="630">',
      `<meta property="og:image:alt" content="${esc(page.h1 || ogTitle)}">`,
      ...(isArticle ? [
        `<meta property="article:published_time" content="${page.published}">`,
        `<meta property="article:modified_time" content="${page.modified}">`,
        `<meta property="article:author" content="${SITE.url}/a-propos">`,
      ] : []),
      '<meta name="twitter:card" content="summary_large_image">',
      `<meta name="twitter:title" content="${esc(ogTitle)}">`,
      `<meta name="twitter:description" content="${esc(ogDesc)}">`,
      `<meta name="twitter:image" content="${image}">`,
    );
  }
  head.push(`<style>${css}</style>`, jsonLd(page));
  return `<!DOCTYPE html>
<html lang="fr">
<head>
${head.filter(Boolean).join('\n')}
</head>
<body>
<a class="skip" href="#contenu">Aller au contenu</a>
${header(page)}
<main id="contenu">
${breadcrumbs(page)}
${page.body.trim()}
${page.contact ? contactBlock(page) : ''}
</main>
${footer()}
${usesCopy ? `<script>${COPY_JS}</script>` : ''}
</body>
</html>
`;
}
