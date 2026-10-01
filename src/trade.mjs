// Gabarit des pages « Relance de devis pour [métier] » : pages courtes, à envoyer après un appel.
// Chaque métier fournit son propre problème, sa séquence et son SMS.
import { SITE } from './site.mjs';
import { tpl, timeline, ctaBox } from './components.mjs';

export function tradePage(t) {
  return {
    slug: `relance-devis-${t.slug}`,
    kind: 'trade',
    navParent: '/relance-devis-automatique',
    keyword: `relance devis ${t.keywordTrade || t.name}`,
    title: t.title,
    description: t.description,
    h1: `Relance de devis pour ${t.name}`,
    modified: '2026-10-01',
    crumbs: [['Relance de devis automatique', '/relance-devis-automatique'], [`Pour ${t.plural}`]],
    service: { name: `Relance de devis pour ${t.plural}`, type: 'Relance automatique des devis sans réponse', audience: t.audience },
    contactTitle: `Parlons de vos devis de ${t.domain}`,
    waMessage: `Bonjour, je suis ${t.name} et je souhaite discuter de la relance automatique de mes devis.`,
    ogKicker: `Pour ${t.plural}`,
    body: `
<section class="page-head wrap">
  <p class="kicker">Relance de devis · pour ${t.plural}</p>
  <h1>Relance de devis pour ${t.name}</h1>
  <div class="prose"><p class="lead">${t.lead}</p></div>
</section>

<section class="section section-sand">
  <div class="wrap two-col">
    <div>
      <h2>${t.problemTitle}</h2>
      <ul>
        ${t.problems.map((p) => `<li>${p}</li>`).join('\n        ')}
      </ul>
      ${t.problemNote ? `<p>${t.problemNote}</p>` : ''}
    </div>
    <div>
      <h2>${t.sequenceTitle}</h2>
      ${timeline([...t.sequence, { day: 'Dès que le client répond', text: 'Les relances s\'arrêtent et vous êtes prévenu.', stop: true }])}
      <p class="small muted">Séquence d'exemple : les délais et les messages se règlent avec vous.</p>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap prose">
    <h2>Exemple de SMS pour ${t.plural}</h2>
    <p>${t.smsIntro}</p>
    ${tpl({ id: `sms-${t.slug}`, kind: 'SMS', title: t.smsTitle, text: t.sms })}
    <h2>Ce que ça change pour vous</h2>
    <ul class="checklist">
      ${t.benefits.map((b) => `<li>${b}</li>`).join('\n      ')}
    </ul>
    <p>Chaque message est signé de votre prénom, part en semaine aux heures de bureau et permet au client de ne plus être relancé en répondant STOP. L'outil ne lit pas les réponses : il voit qu'une réponse est arrivée, et c'est vous qui la traitez.</p>
    ${ctaBox({
      title: 'Mettre en place la relance de vos devis',
      text: `Je construis la séquence à partir de vos outils actuels (logiciel de devis, tableur ou mails), à prix fixe, à partir de ${SITE.priceFrom}. Je démarre : les exemples de cette page sont des simulations, pas des résultats clients.`,
      links: [
        { href: '/relance-devis-automatique', label: 'La relance de devis automatique en détail' },
        { href: '/contact', label: 'Me contacter' },
      ],
    })}
    <p>Pour relancer vous-même en attendant : <a href="/comment-relancer-un-devis">comment relancer un devis sans passer pour insistant</a>, <a href="/modele-sms-relance-devis">les modèles de SMS de relance de devis</a> et <a href="/modele-mail-relance-devis">les modèles de mail</a>.</p>
  </div>
</section>
`,
  };
}
