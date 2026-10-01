import { tradePage } from '../trade.mjs';

export default tradePage({
  slug: 'electricien',
  name: 'électricien',
  plural: 'les électriciens',
  domain: 'électricité',
  audience: 'Électriciens',
  title: 'Relance de devis pour électricien : méthode, modèle SMS',
  description: "Mise en conformité, rénovation, tableau, borne de recharge : la relance de devis pour électricien, rapide et explicative. Séquence type et SMS à copier.",
  lead: "Mise en conformité, rénovation complète, tableau électrique, borne de recharge : vos devis sont comparés à d'autres, et les petits chantiers se décident en quelques jours. Une relance qui arrive deux semaines après l'envoi arrive souvent trop tard.",
  problemTitle: "Pourquoi les devis d'électricité restent sans réponse",
  problems: [
    "Le client compare des devis qui ne contiennent pas la même chose : nombre de circuits, protections différentielles, mise à la terre. Sans explication, seul le prix saute aux yeux.",
    'Les petits devis (dépannage, ajout de prises, éclairage) se décident vite : une relance tardive ne sert plus à rien.',
    "Certains devis dépendent d'une vente immobilière ou d'un emménagement, avec des délais serrés.",
  ],
  problemNote: "Pour un électricien, la relance doit être rapide et utile : elle explique le devis plutôt que de demander une réponse.",
  sequenceTitle: 'Une relance rapide, qui explique le devis',
  sequence: [
    { day: 'J+2 : un SMS', text: 'Le devis est-il bien arrivé ? Proposition de l\'expliquer en 5 minutes au téléphone.' },
    { day: 'J+5 : un mail', text: 'Un récapitulatif en trois points de ce que comprend votre devis, et de ce qui le distingue.' },
    { day: 'J+10 : un rappel pour vous', text: 'Appeler le client, si rien n\'a bougé.' },
  ],
  smsIntro: 'Le SMS de J+2, envoyé pendant que le client compare encore. Remplacez les [champs].',
  smsTitle: 'Proposer d\'expliquer le devis',
  sms: "Bonjour [Prénom], [Votre prénom] de [Entreprise]. Pour comparer les devis d'électricité, je vous explique en 5 min ce que comprend le mien. Quand puis-je vous appeler ?",
  benefits: [
    'Votre devis est comparé sur ce qu\'il contient, pas seulement sur son prix.',
    'Vous relancez dans les jours qui comptent, sans y penser.',
    'Les petits devis ne se perdent plus entre deux chantiers.',
  ],
});
