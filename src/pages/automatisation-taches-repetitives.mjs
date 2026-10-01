import { SITE } from '../site.mjs';
import { linkList } from '../components.mjs';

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
  contactIntro: "Dites-moi ce qui vous prend le plus de temps chaque semaine. En 15 minutes, on voit ce qui vaut la peine d'être automatisé, et ce qui ne le vaut pas.",
  body: `
<section class="page-head wrap">
  <h1>Automatiser les tâches répétitives dans une entreprise du bâtiment</h1>
  <div class="prose">
    <p class="lead">Dans une entreprise du bâtiment, le travail ne s'arrête pas au chantier. Il y a le devis à relancer, la facture qui n'est pas réglée, le client qui a écrit pendant que vous étiez sur le toit, l'avis Google auquel vous pensiez. Ces tâches sont courtes, mais elles reviennent chaque semaine et finissent souvent le soir.</p>
    <p>Cette page fait le tour de ce qui peut être automatisé, de ce qui doit rester entre vos mains, et de la façon de commencer.</p>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <h2>Les tâches qui reviennent chaque semaine</h2>
      <p>Pour chacune : ce qui se passe sans outil, et ce que fait l'automatisation.</p>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Tâche</th><th>Sans outil</th><th>Avec l'automatisation</th></tr></thead>
        <tbody>
          <tr><td><a href="/relance-devis-automatique">Relancer les devis sans réponse</a></td><td>On relance quand on y pense, souvent trop tard.</td><td>Mail à J+3, SMS à J+7, rappel pour vous à J+12. Tout s'arrête dès que le client répond.</td></tr>
          <tr><td><a href="/gestion-impayes">Relancer les factures échues</a></td><td>On découvre le retard en regardant le compte, et on hésite à relancer.</td><td>Relances à J+1, J+7 et J+15, puis alerte avant mise en demeure.</td></tr>
          <tr><td><a href="/gestion-avis-google">Demander un avis Google</a></td><td>On y pense une fois de temps en temps, pour quelques clients.</td><td>Une demande à chaque fin de chantier, à tous les clients, avec le lien direct.</td></tr>
          <tr><td><a href="/automatisation-facturation">Faire la facture après l'intervention</a></td><td>Ressaisie le soir, oublis, factures envoyées en retard.</td><td>Facture préparée à partir de la fiche d'intervention et de vos tarifs, envoyée après validation.</td></tr>
          <tr><td><a href="/reponse-client-automatique">Répondre aux messages hors horaires</a></td><td>Le client attend sans savoir si son message a été lu.</td><td>Accusé de réception immédiat, urgences signalées, demandes rangées pour le lendemain.</td></tr>
          <tr><td>Confirmer un rendez-vous ou une arrivée</td><td>Les appels « vous arrivez quand ? » pendant la journée.</td><td>SMS de confirmation la veille, message quand l'équipe part vers le chantier.</td></tr>
          <tr><td>Réclamer les éléments manquants</td><td>Choix du carrelage, plans, accès au chantier : le chantier attend.</td><td>Relances automatiques jusqu'à réception, avec la date limite.</td></tr>
          <tr><td>Suivre les acomptes avant démarrage</td><td>Le chantier démarre alors que l'acompte n'est pas réglé.</td><td>Rappel au client avant la date de démarrage, alerte pour vous s'il manque.</td></tr>
        </tbody>
      </table>
    </div>
    <p>Les trois dernières lignes n'ont pas de page dédiée : elles se construisent sur mesure, au même prix de départ que les autres.</p>
  </div>
</section>

<section class="section section-sand">
  <div class="wrap two-col">
    <div>
      <h2>Ce qu'il vaut mieux ne pas automatiser</h2>
      <ul>
        <li>Le premier appel avec un nouveau client.</li>
        <li>La négociation d'un devis ou d'un délai.</li>
        <li>La réponse à un client mécontent ou à une réclamation.</li>
        <li>La décision d'envoyer une mise en demeure ou d'aller au tribunal.</li>
        <li>Tout ce qui demande de voir le chantier.</li>
      </ul>
      <p>L'automatisation sert à ne plus oublier les tâches simples. Elle ne remplace pas la relation avec vos clients, elle vous laisse plus de temps pour elle.</p>
    </div>
    <div>
      <h2>Par où commencer</h2>
      <ol>
        <li>Notez pendant une semaine les petites tâches administratives qui vous prennent du temps.</li>
        <li>Gardez celle qui revient le plus souvent ou qui coûte le plus cher quand elle est oubliée. C'est souvent la relance des devis ou des factures.</li>
        <li>Appelez-moi : en 15 minutes, on voit si elle s'automatise simplement.</li>
        <li>Vous recevez sous 48 h une proposition à prix fixe, à partir de ${SITE.priceFrom}.</li>
      </ol>
      <p>Mieux vaut une seule tâche bien automatisée que cinq à moitié.</p>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap prose">
    <h2>Comment je travaille</h2>
    <ul class="checklist">
      <li>Prix fixe annoncé avant de commencer, à partir de ${SITE.priceFrom}.</li>
      <li>Pas d'abonnement obligatoire : le code et les accès vous appartiennent.</li>
      <li>L'outil part de ce que vous utilisez déjà : logiciel de devis, tableur, mails, agenda.</li>
      <li>Basé à Saint-Étienne, je travaille dans toute la Loire et ailleurs en France avec un réseau de représentants locaux.</li>
    </ul>
    <p>Je démarre, et je le dis franchement : aucun client n'utilise encore mes outils au quotidien. Les exemples présentés sur le site sont des simulations. <a href="/a-propos">Qui je suis et comment je travaille</a>.</p>
  </div>
</section>

<section class="section section-sand">
  <div class="wrap">
    <div class="section-head">
      <h2>Pour aller plus loin</h2>
    </div>
    ${linkList([
      { href: '/relance-client-automatique', label: 'Relance client automatique : comment ça marche', text: 'La séquence mail, SMS et rappel, et ce que reçoit le client.' },
      { href: '/relance-facture-impayee', label: 'Relance de facture impayée : modèles et calendrier', text: 'Les textes à copier et ce que dit la loi.' },
      { href: '/comment-relancer-un-devis', label: 'Relancer un devis sans passer pour insistant', text: 'La méthode, avant même de parler d\'outil.' },
      { href: '/automatisation-btp-loire', label: 'Automatisation pour les entreprises du bâtiment dans la Loire', text: 'Saint-Étienne, Roanne, Montbrison et alentours.' },
    ])}
  </div>
</section>
`,
};
