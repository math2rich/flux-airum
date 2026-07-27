# Fluxairum — Plan stratégique et runbook d'exécution

**Version du 27 juillet 2026** · Repricing multi-marchés, sélection des verticales, architecture IA

---

## Sommaire

1. [Décisions](#1-décisions)
2. [Corrections urgentes](#2-corrections-urgentes)
3. [Grille tarifaire](#3-grille-tarifaire)
4. [Frais de setup par marché](#4-frais-de-setup-par-marché)
5. [Analyse des marchés](#5-analyse-des-marchés)
6. [Verticales cibles](#6-verticales-cibles)
7. [Architecture IA](#7-architecture-ia)
8. [Conformité](#8-conformité)
9. [Runbook Claude Code](#9-runbook-claude-code)
10. [Séquencement](#10-séquencement)
11. [Chiffres de référence](#11-chiffres-de-référence)

---

## 1. Décisions

| Sujet | Décision |
|---|---|
| Grille France | 249 / 490 / dès 990 € HT (contre 169 / 299 / 549) |
| Premium suisse | 26–30 % sur la France, pas 83 % |
| Setup | 0 partout, **sauf Golfe** (1 500 / 1 500 / 3 000 $) |
| Enterprise | Sur devis sur tous les marchés, jamais un prix ferme |
| Contacts Business | 2 500 (contre 2 000 aujourd'hui) |
| Option annuelle | 10 mois payés pour 12 — seul levier de remise autorisé |
| Clients existants | Grandfathered 12 mois, avec date de bascule annoncée |
| Modèle conversationnel | Sonnet 5 (contre Haiku aujourd'hui) |
| Modèle tâches déterministes | Haiku 4.5 |
| Australie | **Reportée** tant que la question du canal n'est pas tranchée |
| Golfe | Lancement conditionné aux résultats de l'éval arabe |

---

## 2. Corrections urgentes

### Les conversions KWD sont fausses de ~17 %

Le dinar koweïtien vaut 0,310 USD. Les équivalents annoncés (105 / 210 / 420 KWD) sont gonflés.

| USD | KWD annoncé | KWD réel |
|---|---|---|
| 290 | 105 | **90** |
| 590 | 210 | **183** |
| 1 190 | 420 | **369** |

Les équivalents SAR (peg 3,75) sont corrects. Sur un marché où l'acheteur convertit de tête en deux secondes, un prix gonflé de 17 % dans sa propre monnaie abîme la confiance dès la page de prix.

### L'écart France ↔ Suisse était intenable

Au taux de 0,925 CHF pour 1 €, la grille suisse de 290 / 590 / 1 190 CHF vaut **313 / 638 / 1 286 €**. Face à 169 / 299 / 549 €, cela représentait un écart de 83 à 134 % pour un produit identique, en français, à quarante kilomètres de distance. Un prospect genevois qui tombe sur la page française annule la vente.

Le repricing de la section 3 ramène cet écart à 26–30 %, un niveau que l'on peut justifier honnêtement : facturation en CHF, support en heures locales, conformité nLPD, hébergement suisse le jour où il est mis en place.

---

## 3. Grille tarifaire

### France et zone euro

| | Starter | Business | Enterprise |
|---|---|---|---|
| Actuel | 169 € | 299 € | dès 549 € |
| **Nouveau** | **249 € HT** | **490 € HT** | **dès 990 € HT** |
| Variation | +47 % | +64 % | +80 % |
| Setup | 0 | 0 | 0 |
| Contacts | 500 | 2 500 | 5 000+ |

### Suisse

| | Starter | Business | Enterprise |
|---|---|---|---|
| Mensuel | 290 CHF HT | 590 CHF HT | dès 1 190 CHF HT |
| Équivalent € | 313 € | 638 € | 1 286 € |
| Premium vs FR | +26 % | +30 % | +30 % |
| Setup | 0 | 0 | 0 |

### Golfe (Arabie saoudite, Koweït, Émirats)

| | Starter | Business | Enterprise |
|---|---|---|---|
| Mensuel | 290 $ | 590 $ | dès 1 190 $ |
| Setup (unique) | 1 500 $ | 1 500 $ | 3 000 $ |
| SAR | 1 090 | 2 210 | 4 460 |
| KWD | 90 | 183 | 369 |
| AED | 1 065 | 2 165 | 4 370 |

### Australie — non lancé

390 / 790 / 1 590 AUD hors GST, setup 0. Grille prête, **mise en attente** : voir section 5.

### Logique de construction

Votre échelle de prix actuelle est nettement plus plate que votre échelle de valeur. Vous passez de 500 à 5 000 contacts — un facteur 10 sur le revenu récupérable — pour un facteur 3,2 sur le prix. Le client Enterprise paie 3× pour recevoir 10×, et il le sait. C'est en haut de gamme que vous laissez le plus d'argent, pas sur le Starter.

D'où une hausse progressive : +47 % sur le Starter, qui reste le produit d'acquisition et la vitrine ROI, accessible à un praticien seul ; +64 % sur le Business, qui porte la marge et reste sous la barre psychologique des 500 € ; +80 % sur l'Enterprise, qui repasse en négociation individuelle.

### Mesures d'accompagnement

**Grandfathering 12 mois.** Les clients actuels conservent leur tarif un an, annoncé comme un cadeau et non comme un oubli. Le churn est quasi nul et cela vous donne une raison légitime de relancer tout votre pipeline dormant avant la bascule.

**Option annuelle : 10 mois payés pour 12.** C'est votre seul levier de remise. Sans lui, vous discountez la grille au premier prospect qui pousse et votre prix affiché devient une fiction.

**Business à 2 500 contacts.** Le site affiche 2 000 aujourd'hui. Passer à 2 500 ne coûte rien et adoucit une hausse de 64 %.

**Date de bascule.** Assez loin pour relancer le pipeline avant, assez près pour que l'urgence soit crédible. Trois à quatre semaines.

### Conséquence sur le discours ROI

Le simulateur affiche x3,9 avec les paramètres par défaut. À 249 €, il tombera à x2,6.

Ne cherchez pas à sauver le multiplicateur : il invite le prospect à calculer « donc je ne gagne que 400 € ». Remplacez-le par le seuil de rentabilité, bien plus persuasif pour une TPE — *un seul client réactivé à 150 € couvre 60 % de l'abonnement, trois clients et vous êtes rentable*. Sur une base de 350 dormants, personne ne trouve trois réactivations mensuelles ambitieux.

### Point à traiter hors de ce document

À 490 € × 12, une quinzaine de clients Business vous font franchir les seuils du régime auto-entrepreneur. Cette hausse rapproche l'échéance du passage en société. À anticiper avec un comptable plutôt qu'à subir en milieu d'exercice.

---

## 4. Frais de setup par marché

### Golfe — oui, 1 500 à 3 000 $

Trois raisons, dans l'ordre d'importance.

**Le gratuit est un signal négatif.** Dans le B2B saoudien et koweïtien, un prix d'entrée nul suggère un produit sans substance ou un fournisseur qui ne sera plus là dans six mois. Le setup achète de la crédibilité avant d'acheter du chiffre.

**Le coût réel est effectivement plus élevé.** Entraînement sur le dialecte khaliji, gestion du code-switching arabe/anglais, vérification Meta Business avec un registre commercial local, conformité PDPL/SDAIA en Arabie et DPPR/CITRA au Koweït. Ce n'est pas le même onboarding qu'un ostéopathe lyonnais.

**Vous passerez par un intermédiaire local.** Partenaire ou apporteur d'affaires, il prendra 10 à 20 %. Le setup finance cette commission au lieu de la creuser dans votre récurrent.

**Nommage :** ne l'appelez jamais « setup fee ». Appelez-le *Arabic AI Training & Compliance Onboarding — one-time*. Même montant, perçu comme de la valeur au lieu d'un péage.

### Suisse — non, surtout pas

Votre meilleur argument actuel est le comparatif « agence équivalente : 800 €/mois + 2 000 € de setup, Fluxairum : tout inclus, sans setup ». Ajouter un setup suisse détruit ce comparatif au moment précis où vous montez déjà le mensuel.

### Australie — non

Marché SaaS mature, habitué au self-serve, où « no setup, no lock-in » est un argument de vente à part entière. Pour capter du cash d'avance, utilisez le prépaiement annuel.

---

## 5. Analyse des marchés

### Golfe — le meilleur terrain pour votre thèse

WhatsApp y est l'application dominante, avec des taux de pénétration dépassant 90 % dans les marchés très connectés de la région selon les données Infobip et Chatarmin. Votre promesse d'ouverture à 98 % y est non seulement vraie mais banale — c'est le canal par défaut du commerce. Les paniers moyens en esthétique, dentaire et immobilier y sont sans commune mesure avec la France.

C'est le marché où votre produit vaut le plus cher et coûte le moins cher à convaincre.

### Suisse — extension naturelle

Même langue, même culture d'achat, pouvoir d'achat supérieur, WhatsApp fortement implanté dans la zone DACH y compris chez les plus de 60 ans. Le principal risque n'est pas commercial mais tarifaire, et il est traité en section 3.

### Australie — le problème dont personne ne vous parlera

**L'Australie est le pire marché développé au monde pour WhatsApp.**

Les données eMarketer relayées par Statista placent l'Australie au dernier rang mondial, avec seulement 33 % des utilisateurs d'applications de messagerie qui utilisent WhatsApp. Sinch MessageMedia comptait environ 13 millions d'utilisateurs actifs en juin 2025 pour 27 millions d'habitants, et relève que 96 % des Australiens envoient des SMS quotidiennement. Le canal dominant y est le SMS et le RCS.

Votre grille AUD de 390 à 1 590 $ vend donc une base d'audience qui n'existe qu'au tiers. Deux options :

- **Ajouter un canal SMS/RCS** pour l'Australie — ce qui change votre produit, votre structure de coût variable et votre argumentaire de vente. Ce n'est pas une adaptation, c'est une seconde ligne de produit.
- **Reporter l'Australie** et concentrer l'énergie sur Golfe et Suisse, où votre thèse tient sans réécriture.

La seconde option est la bonne à ce stade. Vous n'avez pas les moyens de construire deux produits en parallèle.

---

## 6. Verticales cibles

### Les cinq critères qui prédisent le ROI

Une verticale fonctionne quand elle coche ces cinq cases : un cycle de rachat naturel entre 3 et 12 mois, un panier supérieur à 100 €, une base téléphonique déjà constituée, un patron qui décide seul, et une capacité périssable — un créneau vide ne se rattrape jamais.

### France et Suisse

| Verticale | Cycle | Pourquoi |
|---|---|---|
| **Médecine esthétique, dermato** | 4–6 mois | La meilleure du lot. Panier 400–800, récurrence naturelle, clientèle réactive |
| **Cliniques dentaires** | 6 mois | Rappel détartrage automatique, paniers élevés, surtout en Suisse |
| **Garages, centres pneus** | 6 mois | Le changement été/hiver donne deux rappels par an quasi automatiques |
| **Vétérinaires** | 6–12 mois | Rappels vaccins et vermifuge, taux de réponse exceptionnel |
| **Opticiens, audioprothésistes** | 24 mois | Panier 800 €+, échéance de renouvellement claire |
| **Physiothérapie, kiné** | variable | Séries de séances interrompues = base dormante importante |
| **Instituts de beauté** | 4–8 semaines | Fréquence élevée, panier plus faible |

### Golfe

| Verticale | Pourquoi |
|---|---|
| **Cliniques esthétiques et derma** | En tête, de très loin. Paniers énormes, WhatsApp = canal de prise de RDV |
| **Dentaire (implants, aligneurs)** | Traitements longs, forte valeur, suivi naturel |
| **Salons féminins et spas** | Segmentation par genre **obligatoire** dans les campagnes |
| **Maintenance climatisation** | Deux entretiens par an, non négociable dans le Golfe |
| **Car detailing, tinting, garages premium** | Récurrence forte, clientèle solvable |
| **Immobilier** | WhatsApp *est* le CRM des agents locaux |
| **Fitness et coaching personnel** | Churn élevé, base dormante massive |
| **Cliniques de fertilité** | Cycles longs, valeur très élevée, sensibilité maximale |

À éviter : tout ce qui touche au conseil financier sans licence locale.

### Sur vos verticales actuelles

Les pompes funèbres sont l'intrus de votre liste. Zéro récurrence, fréquence proche de zéro par contact, et une sensibilité qui rend l'automatisation périlleuse. Si vous gardez la page, repositionnez-la sur la **marbrerie et l'entretien de sépulture**, qui ont un cycle annuel réel.

Dentistes, ostéopathes, paysagistes et piscinistes tiennent. Sages-femmes : cycle très long et forte sensibilité, à surveiller.

---

## 7. Architecture IA

### Le calcul, avant le débat

Une conversation type de dix tours représente environ 40 000 tokens d'entrée (prompt métier plus historique) et 800 tokens de sortie. Aux tarifs publiés — Haiku 4.5 à 1 $/5 $ par million, Sonnet 5 à 3 $/15 $ avec un tarif d'introduction à 2 $/10 $ jusqu'au 31 août 2026 — et avec le prompt caching activé :

| | Coût / conversation | 200 conv./mois | 1 000 conv./mois |
|---|---|---|---|
| Haiku 4.5 | ~0,02 $ | 3,40 $ | 17 $ |
| Sonnet 5 | ~0,05 $ | 10,20 $ | 51 $ |
| **Écart** | 0,03 $ | **7 $** | **34 $** |

Sept dollars d'écart sur un abonnement à 249 €. Moins de 3 % du revenu.

**L'argument coût n'existe pas à votre niveau de prix.** Votre coût variable dominant, ce sont les templates marketing Meta, pas l'inférence. Optimiser le modèle pour économiser 7 $ pendant qu'une conversation ratée vous coûte un client à 249 €/mois est le mauvais arbitrage.

### L'architecture recommandée

**Sonnet 5 sur le chemin conversationnel** — ton de voix, gestion d'objections, questions de tarif, et surtout tout ce qui est en arabe. C'est votre produit, il ne se dégrade pas.

**Haiku 4.5 sur tout le reste**, où il est excellent et cinq fois moins cher : classification d'intention, routage, détection d'escalade, extraction d'entités (nom, date, téléphone, véhicule), détection des mots-clés d'opt-out, résumés de conversation pour le rapport mensuel.

### Trois réglages qui comptent plus que le choix du modèle

**Prompt caching.** Le levier principal. Votre prompt métier — ton de voix, prestations, tarifs, FAQ du client — est identique à chaque tour et réutilisé sur des centaines de conversations. Le cache réduit le coût d'entrée jusqu'à 90 %. Piège classique : si le contexte est interpolé avec des valeurs variables (horodatage, nom du contact, salutation dynamique), le préfixe change à chaque appel et le cache ne prend jamais.

**API Batch, 50 % moins cher.** À utiliser pour les rapports mensuels, la pré-génération de campagnes, les résumés de fin de journée et l'audit de base à l'onboarding. Jamais sur le chemin d'une réponse client en direct.

**Pas de raisonnement étendu sur le conversationnel.** Vous promettez une réponse en 4 secondes en page d'accueil. Ici, la latence prime sur la sophistication.

### Le test bloquant avant le Golfe

C'est en arabe que l'écart entre modèles se voit vraiment. Le dialecte khaliji, le code-switching arabe/anglais et l'arabizi — l'arabe écrit en caractères latins avec des chiffres — sont exactement le type de tâche où un modèle rapide décroche.

Ne vendez pas un plan à 1 190 $ sans avoir fait tourner l'évaluation décrite au prompt 10. Le risque produit numéro un n'est pas la maladresse de ton : c'est un modèle qui invente un tarif, un créneau ou une prestation. Tolérance zéro.

---

## 8. Conformité

| Marché | Régime | Points d'attention |
|---|---|---|
| France / UE | RGPD | Opt-in explicite, campagne de re-consentement avant tout envoi sur base existante |
| Suisse | nLPD + art. 3 LCD | Opt-in obligatoire pour la publicité de masse |
| Arabie saoudite | PDPL / SDAIA | Résidence des données, registre commercial local pour la vérification Meta |
| Koweït | DPPR / CITRA | Cadre proche, vérification locale requise |
| Australie | Spam Act 2003, Privacy Act | Consentement, désabonnement fonctionnel, identification de l'expéditeur, amendes ACMA sévères |

**Trois règles transverses :**

La détection d'opt-out doit fonctionner en français, anglais et arabe, y compris en arabizi et dans les variantes orthographiques. Elle court-circuite le pipeline **avant** tout appel au modèle — jamais confiée au jugement du LLM.

Aucun message ne part sans preuve d'opt-in horodatée et traçable. Si ce n'est pas le cas aujourd'hui, c'est le correctif prioritaire absolu.

Vous touchez à des données de santé chez les dentistes, ostéopathes et cliniques. Vérifiez qu'aucune conversation n'est loggée en clair là où elle ne devrait pas l'être.

---

## 9. Runbook Claude Code

Prompts à coller **un par un**, dans l'ordre. Chacun est autonome. Relisez le diff avant de valider.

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

- Ce qu'est Fluxairum en 3 lignes : IA générative sur WhatsApp Business API officielle pour PME, réactivation de bases clients dormantes, marchés FR / CH / Golfe (KSA-KWT-UAE).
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

Structure attendue par marché : code marché, devise, symbole, position du symbole, séparateur de milliers, mention fiscale (HT / excl. GST / VAT-exclusive), et pour chacun des 3 plans : id, nom, prix mensuel, frais de setup, plafond de contacts, liste de features (clés i18n, pas du texte en dur), flag "recommandé", flag "quoteOnly", et un champ optionnel "equivalents" pour les monnaies locales affichées à titre indicatif.

Marchés et valeurs :

- EU : EUR, HT, setup 0 → 249 / 490 / 990
- CH : CHF, HT, setup 0 → 290 / 590 / 1190
- AU : AUD, excl. GST, setup 0 → 390 / 790 / 1590  [marché non lancé, garde-le désactivé par un flag]
- GULF : USD, setup 1500 / 1500 / 3000 → 290 / 590 / 1190
  equivalents : SAR 1090 / 2210 / 4460 · KWD 90 / 183 / 369 · AED 1065 / 2165 / 4370

Contacts pour les 3 plans, tous marchés : 500 / 2500 / 5000+.

Enterprise est `quoteOnly: true` sur TOUS les marchés : le prix s'affiche « dès 990 € » / « dès 1 190 CHF », jamais comme un montant ferme, et le CTA pointe vers le devis et non vers le paiement.

Ajoute par marché une option annuelle : 10 mois payés pour 12. Calculée depuis le prix mensuel de la config, pas saisie en dur, et affichée avec le montant économisé.

Ajoute un champ `legacyPricing` documentant l'ancienne grille EUR (169 / 299 / 549) avec une date de bascule : les clients existants sont grandfathered 12 mois. Si le repo contient une logique de facturation ou d'affichage côté espace client, assure-toi qu'un client existant continue de voir SON tarif et non le tarif public.

Ajoute en haut du fichier un commentaire bloc rappelant les taux de référence utilisés pour fixer les équivalents (KWD 0,310 · SAR peg 3,75 · AED peg 3,6725 · EUR/CHF 0,925) avec la date, pour qu'on sache quand les revérifier.

Ensuite : remplace chaque prix en dur trouvé au prompt 0 par une lecture de cette config, y compris les options du <select> du formulaire de contact et le simulateur ROI. Ajoute un test qui échoue si un littéral numérique ressemblant à un prix réapparaît dans les composants.
```

### Prompt 3 — Détection de marché et garde-fou anti-arbitrage

```
Implémente la sélection de marché. Contexte critique : la Suisse romande et la France partagent la langue. Un prospect genevois qui voit la grille française annule la vente, et inversement. Le geo-gating doit être propre.

Comportement attendu :
1. À la première visite, détecte le pays via l'edge (Netlify a un header de géolocalisation — vérifie lequel dans la doc plutôt que de le deviner) et sélectionne le marché par défaut : CH → CH, SA/KW/AE/QA/BH/OM → GULF, tout le reste → EU.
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
4. Pour le marché GULF, amortis le setup sur 12 mois dans le calcul et affiche-le comme une ligne distincte. Ne le cache pas.
5. Si le ROI calculé est négatif ou inférieur à 1, n'affiche pas un multiplicateur ridicule : affiche un message honnête invitant à ajuster les paramètres ou à nous parler. Un simulateur qui promet toujours un ROI positif ne convainc personne et nous expose.
6. Change la métrique mise en avant. Le multiplicateur de ROI passe en secondaire ; l'indicateur principal devient le SEUIL DE RENTABILITÉ, formulé ainsi : « X clients réactivés couvrent votre abonnement » où X = prix du plan ÷ valeur moyenne d'une visite, arrondi au supérieur. Ajoute en dessous ce que représente 1 client réactivé en pourcentage de l'abonnement.

Garde le compteur "coût de l'inaction" cohérent avec la devise active.
```

### Prompt 5 — SEO, hreflang et données structurées

```
Aligne le SEO sur la nouvelle structure multi-marchés.

1. Génère du JSON-LD Product/Offer valide, une Offer par plan et par marché, avec priceCurrency correct, price, et areaServed. Vérifie avec le validateur de schéma que rien ne casse. Ne publie pas d'Offer pour un marché désactivé ni pour un plan quoteOnly.
2. Mets en place les balises hreflang correctes pour les variantes linguistiques et régionales, avec un x-default. Vérifie la réciprocité de chaque paire — un hreflang non réciproque est ignoré par Google.
3. Vérifie qu'aucune meta description ni titre ne contient un prix en dur. S'il y en a, retire-les plutôt que de les templatiser : un prix dans une meta description se périme et nuit au taux de clic.
4. Vérifie que la version anglaise n'est pas une traduction partielle qui laisse des blocs en français. Liste les clés manquantes.

Rends-moi la liste des URLs affectées et ce que tu as changé sur chacune.
```

### Prompt 6 — Setup Golfe et présentation

```
Sur le marché GULF uniquement, le setup n'est pas facultatif et ne doit pas être présenté comme un péage.

1. Affiche-le sur les cartes tarifaires sous le libellé (clé i18n) "Arabic AI Training & Compliance Onboarding — one-time", pas "setup fee".
2. Ajoute sous le prix une puce listant ce que ça couvre : entraînement de l'IA au dialecte du Golfe, vérification Meta Business avec le registre commercial local, mise en conformité PDPL/DPPR, onboarding bilingue arabe/anglais.
3. Sur tous les autres marchés, conserve et mets en valeur la mention "0 setup, sans engagement". Vérifie que le composant n'affiche pas une ligne setup vide ou "0" disgracieuse quand le montant est nul : la ligne doit disparaître.
4. Mets à jour le comparatif "agence équivalente" pour qu'il utilise des montants crédibles dans la devise du marché courant, définis dans pricing.js.

Contrôle enfin que le formulaire de contact et le lien wa.me Enterprise transmettent bien le marché et le plan sélectionnés dans leur payload.
```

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

### Prompt 10 — Harnais d'évaluation arabe *(bloquant avant le Golfe)*

```
Construis un harnais d'évaluation pour valider la qualité conversationnelle en arabe avant qu'on ouvre le marché du Golfe. C'est bloquant : je ne vends pas sans ces résultats.

1. Crée un jeu de 40 à 60 conversations de test réalistes, en dialecte du Golfe (khaliji), pas en arabe standard moderne — un client n'écrit pas comme un journal télévisé. Couvre : prise de rendez-vous, question de prix, objection, annulation, réclamation, demande hors périmètre nécessitant une escalade, et opt-out.
2. Inclus au moins 30 % de cas en code-switching arabe/anglais dans la même phrase, et des cas en arabizi (arabe écrit en caractères latins avec chiffres). C'est extrêmement courant au Koweït et en Arabie et c'est là que les modèles décrochent.
3. Fais tourner chaque cas sur Haiku 4.5 et sur Sonnet 5, en aveugle.
4. Note chaque réponse sur : correction dialectale, justesse du registre (formules de politesse, mention du genre), exactitude factuelle par rapport au contexte métier fourni, et détection correcte des cas à escalader.
5. Signale spécifiquement les cas où un modèle a inventé un tarif, un créneau ou une prestation. Zéro tolérance : c'est le risque produit numéro un.

Rends-moi un tableau comparatif et une recommandation chiffrée. Si l'écart Haiku/Sonnet est faible sur ces tests, je veux le savoir — ça change mon architecture.
```

### Prompt 11 — Garde-fous de conformité

```
Audite et durcis la couche conformité des bots. On opère sur plusieurs régimes réglementaires distincts et l'erreur ici coûte plus cher qu'un client perdu.

1. Détection d'opt-out : vérifie qu'elle fonctionne en français, anglais ET arabe (y compris arabizi et variantes orthographiques). Un STOP non détecté est une infraction. Elle doit court-circuiter tout le pipeline avant tout appel au modèle — jamais confiée au jugement du LLM.
2. Registre de consentement : vérifie qu'aucun message ne peut partir vers un contact sans preuve d'opt-in horodatée et traçable. Si ce n'est pas le cas aujourd'hui, c'est le correctif prioritaire.
3. Ajoute par marché les contraintes de fenêtre d'envoi : pas d'envoi le vendredi matin dans le Golfe, respect des heures ouvrables locales partout.
4. Vérifie que chaque message sortant identifie clairement l'expéditeur et contient un mécanisme de désabonnement fonctionnel.
5. Vérifie qu'aucune donnée de conversation client n'est loggée en clair là où elle ne devrait pas — on touche à des données de santé chez les dentistes et les ostéopathes.

Rends-moi un rapport de conformité par marché avec un statut par point, et ouvre les correctifs par ordre de gravité.
```

---

## 10. Séquencement

**Semaine 1 — Cohérence tarifaire.** Prompts 0, 1, 2, 3. L'écart France/Suisse est votre exposition la plus immédiate. En parallèle, arrêtez la date de bascule et préparez le message de relance du pipeline dormant.

**Semaine 2 — Finition du site.** Prompts 4, 5, 6. Le site devient cohérent et vous pouvez pousser du trafic dessus sans vous contredire.

**En parallèle, sans dépendance — Qualité IA.** Prompts 7, 8, 9. Gain de qualité immédiat, coût quasi inchangé, aucun impact sur le site.

**Avant toute vente au Golfe — Bloquant.** Prompts 10 et 11. Le prompt 10 est le seul du lot qui peut vous dire d'arrêter. Ne vendez pas un plan à 1 190 $ sans ses résultats.

**Australie.** Rien à coder tant que la question du canal n'est pas tranchée. La grille AUD reste dans la config, désactivée par un flag.

---

## 11. Chiffres de référence

Relevés le 27 juillet 2026. À revérifier avant toute publication de prix.

| Paire | Taux | Nature |
|---|---|---|
| USD/KWD | 0,310 | Flottant surveillé — à revérifier trimestriellement |
| USD/SAR | 3,75 | Peg fixe |
| USD/AED | 3,6725 | Peg fixe |
| EUR/CHF | 0,925 | Flottant — à revérifier trimestriellement |

**Tarifs modèles** (par million de tokens, entrée/sortie) : Haiku 4.5 à 1 $/5 $ · Sonnet 5 à 2 $/10 $ jusqu'au 31 août 2026, puis 3 $/15 $. Prompt caching jusqu'à −90 % sur l'entrée, API Batch −50 %.

**Sources marché** : pénétration WhatsApp en Australie — eMarketer via Statista, et Sinch MessageMedia pour le décompte d'utilisateurs actifs. Pénétration Golfe et MENA — Infobip et Chatarmin. Ces données évoluent ; revérifiez avant d'en faire un argument de vente public.

---

*Document de travail interne. Les points fiscaux et juridiques mentionnés (seuils auto-entrepreneur, régimes de protection des données) nécessitent la validation d'un comptable et d'un conseil juridique local avant mise en œuvre.*
