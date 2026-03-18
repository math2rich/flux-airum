const { createClient } = require('@supabase/supabase-js');
const axios = require('axios'); // Nécessaire pour appeler l'API Meta Media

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
  if (event.httpMethod === "OPTIONS") return { statusCode: 200, headers, body: "" };

  if (event.httpMethod === "GET") {
    const mode = event.queryStringParameters["hub.mode"];
    const token = event.queryStringParameters["hub.verify_token"];
    const challenge = event.queryStringParameters["hub.challenge"];

    if (mode === "subscribe" && token === process.env.VERIFY_TOKEN) {
      return { statusCode: 200, headers, body: challenge };
    }
    return { statusCode: 403, headers, body: "Forbidden" };
  }

  if (event.httpMethod === "POST") {
    try {
      const data = JSON.parse(event.body);
      
      if (data.object === "whatsapp_business_account") {
        const value = data.entry?.[0]?.changes?.[0]?.value;

        if (value && value.messages) {
          const message = value.messages[0];
          const phoneId = value.metadata.phone_number_id;
          const customerPhone = message.from;
          
          // --- LOGIQUE DE DÉTECTION DE CONTENU ---
          let messageContent = "";
          let mediaId = null;
          let mediaType = message.type; // 'text', 'image', 'document', etc.

          if (message.type === 'text') {
            messageContent = message.text.body;
          } else if (message.image) {
            messageId = message.image.id;
            messageContent = message.image.caption || "Photo reçue";
          } else if (message.document) {
            messageId = message.document.id;
            messageContent = message.document.filename || "Fichier reçu";
          } else if (message.video) {
            messageId = message.video.id;
            messageContent = "Vidéo reçue";
          } else {
            messageContent = "Type de message non supporté";
          }

          // Étape A : Chercher le client
          const { data: client } = await supabase
            .from('clients')
            .select('id')
            .eq('phone_number_id', phoneId)
            .single();

          if (client) {
            // Étape B : Enregistrer le message
            // NOTE: Ajoutez les colonnes 'media_id' et 'media_type' dans votre table 'messages' sur Supabase
            const { error: insertError } = await supabase
              .from('messages')
              .insert([{
                client_id: client.id,
                customer_phone: customerPhone,
                content: messageContent,
                direction: 'inbound',
                wa_message_id: message.id,
                media_id: messageId,      // On stocke l'ID pour récupérer l'URL plus tard
                media_type: mediaType      // Pour savoir comment l'afficher sur le dashboard
              }]);

            if (insertError) console.error("Erreur insertion:", insertError.message);
          }
        }
      }
      return { statusCode: 200, headers, body: "EVENT_RECEIVED" };
    } catch (err) {
      return { statusCode: 500, headers, body: err.message };
    }
  }
  return { statusCode: 405, headers, body: "Method Not Allowed" };
};
