import { SITE } from '../site.mjs';
import { faq } from '../components.mjs';

export default {
  slug: 'a-propos',
  kind: 'about',
  navParent: '/a-propos',
  keyword: 'Mathys Dumillier',
  title: 'Mathys Dumillier, consultant automatisation | Fluxairum',
  description: "Mathys Dumillier, fondateur de Fluxairum à Saint-Étienne : outils d'automatisation pour les entreprises du bâtiment, façon de travailler et engagements.",
  h1: 'Mathys Dumillier, fondateur de Fluxairum',
  modified: '2026-10-01',
  crumbs: [['À propos']],
  contactTitle: 'Parlons de votre entreprise',
  body: `
<section class="page-head wrap">
  <div class="profile">
    <img src="/assets/img/mathys.webp" alt="Mathys Dumillier, fondateur de Fluxairum" width="640" height="640">
    <div class="prose">
      <h1>Mathys Dumillier, fondateur de Fluxairum</h1>
      <p class="lead">Je suis basé à Saint-Étienne et je développe des outils d'automatisation pour les entreprises du bâtiment : relance de devis, suivi des factures, demandes d'avis, réponses aux clients, facturation.</p>
      <p class="muted">Fluxairum est le nom commercial sous lequel je travaille, en auto-entrepreneur (SIRET ${SITE.siret}).</p>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap prose">
    <h2>Je démarre, et je le dis</h2>
    <p>Aucun client n'utilise encore mes outils au quotidien. Vous ne trouverez donc sur ce site ni témoignage, ni logo de client, ni chiffre de résultat : je n'en ai pas, et je ne les inventerai pas. Les exemples présentés sont des simulations, et ils sont indiqués comme tels.</p>
  </div>
</section>

<section class="section">
  <div class="wrap two-col">
    <div>
      <h2>Mes engagements</h2>
      <ul class="checklist">
        <li>Un seul interlocuteur, du premier appel à la maintenance.</li>
        <li>Un prix fixe annoncé avant de commencer, à partir de ${SITE.priceFrom}.</li>
        <li>Pas d'abonnement obligatoire : le code et les accès vous appartiennent.</li>
        <li>Une réponse sous 24 h, par téléphone ou WhatsApp.</li>
        <li>Aucun message envoyé à vos clients sans votre validation au départ.</li>
      </ul>
    </div>
    <div>
      <h2>Ce que je ne fais pas</h2>
      <ul>
        <li>Pas de promesse de résultat chiffré.</li>
        <li>Pas de faux avis, ni de demande d'avis réservée aux clients contents.</li>
        <li>Pas de relance qui continue après une réponse ou un STOP.</li>
        <li>Pas d'outil générique revendu sous un autre nom.</li>
      </ul>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap prose">
    <h2>Questions fréquentes</h2>
    ${faq([
      { q: 'Combien de temps prend un projet ?', a: "Quelques jours pour une relance de devis ou une réponse automatique, jusqu'à quatre semaines pour un système plus complet." },
      { q: 'Combien ça coûte ?', a: `À partir de ${SITE.priceFrom}, prix fixe annoncé après un appel de 15 minutes. Pas d'abonnement obligatoire. Si l'outil envoie des SMS, les frais d'envoi dépendent du fournisseur choisi et sont chiffrés dans la proposition.` },
      { q: 'Est-ce que je deviens dépendant de vous ?', a: 'Non. Le code et les accès vous appartiennent, et tout est documenté : un autre développeur peut le reprendre.' },
      { q: 'Faut-il changer de logiciel ou avoir des compétences techniques ?', a: "Non. L'outil part de ce que vous utilisez déjà, et je m'occupe de la partie technique." },
    ])}
    <p>Où je travaille : à Saint-Étienne et dans toute la Loire, où l'on peut se rencontrer, et partout en France avec un réseau de représentants locaux. Pour commencer, voyez <a href="/automatisation-taches-repetitives">ce que l'on peut automatiser dans une entreprise du bâtiment</a>.</p>
  </div>
</section>
`,
};
