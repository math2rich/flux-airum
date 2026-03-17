const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

exports.handler = async (event) => {

  // CORS preflight
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: 'Method Not Allowed' };
  }

  try {
    const { clientId, to, text } = JSON.parse(event.body);

    if (!clientId || !to || !text) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Missing clientId, to, or text' }) };
    }

    // 1. Récupérer le Token et le PhoneID du client dans Supabase
    const { data: client, error: clientError } = await supabase
      .from('clients')
      .select('*')
      .eq('id', clientId)
      .single();

    if (clientError || !client) {
      return { statusCode: 404, headers, body: JSON.stringify({ error: 'Client introuvable' }) };
    }

    // 2. Envoyer le message via l'API Meta (si access_token configuré)
    let whatsappSent = false;
    if (client.access_token && client.phone_number_id) {
      try {
        await axios.post(
          `https://graph.facebook.com/v18.0/${client.phone_number_id}/messages`,
          {
            messaging_product: 'whatsapp',
            to: to,
            type: 'text',
            text: { body: text }
          },
          { headers: { Authorization: `Bearer ${client.access_token}` } }
        );
        whatsappSent = true;
        console.log('WhatsApp envoyé à', to);
      } catch (waError) {
        console.error('Erreur WhatsApp:', waError.response?.data || waError.message);
        // On continue quand même pour sauvegarder le message
      }
    }

    // 3. Enregistrer le message dans Supabase
    const { error: insertError } = await supabase.from('messages').insert({
      client_id: clientId,
      customer_phone: to,
      direction: 'outbound',
      content: text
    });

    if (insertError) {
      console.error('Erreur insertion:', insertError.message);
      return { statusCode: 500, headers, body: JSON.stringify({ error: insertError.message }) };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, whatsappSent })
    };

  } catch (error) {
    console.error('Erreur système:', error.message);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
