import { SITE } from '../site.mjs';
import { mailSim, faq } from '../components.mjs';

export default {
  slug: 'automatisation-facturation',
  kind: 'service',
  navParent: '/automatisation-taches-repetitives',
  keyword: 'automatisation devis factures',
  title: 'Automatisation des devis et factures (BTP) | Fluxairum',
  description: "Fin d'intervention : la facture est préparée depuis vos tarifs, envoyée après votre validation, et le planning suit. Automatisation des devis et factures.",
  h1: 'Automatisation des devis et des factures',
  modified: '2026-10-01',
  crumbs: [['Prestations', '/automatisation-taches-repetitives'], ['Devis et factures']],
  service: { name: 'Automatisation des devis et factures', type: 'Automatisation de la facturation' },
  contactTitle: 'Parlons de votre facturation',
  waMessage: "Bonjour, je souhaite discuter de l'automatisation de mes devis et factures.",
  body: `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <h1>Automatisation des devis et des factures</h1>
      <p class="lead">Le soir, vous recopiez ce que vous avez déjà noté sur le chantier. L'outil prépare devis et factures à partir de ce que vous avez saisi une seule fois, et vous n'avez plus qu'à valider.</p>
      <p class="actions"><a class="btn" href="tel:${SITE.phone}">Appeler le ${SITE.phoneDisplay}</a><a class="btn-line" href="${SITE.cal}" rel="noopener" target="_blank">Réserver un appel de 15 minutes</a></p>
      <p class="price-note">${SITE.priceNote}</p>
    </div>
    ${mailSim({
      from: 'Thomas, entreprise Lopez',
      subject: 'Votre facture n° 2026-142, intervention du 24 septembre',
      body: `
        Bonjour Mme Garcia,

        Voici la facture de l'intervention du 24 septembre : remplacement du chauffe-eau.

        Montant : 1 120,00 € TTC, à régler avant le 24 octobre.

        Bonne journée,
        Thomas`,
      caption: "Exemple fictif : facture préparée à partir de la fiche d'intervention, envoyée après validation.",
    })}
  </div>
</section>

<section class="section">
  <div class="wrap two-col">
    <div>
      <h2>Ce que fait l'outil</h2>
      <ul class="checklist">
        <li>En fin de chantier, vous remplissez une fiche d'intervention sur le téléphone.</li>
        <li>Le devis ou la facture est préparé à partir de vos tarifs, sans ressaisie.</li>
        <li>Vous relisez, vous validez, le document part au client.</li>
        <li>Le planning se met à jour et les factures sont exportées pour votre comptable.</li>
      </ul>
    </div>
    <div>
      <h2>La facture électronique arrive</h2>
      <p>Elle se met en place progressivement depuis le 1er septembre 2026 : d'abord pour les grandes entreprises et les ETI, puis pour les PME et les micro-entreprises à partir du 1er septembre 2027, avec de nouvelles mentions obligatoires.</p>
      <p class="small muted">Source : <a href="https://entreprendre.service-public.gouv.fr/vosdroits/F31808" rel="noopener" target="_blank">service-public.fr, mentions obligatoires sur une facture</a>, vérifiée le 11 août 2026.</p>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap prose">
    <h2>Questions fréquentes</h2>
    ${faq([
      { q: 'Faut-il changer de logiciel ?', a: "Non. On part de vos outils actuels, y compris votre logiciel de comptabilité. Si l'un d'eux bloque, on en parle avant de commencer." },
      { q: 'Et les factures non payées ?', a: 'C\'est un sujet à part, traité sur la page <a href="/gestion-impayes">gestion des impayés</a> : relances à J+1, J+7 et J+15, puis alerte avant mise en demeure.' },
      { q: 'Et la TVA à 10 % ou 5,5 % ?', a: 'Depuis mars 2025, une mention sur le devis ou la facture remplace l\'attestation. Le guide <a href="/attestation-tva-taux-reduit">attestation de TVA à taux réduit</a> donne les modèles officiels.' },
      { q: 'Combien ça coûte ?', a: SITE.priceFaq },
    ])}
  </div>
</section>
`,
};
