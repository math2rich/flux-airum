// ═══════════════════════════════════════════════════════
// FLUXAIRUM · INDEX.JS
// Surcouche spécifique à index.html : simulateur ROI, compteur de coût,
// sélecteur de marché/devise. Les prix viennent de js/pricing.js
// (window.FXA_PRICING) — jamais de valeur en dur ici.
// ═══════════════════════════════════════════════════════

let currentMarket = FXA_PRICING.defaultMarket;
let currentCurrency = FXA_PRICING.markets[currentMarket].currency;
let currentLang = 'fr';
let roiValueTouched = false; // l'utilisateur a-t-il modifié le panier moyen à la main ?

// Scroll progress bar — rAF pour éviter le layout thrashing
let _scrollTicking = false;
window.addEventListener('scroll', function() {
  if (!_scrollTicking) {
    requestAnimationFrame(function() {
      const scrolled = (document.documentElement.scrollTop / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
      const sb = document.getElementById('scrollBar');
      if (sb) sb.style.width = scrolled + '%';
      _scrollTicking = false;
    });
    _scrollTicking = true;
  }
}, { passive: true });

// ── FORMATAGE ─────────────────────────────────────────
function fmtNum(n) { return Math.round(n).toLocaleString('fr-FR'); }
function fmtMoney(n) { return FXA_PRICING.formatAmount(currentMarket, n); }
function moSuffix() { return currentLang === 'fr' ? '/mois' : '/month'; }

// ── RENDU DES PRIX (cartes tarifs + <select> du formulaire) ───────────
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
    } else {
      el.textContent = fmtMoney(plan.price);
    }
  });

  // Mention fiscale ("/ mois HT", "/ mo excl. VAT"...) — dépend de market.taxNote,
  // jamais codée en dur : un marché sans mention (ex. GULF) n'affiche rien.
  document.querySelectorAll('[data-plan-taxnote]').forEach(el => {
    const planId = el.getAttribute('data-plan-taxnote');
    if (!market.plans[planId]) return;
    const moText = currentLang === 'fr' ? '/ mois' : '/ mo';
    el.textContent = market.taxNote ? (moText + ' ' + market.taxNote[currentLang]) : moText;
  });

  // Engagement + setup fee — un marché avec setupFee (ex. GULF) doit l'afficher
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

  // Bandeau "Sans engagement · 0€ de setup..." — vrai seulement pour les
  // marchés où tous les plans ont setupFee=0 (EU/CH/AU). Pour un marché comme
  // GULF où le setup varie par plan, ne pas répéter un montant unique ici :
  // il est déjà affiché plan par plan ci-dessus.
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

  // Comparaison "agence équivalente" — son argument ("eux facturent un setup,
  // nous non") ne tient que si le marché courant a bien setupFee=0 partout.
  // Pour GULF (setup réel), la masquer plutôt que d'afficher un "sans setup"
  // qui contredirait les cartes juste au-dessus.
  const comparison = document.getElementById('agency-comparison-text');
  if (comparison) {
    if (allFree) {
      comparison.style.display = '';
      const agencyMonthly = FXA_PRICING.formatAmount(currentMarket, 800);
      const agencySetup = FXA_PRICING.formatAmount(currentMarket, 2000);
      comparison.textContent = currentLang === 'fr'
        ? `Agence WhatsApp équivalente : ~${agencyMonthly}/mois + ${agencySetup} de setup. Fluxairum : tout inclus, sans setup.`
        : `Equivalent WhatsApp agency: ~${agencyMonthly}/mo + ${agencySetup} setup. Fluxairum: all included, no setup.`;
    } else {
      comparison.style.display = 'none';
    }
  }
}

// ── COST COUNTER ──────────────────────────────────────
let pageLoadTime = Date.now();
const perSecond = () => {
  const c = Math.max(1, parseInt(document.getElementById('slider-clients')?.value) || 500);
  const v = Math.max(1, parseInt(document.getElementById('slider-value')?.value) || FXA_PRICING.markets[currentMarket].roiDefaults.avgTicket);
  const f = Math.max(1, parseInt(document.getElementById('slider-freq')?.value) || 1);
  const dormantShare = FXA_PRICING.markets[currentMarket].roiDefaults.dormantShare;
  return (c * dormantShare * v * f) / 365 / 24 / 3600;
};
// Cost counter — rAF throttlé à 500 ms pour éviter les repaints excessifs
let _lastCostTick = 0;
function _animateCostCounter() {
  const now = Date.now();
  if (now - _lastCostTick >= 500) {
    const elapsed = (now - pageLoadTime) / 1000;
    const el = document.getElementById('cost-counter');
    if (el) el.textContent = fmtMoney(perSecond() * elapsed);
    _lastCostTick = now;
  }
  requestAnimationFrame(_animateCostCounter);
}
requestAnimationFrame(_animateCostCounter);

// ── ROI CALCULATOR ────────────────────────────────────
// Prompt 4 : dépend du marché actif, sélectionne le plan recommandé selon le
// nombre de contacts, amortit le setup Golfe sur 12 mois, et met en avant le
// seuil de rentabilité plutôt qu'un multiplicateur qui devient dérisoire au
// prix réel du plan.
function resetRoiDefaultsForMarket() {
  const defaults = FXA_PRICING.markets[currentMarket].roiDefaults;
  const sv = document.getElementById('slider-value');
  if (sv) sv.value = defaults.avgTicket;
}

function updateROI() {
  const sc = document.getElementById('slider-clients');
  if (!sc) return;
  const market = FXA_PRICING.markets[currentMarket];
  const clients = Math.max(1, parseInt(sc.value) || 0);
  const value = Math.max(1, parseInt(document.getElementById('slider-value').value) || 0);
  const freq = Math.max(1, parseInt(document.getElementById('slider-freq').value) || 1);
  const rate = Math.max(0, parseInt(document.getElementById('slider-rate').value) || 0);
  const dormantShare = market.roiDefaults.dormantShare;

  document.getElementById('val-clients').textContent = fmtNum(clients);
  document.getElementById('val-value').textContent = fmtMoney(value);
  document.getElementById('val-freq').textContent = freq + (currentLang === 'fr' ? 'x/an' : 'x/yr');
  document.getElementById('val-rate').textContent = rate + '%';

  const dormant = Math.round(clients * dormantShare);
  const lost = Math.round(dormant * value * freq / 12);
  const recover = Math.round(dormant * (rate / 100) * value * freq / 12);

  document.getElementById('res-dormant').textContent = fmtNum(dormant);
  document.getElementById('res-lost').textContent = fmtMoney(lost);
  document.getElementById('res-recover').textContent = fmtMoney(recover);

  // Plan recommandé selon le nombre de contacts (500 / 2 500 / au-delà — tous marchés)
  const planKey = FXA_PRICING.planForContacts(currentMarket, clients);
  const plan = market.plans[planKey];
  const planStr = FXA_PRICING.formatPlanPrice(currentMarket, planKey, currentLang);
  const contactsLabel = planKey === 'STARTER'  ? '≤ 500'
                       : planKey === 'BUSINESS' ? '501 – 2 500'
                       : '2 500+';

  const rateSub = document.getElementById('roi-rate-sub');
  if (rateSub) rateSub.textContent = currentLang === 'fr'
    ? `avec un taux de réactivation de ${rate}%`
    : `with a ${rate}% reactivation rate`;

  // Setup Golfe amorti sur 12 mois — ligne dédiée, jamais masquée quand elle s'applique
  const setupLine = document.getElementById('roi-setup-line');
  const monthlyCost = plan.price + (plan.setupFee > 0 ? plan.setupFee / 12 : 0);
  if (plan.setupFee > 0) {
    if (setupLine) setupLine.style.display = '';
    const amortized = plan.setupFee / 12;
    const el = document.getElementById('res-setup-amortized');
    if (el) el.textContent = fmtMoney(amortized) + moSuffix();
  } else if (setupLine) {
    setupLine.style.display = 'none';
  }

  // ── Seuil de rentabilité (métrique principale) ──────
  // X clients réactivés (à la valeur moyenne de visite) couvrent l'abonnement.
  const breakevenClients = Math.max(1, Math.ceil(monthlyCost / value));
  const breakevenEl = document.getElementById('res-breakeven');
  if (breakevenEl) breakevenEl.textContent = breakevenClients + (currentLang === 'fr' ? ' client' + (breakevenClients > 1 ? 's' : '') : ' client' + (breakevenClients > 1 ? 's' : ''));

  const lbl = document.getElementById('roi-plan-label');
  if (lbl) lbl.textContent = currentLang === 'fr'
    ? `Seuil de rentabilité (plan ${planKey})`
    : `Break-even point (${planKey} plan)`;

  const planSub = document.getElementById('roi-plan-sub');
  if (planSub) planSub.textContent = currentLang === 'fr'
    ? `réactivés couvrent l'abonnement ${planStr}${moSuffix()} — recommandé pour ${contactsLabel} contacts`
    : `reactivated cover the ${planStr}${moSuffix()} subscription — for ${contactsLabel} contacts`;

  // Secondaire : multiplicateur net, ou message honnête si non rentable
  const netROI = monthlyCost > 0 ? recover / monthlyCost : 0;
  const oneClientShare = monthlyCost > 0 ? Math.round((value / monthlyCost) * 100) : 0;
  const secondary = document.getElementById('roi-secondary-line');
  if (secondary) {
    if (netROI < 1) {
      secondary.textContent = currentLang === 'fr'
        ? `Avec ces paramètres, l'abonnement n'est pas encore couvert — ajustez le taux de réactivation ou parlez-nous de votre base.`
        : `With these settings, the subscription isn't covered yet — adjust the reactivation rate or talk to us about your database.`;
    } else {
      secondary.textContent = currentLang === 'fr'
        ? `1 client réactivé = ${oneClientShare}% de l'abonnement · multiplicateur net actuel : x${netROI.toFixed(1)}`
        : `1 reactivated client = ${oneClientShare}% of the subscription · current net multiplier: x${netROI.toFixed(1)}`;
    }
  }

  const ctaBtn = document.getElementById('roi-cta-btn');
  if (ctaBtn && recover > 0) {
    ctaBtn.textContent = currentLang === 'fr'
      ? `RÉCUPÉRER MES ${fmtMoney(recover)}/MOIS`
      : `RECOVER MY ${fmtMoney(recover)}/MONTH`;
  } else if (ctaBtn) {
    ctaBtn.textContent = currentLang === 'fr' ? 'RÉCUPÉRER CES REVENUS' : 'RECOVER THIS REVENUE';
  }
}

['slider-clients','slider-value','slider-freq','slider-rate'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', () => {
    if (id === 'slider-value') roiValueTouched = true;
    updateROI(); updateCostCounter();
  });
});

function updateCostCounter() {
  pageLoadTime = Date.now();
}

// ── MARCHÉ / DEVISE ────────────────────────────────────
// Le sélecteur de devise n'expose que les marchés activés (EU, CH). Golfe et
// Australie existent dans pricing.js mais restent masqués tant qu'ils ne sont
// pas activés — voir js/pricing.js pour les garde-fous de lancement.
//
// setMarket(code) : appelé par un clic utilisateur (bouton devise ou bannière) —
// persiste toujours comme choix manuel (90 jours), qui écrase la détection.
// setMarket(code, { silent: true }) : appelé au chargement pour le marché
// résolu par géodétection — ne persiste pas, pour que la détection reste
// réévaluée tant que l'utilisateur n'a rien choisi lui-même.
function setMarket(marketCode, opts) {
  opts = opts || {};
  if (!FXA_PRICING.markets[marketCode] || !FXA_PRICING.markets[marketCode].enabled) {
    marketCode = FXA_PRICING.defaultMarket;
  }
  currentMarket = marketCode;
  currentCurrency = FXA_PRICING.markets[marketCode].currency;
  const curKey = currentCurrency.toLowerCase();
  ['eur', 'chf'].forEach(c => {
    const btn = document.getElementById('btn-' + c);
    if (btn) btn.className = 'cur-btn' + (curKey === c ? ' active' : '');
  });

  if (!opts.silent) {
    try {
      localStorage.setItem('fxa_market', JSON.stringify({ market: marketCode, ts: Date.now() }));
    } catch (e) {}
    const banner = document.getElementById('market-banner');
    if (banner) banner.style.display = 'none';
  }

  renderMarketJustification();
  syncMarketToContactChannels();
  if (!roiValueTouched) resetRoiDefaultsForMarket();
  renderPlanPrices();
  updateROI();
  document.dispatchEvent(new CustomEvent('fxa:marketchange', { detail: { market: marketCode } }));
}

function renderMarketJustification() {
  const el = document.getElementById('market-justification');
  if (!el) return;
  const justification = FXA_PRICING.markets[currentMarket].justification;
  if (!justification) { el.style.display = 'none'; return; }
  el.textContent = justification[currentLang];
  el.style.display = '';
}

// Transmet le marché actif au formulaire de contact et au lien wa.me
// Enterprise, pour que le devis/l'audit soit traité dans le bon contexte
// tarifaire (Prompt 6).
function syncMarketToContactChannels() {
  const marketField = document.getElementById('market_selected');
  if (marketField) marketField.value = currentMarket;

  const waLink = document.getElementById('enterprise-wa-link');
  if (waLink) {
    const market = FXA_PRICING.markets[currentMarket];
    const suffix = currentMarket === FXA_PRICING.defaultMarket
      ? ''
      : ` (marché ${market.label.fr})`;
    const text = `Bonjour, je souhaite un devis Enterprise Fluxairum${suffix}`;
    waLink.href = 'https://wa.me/33649454532?text=' + encodeURIComponent(text);
  }
}

// ── BANNIÈRE ANTI-ARBITRAGE FR/CH ──────────────────────
// Ne s'affiche que si un choix manuel existant diffère du marché détecté par
// géolocalisation — jamais de redirection automatique, juste une suggestion
// discrète et fermable. Le prospect genevois qui atterrit sur la grille
// française doit pouvoir se corriger en un clic, sans qu'on décide pour lui.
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

// ── LANGUAGE SWITCHER ─────────────────────────────────
const SKIP_IDS = new Set([
  'val-clients','val-value','val-freq','val-rate',
  'res-dormant','res-lost','res-recover','res-breakeven','res-setup-amortized',
  'roi-plan-label','roi-plan-sub','roi-rate-sub','roi-cta-btn','roi-secondary-line',
  'cost-counter'
]);

const langBtn = document.getElementById('lang-btn');
if (langBtn) {
  langBtn.addEventListener('click', () => {
    currentLang = currentLang === 'fr' ? 'en' : 'fr';
    document.body.setAttribute('data-lang', currentLang);
    document.documentElement.lang = currentLang;
    langBtn.textContent = currentLang === 'fr' ? 'FR / EN' : 'EN / FR';
    const mob = document.getElementById('lang-btn-mobile');
    if (mob) mob.textContent = currentLang === 'fr' ? 'FR / EN' : 'EN / FR';

    document.querySelectorAll('[data-fr]').forEach(el => {
      if (SKIP_IDS.has(el.id)) return;
      if (el.tagName === 'INPUT' && el.type === 'range') return;
      const val = el.getAttribute('data-' + currentLang);
      if (val) el.innerHTML = val;
    });
    document.querySelectorAll('[data-placeholder-fr]').forEach(el => {
      const val = el.getAttribute('data-placeholder-' + currentLang);
      if (val) el.placeholder = val;
    });
    document.querySelectorAll('select option[data-fr]').forEach(opt => {
      const val = opt.getAttribute('data-' + currentLang);
      if (val) opt.textContent = val;
    });

    renderPlanPrices();
    updateROI();
  });
}

// ── HAMBURGER / MOBILE NAV ────────────────────────────
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobile-nav');
function closeMobileNav() {
  if (!hamburger || !mobileNav) return;
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  mobileNav.classList.remove('open');
  mobileNav.setAttribute('aria-hidden', 'true');
  mobileNav.setAttribute('inert', '');
}
if (hamburger && mobileNav) {
  hamburger.addEventListener('click', () => {
    const isOpen = mobileNav.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
    mobileNav.setAttribute('aria-hidden', !isOpen);
    if (isOpen) mobileNav.removeAttribute('inert');
    else mobileNav.setAttribute('inert', '');
  });
  mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMobileNav));
  document.addEventListener('click', e => {
    if (!hamburger.contains(e.target) && !mobileNav.contains(e.target)) closeMobileNav();
  });
}
const langBtnMobileEl = document.getElementById('lang-btn-mobile');
if (langBtnMobileEl && langBtn) langBtnMobileEl.addEventListener('click', () => langBtn.click());

// ── CURRENCY / MARKET BUTTONS ──────────────────────────
document.getElementById('btn-eur')?.addEventListener('click', () => setMarket('EU'));
document.getElementById('btn-chf')?.addEventListener('click', () => setMarket('CH'));

// ── FAQ ───────────────────────────────────────────────
function toggleFaq(btn) {
  const item = btn.parentElement, ans = item.querySelector('.faq-answer'), isOpen = item.classList.contains('open');
  document.querySelectorAll('.faq-item.open').forEach(i => { i.classList.remove('open'); i.querySelector('.faq-answer').style.maxHeight = '0'; });
  if (!isOpen) { item.classList.add('open'); ans.style.maxHeight = ans.scrollHeight + 60 + 'px'; }
}
document.querySelector('.faq-list')?.addEventListener('click', e => {
  const btn = e.target.closest('.faq-question');
  if (btn) toggleFaq(btn);
});

// ── PLAN SELECT → FORMULAIRE ──────────────────────────
document.querySelectorAll('.plan-select-btn').forEach(btn => {
  btn.addEventListener('click', e => {
    const sel = document.getElementById('plan_selected');
    if (sel) {
      sel.value = e.currentTarget.getAttribute('data-plan-select');
      sel.classList.add('highlight-select');
      setTimeout(() => sel.classList.remove('highlight-select'), 1500);
    }
  });
});

// ── MODALS ────────────────────────────────────────────
function openModal(id) { document.getElementById(id).classList.add('active'); document.body.style.overflow = 'hidden'; }
function closeModalForce(id) { document.getElementById(id).classList.remove('active'); document.body.style.overflow = ''; }

document.querySelectorAll('.js-modal-link').forEach(link => {
  link.addEventListener('click', e => { e.preventDefault(); openModal(link.dataset.modal); });
});
document.querySelectorAll('.js-modal-close').forEach(btn => {
  btn.addEventListener('click', () => closeModalForce(btn.dataset.modal));
});
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModalForce(overlay.id); });
});

// ── SCROLL REVEAL ─────────────────────────────────────
const revObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { requestAnimationFrame(() => e.target.classList.add('visible')); revObs.unobserve(e.target); }
  });
}, { threshold: .12 });
document.querySelectorAll('.reveal').forEach(el => revObs.observe(el));

// ── NAVBAR SCROLL ─────────────────────────────────────
const nav = document.getElementById('navbar');
const sentinel = document.getElementById('nav-sentinel');
if (sentinel) new IntersectionObserver(entries => nav.classList.toggle('scrolled', !entries[0].isIntersecting)).observe(sentinel);

// ── WORLD CLOCKS — par zone continentale (Europe, Golfe) ──────────────
// France et Suisse partagent le même fuseau (CET/CEST) : une seule horloge
// Europe suffit. Australie retirée (marché non lancé — voir plan §5).
function updateClocks() {
  const now = new Date();
  [
    { id: 'clock-eu',   tz: 'Europe/Paris' },
    { id: 'clock-gulf', tz: 'Asia/Riyadh'  }
  ].forEach(({ id, tz }) => {
    try {
      const d = new Date(now.toLocaleString('en-US', { timeZone: tz }));
      const el = document.getElementById(id);
      if (!el) return;
      const h = d.getHours(), m = d.getMinutes();
      el.textContent = String(h).padStart(2,'0') + ':' + String(m).padStart(2,'0');
      el.classList.toggle('active-hours', h >= 9 && h < 19);
    } catch(e) {}
  });
}
updateClocks();
setInterval(updateClocks, 30000);

// ── INIT ──────────────────────────────────────────────
// Priorité : choix manuel persistant (90 jours) > marché géodétecté à l'edge
// (window.__FXA_GEO_COUNTRY, injecté par netlify/edge-functions/geo-market.js)
// > EU par défaut. Si un choix manuel existe et diffère de la géodétection,
// on affiche la bannière plutôt que de forcer un changement.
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

// ── COOKIE CONSENT (mode strict CNIL) ─────────────────
// Le script gtag.js N'EST PAS dans le HTML — il est injecté
// dynamiquement ici, uniquement après clic "Accepter".
(function() {
  const KEY = 'fxa_consent';
  const GA_ID = 'G-7QPDQ80BBE';
  const banner = document.getElementById('cookie-banner');

  function loadGA4() {
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    s.onload = function() {
      gtag('consent', 'update', { analytics_storage: 'granted', ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' });
      gtag('js', new Date());
      gtag('config', GA_ID);
    };
  }

  function hideBanner() {
    if (!banner) return;
    banner.classList.remove('visible');
    setTimeout(() => { banner.style.display = 'none'; }, 400);
  }

  const stored = (() => { try { return localStorage.getItem(KEY); } catch { return null; } })();

  if (stored === 'accepted') { loadGA4(); if (banner) banner.style.display = 'none'; return; }
  if (stored === 'declined') { if (banner) banner.style.display = 'none'; return; }

  if (banner) requestAnimationFrame(() => banner.classList.add('visible'));

  document.getElementById('cookie-accept')?.addEventListener('click', () => {
    try { localStorage.setItem(KEY, 'accepted'); } catch {}
    loadGA4();
    hideBanner();
  });
  document.getElementById('cookie-decline')?.addEventListener('click', () => {
    try { localStorage.setItem(KEY, 'declined'); } catch {}
    hideBanner();
  });

  // ─── CONVERSION EVENTS ─────────────────────────────────────────────
  function trackEvent(name, params) {
    if (typeof gtag === 'function') gtag('event', name, params || {});
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="wa.me"]');
    if (a) trackEvent('whatsapp_click', { link_url: a.href, page_path: location.pathname });
  });
  document.querySelectorAll('form[data-netlify="true"]').forEach(form => {
    form.addEventListener('submit', () => {
      trackEvent('form_submit', { form_name: form.getAttribute('name') || 'unknown', page_path: location.pathname });
    });
  });
  window.__fxaTrackEvent = trackEvent;
})();

// ── ROI → FORMULAIRE CONTEXTE ─────────────────────────
document.getElementById('roi-cta-btn')?.addEventListener('click', () => {
  const clients = document.getElementById('slider-clients')?.value || '500';
  const value   = document.getElementById('slider-value')?.value  || String(FXA_PRICING.markets[currentMarket].roiDefaults.avgTicket);
  const freq    = document.getElementById('slider-freq')?.value   || '1';
  const rate    = document.getElementById('slider-rate')?.value   || '15';
  const recover = document.getElementById('res-recover')?.textContent || '';
  const ctx = `${clients} clients · panier ${value}${FXA_PRICING.markets[currentMarket].symbol} · ${freq}x/an · réactivation ${rate}% · récupérable estimé ${recover}/mois`;
  const field = document.getElementById('roi_context');
  if (field) field.value = ctx;
});

// ── CAL.COM LAZY LOAD ─────────────────────────────────
document.getElementById('cal-toggle-btn')?.addEventListener('click', function() {
  const wrap = document.getElementById('cal-embed-wrap');
  if (!wrap) return;
  if (wrap.style.display !== 'none') { wrap.style.display = 'none'; return; }
  wrap.style.display = 'block';
  if (!wrap.hasChildNodes()) {
    (function (C, A, L) { let p = function (a, ar) { a.q.push(ar); }; let d = C.document; C.Cal = C.Cal || function () { let cal = C.Cal; let ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; } if (ar[0] === L) { const api = function () { p(api, arguments); }; const namespace = ar[1]; api.q = api.q || []; if (typeof namespace === "string") { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ["initNamespace", namespace]); } else p(cal, ar); return; } p(cal, ar); }; })(window, "https://app.cal.com/embed/embed.js", "init");
    Cal("init", "15min", { origin: "https://app.cal.com" });
    Cal.ns["15min"]("inline", {
      elementOrSelector: "#cal-embed-wrap",
      calLink: "mathys-d-kjgwp3/15min",
      config: { layout: "week_view", theme: "dark" }
    });
    Cal.ns["15min"]("ui", {
      hideEventTypeDetails: false,
      theme: "dark",
      layout: "week_view",
      cssVarsPerTheme: { dark: { "cal-brand": "#25D366" } }
    });
  }
});
