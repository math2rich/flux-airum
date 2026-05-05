const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

exports.handler = async (event) => {
  // Endpoint de debug — accès restreint à l'admin uniquement
  const authHeader = event.headers.authorization || '';
  const token = authHeader.replace('Bearer ', '').trim();
  if (!token) {
    return { statusCode: 401, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'Non autorisé' }) };
  }
  const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
  if (authErr || !user || user.email !== process.env.ADMIN_EMAIL) {
    return { statusCode: 403, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'Accès refusé' }) };
  }

  // Paramètres depuis l'URL : ?phone_id=XXX&from=33612345678&message=Salut
  const phoneId = event.queryStringParameters?.phone_id || '';
  const from = event.queryStringParameters?.from || '33612345678';
  const message = event.queryStringParameters?.message || 'Message de test Fluxairum !';

  if (!phoneId) {
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
      body: `
        <h2>⚠️ Paramètre manquant</h2>
        <p>Utilise cette URL :</p>
        <code>/api/test-webhook?phone_id=TON_PHONE_NUMBER_ID&from=33612345678&message=Salut</code>
        <p>Remplace TON_PHONE_NUMBER_ID par la valeur dans ta table clients.</p>
      `
    };
  }

  const results = [];

  // Étape 1 : Chercher le client
  results.push(`🔍 Recherche du client avec phone_number_id = "${phoneId}"...`);
  const { data: client, error: clientError } = await supabase
    .from('clients')
    .select('*')
    .eq('phone_number_id', phoneId)
    .single();

  if (clientError || !client) {
    results.push(`❌ Client introuvable ! Erreur : ${clientError?.message || 'Aucun résultat'}`);
    results.push(`💡 Vérifie que ta table "clients" contient une ligne avec phone_number_id = "${phoneId}"`);

    // Lister les clients existants pour aider au debug
    const { data: allClients } = await supabase.from('clients').select('id, phone_number_id, business_name');
    if (allClients && allClients.length > 0) {
      results.push(`📋 Clients en base :`);
      allClients.forEach(c => {
        results.push(`   → id: ${c.id}, phone_number_id: "${c.phone_number_id}", business: "${c.business_name}"`);
      });
    } else {
      results.push(`📋 La table "clients" est vide !`);
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
      body: `<pre style="font-size:16px;line-height:2;font-family:monospace;padding:20px;">${results.join('\n')}</pre>`
    };
  }

  results.push(`✅ Client trouvé : id=${client.id}, business="${client.business_name}"`);

  // Étape 2 : Insérer un message de test
  results.push(`💬 Insertion du message de test...`);
  const { data: inserted, error: insertError } = await supabase
    .from('messages')
    .insert([{
      client_id: client.id,
      customer_phone: from,
      content: message,
      direction: 'inbound',
      wa_message_id: 'TEST_' + Date.now()
    }])
    .select();

  if (insertError) {
    results.push(`❌ Erreur insertion : ${insertError.message}`);
    results.push(`💡 Vérifie les colonnes de ta table "messages" et les contraintes.`);
  } else {
    results.push(`✅ Message inséré avec succès ! ID : ${inserted?.[0]?.id || 'OK'}`);
    results.push(``);
    results.push(`🎉 TOUT FONCTIONNE ! Va vérifier :`);
    results.push(`   → Supabase → Table Editor → messages`);
    results.push(`   → Ton dashboard → le contact ${from} devrait apparaître`);
  }

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
    body: `<pre style="font-size:16px;line-height:2;font-family:monospace;padding:20px;background:#030303;color:#25D366;">${results.join('\n')}</pre>`
  };
};
