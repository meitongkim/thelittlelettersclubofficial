// Little Notes unsubscribe.  GET -> { ready }   POST { email } -> { ok }
// Works whenever the Sheet settings exist, even while sign-ups are closed. The answer is the same
// whether or not the address was listed, so it can't be used to find out who subscribes.
'use strict';
const n = require('./_lib/newsletter');

module.exports = async function handler(req, res) {
  if (req.method === 'GET') return n.json(res, 200, { ready: !!n.config(req) });
  const body = await n.accept(req, res, 'unsub', 5);
  if (!body) return;
  const email = n.cleanEmail(body.email);
  if (!email) return n.json(res, 400, { ok: false, code: 'invalid_email' });
  const c = n.config(req);
  if (!c) return n.json(res, 503, { ok: false, code: 'not_configured' });
  try {
    const now = n.sgt();
    for (const r of n.matching(await n.readRegister(c), email)) {
      if (r.values[8] === 'Unsubscribed' || r.values[8] === 'Suppressed') continue;
      const v = r.values.slice(); v[8] = 'Unsubscribed'; v[9] = now;
      await n.update(c, r.row, v);
    }
    return n.json(res, 200, { ok: true });
  } catch (e) {
    console.error('unsubscribe failed', e && e.message);
    return n.json(res, 502, { ok: false, code: 'store_failed' });
  }
};
