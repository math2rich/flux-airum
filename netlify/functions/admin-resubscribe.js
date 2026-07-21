const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');
const ws = require('ws');

// Réabonne un (ou tous les) client(s) aux webhooks de son WABA Meta.
// Nécessaire après le fix du bug qui postait sur phoneNumberId au lieu de
// wabaId (voir webhook.js) — cet endpoint permet de réparer les clients déjà
// connectés sans leur demander de refaire l'Embedded Signup, et sert
// d'outil de dépannage si un abonnement venait à expirer.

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

const ADMIN_EMAILS = ['contact@fluxairum.com', 'matdedu@gmail.com'];

async function resubscribeOne(client) {
  if (!client.waba_id || !client.access_token) {
    return { id: client.id, business_name: client.business_name, ok: false, error: 'waba_id ou access_token manquant' };
  }
  try {
    const res = await axios.post(
      `https://graph.facebook.com/v20.0/${client.waba_id}/subscribed_apps`,
      {},
      { headers: { Authorization: `Bearer ${client.access_token}` } }
    );
    return { id: client.id, business_name: client.business_name, waba_id: client.waba_id, ok: !!res.data?.success };
  } catch (err) {
    return { id: client.id, business_name: client.business_name, waba_id: client.waba_id, ok: false, error: err.response?.data?.error?.message || err.message };
  }
}

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'POST')   return { statusCode: 405, headers, body: 'Method Not Allowed' };

  const authHeader = event.headers.authorization || '';
  const token = authHeader.replace('Bearer ', '').trim();
  if (!token) return { statusCode: 401, headers, body: JSON.stringify({ error: 'Non autorisé' }) };

  const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
  const email = (user?.email || '').toLowerCase().trim();
  if (authErr || !user || !ADMIN_EMAILS.includes(email)) {
    return { statusCode: 403, headers, body: JSON.stringify({ error: 'Accès refusé' }) };
  }

  try {
    const { clientId } = JSON.parse(event.body || '{}');

    let query = supabase.from('clients').select('id, business_name, waba_id, access_token').not('waba_id', 'is', null);
    if (clientId) query = query.eq('id', clientId);

    const { data: clients, error } = await query;
    if (error) throw error;

    const results = [];
    for (const c of (clients || [])) {
      results.push(await resubscribeOne(c));
    }

    return { statusCode: 200, headers, body: JSON.stringify({ success: true, results }) };
  } catch (err) {
    console.error('admin-resubscribe error:', err.message);
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  }
};
