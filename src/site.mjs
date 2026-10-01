// Données communes à tout le site : coordonnées, menu, pied de page.
// Modifier ici puis relancer : node tools/build.mjs

export const SITE = {
  url: 'https://www.fluxairum.com',
  name: 'Fluxairum',
  person: 'Mathys Dumillier',
  phone: '+33649454532',
  phoneDisplay: '06 49 45 45 32',
  email: 'contact@fluxairum.com',
  cal: 'https://cal.com/mathys-d-kjgwp3/15min',
  whatsapp: 'https://wa.me/33649454532',
  gbp: 'https://www.google.com/maps/place/?q=place_id:ChIJ8ay9DrrRQwwRtDIrOVheUg0',
  siret: '940 394 026 000 14',
  city: 'Saint-Étienne',
  dept: 'Loire',
  priceFrom: '800 €',
  // Formules de prix, identiques sur tout le site.
  priceNote: 'Mise en place à partir de <strong>800 €</strong>, puis un forfait mensuel.',
  priceText: 'mise en place à partir de 800 €, puis un forfait mensuel',
  priceFaq: "La mise en place démarre à 800 €, puis un forfait mensuel couvre le fonctionnement et le suivi de l'outil. Les deux montants sont annoncés après l'appel de 15 minutes, avant de commencer.",
  defaultOgImage: '/assets/img/og-image.png',
};

export const NAV = [
  { href: '/automatisation-taches-repetitives', label: 'Prestations' },
  { href: '/guides', label: 'Guides' },
  { href: '/a-propos', label: 'À propos' },
];

export const FOOTER = [
  {
    title: 'Relances',
    links: [
      ['/relance-devis-automatique', 'Relance de devis'],
      ['/gestion-impayes', 'Factures impayées'],
      ['/relance-client-automatique', 'Relance client automatique'],
      ['/gestion-avis-google', 'Avis Google'],
      ['/rappel-entretien-chaudiere', "Rappel d'entretien"],
      ['/sms-rappel-rendez-vous', 'Rappel de rendez-vous'],
    ],
  },
  {
    title: 'Organisation',
    links: [
      ['/automatisation-facturation', 'Devis et factures'],
      ['/reponse-client-automatique', 'Réponse client'],
      ['/veille-appels-offres-btp', "Appels d'offres"],
      ['/pointage-heures-chantier', 'Pointage des heures'],
      ['/automatisation-taches-repetitives', 'Toutes les prestations'],
    ],
  },
  {
    title: 'Guides',
    links: [
      ['/relance-facture-impayee', 'Relancer une facture impayée'],
      ['/comment-relancer-un-devis', 'Relancer un devis'],
      ['/modele-sms-relance-devis', 'Modèles de SMS'],
      ['/modele-mail-relance-devis', 'Modèles de mail'],
      ['/attestation-tva-taux-reduit', 'TVA à taux réduit'],
      ['/guides', 'Tous les guides'],
    ],
  },
  {
    title: 'Fluxairum',
    links: [
      ['/a-propos', 'À propos'],
      ['/contact', 'Contact'],
      ['/automatisation-btp-loire', 'Dans la Loire'],
      [SITE.gbp, 'Fiche Google'],
    ],
  },
];
