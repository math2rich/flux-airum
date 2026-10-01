import { tpl, toc, ctaBox, authorBox } from '../components.mjs';

export default {
  slug: 'modele-mail-relance-devis',
  kind: 'article',
  navParent: '/guides',
  keyword: 'modèle mail relance devis',
  title: 'Modèle de mail de relance de devis : 6 exemples à copier',
  description: "Six modèles de mail de relance de devis avec leur objet : premier rappel, après visite, variante, fin de validité, long silence et clôture. Prêts à copier.",
  h1: 'Modèle de mail de relance de devis',
  published: '2026-10-01',
  modified: '2026-10-01',
  crumbs: [['Guides', '/guides'], ['Modèle de mail de relance de devis']],
  contact: false,
  body: `
<article class="article-layout wrap">
  <header class="page-head">
    <h1>Modèle de mail de relance de devis</h1>
    {{meta}}
  </header>
  <div class="prose">
    <p class="lead">Le mail est le bon canal pour renvoyer le devis : il arrive en pièce jointe, et le client répond quand il veut. Voici six modèles avec leur objet, à adapter avec vos [champs].</p>
    ${toc([
      ['bon-mail', "Ce qui fait un bon mail de relance"],
      ['objets', "Des objets de mail qui donnent envie d'ouvrir"],
      ['mail-1', '1. Le premier mail'],
      ['mail-2', '2. Après une visite'],
      ['mail-3', '3. Avec une variante'],
      ['mail-4', '4. Avant la fin de validité'],
      ['mail-5', '5. Après un long silence'],
      ['mail-6', '6. Le mail de clôture'],
      ['apres', 'Après le mail'],
    ])}

    <h2 id="bon-mail">Ce qui fait un bon mail de relance</h2>
    <ul>
      <li><strong>Un objet qui nomme le chantier</strong> : le client doit savoir de quoi il s'agit sans ouvrir le mail.</li>
      <li><strong>Le devis en pièce jointe</strong>, avec un nom clair : « Devis-[Entreprise]-[chantier].pdf ». Personne ne cherche un ancien mail pour retrouver un PDF.</li>
      <li><strong>Une question, une seule</strong>, et une proposition : un appel, une visite, une variante.</li>
      <li><strong>Une signature complète</strong> : prénom, nom, entreprise, téléphone.</li>
    </ul>

    <h2 id="objets">Des objets de mail qui donnent envie d'ouvrir</h2>
    <ul>
      <li>Votre devis pour [chantier]</li>
      <li>Devis [chantier] : une question ?</li>
      <li>Une variante pour votre [chantier]</li>
      <li>Votre devis est valable jusqu'au [date]</li>
      <li>Où en est votre projet de [chantier] ?</li>
    </ul>
    <p>Pour un devis, évitez « Relance », « Rappel » ou « Urgent » dans l'objet : ces mots annoncent une demande, alors que votre mail propose une aide.</p>

    <h2 id="mail-1">1. Le premier mail (une semaine après l'envoi)</h2>
    ${tpl({
      id: 'mail-premier-rappel',
      kind: 'Mail',
      title: 'Premier rappel',
      subject: 'Votre devis pour [chantier]',
      text: `
        Bonjour [Prénom Nom],

        Je vous ai envoyé le [date] le devis pour [chantier]. Je vous le joins de nouveau, au cas où il serait passé dans les indésirables.

        Avez-vous des questions ? Je peux vous appeler à l'heure qui vous arrange.

        Bonne journée,
        [Prénom Nom]
        [Entreprise] · [téléphone]`,
    })}

    <h2 id="mail-2">2. Après une visite</h2>
    <p>Le jour où le devis part, quand vous êtes passé sur place. Rappelez un détail de la visite : le client voit que le devis a été fait pour lui.</p>
    ${tpl({
      id: 'mail-apres-visite',
      kind: 'Mail',
      title: 'Après une visite',
      subject: 'Suite à ma visite : votre devis pour [chantier]',
      text: `
        Bonjour [Prénom Nom],

        Merci pour votre accueil [jour de la visite]. Comme convenu, voici le devis pour [chantier].

        J'ai tenu compte de ce que vous m'avez dit sur [point évoqué pendant la visite]. Si quelque chose ne correspond pas à ce que vous imaginiez, dites-le-moi : on ajuste avant de signer.

        Bonne journée,
        [Prénom Nom]
        [Entreprise] · [téléphone]`,
    })}

    <h2 id="mail-3">3. Avec une variante</h2>
    <p>Quand vous sentez que le prix bloque. Proposer une variante permet au client de répondre sans avoir à négocier.</p>
    ${tpl({
      id: 'mail-variante',
      kind: 'Mail',
      title: 'Proposer une variante',
      subject: 'Une variante pour votre [chantier]',
      text: `
        Bonjour [Prénom Nom],

        Je reviens vers vous au sujet du devis pour [chantier]. Si le montant dépasse ce que vous aviez prévu, deux pistes sont possibles :

        – [variante 1, par exemple un autre matériau], pour environ [montant] € ;
        – [variante 2, par exemple les travaux en deux temps].

        Dites-moi celle qui vous intéresse, je vous envoie le devis modifié.

        Bonne journée,
        [Prénom Nom]
        [Entreprise] · [téléphone]`,
    })}

    <h2 id="mail-4">4. Avant la fin de validité</h2>
    <p>Une raison concrète de relancer, à envoyer une semaine avant la date limite écrite sur le devis.</p>
    ${tpl({
      id: 'mail-validite',
      kind: 'Mail',
      title: 'Fin de validité',
      subject: "Votre devis est valable jusqu'au [date]",
      text: `
        Bonjour [Prénom Nom],

        Le devis pour [chantier] est valable jusqu'au [date]. Au-delà, je devrai revoir le prix des matériaux, qui évolue souvent d'un mois à l'autre.

        Si le projet tient toujours, je peux aussi vous proposer une date de démarrage : j'ai de la place en [mois].

        Bonne journée,
        [Prénom Nom]
        [Entreprise] · [téléphone]`,
    })}

    <h2 id="mail-5">5. Après un long silence</h2>
    <p>Un mois ou plus sans nouvelles. Le projet a pu changer : posez la question franchement.</p>
    ${tpl({
      id: 'mail-silence',
      kind: 'Mail',
      title: 'Après un long silence',
      subject: 'Où en est votre projet de [chantier] ?',
      text: `
        Bonjour [Prénom Nom],

        Je vous avais envoyé en [mois] un devis pour [chantier]. Où en est votre projet ?

        S'il est reporté, je peux mettre le devis à jour le moment venu. S'il a pris une autre direction, dites-le-moi simplement : je classerai le dossier.

        Bonne journée,
        [Prénom Nom]
        [Entreprise] · [téléphone]`,
    })}

    <h2 id="mail-6">6. Le mail de clôture</h2>
    <p>Le dernier message, après deux ou trois relances sans réponse. Il ne reproche rien et laisse la porte ouverte.</p>
    ${tpl({
      id: 'mail-cloture',
      kind: 'Mail',
      title: 'Clôture du dossier',
      subject: 'Je classe le dossier [chantier]',
      text: `
        Bonjour [Prénom Nom],

        Je n'ai pas eu de retour sur le devis pour [chantier] : je classe le dossier pour le moment.

        Si le projet revient, je serai content d'en reparler : il suffira de répondre à ce mail.

        Bonne continuation,
        [Prénom Nom]
        [Entreprise] · [téléphone]`,
    })}

    <h2 id="apres">Après le mail</h2>
    <p>Le mail va de pair avec un SMS court, envoyé quelques jours avant : voir les <a href="/modele-sms-relance-devis">modèles de SMS de relance de devis</a>. Sans réponse, il reste l'appel, si le chantier en vaut la peine. Pour la méthode complète, lisez <a href="/comment-relancer-un-devis">comment relancer un devis sans passer pour insistant</a>.</p>
    ${ctaBox({
      title: 'Ces mails peuvent partir tout seuls',
      text: "Je mets en place l'envoi automatique de vos relances, avec vos textes et vos délais. Tout s'arrête dès que le client répond.",
      links: [
        { href: '/relance-devis-automatique', label: 'La relance de devis automatique' },
        { href: '/contact', label: 'Me contacter' },
      ],
    })}
    ${authorBox()}
  </div>
</article>
`,
};
