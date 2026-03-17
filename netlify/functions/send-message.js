const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

exports.handler = async (event) => {
  const { clientId, to, text } = JSON.parse(event.body);

  try {
    // 1. Récupérer le Token et le PhoneID du paysagiste dans Supabase
    const { data: client } = await supabase.from('clients').select('*').eq('id', clientId).single();

    // 2. Envoyer le message via l'API Meta
    await axios.post(`https://graph.facebook.com/v18.0/${client.phone_number_id}/messages`, {
      messaging_product: "whatsapp",
      to: to,
      type: "text",
      text: { body: text }
    }, {
      headers: { Authorization: `Bearer ${client.access_token}` }
    });

    // 3. Enregistrer la réponse dans votre historique Supabase
    await supabase.from('messages').insert({
      client_id: clientId,
      customer_phone: to,
      direction: 'outbound',
      content: text
    });

    return { statusCode: 200, body: JSON.stringify({ success: true }) };
  } catch (error) {
    return { statusCode: 500, body: JSON.stringify(error.response.data) };
  }
};