import { linkList } from '../components.mjs';

export default {
  slug: 'guides',
  kind: 'collection',
  navParent: '/guides',
  keyword: 'guides relance devis factures',
  title: 'Guides pour relancer devis et factures (BTP) | Fluxairum',
  description: "Guides pratiques pour les entreprises du bâtiment : relancer un devis ou une facture impayée, avec des modèles de SMS, de mail et de lettre prêts à copier.",
  h1: 'Guides pour relancer vos devis et vos factures',
  modified: '2026-10-01',
  crumbs: [['Guides']],
  contactTitle: 'Une question sur vos relances ?',
  body: `
<section class="hero">
  <div class="wrap">
    <h1>Guides pour relancer vos devis et vos factures</h1>
    <div class="prose">
      <p class="lead">Des guides écrits pour les entreprises du bâtiment, avec des modèles prêts à copier. Ils servent tels quels, à la main, avec ou sans outil d'automatisation.</p>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head"><h2>Factures impayées</h2></div>
    ${linkList([
      { href: '/relance-facture-impayee', label: 'Relance de facture impayée dans le BTP : modèles de mail, SMS et lettre', text: "Le calendrier J+1, J+7, J+15, six modèles, la lettre de mise en demeure, l'acompte, la situation de travaux, le solde, et ce que dit la loi." },
    ])}
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head"><h2>Devis sans réponse</h2></div>
    ${linkList([
      { href: '/comment-relancer-un-devis', label: 'Comment relancer un devis sans passer pour insistant', text: 'Quand relancer, par quel canal, avec quels mots, et quand arrêter.' },
      { href: '/modele-sms-relance-devis', label: 'Modèle de SMS de relance de devis', text: 'Huit SMS courts, un par situation, qui tiennent chacun en un seul message.' },
      { href: '/modele-mail-relance-devis', label: 'Modèle de mail de relance de devis', text: "Six mails avec leur objet, du premier rappel au mail de clôture." },
    ])}
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head"><h2>TVA sur les travaux</h2></div>
    ${linkList([
      { href: '/attestation-tva-taux-reduit', label: 'Attestation de TVA à 10 % ou 5,5 % : ce qui a changé', text: "Depuis mars 2025, une mention sur le devis ou la facture remplace l'attestation. Les modèles officiels." },
    ])}
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head"><h2>Automatiser ses relances</h2></div>
    ${linkList([
      { href: '/relance-client-automatique', label: 'Relance client automatique : comment ça marche', text: 'La séquence mail, SMS et rappel, ce que reçoit le client, et pourquoi tout s\'arrête quand il répond.' },
      { href: '/automatisation-taches-repetitives', label: 'Automatiser les tâches répétitives dans une entreprise du bâtiment', text: "Ce qui s'automatise, ce qui doit rester entre vos mains, et par où commencer." },
    ])}
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <h2>La relance de devis, métier par métier</h2>
      <p>Des pages courtes, avec le problème propre à chaque métier et un exemple de SMS.</p>
    </div>
    ${linkList([
      { href: '/relance-devis-macon', label: 'Maçon' },
      { href: '/relance-devis-electricien', label: 'Électricien' },
      { href: '/relance-devis-plombier-chauffagiste', label: 'Plombier-chauffagiste' },
      { href: '/relance-devis-paysagiste', label: 'Paysagiste' },
      { href: '/relance-devis-couvreur', label: 'Couvreur' },
      { href: '/relance-devis-pisciniste', label: 'Pisciniste' },
    ])}
  </div>
</section>
`,
};
