const axios = require('axios');

// ── HELPERS SUPABASE ─────────────────────────────────────────────────────────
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
    throw e;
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

// ── STRIPE SIGNATURE VERIFICATION ───────────────────────────────────────────
const crypto = require('crypto');

function verifyStripeSignature(payload, signature, secret) {
  const parts = signature.split(',');
  const timestamp = parts.find(p => p.startsWith('t=')).slice(2);
  const v1 = parts.find(p => p.startsWith('v1=')).slice(3);

  const tolerance = 300; // 5 minutes
  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - parseInt(timestamp)) > tolerance) {
    throw new Error('Stripe webhook timestamp too old');
  }

  const signedPayload = `${timestamp}.${payload}`;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(signedPayload, 'utf8')
    .digest('hex');

  if (expected !== v1) {
    throw new Error('Stripe webhook signature invalid');
  }
  return true;
}

// ── NOTIFICATIONS EMAIL ──────────────────────────────────────────────────────
const EMAILJS_SERVICE  = 'service_ruq8hl9';
const EMAILJS_PUBKEY   = 'EKhc1K4Wusr3mE9uu';
const TEMPLATE_PAYMENT_FAILED = 'template_42191jl';

async function sendEmailJS(templateId, params) {
  try {
    await axios.post('https://api.emailjs.com/api/v1.0/email/send', {
      service_id:      EMAILJS_SERVICE,
      template_id:     templateId,
      user_id:         EMAILJS_PUBKEY,
      template_params: params,
    });
    console.log('[EMAIL] Envoyé — template:', templateId, '→', params.to_email || params.to_name);
  } catch (e) {
    console.error('[EMAIL] Erreur:', e.response?.data || e.message);
  }
}

async function sendAdminAlert(subject, message) {
  await sendEmailJS(EMAILJS_SERVICE, {
    to_email: 'contact@fluxairum.com',
    subject,
    message,
  });
}

async function sendPaymentFailedEmail(client, attemptCount, amountDue, currency, isBlocked) {
  if (!client?.email) return;
  const amount = `${(amountDue / 100).toLocaleString('fr-FR')} ${currency.toUpperCase()}`;
  const date   = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  await sendEmailJS(TEMPLATE_PAYMENT_FAILED, {
    to_email:   client.email,
    to_name:    client.business_name || client.email,
    attempt:    String(attemptCount),
    amount,
    blocked:    isBlocked ? 'true' : '',
    date,
  });
}

// ── HANDLER PRINCIPAL ────────────────────────────────────────────────────────
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, stripe-signature',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers: CORS, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers: CORS, body: 'Method Not Allowed' };

  const stripeSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = event.headers['stripe-signature'];

  // Vérifier la signature Stripe
  try {
    verifyStripeSignature(event.body, signature, stripeSecret);
  } catch (e) {
    console.error('Signature invalide:', e.message);
    return { statusCode: 400, headers: CORS, body: JSON.stringify({ error: e.message }) };
  }

  let stripeEvent;
  try {
    stripeEvent = JSON.parse(event.body);
  } catch (e) {
    return { statusCode: 400, headers: CORS, body: JSON.stringify({ error: 'Invalid JSON' }) };
  }

  console.log('[STRIPE] Event:', stripeEvent.type);

  const obj = stripeEvent.data.object;

  try {
    switch (stripeEvent.type) {

      // ── PAIEMENT RÉUSSI ────────────────────────────────────────────────────
      case 'invoice.paid': {
        const customerId = obj.customer;
        const subscriptionId = obj.subscription;
        const amountPaid = obj.amount_paid;
        const currency = obj.currency;
        const periodStart = obj.period_start ? new Date(obj.period_start * 1000).toISOString() : null;
        const periodEnd = obj.period_end ? new Date(obj.period_end * 1000).toISOString() : null;
        const nextInvoice = periodEnd;

        console.log('[STRIPE] Paiement reçu — customer:', customerId, 'montant:', amountPaid / 100, currency.toUpperCase());

        // Trouver le client dans Supabase
        const clients = await sbGet('clients', `stripe_customer_id=eq.${encodeURIComponent(customerId)}&limit=1`);
        if (!clients.length) {
          console.warn('[STRIPE] Client non trouvé pour customer:', customerId);
          break;
        }
        const client = clients[0];

        // Activer le compte + mettre à jour les infos
        await sbUpdate('clients', `id=eq.${client.id}`, {
          is_active: true,
          status: 'active',
          subscription_status: 'active',
          stripe_subscription_id: subscriptionId || client.stripe_subscription_id,
          plan_amount: amountPaid,
          plan_currency: currency,
          next_invoice_date: nextInvoice,
        });

        // Enregistrer le paiement
        await sbInsert('payments', {
          client_id: client.id,
          stripe_invoice_id: obj.id,
          stripe_payment_id: obj.payment_intent,
          amount: amountPaid,
          currency,
          status: 'paid',
          invoice_url: obj.hosted_invoice_url,
          invoice_pdf: obj.invoice_pdf,
          period_start: periodStart,
          period_end: periodEnd,
        });

        // Alerte admin
        await sbInsert('payment_alerts', {
          client_id: client.id,
          type: 'payment_succeeded',
          message: `Paiement reçu : ${amountPaid / 100} ${currency.toUpperCase()} — ${client.business_name || client.email}`,
        });

        console.log('[STRIPE] Compte activé ✓ — client:', client.email);
        break;
      }

      // ── PAIEMENT ÉCHOUÉ ────────────────────────────────────────────────────
      case 'invoice.payment_failed': {
        const customerId = obj.customer;
        const attemptCount = obj.attempt_count || 1;

        console.warn('[STRIPE] Paiement échoué — customer:', customerId, 'tentative:', attemptCount);

        const clients = await sbGet('clients', `stripe_customer_id=eq.${encodeURIComponent(customerId)}&limit=1`);
        if (!clients.length) break;
        const client = clients[0];

        // Bloquer après 3 tentatives
        if (attemptCount >= 3) {
          await sbUpdate('clients', `id=eq.${client.id}`, {
            is_active: false,
            status: 'payment_failed',
            subscription_status: 'past_due',
          });
          console.warn('[STRIPE] Compte bloqué après 3 échecs — client:', client.email);
        } else {
          await sbUpdate('clients', `id=eq.${client.id}`, {
            subscription_status: 'past_due',
          });
        }

        // Enregistrer l'échec
        await sbInsert('payments', {
          client_id: client.id,
          stripe_invoice_id: obj.id,
          amount: obj.amount_due || 0,
          currency: obj.currency || 'eur',
          status: 'failed',
        });

        // Alerte admin
        await sbInsert('payment_alerts', {
          client_id: client.id,
          type: 'payment_failed',
          message: `Paiement échoué (tentative ${attemptCount}/3) — ${client.business_name || client.email} — ${(obj.amount_due || 0) / 100} ${(obj.currency || 'eur').toUpperCase()}`,
          resolved: false,
        });

        // Email au client
        await sendPaymentFailedEmail(
          client,
          attemptCount,
          obj.amount_due || 0,
          obj.currency || 'eur',
          attemptCount >= 3
        );

        // Alerte admin (via console log — pas de 2ème template EmailJS)
        console.warn(`[STRIPE] ⚠️ Paiement échoué — ${client.email} — tentative ${attemptCount}/3 — ${(obj.amount_due||0)/100} ${(obj.currency||'eur').toUpperCase()} — ${attemptCount>=3?'COMPTE BLOQUÉ':'Stripe relancera'}`);

        break;
      }

      // ── ABONNEMENT ANNULÉ ──────────────────────────────────────────────────
      case 'customer.subscription.deleted': {
        const customerId = obj.customer;
        const subscriptionId = obj.id;

        console.warn('[STRIPE] Abonnement annulé — subscription:', subscriptionId);

        const clients = await sbGet('clients', `stripe_customer_id=eq.${encodeURIComponent(customerId)}&limit=1`);
        if (!clients.length) break;
        const client = clients[0];

        await sbUpdate('clients', `id=eq.${client.id}`, {
          is_active: false,
          status: 'cancelled',
          subscription_status: 'cancelled',
          stripe_subscription_id: null,
        });

        await sbInsert('payment_alerts', {
          client_id: client.id,
          type: 'subscription_cancelled',
          message: `Abonnement annulé — ${client.business_name || client.email}`,
          resolved: false,
        });

        console.warn(`[STRIPE] 🔴 Abonnement annulé — ${client.email} — compte désactivé`);

        console.log('[STRIPE] Compte désactivé — client:', client.email);
        break;
      }

      // ── ABONNEMENT CRÉÉ / MIS À JOUR ──────────────────────────────────────
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const customerId = obj.customer;
        const subscriptionId = obj.id;
        const status = obj.status;

        const clients = await sbGet('clients', `stripe_customer_id=eq.${encodeURIComponent(customerId)}&limit=1`);
        if (!clients.length) break;
        const client = clients[0];

        await sbUpdate('clients', `id=eq.${client.id}`, {
          stripe_subscription_id: subscriptionId,
          subscription_status: status,
          is_active: status === 'active' || status === 'trialing',
        });

        console.log('[STRIPE] Subscription mise à jour — status:', status, '— client:', client.email);
        break;
      }

      // ── FIN DE PÉRIODE D'ESSAI ────────────────────────────────────────────
      case 'customer.subscription.trial_will_end': {
        const customerId = obj.customer;
        const trialEnd = new Date(obj.trial_end * 1000).toISOString();

        const clients = await sbGet('clients', `stripe_customer_id=eq.${encodeURIComponent(customerId)}&limit=1`);
        if (!clients.length) break;
        const client = clients[0];

        await sbInsert('payment_alerts', {
          client_id: client.id,
          type: 'trial_ending',
          message: `Période d'essai se termine le ${new Date(obj.trial_end * 1000).toLocaleDateString('fr-FR')} — ${client.business_name || client.email}`,
          resolved: false,
        });

        console.warn(`[STRIPE] ⏳ Fin d'essai dans 3 jours — ${client.email}`);

        break;
      }

      default:
        console.log('[STRIPE] Événement ignoré:', stripeEvent.type);
    }

  } catch (err) {
    console.error('[STRIPE] Erreur traitement:', err.message);
    return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: err.message }) };
  }

  return { statusCode: 200, headers: CORS, body: JSON.stringify({ received: true }) };
};
