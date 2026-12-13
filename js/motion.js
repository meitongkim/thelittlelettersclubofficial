/* TLLC motion helper (no dependencies, ~1 KB).
 * - Adds html.m-js so CSS may hide [data-reveal] content until it scrolls in
 *   (without JS, everything is simply visible).
 * - [data-reveal]: gets data-in once it enters the viewport (one-shot).
 * - [data-loop]: gets data-in while on screen and loses it when off screen,
 *   so decorative loops pause when nobody can see them.
 * - Picks up elements rendered later (components, filters, dialogs).
 * - Reduced motion or no IntersectionObserver: everything is marked in at once.
 * It never changes layout, content or focus.
 */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  root.classList.add('m-js');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  var seen = typeof WeakSet === 'function' ? new WeakSet() : null;
  function mark(el) { el.setAttribute('data-in', ''); }
  var once = hasIO && !reduce ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { mark(e.target); once.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }) : null;
  var loop = hasIO && !reduce ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) mark(e.target); else e.target.removeAttribute('data-in'); });
  }, { rootMargin: '40px' }) : null;
  function scan() {
    var r = d.querySelectorAll('[data-reveal]:not([data-in]), [data-loop]');
    for (var i = 0; i < r.length; i++) {
      var el = r[i];
      if (seen) { if (seen.has(el)) continue; seen.add(el); }
      var isLoop = el.hasAttribute('data-loop');
      if (reduce) { if (!isLoop) mark(el); continue; }
      if (!hasIO) { mark(el); continue; }
      (isLoop ? loop : once).observe(el);
    }
  }
  var queued = false;
  function queue() { if (queued) return; queued = true; (window.requestAnimationFrame || setTimeout)(function () { queued = false; scan(); }); }
  function start() {
    scan();
    if ('MutationObserver' in window) new MutationObserver(queue).observe(d.body, { childList: true, subtree: true });
    // Safety net: anything still waiting after 4s (e.g. printed or odd viewports) is shown.
    setTimeout(function () {
      var w = d.querySelectorAll('[data-reveal]:not([data-in])');
      for (var i = 0; i < w.length; i++) { var b = w[i].getBoundingClientRect(); if (b.top < (window.innerHeight || 800) && b.bottom > 0) mark(w[i]); }
    }, 4000);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else start();
  window.tllcMotion = { rescan: queue };
})();
