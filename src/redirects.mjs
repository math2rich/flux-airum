// Anciennes URL du site WhatsApp (avant la refonte du 18/09/2026).
// 301 quand une page équivalente existe, 410 (page supprimée définitivement) sinon.
// L'ordre compte : Netlify applique la première règle qui correspond.

export const LEGACY_301 = [
  ['/about.html', '/a-propos'],
  ['/privacy.html', '/confidentialite'],
  ['/blog.html', '/guides'],
  ['/blog', '/guides'],
  ['/paysagistes.html', '/relance-devis-paysagiste'],
  ['/piscinistes.html', '/relance-devis-pisciniste'],
  ['/blog/avis-google-whatsapp-j1.html', '/gestion-avis-google'],
  ['/blog/sequence-reactivation-5-messages.html', '/relance-client-automatique'],
  ['/blog/automatisation-whatsapp-paysagiste.html', '/relance-devis-paysagiste'],
];

export const LEGACY_410 = [
  '/blog/*',
  '/benchmarks.html',
  '/benchmarks-en.html',
  '/ai-act.html',
  '/dentistes.html',
  '/osteopathes.html',
  '/sages-femmes.html',
  '/pompes-funebres.html',
  '/agents-immobiliers.html',
  '/ecommerce.html',
  '/franchises.html',
  '/admin.html',
  '/login.html',
  '/dashboard.html',
  '/payment-required.html',
  '/llms.txt',
];
