const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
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
    // ── 1. Parse body ─────────────────────────────────────────────────────────
    const { clientId, to, text, mediaType } = JSON.parse(event.body);

    if (!clientId || !to || !text) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Paramètres manquants' }) };
    }

    // ── 2. Fetch client ───────────────────────────────────────────────────────
    const { data: client, error: clientError } = await supabase
      .from('clients')
      .select('*')
      .eq('id', clientId)
      .single();

    if (clientError || !client) {
      return { statusCode: 404, headers, body: JSON.stringify({ error: 'Client introuvable' }) };
    }

    // ── 3. Determine message type ─────────────────────────────────────────────
    //
    //  Priority order:
    //    a) Explicit `mediaType` sent by the front-end (most reliable — uses
    //       the actual MIME type of the uploaded file, not a URL regex).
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
    } else {
      // Legacy fallback: guess from URL
      let isUrl = false;
      try { new URL(text); isUrl = true; } catch { /* not a URL */ }

      if (isUrl) {
        const urlPath = text.split('?')[0];        // strip query params first
        if (/\.(jpg|jpeg|png|gif|webp)$/i.test(urlPath)) {
          isMedia = true;
          detectedMediaType = 'image';
        } else if (/\.(pdf|doc|docx|xls|xlsx|zip|csv|ppt|pptx)$/i.test(urlPath)) {
          isMedia = true;
          detectedMediaType = 'document';
        }
      }
    }

    // ── 4. Build WhatsApp payload ─────────────────────────────────────────────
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
    } else {
      waPayload.type = 'text';
      waPayload.text = { body: text };
    }

    // ── 5. Send to Meta ───────────────────────────────────────────────────────
    let waMessageId = null;

    if (client.access_token && client.phone_number_id) {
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
    }

    // ── 6. Persist in Supabase ────────────────────────────────────────────────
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
