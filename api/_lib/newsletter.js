// Shared by /api/subscribe and /api/unsubscribe. Files under api/_lib are not exposed as endpoints.
// Subscribers live in a PRIVATE Google Sheet, reached with a service account. Credentials stay in
// Vercel environment variables; nothing here is ever sent to the browser. No emails, names or request
// bodies are logged, and no IP address is stored.
'use strict';
const crypto = require('crypto');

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

// ---- Google Sheets ----
function config() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL, sheet = process.env.NEWSLETTER_SHEET_ID;
  const key = (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n');
  return email && sheet && key ? { email, sheet, key } : null;
}

let token = null;
async function accessToken(c) {
  const now = Math.floor(Date.now() / 1000);
  if (token && token.exp - 60 > now && token.for === c.email) return token.value;
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const unsigned = b64({ alg: 'RS256', typ: 'JWT' }) + '.' + b64({ iss: c.email, scope: 'https://www.googleapis.com/auth/spreadsheets',
    aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 });
  const assertion = unsigned + '.' + crypto.sign('RSA-SHA256', Buffer.from(unsigned), c.key).toString('base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }).toString() });
  if (!r.ok) throw new Error('auth_' + r.status);
  const d = await r.json();
  token = { value: d.access_token, exp: now + (d.expires_in || 3600), for: c.email };
  return token.value;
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

module.exports = { HEADERS, json, accept, limited, cleanEmail, sgt, config, readRegister, suppressed, matching, append, update };
