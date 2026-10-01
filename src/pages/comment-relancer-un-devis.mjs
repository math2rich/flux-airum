import { tpl, toc, ctaBox, authorBox } from '../components.mjs';

export default {
  slug: 'comment-relancer-un-devis',
  kind: 'article',
  navParent: '/guides',
  keyword: 'relancer un devis',
  title: 'Comment relancer un devis sans passer pour insistant',
  description: "Relancer un devis sans gêner le client : le bon moment, le bon canal, les phrases à éviter et quand s'arrêter. La méthode pour les artisans du bâtiment.",
  h1: 'Comment relancer un devis sans passer pour insistant',
  published: '2026-10-01',
  modified: '2026-10-01',
  crumbs: [['Guides', '/guides'], ['Relancer un devis sans insister']],
  contact: false,
  body: `
<article class="article-layout wrap">
  <header class="page-head">
    <h1>Comment relancer un devis sans passer pour insistant</h1>
    {{meta}}
  </header>
  <div class="prose">
    <p class="lead">Beaucoup d'artisans hésitent à relancer un devis, de peur de déranger ou de paraître pressés. Pourtant, une relance bien faite rend service au client : elle lui rappelle votre proposition au moment où il doit décider. Voici comment relancer sans insister : quand, par quel canal, avec quels mots, et quand s'arrêter.</p>
    ${toc([
      ['silence', 'Pourquoi le client ne répond pas'],
      ['moment', 'Le bon moment pour relancer'],
      ['canal', 'Appel, SMS ou mail ?'],
      ['ton', 'Cinq règles pour un ton qui ne force pas'],
      ['phrases', 'Les phrases à éviter'],
      ['exemples', 'Deux exemples de relance'],
      ['arreter', 'Quand s\'arrêter'],
      ['temps', "Et si vous n'avez pas le temps ?"],
    ])}

    <h2 id="silence">Pourquoi le client ne répond pas</h2>
    <p>Un silence n'est pas un refus. Les raisons possibles sont nombreuses :</p>
    <ul>
      <li>il attend la réponse de sa banque, d'un organisme d'aide ou de son assurance ;</li>
      <li>il compare avec d'autres devis, qui ne sont pas encore arrivés ;</li>
      <li>une ligne du devis n'est pas claire, et il n'ose pas demander ;</li>
      <li>le prix dépasse son budget, et il ne sait pas comment vous le dire ;</li>
      <li>il a simplement oublié, ou votre mail est parti dans les indésirables.</li>
    </ul>
    <p>Dans presque tous ces cas, une relance l'aide à avancer. C'est la façon de relancer qui fait la différence entre utile et insistant.</p>

    <h2 id="moment">Le bon moment pour relancer</h2>
    <p>Un calendrier simple, à adapter à la taille du chantier :</p>
    <ul>
      <li><strong>2 à 3 jours après l'envoi</strong> : vérifier que le devis est bien arrivé et proposer de répondre aux questions. C'est la relance la plus facile : elle ne demande rien.</li>
      <li><strong>7 à 10 jours après</strong> : demander où en est la réflexion et proposer un échange, au téléphone ou sur place.</li>
      <li><strong>15 à 21 jours après</strong> : dernière relance, qui propose de classer le dossier.</li>
    </ul>
    <p>Certains moments valent mieux qu'une date fixe :</p>
    <ul>
      <li>le lendemain d'une visite ou d'un métré ;</li>
      <li>quelques jours avant la fin de validité du devis ;</li>
      <li>avant que votre planning se remplisse : le printemps pour un paysagiste, la rentrée pour un chauffagiste ;</li>
      <li>à la date que le client vous a donnée lui-même : « je vous dis ça après le rendez-vous à la banque ».</li>
    </ul>
    <p>Notez cette date et rappelez le lendemain. Vous ne passerez jamais pour insistant en rappelant au moment que le client a choisi.</p>

    <h2 id="canal">Appel, SMS ou mail ?</h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Canal</th><th>Quand l'utiliser</th><th>Avantage</th><th>Limite</th></tr></thead>
        <tbody>
          <tr><td>Mail</td><td>Première relance, devis à renvoyer</td><td>Pièce jointe, trace écrite</td><td>Peut passer inaperçu</td></tr>
          <tr><td>SMS</td><td>Deuxième relance, question courte</td><td>Lu rapidement</td><td>Pas de pièce jointe, doit rester court</td></tr>
          <tr><td>Appel</td><td>Après deux messages sans réponse, ou pour un gros devis</td><td>Les questions se règlent tout de suite</td><td>Prend du temps, peut tomber au mauvais moment</td></tr>
        </tbody>
      </table>
    </div>
    <p>Un enchaînement simple : mail, puis SMS, puis appel. Chaque canal touche le client d'une autre façon, sans répéter trois fois le même message au même endroit.</p>

    <h2 id="ton">Cinq règles pour un ton qui ne force pas</h2>
    <ol>
      <li><strong>Apportez quelque chose.</strong> Une précision, une variante moins chère, une date de disponibilité. Une relance qui n'apporte rien ressemble à un rappel à l'ordre.</li>
      <li><strong>Posez une seule question, facile.</strong> « Avez-vous des questions sur le devis ? » plutôt que « Avez-vous pris votre décision ? ».</li>
      <li><strong>Laissez une porte de sortie.</strong> « Si vous avez choisi une autre solution, dites-le-moi simplement, je classe le dossier. » Un client qui peut dire non sans se justifier n'a plus besoin de vous éviter.</li>
      <li><strong>Signez de votre prénom.</strong> Un message personnel ne ressemble pas à une relance commerciale.</li>
      <li><strong>Respectez les horaires.</strong> Pas de SMS le dimanche ni après 20 h.</li>
    </ol>

    <h2 id="phrases">Les phrases à éviter</h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>À éviter</th><th>Pourquoi</th><th>À la place</th></tr></thead>
        <tbody>
          <tr><td>« Je me permets de vous relancer… »</td><td>Formule vide, qui annonce une demande</td><td>« Je reviens vers vous au sujet du devis pour votre terrasse. »</td></tr>
          <tr><td>« Sans nouvelles de votre part… »</td><td>Sonne comme un reproche</td><td>« Avez-vous pu regarder le devis ? »</td></tr>
          <tr><td>« Avez-vous pris votre décision ? »</td><td>Met la pression</td><td>« Avez-vous des questions sur le devis ? »</td></tr>
          <tr><td>« Offre valable jusqu'à vendredi seulement ! »</td><td>Technique de vendeur, qui fait perdre confiance</td><td>« Le devis est valable jusqu'au 30 novembre : au-delà, je dois revoir le prix des matériaux. »</td></tr>
          <tr><td>« Je vous relance pour la troisième fois. »</td><td>Culpabilise le client</td><td>« C'est mon dernier message à ce sujet. »</td></tr>
        </tbody>
      </table>
    </div>

    <h2 id="exemples">Deux exemples de relance</h2>
    <p>Un mail pour la première relance, un SMS pour la deuxième. Remplacez les [champs].</p>
    ${tpl({
      id: 'mail-exemple',
      kind: 'Mail',
      title: 'Première relance, avec une variante',
      subject: 'Votre devis pour [chantier]',
      text: `
        Bonjour [Prénom Nom],

        Je reviens vers vous au sujet du devis pour [chantier], envoyé le [date]. Je voulais m'assurer qu'il vous est bien parvenu.

        Si le montant ne correspond pas à votre budget, je peux vous proposer une variante : [autre matériau / travaux en deux temps]. Dites-moi simplement ce qui vous conviendrait.

        Bonne journée,
        [Prénom]
        [Entreprise] · [téléphone]`,
    })}
    ${tpl({
      id: 'sms-exemple',
      kind: 'SMS',
      title: 'Deuxième relance',
      text: 'Bonjour [Prénom], [Votre prénom] de [Entreprise]. Je reviens vers vous pour le devis [chantier] : une ligne vous pose question ? Je peux vous appeler cette semaine.',
    })}
    <p>D'autres modèles pour chaque situation : <a href="/modele-sms-relance-devis">huit modèles de SMS de relance de devis</a> et <a href="/modele-mail-relance-devis">six modèles de mail de relance de devis</a>.</p>

    <h2 id="arreter">Quand s'arrêter</h2>
    <p>Après trois relances sans réponse, arrêtez. Le dernier message classe le dossier poliment et laisse la porte ouverte : le projet reviendra peut-être dans six mois, et c'est à vous qu'il pensera.</p>
    ${tpl({
      id: 'sms-classement',
      kind: 'SMS',
      title: 'Dernier message',
      text: 'Bonjour [Prénom], pas de souci si le projet [chantier] attend ou a changé. Je classe le dossier et reste disponible si besoin. [Votre prénom]',
    })}
    <p>Et si le client répond non ? Remerciez-le, et demandez-lui, si possible, ce qui l'a fait choisir autrement : la réponse vous servira pour les prochains devis. Un client qui a dit non ne se relance plus.</p>

    <h2 id="temps">Et si vous n'avez pas le temps ?</h2>
    <p>Relancer chaque devis à la main, c'est tenir une liste et y penser chaque semaine. Un outil peut s'en charger : il envoie les relances à votre nom, aux dates prévues, et s'arrête dès que le client répond. Vous gardez les appels, il garde le reste.</p>
    ${ctaBox({
      title: 'Relancer vos devis sans y penser',
      text: "Je mets en place la relance automatique à partir de votre logiciel de devis, d'un tableur ou de vos mails, avec vos mots.",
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
