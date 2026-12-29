// Run: npm test   Google is faked in memory, so nothing real is read or written.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { Readable } = require('stream');
const { AsyncLocalStorage } = require('async_hooks');

// Vercel makes each request's headers available to @vercel/oidc through this context.
const context = new AsyncLocalStorage();
globalThis[Symbol.for('@vercel/request-context')] = { get: () => context.getStore() || {} };

// An unsigned stand-in shaped like Vercel's token, with an expiry an hour away.
// Send the Google library's requests to the fake below.
const { Gaxios } = require('gaxios');
const send = Gaxios.prototype.request;
Gaxios.prototype.request = function (options) { return send.call(this, { ...options, fetchImplementation: (url, init) => global.fetch(url, init) }); };

const OIDC = ['{"alg":"none"}', JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }), 'x'].map((p) => Buffer.from(p).toString('base64url')).join('.');
const lib = require('../api/_lib/newsletter');
let rows, fail, calls, blocklist, expiresIn = 0;
function reset(env) {
  rows = [lib.HEADERS.slice()]; fail = ''; calls = []; blocklist = [['Email']];
  Object.assign(process.env, { NEWSLETTER_OPEN: 'true', GCP_SERVICE_ACCOUNT_EMAIL: 'svc@example.iam.gserviceaccount.com', GCP_PROJECT_ID: 'example', GCP_PROJECT_NUMBER: '123',
    GCP_WORKLOAD_IDENTITY_POOL_ID: 'vercel', GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID: 'vercel', NEWSLETTER_SHEET_ID: 'TEST', ALLOWED_ORIGINS: '' }, env);
}
global.fetch = async (input, o = {}) => {
  const url = String(input), method = (o.method || 'GET').toUpperCase(), auth = new Headers(o.headers).get('authorization');
  calls.push(method + ' ' + url);
  const reply = (status, b) => new Response(JSON.stringify(b), { status, headers: { 'content-type': 'application/json' } });
  if (url.startsWith('https://sts.googleapis.com/')) {
    const b = Object.fromEntries(new URLSearchParams(String(o.body)));
    assert.deepStrictEqual([b.subject_token, b.audience], [OIDC, '//iam.googleapis.com/projects/123/locations/global/workloadIdentityPools/vercel/providers/vercel']);
    return fail === 'sts' ? reply(403, { error: 'unauthorized_client', error_description: 'rejected' })
      : reply(200, { access_token: 'federated', expires_in: 3600, token_type: 'Bearer', issued_token_type: 'urn:ietf:params:oauth:token-type:access_token' });
  }
  if (url.startsWith('https://iamcredentials.googleapis.com/')) {
    assert.strictEqual(auth, 'Bearer federated');
    assert.deepStrictEqual(JSON.parse(o.body), { scope: ['https://www.googleapis.com/auth/spreadsheets'], lifetime: '900s' });
    // already expired, so every request signs in again and the checks above run each time
    return fail === 'impersonate' ? reply(403, { error: { code: 403 } }) : reply(200, { accessToken: 'short', expireTime: new Date(Date.now() + expiresIn).toISOString() });
  }
  assert.strictEqual(auth, 'Bearer short');
  if (fail === method) return reply(500, {});
  if (method === 'GET') return reply(200, { values: (decodeURIComponent(url).includes('Suppression List') ? blocklist : rows).map((r) => r.slice()) });
  assert.match(url, /valueInputOption=RAW/);
  const v = JSON.parse(o.body).values[0];
  if (method === 'POST') { rows.push(v); return reply(200, { updates: { updatedRows: 1 } }); }
  const n = Number(decodeURIComponent(url).match(/!A(\d+):/)[1]); rows[n - 1] = v; return reply(200, { updatedRows: 1 });
};
const subscribe = require('../api/subscribe');
const unsubscribe = require('../api/unsubscribe');

let ip = 0;
async function call(handler, body, { url = '/api/subscribe/', method = 'POST', origin = 'https://site.test', from, type = 'application/json', oidc = OIDC } = {}) {
  const req = Readable.from(body === undefined ? [] : [Buffer.from(typeof body === 'string' ? body : JSON.stringify(body))]);
  Object.assign(req, { url, method, headers: { host: 'site.test', origin, 'content-type': type, 'x-forwarded-for': from || '10.0.' + (++ip) + '.1', ...(oidc ? { 'x-vercel-oidc-token': oidc } : {}) } });
  let out = '';
  const res = { setHeader() {}, end(s) { out = s; } };
  await context.run({ headers: req.headers }, () => handler(req, res));
  return { status: res.statusCode, ...JSON.parse(out) };
}
const good = (email, more) => ({ email, consent: true, consentVersion: 'little-notes-v1', source: 'home', website: '', ...more });

test('closed unless NEWSLETTER_OPEN is true and keyless sign-in is configured', async () => {
  for (const env of [{ NEWSLETTER_OPEN: 'false' }, { GCP_PROJECT_NUMBER: '' }, { GCP_PROJECT_ID: '' }, { GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID: '' }, { NEWSLETTER_SHEET_ID: '' }]) {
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
test('the short-lived token is reused until it nears expiry', async () => {
  reset({ GCP_WORKLOAD_IDENTITY_POOL_ID: 'vercel', GCP_SERVICE_ACCOUNT_EMAIL: 'other@example.iam.gserviceaccount.com' });
  expiresIn = 15 * 60e3;
  try {
    for (const e of ['m', 'n']) assert.strictEqual((await call(subscribe, good(e + '@example.com'))).status, 200);
    assert.strictEqual(calls.filter((c) => c.includes('sts.googleapis.com')).length, 1);
    assert.strictEqual(calls.filter((c) => c.includes('iamcredentials')).length, 1);
  } finally { expiresIn = 0; }
});
test('a refused sign-in logs a short code, never the token or address', async () => {
  const lines = [], real = console.error;
  console.error = (...a) => lines.push(a.join(' '));
  try {
    for (const step of ['sts', 'impersonate']) { reset(); fail = step; await call(subscribe, good('o@example.com')); }
  } finally { console.error = real; }
  assert.deepStrictEqual(lines, ['subscribe failed sts_403_unauthorized_client', 'subscribe failed impersonate_403']);
});
test('the sheet check works on previews only, reads without writing and returns no data', async () => {
  const get = { method: 'GET', url: '/api/subscribe/?check=sheet' };
  const before = process.env.VERCEL_ENV;
  try {
    for (const env of ['production', '']) {
      reset(); process.env.VERCEL_ENV = env;
      assert.deepStrictEqual(await call(subscribe, undefined, get), { status: 200, open: true });
      assert.strictEqual(calls.length, 0);
    }
    process.env.VERCEL_ENV = 'preview';
    reset(); rows.push(['id', 'p@example.com']);
    assert.deepStrictEqual(await call(subscribe, undefined, get), { status: 200, check: 'ok' });
    assert.ok(calls.filter((c) => c.includes('sheets.googleapis.com')).every((c) => c.startsWith('GET ')));
    reset(); fail = 'impersonate';
    assert.deepStrictEqual(await call(subscribe, undefined, get), { status: 502, check: 'impersonate_403' });
  } finally { if (before === undefined) delete process.env.VERCEL_ENV; else process.env.VERCEL_ENV = before; }
});
