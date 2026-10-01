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
      <p class="kicker">Prestation · artisans et PME du bâtiment</p>
      <h1>Automatisation des devis et des factures</h1>
      <p class="lead">Le soir, vous recopiez ce que vous avez déjà noté sur le chantier : les heures, le matériel, le déplacement. Puis il faut envoyer la facture et mettre le planning à jour. L'outil prépare ces documents à partir de ce que vous avez saisi une seule fois.</p>
      <p class="actions"><a class="btn" href="tel:${SITE.phone}">Appeler le ${SITE.phoneDisplay}</a> <a class="btn btn-line" href="${SITE.cal}" rel="noopener" target="_blank">Réserver un appel de 15 minutes</a></p>
      <p class="muted small">À partir de ${SITE.priceFrom}, prix fixe. Pas d'abonnement obligatoire.</p>
    </div>
    ${mailSim({
      from: 'Thomas, entreprise Lopez',
      subject: "Votre facture n° 2026-142, intervention du 24 septembre",
      body: `
        Bonjour Mme Garcia,

        Voici la facture de l'intervention du 24 septembre : remplacement du chauffe-eau.

        Montant : 1 120,00 € TTC, à régler avant le 24 octobre.
        Le détail est en pièce jointe.

        Bonne journée,
        Thomas`,
      caption: "Simulation : la facture part après la validation de Thomas, préparée à partir de sa fiche d'intervention.",
    })}
  </div>
</section>

<section class="section section-sand">
  <div class="wrap prose">
    <h2>Ce qui coince aujourd'hui</h2>
    <ul>
      <li>La même information est saisie deux ou trois fois : sur le chantier, dans le devis, puis dans la facture.</li>
      <li>Un déplacement ou une fourniture est oublié, et n'est jamais facturé.</li>
      <li>La facture part avec une semaine de retard, et le paiement arrive d'autant plus tard.</li>
      <li>Le planning n'est plus à jour, et il faut appeler l'équipe pour savoir ce qui est fini.</li>
    </ul>
  </div>
</section>

<section class="section">
  <div class="wrap two-col">
    <div>
      <h2>Ce que fait l'outil</h2>
      <ul class="checklist">
        <li>Vous remplissez une fiche d'intervention sur le téléphone, en fin de chantier : heures, matériel, remarques.</li>
        <li>Le devis ou la facture est préparé à partir de vos tarifs, sans ressaisie.</li>
        <li>Vous relisez, vous validez, le document part au client.</li>
        <li>Le planning se met à jour et l'échéance est suivie.</li>
        <li>Les factures sont exportées pour votre comptable, dans le format qu'il utilise.</li>
      </ul>
    </div>
    <div>
      <h2>La facture électronique arrive</h2>
      <p>La facture électronique se met en place progressivement depuis le 1er septembre 2026 : d'abord pour les grandes entreprises et les ETI, puis pour les PME et les micro-entreprises à partir du 1er septembre 2027, avec de nouvelles mentions obligatoires sur les factures.</p>
      <p>Si vous automatisez vos factures maintenant, autant partir sur un outil qui tiendra compte de ces règles.</p>
      <p class="small muted">Source : <a href="https://entreprendre.service-public.gouv.fr/vosdroits/F31808" rel="noopener" target="_blank">service-public.fr, Mentions obligatoires sur une facture</a>, fiche vérifiée le 11 août 2026.</p>
    </div>
  </div>
</section>

<section class="section section-sand">
  <div class="wrap prose">
    <h2>Questions fréquentes</h2>
    ${faq([
      { q: 'Est-ce compatible avec mon logiciel de comptabilité ?', a: "L'outil prépare et envoie les factures ; l'export vers votre logiciel ou votre comptable est mis en place selon ce que vous utilisez, pour éviter la double saisie." },
      { q: 'Est-ce que je dois changer de logiciel ?', a: "Non. On part de vos outils actuels. Si l'un d'eux bloque, on en parle avant de commencer, avec un prix fixe." },
      { q: 'Et le suivi des factures non payées ?', a: 'C\'est un sujet à part entière, traité sur la page dédiée à <a href="/gestion-impayes">la gestion des impayés</a> : relances à J+1, J+7 et J+15, puis alerte avant mise en demeure.' },
      { q: 'Combien ça coûte ?', a: `À partir de ${SITE.priceFrom}, prix fixe annoncé après un appel de 15 minutes. Pas d'abonnement obligatoire.` },
    ])}
  </div>
</section>
`,
};
