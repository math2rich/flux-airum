import { SITE } from '../site.mjs';
import { phoneSim, linkList } from '../components.mjs';

export default {
  slug: '',
  kind: 'home',
  keyword: 'automatisation entreprises bâtiment',
  title: 'Automatisation pour entreprises du bâtiment | Fluxairum',
  description: "Relance de devis, factures impayées, avis Google, réponses aux clients : l'automatisation pour les entreprises du bâtiment, depuis Saint-Étienne.",
  h1: 'Automatisation pour les entreprises du bâtiment',
  modified: '2026-10-01',
  contactTitle: 'Quelle tâche vous prend le plus de temps ?',
  contactIntro: "Dites-le-moi en deux minutes au téléphone. Si une automatisation ne vaut pas le coup chez vous, je vous le dis.",
  body: `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <h1>Automatisation pour les entreprises du bâtiment</h1>
      <p class="lead">Relances de devis, factures impayées, demandes d'avis, messages du soir : je mets en place des outils simples qui s'en chargent à votre place.</p>
      <p class="actions"><a class="btn" href="tel:${SITE.phone}">Appeler le ${SITE.phoneDisplay}</a><a class="btn-line" href="${SITE.cal}" rel="noopener" target="_blank">Réserver un appel de 15 minutes</a></p>
      <p class="price-note">${SITE.priceNote} Basé à Saint-Étienne, partout en France.</p>
    </div>
    ${phoneSim({
      who: 'M. Martin',
      sub: 'Devis n° 2026-041 · mur de clôture',
      messages: [
        { dir: 'out', text: "Bonjour M. Martin, c'est Julien, de l'entreprise Durand. Avez-vous des questions sur le devis du mur de clôture ? Je peux passer jeudi si besoin.", meta: 'Relance automatique, J+3' },
        { dir: 'in', text: 'Bonjour, oui on valide. Je vous rappelle ce soir pour la date.' },
      ],
      foot: 'Le client a répondu : les relances s\'arrêtent.',
      caption: 'Exemple fictif.',
    })}
  </div>
</section>

<section class="section" id="prestations">
  <div class="wrap">
    <div class="section-head">
      <h2>Ce que j'automatise</h2>
    </div>
    <ul class="svc">
      <li><h3><a href="/relance-devis-automatique">Relance de devis</a></h3><p>Un SMS, un mail avec le devis, puis un rappel pour vous. Tout s'arrête dès que le client répond.</p></li>
      <li><h3><a href="/gestion-impayes">Factures impayées</a></h3><p>Des relances à J+1, J+7 et J+15 après l'échéance. La suite reste votre décision.</p></li>
      <li><h3><a href="/gestion-avis-google">Avis Google</a></h3><p>Une demande d'avis à chaque client, à chaque fin de chantier.</p></li>
      <li><h3><a href="/automatisation-facturation">Devis et factures</a></h3><p>Préparés à partir de la fiche d'intervention, sans ressaisie le soir.</p></li>
      <li><h3><a href="/reponse-client-automatique">Messages hors horaires</a></h3><p>Une réponse immédiate au client, et les urgences signalées.</p></li>
      <li><h3><a href="/automatisation-taches-repetitives">Les autres tâches répétitives</a></h3><p>Ce qu'on peut automatiser dans une entreprise du bâtiment, et ce qu'il vaut mieux garder.</p></li>
    </ul>
    <p class="inline-links">Aussi : <a href="/rappel-entretien-chaudiere">rappel d'entretien de chaudière</a>, <a href="/sms-rappel-rendez-vous">SMS de rappel de rendez-vous</a>, <a href="/veille-appels-offres-btp">veille des appels d'offres BTP</a>, <a href="/pointage-heures-chantier">pointage des heures sur chantier</a>.</p>
  </div>
</section>

<section class="section" id="methode">
  <div class="wrap">
    <div class="section-head">
      <h2>Comment ça se passe</h2>
    </div>
    <ol class="steps">
      <li><h3>On en parle 15 minutes</h3><p>Par téléphone ou WhatsApp, pour repérer la tâche qui vous coûte le plus de temps.</p></li>
      <li><h3>Vous recevez une proposition chiffrée</h3><p>Sous 48 h : la mise en place, à partir de ${SITE.priceFrom}, et le forfait mensuel. Rien n'est facturé en plus sans votre accord.</p></li>
      <li><h3>L'outil est mis en place</h3><p>Testé sur vos vrais devis avant le premier envoi, puis ajusté les premières semaines.</p></li>
    </ol>
  </div>
</section>

<section class="section" id="qui">
  <div class="wrap profile">
    <img src="/assets/img/mathys.webp" alt="Mathys Dumillier, fondateur de Fluxairum" width="640" height="640" loading="lazy">
    <div class="prose">
      <h2>Qui est derrière Fluxairum</h2>
      <p>Je m'appelle Mathys Dumillier. Basé à Saint-Étienne, je développe des outils d'automatisation pour les entreprises du bâtiment. Je travaille en face à face avec les <a href="/automatisation-btp-loire">entreprises du bâtiment de la Loire</a>, et partout ailleurs en France grâce à un réseau de représentants locaux.</p>
      <p>Je démarre : aucun client n'utilise encore mes outils au quotidien. Vous ne trouverez donc ici ni témoignage ni chiffre de résultat, et les exemples du site sont des simulations.</p>
      <p><a href="/a-propos">Ma façon de travailler et mes engagements</a></p>
    </div>
  </div>
</section>

<section class="section" id="guides">
  <div class="wrap">
    <div class="section-head">
      <h2>Guides gratuits</h2>
      <p>Des modèles prêts à copier, à utiliser avec ou sans outil.</p>
    </div>
    ${linkList([
      { href: '/relance-facture-impayee', label: 'Relancer une facture impayée', text: 'Calendrier, modèles de mail, SMS et lettre, et ce que dit la loi.' },
      { href: '/comment-relancer-un-devis', label: 'Relancer un devis sans insister', text: 'Le bon moment, le bon canal, les phrases à éviter.' },
      { href: '/modele-sms-relance-devis', label: 'Modèles de SMS de relance de devis', text: 'Huit SMS courts, un par situation.' },
    ])}
  </div>
</section>
`,
};
