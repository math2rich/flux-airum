// ═══════════════════════════════════════════════════════════════════
// Détection de marché — résolue à l'edge, avant le premier rendu de la
// page, pour éviter tout flash de contenu sur la section tarifs.
// Injecte window.__FXA_GEO_COUNTRY dans le <head>, lu par js/index.js
// (index.html) et js/pricing-display.js (pages verticales avec cartes tarifs)
// (voir FXA_PRICING.resolveMarketForCountry). Un choix manuel de
// l'utilisateur (localStorage) prend toujours le pas côté client.
// path ci-dessous : uniquement les pages qui affichent des cartes tarifs —
// pas la peine sur le blog/légal/dashboard.
// ═══════════════════════════════════════════════════════════════════

export default async (request, context) => {
  const response = await context.next();

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('text/html')) return response;

  const countryCode = context.geo?.country?.code || '';
  const html = await response.text();
  const injectedScript = `<script>window.__FXA_GEO_COUNTRY=${JSON.stringify(countryCode)};</script>`;
  const modified = html.includes('<head>')
    ? html.replace('<head>', '<head>' + injectedScript)
    : injectedScript + html;

  const headers = new Headers(response.headers);
  headers.delete('content-length');

  return new Response(modified, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
};

export const config = {
  path: ['/', '/dentistes.html', '/ecommerce.html', '/agents-immobiliers.html', '/pompes-funebres.html']
};
