import { SITE } from '../site.mjs';
import { tpl, toc, note, ctaBox, authorBox } from '../components.mjs';

export default {
  slug: 'relance-facture-impayee',
  kind: 'article',
  navParent: '/guides',
  keyword: 'relance facture impayée',
  title: 'Relance facture impayée : modèles mail, SMS et lettre',
  description: "Relance de facture impayée dans le BTP : calendrier J+1, J+7, J+15, modèles mail, SMS et lettre à copier, acompte, situation, solde et ce que dit la loi.",
  h1: 'Relance de facture impayée dans le BTP : modèles de mail, SMS et lettre',
  published: '2026-10-01',
  modified: '2026-10-01',
  crumbs: [['Guides', '/guides'], ['Relance de facture impayée']],
  contact: false,
  body: `
<article class="article-layout wrap">
  <header class="page-head">
    <h1>Relance de facture impayée dans le BTP : modèles de mail, SMS et lettre</h1>
    {{meta}}
  </header>
  <div class="prose">
    <p class="lead">Une facture impayée ne vient pas forcément d'un mauvais payeur. C'est souvent un oubli, un virement en attente ou un point du chantier qui gêne le client. Ce guide donne un calendrier de relance, six modèles prêts à copier (mail et SMS), une lettre de mise en demeure, les cas propres au bâtiment et les règles à connaître, vérifiées sur service-public.fr et Légifrance.</p>
    ${toc([
      ['avant', 'Avant de relancer : trois vérifications'],
      ['calendrier', 'Quand relancer : le calendrier J+1, J+7, J+15'],
      ['premiere-relance', 'Modèle 1 : la première relance (J+1)'],
      ['deuxieme-relance', 'Modèle 2 : la deuxième relance (J+7)'],
      ['derniere-relance', 'Modèle 3 : la dernière relance avant mise en demeure (J+15)'],
      ['lettre', 'La lettre de mise en demeure'],
      ['btp', 'Acompte, situation de travaux, solde de chantier'],
      ['loi', 'Ce que dit la loi'],
      ['automatiser', 'Automatiser ses relances'],
    ])}

    <h2 id="avant">Avant de relancer : trois vérifications</h2>
    <ol>
      <li><strong>La facture est-elle arrivée chez la bonne personne ?</strong> Dans une entreprise, ce n'est pas toujours celui qui a signé le devis qui paie. Demandez l'adresse du service comptable dès la signature.</li>
      <li><strong>La date d'échéance est-elle écrite sur la facture ?</strong> Elle est obligatoire, que le client soit un particulier ou un professionnel. Sans date claire, difficile de dire à partir de quand il est en retard.</li>
      <li><strong>Le client conteste-t-il quelque chose ?</strong> Une réserve non levée, un supplément non signé, un écart avec le devis : réglez ce point par écrit d'abord. Une relance qui ignore une contestation braque le client et retarde le paiement.</li>
    </ol>

    <h2 id="calendrier">Quand relancer : le calendrier J+1, J+7, J+15</h2>
    <p>J+1 veut dire le lendemain de la date d'échéance écrite sur la facture. Le principe : relancer tôt, avec un ton qui monte d'un cran à chaque étape.</p>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Quand</th><th>Canal</th><th>Ton</th><th>Objectif</th></tr></thead>
        <tbody>
          <tr><td>J-3 (en option)</td><td>Mail</td><td>Informatif</td><td>Rappeler l'échéance d'une grosse facture</td></tr>
          <tr><td>J+1</td><td>Mail</td><td>Courtois</td><td>Signaler l'oubli, renvoyer la facture</td></tr>
          <tr><td>J+7</td><td>Mail et SMS</td><td>Net et poli</td><td>Obtenir une date de paiement</td></tr>
          <tr><td>J+15</td><td>Mail, SMS et appel</td><td>Ferme</td><td>Annoncer la mise en demeure, avec une date limite</td></tr>
          <tr><td>Après la date limite</td><td>Lettre recommandée avec accusé de réception</td><td>Formel</td><td>Mettre en demeure de payer</td></tr>
        </tbody>
      </table>
    </div>
    <p>Pourquoi si tôt ? Une relance le lendemain de l'échéance passe pour de l'organisation, pas pour de la méfiance. Attendre un mois rend la relance plus gênante, et laisse au client le temps de payer d'autres fournisseurs avant vous.</p>
    <p>Gardez une trace de chaque relance (mails, SMS, dates d'envoi). Si vous devez aller plus loin, ces documents serviront de justificatifs.</p>

    <h2 id="premiere-relance">Modèle 1 : la première relance (J+1)</h2>
    <p>Le ton : vous partez du principe que c'est un oubli. Pas de pénalités, pas de reproche, et la facture jointe pour que le client n'ait rien à chercher.</p>
    ${tpl({
      id: 'mail-relance-1',
      kind: 'Mail',
      title: 'Première relance',
      subject: 'Facture n° [numéro] – échéance du [date d\'échéance]',
      text: `
        Bonjour [Prénom Nom],

        Sauf erreur de ma part, la facture n° [numéro] du [date de la facture], d'un montant de [montant TTC] € pour [désignation du chantier], est arrivée à échéance le [date d'échéance] et n'est pas encore réglée.

        Il s'agit peut-être d'un simple oubli, ou le paiement est déjà parti : dans ce cas, ne tenez pas compte de ce message.

        Je vous joins de nouveau la facture. Pour un virement : [IBAN].

        Si un point de la facture ou du chantier vous pose question, dites-le-moi, on en parle.

        Bonne journée,
        [Prénom Nom]
        [Entreprise] · [téléphone]`,
    })}
    ${tpl({
      id: 'sms-relance-1',
      kind: 'SMS',
      title: 'Première relance',
      text: "Bonjour [Prénom], ici [Votre prénom] ([Entreprise]). La facture [numéro] de [montant] € était à régler le [date]. Si c'est fait, merci d'ignorer ce SMS.",
    })}

    <h2 id="deuxieme-relance">Modèle 2 : la deuxième relance (J+7)</h2>
    <p>Le ton devient plus net : vous demandez une date de paiement précise. Si votre client est un professionnel, vous pouvez rappeler les pénalités prévues sur la facture. Pour un particulier, supprimez ce paragraphe : l'indemnité de 40 € ne le concerne pas.</p>
    ${tpl({
      id: 'mail-relance-2',
      kind: 'Mail',
      title: 'Deuxième relance',
      subject: 'Relance – facture n° [numéro] ([montant TTC] €)',
      text: `
        Bonjour [Prénom Nom],

        Je reviens vers vous au sujet de la facture n° [numéro] du [date de la facture], d'un montant de [montant TTC] €, échue depuis le [date d'échéance]. Je n'ai pas reçu de règlement à ce jour, ni de réponse à mon message du [date de la 1re relance].

        Pouvez-vous m'indiquer la date à laquelle le paiement sera fait ? Si vous avez une difficulté, nous pouvons convenir d'un échéancier : je préfère en parler maintenant.

        [Si le client est un professionnel :] Comme indiqué sur la facture, tout retard de paiement entraîne des pénalités de retard et une indemnité forfaitaire de 40 € pour frais de recouvrement.

        La facture est de nouveau jointe à ce message.

        Cordialement,
        [Prénom Nom]
        [Entreprise] · [téléphone]`,
    })}
    ${tpl({
      id: 'sms-relance-2',
      kind: 'SMS',
      title: 'Deuxième relance',
      text: 'Bonjour [Prénom], ici [Votre prénom] ([Entreprise]). La facture [numéro] de [montant] € reste impayée depuis le [date]. Quand pouvez-vous la régler ?',
    })}

    <h2 id="derniere-relance">Modèle 3 : la dernière relance avant mise en demeure (J+15)</h2>
    <p>Vous annoncez la suite avec une date limite, en général huit jours plus tard, et vous laissez une porte ouverte : un appel, un échéancier. Si vous le pouvez, appelez le client le jour même : c'est plus difficile à ignorer qu'un mail.</p>
    ${tpl({
      id: 'mail-relance-3',
      kind: 'Mail',
      title: 'Dernière relance avant mise en demeure',
      subject: 'Dernière relance avant mise en demeure – facture n° [numéro]',
      text: `
        Bonjour [Prénom Nom],

        Malgré mes relances du [date de la 1re relance] et du [date de la 2e relance], la facture n° [numéro] de [montant TTC] €, échue le [date d'échéance], reste impayée.

        Sans règlement ou proposition de votre part d'ici le [date limite], je vous adresserai une mise en demeure par lettre recommandée avec accusé de réception, puis j'engagerai une procédure de recouvrement.

        Je préfère trouver une solution avec vous : un appel suffit, au [téléphone].

        Cordialement,
        [Prénom Nom]
        [Entreprise]`,
    })}
    ${tpl({
      id: 'sms-relance-3',
      kind: 'SMS',
      title: 'Dernière relance avant mise en demeure',
      text: "Bonjour [Prénom]. Sans paiement de la facture [numéro] d'ici le [date limite], je vous enverrai une mise en demeure. Parlons-en avant : [téléphone]. [Votre prénom]",
    })}

    <h2 id="lettre">La lettre de mise en demeure</h2>
    <p>Si rien ne bouge après la date limite, la mise en demeure est l'étape suivante. C'est l'acte par lequel vous exigez formellement le paiement. Elle s'envoie par lettre recommandée avec accusé de réception, ou par l'intermédiaire d'un commissaire de justice.</p>
    <p>Dans le modèle ci-dessous, gardez la phrase qui correspond à votre client (particulier ou professionnel) et supprimez l'autre.</p>
    ${tpl({
      id: 'lettre-mise-en-demeure',
      kind: 'Lettre',
      title: 'Mise en demeure de payer',
      text: `
        [Prénom Nom] – [Entreprise]
        [Adresse]
        SIRET : [numéro SIRET]

        [Nom du client]
        [Adresse du client]

        Lettre recommandée avec accusé de réception

        [Ville], le [date]

        Objet : mise en demeure de payer – facture n° [numéro]

        Madame, Monsieur,

        Par devis signé le [date de signature], vous m'avez confié [nature des travaux] au [adresse du chantier]. Les travaux ont été réalisés et je vous ai adressé le [date de la facture] la facture n° [numéro], d'un montant de [montant TTC] € TTC, payable au plus tard le [date d'échéance].

        Malgré mes relances du [dates des relances], cette somme reste impayée.

        Je vous mets en demeure de me régler la somme de [montant TTC] € dans un délai de [8] jours à compter de la réception de cette lettre.

        [Client particulier :] Cette somme porte intérêts au taux légal à compter de la présente mise en demeure (article 1231-6 du Code civil).
        [Client professionnel :] Conformément à l'article L441-10 du Code de commerce et aux conditions figurant sur la facture, s'y ajoutent les pénalités de retard ainsi que l'indemnité forfaitaire pour frais de recouvrement de 40 € (article D441-5 du Code de commerce).

        À défaut de paiement dans ce délai, je saisirai la juridiction compétente afin d'obtenir le paiement des sommes dues.

        Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

        [Signature]
        [Prénom Nom]`,
    })}
    <p>Gardez le bordereau d'envoi et l'accusé de réception : ils prouvent la date de la mise en demeure.</p>

    <h2 id="btp">Acompte, situation de travaux, solde de chantier</h2>
    <p>Dans le bâtiment, une même affaire donne souvent trois factures ou plus. Chacune a son piège.</p>

    <h3>L'acompte non réglé avant le démarrage</h3>
    <p>Sur le devis, écrivez noir sur blanc le mot « acompte », son montant et la date à laquelle il doit être payé. Envoyez la facture d'acompte dès la signature, avec la date de démarrage prévue. S'il n'est pas réglé, relancez avant de commander les fournitures faites sur mesure (menuiseries, carrelage spécial), pas après.</p>
    ${tpl({
      id: 'sms-acompte',
      kind: 'SMS',
      title: 'Acompte avant démarrage',
      text: "Bonjour [Prénom], ici [Votre prénom] ([Entreprise]). Pour démarrer le [date], il me manque l'acompte de [montant] € prévu au devis. Merci !",
    })}

    <h3>La situation de travaux en retard</h3>
    <p>Sur un chantier long, vous facturez au fur et à mesure de l'avancement : ce sont les situations de travaux. Joignez à chaque situation l'état d'avancement (métré, photos) : un client paie plus facilement ce qu'il peut vérifier. Et ne laissez pas deux situations impayées s'additionner : relancez la précédente avant d'émettre la suivante.</p>
    <p>Si votre client est un professionnel, chaque situation payée en retard est une facture comme une autre : les pénalités de retard et l'indemnité forfaitaire de 40 € s'appliquent facture par facture.</p>
    ${tpl({
      id: 'sms-situation',
      kind: 'SMS',
      title: 'Situation de travaux',
      text: 'Bonjour [Prénom], ici [Votre prénom] ([Entreprise]). La situation [numéro] ([montant] €) était à régler le [date]. Pouvez-vous me confirmer le paiement ?',
    })}

    <h3>Le solde de chantier qui traîne</h3>
    <p>Le solde est une facture à part : le chantier est fini, le client a moins de raisons de se presser, et une petite réserve peut servir de prétexte. Traitez les réserves vite et par écrit : date d'intervention, puis photos une fois la reprise faite. Relancez ensuite le solde en rappelant que tout est réglé.</p>
    ${tpl({
      id: 'sms-solde',
      kind: 'SMS',
      title: 'Solde après reprises',
      text: 'Bonjour [Prénom], ici [Votre prénom] ([Entreprise]). Les reprises du [date] sont faites. Reste le solde de [montant] € : quand pouvez-vous le régler ?',
    })}

    <h2 id="loi">Ce que dit la loi</h2>
    <p>Les règles ci-dessous ont été vérifiées le 1er octobre 2026 sur service-public.fr et Légifrance. Elles changent selon que votre client est un professionnel ou un particulier.</p>

    <h3>Votre client est un professionnel</h3>
    <ul>
      <li><strong>Délai de paiement.</strong> Par défaut, 30 jours après l'exécution de la prestation. Un délai plus long peut être convenu, dans la limite de 60 jours après la date de la facture, ou de 45 jours fin de mois si le contrat le prévoit (Code de commerce, article L441-10).</li>
      <li><strong>Pénalités de retard.</strong> Elles sont dues dès le lendemain de la date de paiement inscrite sur la facture, sans qu'un rappel soit nécessaire. Sauf taux prévu dans vos conditions, qui ne peut pas être inférieur à trois fois le taux d'intérêt légal, leur taux est celui de la Banque centrale européenne majoré de 10 points. Le taux à jour est publié sur service-public.fr.</li>
      <li><strong>Indemnité forfaitaire pour frais de recouvrement : 40 €</strong> (Code de commerce, article D441-5). Elle est due pour chaque facture payée en retard, une seule fois par facture, même en cas de paiement partiel. Si vos frais réels sont plus élevés, vous pouvez demander une indemnisation complémentaire, sur justificatifs.</li>
      <li><strong>Sur vos factures</strong>, ces informations doivent apparaître : date de paiement, taux des pénalités de retard et mention de l'indemnité forfaitaire de 40 €.</li>
    </ul>

    <h3>Votre client est un particulier</h3>
    <ul>
      <li><strong>Pas d'indemnité de 40 €</strong> : elle ne peut être réclamée qu'à un client professionnel.</li>
      <li><strong>Intérêts au taux légal</strong> à compter de la mise en demeure (Code civil, article 1231-6). Le taux légal change chaque semestre et il est publié sur service-public.fr.</li>
      <li><strong>Date de paiement</strong> : comme pour un professionnel, la facture doit indiquer la date à laquelle le paiement doit intervenir.</li>
    </ul>

    <h3>Après la mise en demeure</h3>
    <ul>
      <li><strong>L'injonction de payer</strong> permet d'obtenir du juge un titre exécutoire, quel que soit le montant, pour une créance certaine, d'un montant déterminé et arrivée à échéance. Vous pouvez faire la demande vous-même, par requête écrite. La requête est gratuite dans le cas général ; pour une créance commerciale (hors Alsace-Moselle), comptez 33,47 € de frais de greffe. La signification de l'ordonnance au débiteur par un commissaire de justice reste à vos frais, sauf si le juge les met à la charge du débiteur. Depuis le 1er septembre 2026, l'ordonnance doit être notifiée au débiteur dans les 3 mois.</li>
      <li><strong>La procédure simplifiée de recouvrement des petites créances</strong> concerne les dettes de 5 000 € au plus, intérêts compris. Elle passe par un commissaire de justice et suppose l'accord du débiteur, qui a un mois pour répondre. Sans réponse, c'est un refus.</li>
    </ul>
    ${note('Sources et précautions', `
    <ul>
      <li><a href="https://entreprendre.service-public.gouv.fr/vosdroits/F23211" rel="noopener" target="_blank">Délais de paiement entre professionnels et pénalités de retard</a>, service-public.fr, vérifiée le 7 août 2026.</li>
      <li><a href="https://entreprendre.service-public.gouv.fr/vosdroits/F31808" rel="noopener" target="_blank">Mentions obligatoires sur une facture</a>, service-public.fr, vérifiée le 11 août 2026.</li>
      <li><a href="https://www.service-public.gouv.fr/particuliers/vosdroits/F20688" rel="noopener" target="_blank">Qu'est-ce que l'intérêt légal ?</a>, service-public.fr, vérifiée le 1er juillet 2026.</li>
      <li><a href="https://www.service-public.gouv.fr/particuliers/vosdroits/F1746" rel="noopener" target="_blank">Injonction de payer et procédure simplifiée</a>, service-public.fr, vérifiée le 1er septembre 2026.</li>
      <li>Légifrance : <a href="https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000038414392" rel="noopener" target="_blank">Code de commerce, article L441-10</a>, <a href="https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000043197457" rel="noopener" target="_blank">article D441-5</a>, et Code civil, article 1231-6.</li>
    </ul>
    <p>Une nouvelle rédaction de l'article L441-10 entre en vigueur le 1er janvier 2027 : vérifiez le texte applicable à la date de votre facture. Cette page résume des règles générales et ne remplace pas un conseil juridique ; en cas de litige, un avocat ou votre organisation professionnelle pourra vous conseiller.</p>`, 'legal')}

    <h2 id="automatiser">Automatiser ses relances</h2>
    <p>Tout ce qui précède peut se faire à la main, avec un tableur et un rappel dans le téléphone. Dès que vous avez plusieurs factures en cours chaque mois, un outil le fait sans oubli : il suit les dates d'échéance, envoie les relances de J+1, J+7 et J+15 à votre nom, s'arrête dès que le client répond ou que la facture est payée, et vous alerte avant la mise en demeure. La décision reste la vôtre.</p>
    <p>Pour comprendre comment se déroule une séquence et ce que reçoit le client, lisez <a href="/relance-client-automatique">le fonctionnement d'une relance client automatique</a>.</p>
    ${ctaBox({
      title: 'Ne plus courir après vos factures',
      text: `Je mets en place le suivi et la relance automatique de vos factures à partir de vos outils actuels, à prix fixe, à partir de ${SITE.priceFrom}.`,
      links: [
        { href: '/gestion-impayes', label: 'La gestion des impayés automatique' },
        { href: '/contact', label: 'Parler de vos factures en 15 minutes' },
      ],
    })}
    ${authorBox()}
  </div>
</article>
`,
};
