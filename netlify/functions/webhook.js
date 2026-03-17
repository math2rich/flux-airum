const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

exports.handler = async (event) => {
    // Vérification Meta (GET)
    if (event.httpMethod === "GET") {
        const token = event.queryStringParameters["hub.verify_token"];
        const challenge = event.queryStringParameters["hub.challenge"];
        if (token === process.env.VERIFY_TOKEN) return { statusCode: 200, body: challenge };
        return { statusCode: 403, body: "Forbidden" };
    }

    const data = JSON.parse(event.body || "{}");

    // Inscription (NEW_CLIENT)
    if (data.type === 'NEW_CLIENT') {
        const { email, token } = data;
        try {
            const metaRes = await axios.get(`https://graph.facebook.com/v18.0/me/whatsapp_business_accounts?access_token=${token}`);
            const wabaId = metaRes.data.data[0].id;
            const phoneRes = await axios.get(`https://graph.facebook.com/v18.0/${wabaId}/phone_numbers?access_token=${token}`);
            const phoneId = phoneRes.data.data[0].id;

            let userId;
            const { data: authUser, error: authError } = await supabase.auth.admin.createUser({ email, email_confirm: true });

            if (authError && authError.message.includes('already exists')) {
                const { data: users } = await supabase.auth.admin.listUsers();
                userId = users.users.find(u => u.email === email).id;
            } else {
                userId = authUser.user.id;
            }

            await supabase.from('clients').upsert({ 
                business_name: "Nouveau Client", waba_id: wabaId, phone_number_id: phoneId,
                access_token: token, user_id: userId, campaign_status: 'Prête'
            }, { onConflict: 'waba_id' });

            await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: 'https://www.fluxairum.com/dashboard.html' } });
            return { statusCode: 200, body: JSON.stringify({ status: "success" }) };
        } catch (err) {
            return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
        }
    }
    return { statusCode: 200, body: "OK" };
};