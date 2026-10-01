# Construire le site

Le site est du HTML statique généré à partir de `src/`. Les fichiers HTML à la racine,
`sitemap.xml`, `robots.txt`, `netlify.toml` et `site.webmanifest` sont générés :
on modifie `src/`, jamais ces fichiers directement.

```
node tools/build.mjs     # génère les pages et vérifie les règles SEO
python tools/og.py       # régénère les images de partage et les icônes (Pillow)
```

Relancer `node tools/build.mjs` après `og.py` si de nouvelles pages ont été ajoutées.

## Où modifier quoi

| Fichier | Contenu |
|---|---|
| `src/site.mjs` | Téléphone, mail, liens, menu, pied de page |
| `src/pages/*.mjs` | Une page = un fichier : title, description, mot clé, contenu |
| `src/trade.mjs` | Gabarit des pages « Relance de devis pour [métier] » |
| `src/components.mjs` | Modèles à copier, simulations, encadrés |
| `src/layout.mjs` | En-tête, pied de page, formulaire, JSON-LD |
| `src/styles.css` | Feuille de style (minifiée et intégrée à chaque page) |
| `src/redirects.mjs` | Redirections des anciennes URL (301 / 410) |

## Contrôles faits à chaque build

Title de 50 à 60 caractères et description de 140 à 155, uniques ; un seul H1 ;
hiérarchie H2/H3 ; liens internes et ancres existants ; images avec alt et dimensions ;
pas d'ancre « cliquez ici » ; pas de FAQPage ni HowTo ; JSON-LD valide ;
SMS de moins de 160 caractères une fois remplis, sans caractère qui ferait passer
l'envoi en Unicode (ê, ô, ç, apostrophe courbe…). Le build s'arrête en erreur sinon.

## Règles de contenu

Pas de faux témoignage ni de chiffre de résultat inventé ; les exemples sont des
« simulations ». Demande d'avis à tous les clients. Règles juridiques uniquement si
vérifiées sur service-public.fr ou Légifrance, avec la source citée.
