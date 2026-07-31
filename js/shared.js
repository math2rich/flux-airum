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

  // ─── COOKIE CONSENT + GA4 (RGPD/CNIL) ───────────────────────────────
  // index.html a sa propre copie de cette logique dans index.js (elle ne
  // charge pas shared.js) — ce bloc couvre toutes les autres pages.
  (function () {
    const KEY = 'fxa_consent';
    const GA_ID = 'G-7QPDQ80BBE';

    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });

    function loadGA4() {
      if (window.__fxaGA4Loaded) return;
      window.__fxaGA4Loaded = true;
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
      document.head.appendChild(s);
      s.onload = function () {
        gtag('consent', 'update', { analytics_storage: 'granted', ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' });
        gtag('js', new Date());
        gtag('config', GA_ID);
      };
    }

    function injectBanner() {
      if (document.getElementById('cookie-banner')) return;
      const div = document.createElement('div');
      div.id = 'cookie-banner';
      div.className = 'cookie-banner';
      div.setAttribute('role', 'dialog');
      div.setAttribute('aria-label', 'Consentement aux cookies');
      div.setAttribute('aria-modal', 'false');
      div.innerHTML =
        '<div class="cookie-banner-inner">' +
          '<div class="cookie-banner-text">' +
            '<strong data-fr="Votre confidentialité" data-en="Your privacy">Votre confidentialité</strong>' +
            '<p data-fr="Nous utilisons Google Analytics pour mesurer l\'audience du site (aucune donnée revendue). &lt;a href=\'/privacy.html\'&gt;Politique de confidentialité →&lt;/a&gt;" data-en="We use Google Analytics to measure site traffic (no data sold). &lt;a href=\'/privacy.html\'&gt;Privacy policy →&lt;/a&gt;">Nous utilisons Google Analytics pour mesurer l\'audience du site (aucune donnée revendue). <a href="/privacy.html">Politique de confidentialité →</a></p>' +
          '</div>' +
          '<div class="cookie-banner-btns">' +
            '<button id="cookie-accept" class="cookie-btn cookie-btn-accept" data-fr="Accepter" data-en="Accept">Accepter</button>' +
            '<button id="cookie-decline" class="cookie-btn cookie-btn-decline" data-fr="Refuser" data-en="Decline">Refuser</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(div);
      applyLang();
    }

    function hideBanner() {
      const banner = document.getElementById('cookie-banner');
      if (!banner) return;
      banner.classList.remove('visible');
      setTimeout(() => { banner.style.display = 'none'; }, 400);
    }

    injectBanner();
    const banner = document.getElementById('cookie-banner');

    let stored;
    try { stored = localStorage.getItem(KEY); } catch (e) { stored = null; }

    if (stored === 'accepted') {
      loadGA4();
      if (banner) banner.style.display = 'none';
    } else if (stored === 'declined') {
      if (banner) banner.style.display = 'none';
    } else if (banner) {
      requestAnimationFrame(() => banner.classList.add('visible'));
    }

    document.getElementById('cookie-accept')?.addEventListener('click', () => {
      try { localStorage.setItem(KEY, 'accepted'); } catch (e) {}
      loadGA4();
      hideBanner();
    });
    document.getElementById('cookie-decline')?.addEventListener('click', () => {
      try { localStorage.setItem(KEY, 'declined'); } catch (e) {}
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

})();
