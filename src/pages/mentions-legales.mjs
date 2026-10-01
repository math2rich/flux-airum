import { SITE } from '../site.mjs';

export default {
  slug: 'mentions-legales',
  kind: 'legal',
  keyword: 'mentions légales',
  title: 'Mentions légales du site Fluxairum (Mathys Dumillier)',
  description: "Mentions légales du site Fluxairum : éditeur Mathys Dumillier, auto-entrepreneur (SIRET 940 394 026 000 14), hébergement Netlify, propriété intellectuelle.",
  h1: 'Mentions légales',
  modified: '2026-10-01',
  crumbs: [['Mentions légales']],
  contact: false,
  body: `
<section class="page-head wrap">
  <div class="prose">
    <h1>Mentions légales</h1>
    <p class="muted">Dernière mise à jour : 1er octobre 2026</p>
    <p>Conformément aux dispositions de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l'économie numérique (LCEN), les présentes mentions légales s'appliquent au site <strong>www.fluxairum.com</strong>.</p>

    <h2>1. Éditeur du site</h2>
    <ul class="nolist">
      <li><strong>Dénomination :</strong> Fluxairum</li>
      <li><strong>Statut juridique :</strong> Auto-entrepreneur (entreprise individuelle)</li>
      <li><strong>SIRET :</strong> ${SITE.siret}</li>
      <li><strong>Représentant légal :</strong> Mathys Dumillier</li>
      <li><strong>Adresse :</strong> France</li>
      <li><strong>Email :</strong> <a href="mailto:${SITE.email}">${SITE.email}</a></li>
      <li><strong>Téléphone :</strong> <a href="tel:${SITE.phone}">${SITE.phoneDisplay}</a></li>
    </ul>

    <h2>2. Directeur de la publication</h2>
    <p>Le directeur de la publication du site <strong>www.fluxairum.com</strong> est <strong>Mathys Dumillier</strong>, en sa qualité de représentant légal de Fluxairum.</p>

    <h2>3. Hébergement</h2>
    <ul class="nolist">
      <li><strong>Hébergeur :</strong> Netlify, Inc.</li>
      <li><strong>Adresse :</strong> 512 2nd Street, Suite 200, San Francisco, CA 94107, États-Unis</li>
      <li><strong>Site web :</strong> <a href="https://www.netlify.com" target="_blank" rel="noopener">www.netlify.com</a></li>
    </ul>
    <p>L'hébergement est assuré aux États-Unis. Conformément au RGPD, ce transfert est encadré par les clauses contractuelles types (CCT) de la Commission européenne adoptées par Netlify.</p>

    <h2>4. Propriété intellectuelle</h2>
    <p>L'ensemble des éléments constituant le site <strong>www.fluxairum.com</strong> (textes, graphismes, logotypes, icônes) est la propriété exclusive de Fluxairum, sauf mention contraire, et protégé par les lois françaises et internationales relatives à la propriété intellectuelle. La police de caractères Barlow est utilisée sous licence SIL Open Font License.</p>
    <p>Toute reproduction, représentation, modification, publication ou adaptation de tout ou partie des éléments du site est interdite sans l'autorisation écrite préalable de Fluxairum. Toute demande est à adresser à <a href="mailto:${SITE.email}">${SITE.email}</a>. Les modèles de messages et de lettres publiés dans les guides peuvent être librement copiés et utilisés par les lecteurs pour leur propre activité.</p>

    <h2>5. Données personnelles</h2>
    <p>Les informations transmises via le formulaire de contact (nom, téléphone, message) sont utilisées uniquement pour répondre à votre demande et ne sont ni cédées ni utilisées à des fins commerciales tierces. Le formulaire est traité par Netlify Forms. Pour le détail des données collectées, de leur durée de conservation et de vos droits, consultez la <a href="/confidentialite">politique de confidentialité</a>. Pour exercer vos droits d'accès, de rectification ou de suppression, contactez <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>

    <h2>6. Responsabilité</h2>
    <p>Fluxairum s'efforce de maintenir les informations publiées sur le site aussi exactes et à jour que possible, mais ne saurait être tenu responsable des omissions, inexactitudes ou carences dans la mise à jour, qu'elles soient de son fait ou du fait de tiers. Les guides présentent des règles générales et ne constituent pas un conseil juridique.</p>

    <h2>7. Droit applicable</h2>
    <p>Les présentes mentions légales sont régies par le droit français. En cas de litige et à défaut d'accord amiable, les tribunaux français seront seuls compétents.</p>

    <h2>8. Contact</h2>
    <ul class="nolist">
      <li><strong>Email :</strong> <a href="mailto:${SITE.email}">${SITE.email}</a></li>
      <li><strong>Téléphone :</strong> <a href="tel:${SITE.phone}">${SITE.phoneDisplay}</a></li>
    </ul>
  </div>
</section>
`,
};
