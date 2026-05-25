const axios = require('axios');

const ACTOR_ID = 'nwua9Gu5YrADL7ZDj';

function sbHeaders() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
    Prefer: 'resolution=ignore-duplicates,return=representation',
  };
}

const PISCINE_KW = ['pool','piscin','sauna','hot tub','spa','jacuzzi'];
const PAYSAGE_KW = ['landscap','paysag','garden','jardin','gazon','arboriste','espaces verts'];

function getSecteur(item) {
  const cats = [...(item.categories || []), item.categoryName || ''].join(' ').toLowerCase();
  if (PISCINE_KW.some(k => cats.includes(k))) return 'pisciniste';
  if (PAYSAGE_KW.some(k => cats.includes(k))) return 'paysagiste';
  return 'autre';
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Content-Type': 'application/json',
};

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers: CORS, body: '' };

  // Appel manuel GET → déclenche un nouveau run Apify
  if (event.httpMethod === 'GET') {
    const region = event.queryStringParameters?.region || 'Auvergne-Rhône-Alpes';
    const queries = event.queryStringParameters?.queries;

    const searchQueries = queries
      ? queries.split(',')
      : [
          'piscinistes Lyon','piscinistes Grenoble','piscinistes Clermont-Ferrand',
          'piscinistes Saint-Étienne','piscinistes Annecy','piscinistes Chambéry','piscinistes Valence',
          'paysagistes Lyon','paysagistes Grenoble','paysagistes Clermont-Ferrand',
          'paysagistes Saint-Étienne','paysagistes Annecy','paysagistes Chambéry','paysagistes Valence',
        ];

    try {
      const { data } = await axios.post(
        `https://api.apify.com/v2/acts/${ACTOR_ID}/runs`,
        {
          searchStringsArray: searchQueries,
          maxCrawledPlacesPerSearch: 20,
          language: 'fr',
          countryCode: 'FR',
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.APIFY_API_TOKEN}`,
            'Content-Type': 'application/json',
          },
          params: {
            token: process.env.APIFY_API_TOKEN,
            webhooks: JSON.stringify([{
              eventTypes: ['ACTOR.RUN.SUCCEEDED'],
              requestUrl: `${process.env.SITE_URL || 'https://www.fluxairum.com'}/.netlify/functions/apify-webhook`,
              payloadTemplate: JSON.stringify({
                runId: '{{runId}}',
                datasetId: '{{defaultDatasetId}}',
                region,
              }),
            }]),
          },
        }
      );

      return {
        statusCode: 200,
        headers: CORS,
        body: JSON.stringify({
          success: true,
          runId: data.data?.id,
          status: data.data?.status,
          message: `Run lancé — webhook configuré pour import auto dans Supabase`,
        }),
      };
    } catch (e) {
      return {
        statusCode: 500,
        headers: CORS,
        body: JSON.stringify({ error: e.response?.data || e.message }),
      };
    }
  }

  // POST → webhook Apify après run terminé
  if (event.httpMethod === 'POST') {
    try {
      const payload = JSON.parse(event.body);
      const { datasetId, region = 'Inconnue' } = payload;

      if (!datasetId) {
        return { statusCode: 400, headers: CORS, body: JSON.stringify({ error: 'Missing datasetId' }) };
      }

      console.log('[APIFY] Run terminé — datasetId:', datasetId, '— région:', region);

      // Récupérer les données depuis le dataset Apify
      const { data: dataset } = await axios.get(
        `https://api.apify.com/v2/datasets/${datasetId}/items`,
        {
          params: { token: process.env.APIFY_API_TOKEN, limit: 1000 },
        }
      );

      const items = dataset || [];
      console.log('[APIFY] Items récupérés:', items.length);

      // Transformer et insérer par batch
      const leads = items.map(item => ({
        name:           item.title || null,
        secteur:        getSecteur(item),
        ville:          item.city || null,
        adresse:        item.street || null,
        telephone:      item.phone || null,
        website:        item.website || null,
        google_rating:  item.totalScore || null,
        google_reviews: item.reviewsCount || null,
        statut:         'nouveau',
        source:         'apify_auto',
        region,
      }));

      let imported = 0, errors = 0;
      const batchSize = 50;

      for (let i = 0; i < leads.length; i += batchSize) {
        const batch = leads.slice(i, i + batchSize);
        try {
          const { data: inserted } = await axios.post(
            `${process.env.SUPABASE_URL}/rest/v1/leads?on_conflict=name,telephone`,
            batch,
            { headers: sbHeaders() }
          );
          imported += inserted?.length || 0;
        } catch (e) {
          console.error('[APIFY] Batch error:', e.response?.data || e.message);
          errors += batch.length;
        }
      }

      console.log(`[APIFY] Import terminé — ${imported} nouveaux leads, ${errors} erreurs`);

      return {
        statusCode: 200,
        headers: CORS,
        body: JSON.stringify({ success: true, imported, total: leads.length, region }),
      };

    } catch (e) {
      console.error('[APIFY] Webhook error:', e.message);
      return {
        statusCode: 500,
        headers: CORS,
        body: JSON.stringify({ error: e.message }),
      };
    }
  }

  return { statusCode: 405, headers: CORS, body: 'Method Not Allowed' };
};
