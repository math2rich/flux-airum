import { SITE } from '../site.mjs';

export default {
  slug: 'automatisation-btp-loire',
  kind: 'local',
  keyword: 'automatisation bâtiment Loire',
  title: 'Automatisation pour le bâtiment dans la Loire | Fluxairum',
  description: "Automatisation pour les entreprises du bâtiment de la Loire, depuis Saint-Étienne : relances de devis, factures, avis. Roanne, Montbrison, Firminy, Feurs.",
  h1: 'Automatisation pour les entreprises du bâtiment dans la Loire',
  modified: '2026-10-01',
  crumbs: [['Automatisation dans la Loire']],
  service: {
    name: 'Automatisation pour les entreprises du bâtiment dans la Loire',
    type: 'Automatisation des tâches administratives',
    area: [{ '@type': 'AdministrativeArea', name: 'Loire', containedInPlace: { '@type': 'Country', name: 'France' } }],
  },
  ogKicker: 'Saint-Étienne · Loire',
  contactTitle: 'On se voit dans la Loire ?',
  contactIntro: "Après un premier échange de 15 minutes, on peut se voir chez vous, au dépôt ou au bureau, n'importe où dans la Loire.",
  waMessage: "Bonjour, j'ai une entreprise du bâtiment dans la Loire et je souhaite discuter d'un projet d'automatisation.",
  body: `
<section class="hero">
  <div class="wrap">
    <h1>Automatisation pour les entreprises du bâtiment dans la Loire</h1>
    <div class="prose">
      <p class="lead">Je suis basé à Saint-Étienne. Pour les entreprises du bâtiment de la Loire, on peut se voir chez vous, au dépôt ou au bureau, pour regarder ensemble ce qui vous prend du temps chaque semaine.</p>
      <p class="actions"><a class="btn" href="tel:${SITE.phone}">Appeler le ${SITE.phoneDisplay}</a><a class="btn-line" href="${SITE.gbp}" rel="noopener" target="_blank">Voir ma fiche Google</a></p>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <h2>Ce que j'automatise pour les entreprises de la Loire</h2>
    </div>
    <ul class="svc">
      <li><h3><a href="/relance-devis-automatique">Relance de devis</a></h3><p>SMS, puis mail avec le devis, puis rappel pour vous. Tout s'arrête dès que le client répond.</p></li>
      <li><h3><a href="/gestion-impayes">Factures impayées</a></h3><p>Relances à J+1, J+7 et J+15, puis alerte avant mise en demeure.</p></li>
      <li><h3><a href="/gestion-avis-google">Avis Google</a></h3><p>Une demande d'avis à chaque client, à chaque fin de chantier.</p></li>
      <li><h3><a href="/automatisation-facturation">Devis et factures</a></h3><p>Préparés à partir de la fiche d'intervention, sans ressaisie.</p></li>
      <li><h3><a href="/reponse-client-automatique">Messages hors horaires</a></h3><p>Un accusé de réception immédiat, et les urgences signalées.</p></li>
      <li><h3><a href="/automatisation-taches-repetitives">Toutes les tâches automatisables</a></h3><p>Ce qui s'automatise, et ce qu'il vaut mieux garder.</p></li>
    </ul>
  </div>
</section>

<section class="section">
  <div class="wrap two-col">
    <div>
      <h2>Où j'interviens</h2>
      <p>Saint-Étienne et sa métropole (Saint-Chamond, Firminy, Andrézieux-Bouthéon, Saint-Just-Saint-Rambert), la plaine du Forez autour de Montbrison et Feurs, et le Roannais.</p>
      <p class="muted">Ailleurs en France, un réseau de représentants locaux vous met en relation avec moi, et le travail se fait à distance.</p>
    </div>
    <div>
      <h2>Comment ça se passe</h2>
      <ol>
        <li>Un appel de 15 minutes pour repérer la tâche qui vous coûte le plus.</li>
        <li>Si c'est utile, un rendez-vous chez vous, dans la Loire.</li>
        <li>Une proposition chiffrée sous 48 h : ${SITE.priceText}.</li>
      </ol>
      <p class="muted">Je démarre : aucune entreprise n'utilise encore mes outils au quotidien, et les exemples du site sont des simulations. <a href="/a-propos">Qui je suis</a>.</p>
    </div>
  </div>
</section>
`,
};
