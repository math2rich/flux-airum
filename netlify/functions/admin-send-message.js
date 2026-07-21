const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');
const ws = require('ws');

// Variante admin de send-message.js : permet à l'équipe Fluxairum de
// répondre à une conversation WhatsApp au nom de N'IMPORTE QUEL client
// (clientId explicite), pour le support et la gestion des conversations
// depuis l'admin. Gardé séparé de send-message.js pour ne pas réintroduire
// la faille corrigée là-bas (un client ne doit jamais pouvoir choisir un
// clientId arbitraire) — ici l'appelant doit être un email admin vérifié.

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
    const { clientId, to, text, mediaType, quotedText } = JSON.parse(event.body);

    if (!clientId || !to || !text) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Paramètres manquants' }) };
    }

    const { data: client, error: clientError } = await supabase
      .from('clients')
      .select('*')
      .eq('id', clientId)
      .maybeSingle();

    if (clientError || !client) {
      return { statusCode: 404, headers, body: JSON.stringify({ error: 'Client introuvable' }) };
    }

    if (!client.access_token || !client.phone_number_id) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'WhatsApp non connecté pour ce client' }) };
    }

    let isMedia = false;
    let detectedMediaType = null;

    if (mediaType === 'image')    { isMedia = true; detectedMediaType = 'image'; }
    else if (mediaType === 'document') { isMedia = true; detectedMediaType = 'document'; }
    else if (mediaType === 'audio')    { isMedia = true; detectedMediaType = 'audio'; }
    else {
      let isUrl = false;
      try { new URL(text); isUrl = true; } catch { /* not a URL */ }
      if (isUrl) {
        const urlPath = text.split('?')[0];
        if (/\.(jpg|jpeg|png|gif|webp)$/i.test(urlPath))                       { isMedia = true; detectedMediaType = 'image'; }
        else if (/\.(pdf|doc|docx|xls|xlsx|zip|csv|ppt|pptx)$/i.test(urlPath)) { isMedia = true; detectedMediaType = 'document'; }
        else if (/\.(ogg|oga|mp3|m4a|aac|wav|opus)$/i.test(urlPath))           { isMedia = true; detectedMediaType = 'audio'; }
      }
    }

    const waPayload = { messaging_product: 'whatsapp', recipient_type: 'individual', to };

    if (detectedMediaType === 'image') {
      waPayload.type = 'image'; waPayload.image = { link: text };
    } else if (detectedMediaType === 'document') {
      const urlParts = text.split('?')[0].split('/');
      const filename = decodeURIComponent(urlParts[urlParts.length - 1]) || 'Document';
      waPayload.type = 'document'; waPayload.document = { link: text, filename };
    } else if (detectedMediaType === 'audio') {
      waPayload.type = 'audio'; waPayload.audio = { link: text };
    } else {
      waPayload.type = 'text'; waPayload.text = { body: text };
    }

    let waMessageId = null;
    try {
      const waRes = await axios.post(
        `https://graph.facebook.com/v21.0/${client.phone_number_id}/messages`,
        waPayload,
        { headers: { Authorization: `Bearer ${client.access_token}` } }
      );
      waMessageId = waRes.data?.messages?.[0]?.id ?? null;
    } catch (waErr) {
      console.error('[admin-send-message] WhatsApp API error:', waErr.response?.data || waErr.message);
      return { statusCode: 400, headers, body: JSON.stringify({ error: "Échec d'envoi WhatsApp", details: waErr.response?.data }) };
    }

    const { error: insertError } = await supabase.from('messages').insert({
      client_id:      clientId,
      customer_phone: to,
      direction:      'outbound',
      content:        isMedia ? '' : text,
      media_url:      isMedia ? text : null,
      media_type:     detectedMediaType,
      wa_message_id:  waMessageId,
      is_read:        false
    });

    if (insertError) {
      console.error('[admin-send-message] Supabase insert error:', insertError.message);
      return { statusCode: 500, headers, body: JSON.stringify({ error: insertError.message }) };
    }

    return { statusCode: 200, headers, body: JSON.stringify({ success: true, messageId: waMessageId }) };

  } catch (err) {
    console.error('[admin-send-message] Critical error:', err.message);
    return { statusCode: 500, headers, body: JSON.stringify({ error: 'Erreur interne' }) };
  }
};
