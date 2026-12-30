/*
 * TLLC public campaign, studio and project data. PUBLIC FIELDS ONLY.
 * Never put recipient records, private emails, reviewer notes, member data or submissions here:
 * this file is downloaded by every visitor.
 *
 * Campaign status flow: draft -> upcoming -> open -> in_review -> completed -> archived
 *   draft      "In planning"
 *   upcoming   "Upcoming"
 *   open       "Open for submissions". Only shown when the submission form (F05) is published and
 *              tested AND every approval below is in place (see canOpen()). Otherwise the record is
 *              shown as Upcoming, so a half-configured record can never look open.
 *   in_review  "Closed — under review"
 *   completed  "Completed"; outcomes only once verified
 *   archived   "Archived"
 * 2027 PLANNING SCHEDULE (added at the founder's request): records marked schedule:'planning' carry
 * proposed dates. Pages show them, labelled "Planned", on previews only, never on the live domain.
 * This file is public on any host, so put nothing here that must stay private.
 * To confirm a campaign, set approvals.founder and approvals.dates to true. Sign-ups still need the
 * other approvals and a tested form.
 *
 * Calendar fields, all optional, on any campaign or event (see calendar.js):
 *   milestones: { registrationOpens, registrationCloses, volunteerConfirmation,
 *                 onboarding: date or {start,end}, campaignStart, campaignEnd, submissionDeadline,
 *                 review: {start,end}, revisionDeadline, outcomeNotification, hoursClaimOpens,
 *                 hoursClaimCloses, hoursVerification: {start,end}, recapPublished, recognitionAvailable }
 *   approvals:  { founder, dates, capacity, reviewer, eligibility }  nothing is dated until founder and dates are true
 *   capacity:   { approved, applications, confirmed, registrationStatus: 'paused' }  totals only, never names
 *   changes:    { submissionDeadline: 'previous date' }  shows "Extended"
 *   cancelled:  true
 *   outcomes:   { approved: true, contributionsReceived, contributionsApproved, verifiedHours, creationsDistributed }
 * Dates: ISO strings with offset, e.g. '2027-01-05T09:00:00+08:00'; timezone: IANA name.
 */
(function () {
  'use strict';

  var OFFICE_EMAIL = 'office@thelittlelettersclubsg.com';

  // ---- Google Forms ----
  // This file is public. Paste ONLY a form's responder link (https://docs.google.com/forms/d/e/.../viewform).
  // NEVER an editor link (.../edit) or a response Sheet link.
  // campaignIdEntry is the "entry.123456" name of the form's Campaign ID question (Get pre-filled link),
  // so each response carries the campaign it belongs to. Set tested: true only after a test response
  // has reached the private Sheet with the right campaign ID.
  var FORMS = {
    volunteer:    { code: 'F03', name: 'New volunteers',        responderUrl: (window.TLLC_FORMS && window.TLLC_FORMS.url('F03')) || '', campaignIdEntry: '', tested: true, access: 'public' },
    registration: { code: 'F04', name: 'Campaign registration', responderUrl: '', campaignIdEntry: '', tested: false, access: 'public' },
    submission:   { code: 'F05', name: 'Creative submission',   responderUrl: '', campaignIdEntry: '', tested: false, access: 'public' },
    // 'accepted' forms are for confirmed volunteers only: send the link privately and leave responderUrl empty here.
    hours:        { code: 'F06', name: 'Volunteer hours claim', responderUrl: '', campaignIdEntry: '', tested: false, access: 'accepted' }
  };
  var RESPONDER = /^https:\/\/docs\.google\.com\/forms\/d\/e\/[A-Za-z0-9_-]+\/viewform(\?[^#]*)?$/;

  // ---- Creative studios: the volunteer skills structure ----
  var STUDIOS = [
    { id: 'letters-cards', name: 'Letters & Cards', short: 'Letters & Cards',
      blurb: "Thoughtful handwritten letters, postcards, seasonal cards and encouragement messages.",
      examples: ["A short everyday letter", "A hand-drawn seasonal card", "A cheerful postcard", "An encouragement message"],
      tone: "pink",
      intro: "For people who like putting kind words on paper. Write a short letter, decorate a card or design a postcard, typed or by hand.",
      types: ["Encouragement letters", "Seasonal cards", "Postcards", "Short notes for a shared collection"],
      beginner: ["A letter of about 100 words about something small you enjoy", "A folded card with one drawing and one warm line", "A postcard with a cheerful message"],
      required: "Writing a few clear, warm sentences in a language the campaign asks for.",
      optional: "Hand lettering, doodles or simple decoration.",
      guidelines: ["Keep it readable: clear, generous writing helps older readers.", "Leave out names, addresses, social handles and details about real people.", "No health advice, fundraising, or religious or political messages."],
      tutorials: ["five-thoughtful-ways-to-write-an-encouraging-card", "beginner-friendly-doodles-for-your-next-letter"],
      desk: [["/assets/bbc8354548b7594caf9c4b403c4665ce.webp", 7, 22, 62, -6], ["/assets/3bfd3c04df622a23860ed6af65f1b650.webp", 36, 40, 56, 5], ["/assets/421a3a3dc32d661e1943c3c4c173b3d8.png", 76, 5, 19, 14], ["/assets/bceb9e4925691b876bad2e3b82653b97.png", 4, 3, 25, -8], ["/assets/719c0fd3aa3470b5bc42a2105b16d055.webp", 34, 2, 31, 0], ["/assets/4e7ce137a5961bdab27a027e4e188ac0.webp", 9, 70, 14, 0]],
      stamp: '/assets/1f6942d3f9c9f9e49c26fbb2705d9c2a.webp', tint: 'rf-tint--pink' },
    { id: 'arts-crafts', name: 'Arts & Crafts', short: 'Arts & Crafts',
      blurb: "Bookmarks, paper crafts, squishies, floral templates and handmade creations.",
      examples: ["A printable bookmark", "A paper-flower template", "A decorated squishy", "A handmade card"],
      tone: "sage",
      intro: "For people who like making things with their hands, on paper or with simple materials.",
      types: ["Printable bookmarks", "Paper-craft and floral templates", "Decorated squishies", "Handmade cards and small creations"],
      beginner: ["A 2 × 6 inch bookmark with one flower and a short note", "A paper-flower template with numbered steps", "A simple card made from paper you already have"],
      required: "Following the size and format in the brief.",
      optional: "Paper crafting, painting or digital layout.",
      guidelines: ["Use what you have: no campaign asks you to buy supplies or post anything internationally.", "Photograph handmade work straight on, in good light.", "Original designs only."],
      tutorials: [],
      desk: [["/assets/24e485ba4ef01f609b344698d613ec34.webp", 22, 13, 54, -3], ["/assets/e68ad3374439e8fcc8e7ff6c85a13291.png", 77, 30, 17, 16], ["/assets/bcf92abea138ec5c5ee4447239796b9e.png", 3, 52, 21, -5], ["/assets/565707e69ceabe1888f57f3d02331d0b.webp", 68, 4, 27, 8], ["/assets/6574047dc93edcab24265e9bf00f766b.png", 1, 9, 31, -18], ["/assets/2bf716c199b7a063f6418f444ea10535.png", 68, 66, 21, 0]],
      stamp: '/assets/3b332e91a349aa311005e606609b7dae.webp', tint: 'rf-tint--sage' },
    { id: 'illustration-design', name: 'Illustration & Design', short: 'Illustration & Design',
      blurb: "Original illustrations, posters, colouring pages, campaign visuals and accessible designs.",
      examples: ["A spot illustration", "An A4 poster", "A colouring page", "A large-print layout"],
      tone: "sky",
      intro: "For people who like drawing, and arranging things so they are clear and lovely to look at.",
      types: ["Original illustrations", "Posters and campaign visuals", "Colouring pages", "Large-print and accessible layouts"],
      beginner: ["One small drawing of an everyday kindness", "A colouring page with bold, simple outlines", "An A4 poster with one picture and one line"],
      required: "Making your own artwork, by hand or in a drawing app.",
      optional: "Digital design tools and print layout.",
      guidelines: ["No copied, traced or AI-generated artwork unless a brief allows and labels it.", "Use strong contrast and readable type.", "Send print-ready PNG or PDF; clear scans are welcome."],
      tutorials: ["beginner-friendly-doodles-for-your-next-letter"],
      desk: [["/assets/68ae411739ac71c0a022d27da48c19e2.png", 11, 26, 68, -3], ["/assets/ddf2197f1b6162a2e344a418c25803a7.png", 18, 32, 23, -5], ["/assets/b1c64e3200e31e4c6b885a00dad9b777.png", 49, 33, 21, 8], ["/assets/0347fefc199c6e10c2cbfcb89c4b3cc4.png", 79, 12, 9, 24], ["/assets/2148139d1fd3dd48b06517c3c435c6f7.png", 87, 22, 9, 14], ["/assets/cce361d99d515c8a73c31165a054e935.png", 1, 28, 9, -22], ["/assets/0c2ac6e3f6daa89ef95e2b8076ada818.webp", 35, 0, 30, 0], ["/assets/881d162d68c3d1e1d6524d40af3d39e8.webp", 8, 4, 15, -10]],
      stamp: '/assets/f8789155e2e28bc830b3e39fd96ac131.webp', tint: 'rf-tint--sky' },
    { id: 'creative-resources', name: 'Creative Resources', short: 'Creative Resources',
      blurb: "Activity books, picture books, puzzles, conversation cards and educational materials.",
      examples: ["An activity-book page", "A picture-book page", "A simple puzzle", "Conversation cards"],
      tone: "butter",
      intro: "For people who like turning ideas into something others can use: a page, a puzzle or a set of prompts.",
      types: ["Activity-book and picture-book pages", "Puzzles", "Conversation cards", "Educational materials"],
      beginner: ["Five conversation prompts about favourite things", "A large-print word search", "One page for a shared activity book"],
      required: "Writing instructions someone can follow without you there.",
      optional: "Teaching, illustration or layout experience.",
      guidelines: ["Write for readers of any age, in short sentences.", "Try your own puzzle first and include the answer.", "Note where any facts come from, and give no medical advice."],
      tutorials: [],
      desk: [["/assets/654ee6a501965a87ff06ae83132fb3c5.webp", 5, 37, 70, -4], ["/assets/cdb4a9982399d8b4f379d72aa3a16294.png", 58, 3, 38, 0], ["/assets/3c0a3ae76191e06118d50c76dd527777.webp", 5, 6, 30, 0], ["/assets/243b8f9bf025eacac5677addf9275bb5.png", 44, 9, 10, -10], ["/assets/97a01464bd3805c12bf7c948ef1fcc7b.webp", 53, 63, 42, 6]],
      stamp: '/assets/cae7e9d19b46583263bff02dfaaa6150.png', tint: 'rf-tint--butter' },
    { id: 'translation-writing', name: 'Translation & Writing', short: 'Translation & Writing',
      blurb: "Translation of approved materials, creative storytelling, editorial writing and language review.",
      examples: ["A translated approved letter", "A short, accessible story", "A second-reader language check", "An edited draft"],
      tone: "lav",
      intro: "For people who enjoy words: telling a short story, tidying a draft or carrying a message into another language.",
      types: ["Translations of approved material", "Short creative stories", "Editorial writing", "Language review"],
      beginner: ["A gentle story of about 150 words", "Reading a translation as a second reader", "Suggesting clearer wording for a draft"],
      required: "Confidence in the language you write in. Translation needs both languages.",
      optional: "Editing or subtitling experience.",
      guidelines: ["Translate only approved text and keep its meaning.", "Languages are assigned only when a host needs them.", "Say when you are unsure, so a second reader can check."],
      tutorials: [],
      desk: [["/assets/9cd4e36ab98213f345fc7cbb8fade569.png", 6, 12, 54, -6], ["/assets/cd81d4073594af441f7fc9d8e748c990.png", 57, 4, 36, 7], ["/assets/02dad43b245f8c1e4f58c07ea00fee7a.webp", 41, 40, 54, 0], ["/assets/6d1b04307860d0d0511e68e4635f6e07.png", 2, 66, 31, -6], ["/assets/a7b92dfcd7888fc9521b9644c313fcbf.webp", 87, 45, 11, 14], ["/assets/9d9ef660138fc504a9050eb451d5f99a.webp", 20, 18, 14, 14]],
      stamp: '/assets/ddf2197f1b6162a2e344a418c25803a7.png', tint: 'rf-tint--lav' }
  ];

  // ---- Programme families: the activities. Campaigns map to one programme and one or more studios ----
  var PROGRAMMES = {
    'dear-you': { name: 'Dear, You', href: '/programmes/#dear-you' },
    'little-things-studio': { name: 'Little Things Studio', href: '/programmes/little-things-studio/' },
    'little-library': { name: 'The Little Library', href: '/programmes/little-library/' },
    'seasons-of-kindness': { name: 'Seasons of Kindness', href: '/programmes/#seasons-of-kindness' },
    'stories-that-connect': { name: 'Stories That Connect', href: '/remote/' },
    'across-generations': { name: 'Across Generations', href: '/projects/#across-generations' }
  };

  var STD_RULES = [
    'Original work only. No copied artwork, and no AI-generated work unless a campaign brief explicitly allows and labels it.',
    'No names, photos or details of real people, including you, and no recipient names or personal details.',
    'No home addresses, phone numbers or social handles on the work.',
    'No health or medical advice, fundraising requests, religious or political campaigning.',
    'Warm, respectful and readable: suitable for older adults and for any age.'
  ];

  // ---- Campaigns ----
  var CAMPAIGNS = [
    {
      id: 'c-2027-001', slug: 'a-little-letter-for-the-new-year', candidate: true,
      programme: 'seasons-of-kindness', studioTags: ['letters-cards', 'arts-crafts', 'illustration-design', 'translation-writing'],
      title: 'A Little Letter for the New Year',
      excerpt: 'Make a warm everyday letter, a card or bookmark, a poster of everyday kindness, or translate an approved letter. Create from anywhere; no purchase or postage needed.',
      why: 'Small, handmade notes can make the start of a year feel a little brighter. This is our first remote campaign, built on the Sunshine Letters idea: warm, readable, joyful work that a local reviewer can share at supervised letter circles when a host is ready.',
      intendedAudience: 'Older adults taking part in supervised, host-run letter circles in Singapore.',
      intendedUse: 'Reviewed work may be shared, anonymously, at supervised letter circles run by a host.',
      partnerStatus: 'To be announced',
      mode: 'Remote',
      status: 'upcoming',
      startsAt: '', closesAt: '', timezone: 'Asia/Singapore',
      durationNote: 'About two weeks. Dates will be announced here.',
      maxContributions: null, perVolunteerCap: 'One or two pieces per volunteer',
      estimatedEffort: '15 minutes to 2 hours, depending on what you make',
      deliverables: [
        { studio: 'letters-cards', what: 'A warm everyday letter', spec: 'About 100 words. Typed or handwritten (scan or clear photo).', effort: '15–30 minutes' },
        { studio: 'arts-crafts', what: 'An original card or bookmark', spec: 'Bookmark 2 × 6 in at 300 dpi if printable; card A6 or the size in the final brief.', effort: '30–60 minutes' },
        { studio: 'illustration-design', what: 'A poster or illustration of everyday kindness', spec: 'A4, print-ready PNG or PDF; scans of physical artwork welcome.', effort: '1–2 hours' },
        { studio: 'translation-writing', what: 'A translation of an assigned, approved letter', spec: 'Only for languages a host asks for. Assigned by the coordinator.', effort: 'By assignment' }
      ],
      allowedFormats: ['PNG', 'PDF', 'JPG scan or photo', 'Plain text for letters'],
      materials: 'Whatever you already have: paper and pens, or a drawing app. No purchase or international postage required.',
      contentRules: STD_RULES,
      templates: 'Templates and examples will be added here with the dates.',
      eligibility: 'Open to contributors anywhere. Age eligibility is being confirmed: we will not accept work from volunteers under 18 until guardian consent and safeguarding steps are approved.',
      consentRequirements: 'Work stays private by default. Showing it in our gallery needs separate, optional permission, which you can withdraw.',
      reviewProcess: 'A local reviewer checks each piece and decides whether it suits supervised letter circles, subject to host readiness. You may be asked for a small revision.',
      timeReporting: 'You report the actual time you spent. Hours are recorded only after a reviewer verifies them; they are not awarded just for submitting.',
      consentReady: false,
      reviewOwner: 'To be confirmed', publishPermission: 'separate-opt-in',
      relatedCollection: '/collection/',
      createdAt: '2026-12-28', updatedAt: '2026-12-28'
    },
    {
      id: 'c-2027-002', slug: 'between-the-little-pages', candidate: true,
      programme: 'little-things-studio', studioTags: ['arts-crafts', 'illustration-design'],
      title: 'Between the Little Pages',
      excerpt: 'A bookmark is a tiny companion to a good story. Create an original, printable 2 × 6 inch bookmark with an illustration and an encouraging note.',
      why: 'A Little Things Studio campaign. Theme: \u2018Little Things to Look Forward To\u2019.',
      intendedAudience: 'Shared through an approved community partner, announced with the dates.',
      intendedUse: 'Approved bookmarks may be compiled by local coordinators for partner-approved distribution.',
      partnerStatus: 'To be announced',
      mode: 'Remote', status: 'upcoming', startsAt: '', closesAt: '', timezone: 'Asia/Singapore',
      durationNote: 'Dates will be announced here.',
      maxContributions: null, perVolunteerCap: '1–2 designs per person',
      estimatedEffort: '30–60 minutes, depending on complexity',
      deliverables: [
        { studio: 'arts-crafts', what: 'An original printable bookmark', spec: '2 × 6 in, with an illustration and an encouraging note. PDF/PNG at 300 dpi, or a high-resolution photo of handmade work.', effort: '30–60 minutes' }
      ],
      allowedFormats: ['PDF', 'PNG', 'High-resolution photo of handmade work'],
      materials: 'Whatever you already have. No purchase or postage.',
      contentRules: ['Readable type; no unlicensed images.', 'No contact details.', 'No religious or political messaging, and no assumptions about the reader.'].concat(STD_RULES.slice(0, 1)),
      templates: 'A template will be added here with the dates.',
      eligibility: 'Follows TLLC\u2019s volunteer eligibility policy, set out in the brief when dates are announced.',
      consentRequirements: 'Work stays private by default. Gallery display needs separate, optional permission.',
      reviewProcess: 'Reviewers check audience suitability, respectful language, readability, originality and file quality, and may ask for a revision.',
      timeReporting: 'Actual reasonable service time is reviewed, not automatically granted. No prizes.',
      consentReady: false,
      reviewOwner: 'To be confirmed', publishPermission: 'separate-opt-in',
      createdAt: '2026-12-28', updatedAt: '2026-12-28'
    }
  ];

  // Campaigns carried over from the first opportunity board (formerly EX-01 to EX-09).
  var MORE = [
    ['seasonal-letters-of-encouragement', 'dear-you', ['letters-cards'], 'Seasonal letters of encouragement', 'Write and decorate a short, warm letter for a seasonal campaign.', 'About 1–2 hours',
      [['One letter, using the campaign prompt', 'Written in the Little Letterbox or by hand (scan or clear photo).'], ['Optional decoration', 'Hand-drawn doodles or stickers.']], 'Individual'],
    ['postcards-across-generations', 'seasons-of-kindness', ['letters-cards', 'illustration-design'], 'Postcards Across Generations', 'Design and write postcards for an intergenerational campaign.', 'About 1–2 hours',
      [['Two or three illustrated postcards', 'Original artwork; scans or clear photos of handmade cards are welcome.'], ['A short, friendly message on each', 'Warm, readable and free of personal details.']], 'Individual or team'],
    ['illustrated-mini-book-team', 'little-library', ['creative-resources', 'illustration-design', 'translation-writing'], 'Illustrated mini-book team', 'Join a small team to write and illustrate a short picture book.', 'About 2 hours a week over 4–6 weeks',
      [['A 12–16 page story, written and illustrated as a team', 'Shared team folder, then editorial review for age-suitability.'], ['Revisions after editorial review', 'Small changes requested by the editor.']], 'Team'],
    ['bilingual-activity-sheets', 'little-library', ['translation-writing', 'creative-resources'], 'Bilingual activity sheets', 'Create simple activity sheets in English and a second language a host needs.', 'About 3–4 hours',
      [['One printable activity sheet in two languages', 'PDF. A second speaker of the language checks it before it is used.'], ['A note on the reading level', 'A line or two for the reviewer.']], 'Individual'],
    ['craft-templates-for-a-workshop', 'little-things-studio', ['arts-crafts'], 'Craft templates for a workshop', 'Draw simple printable templates for a paper-flower or card-making session.', 'About 3 hours',
      [['Two or three printable templates', 'PDF. Each template is test-printed before a workshop uses it.'], ['Short step-by-step instructions', 'Clear, numbered steps.']], 'Individual or team'],
    ['programme-recap-writer', 'stories-that-connect', ['translation-writing'], 'Programme recap writer', 'Turn notes and approved photos from a project into a short journal recap.', 'About 2–3 hours',
      [['A 400–600 word recap', 'Sent to the editor as a draft.'], ['Suggested captions for approved photos', 'Only photos with media consent.']], 'Individual'],
    ['short-video-editing', 'stories-that-connect', ['illustration-design'], 'Short video editing', 'Edit a 30–60 second clip from approved footage with captions.', 'About 3–4 hours',
      [['One short edit with captions', 'Only footage with media consent may be used.'], ['One revision after review', 'Small changes requested by the reviewer.']], 'Individual'],
    ['the-kindness-calendar', 'seasons-of-kindness', ['illustration-design', 'letters-cards'], 'The Kindness Calendar', 'Illustrate one day of a shared calendar of small acts of kindness.', 'About 1–2 hours',
      [['One illustrated calendar square', 'The team assembles and reviews the full calendar.'], ['A one-line kindness prompt', 'Short, warm and suitable for any age.']], 'Team']
  ].map(function (r, i) {
    return { id: 'c-2027-' + String(i + 3).padStart(3, '0'), slug: r[0], programme: r[1], studioTags: r[2], title: r[3], excerpt: r[4], why: r[4],
      mode: 'Remote', status: 'upcoming', startsAt: '', closesAt: '', timezone: 'Asia/Singapore', estimatedEffort: r[5] + ' (estimate)', joinAs: r[7],
      deliverables: r[6].map(function (d) { return { studio: r[2][0], what: d[0], spec: d[1], effort: '' }; }),
      durationNote: 'Dates will be announced here.', partnerStatus: 'To be announced', materials: 'Whatever you already have. No purchase or postage.',
      eligibility: 'Set out in the brief when dates are announced. Under-18 participation needs guardian arrangements confirmed first.',
      consentRequirements: 'Work stays private by default. Gallery display needs separate, optional permission.',
      reviewProcess: 'Every piece is reviewed against the brief before it is used, and you may be asked for a small revision.',
      timeReporting: 'You report the actual time you spent. Hours are recorded only after a reviewer verifies them.',
      consentReady: false, contentRules: STD_RULES, createdAt: '2026-12-28', updatedAt: '2026-12-28' };
  });
  CAMPAIGNS = CAMPAIGNS.concat(MORE);
  var IDEAS = [];

  // Founder approvals, per campaign. All must be true (with dates, a cap and consentReady) before any
  // registration or submission button can appear.
  CAMPAIGNS.forEach(function (c) { c.approvals = c.approvals || { dates: false, capacity: false, reviewer: false, eligibility: false }; });

  // Card details for the three campaigns featured on the home page (featured = order).
  var CARDS = {
    'a-little-letter-for-the-new-year': { featured: 1, medium: 'Letters, cards and illustration', effortShort: '15 minutes to 2 hours',
      art: '/assets/c4142018fdd1a3c0cb79cdd93a58c7ca.png', cardText: 'Make a warm letter, card or bookmark to help a new year begin a little brighter.' },
    'between-the-little-pages': { featured: 2, medium: 'Illustrated bookmark', effortShort: '30–60 minutes',
      art: '/assets/654ee6a501965a87ff06ae83132fb3c5.webp', cardText: 'Design a printable bookmark with an illustration and an encouraging note.' },
    'the-kindness-calendar': { featured: 3, medium: 'Illustration and short writing', effortShort: 'About 1–2 hours',
      art: '/assets/d50c060daf8dbdffee66e86993e5bf98.png', cardText: 'Illustrate one day of a shared calendar of small acts of kindness.' }
  };
  CAMPAIGNS.forEach(function (c) { var card = CARDS[c.slug]; if (card) for (var k in card) c[k] = card[k]; });

  // Art for the other campaigns (existing TLLC illustrations). Contribution text comes from the brief.
  var ART = {
    'seasonal-letters-of-encouragement': '/assets/fa7e14a253cbcfe269e9dcf2c4d63664.webp', 'postcards-across-generations': '/assets/97a01464bd3805c12bf7c948ef1fcc7b.webp',
    'illustrated-mini-book-team': '/assets/cdb4a9982399d8b4f379d72aa3a16294.png', 'bilingual-activity-sheets': '/assets/cae7e9d19b46583263bff02dfaaa6150.png',
    'craft-templates-for-a-workshop': '/assets/5f5795caf64ec9d7011a83e907effbba.png', 'programme-recap-writer': '/assets/02dad43b245f8c1e4f58c07ea00fee7a.webp',
    'short-video-editing': '/assets/ddf2197f1b6162a2e344a418c25803a7.png'
  };
  CAMPAIGNS.forEach(function (c) {
    if (!c.art && ART[c.slug]) c.art = ART[c.slug];
    if (!c.medium) c.medium = c.deliverables[0].what;
  });

  // Saved campaigns: a list of campaign IDs kept in this browser only. Nothing is sent anywhere.
  var SAVE_KEY = 'tllc-saved', memory = null;
  function saved() {
    if (memory) return memory.slice();
    try { var v = JSON.parse(localStorage.getItem(SAVE_KEY) || '[]'); return Array.isArray(v) ? v.filter(function (x) { return typeof x === 'string'; }) : []; } catch (e) { return []; }
  }
  function toggleSaved(id) {
    var list = saved(), i = list.indexOf(id);
    if (i > -1) list.splice(i, 1); else list.push(id);
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(list)); memory = null; } catch (e) { memory = list; }
    return list;
  }

  var LABEL = { draft: 'In planning', upcoming: 'Upcoming', open: 'Open for submissions', in_review: 'Closed — under review', completed: 'Completed', archived: 'Archived', cancelled: 'Cancelled' };
  var GROUP = { draft: 'proposed', upcoming: 'upcoming', open: 'open', in_review: 'closed', completed: 'closed', archived: 'closed', cancelled: 'closed' };
  var CLS = { draft: 'status status--planned', upcoming: 'status status--ready', open: 'status status--open', in_review: 'status status--review', completed: 'status status--done', archived: 'status status--archived', cancelled: 'status status--archived' };

  // A form is usable only when it is tested and has a responder link; campaign forms also need the ID field.
  function formUrl(kind, c) {
    var f = FORMS[kind];
    // Short forms.gle links are fine for general forms only: they cannot carry a campaign ID.
    if (!f || !f.tested || !(RESPONDER.test(f.responderUrl) || (!c && /^https:\/\/forms\.gle\/[A-Za-z0-9]+$/.test(f.responderUrl)))) return '';
    if (!c) return f.responderUrl;
    if (!/^entry\.\d+$/.test(f.campaignIdEntry)) return '';
    return f.responderUrl + (f.responderUrl.indexOf('?') < 0 ? '?' : '&') + 'usp=pp_url&' + f.campaignIdEntry + '=' + encodeURIComponent(c.id);
  }
  function approved(c) {
    var a = c.approvals || {};
    return !!(!c.cancelled && c.startsAt && c.closesAt && c.maxContributions && c.consentReady && a.founder && a.dates && a.capacity && a.reviewer && a.eligibility);
  }
  function canOpen(c) { return approved(c) && !!formUrl('submission', c); }
  function canRegister(c, now) {
    return (c.status === 'upcoming' || c.status === 'open') && approved(c) && Date.parse(c.closesAt) > (now || Date.now()) && !!formUrl('registration', c);
  }
  function effective(c, now) {
    var s = c.status;
    now = now || Date.now();
    if (c.cancelled) return 'cancelled';
    if (s === 'open' && !canOpen(c)) s = 'upcoming';
    if ((s === 'open' || s === 'upcoming') && c.closesAt && Date.parse(c.closesAt) < now) s = 'in_review';
    return s;
  }
  function fmt(iso, tz) {
    if (!iso) return '';
    try {
      return new Intl.DateTimeFormat('en-SG', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: tz || 'Asia/Singapore', timeZoneName: 'short' }).format(new Date(iso));
    } catch (e) { return iso; }
  }
  function local(iso) {
    if (!iso) return '';
    try { return new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(new Date(iso)); } catch (e) { return ''; }
  }
  // Shared tags for the Journal and Gallery. An item may name { programme, campaign, project } ids;
  // a journal article with none inherits the programmes of campaigns whose studios list it as a tutorial.
  function tags(item) {
    var out = [], seen = {};
    function add(label, url) { if (label && !seen[url]) { seen[url] = 1; out.push({ label: label, href: url }); } }
    function programme(id) { var p = PROGRAMMES[id]; if (p) add(p.name, p.href); }
    var d = window.TLLC_DATA;
    programme(item.programme);
    d.CAMPAIGNS.forEach(function (c) { if (c.id === item.campaign) add(c.title, d.href(c)); });
    d.PROJECTS.forEach(function (p) { if (p.id === item.project) add(p.name, '/projects/'); });
    if (!out.length && item.slug) {
      d.STUDIOS.forEach(function (st) {
        if ((st.tutorials || []).indexOf(item.slug) < 0) return;
        d.CAMPAIGNS.forEach(function (c) { if ((c.studioTags || []).indexOf(st.id) >= 0) programme(c.programme); });
      });
    }
    return out.slice(0, 3);
  }

  function href(campaign) {
    // Accepts a slug or the campaign itself.
    var slug = campaign && campaign.slug ? campaign.slug : campaign;
    return (typeof window !== 'undefined' && window.TLLC) ? '/campaigns/' + slug + '/' : 'Campaign.dc.html#' + slug;
  }
  function mail(subject, body) {
    return 'mailto:' + OFFICE_EMAIL + '?subject=' + encodeURIComponent(subject) + (body ? '&body=' + encodeURIComponent(body) : '');
  }
  var INTEREST_BODY = [
    'Hello TLLC,', '', "I'd like to hear when this opens.", '',
    'Preferred name:', 'Country and time zone:', 'Languages:', 'Studios I am interested in:',
    'Age band (18+, or tell us if you are under 18):', '',
    'Please do not send ID numbers, your date of birth, home address or artwork yet.'
  ].join('\n');

  function view(c, now) {
    var s = effective(c, now);
    var studios = (c.studioTags || []).map(function (t) { for (var i = 0; i < STUDIOS.length; i++) if (STUDIOS[i].id === t) return STUDIOS[i].short; return t; });
    var deadline = c.closesAt ? fmt(c.closesAt, c.timezone) : 'To be announced';
    var opens = c.startsAt ? fmt(c.startsAt, c.timezone) : 'To be announced';
    var m = c.milestones || {}, state = scheduleState(c), planned = state === 'planned';
    var pre = planned ? 'Planned: ' : '';
    var day = function (v, year) {
      var o = { day: 'numeric', month: 'short', timeZone: 'Asia/Singapore' };
      if (year) o.year = 'numeric';
      return new Intl.DateTimeFormat('en-SG', o).format(new Date(v.length === 10 ? v + 'T12:00:00+08:00' : v));
    };
    var span = function (a, b) { return a && b ? day(a) + ' to ' + day(b, true) : ''; };
    var runs = state === 'hidden' ? '' : span(m.campaignStart, m.submissionDeadline);
    var signup = state === 'hidden' ? '' : span(m.registrationOpens, m.registrationCloses);
    var win = !runs && planningVisible() ? WINDOWS.filter(function (w) { return w.campaignId === c.id; })[0] : null;
    if (planned && runs) { opens = pre + fmt(m.campaignStart, c.timezone); deadline = pre + fmt(m.submissionDeadline, c.timezone); }
    var places = state !== 'hidden' && c.capacity && typeof c.capacity.approved === 'number' ? c.capacity.approved : null;
    var when = runs ? pre + runs : win ? 'Planned window: ' + windowText(win) : 'To be announced';
    var at = function (v) { return v ? new Date(v.length === 10 ? v + 'T00:00:00+08:00' : v).getTime() : null; };
    var claim = state !== 'hidden' && m.hoursClaimOpens && m.hoursClaimCloses ? pre + span(m.hoursClaimOpens, m.hoursClaimCloses) : '';
    return {
      opensOn: state === 'hidden' ? null : at(m.campaignStart), dueOn: state === 'hidden' ? null : at(m.submissionDeadline), claim: claim,
      art: c.art || '', contribution: c.medium || '',
      availability: s === 'open' ? 'Open for submissions' : s === 'in_review' ? 'Closed, under review' : s === 'completed' || s === 'archived' ? 'Finished'
        : s === 'cancelled' ? 'Cancelled' : canRegister(c, now) ? 'Sign-ups open' : 'Sign-ups not open yet',
      planned: planned || !!win, when: when, runs: runs, signup: signup ? pre + signup : 'To be announced',
      opensShort: runs ? day(m.campaignStart, true) : '',
      places: places === null ? '' : pre + places + ' volunteers', target: state === 'hidden' ? '' : c.target || '',
      slug: c.slug, title: c.title, excerpt: c.excerpt, idea: !!c.idea, candidate: !!c.candidate,
      status: s, statusLabel: LABEL[s], statusCls: CLS[s], group: GROUP[s], isOpen: s === 'open',
      programme: (PROGRAMMES[c.programme] || {}).name || '', studios: studios, studioTags: c.studioTags || [],
      studioText: studios.join(' · '), mode: c.mode, effort: c.estimatedEffort || 'Set out in the brief',
      formats: (c.allowedFormats || []).join(', ') || 'Set in the brief',
      deadline: deadline, deadlineLocal: c.closesAt ? local(c.closesAt) : '',
      opens: opens, timezone: c.timezone,
      href: href(c.slug), partnerStatus: c.partnerStatus || 'To be announced',
      submitUrl: s === 'open' ? formUrl('submission', c) : '',
      registerUrl: canRegister(c, now) ? formUrl('registration', c) : '',
      hoursUrl: c.outcomesIssued !== false && (s === 'open' || s === 'in_review' || s === 'completed') && (c.approvals || {}).reviewer ? formUrl('hours', c) : '',
      id: c.id, featured: c.featured || 0, art: c.art || '', medium: c.medium || '', cardText: c.cardText || c.excerpt, effortShort: c.effortShort || c.estimatedEffort || 'Set out in the brief',
      interestMail: mail('Campaign interest: ' + c.title, INTEREST_BODY)
    };
  }

  // Campaigns that use a studio. The home page, Studios page and interest picker all count from this.
  function studioCampaigns(id) { return CAMPAIGNS.filter(function (c) { return c.status !== 'archived' && (c.studioTags || []).indexOf(id) > -1; }); }

  // ---- Events. Only real events. status: 'upcoming' (confirmed), 'tentative' or 'completed'.
  var EVENTS = [
    { id: 'letters-little-blooms', status: 'upcoming', title: 'Letters & Little Blooms',
      date: '', dateText: 'Date to be announced',
      summary: 'An intergenerational workshop: handwritten letters, miniature crafts and shared conversations with seniors.',
      description: 'An intergenerational creative workshop bringing young volunteers and seniors together through handwritten letters, miniature crafts and shared conversations. The date and venue will be announced here, with how to sign up.',
      venue: 'A community partner\u2019s space (to be announced)', duration: 'About 3 hours',
      audience: 'Young volunteers and senior participants (10\u201312 volunteers, 10\u201315 seniors)',
      access: 'Announced with the date, including language, step-free access, seating and supervision, before sign-ups open.',
      regUrl: '', page: '/event/', milestones: {}, approvals: {}, capacity: {} }
  ];

  // ---- 2027 planning schedule, attached to the records above. Times are Singapore time.
  // Opening 09:00, deadlines 23:59, confirmations, onboarding and outcomes by 18:00.
  function plan(open, close, confirm, onboard, start, end, rev1, rev2, outcome, claimEnd, ver1, ver2, extra) {
    var at = function (d, t) { return d + 'T' + t + ':00+08:00'; };
    var m = {
      registrationOpens: at(open, '09:00'), registrationCloses: at(close, '23:59'),
      volunteerConfirmation: at(confirm, '18:00'), onboarding: at(onboard, '18:00'),
      campaignStart: at(start, '09:00'), submissionDeadline: at(end, '23:59'),
      review: { start: rev1, end: rev2 }, outcomeNotification: at(outcome, '18:00'),
      hoursClaimOpens: outcome, hoursClaimCloses: at(claimEnd, '23:59'),
      hoursVerification: { start: ver1, end: ver2 }
    };
    for (var k in extra) m[k] = extra[k];
    return m;
  }
  var SCHEDULE_2027 = {
    'c-2027-001': { places: 15, target: 'Up to 30 letters', durationNote: 'About two weeks.',
      milestones: plan('2027-01-04', '2027-01-08', '2027-01-09', '2027-01-10', '2027-01-11', '2027-01-24', '2027-01-25', '2027-01-29', '2027-01-30', '2027-02-03', '2027-02-04', '2027-02-05',
        { recapPublished: '2027-02-09', recognitionAvailable: '2027-02-09' }) },
    'c-2027-002': { places: 15, target: 'Up to 30 bookmark designs', durationNote: 'About two weeks.',
      milestones: plan('2027-02-09', '2027-02-12', '2027-02-13', '2027-02-14', '2027-02-15', '2027-02-28', '2027-03-01', '2027-03-05', '2027-03-06', '2027-03-12', '2027-03-13', '2027-03-14',
        { recapPublished: '2027-03-15', recognitionAvailable: '2027-03-15' }) },
    'c-2027-010': { places: 14, target: '28 original illustrated kindness prompts', durationNote: 'About two weeks.',
      milestones: plan('2027-03-08', '2027-03-12', '2027-03-13', '2027-03-14', '2027-03-15', '2027-03-29', '2027-03-30', '2027-04-04', '2027-04-05', '2027-04-11', '2027-04-12', '2027-04-14',
        { resourceRelease: '2027-04-15' }) }
  };
  CAMPAIGNS.forEach(function (c) {
    var p = SCHEDULE_2027[c.id];
    if (!p) return;
    c.schedule = 'planning'; c.milestones = p.milestones; c.capacity = { approved: p.places };
    c.target = p.target; c.durationNote = p.durationNote;
    c.reviewIncludesRevisions = true; c.outcomesIssued = false; // true once outcome notifications are sent
  });

  // Later 2027 windows: month only, planning stage, reviewed each quarter. Not campaign records yet.
  // Weekly Creative Table: add an assignment only after it is approved. The same records feed every view.
  // Fields: taskId, campaignId, title, studio, audience, description, materials, output, estimatedTime,
  // registration, opens, deadline (ISO with time zone, e.g. '2027-02-07T23:59:00+08:00'), timeZone,
  // formId ('F05-A' to 'F05-D'), reviewPeriod, claimPeriod, approved (true only after approval).
  var ASSIGNMENTS = [];
  function openAssignments(now) {
    var t = (now || new Date()).getTime();
    return ASSIGNMENTS.filter(function (a) { return a.approved === true && t >= Date.parse(a.opens) && t <= Date.parse(a.deadline); });
  }

  var WINDOWS = [
    { id: 'w-2027-03', from: '2027-03', to: '2027-03', title: 'The Sunshine Letters Project', output: 'Cheerful illustrated cards' },
    { id: 'w-2027-04', from: '2027-04', to: '2027-04', title: 'Little Letters to Earth', output: 'Environmental awareness artwork' },
    { id: 'w-2027-05', from: '2027-05', to: '2027-05', title: 'Little Things in Bloom', output: 'Printable floral craft templates' },
    { id: 'w-2027-06', from: '2027-06', to: '2027-06', title: 'The Little Storybook', output: 'Collaborative illustrated mini-book' },
    { id: 'w-2027-07', from: '2027-07', to: '2027-07', title: 'Postcards Across Generations', output: 'Intergenerational postcards', campaignId: 'c-2027-004' },
    { id: 'w-2027-08', from: '2027-08', to: '2027-08', title: 'The Little Activity Book', output: 'Puzzles, colouring pages and creative resources' },
    { id: 'w-2027-09', from: '2027-09', to: '2027-09', title: 'Letters of Hope', output: 'Encouragement cards' },
    { id: 'w-2027-10', from: '2027-10', to: '2027-10', title: 'Colours of Kindness', output: 'Community illustration collection' },
    { id: 'w-2027-11', from: '2027-11', to: '2027-12', title: 'A Little Season of Giving', output: 'Year-end cards and handmade creations' }
  ];
  var MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function windowText(w) {
    var a = MONTH_NAMES[Number(w.from.slice(5)) - 1], b = MONTH_NAMES[Number(w.to.slice(5)) - 1];
    return (a === b ? a : a + ' to ' + b) + ' ' + w.to.slice(0, 4);
  }

  // Planning dates show on the design canvas, local checks and preview deployments, not on the live domain.
  function planningVisible() {
    var host = (typeof location !== 'undefined' && location.hostname) || '';
    return !/(^|\.)thelittlelettersclub(sg)?\.(org|com)$/i.test(host);
  }
  // 'confirmed' (founder approved), 'planned' (proposal, preview only) or 'hidden'.
  function scheduleState(r) {
    var a = r.approvals || {};
    if (a.founder && a.dates) return 'confirmed';
    return r.schedule === 'planning' && planningVisible() ? 'planned' : 'hidden';
  }

  // Calendar defaults. startsAt / closesAt come from the milestone dates, but only once they are confirmed:
  // a planning date must never open, close or move a campaign's status.
  CAMPAIGNS.forEach(function (c) {
    var m = c.milestones = c.milestones || {};
    c.capacity = c.capacity || {};
    var whole = function (v, t) { return v.length === 10 ? v + t + '+08:00' : v; };
    var firm = c.approvals.founder && c.approvals.dates;
    if (m.campaignStart) { if (firm) c.startsAt = whole(m.campaignStart, 'T00:00:00'); } else if (c.startsAt) m.campaignStart = c.startsAt;
    if (m.submissionDeadline) { if (firm) c.closesAt = whole(m.submissionDeadline, 'T23:59:59'); } else if (c.closesAt) m.submissionDeadline = c.closesAt;
    if (m.submissionDeadline && !m.campaignEnd) m.campaignEnd = m.submissionDeadline;
  });

  // ---- Chapters. status: home (active) or forming. Listing a chapter does not imply reach or impact there. ----
  var CHAPTERS = [
    { id: 'singapore', slug: 'singapore', country: 'Singapore', countryCode: 'SG', flag: '🇸🇬', status: 'home', pin: [78.8, 57.1], statusLabel: 'STATUS · ACTIVE · HOME CHAPTER', tagline: 'Where TLLC began.', href: '/about/', cta: 'Explore Singapore →' },
    { id: 'india', slug: 'india', country: 'India', countryCode: 'IN', flag: '🇮🇳', status: 'forming', pin: [71.9, 43.1], statusLabel: 'STATUS · FORMING', tagline: 'A new community of Little Creators is beginning to take shape.', href: '/india/', cta: 'Follow Chapter One →' }
  ];

  // Named collaborative initiatives (a project is not a campaign). Status and scope as already published; add an outcome only once approved.
  var PROJECTS = [
    { id: 'across-generations-across-borders', name: 'Across Generations, Across Borders', programme: 'across-generations', status: 'First circle forming', done: false,
      scope: 'A pilot with YSP: remote letter writers and local volunteers in Singapore.', outcome: '', href: '/projects/#across-generations' },
    { id: 'little-activity-book', name: 'The Little Activity Book', programme: 'little-library', status: 'In development', done: false,
      scope: 'Accessible printable activity books for community partners.', outcome: '', href: '/projects/#little-library' },
    { id: 'sunshine-letters', name: 'The Sunshine Letters Project', programme: '', status: 'Confirmed', done: false,
      scope: 'Warm, illustrated cards for seniors in Singapore. Partner and dates to be announced.', outcome: '', href: '/collection/' },
    { id: 'squishy-letter-writing', name: 'Squishy-Making + Letter Writing', programme: '', status: 'Delivered', done: true,
      scope: 'Our first local activity, in Singapore.', outcome: 'Delivered by a volunteer team of seven.', href: '/impact/#activities' },
    { id: 'little-mentors', name: 'The Little Mentors', programme: '', status: 'Future only', done: false,
      scope: 'Experienced volunteers guiding newer ones.', outcome: '', href: '/projects/' }
  ];

  window.TLLC_DATA = { ASSIGNMENTS: ASSIGNMENTS, openAssignments: openAssignments, tags: tags,
    PROJECTS: PROJECTS,
    CHAPTERS: CHAPTERS,
    EVENTS: EVENTS,
    WINDOWS: WINDOWS,
    windowText: windowText,
    planningVisible: planningVisible,
    scheduleState: scheduleState,
    studioCampaigns: studioCampaigns, saved: saved, toggleSaved: toggleSaved,
    OFFICE_EMAIL: OFFICE_EMAIL, STUDIOS: STUDIOS, PROGRAMMES: PROGRAMMES, CAMPAIGNS: CAMPAIGNS, IDEAS: IDEAS,
    STATUS_LABEL: LABEL, FORMS: FORMS, formUrl: formUrl, effective: effective, canOpen: canOpen, canRegister: canRegister, view: view, href: href, mail: mail, fmt: fmt,
    INTEREST_BODY: INTEREST_BODY,
    JOIN_BODY: [
      'Hello TLLC,', '', "I'd like to join the Little Creators.", '',
      'Preferred name:', 'Country and time zone:', 'Languages I can read and write:',
      'Studios that interest me (Letters & Cards / Arts & Crafts / Illustration & Design / Creative Resources / Translation & Writing):',
      'Flexible project contributor or regular studio volunteer:',
      'Age band (18 or over / under 18 - please tell us; under-18 participation is still being confirmed):',
      'You may contact me about volunteering: yes', '',
      'Please do not send ID numbers, your date of birth or home address.'
    ].join('\n'),
    // 30-second explainer. Set YOUTUBE_ID only after the video is published.
    VIDEO: { youtubeId: '', title: 'The Little Letters Club in 15 seconds',
      transcript: 'A 15-second animated introduction, with no spoken words on screen. A pink envelope sealed with a heart rests among spring blossoms. A craft table fills with handmade cards, bookmarks, washi tape and a letter. A scrapbook opens on illustrations, bookmarks and little notes. Letters travel around the globe along a dotted path. Cards, photos and bookmarks gather into an envelope, and it closes again with its heart seal: little creations, lasting connections.' }
  };
})();
