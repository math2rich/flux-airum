// Briques HTML réutilisées par les pages (src/pages/*.mjs).
import { SITE } from './site.mjs';

export const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Retire l'indentation commune d'un bloc de texte écrit dans un template literal.
export function dedent(str) {
  const lines = String(str).replace(/^\n/, '').replace(/\n\s*$/, '').split('\n');
  const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length);
  const min = indents.length ? Math.min(...indents) : 0;
  return lines.map((l) => l.slice(min)).join('\n');
}

// Échappe le texte et surligne les [champs] à remplacer.
const withFields = (text) => esc(text).replace(/\[([^\]]+)\]/g, '<span class="f">[$1]</span>');

// Registre des SMS publiés, contrôlés par le build (longueur, alphabet GSM).
export const SMS_REGISTRY = [];

const GSM_BASIC = "@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà";
const GSM_EXT = '^{}\\[~]|€';
export function smsInfo(text) {
  let units = 0;
  const bad = new Set();
  for (const ch of text) {
    if (GSM_BASIC.includes(ch)) units += 1;
    else if (GSM_EXT.includes(ch)) units += 2;
    else { units += 1; bad.add(ch); }
  }
  return { units, chars: [...text].length, bad: [...bad] };
}

// Modèle à copier : kind = 'SMS' | 'Mail' | 'Lettre'.
export function tpl({ id, kind, title, subject, text, note }) {
  const body = dedent(text);
  let meta = '';
  if (kind === 'SMS') {
    // Estimation une fois les champs remplis : ~8 caractères par [champ].
    const info = smsInfo(body);
    const est = smsInfo(body.replace(/\[[^\]]+\]/g, 'xxxxxxxx'));
    SMS_REGISTRY.push({ id, ...info, est: est.units });
    meta = `<span class="tpl-meta">≈ ${est.chars} caractères une fois les champs remplis</span>`;
  }
  const subjectLine = subject ? `Objet : ${subject}\n\n` : '';
  return `
<figure class="tpl" id="${id}">
  <figcaption class="tpl-head"><span class="tpl-kind k-${kind.toLowerCase()}">${esc(kind)}</span><span class="tpl-title">${esc(title)}</span>${meta}<button type="button" class="tpl-copy" data-copy="${id}-txt" hidden>Copier</button></figcaption>
  <div class="tpl-body" id="${id}-txt">${withFields(subjectLine + body)}</div>
</figure>${note ? `\n<p class="small muted">${note}</p>` : ''}`;
}

// Aperçu de conversation SMS, toujours étiqueté « Simulation ».
export function phoneSim({ who, sub = 'SMS', messages, foot, caption, label = 'Simulation' }) {
  const items = messages.map((m) => {
    const meta = m.meta ? `<p class="bubble-meta${m.dir === 'out' ? ' right' : ''}">${esc(m.meta)}</p>` : '';
    return `<p class="bubble ${m.dir}">${withFields(dedent(m.text))}</p>${meta}`;
  }).join('\n    ');
  return `
<figure class="sim">
  <span class="sim-label">${esc(label)}</span>
  <div class="phone">
    <p class="phone-top"><strong>${esc(who)}</strong>${esc(sub)}</p>
    ${items}
    ${foot ? `<p class="phone-foot">${foot}</p>` : ''}
  </div>
  ${caption ? `<figcaption class="sim-caption">${caption}</figcaption>` : ''}
</figure>`;
}

export function mailSim({ from, subject, body, caption, label = 'Simulation' }) {
  return `
<figure class="sim">
  <span class="sim-label">${esc(label)}</span>
  <div class="mailbox">
    <p class="mailbox-head"><strong>${esc(from)}</strong><br>Objet : ${withFields(subject)}</p>
    <div class="mailbox-body">${withFields(dedent(body))}</div>
  </div>
  ${caption ? `<figcaption class="sim-caption">${caption}</figcaption>` : ''}
</figure>`;
}

export function timeline(items) {
  return `
<ol class="timeline">
${items.map((i) => `  <li${i.stop ? ' class="stop"' : ''}><span class="day">${i.day}</span><p>${i.text}</p></li>`).join('\n')}
</ol>`;
}

export function toc(items) {
  return `
<nav class="toc" aria-label="Sommaire">
  <p>Sommaire</p>
  <ol>
${items.map(([id, label]) => `    <li><a href="#${id}">${label}</a></li>`).join('\n')}
  </ol>
</nav>`;
}

export function note(title, html, kind = '') {
  return `
<aside class="note${kind ? ` note-${kind}` : ''}">
  ${title ? `<span class="note-title">${title}</span>` : ''}
  ${html}
</aside>`;
}

export function linkList(items) {
  return `
<ul class="links">
${items.map((i) => `  <li><a href="${i.href}">${i.label}</a>${i.text ? `<p>${i.text}</p>` : ''}</li>`).join('\n')}
</ul>`;
}

export function faq(items) {
  return `
<div class="faq">
${items.map((i) => `  <h3>${i.q}</h3>\n  <p>${i.a}</p>`).join('\n')}
</div>`;
}

export function ctaBox({ title, text, links, level = 2 }) {
  const h = `h${level}`;
  return `
<section class="cta-box">
  <${h}>${title}</${h}>
  <p>${text}</p>
  <p class="actions">${links.map((l, i) => `<a class="btn${i ? ' btn-line' : ''}" href="${l.href}">${l.label}</a>`).join(' ')}</p>
</section>`;
}

export function authorBox() {
  return `
<div class="author">
  <img src="/assets/img/mathys-192.webp" alt="Portrait de Mathys Dumillier" width="72" height="72" loading="lazy">
  <p><strong>Mathys Dumillier</strong>, fondateur de Fluxairum, basé à Saint-Étienne. Je développe des outils d'automatisation pour les entreprises du bâtiment. <a href="/a-propos">Ma façon de travailler</a>.</p>
</div>`;
}

export const tel = (label = SITE.phoneDisplay) => `<a href="tel:${SITE.phone}">${label}</a>`;
export const waLink = (msg) => `${SITE.whatsapp}?text=${encodeURIComponent(msg)}`;
