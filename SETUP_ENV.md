# Configuration des variables d'environnement Netlify

Aller sur : https://app.netlify.com/sites/[SITE_NAME]/settings/env

## Variables requises

| Variable | Description | Exemple |
|---|---|---|
| `SUPABASE_URL` | URL du projet Supabase | `https://xxxx.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Clé service Supabase (jamais côté client) | `eyJhbG...` |
| `META_APP_ID` | ID de l'application Meta/Facebook | `21547...` |
| `META_APP_SECRET` | Secret de l'application Meta | `abc123...` |
| `META_REDIRECT_URI` | URI de redirection OAuth Meta | `https://fluxairum.com/login.html` |
| `VERIFY_TOKEN` | Token de vérification webhook Meta | Chaîne aléatoire |
| `WHATSAPP_TOKEN` | Token d'accès WhatsApp permanent | `EAAb...` |
| `ADMIN_EMAIL` | Email de l'administrateur | `contact@fluxairum.com` |
| `SITE_URL` | URL du site en production | `https://fluxairum.com` |
| `ANTHROPIC_API_KEY` | Clé API Anthropic (si usage IA) | `sk-ant-...` |

## Ne JAMAIS commiter ces valeurs dans le code !

Utiliser les variables d'environnement Netlify côté serveur (Netlify Functions).
