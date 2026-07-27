// ═══════════════════════════════════════════════════════════════════
// FLUXAIRUM · DÉTECTION D'OPT-OUT — FR / EN / AR (+ arabizi)
//
// Détection par mots-clés normalisés UNIQUEMENT — jamais confiée au
// jugement du LLM (Prompt 11 du runbook). Doit être appelée avant tout
// appel au modèle et court-circuiter tout le pipeline conversationnel
// en cas de correspondance.
//
// Correspondance EXACTE sur le message normalisé (accents/majuscules/
// ponctuation de fin retirés), pas une recherche de sous-chaîne : c'est
// la pratique standard des systèmes SMS/WhatsApp (ex. mots-clés STOP de
// Twilio) et elle évite les faux positifs — un client qui écrit « stop,
// attendez, je vérifie » ne doit pas être désabonné par erreur. La
// contrepartie assumée : un opt-out noyé dans une phrase plus longue
// n'est pas détecté ici et doit remonter à un humain, pas être laissé
// au LLM.
//
// Couverture arabe/arabizi : liste de départ, à valider et enrichir via
// le harnais d'évaluation arabe (Prompt 10) avant tout lancement Golfe —
// ce n'est pas un résultat validé sur des conversations réelles en
// dialecte du Golfe (khaliji), juste une base raisonnable.
// ═══════════════════════════════════════════════════════════════════

const OPT_OUT_EXACT = new Set([
  // FR
  'stop', 'stop pub', 'desabonner', 'me desabonner', 'desabonnement',
  'desinscription', 'desinscrire', 'me desinscrire',
  'arreter', 'arret', 'stop messages', 'plus de messages',
  'ne plus recevoir de messages', 'ne plus etre contacte', 'ne plus etre contactee',
  // EN
  'stopall', 'unsubscribe', 'cancel', 'end', 'quit', 'opt out', 'optout',
  // AR — écriture arabe
  'وقف', 'ايقاف', 'إيقاف', 'وقف الرسائل',
  'الغاء الاشتراك', 'إلغاء الاشتراك', 'الغاء', 'إلغاء',
  // Arabizi — arabe en caractères latins
  'wa2ef', 'waqef', 'ilgha2', 'ilgha', '2ilgha2', 'mabghitch', 'mabghich',
]);

// Retire accents, casse et ponctuation de fin pour une comparaison stable.
function normalize(text) {
  return text
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[!?.,;:]+$/g, '')
    .trim();
}

function isOptOutMessage(text) {
  if (!text || typeof text !== 'string') return false;
  const normalized = normalize(text);
  if (!normalized) return false;
  return OPT_OUT_EXACT.has(normalized);
}

module.exports = { isOptOutMessage };
