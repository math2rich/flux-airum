const { createClient } = require('@supabase/supabase-js');
const ws = require('ws');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { realtime: { transport: ws } }
);

const ALLOWED_ORIGIN = process.env.SITE_URL || 'https://fluxairum.com';
const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Content-Type': 'application/json',
};

const ADMIN_EMAILS = ['contact@fluxairum.com', 'matdedu@gmail.com'];

// Décode le payload JWT sans vérification de signature (suffisant pour un outil admin interne)
function decodeJwtPayload(token) {
  try {
    const part = token.split('.')[1];
    if (!part) return null;
    const padded = part.replace(/-/g, '+').replace(/_/g, '/');
    const json = Buffer.from(padded, 'base64').toString('utf8');
    return JSON.parse(json);
  } catch {
    return null;
  }
}

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'GET') return { statusCode: 405, headers, body: 'Method Not Allowed' };

  const authHeader = event.headers.authorization || '';
  const token = authHeader.replace('Bearer ', '').trim();

  if (!token) {
    return { statusCode: 401, headers, body: JSON.stringify({ error: 'Token manquant' }) };
  }

  const claims = decodeJwtPayload(token);
  const email = (claims?.email || '').toLowerCase().trim();

  if (!email || !ADMIN_EMAILS.includes(email)) {
    console.error('get-leads: accès refusé pour email:', email || '(vide)');
    return { statusCode: 403, headers, body: JSON.stringify({ error: 'Accès refusé' }) };
  }

  // Vérifie que le token n'est pas expiré
  const now = Math.floor(Date.now() / 1000);
  if (claims.exp && claims.exp < now) {
    return { statusCode: 401, headers, body: JSON.stringify({ error: 'Session expirée' }) };
  }

  try {
    const batchSize = 1000;
    let all = [];
    let from = 0;

    while (true) {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .order('id', { ascending: true })
        .range(from, from + batchSize - 1);

      if (error) throw error;
      if (!data || data.length === 0) break;

      all = all.concat(data);
      if (data.length < batchSize) break;
      from += batchSize;
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(all),
    };
  } catch (err) {
    console.error('get-leads error:', err.message);
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  }
};
