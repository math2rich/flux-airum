import { tradePage } from '../trade.mjs';

export default tradePage({
  slug: 'plombier-chauffagiste',
  name: 'plombier-chauffagiste',
  plural: 'les plombiers-chauffagistes',
  domain: 'plomberie et de chauffage',
  audience: 'Plombiers-chauffagistes',
  title: 'Relance de devis plombier-chauffagiste : méthode et SMS',
  description: "Chaudière, pompe à chaleur, salle de bain : la relance de devis pour plombier-chauffagiste, qui suit le financement du client et la saison. SMS à copier.",
  lead: "Remplacement de chaudière, pompe à chaleur, salle de bain : vos gros devis dépendent souvent d'une aide, d'un prêt ou d'une décision à deux, et ils arrivent tous à la même période. Un devis envoyé à la rentrée et jamais relancé peut attendre jusqu'aux premiers froids.",
  problemTitle: 'Pourquoi les devis de chauffage et de plomberie traînent',
  problems: [
    "Le client attend la réponse d'un dossier d'aide ou de sa banque, sans vous tenir au courant.",
    'Les demandes arrivent toutes à la rentrée : vous n\'avez pas le temps de relancer chacune.',
    'Les dépannages passent avant tout, et les devis de rénovation attendent.',
  ],
  problemNote: 'La relance doit suivre le dossier du client, et rappeler que les dates de pose avant l\'hiver partent vite.',
  sequenceTitle: 'Une relance qui suit le dossier du client',
  sequence: [
    { day: 'J+3 : un mail', text: 'Le devis est-il bien arrivé ? Avez-vous besoin d\'un document pour votre dossier de financement ?' },
    { day: 'J+10 : un SMS', text: 'Où en est la réponse de la banque ou de l\'organisme d\'aide ?' },
    { day: 'Avant la saison de chauffe', text: 'Un message pour proposer une date de pose avant l\'hiver.' },
  ],
  smsIntro: "Le SMS de J+10, quand le client attend une réponse pour son financement. Remplacez les [champs].",
  smsTitle: 'Financement en attente, pose avant l\'hiver',
  sms: "Bonjour [Prénom], [Votre prénom] de [Entreprise]. Avez-vous eu la réponse pour votre financement ? Pour une pose avant l'hiver, mieux vaut caler la date ce mois-ci.",
  benefits: [
    'Vous savez où en est chaque dossier sans appeler tout le monde.',
    'Les devis de rénovation ne passent plus systématiquement après les dépannages.',
    'Vous calez vos poses d\'automne plus tôt.',
  ],
});
