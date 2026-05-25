const axios = require('axios');

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Content-Type': 'application/json',
  };
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };

  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const sbHeaders = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
    'Range-Unit': 'items',
  };

  let all = [], from = 0, batchSize = 1000;
  while (true) {
    const { data } = await axios.get(
      `${process.env.SUPABASE_URL}/rest/v1/leads?select=*&order=id.asc&offset=${from}&limit=${batchSize}`,
      { headers: { ...sbHeaders, Range: `${from}-${from + batchSize - 1}` } }
    );
    if (!data || data.length === 0) break;
    all = all.concat(data);
    if (data.length < batchSize) break;
    from += batchSize;
  }

  return {
    statusCode: 200,
    headers,
    body: JSON.stringify(all),
  };
};
