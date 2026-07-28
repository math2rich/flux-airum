const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');
const ws = require('ws');
const crypto = require('crypto');
const { callModel, cacheableSystem } = require('./lib/model-router');
const { isOptOutMessage } = require('./lib/opt-out');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { realtime: { transport: ws } }
);

// ── BOT IA AUTO-RÉPONDEUR ─────────────────────────────────────────────────────
async function generateAndSendBotReply(clientId, customerPhone, inboundContent, inboundWaId, accessToken, phoneNumberId) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return;

  // 1. Bot actif pour ce client ?
  const { data: bot, error: botErr } = await supabase
    .from('bots')
    .select('system_prompt, biz_name, biz_info, tone, sector')
    .eq('client_id', clientId)
    .eq('active', true)
    .limit(1)
    .single();

  if (botErr || !bot) return;

  // 2. Historique — filtre SQL par client + phone. Tri décroissant + limite
  //    pour prendre les 30 DERNIERS messages (pas les 30 plus anciens), puis
  //    ré-inversion pour rétablir l'ordre chronologique attendu par l'API :
  //    passé 30 messages dans une conversation, un tri croissant limité
  //    resterait figé sur le tout début et le bot ne verrait plus jamais les
  //    messages récents.
  const { data: historyDesc } = await supabase
    .from('messages')
    .select('content, direction, created_at')
    .eq('client_id', clientId)
    .eq('customer_phone', customerPhone)
    .not('content', 'is', null)
    .order('created_at', { ascending: false, nullsFirst: false })
    .limit(30);

  const history = (historyDesc || []).slice().reverse();

  let msgs = (history || [])
    .map(m => ({
      role:    (m.direction || '').toLowerCase() === 'inbound' ? 'user' : 'assistant',
      content: (m.content || '').trim()
    }))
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
  // La conversation doit commencer par 'user'
  while (normalized.length > 0 && normalized[0].role !== 'user') normalized.shift();
  if (normalized.length === 0) return;

  // 2b. Catalogue produit actif de ce client — injecté dans le system prompt
  //     pour que l'IA ne référence que des retailer_id réellement existants
  //     (jamais un ID inventé) quand elle utilise le tag [SHOW_PRODUCT: ...].
  const { data: catalogItems } = await supabase
    .from('catalog_items')
    .select('retailer_id, name, category, price, currency')
    .eq('client_id', clientId)
    .eq('active', true)
    .limit(50);

  const catalogBlock = (catalogItems && catalogItems.length)
    ? '\n\nCatalogue produits disponible (utilise EXACTEMENT ces retailer_id) :\n' +
      catalogItems.map(p => `- ${p.name}${p.category ? ` (${p.category})` : ''} — ${p.price ?? '?'} ${p.currency || ''} — retailer_id: ${p.retailer_id}`).join('\n')
    : '';

  // 3. System prompt — complété par les instructions sur les tags structurés
  //    [SHOW_PRODUCT: ...] et [HESITATION: ...], jamais visibles du client :
  //    ils sont parsés et retirés du texte avant l'envoi WhatsApp (étape 5).
  const systemPrompt = (bot.system_prompt?.trim() ||
    `Tu es l'assistant virtuel de "${bot.biz_name}", un ${bot.sector || 'professionnel'}. Style : ${bot.tone || 'professionnel et bienveillant'}. ${bot.biz_info || ''} Réponds en français, de façon concise (3 phrases max). Ne te présente jamais comme une IA.`)
    + catalogBlock
    + `

INSTRUCTIONS TECHNIQUES (jamais visibles par le client, ne les mentionne jamais) :
- Si le client demande à voir un produit précis du catalogue ci-dessus, termine ta réponse par le tag [SHOW_PRODUCT: retailer_id] en utilisant EXACTEMENT le retailer_id correspondant. N'utilise ce tag que si tu es sûr du produit demandé.
- Si le client hésite ou refuse clairement une proposition concrète que tu viens de faire (un vrai "non merci", "je réfléchis", "pas maintenant" — pas juste une question), termine ta réponse par le tag [HESITATION: nom_du_produit_concerné] (ou [HESITATION: null] si aucun produit précis n'était concerné).
- N'utilise jamais ces tags pour autre chose, et jamais plus d'un de chaque par réponse.
- Ne confirme jamais qu'un rendez-vous, une réservation ou une commande est acté(e) de ton propre fait — tu n'as pas cette capacité. Si un canal de contact précis (téléphone, email, WhatsApp, adresse) est explicitement mentionné dans les informations business ci-dessus, renvoie le client vers celui-ci pour la confirmation finale ; si aucun canal n'est mentionné, dis simplement qu'un membre de l'équipe reviendra vers lui — n'invente jamais un numéro, un email ou un lien qui n'a pas été fourni.
- Ne mentionne jamais l'existence possible d'une remise, d'une offre ou d'une variation de prix (selon le type, l'état, la zone, ou tout autre facteur) qui n'est pas explicitement indiquée dans les informations business ci-dessus, même au conditionnel. En l'absence d'offre mentionnée, dis-le simplement sans spéculer. Si un prix ci-dessus est formulé "à partir de X", cite-le tel quel sans ajouter d'explication sur pourquoi il pourrait être plus élevé (ne dis pas "le prix final dépend de..." ou équivalent), sauf si cette explication est écrite explicitement dans les informations ci-dessus.
- Si le client demande à se désabonner ou à arrêter de recevoir des messages, confirme la demande clairement ; si un canal de contact précis est mentionné ci-dessus, redirige-le vers celui-ci, sinon dis qu'un membre de l'équipe traitera la demande — n'invente jamais de lien, numéro ou mécanisme de désabonnement qui n'existe pas.`;

  // 4. Appel modèle — chemin conversationnel (Sonnet 5, avec repli Haiku
  //    automatique en cas d'erreur/timeout — voir lib/model-router.js).
  //    System prompt marqué cacheable : stable par client tant que le bot
  //    et le catalogue ne changent pas entre deux messages.
  let aiText = null;
  try {
    const result = await callModel({
      task: 'conversational',
      system: cacheableSystem(systemPrompt),
      messages: normalized,
      maxTokens: 500,
    });
    aiText = result.text?.trim();
  } catch (err) {
    console.error('[BOT] Model router error:', err.message);
    return;
  }

  if (!aiText) return;

  // 5. Parse des tags structurés générés par l'IA — jamais envoyés au client.
  //    [SHOW_PRODUCT: retailer_id] → déclenche l'envoi d'une fiche produit
  //    catalogue Meta en plus du texte (voir 5c / sendCatalogItem).
  //    [HESITATION: produit_ou_null] → mémorise une hésitation/refus client
  //    pour relance différée (voir leads_followup / followup-check.js).
  const showProductMatch = aiText.match(/\[SHOW_PRODUCT:\s*([^\]]+)\]/i);
  const hesitationMatch  = aiText.match(/\[HESITATION:\s*([^\]]+)\]/i);

  const cleanText = aiText
    .replace(/\[SHOW_PRODUCT:\s*[^\]]+\]/gi, '')
    .replace(/\[HESITATION:\s*[^\]]+\]/gi, '')
    .trim();

  // 5a. Hésitation détectée → upsert leads_followup, relance programmée à J+3
  if (hesitationMatch) {
    const rawProduct  = hesitationMatch[1].trim();
    const lastProduct = /^null$/i.test(rawProduct) ? null : rawProduct;
    const now         = new Date();
    const followupFor = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

    const { error: followupErr } = await supabase
      .from('leads_followup')
      .upsert({
        client_id:              clientId,
        customer_phone:         customerPhone,
        last_product_discussed: lastProduct,
        hesitation_detected_at: now.toISOString(),
        followup_scheduled_for: followupFor.toISOString(),
        followup_sent:          false,
        status:                 'hesitating',
        updated_at:             now.toISOString(),
      }, { onConflict: 'client_id,customer_phone' });

    if (followupErr) console.error('[BOT] leads_followup upsert error:', followupErr.message);
    else console.log('[BOT] Hésitation détectée — relance programmée:', followupFor.toISOString(), '| produit:', lastProduct);
  }

  // 5b. Envoi du texte nettoyé via Meta — comportement inchangé si l'IA n'a
  //     utilisé aucun tag (cleanText === aiText). Rien n'est envoyé si le
  //     texte ne contenait qu'un tag (ex: réponse = "[HESITATION: null]").
  let waMessageId = null;
  if (cleanText) {
    try {
      const waRes = await axios.post(
        `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
        { messaging_product: 'whatsapp', recipient_type: 'individual', to: customerPhone, type: 'text', text: { body: cleanText } },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      waMessageId = waRes.data?.messages?.[0]?.id || null;
    } catch (err) {
      console.error('[BOT] Meta send error:', err.response?.data || err.message);
      return;
    }

    // 6. Stocke la réponse avec created_at explicite pour garantir l'ordre
    const fallbackId = `bot-${inboundWaId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const { data: stored, error: storeErr } = await supabase
      .from('messages')
      .insert({
        client_id:      clientId,
        customer_phone: customerPhone,
        direction:      'outbound',
        content:        cleanText,
        wa_message_id:  waMessageId || fallbackId,
        media_url:      null,
        media_type:     null,
        is_read:        false,
        created_at:     new Date().toISOString(),
      })
      .select('id')
      .single();

    if (storeErr) console.error('[BOT] Store error:', storeErr.message, '|', storeErr.details, '|', storeErr.hint);
    else console.log('[BOT] OK — stored id:', stored?.id, '| history was:', msgs.length - 1, 'msgs');
  }

  // 5c. Produit demandé → on vérifie qu'il existe bien (actif) dans le
  //     catalogue de ce client avant d'envoyer, pour ne jamais transmettre à
  //     Meta un retailer_id halluciné par l'IA.
  if (showProductMatch) {
    const retailerId = showProductMatch[1].trim();
    const catalogId   = process.env.META_CATALOG_ID;

    if (!catalogId) {
      console.warn('[CATALOG] META_CATALOG_ID non configuré — envoi produit ignoré');
    } else {
      const { data: item, error: itemErr } = await supabase
        .from('catalog_items')
        .select('name')
        .eq('client_id', clientId)
        .eq('retailer_id', retailerId)
        .eq('active', true)
        .maybeSingle();

      if (itemErr) console.error('[CATALOG] Lookup error:', itemErr.message);

      if (!item) {
        console.warn('[CATALOG] retailer_id inconnu/inactif pour ce client — envoi ignoré:', retailerId);
      } else {
        const catalogWaId = await sendCatalogItem(phoneNumberId, accessToken, customerPhone, catalogId, retailerId);

        const fallbackCatalogId = `bot-catalog-${inboundWaId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const { error: catalogStoreErr } = await supabase
          .from('messages')
          .insert({
            client_id:      clientId,
            customer_phone: customerPhone,
            direction:      'outbound',
            content:        `[Fiche produit envoyée : ${item.name}]`,
            wa_message_id:  catalogWaId || fallbackCatalogId,
            media_url:      null,
            media_type:     null,
            is_read:        false,
            created_at:     new Date().toISOString(),
          });

        if (catalogStoreErr) console.error('[CATALOG] Store error:', catalogStoreErr.message);
        else console.log('[CATALOG] Fiche produit envoyée:', retailerId, '→', customerPhone);
      }
    }
  }
}

// ── ENVOI CATALOGUE PRODUIT WHATSAPP (Meta Commerce) ─────────────────────────
// Envoie un message WhatsApp de type "produit unique" (interactive/product),
// qui affiche l'image, le titre et le prix directement dans la conversation.
// Nécessite un catalogue Meta Commerce Manager connecté au compte WhatsApp
// Business (catalogId) et un produit existant dans ce catalogue, identifié
// par son retailer_id (voir table catalog_items). Retourne l'id du message
// WhatsApp envoyé (ou null en cas d'échec), au même format que l'envoi texte
// ci-dessus, pour permettre son enregistrement dans la table `messages`.
async function sendCatalogItem(phoneNumberId, accessToken, to, catalogId, retailerId) {
  try {
    const waRes = await axios.post(
      `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
      {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'interactive',
        interactive: {
          type: 'product',
          action: {
            catalog_id: catalogId,
            product_retailer_id: retailerId,
          },
        },
      },
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    return waRes.data?.messages?.[0]?.id || null;
  } catch (err) {
    console.error('[CATALOG] Envoi produit error:', err.response?.data || err.message);
    return null;
  }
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
async function handleNewClient(code, email, frontWabaId, frontPhoneNumberId) {
  console.log('[NEW_CLIENT] Code reçu pour:', email);

  // ★★★ FIX ★★★ — pas de redirect_uri ici : le code vient du SDK JS
  // (FB.login en popup avec config_id), pas d'une redirection OAuth
  // classique. Meta valide le redirect_uri contre celui "utilisé dans la
  // requête OAuth dialog" — comme il n'y en a pas eu, toute valeur envoyée
  // (même correcte pour d'autres flows) fait échouer l'échange avec
  // OAuthException code 100 / subcode 36008.
  let tokenData;
  try {
    const tokenRes = await axios.get('https://graph.facebook.com/v20.0/oauth/access_token', {
      params: {
        client_id    : process.env.META_APP_ID,
        client_secret: process.env.META_APP_SECRET,
        code         : code
      }
    });
    tokenData = tokenRes.data;
    console.log('[NEW_CLIENT] Token obtenu:', tokenData.token_type);
  } catch (err) {
    console.error('[NEW_CLIENT] Erreur échange token:', err.response?.data || err.message);
    throw new Error('Token exchange failed');
  }

  const accessToken = tokenData.access_token;

  // Source primaire : les IDs renvoyés par Meta via postMessage côté front
  // pendant l'Embedded Signup (fiable pour un numéro NEUF comme EXISTANT).
  let wabaId        = frontWabaId || null;
  let phoneNumberId = frontPhoneNumberId || null;
  let phoneNumber, wabaName;

  console.log('[NEW_CLIENT] IDs reçus du front — WABA:', wabaId, '| Phone:', phoneNumberId);

  // Repli : si le front n'a pas capté l'info (popup bloqué, event manqué…),
  // on retrouve le WABA via debug_token/granular_scopes.
  if (!wabaId) {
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
      console.log('[NEW_CLIENT] WABA ID (fallback debug_token):', wabaId);
    } catch (err) {
      console.error('[NEW_CLIENT] Erreur debug_token:', err.response?.data || err.message);
    }
  }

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
      console.log('[NEW_CLIENT] Numéros disponibles sur ce WABA:', JSON.stringify(phones));

      // Si on a déjà un phoneNumberId précis (venant du front), on préfère
      // retrouver CE numéro-là dans la liste plutôt que de prendre phones[0] —
      // un WABA existant peut contenir plusieurs numéros.
      const match = phoneNumberId ? phones?.find(p => p.id === phoneNumberId) : null;
      if (match) {
        phoneNumber = match.display_phone_number;
      } else if (phones?.length > 0) {
        // ★★★ FIX ★★★ — sans ID précis du front, phones[0] n'est pas
        // fiable : un WABA peut contenir le numéro de test Meta fourni par
        // défaut (souvent affiché "+1 555…") EN PLUS du vrai numéro
        // professionnel. On évite de prendre le numéro de test si un autre
        // choix existe.
        const isTestNumber = p => /^\+?1\s?555/.test(p.display_phone_number || '');
        const picked = phones.find(p => !isTestNumber(p)) || phones[0];
        phoneNumberId = phoneNumberId || picked.id;
        phoneNumber   = picked.display_phone_number;
      }
      console.log('[NEW_CLIENT] WABA Name:', wabaName, '| Phone choisi:', phoneNumber, '| phoneNumberId:', phoneNumberId);
    } catch (err) {
      console.error('[NEW_CLIENT] Erreur récup WABA:', err.response?.data || err.message);
    }
  }

  // Dernier repli : on a un phoneNumberId (du front) mais pas encore son
  // display_phone_number (ex: échec de la résolution WABA ci-dessus).
  if (phoneNumberId && !phoneNumber) {
    try {
      const phoneRes = await axios.get(`https://graph.facebook.com/v20.0/${phoneNumberId}`, {
        params: { fields: 'display_phone_number,verified_name', access_token: accessToken }
      });
      phoneNumber = phoneRes.data?.display_phone_number;
      wabaName = wabaName || phoneRes.data?.verified_name;
      console.log('[NEW_CLIENT] Phone résolu directement:', phoneNumber);
    } catch (err) {
      console.error('[NEW_CLIENT] Erreur récup phone_number_id:', err.response?.data || err.message);
    }
  }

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

  // ★★★ FIX ★★★ — l'edge /subscribed_apps existe sur le WABA, pas sur le
  // numéro de téléphone. L'appel précédent postait sur phoneNumberId et
  // échouait systématiquement (Graph error 100/33 "does not exist or does
  // not support this operation"), donc Meta n'envoyait jamais aucun
  // événement au webhook — c'est la cause de "je ne reçois plus les
  // messages" pour tout client connecté via l'Embedded Signup.
  if (wabaId) {
    try {
      await axios.post(
        `https://graph.facebook.com/v20.0/${wabaId}/subscribed_apps`,
        {},
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      console.log('[NEW_CLIENT] Webhook subscribed OK — WABA:', wabaId);
    } catch (err) {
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
        // ★★★ FIX ★★★ — ciblait 'All' auparavant : TOUS les clients
        // recevaient les notifs de TOUS les autres (fuite cross-tenant).
        // Le dashboard associe désormais chaque abonnement push à son
        // client via OneSignal.login(clientId) — on cible cet external_id.
        include_external_user_ids: [String(clientId)],
        channel_for_external_user_ids: 'push',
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
    console.warn('[GET] Vérification refusée — mode:', mode, '| token reçu:', token ? `"${token}" (len ${token.length})` : '(absent)', '| VERIFY_TOKEN configuré:', !!process.env.VERIFY_TOKEN);
    return { statusCode: 403, headers, body: 'Forbidden' };
  }

  // ── POST ───────────────────────────────────────────────────────────────────
  if (event.httpMethod === 'POST') {
    try {
      // ★★★ FIX ★★★
      // Netlify/AWS Lambda encode parfois event.body en base64 selon le
      // content-type de la requête entrante. Sans ce décodage :
      //   1. JSON.parse(event.body) plante silencieusement (base64 ≠ JSON)
      //      → capturé par le catch global → on renvoie 200 à Meta
      //      → Meta ne réessaie jamais, rien n'atteint Supabase, aucune erreur visible
      //   2. La signature HMAC calculée sur du base64 ne correspond JAMAIS
      //      aux bytes bruts signés par Meta → rejet 403 silencieux
      // C'est très probablement la cause de "je ne reçois plus les messages".
      const rawBody = event.isBase64Encoded
        ? Buffer.from(event.body, 'base64').toString('utf8')
        : event.body;

      const data = JSON.parse(rawBody);

      // ── CAS 1 : Nouveau client Embedded Signup ────────────────────────────
      if (data.type === 'NEW_CLIENT') {
        const { code, email, wabaId, phoneNumberId } = data;

        if (!code || !email) {
          return {
            statusCode: 400,
            headers,
            body: JSON.stringify({ error: 'Missing code or email' })
          };
        }

        const result = await handleNewClient(code, email, wabaId, phoneNumberId);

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
      // ★★★ FIX ★★★ — on vérifie la signature sur rawBody, pas event.body
      const metaSig = event.headers['x-hub-signature-256'] || event.headers['X-Hub-Signature-256'] || '';
      if (!verifyMetaSignature(rawBody, metaSig, process.env.META_APP_SECRET)) {
        if (process.env.META_APP_SECRET) {
          console.error('Meta webhook: signature invalide — requête rejetée');
          return { statusCode: 403, headers, body: 'Forbidden' };
        }
        console.warn('Meta webhook: META_APP_SECRET non configuré — validation sautée');
      }

      if (data.object !== 'whatsapp_business_account') {
        console.warn('[POST] data.object inattendu:', data.object, '| payload:', JSON.stringify(data).slice(0, 300));
        return { statusCode: 200, headers, body: 'EVENT_RECEIVED' };
      }

      const value = data.entry?.[0]?.changes?.[0]?.value;

      // Statuts de livraison/lecture
      if (value?.statuses) {
        console.log('[POST] Statuts reçus:', value.statuses.map(s => `${s.id}:${s.status}`).join(', '));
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
        console.warn('[POST] Ni statuses ni messages dans le payload — value:', JSON.stringify(value)?.slice(0, 300));
        return { statusCode: 200, headers, body: 'EVENT_RECEIVED' };
      }

      const message       = value.messages[0];
      const phoneId       = value.metadata.phone_number_id;
      const customerPhone = message.from;
      const msgType       = message.type;

      console.log('MSG TYPE:', msgType, '| FROM:', customerPhone);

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

      // Opt-out — détection par mots-clés (FR/EN/AR), JAMAIS confiée au LLM.
      // Court-circuite tout le pipeline conversationnel AVANT le moindre
      // appel au modèle : on désactive le bot pour ce contact, on envoie un
      // accusé de réception statique (pas généré par l'IA), et on s'arrête
      // là. Réutilise contact_notes.bot_disabled (colonne existante) — voir
      // aussi relance.js, qui doit vérifier ce même flag avant tout envoi
      // de campagne.
      if (messageContent && isOptOutMessage(messageContent)) {
        console.log('[OPT-OUT] Détecté —', customerPhone, '| message:', messageContent);
        const { error: optOutErr } = await supabase
          .from('contact_notes')
          .upsert({
            client_id:      client.id,
            customer_phone: customerPhone,
            bot_disabled:   true,
            updated_at:     new Date().toISOString(),
          }, { onConflict: 'client_id,customer_phone' });
        if (optOutErr) console.error('[OPT-OUT] contact_notes upsert error:', optOutErr.message);

        try {
          await axios.post(
            `https://graph.facebook.com/v21.0/${phoneId}/messages`,
            { messaging_product: 'whatsapp', recipient_type: 'individual', to: customerPhone, type: 'text',
              text: { body: 'Vous ne recevrez plus de messages automatiques de notre part. Répondez-nous à tout moment si vous changez d\'avis.' } },
            { headers: { Authorization: `Bearer ${accessToken}` } }
          );
        } catch (err) {
          console.error('[OPT-OUT] Échec accusé de réception:', err.response?.data || err.message);
        }

        return { statusCode: 200, headers, body: 'EVENT_RECEIVED' };
      }

      // Préférences de conversation (mute + bot désactivé) — un seul appel,
      // réutilisé pour le bot ET la notif push ci-dessous.
      let convNote = null;
      if (messageContent) {
        const { data } = await supabase
          .from('contact_notes')
          .select('muted, bot_disabled')
          .eq('client_id', client.id)
          .eq('customer_phone', customerPhone)
          .maybeSingle();
        convNote = data;
      }

      // Auto-réponse IA (texte uniquement) — sauf désactivée pour cette
      // conversation (toggle manuel dans le dashboard, ou auto-désactivée
      // après une relance sans réponse, voir relance.js).
      if (messageContent && !convNote?.bot_disabled) {
        try {
          await generateAndSendBotReply(client.id, customerPhone, messageContent, message.id, accessToken, phoneId);
        } catch (err) {
          console.error('[BOT] Échec auto-réponse:', err.message);
        }
      } else if (convNote?.bot_disabled) {
        console.log('[BOT] Désactivé pour cette conversation:', customerPhone);
      }

      // Push notification OneSignal — sauf conversation mise en muet
      if (messageContent) {
        if (convNote?.muted) {
          console.log('[ONESIGNAL] Conversation en muet — notif ignorée:', customerPhone);
        } else {
          const senderName = customerPhone.replace(/^33/, '0') || customerPhone;
          const preview = messageContent.length > 80 ? messageContent.slice(0, 80) + '…' : messageContent;
          sendPushNotification(senderName, preview, client.id).catch(e => {
            console.error('[ONESIGNAL] erreur async:', e.message);
          });
        }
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
