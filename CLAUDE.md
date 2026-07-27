# CLAUDE.md

## Fluxairum

IA générative sur WhatsApp Business API officielle pour PME, ciblant la réactivation
de bases clients dormantes. Marchés actifs : France / zone euro et Suisse (extension
en cours) ; Golfe (Arabie saoudite, Koweït, Émirats) conditionné aux résultats de
l'éval arabe ; Australie reportée tant que la question du canal (WhatsApp y est
minoritaire) n'est pas tranchée. Voir `fluxairum-plan-strategique.md` pour le détail
des décisions et `fluxairum-prompts-claude-code.md` pour le runbook d'exécution.

## Stack

- Site statique multi-pages : HTML brut + CSS (`shared.css`, `css/shared.css`) + JS
  vanilla. **Pas de framework, pas de bundler, pas d'étape de build pour le site.**
- `js/shared.js` : logique commune à toutes les pages (nav, i18n, devise, horloges,
  modals, FAQ, reveal au scroll).
- `js/index.js` : surcouche spécifique à `index.html` (simulateur ROI, compteur de
  coût, config des plans) — duplique une partie de la logique de `shared.js`.
- Backend : Netlify Functions (`netlify/functions/*.js`, bundlées par esbuild) +
  Supabase (Postgres + auth) + Stripe (paiement) + Meta WhatsApp Business API +
  Anthropic API (bots conversationnels) + OneSignal (push) + Cal.com (RDV).
- `netlify.toml` définit les functions planifiées (cron) : `relance`,
  `monthly-report`, `check-webhook-subs`, `followup-check` ; les headers de
  sécurité (CSP stricte) ; les redirections d'auth (`/dashboard`, `/admin`).
- Déploiement : push sur `main` → déploiement Netlify automatique. Aucune commande
  de build définie dans `netlify.toml` (site servi tel quel).
- `package.json` ne contient que les dépendances runtime des functions
  (`@supabase/supabase-js`, `axios`, `ws`) — aucun script `build`/`dev`/`lint`,
  aucune suite de tests. Ne pas supposer l'existence d'un de ces scripts ; vérifier
  avant d'en invoquer un.

## Conventions observées

- i18n FR/EN : pas de fichiers de traduction séparés. Chaque élément traduit porte
  `data-fr="…" data-en="…"` (et `data-placeholder-fr/en` pour les placeholders) ;
  le contenu FR est dupliqué en texte visible par défaut. Le switch est géré par
  `toggleLang()`/`applyLang()` dans `shared.js`, qui réécrit `innerHTML` depuis
  l'attribut actif. Un `SKIP_IDS` / liste d'exclusion protège les nœuds recalculés
  dynamiquement (compteurs ROI, etc.) pour que le re-render de langue ne les écrase
  pas avec du texte statique.
- Devise : boutons `#btn-eur/aud/chf/aed`, état persisté dans `localStorage`
  (`fxa_currency`), montants figés stockés en `data-eur/aud/chf/aed` sur l'élément
  affiché et recopiés dans `textContent` au clic.
- Nommage JS : fonctions en camelCase, IDs DOM en kebab-case, pas de framework de
  composants — chaque page HTML est autonome et inclut les scripts partagés par
  balise `<script src="...">`.
- Les fonctions Netlify sont des handlers CommonJS/ESM autonomes par fichier, un
  fichier = un endpoint (`/.netlify/functions/<nom>` via la redirection `/api/*`
  dans `netlify.toml`).

## Règles tarifaires

- Tous les prix doivent provenir d'une **source unique** (`js/pricing.js` une fois
  créé par le runbook — voir Prompt 2 de `fluxairum-prompts-claude-code.md`).
  Jamais de valeur en dur dans un composant HTML une fois cette source en place.
- Jamais de conversion de devise calculée à la volée depuis un taux d'API pour un
  **prix affiché** : un prix par marché est une décision commerciale saisie à la
  main, pas un calcul de change. Les taux de change ne servent qu'aux montants
  indicatifs du simulateur ROI (panier moyen, coût de l'inaction), jamais aux prix
  des plans.
- État actuel connu à corriger (voir audit Prompt 0) : dans `js/index.js`,
  `PLANS_EUR.ENTERPRISE.eur` (549) et `PLAN_PRICES.ENTERPRISE.EUR` (790) sont
  incohérents — deux sources pour le même prix. À unifier dans `js/pricing.js`.
- Le sélecteur de devise actuel (EUR/AUD/CHF/AED) est un simple choix d'affichage,
  pas un marché : il n'y a pas aujourd'hui de geo-gating, de setup fee Golfe, ni de
  distinction Suisse/France. Voir Prompts 2 et 3.

## Conformité

Régimes applicables par marché, tous exigeant opt-in explicite et opt-out
fonctionnel avant tout envoi WhatsApp :

| Marché | Régime |
|---|---|
| France / UE | RGPD |
| Suisse | nLPD + art. 3 LCD |
| Arabie saoudite | PDPL / SDAIA |
| Koweït | DPPR / CITRA |
| Australie (si activée) | Spam Act 2003 + Privacy Act (ACMA) |

La détection d'opt-out doit fonctionner en français, anglais et arabe (y compris
arabizi) et court-circuiter le pipeline **avant** tout appel au modèle — jamais
laissée au jugement du LLM. Aucun message ne part sans preuve d'opt-in horodatée et
traçable.

## Ne jamais faire

- Ne jamais afficher deux grilles tarifaires différentes pour un même contenu
  linguistique sans geo-gating explicite (le cas FR/Suisse romande est le piège
  classique : même langue, prix différents, un prospect genevois qui tombe sur la
  page française annule la vente).
- Ne jamais publier un prix converti automatiquement depuis un taux de change.
- Ne jamais casser le sélecteur de devise manuel : un choix explicite de l'utilisateur
  doit toujours prendre le pas sur la détection automatique de marché.
- Ne jamais afficher un prix Enterprise comme un montant ferme — toujours
  `quoteOnly`, formulé « dès X ».
