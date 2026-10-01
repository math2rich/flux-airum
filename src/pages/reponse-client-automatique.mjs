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
      <p class="kicker">Prestation · artisans et PME du bâtiment</p>
      <h1>Réponse client automatique, même pendant le chantier</h1>
      <p class="lead">Un client écrit à 21 h, un samedi, ou pendant que vous êtes sur un toit. Sans réponse, il appelle quelqu'un d'autre. L'outil lui répond tout de suite, lui dit quand vous le rappellerez, et vous signale ce qui est urgent.</p>
      <p class="actions"><a class="btn" href="tel:${SITE.phone}">Appeler le ${SITE.phoneDisplay}</a> <a class="btn btn-line" href="${SITE.cal}" rel="noopener" target="_blank">Réserver un appel de 15 minutes</a></p>
      <p class="muted small">À partir de ${SITE.priceFrom}, prix fixe. Pas d'abonnement obligatoire.</p>
    </div>
    ${phoneSim({
      who: 'Plomberie Lopez',
      sub: 'Message reçu à 21 h 48',
      messages: [
        { dir: 'in', text: "Bonjour, j'ai une fuite sous l'évier, vous pouvez passer cette semaine ?", meta: '21 h 48' },
        { dir: 'out', text: "Bonsoir, merci pour votre message. Je suis en dehors de mes horaires : je vous rappelle demain avant 9 h. En attendant, si l'eau coule encore, coupez l'arrivée d'eau générale. Thomas, Plomberie Lopez", meta: 'Réponse automatique, 21 h 48' },
      ],
      foot: 'Demain matin, la demande attend Thomas en haut de sa liste.',
      caption: 'Simulation, noms fictifs.',
    })}
  </div>
</section>

<section class="section section-sand">
  <div class="wrap prose">
    <h2>Le problème des messages sans réponse</h2>
    <p>Les demandes arrivent par SMS, par WhatsApp, par le formulaire du site, souvent au pire moment. Vous ne pouvez pas répondre les mains dans le béton ou au volant. Le client, lui, ne sait pas si son message a été lu : il continue à chercher.</p>
    <p>Une réponse immédiate ne remplace pas votre rappel. Elle montre au client qu'il a été entendu, et lui dit quand vous reviendrez vers lui.</p>
  </div>
</section>

<section class="section">
  <div class="wrap two-col">
    <div>
      <h2>Ce que fait l'outil</h2>
      <ul class="checklist">
        <li>Il accuse réception tout de suite, sur le canal utilisé par le client : SMS, WhatsApp ou formulaire du site.</li>
        <li>Il adapte la réponse à l'heure : en journée, le soir, le week-end, pendant vos congés.</li>
        <li>Il repère les demandes courantes que vous avez listées (devis, rendez-vous, urgence) et répond en conséquence.</li>
        <li>Il vous signale les urgences et vous présente les demandes du jour dans une seule liste.</li>
      </ul>
    </div>
    <div>
      <h2>Ce qu'il ne fait pas</h2>
      <ul>
        <li>Il ne donne ni prix ni date d'intervention à votre place.</li>
        <li>Il ne répond pas à une réclamation : il vous la transmet.</li>
        <li>Il ne fait pas semblant d'être vous : le client sait qu'il s'agit d'une réponse automatique.</li>
      </ul>
    </div>
  </div>
</section>

<section class="section section-sand">
  <div class="wrap prose">
    <h2>Questions fréquentes</h2>
    ${faq([
      { q: 'Est-ce un chatbot générique ?', a: "Non. Les réponses sont écrites avec vous, à partir des demandes que vous recevez vraiment et de votre façon d'y répondre." },
      { q: "Et si le client pose une question que l'outil ne connaît pas ?", a: "Il le remercie, lui dit quand vous le rappellerez et vous transmet la demande. L'objectif est qu'aucun message ne reste sans accusé de réception, pas de remplacer le contact humain." },
      { q: 'Quels canaux sont possibles ?', a: 'SMS, WhatsApp et formulaire du site, selon ce que vos clients utilisent. Le plus simple est de commencer par un seul canal.' },
      { q: 'Combien ça coûte ?', a: `À partir de ${SITE.priceFrom}, prix fixe annoncé après un appel de 15 minutes. Pas d'abonnement obligatoire.` },
    ])}
    <p>Autre tâche liée : <a href="/relance-client-automatique">la relance client automatique</a>, pour les clients qui ont reçu un devis et ne répondent plus.</p>
  </div>
</section>
`,
};
