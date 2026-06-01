const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');
const ws = require('ws');
const crypto = require('crypto');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { realtime: { transport: ws } }
);

// ── BOT IA AUTO-RÉPONDEUR ─────────────────────────────────────────────────────
async function generateAndSendBotReply(clientId, customerPhone, inboundContent, inboundWaId, accessToken, phoneNumberId) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) { console.error('[BOT] ANTHROPIC_API_KEY manquante — ajoutez-la dans Netlify env vars'); return; }

  // 1. Bot actif pour ce client ?
  const { data: bot, error: botErr } = await supabase
    .from('bots')
    .select('system_prompt, biz_name, biz_info, tone, sector')
    .eq('client_id', clientId)
    .eq('active', true)
    .limit(1)
    .single();

  if (botErr) { console.error('[BOT] Erreur fetch bot:', botErr.message); return; }
  if (!bot)   { console.log('[BOT] Aucun bot actif pour client:', clientId); return; }
  console.log('[BOT] Bot trouvé:', bot.biz_name);

  // 2. Historique de conversation (20 derniers messages)
  const { data: history, error: histErr } = await supabase
    .from('messages')
    .select('content, direction')
    .eq('client_id', clientId)
    .eq('customer_phone', customerPhone)
    .not('content', 'is', null)
    .order('created_at', { ascending: true })
    .limit(20);

  if (histErr) console.error('[BOT] Erreur historique:', histErr.message);
  console.log('[BOT] Historique:', history?.length ?? 0, 'messages pour', customerPhone);

  // Construit le tableau de messages pour Claude
  let msgs = (history || [])
    .map(m => ({ role: m.direction === 'inbound' ? 'user' : 'assistant', content: (m.content || '').trim() }))
    .filter(m => m.content);

  // S'assure que le message actuel est en dernier
  const lastMsg = msgs[msgs.length - 1];
  if (!lastMsg || lastMsg.role !== 'user' || lastMsg.content !== inboundContent) {
    msgs.push({ role: 'user', content: inboundContent });
  }

  // Fusionne les rôles consécutifs identiques (Claude rejette user→user)
  const normalized = [];
  for (const m of msgs) {
    const prev = normalized[normalized.length - 1];
    if (prev && prev.role === m.role) {
      prev.content += '\n' + m.content;
    } else {
      normalized.push({ role: m.role, content: m.content });
    }
  }
  while (normalized.length > 0 && normalized[0].role !== 'user') normalized.shift();
  if (normalized.length === 0) return;

  console.log('[BOT] Messages envoyés à Claude:', normalized.length, '— dernier:', normalized[normalized.length - 1]?.content?.slice(0, 60));

  // 3. System prompt
  const systemPrompt = bot.system_prompt?.trim() ||
    `Tu es l'assistant virtuel de "${bot.biz_name}", un ${bot.sector || 'professionnel'}. Style : ${bot.tone || 'professionnel et bienveillant'}. ${bot.biz_info || ''} Réponds en français, de façon concise (3 phrases max). Ne te présente jamais comme une IA.`;

  // 4. Appel Claude Haiku
  let aiText = null;
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 300,
        system: systemPrompt,
        messages: normalized,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('[BOT] Erreur Claude:', res.status, errText);
      return;
    }

    const aiData = await res.json();
    aiText = aiData.content?.[0]?.text?.trim();
    console.log('[BOT] Réponse Claude générée:', aiText?.slice(0, 80));
  } catch (err) {
    console.error('[BOT] Erreur fetch Claude:', err.message);
    return;
  }

  if (!aiText) { console.error('[BOT] Réponse Claude vide'); return; }

  // 5. Envoie via Meta
  let waMessageId = null;
  try {
    const waRes = await axios.post(
      `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
      { messaging_product: 'whatsapp', recipient_type: 'individual', to: customerPhone, type: 'text', text: { body: aiText } },
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    waMessageId = waRes.data?.messages?.[0]?.id || null;
    console.log('[BOT] Envoyé via Meta — waMessageId:', waMessageId);
  } catch (err) {
    console.error('[BOT] Erreur envoi Meta:', err.response?.data || err.message);
    return;
  }

  // 6. Stocke la réponse dans Supabase (sans created_at — géré par Supabase)
  const { error: storeErr } = await supabase.from('messages').insert({
    client_id:      clientId,
    customer_phone: customerPhone,
    direction:      'outbound',
    content:        aiText,
    wa_message_id:  waMessageId || `bot-${inboundWaId}-${Date.now()}`,
    is_read:        true,
  });

  if (storeErr) console.error('[BOT] Erreur stockage — réponse non sauvegardée:', storeErr.message, storeErr.details);
  else console.log('[BOT] ✓ Réponse stockée dans Supabase');
}

function verifyMetaSignature(body, signature, appSecret) {
  if (!signature || !appSecret) return false;
  const expected = 'sha256=' + crypto.createHmac('sha256', appSecret).update(body, 'utf8').digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  } catch { return false; }
}

const ALLOWED_ORIGIN = process.env.SITE_URL || 'https://www.fluxairum.com';
const headers = {
  'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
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
const ONESIGNAL_APP_ID     = process.env.ONESIGNAL_APP_ID;
const ONESIGNAL_API_KEY    = process.env.ONESIGNAL_API_KEY;
const EMAILJS_SERVICE_WH   = process.env.EMAILJS_SERVICE       || 'service_a3ksxbh';
const EMAILJS_PUBKEY_WH    = process.env.EMAILJS_PUBLIC_KEY    || 'EKhc1K4Wusr3mE9uu';
const EMAILJS_TEMPLATE_WEL = process.env.EMAILJS_TEMPLATE_WELCOME || 'template_zrgfhto';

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
      service_id:      EMAILJS_SERVICE_WH,
      template_id:     EMAILJS_TEMPLATE_WEL,
      user_id:         EMAILJS_PUBKEY_WH,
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
      // Vérifie la signature HMAC-SHA256 envoyée par Meta (warn seulement — non bloquant)
      const metaSig = event.headers['x-hub-signature-256'] || '';
      if (!verifyMetaSignature(event.body, metaSig, process.env.META_APP_SECRET)) {
        console.warn('Meta webhook: signature invalide ou META_APP_SECRET non configuré');
      }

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

      // Auto-réponse IA (texte uniquement)
      if (messageContent) {
        try {
          await generateAndSendBotReply(client.id, customerPhone, messageContent, message.id, accessToken, phoneId);
        } catch (err) {
          console.error('[BOT] Échec auto-réponse:', err.message);
        }
      }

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
