const axios = require('axios');

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

function sbHeaders(extra = {}) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

const SB = () => process.env.SUPABASE_URL + '/rest/v1';

async function sbGet(table, qs) {
  try {
    const { data } = await axios.get(`${SB()}/${table}?${qs}`, { headers: sbHeaders() });
    return Array.isArray(data) ? data : (data ? [data] : []);
  } catch (e) {
    console.error('sbGet error:', e.response?.data || e.message);
    return [];
  }
}

async function sbUpsert(table, payload, conflict) {
  try {
    await axios.post(`${SB()}/${table}?on_conflict=${conflict}`, payload, {
      headers: sbHeaders({ Prefer: 'resolution=merge-duplicates,return=minimal' }),
    });
  } catch (e) {
    console.error('sbUpsert error:', e.response?.data || e.message);
  }
}

async function sbUpdate(table, qs, payload) {
  try {
    await axios.patch(`${SB()}/${table}?${qs}`, payload, {
      headers: sbHeaders({ Prefer: 'return=minimal' }),
    });
  } catch (e) {
    console.error('sbUpdate error:', e.response?.data || e.message);
  }
}

// ── MÉMOIRE : extraire les infos clés + résumé via IA ────────────────────────
async function updateMemory(clientId, customerPhone, apiMessages, apiKey) {
  try {
    const { data } = await axios.post(
      'https://api.anthropic.com/v1/messages',
      {
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 300,
        system: `Tu analyses une conversation et extrais les informations clés en JSON uniquement.
Réponds UNIQUEMENT avec ce JSON, sans texte avant ou après :
{
  "activite": "type d'activité mentionné ou null",
  "dimensions": "dimensions mentionnées ou null",
  "region": "région/département mentionné ou null",
  "budget": "budget mentionné ou null",
  "urgence": true ou false,
  "lead_score": "new|warm|hot|converted",
  "summary": "résumé en 1-2 phrases de la conversation et du besoin du client"
}

Règles lead_score :
- "new" : premier contact, pas d'infos
- "warm" : a répondu aux questions, projet défini
- "hot" : urgent, devis demandé, ou a dit vouloir être contacté
- "converted" : a pris RDV ou contacté l'équipe`,
        messages: [
          {
            role: 'user',
            content: `Voici la conversation :\n${apiMessages.map(m => `${m.role === 'user' ? 'Client' : 'Bot'}: ${m.content}`).join('\n')}`
          }
        ],
      },
      {
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'Content-Type': 'application/json',
        },
      }
    );

    const raw = data.content?.[0]?.text || '{}';
    const clean = raw.replace(/```json|```/g, '').trim();
    const info = JSON.parse(clean);

    await sbUpsert('conversation_memory', {
      client_id:       clientId,
      customer_phone:  customerPhone,
      activite:        info.activite    || null,
      dimensions:      info.dimensions  || null,
      region:          info.region      || null,
      budget:          info.budget      || null,
      urgence:         info.urgence     || false,
      lead_score:      info.lead_score  || 'warm',
      summary:         info.summary     || null,
      last_contact_at: new Date().toISOString(),
      updated_at:      new Date().toISOString(),
    }, 'client_id,customer_phone');

    console.log('[MEMORY] mise à jour OK — score:', info.lead_score);
  } catch (e) {
    console.error('[MEMORY] erreur:', e.message);
  }
}

// ── AUTO-REPLY ────────────────────────────────────────────────────────────────
async function autoReply(clientId, phoneId, customerPhone, accessToken, currentMessage, inboundWaId) {
  console.log('[BOT] start — client:', clientId);

  // Anti-doublon
  const dedupeId = `reply-${inboundWaId}`;
  const alreadyReplied = await sbGet('messages', `wa_message_id=eq.${encodeURIComponent(dedupeId)}&limit=1`);
  if (alreadyReplied.length > 0) { console.log('[BOT] déjà traité, skip'); return; }

  // 1. Bot actif
  let bots = await sbGet('bots', `client_id=eq.${clientId}&active=eq.true&limit=1`);
  if (!bots.length) bots = await sbGet('bots', 'active=eq.true&limit=1');
  if (!bots.length) { console.log('[BOT] aucun bot actif'); return; }
  const bot = bots[0];
  console.log('[BOT] bot:', bot.biz_name);

  // 2. Mémoire longue durée — récupérer le contexte des sessions précédentes
  const memories = await sbGet(
    'conversation_memory',
    `client_id=eq.${clientId}&customer_phone=eq.${encodeURIComponent(customerPhone)}&limit=1`
  );
  const memory = memories[0] || null;

  // Construire le contexte mémorisé à injecter dans le system prompt
  let memoryContext = '';
  if (memory?.summary || memory?.activite) {
    memoryContext = '\n\n--- MÉMOIRE DES CONVERSATIONS PRÉCÉDENTES ---\n';
    if (memory.summary)    memoryContext += `Résumé : ${memory.summary}\n`;
    if (memory.activite)   memoryContext += `Activité connue : ${memory.activite}\n`;
    if (memory.dimensions) memoryContext += `Dimensions connues : ${memory.dimensions}\n`;
    if (memory.region)     memoryContext += `Région connue : ${memory.region}\n`;
    if (memory.urgence)    memoryContext += `URGENT : oui\n`;
    memoryContext += 'IMPORTANT : Tu te souviens de ces infos. Ne repose JAMAIS une question déjà répondue dans les sessions précédentes.\n';
    memoryContext += '---\n';
  }

  // 3. Historique session courante (30 min)
  const windowStart = new Date(Date.now() - 30 * 60 * 1000).toISOString();
  const history = await sbGet(
    'messages',
    `client_id=eq.${clientId}&customer_phone=eq.${encodeURIComponent(customerPhone)}&created_at=gte.${windowStart}&order=created_at.asc&limit=30`
  );
  console.log('[BOT] historique (30min):', history.length, 'msgs');

  const historyWithoutCurrent = history.filter(m => m.wa_message_id !== inboundWaId);

  // 4. Construire les messages Anthropic
  const mapped = historyWithoutCurrent
    .filter(m => m.content?.trim())
    .map(m => ({
      role: m.direction === 'inbound' ? 'user' : 'assistant',
      content: m.content.trim(),
    }));

  const apiMessages = [];
  for (const msg of mapped) {
    const last = apiMessages[apiMessages.length - 1];
    if (last && last.role === msg.role) {
      last.content += '\n' + msg.content;
    } else {
      apiMessages.push({ ...msg });
    }
  }

  while (apiMessages.length && apiMessages[0].role === 'assistant') apiMessages.shift();

  const lastMsg = apiMessages[apiMessages.length - 1];
  if (lastMsg && lastMsg.role === 'user') {
    if (lastMsg.content !== currentMessage) lastMsg.content += '\n' + currentMessage;
  } else {
    apiMessages.push({ role: 'user', content: currentMessage });
  }

  console.log('[BOT] apiMessages:', apiMessages.length, 'msgs');

  // 5. System prompt + mémoire injectée
  const rawScript = (bot.system_prompt || bot.biz_info || '').trim();
  const baseSystem = rawScript
    || `Tu es l'assistant de "${bot.biz_name}". Réponds en français de manière concise (2-3 phrases max). Ne te présente jamais comme une IA. Une seule question à la fois.`;

  const system = baseSystem + memoryContext;
  console.log('[BOT] mémoire injectée:', memory ? 'oui' : 'non');

  // 6. API Anthropic
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) { console.error('[BOT] ANTHROPIC_API_KEY manquant'); return; }

  let replyText;
  try {
    const { data } = await axios.post(
      'https://api.anthropic.com/v1/messages',
      { model: 'claude-haiku-4-5-20251001', max_tokens: 350, system, messages: apiMessages },
      { headers: { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'Content-Type': 'application/json' } }
    );
    replyText = (data.content?.[0]?.text || '').replace(/\[SHOW_CTA\]/gi, '').trim();
    console.log('[BOT] Anthropic OK:', replyText?.slice(0, 80));
  } catch (e) {
    console.error('[BOT] Anthropic error:', e.response?.data || e.message);
    return;
  }

  if (!replyText) { console.warn('[BOT] réponse vide'); return; }

  // 7. Envoi WhatsApp
  if (!accessToken) { console.error('[BOT] access_token manquant'); return; }

  try {
    const { data: wd } = await axios.post(
      `https://graph.facebook.com/v21.0/${phoneId}/messages`,
      {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: customerPhone,
        type: 'text',
        text: { body: replyText },
      },
      { headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' } }
    );
    console.log('[BOT] envoyé OK — waId:', wd.messages?.[0]?.id ?? null);
  } catch (e) {
    console.error('[BOT] WhatsApp ERREUR:', JSON.stringify(e.response?.data || e.message));
    return;
  }

  // 8. Stocker la réponse (+1s pour ordre correct)
  try {
    await axios.post(
      `${process.env.SUPABASE_URL}/rest/v1/messages`,
      {
        client_id:      clientId,
        customer_phone: customerPhone,
        direction:      'outbound',
        content:        replyText,
        wa_message_id:  dedupeId,
        is_read:        false,
        created_at:     new Date(Date.now() + 1000).toISOString(),
      },
      {
        headers: {
          apikey:        process.env.SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
          'Content-Type': 'application/json',
          Prefer:        'return=minimal',
        },
      }
    );
    console.log('[BOT] réponse stockée ✓');
  } catch (e) {
    console.error('[BOT] erreur stockage:', e.response?.data || e.message);
  }

  // 9. Mettre à jour la mémoire longue durée (async, non bloquant)
  const allMessages = [...apiMessages, { role: 'assistant', content: replyText }];
  updateMemory(clientId, customerPhone, allMessages, apiKey).catch(e => {
    console.error('[MEMORY] erreur async:', e.message);
  });
}

// ── HANDLER ───────────────────────────────────────────────────────────────────
exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers: CORS, body: '' };

  if (event.httpMethod === 'GET') {
    const p = event.queryStringParameters || {};
    if (p['hub.mode'] === 'subscribe' && p['hub.verify_token'] === process.env.VERIFY_TOKEN) {
      return { statusCode: 200, headers: CORS, body: p['hub.challenge'] };
    }
    return { statusCode: 403, headers: CORS, body: 'Forbidden' };
  }

  if (event.httpMethod !== 'POST') return { statusCode: 405, headers: CORS, body: 'Method Not Allowed' };

  try {
    const body = JSON.parse(event.body);

    // Nouveau client Embedded Signup
    if (body.type === 'NEW_CLIENT') {
      const { code, email } = body;
      if (!code || !email) return { statusCode: 400, headers: CORS, body: JSON.stringify({ error: 'Missing code or email' }) };

      const { data: tokenData } = await axios.get('https://graph.facebook.com/v20.0/oauth/access_token', {
        params: { client_id: process.env.META_APP_ID, client_secret: process.env.META_APP_SECRET, code, redirect_uri: process.env.META_REDIRECT_URI },
      });
      const accessToken = tokenData.access_token;

      let wabaId = null, phoneNumberId = null, phoneNumber = null, wabaName = null;
      try {
        const { data: dbg } = await axios.get('https://graph.facebook.com/v20.0/debug_token', {
          params: { input_token: accessToken, access_token: `${process.env.META_APP_ID}|${process.env.META_APP_SECRET}` },
        });
        const wabaScope = (dbg.data?.granular_scopes || []).find(s => s.scope === 'whatsapp_business_management');
        wabaId = wabaScope?.target_ids?.[0] || null;
      } catch (e) { console.warn('debug_token error:', e.message); }

      if (wabaId) {
        try {
          const { data: waba } = await axios.get(`https://graph.facebook.com/v20.0/${wabaId}`, {
            params: { fields: 'name,phone_numbers', access_token: accessToken },
          });
          wabaName = waba.name;
          const phones = waba.phone_numbers?.data;
          if (phones?.length) { phoneNumberId = phones[0].id; phoneNumber = phones[0].display_phone_number; }
        } catch (e) { console.warn('WABA fetch error:', e.message); }
      }

      await sbUpsert('clients', {
        email, access_token: accessToken, waba_id: wabaId, phone_number_id: phoneNumberId,
        phone_number: phoneNumber, business_name: wabaName, connected_at: new Date().toISOString(), status: 'active',
      }, 'email');

      if (phoneNumberId) {
        try {
          await axios.post(`https://graph.facebook.com/v20.0/${phoneNumberId}/subscribed_apps`, {},
            { headers: { Authorization: `Bearer ${accessToken}` } });
        } catch (e) { console.warn('subscribe warning:', e.message); }
      }

      return { statusCode: 200, headers: CORS, body: JSON.stringify({ success: true }) };
    }

    // Événements WhatsApp
    if (body.object !== 'whatsapp_business_account') return { statusCode: 200, headers: CORS, body: 'OK' };

    const value = body.entry?.[0]?.changes?.[0]?.value;

    if (value?.statuses) {
      for (const s of value.statuses) {
        if (['delivered', 'read', 'failed'].includes(s.status)) {
          await sbUpdate('messages', `wa_message_id=eq.${encodeURIComponent(s.id)}`, { wa_status: s.status });
        }
      }
      return { statusCode: 200, headers: CORS, body: 'OK' };
    }

    if (!value?.messages) return { statusCode: 200, headers: CORS, body: 'OK' };

    const message       = value.messages[0];
    const phoneId       = value.metadata.phone_number_id;
    const customerPhone = message.from;
    const msgType       = message.type;
    console.log('MSG:', msgType, 'FROM:', customerPhone);

    const clients = await sbGet('clients', `phone_number_id=eq.${encodeURIComponent(phoneId)}&select=id,access_token&limit=1`);
    if (!clients.length) { console.warn('Client not found:', phoneId); return { statusCode: 200, headers: CORS, body: 'OK' }; }
    const client = clients[0];

    let messageContent = null, mediaType = null;

    if (msgType === 'text') {
      messageContent = message.text.body;
    } else if (msgType === 'button') {
      messageContent = message.button.text;
    } else if (msgType === 'interactive') {
      const i = message.interactive;
      messageContent = i.type === 'button_reply' ? i.button_reply.title : (i.list_reply?.title || null);
    } else if (msgType === 'image') {
      mediaType = 'image'; messageContent = message.image.caption || null;
    } else if (msgType === 'document') {
      mediaType = 'document'; messageContent = message.document.filename || null;
    } else if (msgType === 'audio') {
      mediaType = 'audio';
    } else if (msgType === 'video') {
      mediaType = 'video';
    }

    if (!messageContent && !mediaType) return { statusCode: 200, headers: CORS, body: 'OK' };

    await sbUpsert('messages', {
      client_id:      client.id,
      customer_phone: customerPhone,
      content:        messageContent,
      direction:      'inbound',
      wa_message_id:  message.id,
      media_type:     mediaType,
      is_read:        false,
      created_at:     new Date().toISOString(),
    }, 'wa_message_id');

    if (messageContent) {
      await autoReply(client.id, phoneId, customerPhone, client.access_token, messageContent, message.id);
    }

    return { statusCode: 200, headers: CORS, body: 'OK' };
    
} catch (err) {
    console.error('Webhook crash:', err.message, err.stack);
    return { statusCode: 200, headers: CORS, body: JSON.stringify({ error: err.message, detail: err.response?.data }) };
  }
};
