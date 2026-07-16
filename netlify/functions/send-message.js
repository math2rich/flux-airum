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

  // ── 0. Auth ───────────────────────────────────────────────────────────────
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
    // ── 1. Parse body ─────────────────────────────────────────────────────────
    const { to, text, mediaType, quotedText } = JSON.parse(event.body);

    if (!to || !text) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Paramètres manquants' }) };
    }

    // ── 2. Fetch client ───────────────────────────────────────────────────────
    // ★★★ FIX ★★★ — le client est retrouvé via l'utilisateur authentifié,
    // jamais via un clientId fourni par le front. N'importe quel client
    // connecté pouvait auparavant envoyer un clientId arbitraire et
    // écrire/lire les conversations d'un autre client.
    let { data: client, error: clientError } = await supabase
      .from('clients')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    // Repli : certaines lignes clients (créées via l'Embedded Signup avant
    // qu'un compte Supabase Auth existe) n'ont pas user_id renseigné —
    // on retombe sur l'email du compte connecté.
    if (!client && !clientError && user.email) {
      const fallback = await supabase.from('clients').select('*').ilike('email', user.email).maybeSingle();
      client = fallback.data;
      clientError = fallback.error;
      if (client && !client.user_id) {
        console.warn('[send-message] Client trouvé par email (user_id absent) — réparation id:', client.id);
        await supabase.from('clients').update({ user_id: user.id }).eq('id', client.id);
      }
    }

    if (clientError || !client) {
      console.error('[send-message] Client introuvable — user_id:', user.id, 'email:', user.email, clientError?.message || '');
      return { statusCode: 404, headers, body: JSON.stringify({ error: 'Client introuvable' }) };
    }
    const clientId = client.id;

    // ── 3. Credentials check ──────────────────────────────────────────────────
    if (!client.access_token || !client.phone_number_id) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Compte WhatsApp non connecté. Reconnectez votre numéro depuis la page de connexion.' })
      };
    }

    // ── 4. Determine message type ─────────────────────────────────────────────
    //
    //  Priority order:
    //    a) Explicit `mediaType` sent by the front-end (most reliable).
    //    b) Fallback: try to infer from URL extension (legacy path).
    //
    let isMedia = false;
    let detectedMediaType = null;

    if (mediaType === 'image') {
      isMedia = true;
      detectedMediaType = 'image';
    } else if (mediaType === 'document') {
      isMedia = true;
      detectedMediaType = 'document';
    } else if (mediaType === 'audio') {
      isMedia = true;
      detectedMediaType = 'audio';
    } else {
      // Legacy fallback: guess from URL extension
      let isUrl = false;
      try { new URL(text); isUrl = true; } catch { /* not a URL */ }

      if (isUrl) {
        const urlPath = text.split('?')[0];
        if (/\.(jpg|jpeg|png|gif|webp)$/i.test(urlPath)) {
          isMedia = true;
          detectedMediaType = 'image';
        } else if (/\.(pdf|doc|docx|xls|xlsx|zip|csv|ppt|pptx)$/i.test(urlPath)) {
          isMedia = true;
          detectedMediaType = 'document';
        } else if (/\.(ogg|oga|mp3|m4a|aac|wav|opus)$/i.test(urlPath)) {
          isMedia = true;
          detectedMediaType = 'audio';
        }
      }
    }

    // ── 5. Build WhatsApp payload ─────────────────────────────────────────────
    const waPayload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to
    };

    if (detectedMediaType === 'image') {
      waPayload.type  = 'image';
      waPayload.image = { link: text };
    } else if (detectedMediaType === 'document') {
      const urlParts = text.split('?')[0].split('/');
      const filename = decodeURIComponent(urlParts[urlParts.length - 1]) || 'Document';
      waPayload.type     = 'document';
      waPayload.document = { link: text, filename };
    } else if (detectedMediaType === 'audio') {
      waPayload.type  = 'audio';
      waPayload.audio = { link: text };
    } else {
      waPayload.type = 'text';
      waPayload.text = { body: text };
    }

    // ── 6. Send to Meta ───────────────────────────────────────────────────────
    let waMessageId = null;

    try {
      const waRes = await axios.post(
        `https://graph.facebook.com/v21.0/${client.phone_number_id}/messages`,
        waPayload,
        { headers: { Authorization: `Bearer ${client.access_token}` } }
      );
      waMessageId = waRes.data?.messages?.[0]?.id ?? null;
    } catch (waErr) {
      console.error('WhatsApp API error:', waErr.response?.data || waErr.message);
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          error: "Échec d'envoi WhatsApp",
          details: waErr.response?.data
        })
      };
    }

    // ── 7. Persist in Supabase ────────────────────────────────────────────────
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
      console.error('Supabase insert error:', insertError.message);
      return { statusCode: 500, headers, body: JSON.stringify({ error: insertError.message }) };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, messageId: waMessageId })
    };

  } catch (err) {
    console.error('Critical error:', err.message);
    return { statusCode: 500, headers, body: JSON.stringify({ error: 'Erreur interne' }) };
  }
};
