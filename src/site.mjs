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
  defaultOgImage: '/assets/img/og-image.png',
};

export const NAV = [
  { href: '/automatisation-taches-repetitives', label: 'Prestations' },
  { href: '/guides', label: 'Guides' },
  { href: '/a-propos', label: 'À propos' },
];

export const FOOTER = [
  {
    title: 'Prestations',
    links: [
      ['/relance-devis-automatique', 'Relance de devis'],
      ['/gestion-impayes', 'Factures impayées'],
      ['/gestion-avis-google', 'Avis Google'],
      ['/automatisation-facturation', 'Devis et factures'],
      ['/reponse-client-automatique', 'Réponse client'],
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
