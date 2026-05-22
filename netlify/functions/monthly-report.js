const axios = require('axios');

// ── CONFIG ───────────────────────────────────────────────────────────────────
const EMAILJS_SERVICE  = 'service_ruq8hl9';
const EMAILJS_PUBKEY   = 'EKhc1K4Wusr3mE9uu';
const TEMPLATE_REPORT  = 'template_report_monthly'; // ← à remplacer par ton template ID

// ── SUPABASE ─────────────────────────────────────────────────────────────────
function sbHeaders() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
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

// ── EMAIL ────────────────────────────────────────────────────────────────────
async function sendReport(params) {
  try {
    await axios.post('https://api.emailjs.com/api/v1.0/email/send', {
      service_id:      EMAILJS_SERVICE,
      template_id:     TEMPLATE_REPORT,
      user_id:         EMAILJS_PUBKEY,
      template_params: params,
    });
    console.log('[REPORT] Envoyé à:', params.to_email);
  } catch (e) {
    console.error('[REPORT] Erreur email:', e.response?.data || e.message);
  }
}

// ── COMPUTE STATS ────────────────────────────────────────────────────────────
async function computeStats(clientId) {
  const now   = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString();
  const end   = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const msgs = await sbGet(
    'messages',
    `client_id=eq.${clientId}&created_at=gte.${start}&created_at=lt.${end}&select=direction,customer_phone,created_at&limit=5000`
  );

  const sent  = msgs.filter(m => m.direction === 'outbound').length;
  const recv  = msgs.filter(m => m.direction === 'inbound').length;
  const total = sent + recv;

  // Contacts contactés et ayant répondu
  const contacted = new Set(msgs.filter(m => m.direction === 'outbound').map(m => m.customer_phone));
  const replied   = new Set(msgs.filter(m => m.direction === 'inbound').map(m => m.customer_phone));
  const rate      = contacted.size > 0 ? Math.round((replied.size / contacted.size) * 100) : 0;

  // Top 5 contacts
  const volMap = {};
  msgs.forEach(m => { volMap[m.customer_phone] = (volMap[m.customer_phone] || 0) + 1; });
  const top5 = Object.entries(volMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([phone, count]) => `${phone} (${count} msg)`)
    .join(', ');

  // Mois du rapport
  const moisNoms = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
  const mois = moisNoms[now.getMonth() - 1 < 0 ? 11 : now.getMonth() - 1];
  const annee = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();

  return {
    mois: `${mois} ${annee}`,
    sent:         String(sent),
    recv:         String(recv),
    total:        String(total),
    contacted:    String(contacted.size),
    replied:      String(replied.size),
    rate:         `${rate}%`,
    top5:         top5 || 'Aucune conversation ce mois',
  };
}

// ── HANDLER ──────────────────────────────────────────────────────────────────
exports.handler = async (event) => {
  console.log('[REPORT] Début envoi rapports mensuels —', new Date().toISOString());

  // Récupérer tous les clients actifs avec email
  const clients = await sbGet(
    'clients',
    'is_active=eq.true&select=id,email,business_name,phone_number&limit=500'
  );

  if (!clients.length) {
    console.log('[REPORT] Aucun client actif');
    return { statusCode: 200, body: 'No clients' };
  }

  console.log('[REPORT] Clients à traiter:', clients.length);

  let success = 0, errors = 0;

  for (const client of clients) {
    if (!client.email) { errors++; continue; }

    try {
      const stats = await computeStats(client.id);
      const date  = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

      await sendReport({
        to_email:      client.email,
        to_name:       client.business_name || client.email,
        business_name: client.business_name || 'Votre entreprise',
        phone_number:  client.phone_number  || '—',
        mois:          stats.mois,
        sent:          stats.sent,
        recv:          stats.recv,
        total:         stats.total,
        contacted:     stats.contacted,
        replied:       stats.replied,
        rate:          stats.rate,
        top5:          stats.top5,
        date,
      });

      success++;
      // Attendre 500ms entre chaque envoi pour ne pas spam EmailJS
      await new Promise(r => setTimeout(r, 500));

    } catch (e) {
      console.error('[REPORT] Erreur client', client.email, ':', e.message);
      errors++;
    }
  }

  console.log(`[REPORT] Terminé — ${success} envoyés, ${errors} erreurs`);
  return {
    statusCode: 200,
    body: JSON.stringify({ success, errors, total: clients.length })
  };
};
