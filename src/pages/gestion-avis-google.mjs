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
      <p class="kicker">Prestation · artisans et PME du bâtiment</p>
      <h1>Demande d'avis Google après chaque chantier</h1>
      <p class="lead">Peu de clients pensent à laisser un avis d'eux-mêmes, et vous n'avez pas le temps d'y penser à chaque fin de chantier. L'outil envoie la demande à tous vos clients, au même moment, avec le lien direct vers votre fiche Google.</p>
      <p class="actions"><a class="btn" href="tel:${SITE.phone}">Appeler le ${SITE.phoneDisplay}</a> <a class="btn btn-line" href="${SITE.cal}" rel="noopener" target="_blank">Réserver un appel de 15 minutes</a></p>
      <p class="muted small">À partir de ${SITE.priceFrom}, prix fixe. Pas d'abonnement obligatoire.</p>
    </div>
    ${phoneSim({
      who: 'Mme Perrin',
      sub: 'Chantier terminé · salle de bain',
      messages: [
        { dir: 'out', text: "Bonjour Mme Perrin, c'est Karim, de l'entreprise Bonnet. Le chantier de votre salle de bain est terminé. Votre avis, quel qu'il soit, aide les prochains clients à se décider : [lien vers la fiche Google]. Merci d'avance !", meta: 'Demande automatique, le lendemain de la fin du chantier' },
      ],
      caption: 'Simulation, noms fictifs. Le même message part à tous les clients.',
    })}
  </div>
</section>

<section class="section section-sand">
  <div class="wrap prose">
    <h2>Pourquoi la demande part à tous vos clients</h2>
    <p>Google interdit de solliciter seulement les clients dont on pense qu'ils laisseront un bon avis, comme de décourager les avis négatifs. Il interdit aussi d'offrir quoi que ce soit en échange d'un avis : remise, cadeau ou geste commercial.</p>
    <p>La règle est donc simple : chaque client reçoit la même demande, au même moment, sans contrepartie. C'est aussi ce qui rend vos avis crédibles pour ceux qui les lisent.</p>
  </div>
</section>

<section class="section">
  <div class="wrap two-col">
    <div>
      <h2>Ce que fait l'outil</h2>
      <ul class="checklist">
        <li>Il envoie la demande dès qu'un chantier est marqué terminé, ou dès que la facture de solde part.</li>
        <li>Le message contient le lien direct vers le formulaire d'avis de votre fiche Google.</li>
        <li>Un seul rappel quelques jours plus tard, puis plus rien.</li>
        <li>Si vous le souhaitez, un message aux anciens clients au bon moment : entretien annuel, contrôle avant l'hiver.</li>
      </ul>
    </div>
    <div>
      <h2>Ce que je ne promets pas</h2>
      <p>Un nombre d'avis. Personne ne peut savoir combien de clients prendront le temps de répondre. Ce que l'outil assure, c'est que la demande part à chaque fois, sans que vous ayez à y penser.</p>
      <p>Il n'écrit et ne publie jamais d'avis : c'est le client qui écrit le sien, sur Google, s'il le souhaite.</p>
    </div>
  </div>
</section>

<section class="section section-sand">
  <div class="wrap prose">
    <h2>Et les avis négatifs ?</h2>
    <p>Un client mécontent peut laisser un avis négatif, et c'est normal. Répondez-y calmement, par écrit, en proposant une solution concrète. Une réponse posée en dit souvent plus sur votre sérieux que l'avis lui-même.</p>
    <p>Le plus utile reste de régler le problème avant la fin du chantier : une réserve traitée vite évite bien des avis amers.</p>
  </div>
</section>

<section class="section">
  <div class="wrap prose">
    <h2>Questions fréquentes</h2>
    ${faq([
      { q: 'Puis-je choisir à qui la demande est envoyée ?', a: "La demande part à tous les clients dont le chantier est terminé. Écarter ceux qui pourraient être mécontents reviendrait à trier les avis, ce que Google interdit." },
      { q: 'Faut-il avoir une fiche Google ?', a: "Oui, une fiche d'établissement Google (Google Business Profile). Si vous n'en avez pas encore, je vous montre comment la créer avant de commencer." },
      { q: 'Par quel canal part la demande ?', a: 'Par SMS ou par mail, selon ce que vos clients utilisent le plus. Le message est court et signé de votre prénom.' },
      { q: 'Combien ça coûte ?', a: `À partir de ${SITE.priceFrom}, prix fixe annoncé après un appel de 15 minutes. Pas d'abonnement obligatoire.` },
    ])}
    <p>Les autres tâches à automatiser après la fin d'un chantier : <a href="/automatisation-facturation">la facture préparée sans ressaisie</a> et <a href="/gestion-impayes">le suivi des factures impayées</a>.</p>
  </div>
</section>
`,
};
