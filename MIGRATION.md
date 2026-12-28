# 2027 remote-first redesign: route map, migration notes and acceptance status

Branch `remote-first-2027` (preview only). Production (`main`, thelittlelettersclub.org) is unchanged until approved.
Source of truth: the TLLC Claude Design canvas. This folder is the static export (`tools/build_static.py`).

## Route map

| Route | Page | Status / notes |
|---|---|---|
| `/` | Home | Rebuilt in the 2027 order (below) |
| `/campaigns/` | Campaign board | **New.** Search, studio and programme filters, status chips, empty state, verified-email interest |
| `/campaigns/<slug>/` (10 briefs) | Campaign briefs | **New.** All ten campaigns marked **Confirmed · opening soon**; dates and submission links "to be announced" |
| `/studios/` | Five creative studios | **New** |
| `/projects/` | Projects | **New.** Across Generations, Across Borders (TLLC × YSP, first circle forming), flagships, collections, first activity |
| `/programmes/little-library/` | The Little Library | **New.** In development; Book No. 001 working title |
| `/programmes/little-things-studio/` | Little Things Studio | **New.** Planning; tracks, process, example campaign |
| `/submit/` | Submit Work | **New.** Honest "not open yet"; explains the future private flow |
| `/my-contributions/` | My Contributions | **New.** Phase 2 placeholder (no data) |
| `/journal/` + six `/journal/<slug>/` pages | The Kindness Journal | Six editorial articles (no publication dates yet); original essay kept at `/article/`; *Postcards From Our Community* shown as "coming later" only |
| `/impact/` | Our Impact | **New.** Verified figures only, with definitions |
| `/standards/` | Standards | **New.** Privacy, safeguarding, rules, hours, copyright, accessibility, corrections, concerns |
| `/collaborate/` | Collaborate (was Community) | Moved; partner enquiry is now a verified-email template |
| `/volunteer/` | Join the Little Creators | Remote-first; `#join` email route; `#how-it-works`; local pathway separate |
| `/remote/` | Global Creative Volunteering | Kept as the programme introduction; CTAs point to campaigns |
| `/about/` | Our Story | New mission and vision; honest status |
| `/chapters/`, `/india/` | Chapters | Active / forming / prospective; India form replaced by verified email |
| `/contact/` | Contact | Prototype form replaced by an email composer (opens the visitor's email app) |
| `/support/` | FAQ & handbook | Raw placeholders replaced; policies link to `/standards/` |
| All other existing pages | unchanged routes | Emails switched to the verified address; `rf.css` added |

### Redirects and aliases (`vercel.json`)
- `/opportunities/` and `/opportunities/:slug` → `/campaigns/` and `/campaigns/:slug/` (temporary, 307)
- `/community/` → `/collaborate/` (temporary)
- `/join/` → `/volunteer/#join` (temporary)
- Every legacy `*.html` address → its clean URL (permanent)
- The `Opportunities` canvas page is kept, not deleted; its nine example tasks are now confirmed campaigns on `/campaigns/` (one merged into *Between the Little Pages*).
- Founder decision (28 Dec 2026): campaigns, programmes, the Sunshine Letters collection and the Letters & Little Blooms workshop are shown as **confirmed**, with dates, partners and submission links "to be announced". A campaign still shows as *Open now* only once its dates, cap, submission link and consent steps are set.

## Homepage order
1. Campaign banner (derived from campaign data: "in preparation", "coming up" or "open now")
2. Hero: GLOBAL CREATIVE VOLUNTEERING · *Little creations. Lasting connections.* · Become a Volunteer / Browse Creative Campaigns / How It Works (all inside the first screen at 1440×900, 1280×800, 820×1180 and 390×844)
3. Quick actions: Join / Explore Campaigns / Submit Work
4. 30-second video: poster + "Video coming soon" + transcript. No embed, no autoplay. Set `VIDEO.youtubeId` in `js/campaigns.js` to enable a click-to-play link (youtube-nocookie)
5. Campaign cards (status, deadline with time zone, format, effort) + interest by email
6. Five creative studios
7. Choose → Create → Submit → Review & recognise
8. Across Generations, Across Borders + four flagship projects
9. First activity (local, delivered, seven-member team) + verified impact strip (kept separate from remote)
10. Values, Little Postbox, Journal, partner invitation, FAQ, note from the club, footer

## Journal: `js/journal.js`
The six articles from the December 2026 editorial collection (body, title, excerpt, category, reading time, byline only; editorial notes are not included). Set `published` (YYYY-MM-DD) on real release. CTA links use current routes (`/campaigns/` for the old `/opportunities/`, `/collaborate/` for `/community/`). Founder review before going live.

## Data model: `js/campaigns.js`
Public fields only: id, slug, programme, studioTags[], title, excerpt, why, intendedAudience, intendedUse, partnerStatus, mode, status,
startsAt, closesAt, timezone, maxContributions, perVolunteerCap, estimatedEffort, deliverables[], allowedFormats, materials, contentRules,
templates, eligibility, consentRequirements, reviewProcess, timeReporting, applicationUrl, submissionUrl, consentReady, reviewOwner,
publishPermission, createdAt, updatedAt. **Never** add recipient records, private emails, reviewer notes or submissions.

Status flow `draft → upcoming → open → in_review → completed → archived`. A record set to `open` is shown as open **only** if
`startsAt`, `closesAt`, `maxContributions`, `submissionUrl` and `consentReady` are all set; otherwise it is shown as Upcoming.
Past `closesAt` shows "Closed · in review" automatically. Deadlines show in the campaign time zone and the visitor's local time.

To add a campaign: add a record, rebuild (`python3 tools/build_static.py <canvas project> <assets> <out>`) so `/campaigns/<slug>/` is generated.

## Forms and contact
- Verified route everywhere: **office@thelittlelettersclubsg.com** (the `.org` aliases are no longer shown anywhere).
- Volunteer interest, partner enquiry, contact and India interest are email templates that open the visitor's own email app. Nothing is sent or stored by the site.
- Newsletter postcards: paused (`NEWSLETTER_OPEN = false` in the Postcard component) with an "opening soon" note until the privacy notice is approved. `/api/subscribe` (Supabase) is still in the repo, unchanged.
- EXCO Google Form (https://forms.gle/XT2Qsqi6GL8y7t2c8) kept as is; its 2026 label and form email were not changed.

## Opening screen
`loading-screen.css`, `js/loading-screen.js` and the overlay markup (from the supplied patch, with namespaced SVG ids) are added to every page.
First page of a visit only (sessionStorage), appears only if the page isn't ready within 100 ms, closes when the hero image is ready,
never later than 2.5 s; Skip button and Esc (focus moves to `#main`); "slow load" line after 1.4 s; never shown with reduced motion.
Runtime scripts now load after the overlay so it can paint first. Tested: cold load (shown, closed at 0.94 s), second page (not shown),
keyboard skip on mobile, reduced motion (not shown).

## Metadata
Every page has canonical, Open Graph and Twitter tags; share image `assets/og-card.png` (1200×630). `sitemap.xml` lists every public page
including campaign briefs. Footer © 2027.

## Acceptance checklist (Implementation Brief)
| # | Item | Status |
|---|---|---|
| 1 | Campaign status controls show only approved active records | **Done** in Phase 1: open requires dates, cap, submission URL and consent flag; nothing is open |
| 2 | Join form stores one test record in staging with a real receipt | **Pending Phase 2** (needs a backend and a separate staging environment) |
| 3 | Test submission creates a unique review record, private to its owner | **Pending Phase 2** |
| 4 | Approved reviewer time is reflected once in the service record | **Pending Phase 2** |
| 5 | No gallery publication without separate permission | **Pending Phase 2** for real uploads; Gallery stays consent-gated (unchanged) |
| 6 | Preview/failed forms never imply success | **Done**: no prototype form remains that can "submit"; newsletter paused |
| 7 | Mobile, keyboard and reduced-motion flows work | **Done**: 22 pages × 390/1440 crawled, no errors or overflow; menus, Esc, skip, filters tested |
| 8 | Leads review policy, age boundaries, form destinations, partner and first campaign | **Needs you** (see decisions below) |

## Decisions still needed (yours)
- Age range for remote volunteers (site currently says under-18 participation is being confirmed; local pathway is 18+ per the YSP pilot page)
- First campaign dates, caps and review owners; host for New Year letters
- Form destinations and permissions for Phase 1 intake (TLLC-owned Google Form + restricted Sheet, or the Supabase backend)
- YouTube ID for the 30-second video
- Whether the `.org` email aliases work (then they can return) and whether `@thelittlelettersclubsg` on Instagram is the verified handle
- Safeguarding lead to name on `/standards/`
