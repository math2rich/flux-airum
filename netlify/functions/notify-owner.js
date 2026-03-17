const nodemailer = require('nodemailer');
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

exports.handler = async (event) => {
    const { clientId } = JSON.parse(event.body);

    try {
        // 1. Récupérer les infos du client qui a cliqué
        const { data: client } = await supabase
            .from('clients')
            .select('*')
            .eq('id', clientId)
            .single();

        // 2. Configurer le transporteur SMTP (Vos réglages OVH)
        const transporter = nodemailer.createTransport({
            host: "ssl0.ovh.net",
            port: 465,
            secure: true,
            auth: {
                user: process.env.SMTP_USER, // Votre email pro (ex: contact@fluxairum.com)
                pass: process.env.SMTP_PASS  // Votre mot de passe email
            }
        });

        // 3. Envoyer l'alerte sur VOTRE email perso
        await transporter.sendMail({
            from: `"Fluxairum Alert" <${process.env.SMTP_USER}>`,
            to: "VOTRE_EMAIL_PERSO@gmail.com", // <--- Là où vous voulez recevoir l'alerte
            subject: `🚀 Nouvelle demande d'injection : ${client.business_name}`,
            html: `
                <div style="font-family: sans-serif; padding: 20px; border: 1px solid #25D366;">
                    <h2>Demande d'Injection de Cash</h2>
                    <p><strong>Client :</strong> ${client.business_name}</p>
                    <p><strong>Email :</strong> ${client.user_id} (ID utilisateur)</p>
                    <p><strong>Numéro WhatsApp :</strong> ${client.phone_number_id}</p>
                    <hr>
                    <p>Connecte-toi à Supabase pour analyser ses derniers messages et préparer la campagne de relance.</p>
                </div>
            `
        });

        return { statusCode: 200, body: "Alerte envoyée" };
    } catch (error) {
        console.error(error);
        return { statusCode: 500, body: "Erreur lors de l'envoi de l'alerte" };
    }
};