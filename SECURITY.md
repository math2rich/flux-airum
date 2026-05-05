# Sécurité Fluxairum

## Principes

1. Jamais de clés API côté client (sauf anon key Supabase protégée par RLS)
2. Toujours valider les inputs utilisateur
3. Utiliser HTTPS uniquement
4. Headers de sécurité configurés dans netlify.toml
5. Toutes les fonctions admin exigent un token Supabase valide

## Architecture de sécurité

### Authentification
- Supabase Auth gère la session utilisateur
- Le token JWT est envoyé dans l'header `Authorization: Bearer <token>`
- Les Netlify Functions vérifient le token via `supabase.auth.getUser(token)`
- L'accès admin vérifie `user.email === process.env.ADMIN_EMAIL`

### Clés exposées (intentionnel)
- **Supabase anon key** : Conçue pour être publique. Protégée par Row Level Security (RLS) sur Supabase.
- **Facebook App ID** : Requis par le SDK Meta côté client. Non sensible.

### Clés à ne jamais exposer
- `SUPABASE_SERVICE_ROLE_KEY` — bypass total RLS, uniquement dans les Functions
- `META_APP_SECRET` — uniquement dans les Functions
- `ANTHROPIC_API_KEY` — uniquement dans les Functions

## En cas de fuite de clé

### Clé Supabase SERVICE_ROLE
1. Dashboard Supabase → Settings → API → Régénérer la clé
2. Mettre à jour dans Netlify env vars
3. Redéployer

### Clé Anthropic
1. console.anthropic.com → API Keys → Révoquer immédiatement
2. Générer une nouvelle clé
3. Mettre à jour dans Netlify env vars
4. Redéployer

### Token Meta/WhatsApp
1. developers.facebook.com → Apps → Révoquer le token
2. Générer un nouveau token système permanent
3. Mettre à jour dans Supabase (table `clients`) et Netlify env vars

## Contact sécurité

contact@fluxairum.com
