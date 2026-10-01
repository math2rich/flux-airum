import { tradePage } from '../trade.mjs';

export default tradePage({
  slug: 'couvreur',
  name: 'couvreur',
  plural: 'les couvreurs',
  domain: 'couverture',
  audience: 'Couvreurs',
  title: 'Relance de devis pour couvreur : méthode et modèle SMS',
  description: "Fuite, réfection, isolation de toiture : la relance de devis pour couvreur, qui suit l'expert d'assurance et la météo. Séquence type et modèle de SMS.",
  lead: "Fuite après un orage, réfection complète, isolation de toiture : vos devis vont de l'urgence au gros chantier, et beaucoup dépendent d'un expert d'assurance ou de la météo. Le client attend, vous aussi, et personne ne relance.",
  problemTitle: 'Pourquoi les devis de couverture restent bloqués',
  problems: [
    "Après un sinistre, le client attend le passage de l'expert de son assurance avant de signer.",
    'Une réfection de toiture est un gros budget : le client compare et prend son temps.',
    'Votre planning dépend de la météo, et il est difficile de proposer une date ferme.',
  ],
  problemNote: "La relance doit suivre le dossier d'assurance, puis proposer une date avant la mauvaise saison.",
  sequenceTitle: "Une relance qui suit l'assurance et la météo",
  sequence: [
    { day: 'J+3 : un SMS', text: "Le devis est-il bien arrivé ? L'expert de l'assurance est-il passé ?" },
    { day: 'J+7 : un mail', text: "Le devis en pièce jointe, et les documents utiles pour l'assurance : photos, devis détaillé." },
    { day: "Avant l'hiver", text: 'Un message pour proposer les derniers créneaux avant les intempéries.' },
  ],
  smsIntro: "Le SMS de J+3, quand le client attend le passage de l'expert. Remplacez les [champs].",
  smsTitle: "Dossier d'assurance en cours",
  sms: "Bonjour [Prénom], [Votre prénom] de [Entreprise]. L'expert de votre assurance est-il passé pour la toiture ? Dès que vous avez sa réponse, je vous propose une date.",
  benefits: [
    "Vous savez quels dossiers attendent l'assurance et lesquels sont prêts à signer.",
    "Le client n'a pas à vous recontacter : c'est vous qui revenez vers lui au bon moment.",
    "Les gros devis de réfection ne s'oublient pas pendant l'hiver.",
  ],
});
