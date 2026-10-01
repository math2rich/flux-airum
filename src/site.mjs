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
  { href: '/relance-devis-automatique', label: 'Relance de devis' },
  { href: '/gestion-impayes', label: 'Impayés' },
  { href: '/guides', label: 'Guides' },
  { href: '/a-propos', label: 'À propos' },
];

export const FOOTER = [
  {
    title: 'Prestations',
    links: [
      ['/automatisation-taches-repetitives', 'Toutes les tâches automatisables'],
      ['/relance-devis-automatique', 'Relance de devis automatique'],
      ['/gestion-impayes', 'Gestion des impayés'],
      ['/gestion-avis-google', "Demande d'avis Google"],
      ['/automatisation-facturation', 'Devis et factures automatiques'],
      ['/reponse-client-automatique', 'Réponse client automatique'],
      ['/relance-client-automatique', 'Relance client automatique'],
    ],
  },
  {
    title: 'Guides',
    links: [
      ['/relance-facture-impayee', 'Relance de facture impayée'],
      ['/comment-relancer-un-devis', 'Relancer un devis sans insister'],
      ['/modele-sms-relance-devis', 'Modèle de SMS de relance de devis'],
      ['/modele-mail-relance-devis', 'Modèle de mail de relance de devis'],
      ['/guides', 'Tous les guides'],
    ],
  },
  {
    title: 'Relance de devis par métier',
    links: [
      ['/relance-devis-macon', 'Maçon'],
      ['/relance-devis-electricien', 'Électricien'],
      ['/relance-devis-plombier-chauffagiste', 'Plombier-chauffagiste'],
      ['/relance-devis-paysagiste', 'Paysagiste'],
      ['/relance-devis-couvreur', 'Couvreur'],
      ['/relance-devis-pisciniste', 'Pisciniste'],
    ],
  },
  {
    title: 'Fluxairum',
    links: [
      ['/a-propos', 'À propos'],
      ['/contact', 'Contact'],
      ['/automatisation-btp-loire', 'Automatisation dans la Loire'],
      [SITE.gbp, 'Fiche Google'],
      ['/mentions-legales', 'Mentions légales'],
      ['/confidentialite', 'Confidentialité'],
    ],
  },
];
