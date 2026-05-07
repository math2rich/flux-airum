// netlify/functions/relance.js
// Scheduled function — tourne 2x/jour : 9h et 18h (heure Paris)
// Config dans netlify.toml :
//   [functions."relance"]
//   schedule = "0 7,16 * * *"   ← 9h et 18h Paris = 7h et 16h UTC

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

// Détermine si on est le matin (9h) ou le soir (18h)
function isMorning() {
  const hour = new Date().getUTCHours();
  return hour < 12; // avant midi UTC = run du matin
}

// Génère le message de relance selon le contexte mémorisé
function buildRelanceMessage(memory, bizName) {
  const morning = isMorning();
  const greeting = morning ? 'Bonsoir' : 'Bonjour';

  // Si on a des infos sur le projet
  if (memory.activite || memory.dimensions || memory.region) {
    const parts = [];
    if (memory.activite) parts.push(memory.activite);
    if (memory.dimensions) parts.push(`${memory.dimensions}`);
    if (memory.region) parts.push(memory.region);
    const context = parts.join(', ');

    return `${greeting} ! 👋 Nous revenons vers vous concernant votre projet${context ? ` (${context})` : ''}. Notre équipe est disponible pour répondre à vos questions et préparer un devis personnalisé. N'hésitez pas à nous écrire !`;
  }

  // Relance générique si pas d'infos
  return `${greeting} ! 👋 Vous avez contacté ${bizName} ce${morning ? ' matin' : ' soir'}. Notre équipe est disponible pour répondre à vos questions. N'hésitez pas à nous écrire !`;
}

exports.handler = async () => {
  console.log('[RELANCE] start —', new Date().toISOString());

  const morning = isMorning();
  console.log('[RELANCE] run:', morning ? 'soir (relance contacts matin)' : 'matin (relance contacts soir)');

  // Fenêtre : contacts du matin si run du soir, contacts du soir si run du matin
  // "matin" = entre 5h et 13h UTC | "soir" = entre 13h et 23h UTC
  const now = new Date();
  const todayUTC = now.toISOString().slice(0, 10); // YYYY-MM-DD

  let windowStart, windowEnd;
  if (morning) {
    // Run du matin → relancer les contacts du soir précédent (13h-23h UTC hier)
    const yesterday = new Date(now - 86400000).toISOString().slice(0, 10);
    windowStart = `${yesterday}T13:00:00.000Z`;
    windowEnd   = `${yesterday}T23:59:59.999Z`;
  } else {
    // Run du soir → relancer les contacts du matin (5h-13h UTC aujourd'hui)
    windowStart = `${todayUTC}T05:00:00.000Z`;
    windowEnd   = `${todayUTC}T13:00:00.000Z`;
  }

  console.log('[RELANCE] fenêtre:', windowStart, '→', windowEnd);

  // Chercher les mémoires avec last_contact_at dans la fenêtre
  // ET qui n'ont pas encore reçu de relance aujourd'hui
  // ET dont le lead n'est pas encore converti
  const memories = await sbGet(
    'conversation_memory',
    `last_contact_at=gte.${windowStart}&last_contact_at=lte.${windowEnd}&lead_score=neq.converted&relance_count=lt.3&select=*`
  );

  console.log('[RELANCE]', memories.length, 'contacts à relancer');

  if (!memories.length) {
    console.log('[RELANCE] aucun contact à relancer');
    return { statusCode: 200, body: 'OK — 0 relances' };
  }

  let sent = 0;
  let failed = 0;

  for (const memory of memories) {
    // Vérifier qu'on n'a pas déjà relancé aujourd'hui
    if (memory.relance_sent_at) {
      const lastRelance = new Date(memory.relance_sent_at);
      const todayStart  = new Date(`${todayUTC}T00:00:00.000Z`);
      if (lastRelance >= todayStart) {
        console.log('[RELANCE] skip — déjà relancé aujourd\'hui:', memory.customer_phone);
        continue;
      }
    }

    // Récupérer le client pour avoir access_token et phone_number_id
    const clients = await sbGet(
      'clients',
      `id=eq.${memory.client_id}&select=id,access_token,phone_number_id,business_name&limit=1`
    );
    if (!clients.length) {
      console.warn('[RELANCE] client introuvable:', memory.client_id);
      continue;
    }
    const client = clients[0];

    if (!client.access_token || !client.phone_number_id) {
      console.warn('[RELANCE] access_token ou phone_number_id manquant pour client:', client.id);
      continue;
    }

    // Récupérer le bot actif pour le nom du business
    const bots = await sbGet('bots', `client_id=eq.${client.id}&active=eq.true&limit=1`);
    const bizName = bots[0]?.biz_name || client.business_name || 'notre équipe';

    const message = buildRelanceMessage(memory, bizName);

    try {
      await axios.post(
        `https://graph.facebook.com/v21.0/${client.phone_number_id}/messages`,
        {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: memory.customer_phone,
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

      // Mettre à jour la mémoire
      await sbUpdate(
        'conversation_memory',
        `client_id=eq.${memory.client_id}&customer_phone=eq.${encodeURIComponent(memory.customer_phone)}`,
        {
          relance_sent_at: new Date().toISOString(),
          relance_count:   (memory.relance_count || 0) + 1,
          updated_at:      new Date().toISOString(),
        }
      );

      console.log('[RELANCE] envoyé →', memory.customer_phone, '|', message.slice(0, 60));
      sent++;

    } catch (e) {
      console.error('[RELANCE] erreur envoi →', memory.customer_phone, e.response?.data || e.message);
      failed++;
    }
  }

  console.log(`[RELANCE] terminé — ${sent} envoyées, ${failed} échecs`);
  return { statusCode: 200, body: `OK — ${sent} relances envoyées` };
};