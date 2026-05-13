// ═══════════════════════════════════════════════════════
// PRICING CONFIG
// Formule : 150€/séquence + 100€/tranche de 250 contacts
// Multiplicateurs marché (pas FX brut — ajustés au pouvoir d'achat local)
// ═══════════════════════════════════════════════════════

// CFG_EUR[ci][si-1] — ci = index contacts (0=250, 1=500...5=2000), si = nb séquences (1-6)
// prix = si*150 + tranches_contacts*100
const CFG_EUR = [
  [250,  400,  550,  700,  850, 1000], // 250 contacts  (1 tranche × 100)
  [350,  500,  650,  800,  950, 1100], // 500 contacts  (2 tranches × 100)
  [450,  600,  750,  900, 1050, 1200], // 750 contacts  (3 tranches × 100)
  [550,  700,  850, 1000, 1150, 1300], // 1 000 contacts (4 tranches × 100)
  [750,  900, 1050, 1200, 1350, 1500], // 1 500 contacts (6 tranches × 100)
  [950, 1100, 1250, 1400, 1550, 1700]  // 2 000 contacts (8 tranches × 100)
];

const CFG_MUL = { EUR: 1, AUD: 2.41, CHF: 1.15, AED: 4.0 };

const SYM = {
  EUR: { pre: '',    suf: '€',    mo_fr: '/mois', mo_en: '/month' },
  AUD: { pre: 'A$', suf: '',     mo_fr: '/mois', mo_en: '/month' },
  CHF: { pre: '',   suf: ' Fr',  mo_fr: '/mois', mo_en: '/month' },
  AED: { pre: '',   suf: ' د.إ', mo_fr: '/mois', mo_en: '/month' }
};

const ENTERPRISE_PRICE = {
  EUR: { fr: 'À partir de 3 000€/mois · Contrat annuel',              en: 'From 3,000€/month · Annual contract'       },
  AUD: { fr: 'À partir de 4 700 A$/mois · Contrat annuel',            en: 'From A$4,700/month · Annual contract'      },
  CHF: { fr: 'À partir de 3 450 Fr/mois · Contrat annuel',            en: 'From CHF 3,450/month · Annual contract'    },
  AED: { fr: 'À partir de 12 000 د.إ/mois · Contrat annuel',         en: 'From AED 12,000/month · Annual contract'   }
};

const FX_DISPLAY = { EUR: 1, AUD: 1.65, CHF: 1.03, AED: 3.67 };

let currentCurrency = 'EUR';
let currentLang = 'fr';

// ── FORMATAGE ─────────────────────────────────────────
function fmtEur(eurVal) {
  const s = SYM[currentCurrency];
  const v = Math.round(eurVal * CFG_MUL[currentCurrency] / 5) * 5;
  return s.pre + v.toLocaleString('fr-FR') + s.suf;
}
function fmtRaw(val) {
  const s = SYM[currentCurrency];
  return s.pre + Math.round(val).toLocaleString('fr-FR') + s.suf;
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
setInterval(() => {
  const elapsed = (Date.now() - pageLoadTime) / 1000;
  const cost = perSecond() * elapsed;
  const el = document.getElementById('cost-counter');
  if (el) el.textContent = fmtRaw(cost);
}, 500);

// ── CONFIGURATEUR PRICING ─────────────────────────────
const CFG_LABELS = ['250', '500', '750', '1 000', '1 500', '2 000', '3 000+'];

function cfgPackName(ci, si) {
  if (ci === 0 && si === 1) return ['Démarrage', 'SOLO'];
  if (ci <= 1 && si <= 2)   return ['Démarrage', 'STARTER'];
  if (ci <= 2 && si <= 3)   return ['Croissance', 'GROWTH'];
  if (ci <= 3 && si <= 4)   return ['Rétention',  'RÉTENTION'];
  if (ci <= 4 && si <= 5)   return ['Authority',  'AUTHORITY'];
  return ['Domination', 'PREMIUM'];
}

function cfgFeats(ci, si) {
  const f = [
    currentLang === 'fr' ? 'Copywriting des messages inclus' : 'Message copywriting included',
    currentLang === 'fr' ? 'Configuration technique complète' : 'Full technical setup',
    currentLang === 'fr' ? 'Rapport mensuel de performance' : 'Monthly performance report',
    currentLang === 'fr' ? 'RGPD & API Meta officielle' : 'GDPR & official Meta API'
  ];
  if (si >= 2) f.push(currentLang === 'fr' ? 'Avis Google automatique (J+1)' : 'Automatic Google reviews (D+1)');
  if (si >= 3) f.push(currentLang === 'fr' ? 'Réactivation M+6 & fidélité M+12' : 'Reactivation M+6 & loyalty M+12');
  if (si >= 5) f.push(currentLang === 'fr' ? 'Intégration CRM incluse' : 'CRM integration included');
  if (ci >= 4) f.push(currentLang === 'fr' ? 'Point stratégique mensuel (30 min)' : 'Monthly strategy call (30 min)');
  return f.slice(0, 6);
}

function cfgMoveSlider(inputId, fillId, thumbId, ticksId, min, max) {
  const s = document.getElementById(inputId);
  if (!s) return;
  const pct = ((parseFloat(s.value) - min) / (max - min)) * 100;
  const fill = document.getElementById(fillId);
  const thumb = document.getElementById(thumbId);
  if (fill) fill.style.width = pct + '%';
  if (thumb) thumb.style.left = pct + '%';
  const tCont = document.getElementById(ticksId);
  if (tCont) tCont.querySelectorAll('.cfg-tick').forEach(t => {
    t.classList.toggle('active', parseInt(t.dataset.i) === parseInt(s.value));
  });
}

function cfgUpdate() {
  const ci = parseInt(document.getElementById('cfg-contacts')?.value ?? 1);
  const si = parseInt(document.getElementById('cfg-seq')?.value ?? 3);

  cfgMoveSlider('cfg-contacts', 'cfg-contacts-fill', 'cfg-contacts-thumb', 'cfg-contacts-ticks', 0, 6);
  cfgMoveSlider('cfg-seq', 'cfg-seq-fill', 'cfg-seq-thumb', 'cfg-seq-ticks', 1, 7);

  const seqLabel = si > 1
    ? (currentLang === 'fr' ? `${si} séquences` : `${si} sequences`)
    : (currentLang === 'fr' ? '1 séquence' : '1 sequence');

  const contactsEl = document.getElementById('cfg-contacts-val');
  const seqEl = document.getElementById('cfg-seq-val');
  if (contactsEl) contactsEl.textContent = CFG_LABELS[ci] + (currentLang === 'fr' ? ' contacts' : ' contacts');
  if (seqEl) seqEl.textContent = seqLabel;

  const isEnterprise = ci === 6 || si === 7;
  const resultPanel = document.getElementById('cfg-result-panel');
  const enterprisePanel = document.getElementById('cfg-enterprise-panel');
  if (resultPanel) resultPanel.style.display = isEnterprise ? 'none' : 'block';
  if (enterprisePanel) enterprisePanel.style.display = isEnterprise ? 'block' : 'none';

  if (!isEnterprise) {
    const eurPrice = CFG_EUR[ci][si - 1];
    const [tier, name] = cfgPackName(ci, si);
    const s = SYM[currentCurrency];
    const displayPrice = Math.round(eurPrice * CFG_MUL[currentCurrency] / 5) * 5;

    const tierEl = document.getElementById('cfg-tier');
    const nameEl = document.getElementById('cfg-name');
    const priceEl = document.getElementById('cfg-price');
    const subEl = document.getElementById('cfg-price-sub');
    const featsEl = document.getElementById('cfg-features');
    if (tierEl) tierEl.textContent = tier;
    if (nameEl) nameEl.textContent = name;
    if (priceEl) priceEl.textContent = s.pre + displayPrice.toLocaleString('fr-FR') + s.suf;
    if (subEl) subEl.textContent = currentLang === 'fr' ? '/ mois · HT · Sans engagement' : '/ month · excl. VAT · No commitment';
    if (featsEl) featsEl.innerHTML = cfgFeats(ci, si).map(f => `<div class="cfg-feat">${f}</div>`).join('');

    const ctaBtn = document.getElementById('cfg-cta-btn');
    if (ctaBtn) {
      ctaBtn.setAttribute('data-plan', name + ' · ' + CFG_LABELS[ci] + 'c · ' + si + 'seq');
      ctaBtn.textContent = currentLang === 'fr' ? 'OBTENIR MON DEVIS →' : 'GET MY QUOTE →';
    }
  }

  const epEl = document.getElementById('cfg-enterprise-price');
  if (epEl) {
    const ep = ENTERPRISE_PRICE[currentCurrency];
    epEl.textContent = ep ? (ep[currentLang] || ep['fr']) : '';
  }
}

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

  let planEUR, planName, contactsLabel;
  if      (clients <= 250)  { planEUR = CFG_EUR[0][0]; planName = 'SOLO';      contactsLabel = '250'; }
  else if (clients <= 500)  { planEUR = CFG_EUR[1][0]; planName = 'STARTER';   contactsLabel = '500'; }
  else if (clients <= 750)  { planEUR = CFG_EUR[2][0]; planName = 'GROWTH';    contactsLabel = '750'; }
  else if (clients <= 1000) { planEUR = CFG_EUR[3][0]; planName = 'RÉTENTION'; contactsLabel = '1 000'; }
  else if (clients <= 1500) { planEUR = CFG_EUR[4][0]; planName = 'AUTHORITY'; contactsLabel = '1 500'; }
  else if (clients <= 2000) { planEUR = CFG_EUR[5][0]; planName = 'PREMIUM';   contactsLabel = '2 000'; }
  else                       { planEUR = 3000;          planName = 'ENTERPRISE'; contactsLabel = '3 000+'; }

  const planDisplay = Math.round(planEUR * CFG_MUL[currentCurrency] / 5) * 5;
  const planStr = s.pre + planDisplay.toLocaleString('fr-FR') + s.suf;
  const netROI = recoverDisplay > 0 ? (recoverDisplay / planDisplay).toFixed(1) : '0';

  document.getElementById('res-dormant').textContent = fmtNum(dormant);
  document.getElementById('res-lost').textContent = s.pre + lostDisplay.toLocaleString('fr-FR') + s.suf;
  document.getElementById('res-recover').textContent = s.pre + recoverDisplay.toLocaleString('fr-FR') + s.suf;
  document.getElementById('res-roi').textContent = 'x' + netROI;

  const lbl = document.getElementById('roi-plan-label');
  if (lbl) lbl.textContent = currentLang === 'fr'
    ? `ROI net / mois (plan ${planName})`
    : `Net ROI / month (${planName} plan)`;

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

  const maxEUR = CFG_EUR[5][5];
  const maxSaved = Math.round(maxEUR * CFG_MUL[cur] * 0.20 * 3 / 5) * 5;
  const s = SYM[cur];
  const maxSavedStr = s.pre + maxSaved.toLocaleString('fr-FR') + s.suf;
  const banner = document.getElementById('commit-banner-text');
  if (banner) banner.innerHTML = currentLang === 'fr'
    ? `Engagement 3 mois : économisez <strong style="color:#fff;">jusqu'à ${maxSavedStr}</strong> sur votre abonnement.`
    : `3-month commitment: save <strong style="color:#fff;">up to ${maxSavedStr}</strong> on your plan.`;

  const epEl = document.getElementById('price-enterprise');
  if (epEl) {
    const ep = ENTERPRISE_PRICE[cur];
    epEl.textContent = ep ? (ep[currentLang] || ep['fr']) : '';
  }

  updateROI();
  cfgUpdate();
}

// ── LANGUAGE SWITCHER ─────────────────────────────────
const SKIP_IDS = new Set([
  'val-clients','val-value','val-freq','val-rate',
  'res-dormant','res-lost','res-recover','res-roi',
  'roi-plan-label','roi-plan-sub','roi-rate-sub','roi-cta-btn',
  'commit-banner-text','cost-counter','price-enterprise',
  'cfg-contacts-val','cfg-seq-val','cfg-tier','cfg-name',
  'cfg-price','cfg-price-sub','cfg-features','cfg-enterprise-price'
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
    cfgUpdate();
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

// ── CONFIGURATOR SLIDERS ──────────────────────────────
['cfg-contacts', 'cfg-seq'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', cfgUpdate);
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
cfgUpdate();
setCurrency(savedCurrency);
