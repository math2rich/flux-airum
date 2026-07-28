// ═══════════════════════════════════════════════════════════════════
// FLUXAIRUM · PRICING-DISPLAY.JS
// Rendu des prix/setup fee/mention fiscale + détection de marché + bannière
// anti-arbitrage, pour les pages qui ont des cartes tarifs mais PAS le
// simulateur ROI / compteur de coût / Cal.com / cookies d'index.html
// (pages verticales : dentistes, ecommerce, agents-immobiliers,
// pompes-funebres...).
//
// Logique volontairement dupliquée depuis js/index.js (renderPlanPrices,
// setMarket, renderMarketJustification, maybeShowMarketBanner, init) plutôt
// que partagée : index.html ne charge pas js/shared.js et réimplémente déjà
// nav/hamburger/langue/modals/FAQ pour cette raison — même convention ici,
// documentée dans CLAUDE.md. Si vous corrigez un bug de rendu de prix dans un
// fichier, vérifiez l'autre.
//
// Requiert : js/pricing.js chargé avant, js/shared.js chargé (pour le toggle
// de langue et l'événement fxa:langchange). N'a besoin d'aucun élément
// spécifique pour fonctionner : tout est gardé par des vérifications
// d'existence, une page peut n'avoir que certains éléments (banner, cartes).
// ═══════════════════════════════════════════════════════════════════

(function () {
  'use strict';

  let currentMarket = FXA_PRICING.defaultMarket;
  let currentLang = (typeof window.__fxaLang === 'function') ? window.__fxaLang() : 'fr';

  function fmtMoney(n) { return FXA_PRICING.formatAmount(currentMarket, n); }

  // ── RENDU DES PRIX (cartes tarifs) ────────────────────────────────
  function renderPlanPrices() {
    const market = FXA_PRICING.markets[currentMarket];

    document.querySelectorAll('[data-plan]').forEach(el => {
      const planId = el.getAttribute('data-plan');
      const plan = market.plans[planId];
      if (!plan) return;
      if (el.tagName === 'OPTION') {
        const price = FXA_PRICING.formatPlanPrice(currentMarket, planId, currentLang);
        const engagement = plan.quoteOnly
          ? (currentLang === 'fr' ? '/mois (sur devis)' : '/mo (custom quote)')
          : (currentLang === 'fr' ? '/mois · sans engagement' : '/mo · no commitment');
        el.textContent = planId + ' — ' + price + engagement;
      } else if (el.classList.contains('plan-select-btn')) {
        // Sur ces pages, data-plan sur un CTA sert la sélection de plan vers le
        // formulaire (voir js/shared.js) — pas un affichage de prix, on l'ignore ici.
      } else {
        el.textContent = fmtMoney(plan.price);
      }
    });

    // Mention fiscale ("/ mois HT", "/ mo excl. VAT"...) — dépend de
    // market.taxNote, jamais codée en dur : un marché sans mention (GULF)
    // n'affiche rien.
    document.querySelectorAll('[data-plan-taxnote]').forEach(el => {
      const planId = el.getAttribute('data-plan-taxnote');
      if (!market.plans[planId]) return;
      const moText = currentLang === 'fr' ? '/ mois' : '/ mo';
      el.textContent = market.taxNote ? (moText + ' ' + market.taxNote[currentLang]) : moText;
    });

    // Engagement + setup fee — un marché avec setupFee (GULF) doit l'afficher
    // sur la carte, jamais laisser "Sans setup" pour un plan qui en a un.
    document.querySelectorAll('[data-plan-engagement]').forEach(el => {
      const planId = el.getAttribute('data-plan-engagement');
      const plan = market.plans[planId];
      if (!plan) return;
      const commitPart = plan.quoteOnly
        ? (currentLang === 'fr' ? 'Sur devis · Sans engagement' : 'Custom quote · No commitment')
        : (currentLang === 'fr' ? 'Sans engagement' : 'No commitment');
      const setupPart = plan.setupFee > 0
        ? (currentLang === 'fr'
            ? `Setup ${FXA_PRICING.formatAmount(currentMarket, plan.setupFee)}`
            : `${FXA_PRICING.formatAmount(currentMarket, plan.setupFee)} setup`)
        : (currentLang === 'fr' ? 'Sans setup' : 'No setup');
      el.textContent = commitPart + ' · ' + setupPart;
    });

    // Bandeau "Sans engagement · 0€ de setup..." — vrai seulement si tous les
    // plans du marché ont setupFee=0. Pour GULF, ne pas répéter un montant
    // unique : déjà affiché plan par plan ci-dessus.
    const allFree = Object.values(market.plans).every(p => p.setupFee === 0);
    const banner = document.getElementById('commit-banner-text');
    if (banner) {
      banner.textContent = allFree
        ? (currentLang === 'fr'
            ? `Sans engagement · ${fmtMoney(0)} de setup · Résiliable à tout moment`
            : `No commitment · ${fmtMoney(0)} setup · Cancel anytime`)
        : (currentLang === 'fr'
            ? 'Sans engagement · Résiliable à tout moment'
            : 'No commitment · Cancel anytime');
    }
  }

  function renderMarketJustification() {
    const el = document.getElementById('market-justification');
    if (!el) return;
    const justification = FXA_PRICING.markets[currentMarket].justification;
    if (!justification) { el.style.display = 'none'; return; }
    el.textContent = justification[currentLang];
    el.style.display = '';
  }

  // Transmet le marché actif au formulaire de contact, si le champ existe.
  function syncMarketToContactChannels() {
    const marketField = document.getElementById('market_selected');
    if (marketField) marketField.value = currentMarket;
  }

  // setMarket(code) : choix manuel (clic bannière) — persiste 90 jours.
  // setMarket(code, { silent: true }) : marché résolu par géodétection au
  // chargement — ne persiste pas, pour rester réévalué tant que l'utilisateur
  // n'a rien choisi lui-même. Même clé localStorage 'fxa_market' qu'index.js :
  // un choix fait sur une page s'applique aux autres.
  function setMarket(marketCode, opts) {
    opts = opts || {};
    if (!FXA_PRICING.markets[marketCode] || !FXA_PRICING.markets[marketCode].enabled) {
      marketCode = FXA_PRICING.defaultMarket;
    }
    currentMarket = marketCode;

    if (!opts.silent) {
      try {
        localStorage.setItem('fxa_market', JSON.stringify({ market: marketCode, ts: Date.now() }));
      } catch (e) {}
      const banner = document.getElementById('market-banner');
      if (banner) banner.style.display = 'none';
    }

    renderMarketJustification();
    syncMarketToContactChannels();
    renderPlanPrices();
    document.dispatchEvent(new CustomEvent('fxa:marketchange', { detail: { market: marketCode } }));
  }

  // ── BANNIÈRE ANTI-ARBITRAGE ────────────────────────────────────────
  // Identique à js/index.js:maybeShowMarketBanner — no-op si #market-banner
  // n'existe pas sur la page.
  function maybeShowMarketBanner(geoMarket) {
    if (!geoMarket || geoMarket === currentMarket) return;
    if (!FXA_PRICING.markets[geoMarket] || !FXA_PRICING.markets[geoMarket].enabled) return;
    try {
      if (localStorage.getItem('fxa_market_banner_dismissed') === geoMarket) return;
    } catch (e) {}

    const banner = document.getElementById('market-banner');
    if (!banner) return;
    const market = FXA_PRICING.markets[geoMarket];
    const label = market.label[currentLang];
    const textEl = banner.querySelector('[data-banner-text]');
    const switchBtn = banner.querySelector('[data-banner-switch]');
    const dismissBtn = banner.querySelector('[data-banner-dismiss]');

    if (textEl) textEl.textContent = currentLang === 'fr'
      ? `Vous semblez nous consulter depuis ${label} — voir les tarifs ${market.currency}`
      : `Looks like you're visiting from ${label} — view ${market.currency} pricing`;
    if (switchBtn) {
      switchBtn.textContent = currentLang === 'fr' ? `Voir en ${market.currency}` : `Switch to ${market.currency}`;
      switchBtn.onclick = () => setMarket(geoMarket);
    }
    if (dismissBtn) {
      dismissBtn.onclick = () => {
        banner.style.display = 'none';
        try { localStorage.setItem('fxa_market_banner_dismissed', geoMarket); } catch (e) {}
      };
    }
    banner.style.display = 'flex';
  }

  // ── RÉ-AFFICHAGE AU CHANGEMENT DE LANGUE ──────────────────────────
  // shared.js possède déjà le toggle de langue (bouton, data-fr/data-en) et
  // émet fxa:langchange — on écoute plutôt que de réimplémenter le toggle.
  document.addEventListener('fxa:langchange', e => {
    currentLang = e.detail.lang;
    renderPlanPrices();
    renderMarketJustification();
  });

  // ── PLAN SELECT → FORMULAIRE ───────────────────────────────────────
  // shared.js gère déjà .plan-select-btn → #plan_selected via data-plan ; rien
  // à réimplémenter ici, seulement le rendu des prix ci-dessus.

  // ── INIT ────────────────────────────────────────────────────────────
  // Même priorité qu'index.js : choix manuel persistant (90 jours, même clé
  // localStorage) > marché géodétecté à l'edge (window.__FXA_GEO_COUNTRY) >
  // marché par défaut.
  let manualMarket = null;
  try {
    const stored = JSON.parse(localStorage.getItem('fxa_market') || 'null');
    const ninetyDays = 90 * 24 * 3600 * 1000;
    if (stored && stored.market && (Date.now() - stored.ts) < ninetyDays && FXA_PRICING.markets[stored.market]?.enabled) {
      manualMarket = stored.market;
    }
  } catch (e) {}

  const geoCountry = window.__FXA_GEO_COUNTRY || '';
  const geoMarket = FXA_PRICING.resolveMarketForCountry(geoCountry);

  renderPlanPrices();
  setMarket(manualMarket || geoMarket, { silent: !manualMarket });

  if (manualMarket && manualMarket !== geoMarket) {
    maybeShowMarketBanner(geoMarket);
  }

  // Exposé pour debug/tests, comme window.setMarket sur index.html.
  window.setMarket = setMarket;
})();
