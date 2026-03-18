const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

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

      if (data.object === "whatsapp_business_account") {
        const entry = data.entry?.[0];
        const changes = entry?.changes?.[0];
        const value = changes?.value;

        if (value && value.messages) {
          const message = value.messages[0];
          const phoneId = value.metadata.phone_number_id;
          const customerPhone = message.from;

          let messageContent = "";
          let mediaId = null;
          let mediaUrl = null;
          let mediaType = message.type;

          // Détection du contenu
          if (message.type === 'text') {
            messageContent = message.text.body;
          } else if (message.image) {
            mediaId = message.image.id;
            messageContent = message.image.caption || "Photo reçue";
          } else if (message.document) {
            mediaId = message.document.id;
            messageContent = message.document.filename || "Fichier reçu";
          } else if (message.video) {
            mediaId = message.video.id;
            messageContent = "Vidéo reçue";
          }

          // Si média, on récupère l'URL chez Meta
          if (mediaId) {
            try {
              const metaResponse = await axios.get(`https://graph.facebook.com/v21.0/${mediaId}`, {
                headers: { 'Authorization': `Bearer ${process.env.WHATSAPP_TOKEN}` }
              });
              mediaUrl = metaResponse.data.url;
            } catch (metaErr) {
              console.error("Erreur Meta Media:", metaErr.message);
            }
          }

          // Recherche du client dans Supabase
          const { data: client } = await supabase
            .from('clients')
            .select('id')
            .eq('phone_number_id', phoneId)
            .single();

          if (client) {
            await supabase.from('messages').insert([{
              client_id: client.id,
              customer_phone: customerPhone,
              content: messageContent,
              direction: 'inbound',
              wa_message_id: message.id,
              media_id: mediaId,
              media_url: mediaUrl,
              media_type: mediaType,
              is_read: false
            }]);
          }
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
