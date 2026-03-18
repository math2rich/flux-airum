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
  if (event.httpMethod === "OPTIONS") return { statusCode: 200, headers, body: "" };

  // --- 1. VALIDATION ---
  if (event.httpMethod === "GET") {
    const mode = event.queryStringParameters["hub.mode"];
    const token = event.queryStringParameters["hub.verify_token"];
    const challenge = event.queryStringParameters["hub.challenge"];

    if (mode === "subscribe" && token === process.env.VERIFY_TOKEN) {
      return { statusCode: 200, headers, body: challenge };
    }
    return { statusCode: 403, headers, body: "Forbidden" };
  }

  // --- 2. RÉCEPTION ---
  if (event.httpMethod === "POST") {
    try {
      const data = JSON.parse(event.body);
      
      if (data.object === "whatsapp_business_account") {
        const value = data.entry?.[0]?.changes?.[0]?.value;

        if (value && value.messages) {
          const message = value.messages[0];
          const phoneId = value.metadata.phone_number_id;
          const customerPhone = message.from;
          
          let messageContent = "";
          let mediaId = null;
          let mediaUrl = null;
          let mediaType = message.type; 

          // --- LOGIQUE DE DÉTECTION ET RÉCUPÉRATION MÉDIA ---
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
          } else if (message.audio) {
            mediaId = message.audio.id;
            messageContent = "Vocal reçu";
          }

          // SI MÉDIA DÉTECTÉ : On va chercher l'URL temporaire chez Meta
          if (mediaId) {
            try {
              const metaResponse = await axios.get(`https://graph.facebook.com/v21.0/${mediaId}`, {
                headers: { 'Authorization': `Bearer ${process.env.WHATSAPP_TOKEN}` }
              });
              mediaUrl = metaResponse.data.url; // C'est cette URL que le Dashboard affichera
            } catch (metaErr) {
              console.error("Erreur API Meta Media:", metaErr.response?.data || metaErr.message);
            }
          }

          // Étape A : Chercher le client
          const { data: client } = await supabase
            .from('clients')
            .select('id')
            .eq('phone_number_id', phoneId)
            .single();

          if (client) {
            // Étape B : Enregistrer le message avec TOUTES les colonnes
            const { error: insertError } = await supabase
              .from('messages')
              .insert([{
                client_id: client.id,
                customer_phone: customerPhone,
                content: messageContent,
                direction: 'inbound',
                wa_message_id: message.id,
                media_id: mediaId,      // ID technique Meta
                media_url: mediaUrl,    // URL temporaire pour l'affichage
                media_type: mediaType   // Type pour le Dashboard
              }]);

            if (insertError) console.error("Erreur insertion Supabase:", insertError.message);
          }
        }
      }
      return { statusCode: 200, headers, body: "EVENT_RECEIVED" };
    } catch (err) {
      console.error("Erreur globale Webhook:", err.message);
      return { statusCode: 500, headers, body: err.message };
    }
  }
  return { statusCode: 405, headers, body: "Method Not Allowed" };
};
  return { statusCode: 405, headers, body: "Method Not Allowed" };
};
