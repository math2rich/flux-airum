const { createClient } = require('@supabase/supabase-js');
const ws = require('ws');

// Utilise la SERVICE_ROLE_KEY pour créer des users (jamais exposée côté client)
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { realtime: { transport: ws } }
);

const ALLOWED_ORIGIN = process.env.SITE_URL || 'https://fluxairum.com';
const headers = {
  'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'POST')   return { statusCode: 405, headers, body: 'Method Not Allowed' };

  try {
    // ── Vérifier que l'appelant est bien l'admin ──────────────────────────────
    const authHeader = event.headers.authorization || '';
    const token = authHeader.replace('Bearer ', '').trim();

    if (!token) {
      return { statusCode: 401, headers, body: JSON.stringify({ error: 'Non autorisé' }) };
    }

    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user || user.email !== process.env.ADMIN_EMAIL) {
      return { statusCode: 403, headers, body: JSON.stringify({ error: 'Accès refusé' }) };
    }

    const { name, email, password, phoneId, token: waToken } = JSON.parse(event.body);

    if (!name || !email || !password) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Champs manquants' }) };
    }

    // ── 1. Créer le compte Supabase Auth ──────────────────────────────────────
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true // confirmer directement sans email
    });

    if (authError) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: authError.message }) };
    }

    const userId = authData.user.id;

    // ── 2. Créer la ligne dans la table clients ───────────────────────────────
    const { error: clientError } = await supabase.from('clients').insert({
      user_id:         userId,
      business_name:   name,
      email:           email,
      phone_number_id: phoneId || null,
      access_token:    waToken || null,
      is_active:       true,
      created_at:      new Date().toISOString()
    });

    if (clientError) {
      // Rollback : supprimer le user Auth si l'insertion client échoue
      await supabase.auth.admin.deleteUser(userId);
      return { statusCode: 500, headers, body: JSON.stringify({ error: clientError.message }) };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, userId, email })
    };

  } catch (err) {
    console.error('admin-create-client error:', err.message);
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  }
};
