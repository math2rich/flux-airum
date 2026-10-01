import { SITE } from '../site.mjs';
import { mailSim, faq } from '../components.mjs';

export default {
  slug: 'veille-appels-offres-btp',
  kind: 'service',
  navParent: '/automatisation-taches-repetitives',
  keyword: "veille appels d'offres BTP",
  title: "Veille appels d'offres BTP : les marchés de votre secteur",
  description: "Chaque lundi, les appels d'offres BTP de votre zone et de votre métier, résumés avec la date limite et le lien vers le dossier. Une veille sans y penser.",
  h1: "Veille des appels d'offres BTP, chaque lundi",
  modified: '2026-10-01',
  crumbs: [['Prestations', '/automatisation-taches-repetitives'], ["Veille des appels d'offres"]],
  service: { name: "Veille des appels d'offres BTP", type: 'Veille automatique des marchés publics', audience: 'Entreprises du bâtiment' },
  contactTitle: 'Parlons des marchés de votre secteur',
  waMessage: "Bonjour, je souhaite discuter de la veille des appels d'offres BTP.",
  body: `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <h1>Veille des appels d'offres BTP, chaque lundi</h1>
      <p class="lead">Les marchés publics de votre secteur sont publiés à plusieurs endroits, et personne n'a le temps de tout surveiller. L'outil le fait pour vous : chaque lundi, vous recevez les avis qui correspondent à votre métier et à votre zone, résumés en quelques lignes.</p>
      <p class="actions"><a class="btn" href="tel:${SITE.phone}">Appeler le ${SITE.phoneDisplay}</a><a class="btn-line" href="${SITE.cal}" rel="noopener" target="_blank">Réserver un appel de 15 minutes</a></p>
      <p class="price-note">${SITE.priceNote}</p>
    </div>
    ${mailSim({
      from: 'Veille des marchés publics',
      subject: "Vos appels d'offres de la semaine : 2 avis",
      body: `
        1. Réfection de la toiture d'un groupe scolaire
        Commune de la Loire · lot couverture-zinguerie
        Date limite : 30 octobre, 12 h
        Dépose et remplacement de 420 m² de tuiles, reprise de la zinguerie. Visite obligatoire.
        Dossier : [lien vers les documents]

        2. Remplacement de menuiseries extérieures
        Bailleur social · 3 bâtiments
        Date limite : 6 novembre, 17 h
        48 fenêtres et 12 portes-fenêtres, en site occupé.
        Dossier : [lien vers les documents]`,
      caption: 'Exemple fictif.',
    })}
  </div>
</section>

<section class="section">
  <div class="wrap prose">
    <h2>Où sont publiés les marchés publics</h2>
    <p>Les acheteurs publics doivent publier leurs avis sur une plateforme en ligne, leur « profil d'acheteur », à partir de 60 000 € HT. C'est aussi là que se trouvent les documents de la consultation, l'ancien DCE. Au-delà de 90 000 €, l'avis paraît en plus au BOAMP ou dans un journal d'annonces légales ; au-delà des seuils européens, au BOAMP et au Journal officiel de l'Union européenne. Chaque région a sa plateforme, et les départements ou les intercommunalités ont souvent la leur.</p>
    <p class="small muted">Source : <a href="https://entreprendre.service-public.gouv.fr/vosdroits/F32089" rel="noopener" target="_blank">service-public.fr, trouver les avis de marchés publics</a>, fiche vérifiée le 1er avril 2026.</p>
    <p>Le BOAMP propose déjà des alertes gratuites par mail, et c'est un bon début. Ce que l'outil ajoute : les profils d'acheteurs de votre zone, un tri selon vos critères, et un résumé de chaque avis.</p>
  </div>
</section>

<section class="section">
  <div class="wrap two-col">
    <div>
      <h2>Ce que fait l'outil</h2>
      <ul class="checklist">
        <li>Il surveille le BOAMP et les profils d'acheteurs de votre secteur.</li>
        <li>Il garde les avis qui correspondent à votre métier, à votre zone et aux montants qui vous intéressent.</li>
        <li>Il résume chaque avis en dix lignes : objet, lots, date limite, visite obligatoire.</li>
        <li>Il vous envoie le tout chaque lundi, par mail ou sur WhatsApp, avec le lien vers le dossier.</li>
      </ul>
    </div>
    <div>
      <h2>Ce qu'il ne fait pas</h2>
      <ul>
        <li>Il ne répond pas au marché à votre place.</li>
        <li>Il ne remplace pas la lecture du dossier : le résumé est rédigé automatiquement, relisez toujours l'avis complet avant de répondre.</li>
        <li>Il ne voit que les avis publiés : en dessous de 60 000 € HT, la publication sur un profil d'acheteur n'est pas obligatoire.</li>
      </ul>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap prose">
    <h2>Questions fréquentes</h2>
    ${faq([
      { q: 'Quels marchés puis-je recevoir ?', a: 'Ceux de votre métier (gros œuvre, couverture, électricité, plomberie, menuiserie, espaces verts) dans la zone que vous choisissez : une ville, un département ou plusieurs.' },
      { q: 'Pourquoi le lundi ?', a: 'Pour avoir la semaine devant vous. Le jour et la fréquence des envois se règlent avec vous.' },
      { q: 'Combien ça coûte ?', a: SITE.priceFaq },
    ])}
    <p class="inline-links">À voir aussi : <a href="/automatisation-taches-repetitives">les autres tâches répétitives à automatiser</a>.</p>
  </div>
</section>
`,
};
