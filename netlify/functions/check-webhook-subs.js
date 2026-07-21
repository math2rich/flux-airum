// netlify/functions/check-webhook-subs.js
// Scheduled function — tourne 1x/jour, vérifie que chaque client connecté
// est toujours réellement abonné aux webhooks de son WABA sur Meta.
// Contexte : un bug (voir webhook.js) faisait échouer cet abonnement
// silencieusement à la connexion — Meta n'a aucune raison de nous prévenir
// si un abonnement se casse plus tard (token régénéré, WABA modifié...),
// donc sans ce contrôle le seul signal est "un client se plaint de ne plus
// recevoir de messages". Résultat stocké sur clients.webhook_ok /
// webhook_checked_at, lu par admin.html pour afficher un bandeau d'alerte.
//
// Config dans netlify.toml :
//   [functions."check-webhook-subs"]
//   schedule = "0 6 * * *"   ← 8h Paris

const axios = require('axios');

function sbHeaders(extra = {}) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

const SB = () => process.env.SUPABASE_URL + '/rest/v1';

async function sbGet(table, qs) {
  try {
    const { data } = await axios.get(`${SB()}/${table}?${qs}`, { headers: sbHeaders() });
    return Array.isArray(data) ? data : (data ? [data] : []);
  } catch (e) {
    console.error('sbGet error:', e.response?.data || e.message);
    return [];
  }
}

async function sbUpdate(table, qs, payload) {
  try {
    await axios.patch(`${SB()}/${table}?${qs}`, payload, {
      headers: sbHeaders({ Prefer: 'return=minimal' }),
    });
  } catch (e) {
    console.error('sbUpdate error:', e.response?.data || e.message);
  }
}

async function isSubscribed(wabaId, accessToken) {
  const res = await axios.get(
    `https://graph.facebook.com/v20.0/${wabaId}/subscribed_apps`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const apps = res.data?.data || [];
  const appId = process.env.META_APP_ID;
  // Sans META_APP_ID configuré on ne peut pas distinguer notre app des
  // autres — on considère "ok" dès qu'au moins une app est abonnée plutôt
  // que de spammer des faux positifs.
  return appId ? apps.some(a => a.whatsapp_business_api_data?.id === appId) : apps.length > 0;
}

exports.handler = async () => {
  console.log('[WEBHOOK-CHECK] start —', new Date().toISOString());

  const clients = await sbGet(
    'clients',
    'waba_id=not.is.null&access_token=not.is.null&select=id,business_name,waba_id,access_token&limit=1000'
  );

  console.log('[WEBHOOK-CHECK]', clients.length, 'client(s) connecté(s) à vérifier');

  let ok = 0, broken = 0;

  for (const client of clients) {
    let healthy = false;
    try {
      healthy = await isSubscribed(client.waba_id, client.access_token);
    } catch (e) {
      console.warn('[WEBHOOK-CHECK] ✗', client.business_name || client.id, '—', e.response?.data?.error?.message || e.message);
      healthy = false;
    }

    await sbUpdate(
      'clients',
      `id=eq.${client.id}`,
      { webhook_ok: healthy, webhook_checked_at: new Date().toISOString() }
    );

    if (healthy) { ok++; console.log('[WEBHOOK-CHECK] ✓', client.business_name || client.id); }
    else broken++;
  }

  console.log(`[WEBHOOK-CHECK] terminé — ${ok} ok, ${broken} cassé(s)`);
  return { statusCode: 200, body: JSON.stringify({ ok, broken, total: clients.length }) };
};
