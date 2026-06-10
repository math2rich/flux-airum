// ═══════════════════════════════════════════════════════
// PRICING CONFIG — 3 plans alignés sur le site
// STARTER  ≤  500 contacts → 169€
// BUSINESS ≤ 2000 contacts → 299€
// ENTERPRISE > 2000        → dès 549€
// ═══════════════════════════════════════════════════════

const PLANS_EUR = {
  STARTER:    { eur: 169, max: 500,  label: 'STARTER',    fromText: false },
  BUSINESS:   { eur: 299, max: 2000, label: 'BUSINESS',   fromText: false },
  ENTERPRISE: { eur: 549, max: Infinity, label: 'ENTERPRISE', fromText: true }
};

// Prix par devise/plan (alignés avec ce qui est affiché dans la section pricing index.html)
const PLAN_PRICES = {
  STARTER:    { EUR: 169, AUD: 330,  CHF: 180, AED: 770  },
  BUSINESS:   { EUR: 299, AUD: 580,  CHF: 320, AED: 1360 },
  ENTERPRISE: { EUR: 790, AUD: 1540, CHF: 850, AED: 3600 }
};

const SYM = {
  EUR: { pre: '',    suf: '€',    mo_fr: '/mois', mo_en: '/month' },
  AUD: { pre: 'A$', suf: '',     mo_fr: '/mois', mo_en: '/month' },
  CHF: { pre: '',   suf: ' CHF', mo_fr: '/mois', mo_en: '/month' },
  AED: { pre: '',   suf: ' AED', mo_fr: '/mois', mo_en: '/month' }
};

// FX pour conversion d'affichage des montants (panier moyen, revenus, etc.)
const FX_DISPLAY = { EUR: 1, AUD: 1.65, CHF: 1.03, AED: 3.67 };

function planForContacts(contacts) {
  if (contacts <= PLANS_EUR.STARTER.max)  return 'STARTER';
  if (contacts <= PLANS_EUR.BUSINESS.max) return 'BUSINESS';
  return 'ENTERPRISE';
}

function formatPlanPrice(planKey, cur, lang) {
  const price = PLAN_PRICES[planKey][cur];
  const s = SYM[cur];
  const str = s.pre + price.toLocaleString('fr-FR') + s.suf;
  if (planKey === 'ENTERPRISE') {
    return (lang === 'fr' ? 'dès ' : 'from ') + str;
  }
  return str;
}

let currentCurrency = 'EUR';
let currentLang = 'fr';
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
function fmtRaw(val) {
  const s = SYM[currentCurrency];
  const formatted = val.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return s.pre + formatted + s.suf;
}
function fmtNum(n) { return Math.round(n).toLocaleString('fr-FR'); }
function moSuffix() { return currentLang === 'fr' ? SYM[currentCurrency].mo_fr : SYM[currentCurrency].mo_en; }

// ── COST COUNTER ──────────────────────────────────────
let pageLoadTime = Date.now();
const perSecond = () => {
  const c = Math.max(1, parseInt(document.getElementById('slider-clients')?.value) || 500);
  const v = Math.max(1, parseInt(document.getElementById('slider-value')?.value) || 150);
  const f = Math.max(1, parseInt(document.getElementById('slider-freq')?.value) || 1);
  return (c * 0.70 * v * f * FX_DISPLAY[currentCurrency]) / 365 / 24 / 3600;
};
// Cost counter — rAF throttlé à 500 ms pour éviter les repaints excessifs
let _lastCostTick = 0;
function _animateCostCounter() {
  const now = Date.now();
  if (now - _lastCostTick >= 500) {
    const elapsed = (now - pageLoadTime) / 1000;
    const el = document.getElementById('cost-counter');
    if (el) el.textContent = fmtRaw(perSecond() * elapsed);
    _lastCostTick = now;
  }
  requestAnimationFrame(_animateCostCounter);
}
requestAnimationFrame(_animateCostCounter);

// ── ROI CALCULATOR ────────────────────────────────────
function updateROI() {
  const sc = document.getElementById('slider-clients');
  if (!sc) return;
  const clients = Math.max(1, parseInt(sc.value) || 0);
  const valueEUR = Math.max(1, parseInt(document.getElementById('slider-value').value) || 0);
  const freq = Math.max(1, parseInt(document.getElementById('slider-freq').value) || 1);
  const rate = Math.max(0, parseInt(document.getElementById('slider-rate').value) || 0);

  const valueCurr = Math.round(valueEUR * FX_DISPLAY[currentCurrency]);
  const s = SYM[currentCurrency];

  document.getElementById('val-clients').textContent = fmtNum(clients);
  document.getElementById('val-value').textContent = s.pre + valueCurr.toLocaleString('fr-FR') + s.suf;
  document.getElementById('val-freq').textContent = freq + (currentLang === 'fr' ? 'x/an' : 'x/yr');
  document.getElementById('val-rate').textContent = rate + '%';

  const dormant = Math.round(clients * 0.70);
  const lostEUR = Math.round(dormant * valueEUR * freq / 12);
  const recoverEUR = Math.round(dormant * (rate / 100) * valueEUR * freq / 12);
  const lostDisplay = Math.round(lostEUR * FX_DISPLAY[currentCurrency]);
  const recoverDisplay = Math.round(recoverEUR * FX_DISPLAY[currentCurrency]);

  // Recommandation : 1 des 3 plans réels selon nb de contacts
  const planKey = planForContacts(clients);
  const planPriceNumeric = PLAN_PRICES[planKey][currentCurrency];
  const planStr = formatPlanPrice(planKey, currentCurrency, currentLang);
  const netROI = recoverDisplay > 0 ? (recoverDisplay / planPriceNumeric).toFixed(1) : '0';

  const contactsLabel = planKey === 'STARTER'  ? '≤ 500'
                       : planKey === 'BUSINESS' ? '501 – 2 000'
                       : '2 000+';

  document.getElementById('res-dormant').textContent = fmtNum(dormant);
  document.getElementById('res-lost').textContent = s.pre + lostDisplay.toLocaleString('fr-FR') + s.suf;
  document.getElementById('res-recover').textContent = s.pre + recoverDisplay.toLocaleString('fr-FR') + s.suf;
  document.getElementById('res-roi').textContent = 'x' + netROI;

  const lbl = document.getElementById('roi-plan-label');
  if (lbl) lbl.textContent = currentLang === 'fr'
    ? `ROI net / mois (plan ${planKey})`
    : `Net ROI / month (${planKey} plan)`;

  const planSub = document.getElementById('roi-plan-sub');
  if (planSub) planSub.textContent = currentLang === 'fr'
    ? `après déduction de l'abonnement ${planStr}/mois — recommandé pour ${contactsLabel} contacts`
    : `after deducting the ${planStr}/month subscription — for ${contactsLabel} contacts`;

  const rateSub = document.getElementById('roi-rate-sub');
  if (rateSub) rateSub.textContent = currentLang === 'fr'
    ? `avec un taux de réactivation de ${rate}%`
    : `with a ${rate}% reactivation rate`;

  const ctaBtn = document.getElementById('roi-cta-btn');
  if (ctaBtn && recoverDisplay > 0) {
    ctaBtn.textContent = currentLang === 'fr'
      ? `RÉCUPÉRER MES ${s.pre}${recoverDisplay.toLocaleString('fr-FR')}${s.suf}/MOIS`
      : `RECOVER MY ${s.pre}${recoverDisplay.toLocaleString('fr-FR')}${s.suf}/MONTH`;
  } else if (ctaBtn) {
    ctaBtn.textContent = currentLang === 'fr' ? 'RÉCUPÉRER CES REVENUS' : 'RECOVER THIS REVENUE';
  }
}

['slider-clients','slider-value','slider-freq','slider-rate'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', () => { updateROI(); updateCostCounter(); });
});

function updateCostCounter() {
  pageLoadTime = Date.now();
}

// ── CURRENCY SWITCH ───────────────────────────────────
function setCurrency(cur) {
  currentCurrency = cur;
  ['eur','aud','chf','aed'].forEach(c => {
    const btn = document.getElementById('btn-' + c);
    if (btn) btn.className = 'cur-btn' + (cur === c.toUpperCase() ? ' active' : '');
  });

  // Met à jour les prix figés des 3 plans (data-eur/aud/chf/aed)
  // — utilisés sur la section pricing principale, séparés du configurateur dynamique.
  const attr = 'data-' + cur.toLowerCase();
  document.querySelectorAll('[data-eur]').forEach(el => {
    const v = el.getAttribute(attr);
    if (v !== null) el.textContent = v;
  });

  // Persiste le choix devise pour les visites suivantes
  try { localStorage.setItem('fxa_currency', cur); } catch {}

  updateROI();
}

// ── LANGUAGE SWITCHER ─────────────────────────────────
const SKIP_IDS = new Set([
  'val-clients','val-value','val-freq','val-rate',
  'res-dormant','res-lost','res-recover','res-roi',
  'roi-plan-label','roi-plan-sub','roi-rate-sub','roi-cta-btn',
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

    setCurrency(currentCurrency);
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

// ── CURRENCY BUTTONS ──────────────────────────────────
['EUR', 'AUD', 'CHF', 'AED'].forEach(cur => {
  const btn = document.getElementById('btn-' + cur.toLowerCase());
  if (btn) btn.addEventListener('click', () => setCurrency(cur));
});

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
      sel.value = e.currentTarget.getAttribute('data-plan');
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

// ── WORLD CLOCKS ──────────────────────────────────────
function updateClocks() {
  const now = new Date();
  [
    { id: 'clock-fr', tz: 'Europe/Paris'    },
    { id: 'clock-au', tz: 'Australia/Sydney' },
    { id: 'clock-ch', tz: 'Europe/Zurich'   },
    { id: 'clock-ae', tz: 'Asia/Dubai'      }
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
let savedCurrency = 'EUR';
try {
  const stored = localStorage.getItem('fxa_currency');
  if (stored && ['EUR','AUD','CHF','AED'].includes(stored)) savedCurrency = stored;
} catch {}
updateROI();
setCurrency(savedCurrency);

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
})();

// ── ROI → FORMULAIRE CONTEXTE ─────────────────────────
document.getElementById('roi-cta-btn')?.addEventListener('click', () => {
  const clients = document.getElementById('slider-clients')?.value || '500';
  const value   = document.getElementById('slider-value')?.value  || '150';
  const freq    = document.getElementById('slider-freq')?.value   || '1';
  const rate    = document.getElementById('slider-rate')?.value   || '15';
  const recover = document.getElementById('res-recover')?.textContent || '';
  const ctx = `${clients} clients · panier ${value}€ · ${freq}x/an · réactivation ${rate}% · récupérable estimé ${recover}/mois`;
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
