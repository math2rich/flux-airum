// ═══════════════════════════════════════════════════════════════════
// FLUXAIRUM · ROUTAGE MODÈLE — point de passage UNIQUE pour tout appel
// à l'API Anthropic. Aucune fonction ne doit appeler api.anthropic.com
// directement — tout passe par callModel() (Prompt 7 du runbook).
//
// Modèles et tarifs vérifiés dans la doc officielle le 2026-07-27, à
// revérifier avant de s'y fier pour un calcul de marge ancien :
//   claude-sonnet-5           : 2 $/10 $ par million (in/out) — tarif
//                               d'introduction jusqu'au 2026-08-31,
//                               puis 3 $/15 $.
//   claude-haiku-4-5-20251001 : 1 $/5 $ par million (in/out).
// Minimum de tokens pour que le prompt caching s'active réellement
// (en dessous, cache_control est ignoré silencieusement, sans erreur) :
//   claude-sonnet-5 : 1024 tokens · claude-haiku-4-5-20251001 : 4096.
// ═══════════════════════════════════════════════════════════════════

// ── Mapping tâche → modèle (Prompt 7) ─────────────────────────────────
// Chemin conversationnel (réponse au client, objections, tarifs, arabe) :
// c'est le produit, il ne se dégrade pas → Sonnet 5.
// Tâches déterministes (classification, routage, escalade, extraction
// d'entités, détection opt-out, résumés) : Haiku 4.5, 5x moins cher,
// largement suffisant sur ce type de tâche.
const TASK_MODEL = {
  conversational: 'claude-sonnet-5',
  deterministic: 'claude-haiku-4-5-20251001',
};

const MODEL_RATES = {
  'claude-sonnet-5': { in: 2.00, out: 10.00 },
  'claude-haiku-4-5-20251001': { in: 1.00, out: 5.00 },
};

const CACHE_MIN_TOKENS = {
  'claude-sonnet-5': 1024,
  'claude-haiku-4-5-20251001': 4096,
};

const DEFAULT_TIMEOUT_MS = 8000;
const ANTHROPIC_VERSION = '2023-06-01';

// ── Coût par appel (tokens in/out × tarif du modèle réellement utilisé) ─
// Le cache read coûte ~0.1x le tarif d'entrée, le cache write ~1.25x
// (TTL 5 min, celui utilisé partout ici) — voir doc prompt caching.
function computeCost(model, usage) {
  const rates = MODEL_RATES[model];
  if (!rates || !usage) return null;
  const inputCost =
    ((usage.input_tokens || 0) * rates.in +
      (usage.cache_creation_input_tokens || 0) * rates.in * 1.25 +
      (usage.cache_read_input_tokens || 0) * rates.in * 0.1) /
    1e6;
  const outputCost = ((usage.output_tokens || 0) * rates.out) / 1e6;
  return Math.round((inputCost + outputCost) * 1e6) / 1e6;
}

// Construit un bloc system cacheable (Prompt 8) : la partie stable
// (ton de voix, prestations, tarifs, FAQ, catalogue) est marquée
// cache_control, réutilisée sur des centaines de tours. Ne JAMAIS
// interpoler une valeur variable (horodatage, salutation dynamique) dans
// stableText, sous peine de casser le cache à chaque appel.
function cacheableSystem(stableText) {
  return [{ type: 'text', text: stableText, cache_control: { type: 'ephemeral' } }];
}

async function callAnthropic(model, system, messages, maxTokens, timeoutMs) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY manquant');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': ANTHROPIC_VERSION,
      },
      body: JSON.stringify({ model, max_tokens: maxTokens, system, messages }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Anthropic ${res.status}: ${errText}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

// ── Point d'entrée unique ─────────────────────────────────────────────
// task: 'conversational' | 'deterministic'
// system: string, ou tableau de blocs (voir cacheableSystem ci-dessus)
// Fallback : uniquement sur le chemin conversationnel — si Sonnet
// timeout/erreur, bascule sur Haiku et logge l'événement plutôt que de
// laisser le client sans réponse. Les tâches déterministes échouent
// normalement (Haiku est déjà le modèle le moins cher, rien en dessous).
async function callModel({ task, system, messages, maxTokens = 350, timeoutMs = DEFAULT_TIMEOUT_MS }) {
  const primaryModel = TASK_MODEL[task];
  if (!primaryModel) throw new Error(`Tâche de routage inconnue: ${task}`);

  const t0 = Date.now();
  let usedModel = primaryModel;
  let fellBack = false;
  let data;

  try {
    data = await callAnthropic(primaryModel, system, messages, maxTokens, timeoutMs);
  } catch (err) {
    if (task !== 'conversational') throw err;
    console.warn('[MODEL_ROUTER] Échec Sonnet sur le chemin conversationnel, bascule Haiku:', err.message);
    fellBack = true;
    usedModel = TASK_MODEL.deterministic;
    data = await callAnthropic(usedModel, system, messages, maxTokens, timeoutMs);
  }

  const latencyMs = Date.now() - t0;
  const usage = data.usage || {};
  const cost = computeCost(usedModel, usage);

  console.log(
    `[MODEL_ROUTER] task=${task} model=${usedModel} fallback=${fellBack} latency_ms=${latencyMs}` +
      ` in=${usage.input_tokens || 0} out=${usage.output_tokens || 0}` +
      ` cache_write=${usage.cache_creation_input_tokens || 0} cache_read=${usage.cache_read_input_tokens || 0}` +
      ` cost_usd=${cost}`
  );

  // Claude Sonnet 5 runs adaptive thinking by default when `thinking` is
  // omitted (unlike Sonnet 4.6) — content[0] is then a `thinking` block, not
  // the reply, so the text block must be located rather than assumed first.
  const textBlock = (data.content || []).find(b => b.type === 'text');

  return {
    text: textBlock?.text || '',
    model: usedModel,
    fellBack,
    latencyMs,
    usage,
    cost,
  };
}

module.exports = { callModel, cacheableSystem, TASK_MODEL, MODEL_RATES, CACHE_MIN_TOKENS };
