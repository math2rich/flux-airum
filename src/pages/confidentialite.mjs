import { SITE } from '../site.mjs';

export default {
  slug: 'confidentialite',
  kind: 'legal',
  keyword: 'confidentialité',
  title: 'Confidentialité et données personnelles | Fluxairum',
  description: "Politique de confidentialité de Fluxairum : données du formulaire de contact (nom, téléphone, message), finalité, durée de conservation et vos droits RGPD.",
  h1: 'Politique de confidentialité',
  modified: '2026-10-01',
  crumbs: [['Confidentialité']],
  contact: false,
  body: `
<section class="page-head wrap">
  <div class="prose">
    <h1>Politique de confidentialité</h1>
    <p class="muted">Dernière mise à jour : 1er octobre 2026</p>
    <p>Cette page explique quelles données personnelles sont collectées sur <strong>www.fluxairum.com</strong>, pourquoi, combien de temps elles sont conservées et comment exercer vos droits, conformément au Règlement général sur la protection des données (RGPD) et à la loi Informatique et Libertés.</p>

    <h2>1. Responsable du traitement</h2>
    <ul class="nolist">
      <li><strong>Responsable :</strong> Mathys Dumillier, exerçant sous le nom commercial Fluxairum (auto-entrepreneur, SIRET ${SITE.siret})</li>
      <li><strong>Email :</strong> <a href="mailto:${SITE.email}">${SITE.email}</a></li>
      <li><strong>Téléphone :</strong> <a href="tel:${SITE.phone}">${SITE.phoneDisplay}</a></li>
    </ul>
    <p>Étant une entreprise individuelle, aucun délégué à la protection des données (DPO) n'est désigné : le responsable du traitement est directement joignable aux coordonnées ci-dessus.</p>

    <h2>2. Données collectées</h2>
    <p>Le site ne collecte des données personnelles qu'à travers le formulaire de contact, présent sur la page Contact et sur les pages de prestations. Les champs demandés sont :</p>
    <ul>
      <li><strong>Nom</strong> : pour vous identifier et personnaliser la réponse ;</li>
      <li><strong>Téléphone</strong> : pour vous recontacter directement ;</li>
      <li><strong>Votre besoin</strong> : pour comprendre votre demande avant l'échange.</li>
    </ul>
    <p>Le formulaire transmet aussi l'adresse de la page depuis laquelle il a été envoyé, pour savoir quel sujet vous intéresse. Aucun cookie, traceur publicitaire ou outil de mesure d'audience (type Google Analytics) n'est utilisé sur ce site. Le bouton « Copier » des guides fonctionne dans votre navigateur et ne transmet aucune donnée.</p>

    <h2>3. Finalité du traitement</h2>
    <p>Ces données sont utilisées exclusivement pour répondre à votre demande de contact ou de devis, par téléphone ou WhatsApp. Elles ne sont jamais utilisées à des fins de prospection commerciale non sollicitée, ni cédées, louées ou vendues à des tiers.</p>

    <h2>4. Base légale</h2>
    <p>Le traitement repose sur l'exécution de mesures précontractuelles prises à votre demande (article 6.1.b du RGPD) : vous transmettez volontairement ces informations pour obtenir une réponse à votre projet.</p>

    <h2>5. Destinataires des données</h2>
    <p>Seul Mathys Dumillier a accès aux données transmises via le formulaire. Le formulaire est techniquement traité par <strong>Netlify Forms</strong> (Netlify, Inc.), qui agit en tant que sous-traitant pour l'hébergement et l'acheminement des messages : voir les <a href="/mentions-legales">mentions légales</a> pour les détails d'hébergement. Aucune autre donnée n'est partagée avec un tiers.</p>
    <p>Les liens vers WhatsApp et vers le service de prise de rendez-vous (cal.com) mènent vers des services externes, qui appliquent leur propre politique de confidentialité.</p>

    <h2>6. Durée de conservation</h2>
    <p>Les données transmises via le formulaire sont conservées le temps nécessaire au traitement de votre demande, puis jusqu'à 24 mois après le dernier échange si aucune suite commerciale n'est donnée. En cas de relation contractuelle, les données utiles sont conservées pendant la durée de cette relation, augmentée des délais légaux de conservation (notamment comptables et fiscaux).</p>

    <h2>7. Sécurité</h2>
    <p>Les échanges avec le site sont chiffrés (HTTPS). Le formulaire est protégé par un champ anti-spam invisible qui ne collecte aucune donnée sur les visiteurs.</p>

    <h2>8. Vos droits</h2>
    <p>Conformément au RGPD, vous disposez des droits suivants sur vos données personnelles :</p>
    <ul>
      <li><strong>Droit d'accès</strong> : savoir quelles données sont détenues à votre sujet ;</li>
      <li><strong>Droit de rectification</strong> : corriger des données inexactes ;</li>
      <li><strong>Droit d'effacement</strong> : demander la suppression de vos données ;</li>
      <li><strong>Droit de limitation et d'opposition</strong> : limiter ou vous opposer à un traitement ;</li>
      <li><strong>Droit à la portabilité</strong> : récupérer vos données dans un format structuré.</li>
    </ul>
    <p>Pour exercer l'un de ces droits, contactez <a href="mailto:${SITE.email}">${SITE.email}</a>. Une réponse est apportée dans un délai maximal d'un mois. Vous disposez également du droit d'introduire une réclamation auprès de la <a href="https://www.cnil.fr" target="_blank" rel="noopener">CNIL</a> (Commission nationale de l'informatique et des libertés).</p>

    <h2>9. Modifications</h2>
    <p>Cette politique de confidentialité peut être mise à jour pour refléter des évolutions légales ou du site. La date de dernière mise à jour figure en haut de cette page.</p>

    <h2>10. Contact</h2>
    <ul class="nolist">
      <li><strong>Email :</strong> <a href="mailto:${SITE.email}">${SITE.email}</a></li>
      <li><strong>Téléphone :</strong> <a href="tel:${SITE.phone}">${SITE.phoneDisplay}</a></li>
    </ul>
  </div>
</section>
`,
};
