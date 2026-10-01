import { SITE } from '../site.mjs';
import { phoneSim } from '../components.mjs';

export default {
  slug: 'automatisation-taches-repetitives',
  kind: 'hub',
  navParent: '/automatisation-taches-repetitives',
  keyword: 'automatisation tâches répétitives',
  title: 'Automatisation des tâches répétitives dans le bâtiment',
  description: "Automatisation des tâches répétitives d'une entreprise du bâtiment : relances, factures, avis, messages du soir. Ce qui s'automatise et par où commencer.",
  h1: 'Automatiser les tâches répétitives dans une entreprise du bâtiment',
  modified: '2026-10-01',
  crumbs: [['Prestations']],
  contactTitle: 'Par quelle tâche commencer ?',
  contactIntro: "Dites-moi ce qui vous prend le plus de temps chaque semaine. En 15 minutes, on voit ce qui vaut la peine d'être automatisé.",
  body: `
<section class="hero">
  <div class="wrap">
    <h1>Automatiser les tâches répétitives dans une entreprise du bâtiment</h1>
    <div class="prose">
      <p class="lead">Le devis à relancer, la facture qui n'est pas réglée, le client qui a écrit pendant que vous étiez sur le toit, l'avis Google auquel vous pensiez : ces tâches sont courtes, mais elles reviennent chaque semaine et finissent souvent le soir. Voici ce qui peut être automatisé, ce qui doit rester entre vos mains, et par où commencer.</p>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <h2>Les tâches qui reviennent chaque semaine</h2>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Tâche</th><th>Sans outil</th><th>Avec l'automatisation</th></tr></thead>
        <tbody>
          <tr><td><a href="/relance-devis-automatique">Relancer les devis sans réponse</a></td><td>On relance quand on y pense, souvent trop tard.</td><td>SMS à J+3, mail avec le devis à J+7, rappel pour vous à J+12. Tout s'arrête dès que le client répond.</td></tr>
          <tr><td><a href="/gestion-impayes">Relancer les factures échues</a></td><td>On découvre le retard sur le compte, et on hésite à relancer.</td><td>Relances à J+1, J+7 et J+15, puis alerte avant mise en demeure.</td></tr>
          <tr><td><a href="/gestion-avis-google">Demander un avis Google</a></td><td>On y pense de temps en temps, pour quelques clients.</td><td>Une demande à chaque fin de chantier, à tous les clients.</td></tr>
          <tr><td><a href="/automatisation-facturation">Faire la facture après l'intervention</a></td><td>Ressaisie le soir, oublis, factures envoyées en retard.</td><td>Facture préparée depuis la fiche d'intervention, envoyée après validation.</td></tr>
          <tr><td><a href="/reponse-client-automatique">Répondre aux messages hors horaires</a></td><td>Le client attend sans savoir si son message a été lu.</td><td>Accusé de réception immédiat, urgences signalées.</td></tr>
          <tr><td><a href="/sms-rappel-rendez-vous">Confirmer un rendez-vous ou une arrivée</a></td><td>Les appels « vous arrivez quand ? » et les portes closes.</td><td>SMS de confirmation la veille, message quand l'équipe part.</td></tr>
          <tr><td><a href="/rappel-entretien-chaudiere">Rappeler les entretiens annuels</a></td><td>On rappelle les clients un par un à la rentrée, ou pas du tout.</td><td>Un message onze mois après la dernière visite, avec un lien pour réserver.</td></tr>
          <tr><td><a href="/veille-appels-offres-btp">Surveiller les appels d'offres</a></td><td>Personne n'a le temps de consulter toutes les plateformes.</td><td>Chaque lundi, les avis de votre métier et de votre zone, résumés.</td></tr>
          <tr><td><a href="/pointage-heures-chantier">Compter les heures de chantier</a></td><td>Des feuilles d'heures papier à ressaisir en fin de mois.</td><td>Pointage sur téléphone, récapitulatif prêt pour la paie.</td></tr>
          <tr><td>Réclamer les éléments manquants</td><td>Choix du carrelage, plans, accès : le chantier attend.</td><td>Relances automatiques jusqu'à réception, avec la date limite.</td></tr>
          <tr><td>Suivre les acomptes avant démarrage</td><td>Le chantier démarre alors que l'acompte n'est pas réglé.</td><td>Rappel au client avant la date de démarrage, alerte pour vous.</td></tr>
        </tbody>
      </table>
    </div>
    <p class="muted">Les deux dernières lignes se construisent sur mesure. Pour toutes : ${SITE.priceText}.</p>
  </div>
</section>

<section class="section">
  <div class="wrap two-col">
    <div>
      <h2>Ce qu'il vaut mieux ne pas automatiser</h2>
      <ul>
        <li>Le premier appel avec un nouveau client.</li>
        <li>La négociation d'un devis ou d'un délai.</li>
        <li>La réponse à un client mécontent.</li>
        <li>La décision d'envoyer une mise en demeure.</li>
        <li>Tout ce qui demande de voir le chantier.</li>
      </ul>
    </div>
    <div>
      <h2>Par où commencer</h2>
      <ol>
        <li>Notez pendant une semaine les petites tâches qui vous prennent du temps.</li>
        <li>Gardez celle qui revient le plus, ou qui coûte le plus cher quand elle est oubliée.</li>
        <li>Appelez-moi : en 15 minutes, on voit si elle s'automatise simplement.</li>
      </ol>
      <p class="muted">Mieux vaut une seule tâche bien automatisée que cinq à moitié.</p>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap two-col">
    <div>
      <h2>Un exemple sur mesure : l'arrivée de la toupie</h2>
      <p>Sur un chantier, personne ne sait quand la toupie va arriver. Le chef d'équipe appelle la centrale, l'équipe attend ou est prête trop tôt.</p>
      <p>Avec ce système, un SMS part vers le conducteur de travaux dès que le camion quitte la centrale : numéro du camion, béton, volume et heure d'arrivée estimée.</p>
      <p class="muted">J'ai conçu ce système pour montrer ce qu'on peut automatiser au-delà des relances. Aucune centrale ne l'utilise aujourd'hui.</p>
    </div>
    ${phoneSim({
      who: 'Centrale béton',
      sub: 'SMS automatique',
      messages: [
        { dir: 'in', text: 'Camion n° 48 parti à 9 h 52. Béton C25/30, 6,5 m³. Arrivée estimée sur votre chantier vers 10 h 20.', meta: '9 h 52' },
      ],
      caption: 'Simulation.',
    })}
  </div>
</section>

<section class="section">
  <div class="wrap prose">
    <h2>Comment je travaille</h2>
    <p>Deux montants annoncés avant de commencer : la mise en place, puis un forfait mensuel. Le code et les accès vous appartiennent. L'outil part de ce que vous utilisez déjà (logiciel de devis, tableur, mails, agenda). Je suis basé à Saint-Étienne et je travaille dans toute la Loire, et ailleurs en France avec un réseau de représentants locaux.</p>
    <p>Je démarre : aucun client n'utilise encore mes outils au quotidien, et les exemples du site sont des simulations. <a href="/a-propos">Qui je suis et comment je travaille</a>.</p>
    <p class="inline-links">À lire aussi : <a href="/relance-client-automatique">comment marche une relance client automatique</a>, <a href="/relance-facture-impayee">relancer une facture impayée</a>, <a href="/attestation-tva-taux-reduit">l'attestation de TVA remplacée par une mention sur le devis</a>, <a href="/automatisation-btp-loire">l'automatisation pour le bâtiment dans la Loire</a>.</p>
  </div>
</section>
`,
};
