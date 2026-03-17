const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

exports.handler = async (event) => {
    // A. Validation Meta (GET)
    if (event.httpMethod === "GET") {
        const token = event.queryStringParameters["hub.verify_token"];
        const challenge = event.queryStringParameters["hub.challenge"];
        if (token === process.env.VERIFY_TOKEN) return { statusCode: 200, body: challenge };
        return { statusCode: 403, body: "Forbidden" };
    }

    // B. Réception de données (POST)
    console.log("--- NOUVEL APPEL REÇU ---");
    const data = JSON.parse(event.body || "{}");
    await supabase.from('debug_logs').insert([{ message: "Appel reçu", payload: data }]);
    console.log("Payload complet :", JSON.stringify(data));

    // C. Vérification de la structure Meta
    if (data.object === "whatsapp_business_account") {
        try {
            const entry = data.entry?.[0];
            const changes = entry?.changes?.[0];
            const value = changes?.value;

            if (value && value.messages) {
                const message = value.messages[0];
                const phoneId = value.metadata.phone_number_id; // L'ID envoyé par Meta
                const text = message.text?.body || "Média";

                console.log("ID reçu de Meta :", phoneId);
                console.log("Message de l'utilisateur :", text);

                // D. Recherche du client dans Supabase
                console.log("Recherche du client dans Supabase...");
                const { data: client, error: clientErr } = await supabase
                    .from('clients')
                    .select('id')
                    .eq('phone_number_id', phoneId)
                    .single();

                if (clientErr || !client) {
                    console.error("ERREUR : Aucun client trouvé avec l'ID", phoneId);
                    console.error("Détail erreur Supabase :", clientErr?.message);
                    return { statusCode: 200, body: "ID inconnu" };
                }

                console.log("Client trouvé ! ID interne :", client.id);

                // E. Insertion du message
                const { error: insertErr } = await supabase.from('messages').insert([{
                    client_id: client.id,
                    customer_phone: message.from,
                    content: text,
                    direction: 'inbound',
                    wa_message_id: message.id
                }]);

                if (insertErr) {
                    console.error("ERREUR INSERTION :", insertErr.message);
                } else {
                    console.log("SUCCÈS : Message enregistré en base !");
                }
            } else {
                console.log("Info : Notification reçue (statut, etc.) mais pas de message.");
            }
        } catch (err) {
            console.error("CRASH :", err.message);
        }
    }

    return { statusCode: 200, body: "OK" };
};
