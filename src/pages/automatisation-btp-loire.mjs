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
  contactIntro: "Appelez-moi ou laissez un message. Après un premier échange de 15 minutes, on peut se voir chez vous, au dépôt ou au bureau, n'importe où dans la Loire.",
  waMessage: "Bonjour, j'ai une entreprise du bâtiment dans la Loire et je souhaite discuter d'un projet d'automatisation.",
  body: `
<section class="page-head wrap">
  <p class="kicker">Saint-Étienne · Loire (42)</p>
  <h1>Automatisation pour les entreprises du bâtiment dans la Loire</h1>
  <div class="prose">
    <p class="lead">Je suis basé à Saint-Étienne. Pour les entreprises du bâtiment de la Loire, on peut se voir : chez vous, au dépôt ou au bureau, pour regarder ensemble ce qui vous prend du temps chaque semaine.</p>
    <p class="actions"><a class="btn" href="tel:${SITE.phone}">Appeler le ${SITE.phoneDisplay}</a> <a class="btn btn-line" href="${SITE.gbp}" rel="noopener" target="_blank">Voir ma fiche Google</a></p>
  </div>
</section>

<section class="section section-sand">
  <div class="wrap">
    <div class="section-head">
      <h2>Ce que j'automatise pour les entreprises de la Loire</h2>
      <p>Les mêmes tâches que partout ailleurs, avec un avantage : on peut en parler en face à face.</p>
    </div>
    <ul class="rows">
      <li><h3>Relance de devis</h3><div><p>Mail, puis SMS, puis rappel pour vous. Tout s'arrête dès que le client répond.</p><a href="/relance-devis-automatique">La relance de devis automatique</a></div></li>
      <li><h3>Factures impayées</h3><div><p>Relances à J+1, J+7 et J+15 après l'échéance, puis alerte avant mise en demeure.</p><a href="/gestion-impayes">La gestion des impayés</a></div></li>
      <li><h3>Avis Google</h3><div><p>Une demande d'avis à chaque client, à chaque fin de chantier.</p><a href="/gestion-avis-google">La demande d'avis Google</a></div></li>
      <li><h3>Devis et factures</h3><div><p>Des documents préparés à partir de la fiche d'intervention, sans ressaisie.</p><a href="/automatisation-facturation">L'automatisation des devis et factures</a></div></li>
      <li><h3>Messages hors horaires</h3><div><p>Un accusé de réception immédiat, et les urgences signalées.</p><a href="/reponse-client-automatique">La réponse client automatique</a></div></li>
    </ul>
    <p><a href="/automatisation-taches-repetitives">Toutes les tâches répétitives que l'on peut automatiser dans une entreprise du bâtiment</a></p>
  </div>
</section>

<section class="section">
  <div class="wrap two-col">
    <div>
      <h2>Où j'interviens</h2>
      <p>Saint-Étienne et sa métropole (Saint-Chamond, Firminy, Andrézieux-Bouthéon, Saint-Just-Saint-Rambert), la plaine du Forez autour de Montbrison et Feurs, et le Roannais.</p>
      <p>Ailleurs en France, un réseau de représentants locaux vous met en relation avec moi, et le travail se fait à distance.</p>
    </div>
    <div>
      <h2>Pourquoi se voir sur place</h2>
      <p>Une automatisation utile part de votre façon de travailler : vos devis, votre logiciel, vos habitudes avec les clients. Devant vos vrais documents, on voit vite ce qui vaut la peine d'être automatisé, et ce qui ne le vaut pas.</p>
    </div>
  </div>
</section>

<section class="section section-sand">
  <div class="wrap prose">
    <h2>Comment ça se passe</h2>
    <ol>
      <li>Un appel de 15 minutes, pour repérer la tâche qui vous coûte le plus de temps.</li>
      <li>Si c'est utile, un rendez-vous chez vous, dans la Loire.</li>
      <li>Une proposition à prix fixe sous 48 h, à partir de ${SITE.priceFrom}.</li>
      <li>La mise en service, puis des ajustements les premières semaines.</li>
    </ol>
    <p>Je démarre : aucune entreprise, dans la Loire ou ailleurs, n'utilise encore mes outils au quotidien. Les exemples du site sont des simulations. <a href="/a-propos">Qui je suis et comment je travaille</a>.</p>
  </div>
</section>
`,
};
