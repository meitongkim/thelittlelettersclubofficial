# Newsletter backend (home + footer postcards)

Both postcard forms post to the same endpoint, `/api/subscribe` (in `api/subscribe.js`), which stores subscribers in a
private Supabase table. The site shows its "you're on the list" animation only after the endpoint answers
`200 { ok: true, stored: true }`, which it does only after re-reading the row from the database.

Until it is configured, the endpoint answers `503 not_configured` and visitors see: "Sign-ups aren't open just yet."

## Set it up (about 15 minutes)

1. Create a Supabase project (free tier is fine). Region: Singapore.
2. In Supabase → SQL editor, run `supabase/newsletter_subscribers.sql`. It creates the table with Row Level Security on
   and no public access, plus a small audit table.
3. In Supabase → Project Settings → API, copy the **Project URL** and the **service_role** key.
4. In Vercel → your project → Settings → Environment Variables (Production), add:
   - `SUPABASE_URL` = the Project URL
   - `SUPABASE_SERVICE_ROLE_KEY` = the service_role key (keep it secret; never put it in the website files)
5. Redeploy. Test from https://thelittlelettersclub.org with your own email, then check the row in Supabase → Table editor.

Turn on multi-factor authentication for every Supabase and Vercel account that can see the register.

## Privacy

- Only the email, the consent wording/version, the form it came from and the time are stored. No IP address or user agent.
- The endpoint never logs emails. No analytics receive form contents.
- To unsubscribe someone, set `unsubscribed_at`, or delete the row if they ask to be erased. Every change is recorded in `newsletter_audit`.
- Have the Privacy Notice reviewed (Singapore PDPA) before switching sign-ups on.

## Sending emails

The register is only a list. When you are ready to send updates, export it (or connect a mailing tool such as
Brevo or Mailchimp) and include an unsubscribe link in every email.
