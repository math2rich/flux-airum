// ═══════════════════════════════════════════════════════════════════
// FLUXAIRUM · API BATCH — 50% moins cher que les appels synchrones.
// (Prompt 9 du runbook.)
//
// IMPORTANT : au moment d'écrire ce module, aucune fonction de ce repo
// n'appelle le modèle en dehors du chemin conversationnel en direct
// (chat.js, webhook.js — tous deux routés via lib/model-router.js).
// monthly-report.js n'utilise aucune IA aujourd'hui (agrégation SQL +
// email pur). Il n'y a donc rien à « migrer » vers le Batch pour de
// vrai tant que ces fonctionnalités n'existent pas :
//   - génération de rapports mensuels par IA
//   - pré-génération de variantes de messages de campagne
//   - résumés/scoring de conversations en fin de journée
//   - audit de base à l'onboarding
// Ce module fournit l'infrastructure prête à l'emploi pour le jour où
// l'une de ces fonctionnalités sera construite — ne jamais l'utiliser
// sur le chemin d'une réponse client en direct (webhook.js/chat.js).
// ═══════════════════════════════════════════════════════════════════

const ANTHROPIC_VERSION = '2023-06-01';

function headers() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY manquant');
  return {
    'Content-Type': 'application/json',
    'x-api-key': apiKey,
    'anthropic-version': ANTHROPIC_VERSION,
  };
}

// requests: [{ custom_id, params: { model, max_tokens, system, messages } }]
async function submitBatch(requests) {
  const res = await fetch('https://api.anthropic.com/v1/messages/batches', {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ requests }),
  });
  if (!res.ok) throw new Error(`Anthropic batch create ${res.status}: ${await res.text()}`);
  return res.json();
}

async function getBatch(batchId) {
  const res = await fetch(`https://api.anthropic.com/v1/messages/batches/${batchId}`, {
    headers: headers(),
  });
  if (!res.ok) throw new Error(`Anthropic batch retrieve ${res.status}: ${await res.text()}`);
  return res.json();
}

// Poll jusqu'à processing_status === 'ended'. Bloquant — à utiliser
// uniquement dans un contexte tolérant à la latence (jamais dans un
// handler qui doit répondre vite à Meta/au client).
async function waitForBatch(batchId, { intervalMs = 30000, timeoutMs = 20 * 60 * 1000 } = {}) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const batch = await getBatch(batchId);
    if (batch.processing_status === 'ended') return batch;
    await new Promise(r => setTimeout(r, intervalMs));
  }
  throw new Error(`Batch ${batchId} non terminé après ${timeoutMs}ms`);
}

// Retourne un Map<custom_id, result> — un batch peut réussir partiellement
// (result.type: 'succeeded' | 'errored' | 'canceled' | 'expired'), gère
// chaque cas côté appelant plutôt que de supposer que tout a réussi.
async function getBatchResults(batch) {
  if (!batch.results_url) throw new Error('Batch pas encore terminé ou results_url absent');
  const res = await fetch(batch.results_url, { headers: headers() });
  if (!res.ok) throw new Error(`Anthropic batch results ${res.status}: ${await res.text()}`);
  const text = await res.text();
  const results = new Map();
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    const entry = JSON.parse(line);
    results.set(entry.custom_id, entry.result);
  }
  return results;
}

module.exports = { submitBatch, getBatch, waitForBatch, getBatchResults };
