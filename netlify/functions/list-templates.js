const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');
const ws = require('ws');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { realtime: { transport: ws } }
);

const ALLOWED_ORIGIN = process.env.SITE_URL || 'https://fluxairum.com';
const headers = {
  'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Content-Type': 'application/json',
};

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'GET')    return { statusCode: 405, headers, body: 'Method Not Allowed' };

  const authHeader = event.headers.authorization || '';
  const token = authHeader.replace('Bearer ', '').trim();
  if (!token) {
    return { statusCode: 401, headers, body: JSON.stringify({ error: 'Non autorisé' }) };
  }
  const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
  if (authErr || !user) {
    return { statusCode: 403, headers, body: JSON.stringify({ error: 'Accès refusé' }) };
  }

  // Le client est retrouvé via l'utilisateur authentifié — jamais via un
  // clientId fourni par le front, pour ne pas exposer les templates d'un
  // autre client.
  let { data: client, error: clientErr } = await supabase
    .from('clients')
    .select('waba_id, access_token')
    .eq('user_id', user.id)
    .maybeSingle();

  // Repli : certaines lignes clients (créées via l'Embedded Signup avant
  // qu'un compte Supabase Auth existe) n'ont pas user_id renseigné.
  if (!client && !clientErr && user.email) {
    const fallback = await supabase.from('clients').select('id, waba_id, access_token').ilike('email', user.email).maybeSingle();
    client = fallback.data;
    clientErr = fallback.error;
    if (client) await supabase.from('clients').update({ user_id: user.id }).eq('id', client.id);
  }

  if (clientErr || !client) {
    console.error('[list-templates] Client introuvable — user_id:', user.id, 'email:', user.email, clientErr?.message || '');
    return { statusCode: 404, headers, body: JSON.stringify({ error: 'Client introuvable' }) };
  }

  if (!client.waba_id || !client.access_token) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Compte WhatsApp non connecté' }) };
  }

  try {
    const res = await axios.get(`https://graph.facebook.com/v21.0/${client.waba_id}/message_templates`, {
      params: {
        fields: 'name,status,category,language,components',
        limit: 100,
        access_token: client.access_token
      }
    });

    const templates = (res.data?.data || []).filter(tpl => tpl.status === 'APPROVED');

    return { statusCode: 200, headers, body: JSON.stringify({ templates }) };
  } catch (err) {
    console.error('list-templates error:', err.response?.data || err.message);
    return {
      statusCode: 502,
      headers,
      body: JSON.stringify({ error: 'Impossible de récupérer les templates depuis Meta', details: err.response?.data })
    };
  }
};
