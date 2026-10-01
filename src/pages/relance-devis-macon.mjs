import { tradePage } from '../trade.mjs';

export default tradePage({
  slug: 'macon',
  name: 'maçon',
  plural: 'les maçons',
  domain: 'maçonnerie',
  audience: 'Maçons et entreprises de gros œuvre',
  title: 'Relance de devis pour maçon : méthode et modèle SMS',
  description: "Extension, dalle, mur, ouverture : la relance de devis pour maçon, calée sur le permis et le financement du client. Séquence et modèle de SMS à copier.",
  lead: "Extension, mur de clôture, dalle, ouverture de mur porteur : vos devis portent sur des montants importants, et le client décide rarement vite. Entre le permis, la banque et les autres devis, le vôtre peut attendre des semaines sans que vous sachiez s'il faut garder le créneau.",
  problemTitle: 'Pourquoi les devis de maçonnerie restent en attente',
  problems: [
    "Le client attend une autorisation d'urbanisme ou un accord de prêt avant de signer.",
    'Il compare des devis très différents, sans savoir ce qui est compris dans chacun : terrassement, évacuation des gravats, ferraillage.',
    'Pendant ce temps, vous ne savez pas si vous devez garder le créneau prévu dans votre planning.',
  ],
  problemNote: "Le silence du client ne veut pas dire non. Il veut souvent dire « pas encore » : la relance doit suivre l'avancement de son projet.",
  sequenceTitle: "Une relance calée sur l'avancement du projet",
  sequence: [
    { day: 'J+3 : un mail', text: 'Le devis est-il bien arrivé ? Le message rappelle ce qui est compris : terrassement, évacuation, finitions.' },
    { day: 'J+10 : un SMS', text: 'Où en est le permis ou le financement ? Proposition de garder un créneau.' },
    { day: 'À la date donnée par le client', text: 'Un rappel pour vous : « la banque doit répondre le 15, appeler M. Martin ».' },
    { day: 'Avant la fin de validité', text: 'Un dernier message : au-delà, le prix des matériaux devra être revu.' },
  ],
  smsIntro: "Le SMS de J+10, quand le client attend une réponse de la mairie ou de sa banque. Remplacez les [champs].",
  smsTitle: 'Projet en attente de permis ou de financement',
  sms: "Bonjour [Prénom], [Votre prénom] de [Entreprise]. Où en est le projet de [chantier] ? Si vous attendez le permis ou la banque, je peux garder un créneau en [mois].",
  benefits: [
    'Vous savez quels chantiers sont probables, et vous remplissez votre planning en conséquence.',
    'Vous relancez au bon moment, quand le client a eu la réponse de la banque ou de la mairie.',
    "Votre nom reste dans la tête du client pendant qu'il compare les devis.",
  ],
});
