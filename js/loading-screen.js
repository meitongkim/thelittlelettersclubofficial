/*
 * TLLC opening screen ("a little letter goes a long way").
 * Progressive enhancement: the overlay is plain HTML that starts hidden. It appears every time a page is
 * opened or reloaded, but not when someone clicks between pages of the site. It stays long enough for the
 * letter to travel, closes once the page is ready, shows no fake progress and always closes within 2.5 s.
 * Reduced motion: a still version (see the CSS).
 */
(function () {
  'use strict';
  var opening = document.getElementById('tllc-opening');
  if (!opening) return;
  var skip = document.getElementById('tllc-opening-skip');
  var MIN = 1600; // long enough to be seen
  var internal = false;
  try {
    var nav = performance.getEntriesByType('navigation')[0];
    var type = nav ? nav.type : 'navigate';
    internal = type === 'back_forward' || (type === 'navigate' && document.referrer.indexOf(location.origin + '/') === 0);
  } catch (_) {}
  var started = Date.now();
  var done = false, shown = false, slowTimer, failTimer, waitTimer;

  function close(focusMain) {
    if (done) return;
    // Unless the visitor skips, stay for the minimum time.
    var left = MIN - (Date.now() - started);
    if (!focusMain && shown && left > 0) { clearTimeout(waitTimer); waitTimer = setTimeout(function () { close(false); }, left); return; }
    done = true;
    clearTimeout(slowTimer); clearTimeout(failTimer); clearTimeout(waitTimer);
    document.removeEventListener('keydown', onKey);
    if (!shown) { opening.hidden = true; return; }
    opening.classList.add('tllc-opening--out');
    if (skip) skip.disabled = true;
    setTimeout(function () {
      opening.hidden = true;
      opening.classList.remove('tllc-opening--out', 'tllc-opening--slow');
      if (focusMain) {
        var main = document.getElementById('main');
        if (main) { main.setAttribute('tabindex', '-1'); try { main.focus({ preventScroll: true }); } catch (_) { main.focus(); } }
      }
    }, 260);
  }

  function ready() {
    if (done) return;
    // The app has rendered. Wait only for the first hero illustration, not every image, font or network request.
    requestAnimationFrame(function () {
      if (done) return;
      var hero = document.querySelector('#main [aria-labelledby="hero-title"] img, #main img');
      if (!hero || hero.complete) { close(false); return; }
      var finish = function () { close(false); };
      hero.addEventListener('load', finish, { once: true });
      hero.addEventListener('error', finish, { once: true });
    });
  }

  function onKey(e) { if (e.key === 'Escape' && shown && !done) close(true); }

  window.TLLCOpening = { ready: ready, close: close };
  if (internal) { done = true; return; }
  shown = true;
  opening.hidden = false;
  // For slow loads, add one gentle line; the postcard keeps bobbing. No percentage.
  slowTimer = setTimeout(function () { if (!done) opening.classList.add('tllc-opening--slow'); }, 1400);
  failTimer = setTimeout(function () { close(false); }, 2500);
  if (skip) skip.addEventListener('click', function () { close(true); });
  document.addEventListener('keydown', onKey);
})();
