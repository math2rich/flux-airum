// netlify/functions/relance.js
// Scheduled function — tourne 2x/jour : 9h et 18h (heure Paris)
// Config dans netlify.toml :
//   [functions."relance"]
//   schedule = "0 7,16 * * *"   ← 9h et 18h Paris = 7h et 16h UTC (heure d'été)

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

async function sbUpsert(table, payload, onConflict) {
  try {
    await axios.post(`${SB()}/${table}?on_conflict=${onConflict}`, payload, {
      headers: sbHeaders({ Prefer: 'resolution=merge-duplicates,return=minimal' }),
    });
  } catch (e) {
    console.error('sbUpsert error:', e.response?.data || e.message);
  }
}

// Heure Paris en tenant compte de l'heure d'été / hiver
function getParisHour() {
  const now = new Date();
  const parisStr = now.toLocaleString('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', hour12: false });
  return parseInt(parisStr, 10);
}

// Run du soir (16h UTC / 18h Paris) → relancer les contacts du matin
// Run du matin (7h UTC / 9h Paris) → relancer les contacts du soir précédent
function isSoirRun() {
  const parisHour = getParisHour();
  return parisHour >= 16; // 16h-23h Paris = run du soir
}

// Calcule la fenêtre de contacts à relancer selon le run
function getContactWindow() {
  const now = new Date();

  // Offset Paris en minutes
  const parisOffset = parseInt(
    new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris', timeZoneName: 'short' })
      .split('GMT')[1]?.split(':')[0] || '1',
    10
  ) * 60;

  const soirRun = isSoirRun();

  if (soirRun) {
    // Run du soir → relancer contacts qui ont écrit ce matin (6h-12h Paris)
    const todayParis = new Date(now.getTime());
    const start = new Date(todayParis);
    start.setHours(6 - (parisOffset / 60), 0, 0, 0);
    const end = new Date(todayParis);
    end.setHours(12 - (parisOffset / 60), 0, 0, 0);
    return { start: start.toISOString(), end: end.toISOString(), label: 'soir → relance contacts matin' };
  } else {
    // Run du matin → relancer contacts qui ont écrit hier soir (18h-23h Paris)
    const yesterday = new Date(now.getTime() - 86400000);
    const start = new Date(yesterday);
    start.setHours(18 - (parisOffset / 60), 0, 0, 0);
    const end = new Date(yesterday);
    end.setHours(23 - (parisOffset / 60), 59, 59, 999);
    return { start: start.toISOString(), end: end.toISOString(), label: 'matin → relance contacts soir précédent' };
  }
}

function buildRelanceMessage(memory, bizName) {
  const soirRun = isSoirRun();
  const greeting = soirRun ? 'Bonsoir' : 'Bonjour';

  if (memory.activite || memory.dimensions || memory.region) {
    const parts = [];
    if (memory.activite)   parts.push(memory.activite);
    if (memory.dimensions) parts.push(memory.dimensions);
    if (memory.region)     parts.push(memory.region);
    const context = parts.join(', ');

    return `${greeting} ! 👋 Nous revenons vers vous concernant votre projet${context ? ` (${context})` : ''}. Notre équipe est disponible pour répondre à vos questions et préparer un devis personnalisé. N'hésitez pas à nous écrire !`;
  }

  return `${greeting} ! 👋 Vous avez contacté ${bizName} aujourd'hui. Notre équipe est disponible pour répondre à vos questions. N'hésitez pas à nous écrire !`;
}

exports.handler = async () => {
  console.log('[RELANCE] start —', new Date().toISOString());
  console.log('[RELANCE] heure Paris:', getParisHour() + 'h', '| run:', isSoirRun() ? 'soir' : 'matin');

  const window = getContactWindow();
  console.log('[RELANCE]', window.label);
  console.log('[RELANCE] fenêtre:', window.start, '→', window.end);

  // Chercher les mémoires :
  // - last_contact_at dans la fenêtre horaire
  // - PAS encore relancé (relance_count = 0) ← UNE SEULE relance max
  // - lead pas converti
  const memories = await sbGet(
    'conversation_memory',
    `last_contact_at=gte.${window.start}&last_contact_at=lte.${window.end}&relance_count=eq.0&lead_score=neq.converted&select=*`
  );

  console.log('[RELANCE]', memories.length, 'contacts éligibles');

  if (!memories.length) {
    console.log('[RELANCE] aucun contact à relancer');
    return { statusCode: 200, body: 'OK — 0 relances' };
  }

  let sent = 0;
  let failed = 0;

  for (const memory of memories) {
    // Récupérer le client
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
      console.warn('[RELANCE] tokens manquants pour client:', client.id);
      continue;
    }

    // Garde-fou conformité : ne jamais envoyer à un contact opté-out ou pour
    // qui le bot a été désactivé (bascule manuelle dashboard, ou détection
    // d'opt-out dans webhook.js — voir lib/opt-out.js). Un contact_disabled
    // qui n'a pas répondu à une relance ne doit jamais en recevoir une autre
    // automatiquement.
    const notes = await sbGet(
      'contact_notes',
      `client_id=eq.${memory.client_id}&customer_phone=eq.${encodeURIComponent(memory.customer_phone)}&select=bot_disabled&limit=1`
    );
    if (notes[0]?.bot_disabled) {
      console.log('[RELANCE] Ignoré (bot_disabled/opt-out) —', memory.customer_phone);
      continue;
    }

    // Nom du bot/business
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

      // Marquer comme relancé — relance_count passe à 1, ne repassera plus jamais par eq.0
      await sbUpdate(
        'conversation_memory',
        `client_id=eq.${memory.client_id}&customer_phone=eq.${encodeURIComponent(memory.customer_phone)}`,
        {
          relance_sent_at: new Date().toISOString(),
          relance_count:   1,
          updated_at:      new Date().toISOString(),
        }
      );

      // Le contact n'a pas répondu malgré la relance : on désactive le bot
      // pour cette conversation, un humain doit reprendre la main plutôt
      // que de laisser l'IA continuer à relancer seule.
      await sbUpsert(
        'contact_notes',
        {
          client_id:      memory.client_id,
          customer_phone: memory.customer_phone,
          bot_disabled:   true,
          updated_at:     new Date().toISOString(),
        },
        'client_id,customer_phone'
      );

      console.log('[RELANCE] ✓ envoyé →', memory.customer_phone, '|', message.slice(0, 60));
      sent++;

    } catch (e) {
      console.error('[RELANCE] ✗ erreur →', memory.customer_phone, e.response?.data || e.message);
      failed++;
    }
  }

  console.log(`[RELANCE] terminé — ${sent} envoyées, ${failed} échecs`);
  return { statusCode: 200, body: `OK — ${sent} relances envoyées` };
};
