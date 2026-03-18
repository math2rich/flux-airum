const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

exports.handler = async (event) => {
  // --- 1. CORS PREFLIGHT ---
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: 'Method Not Allowed' };
  }

  try {
    const { clientId, to, text } = JSON.parse(event.body);

    if (!clientId || !to || !text) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Paramètres manquants' }) };
    }

    // --- 2. RÉCUPÉRATION DU CLIENT ---
    const { data: client, error: clientError } = await supabase
      .from('clients')
      .select('*')
      .eq('id', clientId)
      .single();

    if (clientError || !client) {
      return { statusCode: 404, headers, body: JSON.stringify({ error: 'Client introuvable' }) };
    }

    // --- 3. DÉTECTION DU TYPE DE MESSAGE (Média ou Texte) ---
    let waPayload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: to
    };

    let isMedia = false;
    let detectedMediaType = null;
    let isUrl = false;

    // Vérifie si le texte envoyé est une URL (venant de Supabase Storage)
    try {
      new URL(text);
      isUrl = true;
    } catch (e) {
      isUrl = false;
    }

    if (isUrl && /\.(jpg|jpeg|png|gif|webp)(\?.*)?$/i.test(text)) {
      isMedia = true;
      detectedMediaType = 'image';
      waPayload.type = 'image';
      waPayload.image = { link: text };
    } else if (isUrl && /\.(pdf|doc|docx|xls|xlsx|zip)(\?.*)?$/i.test(text)) {
      isMedia = true;
      detectedMediaType = 'document';
      waPayload.type = 'document';
      
      // Extraction du nom du fichier pour l'affichage propre dans WhatsApp
      const urlParts = text.split('?')[0].split('/');
      const filename = urlParts[urlParts.length - 1] || 'Document';
      waPayload.document = { link: text, filename: filename };
    } else {
      waPayload.type = 'text';
      waPayload.text = { body: text };
    }

    // --- 4. ENVOI À L'API META ---
    let whatsappSent = false;
    let waMessageId = null;

    if (client.access_token && client.phone_number_id) {
      try {
        const waResponse = await axios.post(
          `https://graph.facebook.com/v21.0/${client.phone_number_id}/messages`,
          waPayload,
          { headers: { Authorization: `Bearer ${client.access_token}` } }
        );
        
        whatsappSent = true;
        // On capture l'ID officiel de Meta pour le suivi des accusés de réception
        if (waResponse.data?.messages?.[0]?.id) {
          waMessageId = waResponse.data.messages[0].id;
        }
      } catch (waError) {
        console.error('Erreur API WhatsApp:', waError.response?.data || waError.message);
        // Si l'envoi WhatsApp échoue (ex: règle des 24h), on arrête l'exécution ici
        return { 
          statusCode: 400, 
          headers, 
          body: JSON.stringify({ error: 'Échec de l\'envoi WhatsApp', details: waError.response?.data }) 
        };
      }
    }

    // --- 5. ENREGISTREMENT DANS SUPABASE ---
    const insertData = {
      client_id: clientId,
      customer_phone: to,
      direction: 'outbound',
      content: isMedia ? "" : text, // On ne met le texte que si ce n'est pas un média
      media_url: isMedia ? text : null,
      media_type: detectedMediaType,
      wa_message_id: waMessageId, // Vital pour les "double-coches" bleues
      is_read: false // Par défaut, non lu
    };

    const { error: insertError } = await supabase.from('messages').insert(insertData);

    if (insertError) {
      console.error('Erreur insertion Supabase:', insertError.message);
      return { statusCode: 500, headers, body: JSON.stringify({ error: insertError.message }) };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, whatsappSent, messageId: waMessageId })
    };

  } catch (error) {
    console.error('Erreur système critique:', error.message);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Erreur interne du serveur' })
    };
  }
};
