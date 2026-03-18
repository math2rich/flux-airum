/**
 * webhook-inbound.js  (Netlify Function)
 *
 * Reçoit les messages WhatsApp entrants, télécharge les médias Meta
 * et les stocke dans Supabase Storage pour un affichage permanent.
 */

const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN;

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Content-Type': 'application/json'
};

exports.handler = async (event) => {
  // ── Vérification webhook Meta ─────────────────────────────────────────────
  if (event.httpMethod === 'GET') {
    const p = event.queryStringParameters || {};
    if (p['hub.verify_token'] === VERIFY_TOKEN) {
      return { statusCode: 200, body: p['hub.challenge'] };
    }
    return { statusCode: 403, body: 'Forbidden' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const body = JSON.parse(event.body);
    const entry = body?.entry?.[0];
    const change = entry?.changes?.[0];
    const value = change?.value;

    if (!value?.messages) {
      return { statusCode: 200, headers, body: 'No messages' };
    }

    const phoneNumberId = value.metadata?.phone_number_id;

    // ── Trouver le client correspondant ───────────────────────────────────────
    const { data: client } = await supabase
      .from('clients')
      .select('id, access_token')
      .eq('phone_number_id', phoneNumberId)
      .single();

    if (!client) {
      console.warn('Client not found for phone_number_id:', phoneNumberId);
      return { statusCode: 200, headers, body: 'Client not found' };
    }

    // ── Traiter chaque message ────────────────────────────────────────────────
    for (const msg of value.messages) {
      const waMessageId   = msg.id;
      const customerPhone = msg.from;
      const msgType       = msg.type; // text | image | audio | video | document | sticker

      let content   = null;
      let mediaUrl  = null;
      let mediaType = null;

      if (msgType === 'text') {
        content = msg.text?.body || '';
      } else if (['image', 'video', 'audio', 'document', 'sticker'].includes(msgType)) {
        // 1. Récupérer l'ID du média depuis Meta
        const mediaObj = msg[msgType];
        const metaMediaId = mediaObj?.id;

        if (metaMediaId && client.access_token) {
          try {
            // 2. Obtenir l'URL de téléchargement
            const metaRes = await axios.get(
              `https://graph.facebook.com/v21.0/${metaMediaId}`,
              { headers: { Authorization: `Bearer ${client.access_token}` } }
            );
            const downloadUrl = metaRes.data?.url;
            const mimeType    = metaRes.data?.mime_type || '';

            // 3. Télécharger le binaire
            const mediaRes = await axios.get(downloadUrl, {
              responseType: 'arraybuffer',
              headers: { Authorization: `Bearer ${client.access_token}` }
            });

            // 4. Déterminer extension
            const extMap = {
              'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif',
              'image/webp': 'webp', 'video/mp4': 'mp4', 'audio/ogg': 'ogg',
              'audio/mpeg': 'mp3', 'application/pdf': 'pdf',
              'image/webp': 'webp' // sticker
            };
            const ext  = extMap[mimeType] || msgType;
            const path = `chat-media/${customerPhone}/${Date.now()}_${metaMediaId}.${ext}`;

            // 5. Upload dans Supabase Storage
            const { error: upErr } = await supabase.storage
              .from('chat-media')
              .upload(path, Buffer.from(mediaRes.data), {
                contentType: mimeType,
                upsert: false
              });

            if (!upErr) {
              const { data: { publicUrl } } = supabase.storage
                .from('chat-media')
                .getPublicUrl(path);
              mediaUrl  = publicUrl;
              mediaType = msgType === 'image' || msgType === 'sticker' ? 'image' : msgType;
            } else {
              console.error('Storage upload error:', upErr.message);
              // Fallback : garder l'URL Meta (expirera, mais mieux que rien)
              mediaUrl  = downloadUrl;
              mediaType = msgType;
            }
          } catch (dlErr) {
            console.error('Media download error:', dlErr.message);
          }
        }

        // Caption éventuelle (texte accompagnant une image)
        content = mediaObj?.caption || null;
      }

      // ── Insérer en base (évite les doublons sur wa_message_id) ────────────
      const { error: insertErr } = await supabase.from('messages').upsert({
        client_id:      client.id,
        customer_phone: customerPhone,
        direction:      'inbound',
        content:        content,
        media_url:      mediaUrl,
        media_type:     mediaType,
        wa_message_id:  waMessageId,
        is_read:        false,
        created_at:     new Date(parseInt(msg.timestamp) * 1000).toISOString()
      }, { onConflict: 'wa_message_id' });

      if (insertErr) {
        console.error('Insert error:', insertErr.message);
      }
    }

    return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };

  } catch (err) {
    console.error('Webhook error:', err.message);
    // Toujours renvoyer 200 à Meta pour éviter les renvois
    return { statusCode: 200, headers, body: JSON.stringify({ error: err.message }) };
  }
};