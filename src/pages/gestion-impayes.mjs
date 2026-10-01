import { SITE } from '../site.mjs';
import { phoneSim, faq } from '../components.mjs';

export default {
  slug: 'gestion-impayes',
  kind: 'service',
  navParent: '/automatisation-taches-repetitives',
  keyword: 'gestion des impayés',
  title: 'Gestion des impayés et suivi des factures BTP | Fluxairum',
  description: "Gestion des impayés pour le bâtiment : suivi des échéances, relances automatiques à J+1, J+7 et J+15, alerte avant mise en demeure. Vous gardez la main.",
  h1: 'Gestion des impayés : suivi et relance des factures',
  modified: '2026-10-01',
  crumbs: [['Prestations', '/automatisation-taches-repetitives'], ['Gestion des impayés']],
  service: { name: 'Gestion des impayés', type: 'Suivi et relance automatique des factures impayées' },
  contactTitle: 'Parlons de vos factures en retard',
  waMessage: 'Bonjour, je souhaite discuter du suivi de mes factures impayées.',
  body: `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <h1>Gestion des impayés : suivi et relance des factures</h1>
      <p class="lead">Une facture que personne ne relance peut traîner des semaines. L'outil suit chaque échéance, relance poliment à J+1, J+7 et J+15, et vous laisse décider de la suite.</p>
      <p class="actions"><a class="btn" href="tel:${SITE.phone}">Appeler le ${SITE.phoneDisplay}</a><a class="btn-line" href="${SITE.cal}" rel="noopener" target="_blank">Réserver un appel de 15 minutes</a></p>
      <p class="price-note">${SITE.priceNote}</p>
    </div>
    ${phoneSim({
      who: 'M. Roche',
      sub: 'Facture n° 2026-089 · 1 840 €',
      messages: [
        { dir: 'out', text: "Bonjour M. Roche, c'est Sarah, de l'entreprise Faure. La facture n° 2026-089 (1 840 €) était à régler le 12 septembre. Vous pouvez la régler par carte ici : [lien de paiement].", meta: 'Relance automatique, J+7' },
        { dir: 'in', text: "Désolé, un oubli de ma part. C'est payé." },
      ],
      foot: 'Paiement reçu : la séquence s\'arrête.',
      caption: 'Exemple fictif.',
    })}
  </div>
</section>

<section class="section">
  <div class="wrap two-col">
    <div>
      <h2>Ce que fait l'outil</h2>
      <ul class="checklist">
        <li>Il note l'échéance de chaque facture : acompte, situation de travaux, solde.</li>
        <li>Il relance par mail à J+1, par mail et SMS à J+7, puis une dernière fois à J+15.</li>
        <li>Chaque relance contient un lien pour payer par carte (Stripe), en deux clics.</li>
        <li>Il s'arrête dès que le client paie ou répond.</li>
        <li>Il garde la trace de chaque envoi (date, heure, canal), utile si vous devez aller plus loin.</li>
        <li>Il vous alerte avant toute mise en demeure : la décision reste la vôtre.</li>
      </ul>
    </div>
    <div>
      <h2>Le calendrier type</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Quand</th><th>Canal</th><th>Message</th></tr></thead>
          <tbody>
            <tr><td>J+1</td><td>Mail</td><td>Rappel courtois, facture jointe</td></tr>
            <tr><td>J+7</td><td>Mail + SMS</td><td>Demande d'une date de paiement</td></tr>
            <tr><td>J+15</td><td>Mail + SMS</td><td>Dernière relance avant mise en demeure</td></tr>
            <tr><td>Ensuite</td><td>Vous</td><td>Appel, arrangement ou mise en demeure</td></tr>
          </tbody>
        </table>
      </div>
      <p class="small muted">J+1 = le lendemain de la date d'échéance écrite sur la facture.</p>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap prose">
    <h2>Vous gardez la main</h2>
    <p>L'outil relance, il n'engage aucune procédure. Le ton est défini avec vous, et les messages s'adaptent au client : la mention des pénalités de retard et de l'indemnité forfaitaire de 40 € n'apparaît que pour les professionnels, les seuls à qui elle peut être réclamée.</p>
    <p>Pour commencer à la main : <a href="/relance-facture-impayee">relance de facture impayée, modèles de mail, SMS et lettre</a>.</p>
    <h2>Questions fréquentes</h2>
    ${faq([
      { q: 'Que se passe-t-il si le client ne paie toujours pas ?', a: "L'outil s'arrête et vous alerte. Mise en demeure, injonction de payer ou arrangement : c'est votre décision." },
      { q: 'Peut-on relancer un acompte avant le démarrage ?', a: "Oui : la facture d'acompte est relancée avant la date de démarrage prévue, et vous êtes prévenu si elle n'est pas réglée." },
      { q: 'Combien ça coûte ?', a: SITE.priceFaq },
    ])}
  </div>
</section>
`,
};
