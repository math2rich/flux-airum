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
      .upload(path, Buffer.from(mediaRes.data), { contentType: mime, upsert: false });

    if (upErr) {
      console.error('Storage upload error:', upErr.message);
      return { url: null, stored: false };
    }

    const { data: { publicUrl } } = supabase.storage.from('chat-media').getPublicUrl(path);
    return { url: publicUrl, stored: true };
  } catch (err) {
    console.error('downloadAndStore error:', err.message);
    return { url: null, stored: false };
  }
}

// ── AUTO-REPLY BOT ────────────────────────────────────────────────────────────
async function autoReply(clientId, phoneId, customerPhone, accessToken) {
  try {
    // 1. Fetch active bot — par client_id d'abord, sinon le premier actif
    let bot = null;
    const { data: botByClient } = await supabase
      .from('bots').select('*').eq('client_id', clientId).eq('active', true).single();
    bot = botByClient;

    if (!bot) {
      const { data: anyBot } = await supabase
        .from('bots').select('*').eq('active', true).single();
      bot = anyBot;
    }

    if (!bot) { console.log('autoReply: aucun bot actif trouvé'); return; }

    // 2. Historique de la conversation (20 derniers messages avec ce contact)
    const { data: history } = await supabase
      .from('messages')
      .select('direction, content, created_at')
      .eq('client_id', clientId)
      .eq('customer_phone', customerPhone)
      .not('content', 'is', null)
      .order('created_at', { ascending: true })
      .limit(20);

    // 3. Construire les messages pour l'API Anthropic (doit alterner user/assistant)
    const raw = (history || []).filter(m => m.content?.trim());

    const mapped = raw.map(m => ({
      role: m.direction === 'inbound' ? 'user' : 'assistant',
      content: m.content.trim(),
    }));

    // Fusionner les messages consécutifs du même rôle
    const apiMessages = [];
    for (const msg of mapped) {
      const last = apiMessages[apiMessages.length - 1];
      if (last && last.role === msg.role) {
        last.content += '\n' + msg.content;
      } else {
        apiMessages.push({ ...msg });
      }
    }

    // Anthropic exige que le premier message soit 'user'
    while (apiMessages.length > 0 && apiMessages[0].role === 'assistant') {
      apiMessages.shift();
    }

    if (apiMessages.length === 0) {
      console.warn('autoReply: historique vide, abandon');
      return;
    }

    // 4. Système prompt — custom ou auto-généré
    let system;
    if (bot.system_prompt && bot.system_prompt.trim()) {
      // Script personnalisé avec substitution de variables
      system = bot.system_prompt
        .replace(/\{biz_name\}/g,  bot.biz_name  || '')
        .replace(/\{sector\}/g,    bot.sector    || '')
        .replace(/\{tone\}/g,      bot.tone      || '')
        .replace(/\{biz_info\}/g,  bot.biz_info  || '');
    } else {
      // Script auto-généré depuis la config du bot
      const ctas = [];
      if (bot.cta_phone)    ctas.push(`Téléphone : ${bot.cta_phone}`);
      if (bot.cta_url)      ctas.push(`Rendez-vous en ligne : ${bot.cta_url}`);
      if (bot.cta_whatsapp) ctas.push(`WhatsApp : ${bot.cta_whatsapp}`);
      if (bot.cta_address)  ctas.push(`Adresse : ${bot.cta_address}`);
      system = `Tu es l'assistant virtuel de "${bot.biz_name}", un ${bot.sector}.
Ton style : ${bot.tone}. Réponds en français, de manière concise (2-4 phrases max).
Infos business : ${bot.biz_info || 'aucune'}
${ctas.length ? `Contacts :\n${ctas.join('\n')}` : ''}
Ne te présente jamais comme une IA. Réponds directement à la question posée.`;
    }

    // 5. Appel Anthropic
    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 350,
        system,
        messages: apiMessages,
      }),
    });

    if (!anthropicRes.ok) {
      console.error('Anthropic error:', anthropicRes.status, await anthropicRes.text());
      return;
    }

    const anthropicData = await anthropicRes.json();
    const replyText = anthropicData.content?.[0]?.text?.trim();
    if (!replyText) return;

    // 6. Envoi WhatsApp
    const waSendRes = await axios.post(
      `https://graph.facebook.com/v21.0/${phoneId}/messages`,
      {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: customerPhone,
        type: 'text',
        text: { body: replyText },
      },
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    const replyWaId = waSendRes.data?.messages?.[0]?.id ?? null;

    // 7. Stocker la réponse du bot en base
    await supabase.from('messages').insert({
      client_id:      clientId,
      customer_phone: customerPhone,
      direction:      'outbound',
      content:        replyText,
      wa_message_id:  replyWaId,
      is_read:        false,
    });

    console.log('Auto-reply envoyé OK:', replyWaId);

  } catch (err) {
    // Ne jamais faire planter le webhook à cause du bot
    console.error('autoReply error:', err.message);
  }
}

// ── NEW CLIENT — EMBEDDED SIGNUP ─────────────────────────────────────────────
async function handleNewClient(code, email) {
  console.log('[NEW_CLIENT] Code reçu pour:', email);

  let tokenData;
  try {
    const tokenRes = await axios.get('https://graph.facebook.com/v20.0/oauth/access_token', {
      params: {
        client_id    : process.env.META_APP_ID,
        client_secret: process.env.META_APP_SECRET,
        code         : code,
        redirect_uri : process.env.META_REDIRECT_URI
      }
    });
    tokenData = tokenRes.data;
    console.log('[NEW_CLIENT] Token obtenu:', tokenData.token_type);
  } catch (err) {
    console.error('[NEW_CLIENT] Erreur échange token:', err.response?.data || err.message);
    throw new Error('Token exchange failed');
  }

  const accessToken = tokenData.access_token;

  let wabaId, phoneNumberId, phoneNumber, wabaName;
  try {
    const debugRes = await axios.get('https://graph.facebook.com/v20.0/debug_token', {
      params: {
        input_token: accessToken,
        access_token: `${process.env.META_APP_ID}|${process.env.META_APP_SECRET}`
      }
    });
    const granularScopes = debugRes.data?.data?.granular_scopes || [];
    const wabaScope = granularScopes.find(s => s.scope === 'whatsapp_business_management');
    wabaId = wabaScope?.target_ids?.[0] || null;
  } catch (err) {
    console.error('[NEW_CLIENT] Erreur debug_token:', err.response?.data || err.message);
  }

  if (wabaId) {
    try {
      const wabaRes = await axios.get(`https://graph.facebook.com/v20.0/${wabaId}`, {
        params: { fields: 'name,phone_numbers', access_token: accessToken }
      });
      wabaName = wabaRes.data?.name;
      const phones = wabaRes.data?.phone_numbers?.data;
      if (phones?.length > 0) {
        phoneNumberId = phones[0].id;
        phoneNumber   = phones[0].display_phone_number;
      }
    } catch (err) {
      console.error('[NEW_CLIENT] Erreur récup WABA:', err.response?.data || err.message);
    }
  }

  const { data: clientData, error: upsertErr } = await supabase
    .from('clients')
    .upsert([{
      email,
      access_token    : accessToken,
      waba_id         : wabaId         || null,
      phone_number_id : phoneNumberId  || null,
      phone_number    : phoneNumber    || null,
      business_name   : wabaName       || null,
      connected_at    : new Date().toISOString(),
      status          : 'active'
    }], { onConflict: 'email' })
    .select()
    .single();

  if (upsertErr) {
    console.error('[NEW_CLIENT] Erreur Supabase upsert:', upsertErr.message);
    throw new Error('Database error');
  }

  if (phoneNumberId) {
    try {
      await axios.post(
        `https://graph.facebook.com/v20.0/${phoneNumberId}/subscribed_apps`,
        {},
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
    } catch (err) {
      console.warn('[NEW_CLIENT] Webhook subscribe warning:', err.response?.data || err.message);
    }
  }

  return { success: true, clientId: clientData.id, wabaId, phoneNumberId };
}

// ── HANDLER PRINCIPAL ─────────────────────────────────────────────────────────
exports.handler = async (event) => {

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
          return { statusCode: 400, headers, body: JSON.stringify({ error: 'Missing code or email' }) };
        }
        const result = await handleNewClient(code, email);
        return { statusCode: 200, headers, body: JSON.stringify(result) };
      }

      // ── CAS 2 : Événement WhatsApp Business ───────────────────────────────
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

      // Récupérer le client et son access_token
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
        console.warn('Type non géré:', msgType);
      }

      if (messageContent === null && mediaUrl === null) {
        console.warn('Message ignoré (contenu vide) — type:', msgType);
        return { statusCode: 200, headers, body: 'EVENT_RECEIVED' };
      }

      // ── Stocker le message entrant ─────────────────────────────────────────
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

      if (insertErr) {
        console.error('Insert error:', insertErr.message);
      } else {
        console.log('Inséré OK — type:', msgType);
        // ── Auto-reply bot (uniquement pour les messages avec du texte) ──────
        if (messageContent) {
          await autoReply(client.id, phoneId, customerPhone, accessToken);
        }
      }

      return { statusCode: 200, headers, body: 'EVENT_RECEIVED' };

    } catch (err) {
      console.error('Webhook error:', err.message);
      return { statusCode: 200, headers, body: 'EVENT_RECEIVED' };
    }
  }

  return { statusCode: 405, headers, body: 'Method Not Allowed' };
};
