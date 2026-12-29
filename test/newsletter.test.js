// Run: node --test test/   Google is faked in memory, so nothing real is read or written.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { Readable } = require('stream');

const OIDC = 'vercel.oidc.token';
const lib = require('../api/_lib/newsletter');
let rows, fail, calls, blocklist;
function reset(env) {
  rows = [lib.HEADERS.slice()]; fail = ''; calls = []; blocklist = [['Email']];
  Object.assign(process.env, { NEWSLETTER_OPEN: 'true', GCP_SERVICE_ACCOUNT_EMAIL: 'svc@example.iam.gserviceaccount.com', GCP_PROJECT_NUMBER: '123',
    GCP_WORKLOAD_IDENTITY_POOL_ID: 'vercel', GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID: 'vercel', NEWSLETTER_SHEET_ID: 'TEST', ALLOWED_ORIGINS: '' }, env);
}
global.fetch = async (url, o = {}) => {
  calls.push((o.method || 'GET') + ' ' + url);
  const ok = (b) => ({ ok: true, status: 200, json: async () => b });
  if (url.startsWith('https://sts.googleapis.com/')) {
    const b = JSON.parse(o.body);
    assert.deepStrictEqual([b.subjectToken, b.audience], [OIDC, '//iam.googleapis.com/projects/123/locations/global/workloadIdentityPools/vercel/providers/vercel']);
    return fail === 'sts' ? { ok: false, status: 403 } : ok({ access_token: 'federated', expires_in: 3600 });
  }
  if (url.startsWith('https://iamcredentials.googleapis.com/')) {
    assert.strictEqual(o.headers.Authorization, 'Bearer federated');
    assert.deepStrictEqual(JSON.parse(o.body), { scope: ['https://www.googleapis.com/auth/spreadsheets'], lifetime: '900s' });
    // already expired, so every request signs in again and the checks above run each time
    return fail === 'impersonate' ? { ok: false, status: 403 } : ok({ accessToken: 'short', expireTime: new Date().toISOString() });
  }
  assert.strictEqual(o.headers.Authorization, 'Bearer short');
  if (fail === o.method) return { ok: false, status: 500, json: async () => ({}) };
  if (o.method === 'GET') return ok({ values: (decodeURIComponent(url).includes('Suppression List') ? blocklist : rows).map((r) => r.slice()) });
  assert.match(url, /valueInputOption=RAW/);
  const v = JSON.parse(o.body).values[0];
  if (o.method === 'POST') { rows.push(v); return ok({ updates: { updatedRows: 1 } }); }
  const n = Number(decodeURIComponent(url).match(/!A(\d+):/)[1]); rows[n - 1] = v; return ok({ updatedRows: 1 });
};
const subscribe = require('../api/subscribe');
const unsubscribe = require('../api/unsubscribe');

let ip = 0;
async function call(handler, body, { method = 'POST', origin = 'https://site.test', from, type = 'application/json', oidc = OIDC } = {}) {
  const req = Readable.from(body === undefined ? [] : [Buffer.from(typeof body === 'string' ? body : JSON.stringify(body))]);
  Object.assign(req, { method, headers: { host: 'site.test', origin, 'content-type': type, 'x-forwarded-for': from || '10.0.' + (++ip) + '.1', ...(oidc ? { 'x-vercel-oidc-token': oidc } : {}) } });
  let out = '';
  const res = { setHeader() {}, end(s) { out = s; } };
  await handler(req, res);
  return { status: res.statusCode, ...JSON.parse(out) };
}
const good = (email, more) => ({ email, consent: true, consentVersion: 'little-notes-v1', source: 'home', website: '', ...more });

test('closed unless NEWSLETTER_OPEN is true and keyless sign-in is configured', async () => {
  for (const env of [{ NEWSLETTER_OPEN: 'false' }, { GCP_PROJECT_NUMBER: '' }, { GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID: '' }, { NEWSLETTER_SHEET_ID: '' }]) {
    reset(env);
    assert.strictEqual((await call(subscribe, undefined, { method: 'GET' })).open, false);
    const r = await call(subscribe, good('a@example.com'));
    assert.deepStrictEqual([r.status, r.ok, rows.length, calls.length], [503, false, 1, 0]);
  }
});
test('no Vercel token means closed; a refused sign-in never reads or writes the sheet', async () => {
  reset();
  assert.strictEqual((await call(subscribe, undefined, { method: 'GET', oidc: '' })).open, false);
  assert.strictEqual((await call(unsubscribe, undefined, { method: 'GET', oidc: '' })).ready, false);
  assert.strictEqual((await call(subscribe, good('a@example.com'), { oidc: '' })).status, 503);
  assert.strictEqual(calls.length, 0);
  for (const step of ['sts', 'impersonate']) {
    reset(); fail = step;
    assert.strictEqual((await call(subscribe, good('a@example.com'))).status, 502);
    assert.ok(!calls.some((c) => c.includes('sheets.googleapis.com')));
  }
});
test('rejects bad input, other sites and bots without touching the sheet', async () => {
  reset();
  const cases = [[good('nope'), 400], [good('=cmd@x.com'), 400], [good('a@example.com', { consent: false }), 400], [good('a@example.com', { consent: 'yes' }), 400],
    [good('a@example.com', { website: 'spam' }), 400], [good('a@example.com', { consentVersion: 'old' }), 409], ['{not json', 400]];
  for (const [body, status] of cases) assert.strictEqual((await call(subscribe, body)).status, status, JSON.stringify(body));
  assert.strictEqual((await call(subscribe, good('a@example.com'), { origin: 'https://evil.test' })).status, 403);
  assert.strictEqual((await call(subscribe, good('a@example.com'), { origin: '' })).status, 403);
  assert.strictEqual((await call(subscribe, good('a@example.com'), { type: 'text/plain' })).status, 415);
  assert.strictEqual(calls.length, 0);
});
test('stores one row with consent details, and no duplicate', async () => {
  reset();
  const r = await call(subscribe, good(' Ana@Example.com ', { firstName: 'Ana' }));
  assert.deepStrictEqual([r.status, r.ok, r.stored], [200, true, true]);
  assert.strictEqual(rows.length, 2);
  assert.match(rows[1][0], /^LN-[0-9a-f]{10}$/);
  assert.deepStrictEqual(rows[1].slice(1, 3), ['ana@example.com', 'Ana']);
  assert.deepStrictEqual([rows[1][4], rows[1][5], rows[1][6], rows[1][8]], ['home', 'Yes', 'little-notes-v1', 'Pending']);
  assert.match(rows[1][3], /\+08:00$/);
  assert.strictEqual((await call(subscribe, good('ana@example.com'))).stored, true);
  assert.strictEqual(rows.length, 2);
});
test('two sign-ups at the same moment make one row', async () => {
  reset();
  await Promise.all([call(subscribe, good('b@example.com')), call(subscribe, good('b@example.com'))]);
  assert.strictEqual(rows.length, 2);
});
test('never reports success when Google fails or the columns are wrong', async () => {
  for (const method of ['GET', 'POST']) {
    reset(); fail = method;
    const r = await call(subscribe, good('c@example.com'));
    assert.deepStrictEqual([r.status, r.ok, r.stored], [502, false, undefined]);
  }
  reset(); rows[0] = ['Email'];
  assert.strictEqual((await call(subscribe, good('c@example.com'))).status, 502);
  assert.strictEqual(rows.length, 1);
});
test('unsubscribe marks every matching row; same answer for unknown addresses', async () => {
  reset({ NEWSLETTER_OPEN: 'false' });
  const row = (e, s) => ['id', e, '', '', 'home', 'Yes', 'little-notes-v1', '', s, '', '', ''];
  rows.push(row('d@example.com', 'Active'), row('d@example.com', 'Active'), row('e@example.com', 'Active'));
  assert.strictEqual((await call(unsubscribe, { email: 'D@example.com' })).ok, true);
  assert.deepStrictEqual(rows.slice(1).map((r) => r[8]), ['Unsubscribed', 'Unsubscribed', 'Active']);
  assert.match(rows[1][9], /\+08:00$/);
  assert.deepStrictEqual(await call(unsubscribe, { email: 'zz@example.com' }), { status: 200, ok: true });
  reset(); rows.push(row('f@example.com', 'Active')); fail = 'PUT';
  assert.strictEqual((await call(unsubscribe, { email: 'f@example.com' })).ok, false);
});
test('rejoining waits for confirmation; suppressed is never reactivated; answers reveal nothing', async () => {
  reset();
  const row = (e, s, left) => ['id', e, 'Kim', '', 'home', 'Yes', 'little-notes-v1', '', s, left || '', '', ''];
  rows.push(row('g@example.com', 'Unsubscribed', '2027-01-01T10:00:00+08:00'), row('h@example.com', 'Suppressed'), row('i@example.com', 'Active'), row('j@example.com', 'Unsubscribed'));
  blocklist.push(['J@example.com'], ['k@example.com']);
  const answers = [];
  for (const e of ['g', 'h', 'i', 'j', 'k', 'new']) answers.push(await call(subscribe, good(e + '@example.com', { firstName: 'Else' })));
  for (const r of answers) assert.deepStrictEqual(r, { status: 200, ok: true, stored: true });
  assert.deepStrictEqual(rows.slice(1).map((r) => r[8]), ['Pending', 'Suppressed', 'Active', 'Unsubscribed', 'Suppressed', 'Pending']);
  assert.match(rows[1][11], /after leaving 2027-01-01/);
  assert.strictEqual(rows[3][2], 'Kim', 'a stranger cannot rename an existing subscriber');
});
test('fails closed if the suppression tab cannot be read', async () => {
  reset(); const real = global.fetch;
  global.fetch = async (url, o) => (decodeURIComponent(url).includes('Suppression List') ? { ok: false, status: 400 } : real(url, o));
  try { assert.strictEqual((await call(subscribe, good('l@example.com'))).status, 502); assert.strictEqual(rows.length, 1); } finally { global.fetch = real; }
});
test('rate limit', async () => {
  reset();
  const statuses = [];
  for (let i = 0; i < 7; i++) statuses.push((await call(subscribe, good('r' + i + '@example.com'), { from: '9.9.9.9' })).status);
  assert.deepStrictEqual(statuses, [200, 200, 200, 200, 200, 429, 429]);
});
