const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

exports.handler = async (event) => {
  // 1. Validation de Meta (GET)
  if (event.httpMethod === "GET") {
    const token = event.queryStringParameters["hub.verify_token"];
    const challenge = event.queryStringParameters["hub.challenge"];
    if (token === process.env.VERIFY_TOKEN) {
      return { statusCode: 200, body: challenge };
    }
    return { statusCode: 403, body: "Forbidden" };
  }

  // 2. Réception du message (POST)
  try {
    const data = JSON.parse(event.body);
    
    // ON ÉCRIT DANS LA TABLE DE DEBUG IMMÉDIATEMENT
    await supabase.from('debug_logs').insert([{ 
      etape: "APPEL REÇU", 
      info: "Un événement est arrivé de Meta",
      donnees: data 
    }]);

    const value = data.entry?.[0]?.changes?.[0]?.value;
    if (value && value.messages) {
      const phoneId = value.metadata.phone_number_id;
      const message = value.messages[0];

      // Recherche du client
      const { data: client } = await supabase
        .from('clients')
        .select('id')
        .eq('phone_number_id', phoneId)
        .single();

      if (client) {
        await supabase.from('messages').insert([{
          client_id: client.id,
          customer_phone: message.from,
          content: message.text?.body || "Média",
          direction: 'inbound'
        }]);
      } else {
        await supabase.from('debug_logs').insert([{ 
          etape: "ERREUR", 
          info: `ID ${phoneId} non trouvé dans la table clients` 
        }]);
      }
    }
  } catch (err) {
    // Si ça crash, on essaie de le dire à Supabase
    await supabase.from('debug_logs').insert([{ etape: "CRASH", info: err.message }]);
  }

  return { statusCode: 200, body: "OK" };
};
