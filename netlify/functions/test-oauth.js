const axios = require('axios');

exports.handler = async (event) => {
  const headers = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
  
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: 'POST only' };
  }

  try {
    const { code } = JSON.parse(event.body);
    
    if (!code) return { 
      statusCode: 400, headers, 
      body: JSON.stringify({ error: 'Missing code' }) 
    };

    // Tenter l'échange OAuth
    const { data } = await axios.get('https://graph.facebook.com/v20.0/oauth/access_token', {
      params: {
        client_id:     process.env.META_APP_ID,
        client_secret: process.env.META_APP_SECRET,
        code:          code,
        redirect_uri:  process.env.META_REDIRECT_URI,
      }
    });

    return { 
      statusCode: 200, headers, 
      body: JSON.stringify({ 
        success: true, 
        token_preview: data.access_token?.slice(0, 20) + '…',
        token_type: data.token_type
      }) 
    };

  } catch (e) {
    return { 
      statusCode: 500, headers, 
      body: JSON.stringify({ 
        error: e.message, 
        meta_error: e.response?.data 
      }) 
    };
  }
};
