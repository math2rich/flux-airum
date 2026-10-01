import { SITE } from '../site.mjs';
import { phoneSim, faq } from '../components.mjs';

export default {
  slug: 'rappel-entretien-chaudiere',
  kind: 'service',
  navParent: '/automatisation-taches-repetitives',
  keyword: 'rappel entretien chaudière',
  title: "Rappel d'entretien chaudière automatique pour chauffagistes",
  description: "Onze mois après la dernière visite, vos clients reçoivent un rappel d'entretien de chaudière ou de pompe à chaleur, avec un lien pour réserver un créneau.",
  h1: "Rappel d'entretien de chaudière automatique",
  modified: '2026-10-01',
  crumbs: [['Prestations', '/automatisation-taches-repetitives'], ["Rappel d'entretien annuel"]],
  service: { name: "Rappel d'entretien annuel automatique", type: 'Relance automatique des entretiens annuels', audience: 'Chauffagistes, plombiers-chauffagistes et climaticiens' },
  contactTitle: 'Parlons de vos contrats d\'entretien',
  waMessage: "Bonjour, je souhaite discuter du rappel automatique des entretiens annuels.",
  body: `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <h1>Rappel d'entretien de chaudière automatique</h1>
      <p class="lead">L'entretien d'une chaudière est obligatoire tous les ans, mais c'est presque toujours au chauffagiste d'y penser pour son client. L'outil prévient chaque client onze mois après sa dernière visite, avec un lien pour choisir son créneau.</p>
      <p class="actions"><a class="btn" href="tel:${SITE.phone}">Appeler le ${SITE.phoneDisplay}</a><a class="btn-line" href="${SITE.cal}" rel="noopener" target="_blank">Réserver un appel de 15 minutes</a></p>
      <p class="price-note">${SITE.priceNote}</p>
    </div>
    ${phoneSim({
      who: 'M. Faure',
      sub: 'Dernier entretien : 14 novembre 2025',
      messages: [
        { dir: 'out', text: "Bonjour M. Faure, c'est Thomas, de Lopez Chauffage. L'entretien annuel de votre chaudière arrive à échéance. Choisissez votre créneau ici : [lien de réservation]. STOP pour ne plus recevoir ce rappel.", meta: 'Rappel automatique, 11 mois après la visite' },
        { dir: 'in', text: "Merci, j'ai réservé le 6 novembre." },
      ],
      foot: 'Créneau réservé : le rappel s\'arrête.',
      caption: 'Exemple fictif.',
    })}
  </div>
</section>

<section class="section">
  <div class="wrap prose">
    <h2>Ce que dit la règle</h2>
    <p>L'entretien est obligatoire chaque année civile pour les chaudières au fioul, au gaz, au bois, au charbon ou multicombustibles de 4 à 400 kW. L'obligation concerne aussi les pompes à chaleur et les appareils de chauffage avec ventilation. Après sa visite, le chauffagiste remet une attestation d'entretien dans les 15 jours, par mail si besoin.</p>
    <p class="small muted">Source : <a href="https://www.service-public.gouv.fr/particuliers/vosdroits/F20760" rel="noopener" target="_blank">service-public.fr, entretien annuel de la chaudière</a>, fiche vérifiée le 19 mai 2025.</p>
    <p>Vos clients le savent rarement, et l'oublient presque toujours. Un rappel au bon moment leur rend service, et vous évite de tout rappeler vous-même à la rentrée.</p>
  </div>
</section>

<section class="section">
  <div class="wrap two-col">
    <div>
      <h2>Ce que fait l'outil</h2>
      <ul class="checklist">
        <li>Il lit la date du dernier entretien dans votre fichier clients ou vos factures.</li>
        <li>Onze mois plus tard, il envoie un SMS ou un mail avec un lien de réservation.</li>
        <li>Le client choisit son créneau dans votre agenda, sans vous appeler.</li>
        <li>Sans réponse, un seul rappel, puis plus rien.</li>
        <li>Chaque message permet de se désinscrire, par STOP ou par un lien.</li>
      </ul>
    </div>
    <div>
      <h2>Ce qu'il vous faut</h2>
      <ul>
        <li>Un fichier clients avec la date du dernier passage : un tableur suffit.</li>
        <li>Un agenda en ligne pour proposer des créneaux. Si vous n'en avez pas, on en met un en place.</li>
        <li>Un message relu et validé par vous avant le premier envoi.</li>
      </ul>
      <p class="muted">La même mécanique sert à tout entretien à date fixe : climatisation, adoucisseur, VMC, contrat de toiture.</p>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap prose">
    <h2>Questions fréquentes</h2>
    ${faq([
      { q: "Et les clients qui n'ont pas fait l'entretien depuis plus d'un an ?", a: 'Ils peuvent recevoir un message unique au démarrage, pour reprendre contact. Ensuite, le rappel suit la date de leur dernière visite.' },
      { q: 'Le client peut-il arrêter les rappels ?', a: 'Oui, en répondant STOP ou par le lien de désinscription présent dans chaque message.' },
      { q: 'Combien ça coûte ?', a: SITE.priceFaq },
    ])}
    <p class="inline-links">À voir aussi : <a href="/sms-rappel-rendez-vous">le SMS de rappel de rendez-vous</a>, <a href="/relance-devis-plombier-chauffagiste">la relance de devis pour plombier-chauffagiste</a>, <a href="/gestion-avis-google">la demande d'avis Google après l'entretien</a>.</p>
  </div>
</section>
`,
};
