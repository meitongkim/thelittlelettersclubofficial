# Little Notes: newsletter sign-up

The site's sign-up form posts to `/api/subscribe` (a Vercel function), which writes to a **private Google Sheet**
with a Google service account. Editions are written and sent by hand from Gmail. The browser never receives any
credential, sheet ID or subscriber data.

The older Supabase version of the endpoint was never switched on and has been replaced
(`supabase/newsletter_subscribers.sql` is no longer used).

## Endpoints
| Request | Answer |
|---|---|
| `GET /api/subscribe` | `{ "open": true/false }` |
| `POST /api/subscribe` | `{ "ok": true, "stored": true }` only after Google confirms a write; the same for every address |
| `GET /api/unsubscribe` | `{ "ready": true/false }` |
| `POST /api/unsubscribe` | `{ "ok": true }`, the same whether or not the address was listed |

Errors: 400 `invalid_email` / `consent_required` / `bad_request`, 403 `forbidden_origin`, 409 `stale_form`,
429 `rate_limited`, 502 `store_failed`, 503 `not_configured`.

## Environment variables (Vercel → Project → Settings → Environment Variables; names only here)
| Name | Value | Secret |
|---|---|---|
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | the service account's `client_email` | no |
| `GOOGLE_PRIVATE_KEY` | the key's `private_key` (paste as is; `\n` sequences are handled) | **yes** |
| `NEWSLETTER_SHEET_ID` | the ID in the sheet's address, between `/d/` and `/edit` | keep private |
| `NEWSLETTER_OPEN` | `true` to accept sign-ups; anything else keeps the list closed | no |
| `ALLOWED_ORIGINS` | optional extra origins, comma-separated (the site's own host is always allowed) | no |

Use **different values for Preview and Production**: Preview points at a copy of the sheet used only for testing.

## Sheet schema (tab `Subscribers`, row 1, this order)
Subscriber ID · Email (private) · First Name (optional) · Subscribed At (SGT) · Source · Consent Given ·
Consent Version · Consent At (SGT) · Status · Unsubscribed At (SGT) · Last Sent At (SGT) · Notes (internal)

* Status: `Pending` (every new or rejoining sign-up), `Active` (set by hand after the person confirms), `Unsubscribed`, `Suppressed`.
* A tab named `Suppression List` must exist. Any cell there matching an address blocks it.
* Source: `home`, `footer`, `journal`, `newsletter`.
* Consent version `little-notes-v1` = "Yes, please email me Little Notes, the TLLC newsletter. I can unsubscribe at any time."
  Change the wording and the version together.
* If row 1 doesn't match, the endpoint refuses to write.

## Behaviour
* Email is trimmed and lower-cased; an address is never added twice.
* Nothing becomes `Active` on its own. Confirm each `Pending` address by email first.
* Signing up again after unsubscribing goes back to `Pending`. Suppressed addresses are never reactivated.
* Rate limit: 5 tries a minute per address per server instance, plus a hidden honeypot field. Add a Vercel Firewall
  rate-limit rule on `/api/` for a site-wide limit.
* Rare case: two sign-ups on different server instances in the same second could make two rows. Always send from
  a de-duplicated list; unsubscribe updates every matching row.
* Volunteer and application forms do not feed this list.

## Confirming new sign-ups (by hand)
Filter `Subscribers` for `Pending`. From the Workspace address, email each person: "Did you ask to join Little Notes?
Reply yes to confirm." When they reply yes, set `Active`. No reply: leave it `Pending`.

## Sending an edition by hand
1. In a helper tab: `=UNIQUE(FILTER(Subscribers!B2:B, Subscribers!I2:I="Active"))`.
2. From the TLLC Google Workspace account, put your own address in To and the list in **BCC**.
3. End every edition with: "To stop receiving Little Notes, visit https://thelittlelettersclub.org/newsletter/unsubscribe/
   or reply with 'unsubscribe'." Handle replies in the sheet before the next send.
4. Record it in the `Send Log` tab. Check Google's current sending limits before the list grows.
5. Add the sent edition to `newsletter.js` (no subscriber details) so it appears in the archive.

## Tests
`node --test test/newsletter.test.js` (Google is faked; nothing real is touched).

## Fallback
If you prefer the F01 Google Form first: put its responder link in `GOOGLE_FORM_URL` (Postcard component) and the F02
unsubscribe form's link in `F02_URL` (Unsubscribe page), only after both have been tested. Never use an edit link.
