// Shared by /api/subscribe and /api/unsubscribe. Files under api/_lib are not exposed as endpoints.
// Subscribers live in a PRIVATE Google Sheet, reached as a Google service account. There is no key: Vercel's
// signed OIDC token is exchanged for short-lived Google credentials (Workload Identity Federation).
// Nothing here is ever sent to the browser. No emails, names, tokens or request bodies are logged, and no
// IP address is stored.
'use strict';
const crypto = require('crypto');
const { getVercelOidcToken } = require('@vercel/oidc');
const { IdentityPoolClient } = require('google-auth-library');

const TAB = 'Subscribers';
const SUPPRESS_TAB = 'Suppression List';
const HEADERS = ['Subscriber ID', 'Email (private)', 'First Name (optional)', 'Subscribed At (SGT)', 'Source', 'Consent Given',
  'Consent Version', 'Consent At (SGT)', 'Status', 'Unsubscribed At (SGT)', 'Last Sent At (SGT)', 'Notes (internal)'];
const EMAIL_RE = /^[^\s@=+\-"'<>(),;:][^\s@"'<>(),;:]*@[^\s@"'<>(),;:]+\.[^\s@"'<>(),;:]{2,}$/;
const MAX_BODY = 4096;
const WINDOW_MS = 60 * 1000;

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

// Best-effort limit per server instance. Add a Vercel Firewall rate-limit rule for /api/ as well.
const hits = new Map();
function limited(req, bucket, max) {
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const key = bucket + ':' + crypto.createHash('sha256').update(ip + 'tllc').digest('hex').slice(0, 16);
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(key, recent);
  return recent.length > max;
}

// Browser posts must come from this site: the host being served, or an address in ALLOWED_ORIGINS.
function originOk(req) {
  const origin = req.headers.origin || '';
  if (!origin) return false;
  const extra = (process.env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (extra.includes(origin)) return true;
  try { return new URL(origin).host === req.headers.host; } catch (e) { return false; }
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body);
  return await new Promise((resolve, reject) => {
    let size = 0, data = '';
    req.on('data', (c) => { size += c.length; if (size > MAX_BODY) { reject(new Error('too_large')); req.destroy(); } else data += c; });
    req.on('end', () => { try { resolve(JSON.parse(data || '{}')); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}

// Runs the common POST checks. Returns the body, or null after answering.
async function accept(req, res, bucket, max) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); json(res, 405, { ok: false, code: 'method_not_allowed' }); return null; }
  if (!originOk(req)) { json(res, 403, { ok: false, code: 'forbidden_origin' }); return null; }
  if (!String(req.headers['content-type'] || '').includes('application/json')) { json(res, 415, { ok: false, code: 'json_required' }); return null; }
  if (limited(req, bucket, max)) { json(res, 429, { ok: false, code: 'rate_limited' }); return null; }
  let body;
  try { body = await readBody(req); } catch (e) { body = null; }
  if (!body || typeof body !== 'object' || JSON.stringify(body).length > MAX_BODY) { json(res, 400, { ok: false, code: 'bad_request' }); return null; }
  return body;
}

function cleanEmail(v) {
  const email = String(v || '').trim().toLowerCase();
  return email.length <= 254 && EMAIL_RE.test(email) ? email : '';
}

// Singapore time, e.g. 2027-01-05T09:00:00+08:00
function sgt(date) { return new Date((date || new Date()).getTime() + 8 * 3600e3).toISOString().slice(0, 19) + '+08:00'; }

// ---- Google Sheets, with keyless sign-in ----
// Docs: https://vercel.com/docs/oidc/gcp
// Vercel puts a signed token for this deployment on each function request. Google only accepts it when the
// Workload Identity provider's condition matches. @vercel/oidc reads the token; google-auth-library swaps it
// for a federated token and then borrows the collector account for 15 minutes, with access to Sheets only.
function config(req) {
  const e = process.env;
  const c = { sheet: e.NEWSLETTER_SHEET_ID, project: e.GCP_PROJECT_ID, number: e.GCP_PROJECT_NUMBER, email: e.GCP_SERVICE_ACCOUNT_EMAIL,
    pool: e.GCP_WORKLOAD_IDENTITY_POOL_ID, provider: e.GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID,
    oidc: (req && req.headers['x-vercel-oidc-token']) || '' };
  if (Object.values(c).every(Boolean)) return c;
  report(c);
  return null;
}

// Says which settings are missing, by name only, so a closed preview can be diagnosed from the Vercel logs.
const NAMES = { sheet: 'NEWSLETTER_SHEET_ID', project: 'GCP_PROJECT_ID', number: 'GCP_PROJECT_NUMBER', email: 'GCP_SERVICE_ACCOUNT_EMAIL',
  pool: 'GCP_WORKLOAD_IDENTITY_POOL_ID', provider: 'GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID', oidc: 'Vercel OIDC token' };
function report(c) {
  const missing = Object.keys(NAMES).filter((k) => !c[k]).map((k) => NAMES[k]);
  if (process.env.NEWSLETTER_OPEN !== 'true') missing.push('NEWSLETTER_OPEN=true');
  console.warn('newsletter not configured, missing: ' + missing.join(', '));
}

// One client per configuration. The library holds the short-lived token in memory and replaces it before it expires.
const clients = new Map();
function googleClient(c) {
  const audience = '//iam.googleapis.com/projects/' + c.number + '/locations/global/workloadIdentityPools/' + c.pool + '/providers/' + c.provider;
  const key = audience + '|' + c.email;
  if (!clients.has(key)) {
    clients.set(key, new IdentityPoolClient({
      type: 'external_account',
      audience,
      subject_token_type: 'urn:ietf:params:oauth:token-type:jwt',
      token_url: 'https://sts.googleapis.com/v1/token',
      service_account_impersonation_url: 'https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/' + encodeURIComponent(c.email) + ':generateAccessToken',
      service_account_impersonation: { token_lifetime_seconds: 900 },
      subject_token_supplier: { getSubjectToken: () => getVercelOidcToken() },
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    }));
  }
  return clients.get(key);
}

// Errors are reduced to a step, a status and Google's short error code. Tokens and responses are never logged.
function signInError(e) {
  const url = String((e && e.response && e.response.config && e.response.config.url) || (e && e.config && e.config.url) || '');
  const step = url.includes('iamcredentials') ? 'impersonate' : 'sts';
  const code = /Error code (\w+)/.exec((e && e.message) || '');
  const err = new Error([step, e && e.response && e.response.status, code && code[1]].filter(Boolean).join('_'));
  // Google's explanation of a refused exchange, for the preview check. It does not contain the token.
  err.detail = step === 'sts' && code ? String(e.message).slice(0, 300) : '';
  return err;
}

// The public identifiers inside Vercel's token (who issued it, for whom, about what). Never the token itself.
function tokenClaims(jwt) {
  try { const p = JSON.parse(Buffer.from(String(jwt).split('.')[1], 'base64url').toString()); return { iss: p.iss, aud: p.aud, sub: p.sub }; } catch (e) { return {}; }
}

async function accessToken(c) {
  try {
    const { token } = await googleClient(c).getAccessToken();
    if (!token) throw new Error('empty');
    return token;
  } catch (e) { throw signInError(e); }
}

async function sheets(c, method, range, query, values) {
  const url = 'https://sheets.googleapis.com/v4/spreadsheets/' + encodeURIComponent(c.sheet) + '/values/' + encodeURIComponent(range)
    + (method === 'POST' ? ':append' : '') + (query ? '?' + query : '');
  const r = await fetch(url, { method, headers: { Authorization: 'Bearer ' + await accessToken(c), 'Content-Type': 'application/json' },
    body: values ? JSON.stringify({ values }) : undefined });
  if (!r.ok) throw new Error('sheets_' + r.status);
  return r.json();
}

// Reads the register and refuses to write if the columns are not the expected ones.
async function readRegister(c) {
  const d = await sheets(c, 'GET', TAB + '!A1:L', '', null);
  const rows = d.values || [];
  const head = rows[0] || [];
  if (HEADERS.some((h, i) => head[i] !== h)) throw new Error('sheet_headers');
  return rows.slice(1).map((v, i) => ({ row: i + 2, values: HEADERS.map((h, j) => v[j] || '') }));
}
// Any cell on the suppression tab that equals the address blocks it. A missing tab is an error, so sign-ups fail closed.
async function suppressed(c, email) {
  const d = await sheets(c, 'GET', "'" + SUPPRESS_TAB + "'!A:Z", '', null);
  return (d.values || []).some((row) => row.some((cell) => String(cell).trim().toLowerCase() === email));
}
const matching = (rows, email) => rows.filter((r) => r.values[1].trim().toLowerCase() === email);

// RAW input: text is stored as typed and never run as a formula.
async function append(c, values) {
  const d = await sheets(c, 'POST', TAB + '!A:L', 'valueInputOption=RAW&insertDataOption=INSERT_ROWS', [values]);
  if (!d.updates || d.updates.updatedRows !== 1) throw new Error('append_unconfirmed');
}
async function update(c, row, values) {
  const d = await sheets(c, 'PUT', TAB + '!A' + row + ':L' + row, 'valueInputOption=RAW', [values]);
  if (d.updatedRows !== 1) throw new Error('update_unconfirmed');
}

module.exports = { HEADERS, tokenClaims, json, accept, limited, cleanEmail, sgt, config, readRegister, suppressed, matching, append, update };
