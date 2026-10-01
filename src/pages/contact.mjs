import { SITE } from '../site.mjs';
import { esc, waLink } from '../components.mjs';
import { contactForm } from '../layout.mjs';

export default {
  slug: 'contact',
  kind: 'contact',
  keyword: 'contacter Fluxairum',
  title: 'Contacter Fluxairum : appel, WhatsApp ou formulaire',
  description: "Contacter Fluxairum : appelez le 06 49 45 45 32, écrivez sur WhatsApp ou laissez un message. Réponse sous 24 h, premier échange de 15 minutes.",
  h1: 'Contacter Fluxairum',
  modified: '2026-10-01',
  crumbs: [['Contact']],
  contact: false,
  body: `
<section class="hero">
  <div class="wrap">
    <h1>Contacter Fluxairum</h1>
    <div class="prose">
      <p class="lead">Le plus simple est de m'appeler. Si je ne décroche pas, laissez un message ou écrivez sur WhatsApp : je vous réponds sous 24 h.</p>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap contact-grid">
    <div>
      <h2>Par téléphone, WhatsApp ou mail</h2>
      <ul class="contact-ways">
        <li><span>Téléphone</span><a class="big-tel" href="tel:${SITE.phone}">${SITE.phoneDisplay}</a></li>
        <li><span>WhatsApp</span><a href="${esc(waLink("Bonjour, je souhaite discuter d'un projet d'automatisation."))}" rel="noopener" target="_blank">Écrire sur WhatsApp</a></li>
        <li><span>Choisir un créneau</span><a href="${SITE.cal}" rel="noopener" target="_blank">Réserver un appel de 15 minutes</a></li>
        <li><span>Mail</span><a href="mailto:${SITE.email}">${SITE.email}</a></li>
      </ul>
      <p class="small muted">Basé à Saint-Étienne. Rendez-vous possible dans toute la Loire ; ailleurs en France, par téléphone ou via un représentant local. <a href="${SITE.gbp}" rel="noopener" target="_blank">Voir ma fiche Google</a>.</p>
    </div>
    <div>
      <h2>Ou laissez un message</h2>
      ${contactForm({ slug: 'contact' })}
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap two-col">
    <div>
      <h2>Ce qui se passe ensuite</h2>
      <ol>
        <li>Je vous rappelle sous 24 h.</li>
        <li>On échange 15 minutes sur la tâche qui vous prend le plus de temps.</li>
        <li>Si une automatisation vaut le coup, vous recevez sous 48 h une proposition chiffrée : ${SITE.priceText}.</li>
        <li>Rien n'est engagé avant votre accord écrit.</li>
      </ol>
    </div>
    <div>
      <h2>Pour gagner du temps pendant l'appel</h2>
      <ul>
        <li>La tâche qui revient le plus souvent : relances de devis, factures, messages, avis.</li>
        <li>Les outils que vous utilisez : logiciel de devis, tableur, agenda, messagerie.</li>
        <li>Un exemple de devis ou de facture, si vous l'avez sous la main.</li>
      </ul>
    </div>
  </div>
</section>
`,
};
