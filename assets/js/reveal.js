(function () {
  "use strict";

  // Suppress hover-triggered CSS transitions while actively scrolling.
  // With many hover-animated cards/buttons on the page, a mouse-wheel scroll
  // sweeps a lot of elements under the stationary cursor in quick succession,
  // and each hover-in/out firing its own transition adds up to visible jank.
  // Re-enabled automatically a moment after scrolling stops.
  var scrollTimer = null;
  function onScroll() {
    document.documentElement.classList.add("is-scrolling");
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(function () {
      document.documentElement.classList.remove("is-scrolling");
    }, 150);
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  // Scroll-triggered reveal for cards, steps and the terminal.
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;

  var els = document.querySelectorAll(".reveal");
  if (!els.length) return;

  els.forEach(function (el) {
    el.classList.add("reveal-init");
  });

  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -10% 0px" }
  );

  els.forEach(function (el) {
    io.observe(el);
  });
})();
