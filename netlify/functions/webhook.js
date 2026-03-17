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

    const payload = JSON.parse(event.body || "{}");

    // ON ÉCRIT TOUT CE QUI ARRIVE DANS SUPABASE
    await supabase.from('debug_logs').insert([{ 
        etape: "APPEL REÇU", 
        info: "Meta a envoyé quelque chose", 
        donnees: payload 
    }]);

    if (payload.object === "whatsapp_business_account") {
        try {
            const value = payload.entry?.[0]?.changes?.[0]?.value;
            if (value && value.messages) {
                const phoneId = value.metadata.phone_number_id;
                
                // LOG DE L'ID REÇU
                await supabase.from('debug_logs').insert([{ 
                    etape: "ANALYSE ID", 
                    info: `ID reçu de Meta : ${phoneId}` 
                }]);

                const { data: client, error: clientErr } = await supabase
                    .from('clients')
                    .select('id')
                    .eq('phone_number_id', phoneId)
                    .single();

                if (clientErr || !client) {
                    await supabase.from('debug_logs').insert([{ 
                        etape: "ERREUR CLIENT", 
                        info: `ID ${phoneId} non trouvé dans la table clients`,
                        donnees: { error: clientErr?.message }
                    }]);
                    return { statusCode: 200, body: "Client inconnu" };
                }

                // TENTATIVE D'INSERTION DU MESSAGE
                const { error: insertErr } = await supabase.from('messages').insert([{
                    client_id: client.id,
                    customer_phone: value.messages[0].from,
                    content: value.messages[0].text?.body || "Média",
                    direction: 'inbound',
                    wa_message_id: value.messages[0].id
                }]);

                if (insertErr) {
                    await supabase.from('debug_logs').insert([{ 
                        etape: "ERREUR INSERTION", 
                        info: insertErr.message 
                    }]);
                } else {
                    await supabase.from('debug_logs').insert([{ 
                        etape: "SUCCÈS", 
                        info: "Message enregistré !" 
                    }]);
                }
            }
        } catch (err) {
            await supabase.from('debug_logs').insert([{ etape: "CRASH", info: err.message }]);
        }
    }

    return { statusCode: 200, body: "OK" };
};
