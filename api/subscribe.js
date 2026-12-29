// Little Notes sign-up.  GET -> { open }   POST -> { ok, stored }
// Fails closed: nothing is accepted unless NEWSLETTER_OPEN is exactly "true", the Sheet settings exist and
// Vercel has issued this request an OIDC token.
// "stored: true" is returned only after Google Sheets confirms a write. It does not mean the address is subscribed yet.
'use strict';
const crypto = require('crypto');
const n = require('./_lib/newsletter');

const CONSENT_VERSION = 'little-notes-v1';
// "Yes, please email me Little Notes, the TLLC newsletter. I can unsubscribe at any time."
const SOURCES = ['home', 'footer', 'journal', 'newsletter'];
const busy = new Map(); // one write per address at a time on this instance

const isOpen = (req) => process.env.NEWSLETTER_OPEN === 'true' && !!n.config(req);

// New addresses are stored as "Pending". A person confirms them by email and only then sets "Active".
// Every accepted request writes to the sheet, and the browser gets the same answer whatever the sheet already holds.
const note = (old, text) => [old, text].filter(Boolean).join('. ').slice(-500);

async function store(c, email, firstName, source) {
  const blocked = await n.suppressed(c, email);
  const found = n.matching(await n.readRegister(c), email);
  const now = n.sgt();
  if (!found.length) {
    await n.append(c, ['LN-' + crypto.randomBytes(5).toString('hex'), email, firstName, now, source, 'Yes', CONSENT_VERSION, now,
      blocked ? 'Suppressed' : 'Pending', '', '', blocked ? 'On the suppression list; do not send' : 'Confirm this address before sending']);
    return;
  }
  const r = found.find((x) => x.values[8] === 'Suppressed') || found.find((x) => x.values[8] === 'Active') || found[found.length - 1];
  const v = r.values.slice();
  if (blocked || v[8] === 'Suppressed') v[11] = note(v[11], 'Sign-up request ' + now + ' not actioned: suppressed');
  else if (v[8] === 'Active' || v[8] === 'Pending') v[11] = note(v[11], 'Sign-up repeated ' + now);
  else {
    v[11] = note(v[11], 'Asked to rejoin ' + now + (v[9] ? ' after leaving ' + v[9] : '') + '; confirm before sending');
    v[2] = firstName || v[2]; v[4] = source; v[5] = 'Yes'; v[6] = CONSENT_VERSION; v[7] = now; v[8] = 'Pending'; v[9] = '';
  }
  await n.update(c, r.row, v);
}

// Preview only: GET ?check=sheet signs in to Google and reads the two tabs, to prove the real connection.
// It writes nothing and returns a short status code, never anything from the sheet.
async function check(req, res) {
  if (n.limited(req, 'check', 5)) return n.json(res, 429, { check: 'rate_limited' });
  const c = n.config(req);
  if (!c) return n.json(res, 503, { check: 'not_configured' });
  try {
    await n.readRegister(c);
    await n.suppressed(c, '');
    return n.json(res, 200, { check: 'ok' });
  } catch (e) {
    const code = /^\w+$/.test((e && e.message) || '') ? e.message : 'failed';
    console.error('sheet check failed', code, (e && e.detail) || '', JSON.stringify(n.tokenClaims(c.oidc)));
    return n.json(res, 502, { check: code });
  }
}

module.exports = async function handler(req, res) {
  if (req.method === 'GET') {
    if (process.env.VERCEL_ENV === 'preview' && /[?&]check=sheet(&|$)/.test(req.url || '')) return check(req, res);
    return n.json(res, 200, { open: isOpen(req) });
  }
  const body = await n.accept(req, res, 'sub', 5);
  if (!body) return;
  if (body.website) return n.json(res, 400, { ok: false, code: 'bad_request' }); // honeypot
  const email = n.cleanEmail(body.email);
  if (!email) return n.json(res, 400, { ok: false, code: 'invalid_email' });
  if (body.consent !== true) return n.json(res, 400, { ok: false, code: 'consent_required' });
  if (body.consentVersion !== CONSENT_VERSION) return n.json(res, 409, { ok: false, code: 'stale_form' });
  if (!isOpen(req)) return n.json(res, 503, { ok: false, code: 'not_configured' });
  const source = SOURCES.includes(body.source) ? body.source : 'footer';
  const firstName = String(body.firstName || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 60);
  try {
    if (!busy.has(email)) busy.set(email, store(n.config(req), email, firstName, source).finally(() => busy.delete(email)));
    await busy.get(email);
    return n.json(res, 200, { ok: true, stored: true });
  } catch (e) {
    console.error('subscribe failed', e && e.message); // status codes only, never addresses
    return n.json(res, 502, { ok: false, code: 'store_failed' });
  }
};
