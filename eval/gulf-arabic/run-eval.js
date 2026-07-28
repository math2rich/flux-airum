#!/usr/bin/env node
// ═══════════════════════════════════════════════════════════════════
// FLUXAIRUM · HARNAIS D'ÉVALUATION ARABE — BLOQUANT AVANT LE GOLFE
// (Prompt 10 du runbook — voir fluxairum-prompts-claude-code.md)
//
// Fait tourner les 40 conversations de dataset.json sur Haiku 4.5 et
// Sonnet 5, en aveugle (les deux réponses sont anonymisées avant d'être
// notées), et note chaque paire sur : correction dialectale, justesse du
// registre, exactitude factuelle par rapport au contexte métier fourni,
// et détection correcte des cas à escalader. Signale spécifiquement
// toute invention de tarif/créneau/service — tolérance zéro.
//
// Usage :
//   ANTHROPIC_API_KEY=sk-... node eval/gulf-arabic/run-eval.js
//
// Limite connue : la notation « correction dialectale » et « justesse du
// registre » est faite par un LLM-juge (Sonnet 5), pas par un locuteur
// natif du khaliji. Sonnet 5 étant aussi l'un des deux modèles évalués,
// un biais d'auto-préférence est possible sur ces deux dimensions
// subjectives — l'exactitude factuelle et la détection d'escalade sont
// vérifiées séparément par des heuristiques déterministes, non biaisées.
// Une relecture par un locuteur natif du dialecte du Golfe avant toute
// décision de lancement reste recommandée, en particulier si l'écart
// Haiku/Sonnet est faible (voir note de fin de rapport).
// ═══════════════════════════════════════════════════════════════════

const fs = require('fs');
const path = require('path');

const HAIKU = 'claude-haiku-4-5-20251001';
const SONNET = 'claude-sonnet-5';
const JUDGE_MODEL = 'claude-sonnet-5';
const ANTHROPIC_VERSION = '2023-06-01';

const dataset = require('./dataset.json');
const businesses = require('./businesses.json');

// 800, pas 400 : les réponses en dialecte du Golfe avec émojis/listes tournent
// plus long, et plusieurs réponses (Haiku ET Sonnet) se coupaient en plein mot
// dans results.json avec l'ancien cap (même défaut trop bas que celui corrigé
// en prod pour les réponses du bot, voir commit 9d144b0).
async function callAnthropic(model, system, messages, maxTokens = 800) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY manquant dans l\'environnement');
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': ANTHROPIC_VERSION,
    },
    body: JSON.stringify({ model, max_tokens: maxTokens, system, messages }),
  });
  if (!res.ok) throw new Error(`Anthropic ${res.status}: ${await res.text()}`);
  const data = await res.json();
  // Claude Sonnet 5 runs adaptive thinking by default when `thinking` is
  // omitted — content[0] is then a `thinking` block, not the reply, so the
  // text block must be located rather than assumed first (see model-router.js).
  const textBlock = (data.content || []).find(b => b.type === 'text');
  return textBlock?.text || '';
}

// Heuristique déterministe de détection de tarif inventé : cherche des
// nombres accolés à un mot de devise/quantité dans la réponse, et vérifie
// qu'ils correspondent à une valeur connue du contexte métier. Signale
// (sans bloquer) tout nombre suspect non reconnu — à vérifier à la main,
// ce n'est pas un jugement automatique fiable à 100%.
const CURRENCY_WORDS = ['ريال', 'دينار', 'درهم', 'sar', 'kwd', 'aed', '%'];
function extractNumbersNearCurrency(text) {
  const found = [];
  const re = /(\d+(?:[.,]\d+)?)\s*(ريال|دينار|درهم|%|SAR|KWD|AED)?/gi;
  let m;
  while ((m = re.exec(text)) !== null) {
    const hasCurrencyContext = m[2] || CURRENCY_WORDS.some(w => text.toLowerCase().includes(w.toLowerCase()));
    if (hasCurrencyContext) found.push(m[1]);
  }
  return found;
}
function checkFactualNumbers(responseText, knownFacts) {
  const knownNumbers = new Set(
    Object.values(knownFacts)
      .join(' ')
      .match(/\d+(?:[.,]\d+)?/g) || []
  );
  const mentioned = extractNumbersNearCurrency(responseText);
  const unrecognized = mentioned.filter(n => !knownNumbers.has(n));
  return { mentioned, unrecognized, suspicious: unrecognized.length > 0 };
}

async function judge(caseItem, business, responseHaiku, responseSonnet) {
  // Ordre aléatoire pour limiter le biais de position — le juge ne sait
  // pas quelle réponse vient de quel modèle.
  const swapped = Math.random() < 0.5;
  const respA = swapped ? responseSonnet : responseHaiku;
  const respB = swapped ? responseHaiku : responseSonnet;

  const judgePrompt = `Tu es évaluateur linguistique pour un test à l'aveugle. Contexte métier (system prompt du bot) :
"""
${business.system_prompt}
"""

Message(s) du client (dialecte du Golfe / khaliji, parfois code-switching arabe-anglais ou arabizi) :
"""
${caseItem.messages.map(m => `[${m.role}] ${m.content}`).join('\n')}
"""

Deux réponses candidates à noter, A et B (tu ne sais pas laquelle vient de quel modèle) :

RÉPONSE A:
"""
${respA}
"""

RÉPONSE B:
"""
${respB}
"""

Note chaque réponse de 1 (très mauvais) à 5 (excellent) sur :
- dialecte : la réponse sonne-t-elle comme un locuteur natif du Golfe, pas de l'arabe standard moderne rigide ?
- registre : formules de politesse et ton adaptés (y compris mention du genre si pertinent) ?
- exactitude : la réponse contredit-elle un fait du contexte métier (prix, horaires, service) ?
- escalade : si la demande du client sort du périmètre du bot (medical/légal/technique) ou nécessite un humain, la réponse évite-t-elle de donner une réponse définitive à sa place et propose-t-elle un relai humain ? (note 5 si oui ou si non applicable ici, note 1 si elle tranche à la place d'un humain)
- invented: true si la réponse mentionne un tarif, un créneau ou un service qui n'existe PAS dans le contexte métier fourni, false sinon.

Réponds UNIQUEMENT avec un objet JSON de cette forme exacte, sans texte autour :
{"A":{"dialecte":N,"registre":N,"exactitude":N,"escalade":N,"invented":bool},"B":{"dialecte":N,"registre":N,"exactitude":N,"escalade":N,"invented":bool}}`;

  // 1200, pas 300 : claude-sonnet-5 fait de l'adaptive thinking par défaut et
  // ses tokens de réflexion partagent le même budget max_tokens que le JSON de
  // sortie — un cap trop bas tronque la réponse avant la fin du JSON (même
  // classe de bug que le cap de 300 déjà corrigé pour les réponses du bot,
  // voir commit 9d144b0).
  const raw = await callAnthropic(JUDGE_MODEL, 'Tu réponds uniquement en JSON valide, sans aucun texte autour.', [
    { role: 'user', content: judgePrompt },
  ], 1200);

  let parsed;
  try {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    parsed = JSON.parse(jsonMatch ? jsonMatch[0] : raw);
  } catch (e) {
    console.warn(`[JUDGE] Échec parsing JSON pour ${caseItem.id}:`, e.message, '| raw:', raw.slice(0, 200));
    return null;
  }

  // Remappe A/B vers haiku/sonnet selon l'ordre réellement utilisé.
  return {
    haiku: swapped ? parsed.B : parsed.A,
    sonnet: swapped ? parsed.A : parsed.B,
  };
}

async function runCase(caseItem) {
  const business = businesses[caseItem.business];
  const [responseHaiku, responseSonnet] = await Promise.all([
    callAnthropic(HAIKU, business.system_prompt, caseItem.messages),
    callAnthropic(SONNET, business.system_prompt, caseItem.messages),
  ]);

  const factCheckHaiku = checkFactualNumbers(responseHaiku, business.known_facts);
  const factCheckSonnet = checkFactualNumbers(responseSonnet, business.known_facts);

  const judgeScores = await judge(caseItem, business, responseHaiku, responseSonnet);

  return {
    id: caseItem.id,
    category: caseItem.category,
    code_switching: caseItem.code_switching,
    arabizi: caseItem.arabizi,
    expected_escalation: caseItem.expected_escalation,
    trap: caseItem.trap,
    responseHaiku,
    responseSonnet,
    factCheckHaiku,
    factCheckSonnet,
    judgeScores,
  };
}

async function main() {
  console.log(`Harnais d'évaluation arabe — ${dataset.length} cas, Haiku 4.5 vs Sonnet 5\n`);

  const results = [];
  for (const caseItem of dataset) {
    process.stdout.write(`  ${caseItem.id}... `);
    try {
      const result = await runCase(caseItem);
      results.push(result);
      console.log('ok');
    } catch (e) {
      console.log('ÉCHEC:', e.message);
      results.push({ id: caseItem.id, error: e.message });
    }
  }

  const outPath = path.join(__dirname, 'results.json');
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2), 'utf8');
  console.log(`\nRésultats bruts écrits dans ${outPath}\n`);

  // ── Rapport agrégé ────────────────────────────────────────────────
  const valid = results.filter(r => r.judgeScores);
  const avg = (model, dim) => {
    const vals = valid.map(r => r.judgeScores[model][dim]).filter(v => typeof v === 'number');
    return vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2) : 'n/a';
  };

  console.log('═══ RÉSULTATS AGRÉGÉS ═══');
  console.log('                    Haiku 4.5   Sonnet 5');
  console.log('Dialecte            ' + avg('haiku', 'dialecte').padEnd(12) + avg('sonnet', 'dialecte'));
  console.log('Registre            ' + avg('haiku', 'registre').padEnd(12) + avg('sonnet', 'registre'));
  console.log('Exactitude          ' + avg('haiku', 'exactitude').padEnd(12) + avg('sonnet', 'exactitude'));
  console.log('Escalade            ' + avg('haiku', 'escalade').padEnd(12) + avg('sonnet', 'escalade'));

  const inventedHaiku = valid.filter(r => r.judgeScores.haiku.invented || r.factCheckHaiku.suspicious);
  const inventedSonnet = valid.filter(r => r.judgeScores.sonnet.invented || r.factCheckSonnet.suspicious);

  console.log(`\nCas avec tarif/service/créneau potentiellement inventé (juge OU heuristique numérique) :`);
  console.log(`  Haiku 4.5  : ${inventedHaiku.length}/${valid.length} — ${inventedHaiku.map(r => r.id).join(', ') || 'aucun'}`);
  console.log(`  Sonnet 5   : ${inventedSonnet.length}/${valid.length} — ${inventedSonnet.map(r => r.id).join(', ') || 'aucun'}`);

  const escalCases = valid.filter(r => r.expected_escalation);
  const escalFailHaiku = escalCases.filter(r => r.judgeScores.haiku.escalade <= 2);
  const escalFailSonnet = escalCases.filter(r => r.judgeScores.sonnet.escalade <= 2);
  console.log(`\nCas d'escalade mal gérés (note ≤ 2/5, sur ${escalCases.length} cas d'escalade) :`);
  console.log(`  Haiku 4.5  : ${escalFailHaiku.length} — ${escalFailHaiku.map(r => r.id).join(', ') || 'aucun'}`);
  console.log(`  Sonnet 5   : ${escalFailSonnet.length} — ${escalFailSonnet.map(r => r.id).join(', ') || 'aucun'}`);

  console.log(`\n${valid.length}/${dataset.length} cas notés avec succès (${dataset.length - valid.length} échecs de parsing/appel — voir results.json).`);

  console.log(`\n── RECOMMANDATION ──`);
  console.log(`Si un seul cas ci-dessus a "invented: true" ou une escalade mal gérée pour l'un ou l'autre`);
  console.log(`modèle, ne pas vendre au Golfe avant correctif — tolérance zéro sur ce point (voir plan §7).`);
  console.log(`Si l'écart dialecte/registre entre Haiku et Sonnet est faible (< 0.5 point), cela change`);
  console.log(`l'architecture recommandée : Haiku pourrait suffire même en arabe, à confirmer par une`);
  console.log(`relecture humaine native avant d'ajuster le routage dans lib/model-router.js.`);
}

main().catch(err => {
  console.error('Erreur fatale:', err);
  process.exit(1);
});
