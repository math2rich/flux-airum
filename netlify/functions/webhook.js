const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');
const ws = require('ws');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { realtime: { transport: ws } }
);

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
};

// ── MEDIA DOWNLOAD & STORAGE ─────────────────────────────────────────────────
async function downloadAndStore(mediaId, customerPhone, mimeType, accessToken) {
  try {
    const metaRes = await axios.get(
      `https://graph.facebook.com/v21.0/${mediaId}`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const downloadUrl = metaRes.data?.url;
    const mime = mimeType || metaRes.data?.mime_type || 'image/jpeg';

    const mediaRes = await axios.get(downloadUrl, {
      responseType: 'arraybuffer',
      headers: { Authorization: `Bearer ${accessToken}` }
    });

    const extMap = {
      'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif',
      'image/webp': 'webp', 'video/mp4': 'mp4', 'audio/ogg': 'ogg',
      'audio/mpeg': 'mp3', 'application/pdf': 'pdf'
    };
    const ext = extMap[mime] || 'bin';
    const path = `chat-media/${customerPhone}/${Date.now()}_${mediaId}.${ext}`;

    const { error: upErr } = await supabase.storage
      .from('chat-media')
      .upload(path, Buffer.from(mediaRes.data), {
        contentType: mime,
        upsert: false
      });

    if (upErr) {
      console.error('Storage upload error:', upErr.message);
      return { url: null, stored: false };
    }

    const { data: { publicUrl } } = supabase.storage
      .from('chat-media')
      .getPublicUrl(path);

    console.log('Media stored OK:', publicUrl);
    return { url: publicUrl, stored: true };

  } catch (err) {
    console.error('downloadAndStore error:', err.message);
    return { url: null, stored: false };
  }
}

// ── NEW CLIENT — EMBEDDED SIGNUP ─────────────────────────────────────────────
// Appelé depuis login.html quand un client connecte son WhatsApp Business
// Flow : code OAuth → échange → token système permanent → stockage Supabase
async function handleNewClient(code, email) {
  console.log('[NEW_CLIENT] Code reçu pour:', email);

  // 1. Échanger le code OAuth contre un token d'accès
  //    Cet appel doit être server-to-server (jamais côté client)
  let tokenData;
  try {
    const tokenRes = await axios.get('https://graph.facebook.com/v20.0/oauth/access_token', {
      params: {
        client_id    : process.env.META_APP_ID,
        client_secret: process.env.META_APP_SECRET,
        code         : code,
        redirect_uri : process.env.META_REDIRECT_URI  // doit correspondre à l'URI configurée dans Meta
      }
    });
    tokenData = tokenRes.data;
    console.log('[NEW_CLIENT] Token obtenu:', tokenData.token_type);
  } catch (err) {
    console.error('[NEW_CLIENT] Erreur échange token:', err.response?.data || err.message);
    throw new Error('Token exchange failed');
  }

  const accessToken = tokenData.access_token;

  // 2. Récupérer le WABA ID et le Phone Number ID associés au token
  let wabaId, phoneNumberId, phoneNumber, wabaName;
  try {
    const debugRes = await axios.get('https://graph.facebook.com/v20.0/debug_token', {
      params: {
        input_token: accessToken,
        access_token: `${process.env.META_APP_ID}|${process.env.META_APP_SECRET}`
      }
    });

    const granularScopes = debugRes.data?.data?.granular_scopes || [];
    // Extraire le WABA ID depuis les scopes
    const wabaScope = granularScopes.find(s => s.scope === 'whatsapp_business_management');
    wabaId = wabaScope?.target_ids?.[0] || null;
    console.log('[NEW_CLIENT] WABA ID:', wabaId);
  } catch (err) {
    console.error('[NEW_CLIENT] Erreur debug_token:', err.response?.data || err.message);
    // Non bloquant — on continue avec ce qu'on a
  }

  // 3. Récupérer les infos du WABA et le numéro de téléphone
  if (wabaId) {
    try {
      const wabaRes = await axios.get(`https://graph.facebook.com/v20.0/${wabaId}`, {
        params: {
          fields      : 'name,phone_numbers',
          access_token: accessToken
        }
      });
      wabaName = wabaRes.data?.name;
      const phones = wabaRes.data?.phone_numbers?.data;
      if (phones?.length > 0) {
        phoneNumberId = phones[0].id;
        phoneNumber   = phones[0].display_phone_number;
      }
      console.log('[NEW_CLIENT] WABA Name:', wabaName, '| Phone:', phoneNumber);
    } catch (err) {
      console.error('[NEW_CLIENT] Erreur récup WABA:', err.response?.data || err.message);
    }
  }

  // 4. Upsert dans Supabase — table "clients"
  //    Si le client existe déjà (même email), on met à jour le token
  const { data: clientData, error: upsertErr } = await supabase
    .from('clients')
    .upsert([{
      email           : email,
      access_token    : accessToken,
      waba_id         : wabaId         || null,
      phone_number_id : phoneNumberId  || null,
      phone_number    : phoneNumber     || null,
      business_name   : wabaName        || null,
      connected_at    : new Date().toISOString(),
      status          : 'active'
    }], { onConflict: 'email' })
    .select()
    .single();

  if (upsertErr) {
    console.error('[NEW_CLIENT] Erreur Supabase upsert:', upsertErr.message);
    throw new Error('Database error');
  }

  console.log('[NEW_CLIENT] Client enregistré OK — id:', clientData.id);

  // 5. (Optionnel) Abonner le numéro à l'app pour recevoir les webhooks
  if (phoneNumberId) {
    try {
      await axios.post(
        `https://graph.facebook.com/v20.0/${phoneNumberId}/subscribed_apps`,
        {},
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      console.log('[NEW_CLIENT] Webhook subscribed OK');
    } catch (err) {
      // Non bloquant
      console.warn('[NEW_CLIENT] Webhook subscribe warning:', err.response?.data || err.message);
    }
  }

  return { success: true, clientId: clientData.id, wabaId, phoneNumberId };
}



// ── ONESIGNAL PUSH NOTIFICATION ──────────────────────────────────────────────
const ONESIGNAL_APP_ID  = 'c92b1454-b3b5-4073-9f0a-72eb9cb2da86';
const ONESIGNAL_API_KEY = 'os_v2_app_zevrivftwvahhhykolvzzmw2qywoyrddthoex2uu77nc6fltil5m6e7ufqcezsquin2k2fm2xpjbuhvw4ispc6benpihg7bldulrdli';

async function sendPushNotification(title, message, clientId) {
  try {
    await axios.post(
      'https://api.onesignal.com/notifications',
      {
        app_id:             ONESIGNAL_APP_ID,
        included_segments:  ['All'],
        headings:           { en: title, fr: title },
        contents:           { en: message, fr: message },
        data:               { clientId },
        android_group:      'fluxairum-messages',
        thread_id:          'fluxairum-messages',
        ios_badgeType:      'Increase',
        ios_badgeCount:     1,
      },
      {
        headers: {
          Authorization:  `Key ${ONESIGNAL_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );
    console.log('[ONESIGNAL] Notif envoyée:', title);
  } catch (e) {
    console.error('[ONESIGNAL] Erreur:', e.response?.data || e.message);
  }
}

// ── EMAIL BIENVENUE ───────────────────────────────────────────────────────────
async function sendWelcomeEmail(email, businessName, phoneNumber) {
  if (!email) return;
  try {
    await axios.post('https://api.emailjs.com/api/v1.0/email/send', {
      service_id:      'service_a3ksxbh',
      template_id:     'template_zrgfhto',
      user_id:         'EKhc1K4Wusr3mE9uu',
      template_params: {
        to_email:      email,
        to_name:       businessName || email,
        business_name: businessName || email,
        email:         email,
        phone_number:  phoneNumber  || '—',
        date: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
      },
    });
    console.log('[WELCOME] Email envoyé à:', email);
  } catch (e) {
    console.error('[WELCOME] Erreur email:', e.response?.data || e.message);
  }
}

// ── HANDLER PRINCIPAL ─────────────────────────────────────────────────────────
exports.handler = async (event) => {

  // Preflight CORS
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  // ── GET — Vérification webhook Meta ────────────────────────────────────────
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

  // ── POST ───────────────────────────────────────────────────────────────────
  if (event.httpMethod === 'POST') {
    try {
      const data = JSON.parse(event.body);

      // ── CAS 1 : Nouveau client Embedded Signup ────────────────────────────
      if (data.type === 'NEW_CLIENT') {
        const { code, email } = data;

        if (!code || !email) {
          return {
            statusCode: 400,
            headers,
            body: JSON.stringify({ error: 'Missing code or email' })
          };
        }

const result = await handleNewClient(code, email);

// Email de bienvenue (async, non bloquant)
const clientInfo = await supabase.from('clients').select('business_name,phone_number').eq('email', email).single();
sendWelcomeEmail(email, clientInfo.data?.business_name, clientInfo.data?.phone_number).catch(e => {
  console.error('[WELCOME] erreur async:', e.message);
});

return {
  statusCode: 200,
  headers,
  body: JSON.stringify(result)
};
      }

      // ── CAS 2 : Événement WhatsApp Business (messages entrants, statuts) ──
      if (data.object !== 'whatsapp_business_account') {
        return { statusCode: 200, headers, body: 'EVENT_RECEIVED' };
      }

      const value = data.entry?.[0]?.changes?.[0]?.value;

      // Statuts de livraison/lecture
      if (value?.statuses) {
        for (const status of value.statuses) {
          const { id: waMessageId, status: waStatus } = status;
          if (['delivered', 'read', 'failed'].includes(waStatus)) {
            await supabase.from('messages')
              .update({ wa_status: waStatus })
              .eq('wa_message_id', waMessageId);
          }
        }
        return { statusCode: 200, headers, body: 'EVENT_RECEIVED' };
      }

      if (!value?.messages) {
        return { statusCode: 200, headers, body: 'EVENT_RECEIVED' };
      }

      const message       = value.messages[0];
      const phoneId       = value.metadata.phone_number_id;
      const customerPhone = message.from;
      const msgType       = message.type;

      console.log('MSG TYPE:', msgType, '| FROM:', customerPhone);

      // Récupérer le client ET son access_token
      const { data: client } = await supabase
        .from('clients')
        .select('id, access_token')
        .eq('phone_number_id', phoneId)
        .single();

      if (!client) {
        console.warn('Client not found for phone_number_id:', phoneId);
        return { statusCode: 200, headers, body: 'EVENT_RECEIVED' };
      }

      const accessToken = client.access_token;

      let messageContent = null;
      let mediaId        = null;
      let mediaUrl       = null;
      let mediaType      = null;

      if (msgType === 'text') {
        messageContent = message.text.body;

      } else if (msgType === 'button') {
        messageContent = message.button.text;
        console.log('Quick Reply cliqué:', messageContent);

      } else if (msgType === 'interactive') {
        const interactive = message.interactive;
        if (interactive.type === 'button_reply') {
          messageContent = interactive.button_reply.title;
        } else if (interactive.type === 'list_reply') {
          messageContent = interactive.list_reply.title;
        }

      } else if (msgType === 'image') {
        mediaId = message.image.id;
        messageContent = message.image.caption || null;
        mediaType = 'image';
        const r = await downloadAndStore(mediaId, customerPhone, 'image/jpeg', accessToken);
        mediaUrl = r.url;

      } else if (msgType === 'document') {
        mediaId = message.document.id;
        messageContent = message.document.filename || null;
        mediaType = 'document';
        const r = await downloadAndStore(mediaId, customerPhone, message.document.mime_type, accessToken);
        mediaUrl = r.url;

      } else if (msgType === 'video') {
        mediaId = message.video.id;
        mediaType = 'video';
        const r = await downloadAndStore(mediaId, customerPhone, 'video/mp4', accessToken);
        mediaUrl = r.url;

      } else if (msgType === 'audio') {
        mediaId = message.audio.id;
        mediaType = 'audio';
        const r = await downloadAndStore(mediaId, customerPhone, 'audio/ogg', accessToken);
        mediaUrl = r.url;

      } else if (msgType === 'sticker') {
        mediaId = message.sticker.id;
        mediaType = 'image';
        const r = await downloadAndStore(mediaId, customerPhone, 'image/webp', accessToken);
        mediaUrl = r.url;

      } else {
        console.warn('Type de message non géré:', msgType, JSON.stringify(message));
      }

      if (messageContent === null && mediaUrl === null) {
        console.warn('Message ignoré (contenu vide) — type:', msgType);
        return { statusCode: 200, headers, body: 'EVENT_RECEIVED' };
      }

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
      else console.log('Inséré OK — type:', msgType);

      // Push notification OneSignal
if (messageContent) {
  const senderName = customerPhone.replace(/^33/, '0') || customerPhone;
  const preview = messageContent.length > 80 ? messageContent.slice(0, 80) + '…' : messageContent;
  sendPushNotification(senderName, preview, client.id).catch(e => {
    console.error('[ONESIGNAL] erreur async:', e.message);
  });
}
      
      return { statusCode: 200, headers, body: 'EVENT_RECEIVED' };

    } catch (err) {
      console.error('Webhook error:', err.message);
      // On retourne toujours 200 à Meta pour éviter les retries
      return { statusCode: 200, headers, body: 'EVENT_RECEIVED' };
    }
  }

  return { statusCode: 405, headers, body: 'Method Not Allowed' };
};
