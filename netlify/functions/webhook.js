const { createClient } = require('@supabase/supabase-js');

// Initialisation du client Supabase avec les variables d'environnement
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Headers CORS pour permettre les appels depuis le navigateur
const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
};

exports.handler = async (event) => {

  // --- 0. PREFLIGHT CORS ---
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  // --- 1. VALIDATION DU WEBHOOK (Méthode GET) ---
  if (event.httpMethod === "GET") {
    const mode = event.queryStringParameters["hub.mode"];
    const token = event.queryStringParameters["hub.verify_token"];
    const challenge = event.queryStringParameters["hub.challenge"];

    if (mode && token) {
      if (mode === "subscribe" && token === process.env.VERIFY_TOKEN) {
        console.log("WEBHOOK_VERIFIED");
        return { statusCode: 200, headers, body: challenge };
      }
    }
    return { statusCode: 403, headers, body: "Forbidden" };
  }

  // --- 2. RÉCEPTION DES MESSAGES (Méthode POST) ---
  if (event.httpMethod === "POST") {
    try {
      const data = JSON.parse(event.body);
      console.log("POST reçu:", JSON.stringify(data).substring(0, 500));

      // Vérifier que l'événement provient bien de WhatsApp
      if (data.object === "whatsapp_business_account") {
        const entry = data.entry?.[0];
        const changes = entry?.changes?.[0];
        const value = changes?.value;

        // On vérifie s'il y a un nouveau message
        if (value && value.messages) {
          const message = value.messages[0];
          const phoneId = value.metadata.phone_number_id;
          const customerPhone = message.from;
          const messageContent = message.text?.body || "Message média ou autre";

          console.log("Message reçu de:", customerPhone, "pour phoneId:", phoneId);

          // Étape A : Chercher le client dans Supabase via son phone_number_id
          const { data: client, error: clientError } = await supabase
            .from('clients')
            .select('id')
            .eq('phone_number_id', phoneId)
            .single();

          if (client) {
            console.log("Client trouvé:", client.id);

            // Étape B : Enregistrer le message entrant
            const { error: insertError } = await supabase
              .from('messages')
              .insert([{
                client_id: client.id,
                customer_phone: customerPhone,
                content: messageContent,
                direction: 'inbound',
                wa_message_id: message.id
              }]);

            if (insertError) {
              console.error("Erreur insertion message:", insertError.message);
            } else {
              console.log("Message inséré avec succès !");
            }
          } else {
            // Étape C : Log d'erreur si l'ID Meta n'est pas dans la table 'clients'
            console.error("Client introuvable pour phoneId:", phoneId, clientError?.message);
            await supabase.from('debug_logs').insert([{
              etape: "ERREUR_CLIENT_INTROUVABLE",
              info: `L'ID Meta ${phoneId} ne correspond à aucun client en base.`,
              donnees: data
            }]);
          }
        } else {
          console.log("Événement reçu mais pas de message (statut, accusé, etc.)");
        }
      }

      return { statusCode: 200, headers, body: "EVENT_RECEIVED" };
    } catch (err) {
      console.error("Erreur système:", err.message);
      return { statusCode: 500, headers, body: "Internal Server Error" };
    }
  }

  return { statusCode: 405, headers, body: "Method Not Allowed" };
};
