const axios = require('axios');

exports.handler = async (event) => {
  const headers = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };

  try {
    // Test 1 — Variables d'environnement
    const envCheck = {
      META_APP_ID:      !!process.env.META_APP_ID,
      META_APP_SECRET:  !!process.env.META_APP_SECRET,
      META_REDIRECT_URI: process.env.META_REDIRECT_URI,
      SUPABASE_URL:     !!process.env.SUPABASE_URL,
      SUPABASE_KEY:     !!process.env.SUPABASE_SERVICE_ROLE_KEY,
    };

    // Test 2 — Supabase accessible ?
    const { data: sbTest } = await axios.get(
      `${process.env.SUPABASE_URL}/rest/v1/clients?limit=1`,
      { headers: {
        apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`
      }}
    );

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        env: envCheck,
        supabase: 'OK — ' + sbTest.length + ' clients',
      })
    };
  } catch (e) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: e.message, detail: e.response?.data })
    };
  }
};
