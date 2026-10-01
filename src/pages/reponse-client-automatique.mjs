import { SITE } from '../site.mjs';
import { phoneSim, faq } from '../components.mjs';

export default {
  slug: 'reponse-client-automatique',
  kind: 'service',
  navParent: '/automatisation-taches-repetitives',
  keyword: 'réponse client automatique',
  title: 'Réponse client automatique hors horaires | Fluxairum',
  description: "Un client écrit le soir ou pendant le chantier : il reçoit une réponse immédiate, et vous êtes alerté des urgences. Réponse client automatique pour le BTP.",
  h1: 'Réponse client automatique, même pendant le chantier',
  modified: '2026-10-01',
  crumbs: [['Prestations', '/automatisation-taches-repetitives'], ['Réponse client automatique']],
  service: { name: 'Réponse client automatique', type: 'Réponse automatique aux messages clients hors horaires' },
  contactTitle: 'Parlons des messages que vous recevez',
  waMessage: 'Bonjour, je souhaite discuter de la réponse automatique aux messages de mes clients.',
  body: `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <h1>Réponse client automatique, même pendant le chantier</h1>
      <p class="lead">Un client écrit à 21 h ou pendant que vous êtes sur un toit. Sans réponse, il appelle quelqu'un d'autre. L'outil lui répond tout de suite, lui dit quand vous le rappellerez, et vous signale les urgences.</p>
      <p class="actions"><a class="btn" href="tel:${SITE.phone}">Appeler le ${SITE.phoneDisplay}</a><a class="btn-line" href="${SITE.cal}" rel="noopener" target="_blank">Réserver un appel de 15 minutes</a></p>
      <p class="small muted">À partir de ${SITE.priceFrom}, prix fixe, sans abonnement.</p>
    </div>
    ${phoneSim({
      who: 'Plomberie Lopez',
      sub: 'Message reçu à 21 h 48',
      messages: [
        { dir: 'in', text: "Bonjour, j'ai une fuite sous l'évier, vous pouvez passer cette semaine ?" },
        { dir: 'out', text: "Bonsoir, merci pour votre message. Je suis en dehors de mes horaires : je vous rappelle demain avant 9 h. En attendant, coupez l'arrivée d'eau générale. Thomas", meta: 'Réponse automatique, 21 h 48' },
      ],
      caption: 'Exemple fictif.',
    })}
  </div>
</section>

<section class="section">
  <div class="wrap two-col">
    <div>
      <h2>Ce que fait l'outil</h2>
      <ul class="checklist">
        <li>Il accuse réception tout de suite, par SMS, WhatsApp ou sur le formulaire du site.</li>
        <li>Il adapte la réponse à l'heure : journée, soir, week-end, congés.</li>
        <li>Il repère les demandes que vous avez listées (devis, rendez-vous, urgence).</li>
        <li>Il vous signale les urgences et range les autres demandes pour le lendemain.</li>
      </ul>
    </div>
    <div>
      <h2>Ce qu'il ne fait pas</h2>
      <ul>
        <li>Il ne donne ni prix ni date d'intervention à votre place.</li>
        <li>Il ne répond pas à une réclamation : il vous la transmet.</li>
        <li>Il ne se fait pas passer pour vous : le client sait que la réponse est automatique.</li>
      </ul>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap prose">
    <h2>Questions fréquentes</h2>
    ${faq([
      { q: 'Est-ce un chatbot générique ?', a: "Non. Les réponses sont écrites avec vous, à partir des demandes que vous recevez vraiment." },
      { q: "Et si la question n'est pas prévue ?", a: "Le client est remercié, il sait quand vous le rappellerez, et la demande vous est transmise." },
      { q: 'Combien ça coûte ?', a: `À partir de ${SITE.priceFrom}, prix fixe annoncé après un appel de 15 minutes, sans abonnement obligatoire.` },
    ])}
    <p class="inline-links">Pour les clients qui ont reçu un devis et ne répondent plus : <a href="/relance-client-automatique">la relance client automatique</a>.</p>
  </div>
</section>
`,
};
