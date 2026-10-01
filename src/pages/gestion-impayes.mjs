import { SITE } from '../site.mjs';
import { phoneSim, faq } from '../components.mjs';

export default {
  slug: 'gestion-impayes',
  kind: 'service',
  navParent: '/gestion-impayes',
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
      <p class="kicker">Prestation · artisans et PME du bâtiment</p>
      <h1>Gestion des impayés : suivi et relance des factures</h1>
      <p class="lead">Une facture échue que personne ne relance peut traîner des semaines. Relancer prend du temps et c'est rarement agréable. L'outil suit chaque échéance, relance poliment à J+1, J+7 et J+15, et vous laisse décider de la suite.</p>
      <p class="actions"><a class="btn" href="tel:${SITE.phone}">Appeler le ${SITE.phoneDisplay}</a> <a class="btn btn-line" href="${SITE.cal}" rel="noopener" target="_blank">Réserver un appel de 15 minutes</a></p>
      <p class="muted small">À partir de ${SITE.priceFrom}, prix fixe. Pas d'abonnement obligatoire.</p>
    </div>
    ${phoneSim({
      who: 'M. Roche',
      sub: 'Facture n° 2026-089 · 1 840 €',
      messages: [
        { dir: 'out', text: "Bonjour M. Roche, c'est Sarah, de l'entreprise Faure. La facture n° 2026-089 (1 840 €) était à régler le 12 septembre. Pouvez-vous me dire quand le virement sera fait ?", meta: 'Relance automatique, J+7' },
        { dir: 'in', text: 'Désolé, un oubli de ma part. Je fais le virement ce soir.', meta: '11 h 20' },
      ],
      foot: 'Réponse reçue : la séquence s\'arrête et Sarah est prévenue.',
      caption: 'Simulation, noms fictifs.',
    })}
  </div>
</section>

<section class="section section-sand">
  <div class="wrap prose">
    <h2>Ce qui se passe quand personne ne suit les factures</h2>
    <ul>
      <li>On ne sait plus très bien qui a payé, qui doit encore, et depuis quand.</li>
      <li>La première relance part trop tard, quand la facture a déjà un mois de retard.</li>
      <li>On n'ose pas relancer un client avec qui le chantier s'est bien passé.</li>
      <li>L'acompte n'est pas réglé, et le chantier démarre quand même.</li>
      <li>Sur un chantier long, les situations de travaux impayées s'additionnent.</li>
    </ul>
    <p>Rien de tout cela ne vient d'un mauvais client. C'est un problème de suivi, et le suivi s'automatise très bien.</p>
  </div>
</section>

<section class="section">
  <div class="wrap two-col">
    <div>
      <h2>Ce que fait l'outil</h2>
      <ul class="checklist">
        <li>Il note la date d'échéance de chaque facture : acompte, situation de travaux, solde.</li>
        <li>Il relance par mail à J+1, par mail et SMS à J+7, puis une dernière fois à J+15 en annonçant la mise en demeure.</li>
        <li>Il s'arrête dès que le client répond ou que vous marquez la facture comme payée.</li>
        <li>Il vous alerte avant toute mise en demeure : la décision reste la vôtre.</li>
        <li>Il vous montre les factures à venir, en retard, relancées et payées.</li>
      </ul>
    </div>
    <div>
      <h2>Le calendrier type</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Quand</th><th>Canal</th><th>Message</th></tr></thead>
          <tbody>
            <tr><td>J-3 (en option)</td><td>Mail</td><td>Rappel de l'échéance, pour les grosses factures</td></tr>
            <tr><td>J+1</td><td>Mail</td><td>Rappel courtois, facture jointe</td></tr>
            <tr><td>J+7</td><td>Mail + SMS</td><td>Demande d'une date de paiement</td></tr>
            <tr><td>J+15</td><td>Mail + SMS</td><td>Dernière relance avant mise en demeure</td></tr>
            <tr><td>Ensuite</td><td>Vous</td><td>Appel, arrangement ou mise en demeure : vous décidez</td></tr>
          </tbody>
        </table>
      </div>
      <p class="small muted">J+1 = le lendemain de la date d'échéance écrite sur la facture.</p>
    </div>
  </div>
</section>

<section class="section section-sand">
  <div class="wrap prose">
    <h2>Vous gardez la main</h2>
    <p>L'outil relance, il n'engage aucune procédure. Le ton des messages est défini avec vous : on ne parle pas de la même façon à un client fidèle et à une entreprise générale qui paie toujours en retard.</p>
    <p>Les messages s'adaptent aussi au type de client. La mention des pénalités de retard et de l'indemnité forfaitaire de 40 € n'apparaît que pour les clients professionnels : c'est à eux seuls qu'elle peut être réclamée.</p>
    <p>Vous préférez commencer à la main ? Le guide <a href="/relance-facture-impayee">relance de facture impayée : modèles de mail, SMS et lettre</a> donne le calendrier, les textes à copier et ce que dit la loi.</p>
  </div>
</section>

<section class="section">
  <div class="wrap prose">
    <h2>Questions fréquentes</h2>
    ${faq([
      { q: 'Que se passe-t-il si le client ne paie toujours pas ?', a: "L'outil s'arrête et vous alerte. Mise en demeure, injonction de payer ou arrangement : c'est votre décision. Le guide sur la relance de facture impayée explique ces étapes." },
      { q: 'Peut-on relancer un acompte avant le démarrage du chantier ?', a: "Oui, c'est l'un des cas les plus utiles : la facture d'acompte est relancée avant la date de démarrage prévue, et vous êtes prévenu si elle n'est pas réglée." },
      { q: 'Est-ce que ça fonctionne avec mon logiciel de facturation ?', a: "L'outil part de ce que vous utilisez déjà : logiciel, tableur ou factures PDF envoyées par mail. On regarde ensemble la façon la plus simple de récupérer les échéances." },
      { q: 'Combien ça coûte ?', a: `À partir de ${SITE.priceFrom}, prix fixe annoncé après un appel de 15 minutes. Pas d'abonnement obligatoire. Les frais d'envoi des SMS dépendent du fournisseur choisi et sont chiffrés dans la proposition.` },
    ])}
  </div>
</section>
`,
};
