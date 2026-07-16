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
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'POST')   return { statusCode: 405, headers, body: 'Method Not Allowed' };

  const authHeader = event.headers.authorization || '';
  const token = authHeader.replace('Bearer ', '').trim();
  if (!token) {
    return { statusCode: 401, headers, body: JSON.stringify({ error: 'Non autorisé' }) };
  }
  const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
  if (authErr || !user) {
    return { statusCode: 403, headers, body: JSON.stringify({ error: 'Accès refusé' }) };
  }

  try {
    const { to, templateName, language, bodyParams } = JSON.parse(event.body);
    if (!to || !templateName || !language) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Paramètres manquants' }) };
    }

    // Le client est retrouvé via l'utilisateur authentifié, jamais via un
    // clientId fourni par le front (évite d'envoyer un template au nom
    // d'un autre client).
    let { data: client, error: clientErr } = await supabase
      .from('clients')
      .select('id, phone_number_id, access_token')
      .eq('user_id', user.id)
      .maybeSingle();

    // Repli : certaines lignes clients (créées via l'Embedded Signup avant
    // qu'un compte Supabase Auth existe) n'ont pas user_id renseigné.
    if (!client && !clientErr && user.email) {
      const fallback = await supabase.from('clients').select('id, phone_number_id, access_token').ilike('email', user.email).maybeSingle();
      client = fallback.data;
      clientErr = fallback.error;
      if (client) await supabase.from('clients').update({ user_id: user.id }).eq('id', client.id);
    }

    if (clientErr || !client) {
      console.error('[send-template] Client introuvable — user_id:', user.id, 'email:', user.email, clientErr?.message || '');
      return { statusCode: 404, headers, body: JSON.stringify({ error: 'Client introuvable' }) };
    }
    if (!client.access_token || !client.phone_number_id) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Compte WhatsApp non connecté' }) };
    }

    const components = (bodyParams && bodyParams.length > 0)
      ? [{ type: 'body', parameters: bodyParams.map(p => ({ type: 'text', text: String(p) })) }]
      : [];

    let waMessageId = null;
    try {
      const waRes = await axios.post(
        `https://graph.facebook.com/v21.0/${client.phone_number_id}/messages`,
        {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to,
          type: 'template',
          template: {
            name: templateName,
            language: { code: language },
            components
          }
        },
        { headers: { Authorization: `Bearer ${client.access_token}` } }
      );
      waMessageId = waRes.data?.messages?.[0]?.id ?? null;
    } catch (waErr) {
      console.error('WhatsApp template send error:', waErr.response?.data || waErr.message);
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "Échec d'envoi du template", details: waErr.response?.data })
      };
    }

    const summary = `[Template] ${templateName}` + (bodyParams?.length ? ' — ' + bodyParams.join(' / ') : '');
    const { error: insertError } = await supabase.from('messages').insert({
      client_id:      client.id,
      customer_phone: to,
      direction:      'outbound',
      content:        summary,
      wa_message_id:  waMessageId,
      is_read:        false
    });

    if (insertError) {
      console.error('Supabase insert error:', insertError.message);
      return { statusCode: 500, headers, body: JSON.stringify({ error: insertError.message }) };
    }

    return { statusCode: 200, headers, body: JSON.stringify({ success: true, messageId: waMessageId }) };

  } catch (err) {
    console.error('send-template critical error:', err.message);
    return { statusCode: 500, headers, body: JSON.stringify({ error: 'Erreur interne' }) };
  }
};
