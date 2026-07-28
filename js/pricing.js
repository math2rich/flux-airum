// ═══════════════════════════════════════════════════════════════════
// FLUXAIRUM · SOURCE UNIQUE DE VÉRITÉ TARIFAIRE
// Tous les prix affichés sur le site doivent lire cet objet. Un prix est une
// décision commerciale saisie à la main : jamais calculé depuis un taux de
// change. `fxIndicative` ne sert qu'aux montants indicatifs du simulateur ROI
// et aux équivalents Golfe — jamais aux prix des plans eux-mêmes.
//
// Taux de référence relevés le 2026-07-27 (à revérifier avant republication) :
//   USD/KWD 0.310 (flottant, trimestriel) · USD/SAR 3.75 (peg) ·
//   USD/AED 3.6725 (peg) · USD/QAR 3.64 (peg) · EUR/CHF 0.925 (flottant, trimestriel)
// ═══════════════════════════════════════════════════════════════════

window.FXA_PRICING = {
  referenceRatesDate: '2026-07-27',
  annualDiscountMonths: 2, // "10 mois payés pour 12" — seul levier de remise autorisé
  defaultMarket: 'EU',

  // Pays → marché. Tout pays absent de cette table retombe sur defaultMarket.
  // Un marché désactivé (enabled:false) ne peut jamais être résolu ici : voir
  // resolveMarketForCountry().
  countryToMarket: {
    CH: 'CH', LI: 'CH',
    SA: 'GULF', KW: 'GULF', AE: 'GULF', QA: 'GULF', BH: 'GULF', OM: 'GULF',
    AU: 'AU'
  },

  markets: {
    EU: {
      code: 'EU',
      label: { fr: 'France / zone euro', en: 'France / Eurozone' },
      currency: 'EUR', symbol: '€', symbolPosition: 'suffix',
      taxNote: { fr: 'HT', en: 'excl. VAT' },
      enabled: true,
      justification: null, // marché domestique, pas de ligne de justification premium
      plans: {
        STARTER:    { id: 'STARTER',    name: 'Starter',    price: 249, setupFee: 0, maxContacts: 500,      quoteOnly: false, recommended: false },
        BUSINESS:   { id: 'BUSINESS',   name: 'Business',   price: 490, setupFee: 0, maxContacts: 2500,     quoteOnly: false, recommended: true  },
        ENTERPRISE: { id: 'ENTERPRISE', name: 'Enterprise', price: 990, setupFee: 0, maxContacts: Infinity, quoteOnly: true,  recommended: false }
      },
      roiDefaults: { avgTicket: 150, visitsPerYear: 1, dormantShare: 0.70 }
    },

    CH: {
      code: 'CH',
      label: { fr: 'Suisse', en: 'Switzerland' },
      currency: 'CHF', symbol: ' CHF', symbolPosition: 'suffix',
      taxNote: { fr: 'HT', en: 'excl. VAT' },
      enabled: true,
      justification: {
        fr: 'Facturation en CHF, support en heures locales, conformité nLPD.',
        en: 'CHF billing, local business-hours support, nLPD compliance.'
      },
      plans: {
        STARTER:    { id: 'STARTER',    name: 'Starter',    price: 290,  setupFee: 0, maxContacts: 500,      quoteOnly: false, recommended: false },
        BUSINESS:   { id: 'BUSINESS',   name: 'Business',   price: 590,  setupFee: 0, maxContacts: 2500,     quoteOnly: false, recommended: true  },
        ENTERPRISE: { id: 'ENTERPRISE', name: 'Enterprise', price: 1190, setupFee: 0, maxContacts: Infinity, quoteOnly: true,  recommended: false }
      },
      roiDefaults: { avgTicket: 160, visitsPerYear: 1, dormantShare: 0.70 }
    },

    // Golfe : activé le 2026-07-28 — décision business d'accepter le risque
    // résiduel après 5 runs du harnais d'évaluation arabe (eval/gulf-arabic).
    // Aucun run n'a été totalement propre (taux d'invention résiduel ~2,5-10%
    // par modèle, jamais le même cas d'un run à l'autre — bruit stochastique du
    // modèle/juge, pas un bug de prompt corrigible). Garde-fous anti-invention
    // ajoutés dans businesses.json + netlify/functions/webhook.js + chat.js
    // avant cette décision, à titre d'atténuation — pas de garantie absolue.
    // Voir eval/gulf-arabic/results.json pour l'historique des runs.
    GULF: {
      code: 'GULF',
      label: { fr: 'Golfe (Arabie saoudite, Koweït, Émirats)', en: 'Gulf (Saudi Arabia, Kuwait, UAE)' },
      currency: 'USD', symbol: '$', symbolPosition: 'prefix',
      taxNote: null,
      enabled: true,
      launchGate: null, // gate levé le 2026-07-28 (risque résiduel accepté — voir commentaire ci-dessus)
      justification: {
        fr: 'Entraînement IA au dialecte du Golfe, vérification Meta Business locale, conformité PDPL/DPPR, onboarding bilingue arabe/anglais.',
        en: 'Gulf-dialect AI training, local Meta Business verification, PDPL/DPPR compliance, bilingual Arabic/English onboarding.'
      },
      plans: {
        STARTER:    { id: 'STARTER',    name: 'Starter',    price: 290,  setupFee: 1500, maxContacts: 500,      quoteOnly: false, recommended: false,
                      setupLabel: { fr: 'Arabic AI Training & Compliance Onboarding — unique', en: 'Arabic AI Training & Compliance Onboarding — one-time' } },
        BUSINESS:   { id: 'BUSINESS',   name: 'Business',   price: 590,  setupFee: 1500, maxContacts: 2500,     quoteOnly: false, recommended: true,
                      setupLabel: { fr: 'Arabic AI Training & Compliance Onboarding — unique', en: 'Arabic AI Training & Compliance Onboarding — one-time' } },
        ENTERPRISE: { id: 'ENTERPRISE', name: 'Enterprise', price: 1190, setupFee: 3000, maxContacts: Infinity, quoteOnly: true,  recommended: false,
                      setupLabel: { fr: 'Arabic AI Training & Compliance Onboarding — unique', en: 'Arabic AI Training & Compliance Onboarding — one-time' } }
      },
      // Monnaies locales affichées à titre indicatif uniquement, à côté du prix USD réel.
      equivalents: {
        SAR: { STARTER: 1090, BUSINESS: 2210, ENTERPRISE: 4460 },
        KWD: { STARTER: 90,   BUSINESS: 183,  ENTERPRISE: 369  },
        AED: { STARTER: 1065, BUSINESS: 2165, ENTERPRISE: 4370 },
        QAR: { STARTER: 1055, BUSINESS: 2150, ENTERPRISE: 4330 }
      },
      roiDefaults: { avgTicket: 220, visitsPerYear: 1, dormantShare: 0.70 }
    },

    // Australie : reportée tant que la question du canal n'est pas tranchée
    // (WhatsApp minoritaire en AU — voir plan §5). Grille prête, désactivée.
    AU: {
      code: 'AU',
      label: { fr: 'Australie', en: 'Australia' },
      currency: 'AUD', symbol: 'A$', symbolPosition: 'prefix',
      taxNote: { fr: 'hors GST', en: 'excl. GST' },
      enabled: false,
      launchGate: 'Reportée tant que la question du canal SMS/RCS vs WhatsApp n’est pas tranchée — voir plan §5.',
      justification: null,
      plans: {
        STARTER:    { id: 'STARTER',    name: 'Starter',    price: 390,  setupFee: 0, maxContacts: 500,      quoteOnly: false, recommended: false },
        BUSINESS:   { id: 'BUSINESS',   name: 'Business',   price: 790,  setupFee: 0, maxContacts: 2500,     quoteOnly: false, recommended: true  },
        ENTERPRISE: { id: 'ENTERPRISE', name: 'Enterprise', price: 1590, setupFee: 0, maxContacts: Infinity, quoteOnly: true,  recommended: false }
      },
      roiDefaults: { avgTicket: 180, visitsPerYear: 1, dormantShare: 0.70 }
    }
  },

  // Ancienne grille EUR — grandfathering 12 mois pour les clients déjà signés.
  // cutoverDate à renseigner quand la date de bascule commerciale sera fixée
  // (voir plan §3 : 3 à 4 semaines, après relance du pipeline dormant).
  legacyPricing: {
    EU: {
      currency: 'EUR',
      plans: { STARTER: 169, BUSINESS: 299, ENTERPRISE: 549 },
      grandfatherMonths: 12,
      cutoverDate: null
    }
  },

  // Taux indicatifs — jamais utilisés pour un prix de plan, uniquement pour les
  // équivalents Golfe (déjà figés ci-dessus) et les montants du simulateur ROI.
  fxIndicative: { EUR_CHF: 0.925, USD_KWD: 0.310, USD_SAR: 3.75, USD_AED: 3.6725, USD_QAR: 3.64 },

  // ── Résolution de marché ────────────────────────────────────────────
  resolveMarketForCountry: function (countryCode) {
    const code = this.countryToMarket[countryCode];
    if (code && this.markets[code] && this.markets[code].enabled) return code;
    return this.defaultMarket;
  },

  enabledMarketCodes: function () {
    return Object.keys(this.markets).filter(code => this.markets[code].enabled);
  },

  // ── Plans ────────────────────────────────────────────────────────────
  planForContacts: function (marketCode, contacts) {
    const plans = this.markets[marketCode].plans;
    if (contacts <= plans.STARTER.maxContacts) return 'STARTER';
    if (contacts <= plans.BUSINESS.maxContacts) return 'BUSINESS';
    return 'ENTERPRISE';
  },

  formatAmount: function (marketCode, amount) {
    const m = this.markets[marketCode];
    const num = Math.round(amount).toLocaleString('fr-FR');
    return m.symbolPosition === 'prefix' ? (m.symbol + num) : (num + m.symbol);
  },

  formatPlanPrice: function (marketCode, planId, lang) {
    const plan = this.markets[marketCode].plans[planId];
    const str = this.formatAmount(marketCode, plan.price);
    return plan.quoteOnly ? (lang === 'fr' ? 'dès ' : 'from ') + str : str;
  },

  annualPrice: function (monthlyPrice) {
    return Math.round(monthlyPrice * (12 - this.annualDiscountMonths));
  },

  annualSavings: function (monthlyPrice) {
    return monthlyPrice * this.annualDiscountMonths;
  }
};
