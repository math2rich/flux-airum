import { SITE } from '../site.mjs';
import { phoneSim, tpl, faq } from '../components.mjs';

export default {
  slug: 'sms-rappel-rendez-vous',
  kind: 'service',
  navParent: '/automatisation-taches-repetitives',
  keyword: 'SMS rappel rendez-vous',
  title: 'SMS de rappel de rendez-vous pour artisans | Fluxairum',
  description: "La veille, votre client confirme son rendez-vous par SMS. Le jour même, il est prévenu de votre arrivée. Le SMS de rappel de rendez-vous pour les artisans.",
  h1: 'SMS de rappel de rendez-vous avant chaque intervention',
  modified: '2026-10-01',
  crumbs: [['Prestations', '/automatisation-taches-repetitives'], ['SMS de rappel de rendez-vous']],
  service: { name: 'SMS de rappel de rendez-vous', type: 'Confirmation et rappel automatique des rendez-vous', audience: 'Artisans et dépanneurs' },
  contactTitle: 'Parlons de vos rendez-vous manqués',
  waMessage: 'Bonjour, je souhaite discuter des SMS de rappel de rendez-vous.',
  body: `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <h1>SMS de rappel de rendez-vous avant chaque intervention</h1>
      <p class="lead">Vous arrivez à l'heure, et personne n'ouvre. L'outil envoie un SMS la veille pour faire confirmer le rendez-vous, puis un message au moment où vous partez chez le client.</p>
      <p class="actions"><a class="btn" href="tel:${SITE.phone}">Appeler le ${SITE.phoneDisplay}</a><a class="btn-line" href="${SITE.cal}" rel="noopener" target="_blank">Réserver un appel de 15 minutes</a></p>
      <p class="price-note">${SITE.priceNote}</p>
    </div>
    ${phoneSim({
      who: 'Mme Roux',
      sub: 'Intervention du jeudi 9 octobre',
      messages: [
        { dir: 'out', text: "Bonjour Mme Roux, rappel : l'entreprise Faure passe demain entre 14 h et 16 h pour votre chauffe-eau. Répondez 1 pour confirmer, 2 pour changer de date.", meta: 'La veille, 17 h' },
        { dir: 'in', text: '1' },
        { dir: 'out', text: 'Bonjour Mme Roux, notre technicien est en route. Arrivée chez vous vers 14 h 20.', meta: 'Le jour même, 13 h 58' },
      ],
      caption: 'Exemple fictif.',
    })}
  </div>
</section>

<section class="section">
  <div class="wrap two-col">
    <div>
      <h2>Comment ça marche</h2>
      <ol>
        <li>La veille, le client reçoit un SMS avec le créneau. Il répond 1 pour confirmer, 2 pour changer de date.</li>
        <li>S'il répond 2, ou s'il ne répond pas, vous êtes prévenu : vous l'appelez avant de vous déplacer.</li>
        <li>Le jour même, vous appuyez sur « Je pars » : le client reçoit l'heure d'arrivée estimée.</li>
      </ol>
    </div>
    <div>
      <h2>Ce qu'il ne fait pas</h2>
      <ul>
        <li>Il ne suit pas vos techniciens en continu : l'heure d'arrivée est calculée au moment du départ, à partir de l'adresse.</li>
        <li>Il ne déplace pas un rendez-vous tout seul : c'est vous qui rappelez le client.</li>
        <li>Il n'envoie rien en dehors des rendez-vous prévus.</li>
      </ul>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap prose">
    <h2>Trois SMS à copier pour commencer à la main</h2>
    <p>Ils tiennent chacun dans un seul SMS. Remplacez les [champs].</p>
    ${tpl({ id: 'sms-veille', kind: 'SMS', title: 'La veille du rendez-vous', text: 'Bonjour [Prénom], rappel : [Entreprise] passe demain entre [heure] et [heure] pour [intervention]. Répondez 1 pour confirmer, 2 pour changer de date.' })}
    ${tpl({ id: 'sms-depart', kind: 'SMS', title: 'Au moment de partir', text: 'Bonjour [Prénom], [Votre prénom] de [Entreprise] est en route. Arrivée chez vous vers [heure].' })}
    ${tpl({ id: 'sms-report', kind: 'SMS', title: 'Le client demande un report', text: "Bonjour [Prénom], bien noté pour le report. Je vous appelle aujourd'hui pour fixer une autre date. [Votre prénom], [Entreprise]" })}

    <h2>Questions fréquentes</h2>
    ${faq([
      { q: 'Le technicien est-il géolocalisé ?', a: "Non. L'heure d'arrivée est calculée une seule fois, quand il appuie sur « Je pars ». Il n'y a aucun suivi en continu." },
      { q: 'Est-ce que ça marche avec mon agenda ?', a: "L'outil part de votre agenda ou de votre planning actuel. On regarde ensemble la façon la plus simple de récupérer les rendez-vous du lendemain." },
      { q: 'Combien ça coûte ?', a: SITE.priceFaq },
    ])}
    <p class="inline-links">À voir aussi : <a href="/rappel-entretien-chaudiere">le rappel d'entretien de chaudière</a>, <a href="/reponse-client-automatique">la réponse client automatique hors horaires</a>.</p>
  </div>
</section>
`,
};
