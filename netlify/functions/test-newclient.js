exports.handler = async (event) => {
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      META_REDIRECT_URI: process.env.META_REDIRECT_URI,
      META_APP_ID: process.env.META_APP_ID ? 'OK' : 'MANQUANT',
      META_APP_SECRET: process.env.META_APP_SECRET ? 'OK' : 'MANQUANT',
      SUPABASE_URL: process.env.SUPABASE_URL ? 'OK' : 'MANQUANT',
      SUPABASE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ? 'OK' : 'MANQUANT',
    })
  };
};
