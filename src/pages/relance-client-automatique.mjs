import { SITE } from '../site.mjs';
import { phoneSim, mailSim, timeline, toc, ctaBox, authorBox } from '../components.mjs';

export default {
  slug: 'relance-client-automatique',
  kind: 'article',
  navParent: '/automatisation-taches-repetitives',
  keyword: 'relance client automatique',
  title: 'Relance client automatique : comment ça marche | Fluxairum',
  description: "Mail, SMS puis rappel : comment marche une relance client automatique dans le bâtiment, ce que reçoit le client et pourquoi tout s'arrête quand il répond.",
  h1: 'Relance client automatique : comment ça marche pour une entreprise du bâtiment',
  published: '2026-10-01',
  modified: '2026-10-01',
  crumbs: [['Prestations', '/automatisation-taches-repetitives'], ['Relance client automatique']],
  contact: false,
  body: `
<article class="article-layout wrap">
  <header class="page-head">
    <h1>Relance client automatique : comment ça marche pour une entreprise du bâtiment</h1>
    {{meta}}
  </header>
  <div class="prose">
    <p class="lead">Une relance client automatique, c'est une suite de messages courts qui partent seuls quand un client ne répond plus : un mail, puis un SMS, puis un rappel pour que vous l'appeliez. Voici comment cela fonctionne dans une entreprise du bâtiment, ce que reçoit votre client, et les règles que je m'impose.</p>
    ${toc([
      ['en-bref', 'En deux mots'],
      ['sequence', 'La séquence type : mail, SMS, puis rappel'],
      ['ce-que-recoit-le-client', 'Ce que reçoit votre client'],
      ['arret', "La relance s'arrête dès que le client répond"],
      ['cadre', 'Le cadre : STOP et pas de lecture des messages'],
      ['documents', 'Pour quels documents ?'],
      ['reglages', 'Ce qui se règle avec vous'],
      ['limites', "Ce que l'automatisation ne fait pas"],
    ])}

    <h2 id="en-bref">En deux mots</h2>
    <p>Vous envoyez un devis ou une facture comme d'habitude. Si le client ne répond pas, l'outil le relance à des dates fixées à l'avance. Dès qu'il répond, la relance s'arrête et vous reprenez la conversation. Entre-temps, vous n'avez rien à surveiller.</p>

    <h2 id="sequence">La séquence type : mail, SMS, puis rappel</h2>
    <p>Voici la séquence que je propose pour un devis. Les délais se règlent avec vous.</p>
    ${timeline([
      { day: 'J0 : le devis part', text: "Vous l'envoyez comme d'habitude. L'outil note la date, le client, le montant et le canal." },
      { day: 'J+3 : un mail', text: "Court, il demande si le devis est bien arrivé et s'il y a des questions. Le devis est de nouveau joint." },
      { day: 'J+7 : un SMS', text: "Une ou deux phrases signées de votre prénom, qui proposent d'appeler ou de passer." },
      { day: 'J+12 : un rappel pour vous', text: "Pas pour le client : vous recevez une notification « Appeler M. Martin, devis n° 2026-041 ». Un appel au bon moment vaut mieux qu'un quatrième message." },
      { day: 'J+20 : un dernier message (en option)', text: 'Il annonce que vous clôturez le dossier, sans reproche, en laissant la porte ouverte.' },
      { day: 'Dès que le client répond', text: "La séquence s'arrête, quel que soit le jour.", stop: true },
    ])}
    <p>Pourquoi cet ordre ? Le mail d'abord, parce qu'il permet de joindre le devis et laisse au client le temps de répondre. Le SMS ensuite, parce qu'il est lu même par ceux qui ne regardent plus leurs mails. L'appel en dernier, parce que c'est ce qui vous prend le plus de temps : autant le garder pour les clients qui n'ont réagi à rien.</p>
    <p>Pour une facture impayée, la logique est la même avec un autre calendrier : J+1, J+7 et J+15 après la date d'échéance. Le détail et les modèles sont dans le guide <a href="/relance-facture-impayee">relance de facture impayée</a>.</p>

    <h2 id="ce-que-recoit-le-client">Ce que reçoit votre client</h2>
    <p>Deux messages, trois au plus, espacés de plusieurs jours. Ils partent en semaine, aux heures de bureau, et sont signés de votre nom. S'il répond, sa réponse arrive chez vous, dans votre boîte mail ou sur votre téléphone, pas dans un logiciel qu'il ne connaît pas.</p>
    ${mailSim({
      from: 'Julien, entreprise Durand',
      subject: 'Votre devis pour le mur de clôture',
      body: `
        Bonjour M. Martin,

        Je vous ai envoyé lundi le devis pour le mur de clôture (n° 2026-041). Est-ce qu'il vous est bien parvenu ?

        Si une ligne n'est pas claire ou si vous voulez modifier quelque chose, répondez simplement à ce mail.

        Bonne journée,
        Julien, entreprise Durand

        Pour ne plus recevoir de relance, répondez STOP.`,
      caption: 'Simulation, noms fictifs : le mail de J+3.',
    })}
    ${phoneSim({
      who: 'M. Martin',
      sub: 'SMS de J+7',
      messages: [
        { dir: 'out', text: "Bonjour M. Martin, c'est Julien, de l'entreprise Durand. Avez-vous des questions sur le devis du mur de clôture ? Je peux passer jeudi si besoin. STOP pour ne plus recevoir de relance.", meta: 'J+7, 10 h 30' },
      ],
      caption: 'Simulation, noms fictifs : le SMS de J+7.',
    })}

    <h2 id="arret">La relance s'arrête dès que le client répond</h2>
    <p>C'est la règle la plus importante. Le client répond par mail ou par SMS, il vous appelle, il signe le devis ou il dit non : la séquence s'arrête. Si la réponse vous arrive par téléphone ou sur le chantier, vous cliquez sur « répondu » et c'est terminé.</p>
    <p>Vous êtes prévenu à chaque réponse. Un client qui vient d'écrire « je vous rappelle demain » ne reçoit pas de SMS le lendemain matin.</p>

    <h2 id="cadre">Le cadre : STOP et pas de lecture des messages</h2>
    <h3>STOP dans chaque message</h3>
    <p>Chaque message indique comment ne plus être relancé : il suffit de répondre STOP. Le client est alors retiré de toutes les relances automatiques.</p>
    <h3>Pas de lecture des messages</h3>
    <p>L'outil voit qu'une réponse est arrivée, il ne lit pas ce qu'elle contient. Il n'analyse pas et ne résume pas les mails ni les SMS de vos clients. C'est vous qui lisez et qui répondez.</p>
    <h3>Des données qui restent les vôtres</h3>
    <p>Les coordonnées utilisées sont celles de vos devis et factures. Elles servent uniquement à ces relances, et l'outil vous appartient.</p>
    <h3>Des horaires raisonnables</h3>
    <p>Aucun message le soir, le week-end ou un jour férié.</p>

    <h2 id="documents">Pour quels documents ?</h2>
    <ul>
      <li><strong>Les devis sans réponse</strong>, le cas le plus courant : voir <a href="/relance-devis-automatique">la relance de devis automatique</a>.</li>
      <li><strong>Les factures échues</strong>, de l'acompte au solde : voir <a href="/gestion-impayes">la gestion des impayés</a>.</li>
      <li><strong>Les acomptes à régler</strong> avant la date de démarrage du chantier.</li>
      <li><strong>Les éléments que le client doit fournir</strong> : choix des matériaux, plans, accès au chantier.</li>
    </ul>

    <h2 id="reglages">Ce qui se règle avec vous</h2>
    <ul>
      <li>Les délais entre les messages.</li>
      <li>Le ton et les mots : vouvoiement, signature avec votre prénom ou le nom de l'entreprise.</li>
      <li>Les canaux : mail seul, SMS seul, ou les deux.</li>
      <li>La validation : si vous le souhaitez, chaque message attend votre accord avant de partir.</li>
    </ul>

    <h2 id="limites">Ce que l'automatisation ne fait pas</h2>
    <ul>
      <li>Elle ne négocie pas et ne répond pas à votre place.</li>
      <li>Elle ne relance pas un client qui a dit non.</li>
      <li>Elle n'envoie pas de mise en demeure : pour une facture impayée, la suite est votre décision.</li>
    </ul>

    ${ctaBox({
      title: 'Mettre en place la relance automatique',
      text: `Je construis cette séquence à partir de vos outils actuels, à prix fixe, à partir de ${SITE.priceFrom}. Un appel de 15 minutes suffit pour voir si elle vous serait utile.`,
      links: [
        { href: '/relance-devis-automatique', label: 'La relance de devis automatique' },
        { href: '/gestion-impayes', label: 'La relance des factures impayées' },
        { href: '/contact', label: 'Me contacter' },
      ],
    })}
    ${authorBox()}
  </div>
</article>
`,
};
