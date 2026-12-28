/*
 * TLLC opening screen ("a little letter goes a long way").
 * Progressive enhancement: the overlay is plain HTML that starts hidden. It appears only on the first page
 * of a visit (sessionStorage), only if the page is not ready within 100 ms, and closes as soon as the app
 * has rendered and the first hero image is loaded. It never waits for the animation to finish, shows no
 * fake progress, and always closes within 2.5 s. Reduced motion: never shown.
 */
(function () {
  'use strict';
  var opening = document.getElementById('tllc-opening');
  if (!opening) return;
  var skip = document.getElementById('tllc-opening-skip');
  var KEY = 'tllc-opening-v2';
  var already = false;
  try { already = sessionStorage.getItem(KEY) === '1'; } catch (_) {}
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var done = false, shown = false, showTimer, slowTimer, failTimer;

  function close(focusMain) {
    if (done) return;
    done = true;
    clearTimeout(showTimer); clearTimeout(slowTimer); clearTimeout(failTimer);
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
  if (already || reduced) { done = true; return; }
  try { sessionStorage.setItem(KEY, '1'); } catch (_) {}
  // Don't flash the overlay for instant loads.
  showTimer = setTimeout(function () { if (!done) { shown = true; opening.hidden = false; } }, 100);
  // For slow loads, add one gentle line; the postcard keeps bobbing. No percentage.
  slowTimer = setTimeout(function () { if (!done) opening.classList.add('tllc-opening--slow'); }, 1400);
  failTimer = setTimeout(function () { close(false); }, 2500);
  if (skip) skip.addEventListener('click', function () { close(true); });
  document.addEventListener('keydown', onKey);
})();
