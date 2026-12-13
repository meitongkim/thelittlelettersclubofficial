// POST /api/subscribe — TLLC newsletter sign-up (Vercel serverless function, Node 18+).
//
// Stores a subscriber in a PRIVATE Supabase table using the service-role key, which stays
// server-side (Vercel environment variables). The browser never sees it.
// The site only shows its success animation when this returns 200 { ok: true, stored: true },
// and that is only returned after the database confirms the row exists.
//
// Required environment variables (Vercel → Project → Settings → Environment Variables):
//   SUPABASE_URL                 e.g. https://abcd1234.supabase.co
//   SUPABASE_SERVICE_ROLE_KEY    service-role key (secret; never expose to the browser)
// Optional:
//   ALLOWED_ORIGINS              comma-separated, default https://thelittlelettersclub.org,https://www.thelittlelettersclub.org
//
// Without the required variables it fails closed with 503 { code: 'not_configured' }.
// Privacy: never logs emails or request bodies; stores no IP address or user agent.

const crypto = require('crypto');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SOURCES = new Set(['home', 'footer']);
const MAX_BODY = 4096;
// Best-effort per-instance rate limit (serverless instances are short-lived; Supabase
// unique constraint + this limit are enough for a small newsletter form).
const hits = new Map();
const WINDOW_MS = 60 * 1000, MAX_HITS = 8;

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

function limited(key) {
  const now = Date.now();
  const rec = hits.get(key) || [];
  const recent = rec.filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_HITS;
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  return await new Promise((resolve, reject) => {
    let size = 0, data = '';
    req.on('data', (c) => { size += c.length; if (size > MAX_BODY) { reject(new Error('too_large')); req.destroy(); } else data += c; });
    req.on('end', () => { try { resolve(JSON.parse(data || '{}')); } catch (e) { reject(new Error('bad_json')); } });
    req.on('error', reject);
  });
}

module.exports = async function handler(req, res) {
  const allowed = (process.env.ALLOWED_ORIGINS || 'https://thelittlelettersclub.org,https://www.thelittlelettersclub.org').split(',').map((s) => s.trim());
  const origin = req.headers.origin || '';
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return json(res, 405, { ok: false, code: 'method_not_allowed' }); }
  // Same-origin browser posts carry an Origin header; reject other sites.
  if (origin && !allowed.includes(origin) && !/^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(origin)) return json(res, 403, { ok: false, code: 'forbidden_origin' });
  if (!(req.headers['content-type'] || '').includes('application/json')) return json(res, 415, { ok: false, code: 'json_required' });

  const ipKey = crypto.createHash('sha256').update(String(req.headers['x-forwarded-for'] || '').split(',')[0] + 'tllc').digest('hex').slice(0, 16);
  if (limited(ipKey)) return json(res, 429, { ok: false, code: 'rate_limited' });

  let body;
  try { body = await readBody(req); } catch (e) { return json(res, 400, { ok: false, code: 'bad_request' }); }

  // Honeypot: real visitors never fill this hidden field.
  if (body.website) return json(res, 400, { ok: false, code: 'bad_request' });

  const email = String(body.email || '').trim().toLowerCase();
  if (email.length > 254 || !EMAIL_RE.test(email)) return json(res, 400, { ok: false, code: 'invalid_email' });
  if (body.consent !== true) return json(res, 400, { ok: false, code: 'consent_required' });
  const source = SOURCES.has(body.source) ? body.source : 'footer';
  const consentText = String(body.consentText || '').slice(0, 300);
  const consentVersion = String(body.consentVersion || '').slice(0, 40);

  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return json(res, 503, { ok: false, code: 'not_configured' });

  try {
    // Insert; if the email already exists, keep the original row (still counts as stored).
    const r = await fetch(url.replace(/\/$/, '') + '/rest/v1/newsletter_subscribers?on_conflict=email', {
      method: 'POST',
      headers: {
        apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json',
        Prefer: 'resolution=ignore-duplicates,return=minimal'
      },
      body: JSON.stringify({ email, consent_marketing: true, consent_text: consentText, consent_version: consentVersion, source })
    });
    if (!r.ok) { console.error('subscribe insert failed', r.status); return json(res, 502, { ok: false, code: 'store_failed' }); }
    // Verify the row exists before telling the visitor they are subscribed.
    const v = await fetch(url.replace(/\/$/, '') + '/rest/v1/newsletter_subscribers?select=id&email=eq.' + encodeURIComponent(email) + '&limit=1', {
      headers: { apikey: key, Authorization: 'Bearer ' + key }
    });
    const rows = v.ok ? await v.json() : [];
    if (!Array.isArray(rows) || rows.length !== 1) { console.error('subscribe verify failed', v.status); return json(res, 502, { ok: false, code: 'store_unverified' }); }
    return json(res, 200, { ok: true, stored: true });
  } catch (e) {
    console.error('subscribe error', e && e.name);
    return json(res, 502, { ok: false, code: 'store_failed' });
  }
};
