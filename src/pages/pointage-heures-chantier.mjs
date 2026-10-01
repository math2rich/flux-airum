import { SITE } from '../site.mjs';
import { faq } from '../components.mjs';

export default {
  slug: 'pointage-heures-chantier',
  kind: 'service',
  navParent: '/automatisation-taches-repetitives',
  keyword: 'pointage heures chantier',
  title: 'Pointage des heures de chantier sur téléphone | Fluxairum',
  description: "Pointage des heures de chantier sur téléphone : chaque ouvrier déclare son arrivée et son départ. En fin de mois, heures et paniers prêts pour la paie.",
  h1: 'Pointage des heures sur chantier, depuis le téléphone',
  modified: '2026-10-01',
  crumbs: [['Prestations', '/automatisation-taches-repetitives'], ['Pointage des heures']],
  service: { name: 'Pointage des heures sur chantier', type: 'Application de pointage déclaratif des heures', audience: 'Entreprises du bâtiment' },
  contactTitle: 'Parlons de vos feuilles d\'heures',
  waMessage: 'Bonjour, je souhaite discuter du pointage des heures sur chantier.',
  body: `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <h1>Pointage des heures sur chantier, depuis le téléphone</h1>
      <p class="lead">À la fin du mois, il faut rassembler les feuilles d'heures, retrouver qui était sur quel chantier et compter les paniers. Avec l'outil, chaque ouvrier déclare son arrivée et son départ en deux clics, et le récapitulatif se fait tout seul.</p>
      <p class="actions"><a class="btn" href="tel:${SITE.phone}">Appeler le ${SITE.phoneDisplay}</a><a class="btn-line" href="${SITE.cal}" rel="noopener" target="_blank">Réserver un appel de 15 minutes</a></p>
      <p class="price-note">${SITE.priceNote}</p>
    </div>
    <figure class="sim">
      <span class="sim-label">Simulation</span>
      <div class="mailbox">
        <p class="mailbox-head"><strong>Récapitulatif d'octobre</strong><br>Prêt pour la paie</p>
        <div class="table-wrap" style="margin:0">
          <table>
            <thead><tr><th>Ouvrier</th><th>Heures</th><th>Paniers</th></tr></thead>
            <tbody>
              <tr><td>Karim B.</td><td>151 h</td><td>21</td></tr>
              <tr><td>Lucas M.</td><td>147 h</td><td>20</td></tr>
              <tr><td>Sofiane T.</td><td>139 h</td><td>19</td></tr>
            </tbody>
          </table>
        </div>
      </div>
      <figcaption class="sim-caption">Exemple fictif.</figcaption>
    </figure>
  </div>
</section>

<section class="section">
  <div class="wrap two-col">
    <div>
      <h2>Ce que fait l'outil</h2>
      <ul class="checklist">
        <li>L'ouvrier choisit son chantier en arrivant, puis valide son départ : deux clics sur son téléphone.</li>
        <li>Pas d'application à installer : une page web suffit.</li>
        <li>Les heures sont regroupées par ouvrier et par chantier.</li>
        <li>Paniers repas et zones de déplacement sont calculés selon vos règles.</li>
        <li>En fin de mois, le récapitulatif part chez votre comptable.</li>
      </ul>
    </div>
    <div>
      <h2>Pas de GPS, et c'est voulu</h2>
      <p>Le pointage est déclaratif : seuls l'arrivée, le départ et le chantier sont enregistrés. Aucune position n'est suivie.</p>
      <p>Pour la CNIL, la géolocalisation d'un véhicule ne peut pas servir à calculer le temps de travail quand un autre moyen existe déjà, ni à localiser un salarié en dehors de son temps de travail.</p>
      <p class="small muted">Source : <a href="https://www.cnil.fr/fr/la-geolocalisation-des-vehicules-des-salaries" rel="noopener" target="_blank">CNIL, la géolocalisation des véhicules des salariés</a>.</p>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap prose">
    <h2>Questions fréquentes</h2>
    ${faq([
      { q: 'Faut-il installer une application ?', a: "Non. Une page web s'ouvre sur le téléphone, sans passer par un magasin d'applications." },
      { q: 'Peut-on voir les heures par chantier ?', a: 'Oui : chaque heure est rattachée à un chantier. Vous savez combien de temps chaque chantier a réellement demandé.' },
      { q: 'Combien ça coûte ?', a: SITE.priceFaq },
    ])}
    <p class="inline-links">À voir aussi : <a href="/automatisation-facturation">l'automatisation des devis et des factures</a>, <a href="/automatisation-taches-repetitives">les autres tâches répétitives à automatiser</a>.</p>
  </div>
</section>
`,
};
