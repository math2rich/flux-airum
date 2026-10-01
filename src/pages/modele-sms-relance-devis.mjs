import { tpl, toc, note, ctaBox, authorBox } from '../components.mjs';

export default {
  slug: 'modele-sms-relance-devis',
  kind: 'article',
  navParent: '/guides',
  keyword: 'modèle SMS relance devis',
  title: 'Modèle de SMS de relance de devis : 8 exemples à copier',
  description: "Huit modèles de SMS de relance de devis à copier : après l'envoi, après une visite, avant la fin de validité, avant la saison, et pour classer le dossier.",
  h1: 'Modèle de SMS de relance de devis',
  published: '2026-10-01',
  modified: '2026-10-01',
  crumbs: [['Guides', '/guides'], ['Modèle de SMS de relance de devis']],
  contact: false,
  body: `
<article class="article-layout wrap">
  <header class="page-head">
    <h1>Modèle de SMS de relance de devis</h1>
    {{meta}}
  </header>
  <div class="prose">
    <p class="lead">Un SMS de relance tient en deux phrases : il dit qui vous êtes et pose une question simple. Voici huit modèles prêts à copier, un par situation. Remplacez les [champs], relisez, envoyez.</p>
    ${toc([
      ['regles', 'Avant de copier : quatre règles'],
      ['sms-1', '1. Trois jours après l\'envoi'],
      ['sms-2', '2. Une semaine après'],
      ['sms-3', '3. Après une visite ou un métré'],
      ['sms-4', '4. Le client compare plusieurs devis'],
      ['sms-5', '5. Avant la fin de validité du devis'],
      ['sms-6', '6. Avant que le planning se remplisse'],
      ['sms-7', '7. Le client attend un financement'],
      ['sms-8', '8. Le dernier SMS'],
      ['bon-a-savoir', 'Bon à savoir : longueur, accents et STOP'],
    ])}

    <h2 id="regles">Avant de copier : quatre règles</h2>
    <ul>
      <li><strong>Présentez-vous dès le début</strong>, prénom et entreprise : votre numéro n'est peut-être pas enregistré chez le client.</li>
      <li><strong>Une seule question</strong>, à laquelle on peut répondre en trois mots.</li>
      <li><strong>En semaine et en journée</strong> : pas de SMS le dimanche ni après 20 h.</li>
      <li><strong>Pas de lien raccourci</strong> ni de majuscules partout : votre SMS doit ressembler à un message d'artisan, pas à une publicité.</li>
    </ul>

    <h2 id="sms-1">1. Trois jours après l'envoi : vérifier la réception</h2>
    <p>La relance la plus facile, parce qu'elle ne demande rien. Elle rattrape aussi les devis partis dans les indésirables.</p>
    ${tpl({ id: 'sms-reception', kind: 'SMS', title: 'Vérifier la réception', text: "Bonjour [Prénom], [Votre prénom] de [Entreprise]. Je vous ai envoyé le devis pour [chantier] par mail le [date]. Est-il bien arrivé ?" })}

    <h2 id="sms-2">2. Une semaine après : proposer son aide</h2>
    <p>Vous ne demandez pas une décision, vous proposez de répondre aux questions.</p>
    ${tpl({ id: 'sms-aide', kind: 'SMS', title: 'Proposer son aide', text: 'Bonjour [Prénom], [Votre prénom] de [Entreprise]. Avez-vous des questions sur le devis pour [chantier] ? Je peux vous appeler ou passer, comme vous préférez.' })}

    <h2 id="sms-3">3. Après une visite ou un métré</h2>
    <p>À envoyer le jour où le devis part, quand vous êtes passé chez le client. Il se souvient encore de vous.</p>
    ${tpl({ id: 'sms-visite', kind: 'SMS', title: 'Après une visite', text: 'Bonjour [Prénom], merci pour votre accueil [jour]. Comme convenu, le devis pour [chantier] est parti par mail. Une question ? Je reste joignable. [Votre prénom]' })}

    <h2 id="sms-4">4. Le client compare plusieurs devis</h2>
    <p>Deux devis ne contiennent jamais exactement la même chose. Proposez d'expliquer le vôtre plutôt que de baisser le prix.</p>
    ${tpl({ id: 'sms-comparaison', kind: 'SMS', title: 'Comparaison de devis', text: 'Bonjour [Prénom], [Votre prénom] de [Entreprise]. Si vous comparez plusieurs devis pour [chantier], je peux vous expliquer ce que comprend le mien. Un appel de 5 min ?' })}

    <h2 id="sms-5">5. Avant la fin de validité du devis</h2>
    <p>Une vraie raison de relancer : le prix des matériaux bouge, et votre devis a une date limite.</p>
    ${tpl({ id: 'sms-validite', kind: 'SMS', title: 'Fin de validité', text: 'Bonjour [Prénom], [Votre prénom] de [Entreprise]. Le devis pour [chantier] est valable jusqu\'au [date]. Après, je devrai revoir le prix des matériaux. Une question ?' })}

    <h2 id="sms-6">6. Avant que le planning se remplisse</h2>
    <p>Utile pour les métiers à saison : paysagiste au printemps, chauffagiste à la rentrée, pisciniste en hiver pour un chantier au printemps.</p>
    ${tpl({ id: 'sms-planning', kind: 'SMS', title: 'Planning qui se remplit', text: "Bonjour [Prénom], [Votre prénom] de [Entreprise]. Mon planning de [mois] se remplit. Je vous réserve une date pour [chantier] ?" })}

    <h2 id="sms-7">7. Le client attend un financement ou une aide</h2>
    <p>Le client vous a dit qu'il attendait sa banque ou un dossier d'aide : relancez à la date qu'il vous a donnée.</p>
    ${tpl({ id: 'sms-financement', kind: 'SMS', title: 'Financement en attente', text: 'Bonjour [Prénom], [Votre prénom] de [Entreprise]. Avez-vous eu la réponse de la banque pour [chantier] ? Si besoin, je peux adapter le devis ou étaler les travaux.' })}

    <h2 id="sms-8">8. Le dernier SMS : classer le dossier</h2>
    <p>Après deux ou trois relances sans réponse. Pas de reproche : vous laissez la porte ouverte.</p>
    ${tpl({ id: 'sms-dernier', kind: 'SMS', title: 'Classer le dossier', text: "Bonjour [Prénom], [Votre prénom] de [Entreprise]. Je classe le dossier [chantier] pour le moment. Si le projet revient, je serai content d'en reparler. Bonne continuation !" })}

    <h2 id="bon-a-savoir">Bon à savoir : longueur, accents et STOP</h2>
    <p>Un SMS standard compte 160 caractères. Au-delà, il est découpé en plusieurs messages, ce qui compte si vous envoyez vos SMS par une plateforme payée au message.</p>
    <p>Certains caractères font tomber cette limite à 70 caractères par SMS : les lettres ê, â, î, ô, û, ç, l'apostrophe courbe (’) ou les guillemets « ». Les modèles de cette page sont écrits sans ces caractères, et chacun tient dans un seul SMS une fois les champs remplis.</p>
    ${note('Si vous automatisez l\'envoi', "<p>Ajoutez à chaque message une ligne qui permet au client de ne plus être relancé, par exemple : « STOP pour ne plus recevoir de relance ». Et arrêtez la séquence dès qu'il répond.</p>")}
    <p>Après le SMS vient le mail, avec le devis en pièce jointe : voir les <a href="/modele-mail-relance-devis">modèles de mail de relance de devis</a>. Et pour la méthode complète : <a href="/comment-relancer-un-devis">comment relancer un devis sans passer pour insistant</a>.</p>
    ${ctaBox({
      title: 'Ces SMS peuvent partir tout seuls',
      text: "Je mets en place l'envoi automatique de ces relances, à votre nom et au bon moment. La séquence s'arrête dès que le client répond.",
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
