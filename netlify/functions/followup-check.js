// netlify/functions/followup-check.js
// Scheduled function — tourne 1x/jour : relance les leads qui ont hésité ou
// refusé une proposition (voir generateAndSendBotReply / tag [HESITATION]
// dans webhook.js), 3 jours après la détection de l'hésitation, pour ne pas
// laisser un client intéressé retomber dans le silence sans nouvelle.
//
// Config dans netlify.toml :
//   [functions."followup-check"]
//   schedule = "0 8 * * *"   ← 10h Paris (été) / 9h Paris (hiver)

const axios = require('axios');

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

async function sbUpdate(table, qs, payload) {
  try {
    await axios.patch(`${SB()}/${table}?${qs}`, payload, {
      headers: sbHeaders({ Prefer: 'return=minimal' }),
    });
  } catch (e) {
    console.error('sbUpdate error:', e.response?.data || e.message);
  }
}

async function sbInsert(table, payload) {
  try {
    await axios.post(`${SB()}/${table}`, payload, {
      headers: sbHeaders({ Prefer: 'return=minimal' }),
    });
  } catch (e) {
    console.error('sbInsert error:', e.response?.data || e.message);
  }
}

// Message de relance — reprend le dernier produit discuté s'il est connu,
// reste générique sinon (hésitation sans produit précis, tag [HESITATION: null]).
function buildFollowupMessage(lastProductDiscussed) {
  if (lastProductDiscussed) {
    return `Hey, just checking back — still interested in the ${lastProductDiscussed}? Happy to help if you have any questions.`;
  }
  return `Hey, just checking back — still interested? Happy to help if you have any questions.`;
}

exports.handler = async () => {
  console.log('[FOLLOWUP-CHECK] start —', new Date().toISOString());

  const nowIso = new Date().toISOString();

  // Leads en attente de relance : hésitation détectée, échéance passée,
  // relance pas encore envoyée.
  const leads = await sbGet(
    'leads_followup',
    `status=eq.hesitating&followup_scheduled_for=lte.${nowIso}&followup_sent=eq.false&select=*&limit=500`
  );

  console.log('[FOLLOWUP-CHECK]', leads.length, 'lead(s) à relancer');

  if (!leads.length) {
    console.log('[FOLLOWUP-CHECK] aucun lead à relancer');
    return { statusCode: 200, body: 'OK — 0 relances' };
  }

  let sent = 0;
  let failed = 0;

  for (const lead of leads) {
    const clients = await sbGet(
      'clients',
      `id=eq.${lead.client_id}&select=id,access_token,phone_number_id&limit=1`
    );
    if (!clients.length) {
      console.warn('[FOLLOWUP-CHECK] client introuvable:', lead.client_id);
      continue;
    }
    const client = clients[0];

    if (!client.access_token || !client.phone_number_id) {
      console.warn('[FOLLOWUP-CHECK] tokens manquants pour client:', client.id);
      continue;
    }

    // Garde-fou conformité : ne jamais relancer un contact opté-out ou pour
    // qui le bot a été désactivé entre-temps — voir netlify/functions/lib/opt-out.js.
    const notes = await sbGet(
      'contact_notes',
      `client_id=eq.${lead.client_id}&customer_phone=eq.${encodeURIComponent(lead.customer_phone)}&select=bot_disabled&limit=1`
    );
    if (notes[0]?.bot_disabled) {
      console.log('[FOLLOWUP-CHECK] Ignoré (bot_disabled/opt-out) —', lead.customer_phone);
      await sbUpdate(
        'leads_followup',
        `client_id=eq.${lead.client_id}&customer_phone=eq.${encodeURIComponent(lead.customer_phone)}`,
        { followup_sent: true, status: 'skipped_opted_out', updated_at: new Date().toISOString() }
      );
      continue;
    }

    const message = buildFollowupMessage(lead.last_product_discussed);

    try {
      const waRes = await axios.post(
        `https://graph.facebook.com/v21.0/${client.phone_number_id}/messages`,
        {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: lead.customer_phone,
          type: 'text',
          text: { body: message },
        },
        {
          headers: {
            Authorization: `Bearer ${client.access_token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const waMessageId = waRes.data?.messages?.[0]?.id
        || `followup-${lead.id}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      // Marque la relance comme envoyée — ne repassera plus jamais dans
      // le filtre followup_sent=eq.false ci-dessus.
      await sbUpdate(
        'leads_followup',
        `id=eq.${lead.id}`,
        {
          followup_sent: true,
          status:        'followed_up',
          updated_at:    new Date().toISOString(),
        }
      );

      // Log dans l'historique de conversation existant, comme tout message
      // sortant (texte du bot, envoi manuel dashboard, relance générique).
      await sbInsert('messages', {
        client_id:      lead.client_id,
        customer_phone: lead.customer_phone,
        direction:      'outbound',
        content:        message,
        wa_message_id:  waMessageId,
        media_url:      null,
        media_type:     null,
        is_read:        false,
        created_at:     new Date().toISOString(),
      });

      console.log('[FOLLOWUP-CHECK] ✓ envoyé →', lead.customer_phone, '|', message.slice(0, 60));
      sent++;

    } catch (e) {
      console.error('[FOLLOWUP-CHECK] ✗ erreur →', lead.customer_phone, e.response?.data || e.message);
      failed++;
    }
  }

  console.log(`[FOLLOWUP-CHECK] terminé — ${sent} envoyées, ${failed} échecs`);
  return { statusCode: 200, body: `OK — ${sent} relances envoyées` };
};
