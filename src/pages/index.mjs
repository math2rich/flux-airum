import { SITE } from '../site.mjs';
import { phoneSim, timeline, linkList, faq } from '../components.mjs';

export default {
  slug: '',
  kind: 'home',
  keyword: 'automatisation entreprises bâtiment',
  title: 'Automatisation pour entreprises du bâtiment | Fluxairum',
  description: "Relance de devis, factures impayées, avis Google, réponses aux clients : l'automatisation pour les entreprises du bâtiment, depuis Saint-Étienne.",
  h1: 'Automatisation pour les entreprises du bâtiment',
  modified: '2026-10-01',
  contactTitle: 'Quelle tâche vous prend le plus de temps ?',
  contactIntro: "Dites-le-moi en deux lignes ou au téléphone. En 15 minutes, on voit si une automatisation vaut le coup chez vous. Si ce n'est pas le cas, je vous le dis.",
  body: `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <p class="kicker">Saint-Étienne · Loire · partout en France</p>
      <h1>Automatisation pour les entreprises du bâtiment</h1>
      <p class="lead">Relancer un devis, réclamer une facture, demander un avis, répondre au client qui écrit à 21 h : ces tâches reviennent chaque semaine et passent toujours après le chantier. Je mets en place des outils simples qui s'en chargent pour vous.</p>
      <p class="actions"><a class="btn" href="tel:${SITE.phone}">Appeler le ${SITE.phoneDisplay}</a> <a class="btn btn-line" href="${SITE.cal}" rel="noopener" target="_blank">Réserver un appel de 15 minutes</a></p>
      <p class="muted small">Projets à partir de ${SITE.priceFrom}, prix fixe annoncé avant de commencer. Pas d'abonnement obligatoire : l'outil et les accès vous appartiennent.</p>
    </div>
    ${phoneSim({
      who: 'M. Martin',
      sub: 'Devis n° 2026-041 · mur de clôture',
      messages: [
        { dir: 'out', text: "Bonjour M. Martin, c'est Julien, de l'entreprise Durand. Avez-vous des questions sur le devis du mur de clôture ? Je peux passer jeudi si besoin.", meta: 'Relance automatique, J+7, 10 h 30' },
        { dir: 'in', text: 'Bonjour, oui on valide. Je vous rappelle ce soir pour la date.', meta: '10 h 42' },
      ],
      foot: 'Le client a répondu : les relances s\'arrêtent et Julien est prévenu.',
      caption: 'Simulation avec des noms fictifs : voici ce que reçoit un client relancé automatiquement.',
    })}
  </div>
</section>

<section class="section section-sand" id="prestations">
  <div class="wrap">
    <div class="section-head">
      <h2>Ce que j'automatise</h2>
      <p>Cinq tâches que l'on retrouve dans toutes les entreprises du bâtiment, de l'artisan seul à la PME avec plusieurs équipes.</p>
    </div>
    <ul class="rows">
      <li><h3>Relance de devis</h3><div><p>Le devis part, puis plus rien. Votre client reçoit un mail à J+3 et un SMS à J+7, puis vous êtes prévenu pour l'appeler. Dès qu'il répond, les relances s'arrêtent.</p><a href="/relance-devis-automatique">La relance de devis automatique en détail</a></div></li>
      <li><h3>Factures impayées</h3><div><p>Chaque facture est suivie. Passé l'échéance, les relances partent à J+1, J+7 et J+15, et vous décidez seul de la suite : mise en demeure ou pas.</p><a href="/gestion-impayes">La gestion des impayés en détail</a></div></li>
      <li><h3>Avis Google</h3><div><p>À la fin de chaque chantier, chaque client reçoit une demande d'avis avec le lien direct vers votre fiche. Tous les clients, pas seulement ceux qui ont l'air contents.</p><a href="/gestion-avis-google">La demande d'avis Google en détail</a></div></li>
      <li><h3>Devis et factures</h3><div><p>L'intervention est terminée : la facture est préparée à partir de vos tarifs, sans ressaisie, et part après votre validation.</p><a href="/automatisation-facturation">L'automatisation des devis et factures</a></div></li>
      <li><h3>Messages hors horaires</h3><div><p>Un client écrit le soir ou pendant que vous êtes sur le toit : il reçoit tout de suite un accusé de réception clair, et vous le rappelez quand vous êtes disponible.</p><a href="/reponse-client-automatique">La réponse client automatique en détail</a></div></li>
    </ul>
    <p>Vous ne trouvez pas votre tâche ? <a href="/automatisation-taches-repetitives">Voir toutes les tâches répétitives que l'on peut automatiser</a>.</p>
    <p>Relance de devis par métier : <a href="/relance-devis-macon">maçon</a>, <a href="/relance-devis-electricien">électricien</a>, <a href="/relance-devis-plombier-chauffagiste">plombier-chauffagiste</a>, <a href="/relance-devis-paysagiste">paysagiste</a>, <a href="/relance-devis-couvreur">couvreur</a>, <a href="/relance-devis-pisciniste">pisciniste</a>.</p>
  </div>
</section>

<section class="section" id="methode">
  <div class="wrap">
    <div class="section-head">
      <h2>Comment ça se passe</h2>
      <p>Quatre étapes entre le premier appel et l'outil en service.</p>
    </div>
    <ol class="steps">
      <li><h3>Un appel de 15 minutes</h3><p>Par téléphone ou WhatsApp. On repère la tâche qui vous coûte le plus de temps ou d'argent.</p></li>
      <li><h3>Une proposition à prix fixe</h3><p>Sous 48 h : ce qui sera fait, le délai et le prix, à partir de ${SITE.priceFrom}. Rien n'est facturé en plus sans votre accord.</p></li>
      <li><h3>Le développement</h3><p>L'outil est construit et testé sur vos vrais devis et factures avant d'envoyer quoi que ce soit à vos clients.</p></li>
      <li><h3>La mise en service</h3><p>Je vous montre comment vous en servir, et j'ajuste les messages ou les délais les premières semaines.</p></li>
    </ol>
  </div>
</section>

<section class="section section-sand" id="exemple-relance">
  <div class="wrap two-col">
    <div>
      <h2>Exemple : un devis relancé, jour par jour</h2>
      <p>Voici la séquence que je mets en place le plus souvent pour un devis. Les délais et les messages se règlent avec vous.</p>
      ${timeline([
        { day: 'J0', text: 'Vous envoyez le devis comme d\'habitude. L\'outil enregistre la date, le client et le montant.' },
        { day: 'J+3', text: 'Un mail court demande si le devis est bien arrivé et s\'il y a des questions.' },
        { day: 'J+7', text: 'Un SMS signé de votre prénom propose de passer ou d\'appeler.' },
        { day: 'J+12', text: 'Vous recevez un rappel : « Appeler M. Martin, devis du mur de clôture ». L\'appel reste le vôtre.' },
        { day: 'Réponse du client', text: 'Mail, SMS, appel ou devis signé : la séquence s\'arrête et vous êtes prévenu.', stop: true },
      ])}
      <p><a href="/relance-client-automatique">Comment fonctionne une relance client automatique</a>, ce que reçoit le client et ce que l'outil ne fait pas.</p>
    </div>
    <div>
      <h2>Autre exemple : l'arrivée de la toupie</h2>
      <p>Sur un chantier, personne ne sait quand la toupie va arriver. Le chef d'équipe appelle la centrale, l'équipe attend ou est prête trop tôt.</p>
      <p>Avec ce système, un SMS part vers le conducteur de travaux dès que le camion quitte la centrale : numéro du camion, béton, volume et heure d'arrivée estimée.</p>
      ${phoneSim({
        who: 'Centrale béton',
        sub: 'SMS automatique',
        messages: [
          { dir: 'in', text: 'Camion n° 48 parti à 9 h 52. Béton C25/30, 6,5 m³. Arrivée estimée sur votre chantier vers 10 h 20.', meta: '9 h 52' },
        ],
        caption: "Simulation. J'ai conçu ce système pour montrer ce qu'on peut automatiser au-delà des relances. Aucune centrale ne l'utilise aujourd'hui.",
      })}
    </div>
  </div>
</section>

<section class="section" id="qui">
  <div class="wrap profile">
    <img src="/assets/img/mathys.webp" alt="Mathys Dumillier, fondateur de Fluxairum" width="640" height="640" loading="lazy">
    <div class="prose">
      <h2>Qui est derrière Fluxairum</h2>
      <p>Je m'appelle Mathys Dumillier. Je suis basé à Saint-Étienne et je développe des outils d'automatisation pour les entreprises du bâtiment.</p>
      <p>Je démarre : aucun client n'utilise encore mes outils au quotidien. Vous ne trouverez donc ici ni témoignage ni chiffre de résultat, et tous les exemples du site sont des simulations. Ce sur quoi je m'engage, c'est la façon de travailler :</p>
      <ul class="checklist">
        <li>un seul interlocuteur, du premier appel à la maintenance ;</li>
        <li>un prix fixe annoncé avant de commencer ;</li>
        <li>un outil qui vous appartient, sans abonnement obligatoire ;</li>
        <li>une réponse sous 24 h, par téléphone ou WhatsApp.</li>
      </ul>
      <p>Dans la Loire, on peut se rencontrer. Ailleurs en France, un réseau de représentants locaux fait le lien avec moi. <a href="/a-propos">Ma façon de travailler, en détail</a> · <a href="/automatisation-btp-loire">L'automatisation pour les entreprises du bâtiment dans la Loire</a> · <a href="${SITE.gbp}" rel="noopener" target="_blank">Ma fiche Google</a></p>
    </div>
  </div>
</section>

<section class="section section-sand" id="guides">
  <div class="wrap">
    <div class="section-head">
      <h2>Guides pour relancer sans y passer vos soirées</h2>
      <p>Des modèles prêts à copier, à utiliser avec ou sans outil.</p>
    </div>
    ${linkList([
      { href: '/relance-facture-impayee', label: 'Relance de facture impayée : modèles de mail, SMS et lettre', text: 'Le calendrier J+1, J+7, J+15, les modèles, et ce que dit la loi.' },
      { href: '/comment-relancer-un-devis', label: 'Comment relancer un devis sans passer pour insistant', text: 'Le bon moment, le bon canal, les phrases à éviter.' },
      { href: '/modele-sms-relance-devis', label: 'Modèle de SMS de relance de devis', text: 'Huit SMS courts pour chaque situation.' },
      { href: '/modele-mail-relance-devis', label: 'Modèle de mail de relance de devis', text: 'Six mails avec leur objet, du premier rappel à la clôture.' },
    ])}
  </div>
</section>

<section class="section" id="questions">
  <div class="wrap prose">
    <h2>Questions fréquentes</h2>
    ${faq([
      { q: 'Combien de temps prend un projet ?', a: "Quelques jours pour une relance de devis ou une réponse automatique. Jusqu'à quatre semaines pour un système plus complet, entre le premier appel et la mise en service." },
      { q: 'Combien ça coûte ?', a: `À partir de ${SITE.priceFrom}. Le prix est fixe et annoncé après l'appel de 15 minutes, selon le temps de développement. Pas d'abonnement obligatoire : vous payez l'outil, pas un droit d'accès. Si l'outil envoie des SMS, les frais d'envoi dépendent du fournisseur choisi et sont chiffrés dans la proposition.` },
      { q: 'Est-ce que je deviens dépendant de vous ?', a: 'Non. Le code et les accès vous appartiennent, et ce qui est mis en place est documenté : un autre développeur peut le reprendre si besoin.' },
      { q: 'Faut-il changer de logiciel de devis ?', a: "Non. L'idée est de partir de ce que vous utilisez déjà : logiciel de devis, tableur, PDF envoyés par mail, agenda. Si votre logiciel ne se connecte à rien, on cherche ensemble une solution simple." },
      { q: 'Faut-il des compétences techniques ?', a: "Non. Vous utilisez l'outil au quotidien, je m'occupe de la partie technique." },
    ])}
  </div>
</section>
`,
};
