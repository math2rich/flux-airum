import { SITE } from '../site.mjs';
import { phoneSim, faq } from '../components.mjs';

export default {
  slug: 'gestion-avis-google',
  kind: 'service',
  navParent: '/automatisation-taches-repetitives',
  keyword: "demande d'avis Google",
  title: "Demande d'avis Google pour artisans du BTP | Fluxairum",
  description: "Après chaque chantier, une demande d'avis Google part à tous vos clients avec le lien direct vers votre fiche. Régulier, simple, dans les règles de Google.",
  h1: "Demande d'avis Google après chaque chantier",
  modified: '2026-10-01',
  crumbs: [['Prestations', '/automatisation-taches-repetitives'], ["Demande d'avis Google"]],
  service: { name: "Demande d'avis Google automatique", type: 'Gestion des avis clients' },
  contactTitle: 'Parlons de vos avis Google',
  waMessage: "Bonjour, je souhaite discuter de la demande d'avis Google automatique.",
  body: `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <h1>Demande d'avis Google après chaque chantier</h1>
      <p class="lead">Peu de clients pensent à laisser un avis d'eux-mêmes. L'outil envoie la demande à tous vos clients, à la fin de chaque chantier, avec le lien direct vers votre fiche Google.</p>
      <p class="actions"><a class="btn" href="tel:${SITE.phone}">Appeler le ${SITE.phoneDisplay}</a><a class="btn-line" href="${SITE.cal}" rel="noopener" target="_blank">Réserver un appel de 15 minutes</a></p>
      <p class="small muted">À partir de ${SITE.priceFrom}, prix fixe, sans abonnement.</p>
    </div>
    ${phoneSim({
      who: 'Mme Perrin',
      sub: 'Chantier terminé · salle de bain',
      messages: [
        { dir: 'out', text: "Bonjour Mme Perrin, c'est Karim, de l'entreprise Bonnet. Le chantier de votre salle de bain est terminé. Votre avis, quel qu'il soit, aide les prochains clients à se décider : [lien vers la fiche Google]. Merci d'avance !", meta: 'Le lendemain de la fin du chantier' },
      ],
      caption: 'Exemple fictif. Le même message part à tous les clients.',
    })}
  </div>
</section>

<section class="section">
  <div class="wrap prose">
    <h2>Pourquoi la demande part à tous vos clients</h2>
    <p>Google interdit de solliciter seulement les clients dont on pense qu'ils laisseront un bon avis, comme de décourager les avis négatifs. Il interdit aussi d'offrir quoi que ce soit en échange : remise, cadeau ou geste commercial. Chaque client reçoit donc la même demande, au même moment, sans contrepartie. C'est aussi ce qui rend vos avis crédibles.</p>
  </div>
</section>

<section class="section">
  <div class="wrap two-col">
    <div>
      <h2>Ce que fait l'outil</h2>
      <ul class="checklist">
        <li>Il envoie la demande dès qu'un chantier est terminé, ou dès que la facture de solde part.</li>
        <li>Le message contient le lien direct vers le formulaire d'avis de votre fiche.</li>
        <li>Un seul rappel quelques jours plus tard, puis plus rien.</li>
      </ul>
    </div>
    <div>
      <h2>Ce que je ne promets pas</h2>
      <p>Un nombre d'avis : personne ne peut savoir combien de clients répondront. L'outil assure seulement que la demande part à chaque fois. Il n'écrit et ne publie jamais d'avis à la place de vos clients.</p>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap prose">
    <h2>Questions fréquentes</h2>
    ${faq([
      { q: 'Et si un client est mécontent ?', a: "Il peut laisser un avis négatif, et c'est normal. Répondez-y calmement, par écrit, avec une solution concrète : une réponse posée en dit souvent plus sur votre sérieux que l'avis lui-même." },
      { q: 'Puis-je choisir à qui la demande est envoyée ?', a: 'Non : écarter les clients qui pourraient être mécontents reviendrait à trier les avis, ce que Google interdit.' },
      { q: 'Combien ça coûte ?', a: `À partir de ${SITE.priceFrom}, prix fixe annoncé après un appel de 15 minutes, sans abonnement obligatoire.` },
    ])}
    <p class="inline-links">Après la fin du chantier : <a href="/automatisation-facturation">la facture préparée sans ressaisie</a> et <a href="/gestion-impayes">le suivi des factures impayées</a>.</p>
  </div>
</section>
`,
};
