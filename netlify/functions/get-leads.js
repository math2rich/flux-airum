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

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'GET') return { statusCode: 405, headers, body: 'Method Not Allowed' };

  const authHeader = event.headers.authorization || '';
  const token = authHeader.replace('Bearer ', '').trim();

  if (!token) {
    return { statusCode: 401, headers, body: JSON.stringify({ error: 'Token manquant' }) };
  }

  // ★★★ FIX ★★★ — le payload JWT était lu sans jamais vérifier sa
  // signature : n'importe qui pouvait forger un token contenant
  // { email: "contact@fluxairum.com" } et passer le contrôle d'accès admin
  // ci-dessous sans avoir de compte valide. supabase.auth.getUser() vérifie
  // le token auprès du serveur Supabase Auth avant d'en lire les claims.
  const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
  const email = (user?.email || '').toLowerCase().trim();

  if (authErr || !user || !ADMIN_EMAILS.includes(email)) {
    console.error('get-leads: accès refusé pour email:', email || '(vide)');
    return { statusCode: 403, headers, body: JSON.stringify({ error: 'Accès refusé' }) };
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
