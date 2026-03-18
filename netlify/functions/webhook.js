const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
};

// ── Télécharge un média Meta et l'uploade dans Supabase Storage ──────────────
async function downloadAndStore(mediaId, customerPhone, mimeType) {
  try {
    // 1. Obtenir l'URL de téléchargement depuis Meta
    const metaRes = await axios.get(
      `https://graph.facebook.com/v21.0/${mediaId}`,
      { headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}` } }
    );
    const downloadUrl = metaRes.data?.url;
    const mime = mimeType || metaRes.data?.mime_type || 'image/jpeg';

    // 2. Télécharger le binaire
    const mediaRes = await axios.get(downloadUrl, {
      responseType: 'arraybuffer',
      headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}` }
    });

    // 3. Déterminer l'extension
    const extMap = {
      'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif',
      'image/webp': 'webp', 'video/mp4': 'mp4', 'audio/ogg': 'ogg',
      'audio/mpeg': 'mp3', 'application/pdf': 'pdf'
    };
    const ext = extMap[mime] || 'bin';
    const path = `chat-media/${customerPhone}/${Date.now()}_${mediaId}.${ext}`;

    // 4. Upload dans Supabase Storage
    const { error: upErr } = await supabase.storage
      .from('chat-media')
      .upload(path, Buffer.from(mediaRes.data), {
        contentType: mime,
        upsert: false
      });

    if (upErr) {
      console.error('Storage upload error:', upErr.message);
      return { url: downloadUrl, stored: false };
    }

    // 5. Retourner l'URL publique permanente
    const { data: { publicUrl } } = supabase.storage
      .from('chat-media')
      .getPublicUrl(path);

    return { url: publicUrl, stored: true };

  } catch (err) {
    console.error('downloadAndStore error:', err.message);
    return { url: null, stored: false };
  }
}

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  // --- VALIDATION WEBHOOK (GET) ---
  if (event.httpMethod === 'GET') {
    const mode      = event.queryStringParameters?.['hub.mode'];
    const token     = event.queryStringParameters?.['hub.verify_token'];
    const challenge = event.queryStringParameters?.['hub.challenge'];
    if (mode === 'subscribe' && token === process.env.VERIFY_TOKEN) {
      console.log('WEBHOOK_VERIFIED');
      return { statusCode: 200, headers, body: challenge };
    }
    return { statusCode: 403, headers, body: 'Forbidden' };
  }

  // --- RÉCEPTION MESSAGES (POST) ---
  if (event.httpMethod === 'POST') {
      const data = JSON.parse(event.body);
    console.log('PAYLOAD COMPLET:', JSON.stringify(data, null, 2));
    try {
      const data = JSON.parse(event.body);
      if (data.object !== 'whatsapp_business_account') {
        return { statusCode: 200, headers, body: 'EVENT_RECEIVED' };
      }

      const value = data.entry?.[0]?.changes?.[0]?.value;
      if (!value?.messages) {
        return { statusCode: 200, headers, body: 'EVENT_RECEIVED' };
      }

      const message       = value.messages[0];
      const phoneId       = value.metadata.phone_number_id;
      const customerPhone = message.from;
      const msgType       = message.type;

      let messageContent = null;
      let mediaId        = null;
      let mediaUrl       = null;
      let mediaType      = null;

      if (msgType === 'text') {
        messageContent = message.text.body;

      } else if (msgType === 'image') {
        mediaId = message.image.id;
        messageContent = message.image.caption || null; // plus de "Photo reçue"
        mediaType = 'image';
        const r = await downloadAndStore(mediaId, customerPhone, 'image/jpeg');
        mediaUrl = r.url;

      } else if (msgType === 'document') {
        mediaId = message.document.id;
        messageContent = message.document.filename || null;
        mediaType = 'document';
        const r = await downloadAndStore(mediaId, customerPhone, message.document.mime_type);
        mediaUrl = r.url;

      } else if (msgType === 'video') {
        mediaId = message.video.id;
        messageContent = null;
        mediaType = 'video';
        const r = await downloadAndStore(mediaId, customerPhone, 'video/mp4');
        mediaUrl = r.url;

      } else if (msgType === 'audio') {
        mediaId = message.audio.id;
        messageContent = null;
        mediaType = 'audio';
        const r = await downloadAndStore(mediaId, customerPhone, 'audio/ogg');
        mediaUrl = r.url;

      } else if (msgType === 'sticker') {
        mediaId = message.sticker.id;
        messageContent = null;
        mediaType = 'image';
        const r = await downloadAndStore(mediaId, customerPhone, 'image/webp');
        mediaUrl = r.url;
      }

      // ── Trouver le client ─────────────────────────────────────────────────
      const { data: client } = await supabase
        .from('clients')
        .select('id')
        .eq('phone_number_id', phoneId)
        .single();

      if (client) {
        const { error: insertErr } = await supabase.from('messages').upsert([{
          client_id:      client.id,
          customer_phone: customerPhone,
          content:        messageContent,
          direction:      'inbound',
          wa_message_id:  message.id,
          media_id:       mediaId,
          media_url:      mediaUrl,
          media_type:     mediaType,
          is_read:        false
        }], { onConflict: 'wa_message_id' });

        if (insertErr) console.error('Insert error:', insertErr.message);
      } else {
        console.warn('Client not found for phone_number_id:', phoneId);
      }

      return { statusCode: 200, headers, body: 'EVENT_RECEIVED' };

    } catch (err) {
      console.error('Webhook error:', err.message);
      return { statusCode: 200, headers, body: 'EVENT_RECEIVED' };
    }
  }

  return { statusCode: 405, headers, body: 'Method Not Allowed' };
};
