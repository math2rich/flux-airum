# Fluxairum — Runbook de prompts Claude Code

Prompts à coller **un par un**, dans l'ordre. Chacun est autonome. Après chaque prompt, relisez le diff avant de valider.

**Avant de commencer :** `cd` dans le repo du site, puis `claude`. Faites les prompts 0 et 1 en premier — ils économisent des heures sur tous les suivants.

**Chiffres de référence utilisés partout dans ce document :**

| | Starter | Business | Enterprise |
|---|---|---|---|
| EUR | 249 | 490 | dès 990 |
| CHF | 290 | 590 | dès 1 190 |
| AUD | 390 | 790 | 1 590 |
| USD (Golfe) | 290 | 590 | 1 190 |
| SAR (peg 3,75) | 1 090 | 2 210 | 4 460 |
| KWD (0,310) | **90** | **183** | **369** |
| AED (peg 3,6725) | 1 065 | 2 165 | 4 370 |
| Contacts | 500 | 2 500 | 5 000+ |

Setup : 0 partout **sauf Golfe** (1 500 $ Starter/Business, 3 000 $ Enterprise — à ajuster).

**Décisions tarifaires actées :**
- Premium suisse de 26–30 % sur la grille France (CHF 290/590/1190 = 313/638/1286 € au taux 0,925). Défendable par la facturation CHF, le support en heures locales et la conformité nLPD.
- Enterprise reste **sur devis, « dès X »**, sur tous les marchés — jamais un prix ferme.
- Business passe à **2 500 contacts** partout (le site affiche 2 000 aujourd'hui).
- Option **annuel : 10 mois payés pour 12**, seul levier de remise autorisé.
- **Grandfathering 12 mois** pour les clients existants, avec date de bascule annoncée.

---

## PARTIE A — LE SITE

### Prompt 0 — Audit du repo

```
Je veux cartographier ce repo avant de toucher quoi que ce soit. Ne modifie aucun fichier.

Trouve et liste, avec chemin de fichier et numéro de ligne :
1. Tous les endroits où un prix apparaît en dur (169, 299, 549, "€/mois", "CHF", "AUD", "AED", etc.) — y compris dans le HTML, le JS, les meta tags, le JSON-LD, les fichiers de traduction et les options de <select> du formulaire de contact.
2. La logique du sélecteur de devise (€ EUR / A$ AUD / CHF / AED) : où vit l'état, comment les prix sont recalculés, si les taux sont en dur ou appelés via une API.
3. La logique du simulateur ROI : où le "plan STARTER 169€/mois" est référencé dans le calcul du ROI net.
4. Le système de traduction FR/EN : fichiers, format, complétude.
5. Le JSON-LD / structured data existant, s'il y en a.
6. La stack exacte : framework, build, gestion d'état, hébergement (netlify.toml ?).

Rends-moi un rapport en markdown avec un tableau "fichier / ligne / valeur trouvée / type". Termine par les 3 risques principaux si je change la tarification aujourd'hui.
```

### Prompt 1 — Créer le CLAUDE.md

```
Crée un fichier CLAUDE.md à la racine, qui servira de contexte permanent pour toutes nos sessions. Inclus :

- Ce qu'est Fluxairum en 3 lignes : IA générative sur WhatsApp Business API officielle pour PME, réactivation de bases clients dormantes, marchés FR / CH / Golfe (KSA-KWT-UAE) / AU.
- La stack et les commandes (build, dev, lint, deploy) — déduis-les du repo, ne les invente pas.
- Les conventions de code que tu observes réellement dans le repo (nommage, structure de composants, style CSS).
- Une section "Règles tarifaires" : tous les prix viennent d'une source unique, jamais de valeur en dur dans un composant, jamais de conversion de devise calculée à la volée depuis un taux d'API.
- Une section "Conformité" listant les régimes applicables par marché : RGPD (FR), nLPD + art. 3 LCD (CH), PDPL/SDAIA (KSA), DPPR/CITRA (KWT), Spam Act 2003 + Privacy Act (AU). Note que tout envoi exige un opt-in explicite et un opt-out fonctionnel.
- Une section "Ne jamais faire" : ne jamais afficher deux grilles tarifaires différentes pour un même contenu linguistique sans geo-gating, ne jamais publier un prix converti automatiquement, ne jamais casser le sélecteur de devise manuel.

Sois factuel et concis. Pas de remplissage.
```

### Prompt 2 — Source unique de vérité tarifaire

```
Crée une source unique de vérité pour toute la tarification, puis refactore le site pour qu'il la consomme. Aucun prix ne doit plus exister en dur ailleurs.

Crée `src/config/pricing.js` (adapte le chemin à la structure du repo) exportant un objet par marché. Les prix sont des ENTIERS FIXES saisis à la main, jamais calculés depuis un taux de change — un prix affiché est une décision commerciale, pas une conversion.

Structure attendue par marché : code marché, devise, symbole, position du symbole, séparateur de milliers, mention fiscale (HT / excl. GST / VAT-exclusive), et pour chacun des 3 plans : id, nom, prix mensuel, frais de setup, plafond de contacts, liste de features (clés i18n, pas du texte en dur), flag "recommandé", et un champ optionnel "equivalents" pour les monnaies locales affichées à titre indicatif.

Marchés et valeurs :

- EU : EUR, HT, setup 0 → 249 / 490 / 990
- CH : CHF, HT, setup 0 → 290 / 590 / 1190
- AU : AUD, excl. GST, setup 0 → 390 / 790 / 1590
- GULF : USD, setup 1500 / 1500 / 3000 → 290 / 590 / 1190
  equivalents : SAR 1090 / 2210 / 4460 · KWD 90 / 183 / 369 · AED 1065 / 2165 / 4370

Contacts pour les 3 plans, tous marchés : 500 / 2500 / 5000+.

Ajoute par plan un flag `quoteOnly`. Enterprise est `quoteOnly: true` sur TOUS les marchés : le prix s'affiche « dès 990 € » / « dès 1 190 CHF », jamais comme un montant ferme, et le CTA pointe vers le devis et non vers le paiement.

Ajoute aussi par marché une option annuelle : 10 mois payés pour 12. Elle doit être calculée depuis le prix mensuel de la config, pas saisie en dur, et affichée avec le montant économisé.

Enfin, ajoute un champ `legacyPricing` documentant l'ancienne grille EUR (169 / 299 / 549) avec une date de bascule : les clients existants sont grandfathered 12 mois. Si le repo contient une logique de facturation ou d'affichage côté espace client, assure-toi qu'un client existant continue de voir SON tarif et non le tarif public.

Ajoute en haut du fichier un commentaire bloc rappelant les taux de référence utilisés pour fixer les équivalents (KWD 0,310 · SAR peg 3,75 · AED peg 3,6725) avec la date du jour, pour qu'on sache quand les revérifier.

Ensuite : remplace chaque prix en dur trouvé au prompt 0 par une lecture de cette config, y compris les options du <select> du formulaire de contact et le simulateur ROI. Ajoute un test qui échoue si un littéral numérique ressemblant à un prix réapparaît dans les composants.
```

### Prompt 3 — Détection de marché et garde-fou anti-arbitrage

```
Implémente la sélection de marché. Contexte critique : la Suisse romande et la France partagent la langue. Un prospect genevois qui voit la grille française annule la vente, et inversement. Le geo-gating doit être propre.

Comportement attendu :
1. À la première visite, détecte le pays via l'edge (Netlify a un header de géolocalisation — vérifie lequel dans la doc plutôt que de le deviner) et sélectionne le marché par défaut : CH → CH, AU → AU, SA/KW/AE/QA/BH/OM → GULF, tout le reste → EU.
2. Le sélecteur de devise reste visible et manuel. Un choix manuel écrase la détection et persiste (cookie ou localStorage, 90 jours).
3. Si le marché détecté ≠ marché affiché, montre une bannière discrète et non bloquante : « Vous semblez nous consulter depuis la Suisse — voir les tarifs CHF ». Dismissible, jamais de redirection automatique.
4. Pas de flash de contenu : le marché doit être résolu avant le premier rendu de la section tarifs. Si c'est impossible côté statique, affiche un skeleton plutôt qu'une grille qui change sous les yeux.

Sur la page tarifs, ajoute une ligne de justification lisible quand le marché est CH ou GULF, expliquant ce que couvre le prix local (support en heures locales, conformité et hébergement locaux, onboarding dans la langue du marché). Utilise les clés i18n, texte à remplir.

Vérifie ensuite que le fallback fonctionne si le header de géoloc est absent : jamais d'écran blanc, jamais de prix vide.
```

### Prompt 4 — Simulateur ROI multi-devises

```
Le simulateur ROI est actuellement câblé en dur sur "plan STARTER 169€/mois". Rends-le dépendant du marché actif.

1. La valeur moyenne d'une visite doit s'afficher et se saisir dans la devise du marché courant, avec des valeurs par défaut plausibles par marché (à définir dans pricing.js, pas dans le composant) — le panier moyen d'un cabinet dentaire à Riyad n'est pas celui d'un ostéo lyonnais.
2. Le "ROI net / mois" doit déduire le prix du plan recommandé pour le marché courant, et non 169 €.
3. Le plan utilisé dans le calcul doit se sélectionner automatiquement selon le nombre de contacts saisi (≤500 → Starter, ≤2500 → Business, au-delà → Enterprise) et l'afficher explicitement.
4. Pour le marché GULF, amortis le setup sur 12 mois dans le calcul du ROI et affiche-le comme une ligne distincte. Ne le cache pas.
5. Si le ROI calculé est négatif ou inférieur à 1, n'affiche pas un multiplicateur ridicule : affiche un message honnête invitant à ajuster les paramètres ou à nous parler. Un simulateur qui promet toujours un ROI positif ne convainc personne et nous expose.
6. Change la métrique mise en avant. Le multiplicateur de ROI passe en secondaire ; l'indicateur principal devient le SEUIL DE RENTABILITÉ, formulé ainsi : « X clients réactivés couvrent votre abonnement » où X = prix du plan ÷ valeur moyenne d'une visite, arrondi au supérieur. Ajoute en dessous ce que représente 1 client réactivé en pourcentage de l'abonnement. C'est plus concret pour une TPE qu'un multiple, et ça résiste à la hausse tarifaire.

Garde le compteur "coût de l'inaction" cohérent avec la devise active.
```

### Prompt 5 — SEO, hreflang et données structurées

```
Aligne le SEO sur la nouvelle structure multi-marchés.

1. Génère du JSON-LD Product/Offer valide, une Offer par plan et par marché, avec priceCurrency correct, price, et areaServed. Vérifie avec le validateur de schéma que rien ne casse. Ne publie pas d'Offer pour un marché dont le prix est encore un placeholder TODO.
2. Mets en place les balises hreflang correctes pour les variantes linguistiques et régionales, avec un x-default. Vérifie la réciprocité de chaque paire — un hreflang non réciproque est ignoré par Google.
3. Vérifie qu'aucune meta description ni titre ne contient un prix en dur. S'il y en a, retire-les plutôt que de les templatiser : un prix dans une meta description se périme et nuit au taux de clic.
4. Vérifie que la version anglaise n'est pas une traduction partielle qui laisse des blocs en français. Liste les clés manquantes.

Rends-moi la liste des URLs affectées et ce que tu as changé sur chacune.
```

### Prompt 6 — Setup fee Golfe et présentation

```
Sur le marché GULF uniquement, le setup n'est pas facultatif et ne doit pas être présenté comme un péage.

1. Affiche-le sur les cartes tarifaires sous le libellé (clé i18n) "Arabic AI Training & Compliance Onboarding — one-time", pas "setup fee".
2. Ajoute sous le prix une puce listant ce que ça couvre : entraînement de l'IA au dialecte du Golfe, vérification Meta Business avec le registre commercial local, mise en conformité PDPL/DPPR, et onboarding bilingue arabe/anglais.
3. Sur tous les autres marchés, conserve et mets en valeur la mention "0 setup, sans engagement" — c'est notre différenciateur face aux agences. Vérifie que le composant n'affiche pas une ligne setup vide ou "0" disgracieuse quand le montant est nul : la ligne doit disparaître.
4. Mets à jour le comparatif "agence équivalente" pour qu'il utilise des montants crédibles dans la devise du marché courant, définis dans pricing.js.

Contrôle enfin que le formulaire de contact et le lien wa.me Enterprise transmettent bien le marché et le plan sélectionnés dans leur payload.
```

---

## PARTIE B — LES BOTS

### Prompt 7 — Routage hybride Sonnet 5 / Haiku 4.5

```
Refactore la couche modèle des bots. Aujourd'hui tout passe par Haiku ; je veux un routage explicite par type de tâche.

Crée un module de routage unique par lequel passent TOUS les appels au modèle. Aucun appel direct au SDK ailleurs dans le code.

Routage :
- `claude-sonnet-5` pour le chemin conversationnel : réponse au client, gestion d'objections, questions de tarif, et tout ce qui est en arabe. C'est le produit, il ne se dégrade pas.
- `claude-haiku-4-5-20251001` pour les tâches déterministes : classification d'intention, routage, détection d'escalade vers l'humain, extraction d'entités (nom, date, téléphone, véhicule), détection des mots-clés d'opt-out, résumé de conversation pour le rapport mensuel.

Contraintes :
- Sur le chemin conversationnel, PAS de raisonnement étendu. On promet une réponse en 4 secondes en page d'accueil ; la latence prime sur la sophistication ici. Mesure et logge la latence p50 et p95 par route.
- Le mapping tâche → modèle est une constante en un seul endroit, avec un commentaire justifiant chaque choix.
- Implémente un fallback : si Sonnet renvoie une erreur ou dépasse un timeout configurable, bascule sur Haiku et logge l'événement plutôt que de laisser le client sans réponse.
- Ajoute un logging du coût par conversation (tokens in/out × tarif du modèle, tarifs dans un fichier de config avec la date) pour qu'on puisse suivre la marge par client réel.

Vérifie les identifiants de modèle et les paramètres exacts dans la doc officielle avant d'écrire le code, ne te fie pas à ta mémoire.
```

### Prompt 8 — Prompt caching

```
Active le prompt caching sur tous les appels conversationnels. C'est le principal levier de coût : notre prompt métier (ton de voix, prestations, tarifs, FAQ du client) est identique à chaque tour d'une conversation et réutilisé sur des centaines de conversations.

1. Consulte la doc officielle du prompt caching pour la syntaxe exacte et les contraintes de taille minimale de bloc — ne devine pas.
2. Restructure la construction du prompt pour que la partie stable (instructions système, contexte métier du client, FAQ, tarifs, exemples de conversations validées) soit en tête et marquée comme cacheable, et que seule la partie volatile (historique du tour en cours, message entrant) reste hors cache.
3. Attention au piège : si le contexte métier est actuellement interpolé avec des valeurs variables (horodatage, nom du contact, salutation dynamique), le préfixe change à chaque appel et le cache ne prendra jamais. Trouve et déplace ces interpolations après le bloc caché.
4. Logge le taux de hit du cache et fais-le apparaître dans le rapport de coût du prompt 7.

Rends-moi une estimation avant/après du coût par conversation sur un scénario de 10 tours.
```

### Prompt 9 — Batch API pour l'asynchrone

```
Bascule sur l'API Batch tout ce qui n'a pas besoin d'être temps réel — c'est 50 % moins cher et ça ne dégrade rien.

Candidats à migrer :
- Génération des rapports mensuels de performance client
- Pré-génération et variantes des messages de campagne avant validation
- Résumés et scoring de conversations en fin de journée
- Ré-analyse de base lors de l'onboarding d'un nouveau client (audit et segmentation de la base importée)

Pour chacun : implémente la soumission en batch, le polling du statut, la gestion des échecs partiels (un batch peut réussir à 95 %), et un fallback synchrone si le batch dépasse un délai acceptable pour le cas d'usage.

Consulte la doc officielle de l'API Batch pour les limites de taille et le format exact. Ne migre rien qui soit sur le chemin d'une réponse client en direct.
```

### Prompt 10 — Harnais d'évaluation arabe (à faire AVANT de vendre au Golfe)

```
Construis un harnais d'évaluation pour valider la qualité conversationnelle en arabe avant qu'on ouvre le marché du Golfe. C'est bloquant : je ne vends pas sans ces résultats.

1. Crée un jeu de 40 à 60 conversations de test réalistes, en dialecte du Golfe (khaliji), pas en arabe standard moderne — un client ne écrit pas comme un journal télévisé. Couvre : prise de rendez-vous, question de prix, objection, annulation, réclamation, demande hors périmètre nécessitant une escalade, et opt-out.
2. Inclus au moins 30 % de cas en code-switching arabe/anglais dans la même phrase, et des cas en arabizi (arabe écrit en caractères latins avec chiffres). C'est extrêmement courant au Koweït et en Arabie et c'est là que les modèles décrochent.
3. Fais tourner chaque cas sur Haiku 4.5 et sur Sonnet 5, en aveugle.
4. Note chaque réponse sur : correction dialectale, justesse du registre (tutoiement/vouvoiement, formules de politesse, mention du genre), exactitude factuelle par rapport au contexte métier fourni, et détection correcte des cas à escalader.
5. Signale spécifiquement les cas où un modèle a inventé un tarif, un créneau ou une prestation. Zéro tolérance : c'est le risque produit numéro un.

Rends-moi un tableau comparatif et une recommandation chiffrée. Si l'écart Haiku/Sonnet est faible sur ces tests, je veux le savoir — ça change mon architecture.
```

### Prompt 11 — Garde-fous de conformité

```
Audite et durcis la couche conformité des bots. On opère sur 4 régimes réglementaires distincts et l'erreur ici coûte plus cher qu'un client perdu.

1. Détection d'opt-out : vérifie qu'elle fonctionne en français, anglais ET arabe (y compris arabizi et variantes orthographiques). Un STOP non détecté est une infraction. Elle doit court-circuiter tout le pipeline avant tout appel au modèle — jamais confiée au jugement du LLM.
2. Registre de consentement : vérifie qu'aucun message ne peut partir vers un contact sans preuve d'opt-in horodatée et traçable. Si ce n'est pas le cas aujourd'hui, c'est le correctif prioritaire.
3. Ajoute par marché les contraintes de fenêtre d'envoi : pas d'envoi le vendredi matin dans le Golfe, respect des heures ouvrables locales partout, et les règles de l'ACMA pour l'Australie.
4. Vérifie que chaque message sortant identifie clairement l'expéditeur et contient un mécanisme de désabonnement fonctionnel.
5. Vérifie qu'aucune donnée de conversation client n'est loggée en clair là où elle ne devrait pas — on touche à des données de santé chez les dentistes et les ostéopathes.

Rends-moi un rapport de conformité par marché avec un statut par point, et ouvre les correctifs par ordre de gravité.
```

---

## Ordre d'exécution recommandé

1. **Cette semaine** — prompts 0, 1, 2, 3. Le gap FR/CH est votre exposition la plus immédiate.
2. **Ensuite** — prompts 4, 5, 6. Le site est cohérent, vous pouvez pousser du trafic dessus.
3. **En parallèle** — prompts 7, 8, 9. Gain de qualité immédiat, coût quasi inchangé.
4. **Bloquant avant le Golfe** — prompts 10 et 11. Ne vendez pas un plan à 1 190 $ sans les résultats du 10.

L'Australie n'apparaît volontairement dans aucun prompt bot : tant que la question du canal n'est pas tranchée, coder pour ce marché serait prématuré.
