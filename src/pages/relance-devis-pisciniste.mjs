import { tradePage } from '../trade.mjs';

export default tradePage({
  slug: 'pisciniste',
  name: 'pisciniste',
  plural: 'les piscinistes',
  domain: 'piscine',
  audience: 'Piscinistes',
  title: 'Relance de devis pour pisciniste : méthode et modèle SMS',
  description: "Construction, rénovation, abri : la relance de devis pour pisciniste, qui part de la date de baignade souhaitée par le client. Séquence et SMS à copier.",
  lead: "Construction, rénovation, abri, liner : vos devis portent sur de gros montants, et le client veut se baigner dès l'été. Entre le financement, les démarches et les autres devis, la décision prend du temps, alors que votre planning de construction ne peut pas attendre.",
  problemTitle: 'Pourquoi les devis de piscine traînent',
  problems: [
    'Le budget est important : le client compare, revient avec des questions et hésite sur les options.',
    "Il attend un accord de financement ou une autorisation de la mairie.",
    "Pour se baigner l'été, il faut signer bien avant, et le client ne le sait pas toujours.",
  ],
  problemNote: "La relance part de la date à laquelle le client veut profiter de sa piscine, et remonte le calendrier.",
  sequenceTitle: 'Une relance qui part de la date de baignade',
  sequence: [
    { day: 'J+3 : un mail', text: 'Le devis est-il bien arrivé ? Les options (abri, chauffage, volet) sont expliquées simplement.' },
    { day: 'J+10 : un SMS', text: 'Pour se baigner à telle date, le chantier doit démarrer à telle date : proposition de la caler.' },
    { day: 'À la fin de la saison', text: "Un message aux clients équipés pour l'entretien, l'hivernage et la remise en route." },
  ],
  smsIntro: 'Le SMS de J+10, qui rappelle le calendrier au client. Remplacez les [champs].',
  smsTitle: 'Date de baignade et démarrage',
  sms: "Bonjour [Prénom], [Votre prénom] de [Entreprise]. Pour profiter de votre piscine en [mois], le chantier doit démarrer en [mois]. Voulez-vous qu'on cale une date ?",
  benefits: [
    'Le client comprend pourquoi décider maintenant, sans pression artificielle.',
    'Votre planning de construction se remplit dans le bon ordre.',
    "Les clients équipés reçoivent leurs rappels d'entretien et d'hivernage chaque année.",
  ],
});
