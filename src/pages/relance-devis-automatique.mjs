import { SITE } from '../site.mjs';
import { phoneSim, faq } from '../components.mjs';

export default {
  slug: 'relance-devis-automatique',
  kind: 'service',
  navParent: '/automatisation-taches-repetitives',
  keyword: 'relance devis automatique',
  title: 'Relance de devis automatique pour artisans | Fluxairum',
  description: "Devis sans réponse ? Relance automatique par mail puis SMS au bon moment, arrêt dès que le client répond. Pour les artisans et PME du bâtiment.",
  h1: 'Relance de devis automatique',
  modified: '2026-10-01',
  crumbs: [['Prestations', '/automatisation-taches-repetitives'], ['Relance de devis automatique']],
  service: { name: 'Relance de devis automatique', type: 'Relance automatique des devis sans réponse' },
  contactTitle: 'Parlons de vos devis en attente',
  waMessage: 'Bonjour, je souhaite discuter de la relance automatique de mes devis.',
  body: `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <h1>Relance de devis automatique</h1>
      <p class="lead">Un devis envoyé, puis plus de nouvelles. L'outil relance votre client au bon moment, avec vos mots, et s'arrête dès qu'il répond.</p>
      <p class="actions"><a class="btn" href="tel:${SITE.phone}">Appeler le ${SITE.phoneDisplay}</a><a class="btn-line" href="${SITE.cal}" rel="noopener" target="_blank">Réserver un appel de 15 minutes</a></p>
      <p class="small muted">À partir de ${SITE.priceFrom}, prix fixe, sans abonnement.</p>
    </div>
    ${phoneSim({
      who: 'Mme Bernard',
      sub: 'Devis n° 2026-057 · rénovation électrique',
      messages: [
        { dir: 'out', text: "Bonjour Mme Bernard, c'est Hugo, de l'entreprise Vidal. Avez-vous des questions sur le devis de rénovation électrique ? Je peux vous appeler si besoin.", meta: 'Relance automatique, J+7' },
        { dir: 'in', text: 'Oui : le tableau électrique est-il compris dans le prix ?' },
      ],
      foot: 'Réponse reçue : plus de relance, Hugo répond lui-même.',
      caption: 'Exemple fictif.',
    })}
  </div>
</section>

<section class="section">
  <div class="wrap prose">
    <h2>Pourquoi les devis restent sans réponse</h2>
    <p>Un client qui ne répond pas n'a pas forcément dit non. Il attend un financement, compare avec un autre devis, n'a pas compris une ligne ou a oublié le PDF au fond de sa boîte mail. De votre côté, vous enchaînez les chantiers et la relance passe à la trappe. Relancer à la main oblige à tenir une liste : c'est exactement ce qu'un outil fait sans oublier personne.</p>
  </div>
</section>

<section class="section">
  <div class="wrap two-col">
    <div>
      <h2>Ce que fait l'outil</h2>
      <ul class="checklist">
        <li>Il repère chaque devis envoyé, depuis votre logiciel, un tableur ou vos mails.</li>
        <li>Il envoie un mail à J+3, puis un SMS à J+7, signés de votre prénom.</li>
        <li>À J+12, il vous rappelle d'appeler le client.</li>
        <li>Il s'arrête dès que le client répond, signe ou dit non.</li>
        <li>Il vous montre les devis en attente, relancés, signés ou perdus.</li>
      </ul>
      <p class="muted">Délais et messages se règlent avec vous ; chaque message peut attendre votre validation. <a href="/relance-client-automatique">Le fonctionnement détaillé d'une relance client automatique</a>.</p>
    </div>
    <div>
      <h2>Ce qu'il ne fait pas</h2>
      <ul>
        <li>Il n'envoie rien le soir ni le week-end.</li>
        <li>Il ne relance pas un client qui a répondu, même pour dire non.</li>
        <li>Il ne lit pas les réponses : il voit qu'une réponse est arrivée, c'est vous qui la lisez.</li>
        <li>Il ne remplace pas votre logiciel de devis.</li>
      </ul>
      <p class="muted">Chaque message permet au client de ne plus être relancé en répondant STOP.</p>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap prose">
    <h2>Questions fréquentes</h2>
    ${faq([
      { q: 'Et si le client m\'a déjà répondu par téléphone ?', a: 'Vous marquez le devis comme « répondu » et la séquence s\'arrête.' },
      { q: 'Les SMS partent de quel numéro ?', a: "D'un numéro sur lequel le client peut répondre. Le choix précis (numéro dédié ou renvoi vers votre portable) se fait ensemble au départ." },
      { q: 'Combien ça coûte ?', a: `À partir de ${SITE.priceFrom}, prix fixe annoncé après un appel de 15 minutes, sans abonnement obligatoire. Les frais d'envoi des SMS dépendent du fournisseur choisi et sont chiffrés dans la proposition.` },
    ])}
    <p class="inline-links">Par métier : <a href="/relance-devis-macon">maçon</a>, <a href="/relance-devis-electricien">électricien</a>, <a href="/relance-devis-plombier-chauffagiste">plombier-chauffagiste</a>, <a href="/relance-devis-paysagiste">paysagiste</a>, <a href="/relance-devis-couvreur">couvreur</a>, <a href="/relance-devis-pisciniste">pisciniste</a>.</p>
    <p class="inline-links">Pour relancer vous-même : <a href="/comment-relancer-un-devis">comment relancer un devis sans insister</a>, <a href="/modele-sms-relance-devis">modèles de SMS</a>, <a href="/modele-mail-relance-devis">modèles de mail</a>.</p>
  </div>
</section>
`,
};
