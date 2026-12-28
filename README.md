# The Little Letters Club — website

> **2027 remote-first redesign (branch `remote-first-2027`, preview only).** Route map, migration notes, data model and acceptance status: see [`MIGRATION.md`](MIGRATION.md). Campaigns live in `js/campaigns.js`. Rebuild from the design canvas with `tools/build_static.py`.

Static website for The Little Letters Club (TLLC), Singapore. Plain HTML, CSS and JavaScript: no build step, no server code.

## Clean URLs

Every page lives in its own folder, so addresses have no `.html`:
`thelittlelettersclub.org/about/`, `/team/`, `/kafia/`, `/volunteer/` and so on. Links, styles, scripts and images all use paths from the site root (`/assets/…`, `/js/…`), so the site must be served **at the root of a domain**.

## Go live: GitHub → Vercel → thelittlelettersclub.org

`vercel.json` is included: it adds clean-URL handling (`/about` → `/about/`), redirects old `.html` addresses, long caching for images and basic security headers.

1. **GitHub:** put **everything inside this folder** at the root of the `meitongkim/thelittlelettersclubofficial` repository (`index.html` and `vercel.json` at the top level), replacing the old files.
2. **Vercel:** Add New → Project → import `thelittlelettersclub`. Framework preset: **Other**. Leave Build Command and Install Command empty; Output Directory: `.` (root). Deploy.
3. **Domain:** in the project, Settings → Domains → add `thelittlelettersclub.org`, then `www.thelittlelettersclub.org` (set it to redirect to the main domain).
4. **Porkbun DNS** (Domain Management → DNS): delete Porkbun's default parking records (the ALIAS/CNAME pointing to `pixie.porkbun.com`), then add the records Vercel shows. Usually:
   - `A` · host *(blank)* · `76.76.21.21`
   - `CNAME` · host `www` · `cname.vercel-dns.com`
   Use Vercel's values if they differ. HTTPS is issued automatically once DNS connects (minutes to a few hours).
5. **Email:** the site now shows only the verified address `office@thelittlelettersclubsg.com`. If you set up `.org` forwarding later, test it before showing those addresses again.

To preview locally: run `python3 -m http.server` in this folder and open http://localhost:8000 (opening files directly with `file://` will not work).

## What's in here

| Path | What it is |
|---|---|
| `index.html` | Home (`/`) |
| `about/`, `team/`, profile pages (`meitong/`, `kym/`, `lynn/`, `harman/`, `laks/`, `kafia/`) | About and team |
| `programmes/`, `event/`, `collection/`, `gallery/`, `journal/`, `article/` | Our work and stories |
| `volunteer/`, `getinvolved/`, `exco/`, `community/`, `supportus/`, `opportunities/`, `remote/`, `creators/` | Getting involved |
| `chapters/`, `india/` | Chapters |
| `letterbox/`, `letterpreview/` | The Little Letterbox (drafts are saved only in the visitor's own browser) |
| `contact/`, `support/`, `sitemap/`, `404.html` | Contact, FAQ & policies (incl. whistleblowing), sitemap, not-found page |
| `sitemap.xml`, `robots.txt` | For search engines |
| `tokens.css`, `site.css`, `letterbox.css`, `ds/` | Styles |
| `assets/` | All images (TLLC artwork, mascots, stickers) |
| `js/tllc-runtime.js` | Small page renderer used by every page |
| `js/preact.min.js` | Preact 10 (MIT licence, see `js/PREACT-LICENSE.txt`) |

Each folder holds one `index.html`. The page's text and layout lives inside that file, in the `<script type="application/x-tllc-template">` blocks (layout) and the `TLLC.define(...)` blocks (data such as programme lists, team members, postbox notes and gallery items).

## Also included

- `sitemap.xml` and `robots.txt` for search engines, pointing at `https://thelittlelettersclub.org`. If your domain is different, change it in both files.
- A **Sitemap** page (`/sitemap/`) and a footer bar with Sitemap, Terms of Use, Privacy Notice, Whistleblowing Policy, social links and a **Subscribe** pop-up (first name, last name, email, a contact-preference tick and a required consent-to-store tick).

## Before launch checklist

See **Decisions still needed** in `MIGRATION.md`. In short: approve the privacy notice, choose the Phase 1 intake (TLLC-owned Google Form with a restricted Sheet, or the Supabase backend in `api/` + `supabase/`), set the first campaign's dates, cap, reviewers and private submission link, and name a safeguarding lead. The newsletter stays paused (`NEWSLETTER_OPEN = false`) until then.

## What's in this version (December 2026)

- Scrapbook redesign using the TLLC visual asset pack: new Lumi poses, hero composition, meadow footer.
- Interactive Little Postbox on the home page; volunteer journey pathway; Polaroid gallery; Little Creators makers' journal; Events calendar (`/events/`).
- Shared motion system: see `MOTION.md`. Where every image is used: see `ASSET_MAP.md`.
- Newsletter postcards (home + footer) post to `/api/subscribe`. Until it is configured they show an honest "not open yet" message. Setup: `BACKEND.md`.


## What's in this version (December 2026, 2027 redesign)

- Remote-first navigation: Home · Volunteer · Campaigns · Our Work · Our Impact · About · Join Us.
- New pages: campaigns (board + briefs), studios, projects, The Little Library, Little Things Studio, submit, my contributions, impact, standards, collaborate.
- All prototype forms replaced by the verified email route; newsletter paused.
- New opening screen (postcard around the globe), canonical/Open Graph metadata, 2027 footer.
