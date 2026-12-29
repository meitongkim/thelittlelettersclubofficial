/*
 * TLLC public campaign, studio and project data. PUBLIC FIELDS ONLY.
 * Never put recipient records, private emails, reviewer notes, member data or submissions here:
 * this file is downloaded by every visitor.
 *
 * Campaign status flow: draft -> upcoming -> open -> in_review -> completed -> archived
 *   draft      shown as "In planning" (not shown as confirmed)
 *   upcoming   confirmed; shown as "Confirmed · opening soon" until dates and the submission link are set
 *   open       accepting work. Only shown as open when startsAt, closesAt, maxContributions,
 *              submissionUrl and consentReady are all set (see view() below). Otherwise it is
 *              shown as upcoming, so a half-configured record can never look open.
 *   in_review  submissions closed, team reviewing
 *   completed  finished; outcomes only once verified
 *   archived   kept for the record
 * Dates: ISO strings with offset, e.g. '2027-01-05T09:00:00+08:00'; timezone: IANA name.
 */
(function () {
  'use strict';

  var OFFICE_EMAIL = 'office@thelittlelettersclubsg.com';

  // ---- Creative studios: the volunteer skills structure ----
  var STUDIOS = [
    { id: 'letters-cards', name: 'Letters & Cards', short: 'Letters & Cards',
      blurb: 'Thoughtful short letters, seasonal cards, postcards and encouragement messages.',
      examples: ['A warm everyday letter of about 100 words', 'A hand-drawn seasonal card', 'A postcard with a cheerful message'],
      stamp: '/assets/1f6942d3f9c9f9e49c26fbb2705d9c2a.webp', tint: 'rf-tint--pink' },
    { id: 'arts-crafts', name: 'Arts & Crafts', short: 'Arts & Crafts',
      blurb: 'Printable bookmarks, paper-craft templates, colouring pages and simple creative activity kits.',
      examples: ['A 2 × 6 inch bookmark', 'A printable paper-flower template', 'A colouring page'],
      stamp: '/assets/3b332e91a349aa311005e606609b7dae.webp', tint: 'rf-tint--sage' },
    { id: 'illustration-design', name: 'Illustration & Design', short: 'Illustration & Design',
      blurb: 'Original illustrations, poster designs, visual campaign assets and accessible print layouts.',
      examples: ['An A4 poster of everyday kindness', 'A spot illustration for a collection', 'A large-print layout'],
      stamp: '/assets/f8789155e2e28bc830b3e39fd96ac131.webp', tint: 'rf-tint--sky' },
    { id: 'creative-resources', name: 'Creative Resources', short: 'Creative Resources',
      blurb: 'Collaborative activity books, themed collections, intergenerational conversation prompts and accessible puzzles.',
      examples: ['A page for a shared activity book', 'A set of conversation prompts', 'A simple large-print puzzle'],
      stamp: '/assets/cae7e9d19b46583263bff02dfaaa6150.png', tint: 'rf-tint--butter' },
    { id: 'translation-writing', name: 'Translation & Writing', short: 'Translation & Writing',
      blurb: 'Translate approved content, review language, or write stories and accessible prompts. Languages are assigned only when a host needs them.',
      examples: ['Translate an approved letter', 'Check a translation as a second reader', 'Write a short, accessible story'],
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
      applicationUrl: '', submissionUrl: '', consentReady: false,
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
      applicationUrl: '', submissionUrl: '', consentReady: false,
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
      applicationUrl: '', submissionUrl: '', consentReady: false, contentRules: STD_RULES, createdAt: '2026-12-28', updatedAt: '2026-12-28' };
  });
  CAMPAIGNS = CAMPAIGNS.concat(MORE);
  var IDEAS = [];

  var LABEL = { draft: 'In planning', upcoming: 'Confirmed · opening soon', open: 'Open now', in_review: 'Closed · in review', completed: 'Completed', archived: 'Archived' };
  var GROUP = { draft: 'proposed', upcoming: 'upcoming', open: 'open', in_review: 'closed', completed: 'closed', archived: 'closed' };
  var CLS = { draft: 'status status--planned', upcoming: 'status status--ready', open: 'status status--open', in_review: 'status status--ready', completed: 'status status--ready', archived: 'status status--ready' };

  function canOpen(c) { return !!(c.startsAt && c.closesAt && c.maxContributions && c.submissionUrl && c.consentReady); }
  function effective(c, now) {
    var s = c.status;
    now = now || Date.now();
    if (s === 'open' && !canOpen(c)) s = 'upcoming';
    if ((s === 'open' || s === 'upcoming') && c.closesAt && Date.parse(c.closesAt) < now) s = 'in_review';
    if (s === 'upcoming' && c.startsAt && Date.parse(c.startsAt) <= now && canOpen(c) && c.status === 'open') s = 'open';
    return s;
  }
  function fmt(iso, tz) {
    if (!iso) return '';
    try {
      return new Intl.DateTimeFormat('en-SG', { dateStyle: 'medium', timeStyle: 'short', timeZone: tz || 'Asia/Singapore', timeZoneName: 'short' }).format(new Date(iso));
    } catch (e) { return iso; }
  }
  function local(iso) {
    if (!iso) return '';
    try { return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short', timeZoneName: 'short' }).format(new Date(iso)); } catch (e) { return ''; }
  }
  function href(slug) {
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
    return {
      slug: c.slug, title: c.title, excerpt: c.excerpt, idea: !!c.idea, candidate: !!c.candidate,
      status: s, statusLabel: LABEL[s], statusCls: CLS[s], group: GROUP[s], isOpen: s === 'open',
      programme: (PROGRAMMES[c.programme] || {}).name || '', studios: studios, studioTags: c.studioTags || [],
      studioText: studios.join(' · '), mode: c.mode, effort: c.estimatedEffort || 'Set out in the brief',
      formats: (c.allowedFormats || []).join(', ') || 'Set in the brief',
      deadline: deadline, deadlineLocal: c.closesAt ? local(c.closesAt) : '',
      opens: c.startsAt ? fmt(c.startsAt, c.timezone) : 'To be announced', timezone: c.timezone,
      href: href(c.slug), partnerStatus: c.partnerStatus || 'To be announced',
      submitUrl: s === 'open' ? c.submissionUrl : '',
      interestMail: mail('Campaign interest: ' + c.title, INTEREST_BODY)
    };
  }

  window.TLLC_DATA = {
    OFFICE_EMAIL: OFFICE_EMAIL, STUDIOS: STUDIOS, PROGRAMMES: PROGRAMMES, CAMPAIGNS: CAMPAIGNS, IDEAS: IDEAS,
    STATUS_LABEL: LABEL, effective: effective, canOpen: canOpen, view: view, href: href, mail: mail, fmt: fmt,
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
