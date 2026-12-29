// Little Notes sign-up.  GET -> { open }   POST -> { ok, stored }
// Fails closed: nothing is accepted unless NEWSLETTER_OPEN is exactly "true" and the Sheet settings exist.
// "stored: true" is returned only after Google Sheets confirms the row (or the address is already active).
'use strict';
const crypto = require('crypto');
const n = require('./_lib/newsletter');

const CONSENT_VERSION = 'little-notes-v1';
// "Yes, please email me Little Notes, the TLLC newsletter. I can unsubscribe at any time."
const SOURCES = ['home', 'footer', 'journal', 'newsletter'];
const busy = new Map(); // one write per address at a time on this instance

const isOpen = () => process.env.NEWSLETTER_OPEN === 'true' && !!n.config();

async function store(c, email, firstName, source) {
  const found = n.matching(await n.readRegister(c), email);
  const now = n.sgt();
  if (found.some((r) => r.values[8] === 'Suppressed')) return 'blocked';
  if (found.some((r) => r.values[8] === 'Active')) return 'stored';
  if (found.length) {
    // Unsubscribed or Pending, and they have ticked consent again: reactivate and keep the history.
    const r = found[found.length - 1], v = r.values.slice();
    if (v[9]) v[11] = [v[11], 'Signed up again ' + now + ' after leaving ' + v[9]].filter(Boolean).join('. ');
    v[2] = firstName || v[2]; v[4] = source; v[5] = 'Yes'; v[6] = CONSENT_VERSION; v[7] = now; v[8] = 'Active'; v[9] = '';
    await n.update(c, r.row, v);
    return 'stored';
  }
  await n.append(c, ['LN-' + crypto.randomBytes(5).toString('hex'), email, firstName, now, source, 'Yes', CONSENT_VERSION, now, 'Active', '', '', '']);
  return 'stored';
}

module.exports = async function handler(req, res) {
  if (req.method === 'GET') return n.json(res, 200, { open: isOpen() });
  const body = await n.accept(req, res, 'sub', 5);
  if (!body) return;
  if (body.website) return n.json(res, 400, { ok: false, code: 'bad_request' }); // honeypot
  const email = n.cleanEmail(body.email);
  if (!email) return n.json(res, 400, { ok: false, code: 'invalid_email' });
  if (body.consent !== true) return n.json(res, 400, { ok: false, code: 'consent_required' });
  if (body.consentVersion !== CONSENT_VERSION) return n.json(res, 409, { ok: false, code: 'stale_form' });
  if (!isOpen()) return n.json(res, 503, { ok: false, code: 'not_configured' });
  const source = SOURCES.includes(body.source) ? body.source : 'footer';
  const firstName = String(body.firstName || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 60);
  try {
    if (!busy.has(email)) busy.set(email, store(n.config(), email, firstName, source).finally(() => busy.delete(email)));
    const result = await busy.get(email);
    if (result === 'blocked') return n.json(res, 409, { ok: false, code: 'contact_us' });
    return n.json(res, 200, { ok: true, stored: true });
  } catch (e) {
    console.error('subscribe failed', e && e.message); // status codes only, never addresses
    return n.json(res, 502, { ok: false, code: 'store_failed' });
  }
};
