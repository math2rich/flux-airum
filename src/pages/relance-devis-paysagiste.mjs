import { tradePage } from '../trade.mjs';

export default tradePage({
  slug: 'paysagiste',
  name: 'paysagiste',
  plural: 'les paysagistes',
  domain: 'paysagisme',
  audience: 'Paysagistes',
  title: 'Relance de devis pour paysagiste : méthode et modèle SMS',
  description: "Jardin, terrasse, clôture, entretien : la relance de devis pour paysagiste, calée sur la saison et le planning de printemps. Séquence type et SMS à copier.",
  lead: "Création de jardin, terrasse, clôture, contrat d'entretien : vos clients demandent leurs devis à la fin de l'hiver et décident au printemps, quand votre planning est déjà plein. Un devis qui attend trois semaines, c'est un chantier qui risque de glisser à l'automne.",
  problemTitle: 'Pourquoi les devis de paysagiste se perdent',
  problems: [
    'Toutes les demandes arrivent en même temps, alors que vous êtes déjà sur les chantiers.',
    "Le client hésite entre plusieurs idées d'aménagement et repousse la décision.",
    "Les contrats d'entretien se renouvellent chaque année, à condition d'y penser.",
  ],
  problemNote: 'Pour un paysagiste, la relance doit suivre la saison : proposer une date avant que le planning se remplisse.',
  sequenceTitle: 'Une relance calée sur la saison',
  sequence: [
    { day: 'J+3 : un SMS', text: 'Le planning de printemps se remplit : proposition de réserver une semaine.' },
    { day: 'J+7 : un mail', text: 'Le devis en pièce jointe, avec les variantes possibles sur les végétaux ou les matériaux.' },
    { day: 'À la fin de la saison', text: "Un message aux clients sous contrat pour renouveler l'entretien de l'année suivante." },
  ],
  smsIntro: 'Le SMS de J+3, au moment où les demandes de printemps arrivent. Remplacez les [champs].',
  smsTitle: 'Planning de printemps',
  sms: 'Bonjour [Prénom], [Votre prénom] de [Entreprise]. Mon planning de printemps se remplit : je vous réserve une semaine en [mois] pour votre jardin ?',
  benefits: [
    'Votre planning de printemps se remplit plus tôt, avec des dates confirmées.',
    "Chaque client sous contrat reçoit sa proposition d'entretien, chaque année.",
    'Vos soirées de mars ne passent plus dans les relances.',
  ],
});
