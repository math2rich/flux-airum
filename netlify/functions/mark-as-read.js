const axios = require('axios');

exports.handler = async (event) => {
  const ALLOWED_ORIGIN = process.env.SITE_URL || 'https://fluxairum.com';
  const headers = {
    'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  // Réponse immédiate pour les requêtes de pré-vérification (OPTIONS)
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: "Method Not Allowed" };
  }


  try {
    const { message_id, phone_number_id } = JSON.parse(event.body);

    if (!message_id || !phone_number_id) {
      return { 
        statusCode: 400, 
        headers, 
        body: JSON.stringify({ error: "Paramètres message_id ou phone_number_id manquants" }) 
      };
    }

    // 2. Appel à l'API Meta Graph
    const url = `https://graph.facebook.com/v21.0/${phone_number_id}/messages`;

    await axios.post(url, {
      messaging_product: "whatsapp",
      status: "read",
      message_id: message_id // Doit être le wa_message_id (ex: wamid.HBgL...)
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.WHATSAPP_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });

    console.log(`Message ${message_id} marqué comme lu.`);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true })
    };

  } catch (error) {
    console.error("Erreur Meta Mark-as-read:", error.response?.data || error.message);
    
    return {
      statusCode: error.response?.status || 500,
      headers,
      body: JSON.stringify({ 
        error: "Impossible de marquer comme lu", 
        details: error.response?.data || error.message 
      })
    };
  }
};