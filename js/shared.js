// ═══════════════════════════════════════════════════════════════════
// FLUXAIRUM · SHARED JS
// Logique commune à toutes les pages : nav, langue, horloges, modals, reveal, FAQ
// ═══════════════════════════════════════════════════════════════════

(function () {
  'use strict';

  // ─── NAVBAR SCROLL ─────────────────────────────────────────────────
  const nav = document.querySelector('.nav') || document.getElementById('navbar');
  if (nav) {
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ─── HAMBURGER / MOBILE NAV ────────────────────────────────────────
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

  // ─── LANGUAGE SWITCHER ─────────────────────────────────────────────
  let currentLang = 'fr';
  try {
    const stored = localStorage.getItem('fxa_lang');
    if (stored === 'fr' || stored === 'en') currentLang = stored;
  } catch (e) {}

  function applyLang() {
    document.documentElement.lang = currentLang;
    document.body.setAttribute('data-lang', currentLang);
    document.querySelectorAll('[data-fr]').forEach(el => {
      if (el.tagName === 'INPUT' && el.type === 'range') return;
      if (el.id && ['cost-counter','val-clients','val-value','val-freq','val-rate','res-dormant','res-lost','res-recover','res-roi','roi-plan-label','roi-plan-sub','roi-rate-sub','roi-cta-btn'].includes(el.id)) return;
      const val = el.getAttribute('data-' + currentLang);
      if (val !== null) el.innerHTML = val;
    });
    document.querySelectorAll('[data-placeholder-fr]').forEach(el => {
      const val = el.getAttribute('data-placeholder-' + currentLang);
      if (val) el.placeholder = val;
    });
    document.querySelectorAll('select option[data-fr]').forEach(opt => {
      const val = opt.getAttribute('data-' + currentLang);
      if (val) opt.textContent = val;
    });
    const label = currentLang === 'fr' ? 'FR / EN' : 'EN / FR';
    document.querySelectorAll('#lang-btn, #lang-btn-mobile, .lang-switch').forEach(b => { b.textContent = label; });
    try { localStorage.setItem('fxa_lang', currentLang); } catch (e) {}
  }

  function toggleLang() {
    currentLang = currentLang === 'fr' ? 'en' : 'fr';
    applyLang();
    // index.js (when present) listens via this custom event to re-render ROI etc.
    document.dispatchEvent(new CustomEvent('fxa:langchange', { detail: { lang: currentLang } }));
  }

  document.querySelectorAll('#lang-btn, #lang-btn-mobile, .lang-switch').forEach(b => {
    b.addEventListener('click', toggleLang);
  });
  // Apply stored lang on load if not French
  if (currentLang !== 'fr') applyLang();
  // Expose for index.js to read current lang
  window.__fxaLang = () => currentLang;

  // ─── SCROLL REVEAL ─────────────────────────────────────────────────
  const revObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        requestAnimationFrame(() => e.target.classList.add('visible'));
        revObs.unobserve(e.target);
      }
    });
  }, { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(el => revObs.observe(el));

  // ─── WORLD CLOCKS — par zone continentale (Europe, Golfe) ───────────
  // France et Suisse partagent le même fuseau (CET/CEST) : une seule
  // horloge Europe suffit. Australie retirée (marché non lancé — plan §5).
  function updateClocks() {
    const now = new Date();
    const zones = [
      { id: 'clock-eu',   tz: 'Europe/Paris' },
      { id: 'clock-gulf', tz: 'Asia/Riyadh'  }
    ];
    zones.forEach(({ id, tz }) => {
      try {
        const d = new Date(now.toLocaleString('en-US', { timeZone: tz }));
        const el = document.getElementById(id);
        if (!el) return;
        const h = d.getHours(), m = d.getMinutes();
        el.textContent = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
        el.classList.toggle('active-hours', h >= 9 && h < 19);
      } catch (e) {}
    });
  }
  if (document.getElementById('clock-eu')) {
    updateClocks();
    setInterval(updateClocks, 30000);
  }

  // ─── MODALS ────────────────────────────────────────────────────────
  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('active');
    document.body.style.overflow = '';
  }
  document.querySelectorAll('.js-modal-link').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      openModal(link.dataset.modal);
    });
  });
  document.querySelectorAll('.js-modal-close').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.modal));
  });
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => {
      if (e.target === overlay) closeModal(overlay.id);
    });
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay.active').forEach(m => closeModal(m.id));
    }
  });
  // Expose for legacy inline handlers
  window.openModal = openModal;
  window.closeModalForce = closeModal;

  // ─── CURRENCY SWITCHER (only on pages with pricing) ────────────────
  const currencyButtons = ['eur', 'aud', 'chf', 'aed'].map(c => document.getElementById('btn-' + c)).filter(Boolean);
  if (currencyButtons.length > 0) {
    let currentCurrency = 'EUR';
    try {
      const stored = localStorage.getItem('fxa_currency');
      if (stored && ['EUR', 'AUD', 'CHF', 'AED'].includes(stored)) currentCurrency = stored;
    } catch (e) {}

    function setCurrency(cur) {
      currentCurrency = cur;
      ['eur', 'aud', 'chf', 'aed'].forEach(c => {
        const b = document.getElementById('btn-' + c);
        if (b) b.className = 'cur-btn' + (cur === c.toUpperCase() ? ' active' : '');
      });
      const attr = 'data-' + cur.toLowerCase();
      document.querySelectorAll('[data-eur]').forEach(el => {
        const v = el.getAttribute(attr);
        if (v !== null) el.textContent = v;
      });
      try { localStorage.setItem('fxa_currency', cur); } catch (e) {}
      document.dispatchEvent(new CustomEvent('fxa:currencychange', { detail: { currency: cur } }));
    }
    ['EUR', 'AUD', 'CHF', 'AED'].forEach(cur => {
      const btn = document.getElementById('btn-' + cur.toLowerCase());
      if (btn) btn.addEventListener('click', () => setCurrency(cur));
    });
    setCurrency(currentCurrency);
    window.__fxaCurrency = () => currentCurrency;
  }

  // ─── PLAN SELECT → FORM (if both exist on same page) ───────────────
  document.querySelectorAll('.plan-select-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const sel = document.getElementById('plan_selected');
      if (sel && btn.dataset.plan) {
        sel.value = btn.dataset.plan;
        sel.classList.add('highlight-select');
        setTimeout(() => sel.classList.remove('highlight-select'), 1500);
      }
    });
  });

  // ─── FAQ ACCORDION ─────────────────────────────────────────────────
  function toggleFaq(btn) {
    const item = btn.parentElement;
    const ans = item.querySelector('.faq-answer');
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(i => {
      i.classList.remove('open');
      const a = i.querySelector('.faq-answer');
      if (a) a.style.maxHeight = '0';
    });
    if (!isOpen) {
      item.classList.add('open');
      ans.style.maxHeight = ans.scrollHeight + 60 + 'px';
    }
  }
  document.querySelectorAll('.faq-list').forEach(list => {
    list.addEventListener('click', e => {
      const btn = e.target.closest('.faq-question');
      if (btn) toggleFaq(btn);
    });
  });

})();
