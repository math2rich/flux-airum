import { SITE } from '../site.mjs';
import { phoneSim, mailSim, linkList, faq } from '../components.mjs';

export default {
  slug: 'relance-devis-automatique',
  kind: 'service',
  navParent: '/relance-devis-automatique',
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
      <p class="kicker">Prestation · artisans et PME du bâtiment</p>
      <h1>Relance de devis automatique</h1>
      <p class="lead">Un devis envoyé, puis plus de nouvelles. Le client hésite, compare ou a simplement oublié, et vous n'avez pas le temps de rappeler tout le monde. L'outil relance à votre place, au bon moment et avec vos mots, puis s'arrête dès que le client répond.</p>
      <p class="actions"><a class="btn" href="tel:${SITE.phone}">Appeler le ${SITE.phoneDisplay}</a> <a class="btn btn-line" href="${SITE.cal}" rel="noopener" target="_blank">Réserver un appel de 15 minutes</a></p>
      <p class="muted small">À partir de ${SITE.priceFrom}, prix fixe. Pas d'abonnement obligatoire.</p>
    </div>
    ${phoneSim({
      who: 'Mme Bernard',
      sub: 'Devis n° 2026-057 · rénovation électrique',
      messages: [
        { dir: 'out', text: "Bonjour Mme Bernard, c'est Hugo, de l'entreprise Vidal. Avez-vous des questions sur le devis de rénovation électrique ? Je peux vous appeler si besoin.", meta: 'Relance automatique, J+7' },
        { dir: 'in', text: "Oui : le tableau électrique est-il compris dans le prix ?", meta: '14 h 05' },
      ],
      foot: "Réponse reçue : plus de relance. Hugo est prévenu et répond lui-même.",
      caption: 'Simulation, noms fictifs.',
    })}
  </div>
</section>

<section class="section section-sand">
  <div class="wrap prose">
    <h2>Pourquoi les devis restent sans réponse</h2>
    <p>Un client qui ne répond pas n'a pas forcément dit non. Souvent, il attend un accord de financement, compare avec un autre devis, n'a pas compris une ligne, ou a laissé le PDF au fond de sa boîte mail. De votre côté, vous enchaînez les chantiers et la relance passe à la trappe.</p>
    <p>Relancer à la main oblige à tenir une liste, à savoir qui a été relancé et quand, et à trouver le bon ton à chaque fois. C'est le genre de tâche qu'un outil fait sans jamais oublier personne.</p>
  </div>
</section>

<section class="section">
  <div class="wrap two-col">
    <div>
      <h2>Ce que fait l'outil</h2>
      <ul class="checklist">
        <li>Il repère chaque devis envoyé, depuis votre logiciel de devis, un tableur ou vos mails.</li>
        <li>Il envoie un mail à J+3, puis un SMS à J+7, signés de votre prénom.</li>
        <li>À J+12, il vous rappelle d'appeler le client. L'appel reste le vôtre.</li>
        <li>Il s'arrête dès que le client répond, signe ou dit non, et il vous prévient.</li>
        <li>Il vous montre d'un coup d'œil les devis en attente, relancés, signés ou perdus.</li>
      </ul>
      <p>Les délais, le nombre de relances et le texte des messages se règlent avec vous. Si vous préférez valider chaque message avant son envoi, c'est possible.</p>
      <p><a href="/relance-client-automatique">Le fonctionnement d'une relance client automatique, étape par étape</a></p>
    </div>
    <div>
      ${mailSim({
        from: "Hugo, entreprise Vidal",
        subject: 'Votre devis de rénovation électrique',
        body: `
          Bonjour Mme Bernard,

          Je vous ai envoyé lundi le devis pour la rénovation électrique de votre maison. Est-ce qu'il vous est bien parvenu ?

          Si une ligne n'est pas claire ou si vous voulez ajuster quelque chose, répondez simplement à ce mail.

          Bonne journée,
          Hugo

          Pour ne plus recevoir de relance sur ce devis, répondez STOP.`,
        caption: 'Simulation : le mail envoyé à J+3.',
      })}
    </div>
  </div>
</section>

<section class="section section-sand">
  <div class="wrap prose">
    <h2>Ce que l'outil ne fait pas</h2>
    <ul>
      <li>Il n'envoie rien le soir ni le week-end.</li>
      <li>Il ne relance pas un client qui a répondu, même pour dire non.</li>
      <li>Il ne lit pas les réponses de vos clients : il voit qu'une réponse est arrivée, et c'est vous qui la lisez.</li>
      <li>Il ne remplace pas votre logiciel de devis.</li>
    </ul>
    <p>Chaque message indique au client comment ne plus être relancé, en répondant STOP.</p>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <h2>La relance de devis, métier par métier</h2>
      <p>Un devis de toiture ne se relance pas comme un devis de piscine. Chaque page décrit le problème propre au métier, avec une séquence et un exemple de SMS.</p>
    </div>
    ${linkList([
      { href: '/relance-devis-macon', label: 'Relance de devis pour maçon', text: 'Permis, financement, planning à tenir.' },
      { href: '/relance-devis-electricien', label: 'Relance de devis pour électricien', text: 'Des devis comparés vite, une réponse qui doit suivre.' },
      { href: '/relance-devis-plombier-chauffagiste', label: 'Relance de devis pour plombier-chauffagiste', text: 'Aides, banque et saison de chauffe.' },
      { href: '/relance-devis-paysagiste', label: 'Relance de devis pour paysagiste', text: 'Un planning de printemps qui se remplit tôt.' },
      { href: '/relance-devis-couvreur', label: 'Relance de devis pour couvreur', text: "Expert d'assurance, météo et urgences." },
      { href: '/relance-devis-pisciniste', label: 'Relance de devis pour pisciniste', text: "Un gros budget à décider avant l'été." },
    ])}
  </div>
</section>

<section class="section section-sand">
  <div class="wrap">
    <div class="section-head">
      <h2>Pour relancer vous-même dès aujourd'hui</h2>
      <p>Pas encore prêt à automatiser ? Ces guides donnent la méthode et des modèles à copier.</p>
    </div>
    ${linkList([
      { href: '/comment-relancer-un-devis', label: 'Comment relancer un devis sans passer pour insistant', text: 'Le bon moment, le bon canal, le bon ton.' },
      { href: '/modele-sms-relance-devis', label: 'Modèle de SMS de relance de devis', text: 'Huit SMS prêts à copier.' },
      { href: '/modele-mail-relance-devis', label: 'Modèle de mail de relance de devis', text: 'Six mails avec leur objet.' },
    ])}
  </div>
</section>

<section class="section">
  <div class="wrap prose">
    <h2>Questions fréquentes</h2>
    ${faq([
      { q: 'Est-ce que ça remplace mon logiciel de devis ?', a: "Non. L'outil se branche sur votre façon de travailler (logiciel de devis, tableur, PDF envoyés par mail) et ajoute seulement la relance." },
      { q: 'Et si le client m\'a déjà répondu par téléphone ?', a: 'Vous marquez le devis comme « répondu » et la séquence s\'arrête.' },
      { q: 'Les SMS partent de quel numéro ?', a: "D'un numéro sur lequel le client peut répondre. Le choix précis (numéro dédié ou renvoi vers votre portable) se fait ensemble au départ." },
      { q: 'Combien ça coûte ?', a: `À partir de ${SITE.priceFrom}, prix fixe annoncé après un appel de 15 minutes. Pas d'abonnement obligatoire. Les frais d'envoi des SMS dépendent du fournisseur choisi et sont chiffrés dans la proposition.` },
    ])}
  </div>
</section>
`,
};
