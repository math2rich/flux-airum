const { createClient } = require('@supabase/supabase-js');
const ws = require('ws');

/* ── CONFIG ────────────────────────────────────────────── */
const SUPA_URL      = process.env.SUPABASE_URL      || 'https://vhmegqcazxdvobutmnit.supabase.co';
const SUPA_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZobWVncWNhenhkdm9idXRtbml0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM2NTYzNjEsImV4cCI6MjA4OTIzMjM2MX0.NgyAVWlqT_pkui4m5GO1Zz0_yNBgjKmgYTO0qogk-ZQ';
const ALLOWED_ORIGINS = ['https://www.fluxairum.com', 'https://fluxairum.com'];
const MAX_MESSAGES    = 30;          // garde-fou : on tronque l'historique côté serveur
const MAX_CONTENT_LEN = 2000;        // garde-fou : longueur max d'un message

/* ── CORS (restreint au domaine prod) ─────────────────── */
function corsHeaders(originHeader) {
  const allowed = ALLOWED_ORIGINS.includes(originHeader) ? originHeader : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
    'Content-Type': 'application/json',
  };
}

const json = (statusCode, headers, payload) => ({
  statusCode,
  headers,
  body: JSON.stringify(payload),
});

/* ── HANDLER ──────────────────────────────────────────── */
exports.handler = async (event) => {
  const origin  = event.headers.origin || event.headers.Origin || '';
  const headers = corsHeaders(origin);

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'POST')    return json(405, headers, { error: 'method_not_allowed' });

  // 1. JWT obligatoire
  const authHeader = event.headers.authorization || event.headers.Authorization || '';
  const jwt = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  if (!jwt) return json(401, headers, { error: 'missing_auth' });

  // 2. Body
  let body;
  try { body = JSON.parse(event.body); }
  catch { return json(400, headers, { error: 'invalid_json' }); }

  const { messages, slug } = body;
  if (!Array.isArray(messages) || messages.length === 0) return json(400, headers, { error: 'messages_required' });
  if (typeof slug !== 'string' || !slug.trim())          return json(400, headers, { error: 'slug_required' });

  // 3. Client Supabase avec JWT injecté → RLS appliquée
  const sb = createClient(SUPA_URL, SUPA_ANON_KEY, {
    global:   { headers: { Authorization: `Bearer ${jwt}` } },
    auth:     { persistSession: false, autoRefreshToken: false },
    realtime: { transport: ws },
  });

  // 4. Validation du JWT (renvoie 401 si expiré/invalide)
  const { data: { user }, error: authErr } = await sb.auth.getUser(jwt);
  if (authErr || !user) return json(401, headers, { error: 'invalid_token' });

  // 5. Fetch bot — RLS bloque automatiquement si user n'est pas owner ou admin
  const { data: bot, error: botErr } = await sb
    .from('bots')
    .select('*')
    .eq('slug', slug.trim())
    .eq('active', true)
    .single();

  if (botErr || !bot) {
    // 404 vs 403 indistingués : on évite de leak l'existence du bot
    return json(403, headers, { error: 'bot_forbidden_or_not_found' });
  }

  // 6. Construction du system prompt CÔTÉ SERVEUR (le client ne contrôle plus rien)
  const ctas = [];
  if (bot.cta_phone)    ctas.push('téléphone');
  if (bot.cta_url)      ctas.push('url rendez-vous');
  if (bot.cta_whatsapp) ctas.push('whatsapp');
  if (bot.cta_address)  ctas.push('adresse');

  const systemPrompt = (bot.system_prompt && typeof bot.system_prompt === 'string' && bot.system_prompt.trim())
    ? bot.system_prompt
    : `Tu es l'assistant virtuel de "${bot.biz_name}", un ${bot.sector}.
Ton style : ${bot.tone}. Réponds en français.
Infos business : ${bot.biz_info}
CTA disponibles : ${ctas.join(', ') || 'aucun'}
Après 1-3 échanges quand le client est prêt, insère [SHOW_CTA] sur une ligne seule dans ta réponse.
Ne te présente jamais comme une IA.`;

  // 7. Sanitize + tronque l'historique reçu
  const sanitized = messages
    .slice(-MAX_MESSAGES)
    .map(m => ({
      role:    m && m.role === 'assistant' ? 'assistant' : 'user',
      content: typeof (m && m.content) === 'string' ? m.content.slice(0, MAX_CONTENT_LEN) : '',
    }))
    .filter(m => m.content);

  if (sanitized.length === 0) return json(400, headers, { error: 'empty_messages' });

  // 8. Appel Anthropic
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return json(500, headers, { error: 'misconfigured' });

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type':      'application/json',
        'x-api-key':         apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model:      'claude-haiku-4-5-20251001',
        max_tokens: 350,
        system:     systemPrompt,
        messages:   sanitized,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('Anthropic error:', res.status, errText);
      return json(502, headers, { error: 'ai_service_error' });
    }

    const data = await res.json();
    const text = data.content?.[0]?.text || '';
    return json(200, headers, { text });

  } catch (err) {
    console.error('chat.js error:', err);
    return json(500, headers, { error: 'internal_error' });
  }
};
