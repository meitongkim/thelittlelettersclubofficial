/* TLLC public impact data. The home, Remote, Impact, Community and Projects pages all read this file.
 *
 * PUBLIC FILE. Aggregate figures only: no names, volunteer records, partner correspondence,
 * spreadsheet links or recipient information. Add a number only after the founder has checked it
 * against a record and approved it. value: null means "not published" and is never shown as 0.
 */
(function () {
  var AS_OF = 'December 2026';

  var METRICS = [
    { id: 'activities', label: 'Creative activities delivered', value: 1, tone: 'pink', art: '/assets/a3554ad343d55b60f7157c0b4962c3ad.webp',
      note: 'Squishy-Making + Letter Writing, Singapore.',
      definition: 'Activities TLLC has run and finished. Planned sessions are not counted.',
      period: 'Up to December 2026', ref: 'First local activity' },
    { id: 'volunteers', label: 'Volunteers involved', value: 7, tone: 'sage', art: '/assets/5f5795caf64ec9d7011a83e907effbba.png',
      note: 'The team on our first activity.',
      definition: 'People on the team of a delivered activity. Not a count of remote or active volunteers.',
      period: 'First activity', ref: 'First local activity team' },
    { id: 'items', label: 'Creative items produced', value: null, tone: 'butter', art: '/assets/24e485ba4ef01f609b344698d613ec34.webp',
      note: 'Not published yet.',
      definition: 'Items made and checked against an activity or review record.', period: '', ref: '' },
    { id: 'hours', label: 'Verified volunteer service hours', value: null, tone: 'sky', art: '/assets/bcf92abea138ec5c5ee4447239796b9e.png',
      note: 'Recorded once our submission and review workflow is running.',
      definition: 'Hours each volunteer actually gave, verified by a reviewer. An event\u2019s length is not the same thing.', period: '', ref: '' },
    { id: 'campaigns', label: 'Completed campaigns', value: 0, tone: 'pink', art: '/assets/c4142018fdd1a3c0cb79cdd93a58c7ca.png',
      note: 'Our first remote campaigns have not finished yet.',
      definition: 'Campaigns that have closed and been reviewed.', period: 'Up to December 2026', ref: 'Campaign board' },
    { id: 'partners', label: 'Confirmed community partnerships', value: null, tone: 'sage', art: '/assets/db93f9a021cd81b347a86609ef8e129c.png',
      note: 'Partners are listed only after they agree in writing to be named.',
      definition: 'Organisations that have agreed in writing to be named as partners.', period: '', ref: '' }
  ];

  // Shown on the Impact page only, so other pages keep their layout.
  var BENEFICIARIES = { id: 'beneficiaries', label: 'Beneficiaries reached', value: null, tone: 'butter',
    note: 'Published only when a host confirms an aggregate number.',
    definition: 'People a host confirms received or took part. Never counted from the number of items made.', period: '', ref: '' };

  // One entry per delivered activity. Add year and programme only once confirmed; filters appear when they differ.
  var RECORDS = [
    { id: 'little-squishy-studio', name: 'Little Squishy Studio', activity: 'Squishy-Making + Letter Writing', location: 'Singapore, in person',
      year: '', programme: '', summary: 'Our first creative activity paired squishy-making with letter writing, supported by a seven-member volunteer team.', art: '/assets/24e485ba4ef01f609b344698d613ec34.webp' }
  ];
  var STORIES = [];   // { quote, who, permission: true } - approved community stories only
  var REPORTS = [];   // { year, title, url, approved: true } - published annual reports only

  // state: done, now (in progress) or next (planned). No dates are shown until they are confirmed.
  var TIMELINE = [
    { state: 'done', title: 'TLLC is founded', text: 'A youth-led creative volunteering community begins in Singapore.', art: '/assets/1bcabca61a7d675907dc0ebb576c5e62.png' },
    { state: 'done', title: 'First community activity', text: 'Squishy-making and letter writing, in person in Singapore.', art: '/assets/24e485ba4ef01f609b344698d613ec34.webp' },
    { state: 'done', title: 'Website online', text: 'A home for our programmes, studios and campaign briefs.', art: '/assets/a3554ad343d55b60f7157c0b4962c3ad.webp' },
    { state: 'now', title: 'Building remote volunteering', text: 'Preparing sign-up, submission and review so people can take part from anywhere.', art: '/assets/e5b97ba2c28351efacbf3c2a1a9e5001.webp' },
    { state: 'next', title: 'First remote campaigns', text: 'Open for submissions once forms, dates and reviewers are ready.', art: '/assets/97f7070fb41bf61cd71e2bebf94d7ff8.webp' }
  ];
  var STATE_LABEL = { done: 'Completed', now: 'In progress', next: 'Planned' };

  var STORY = {
    id: 'little-squishy-studio', name: 'Little Squishy Studio', activity: 'Squishy-Making + Letter Writing',
    location: 'Singapore, in person', status: 'Delivered',
    summary: 'Our first creative activity paired squishy-making with letter writing, supported by a seven-member volunteer team.'
  };

  function get(id) { return METRICS.filter(function (m) { return m.id === id; })[0]; }
  function show(id) { var m = get(id); return m && m.value != null ? String(m.value) : '\u2014'; }

  /* For a later Google Workspace export of approved totals. It accepts only known ids and whole
   * numbers from a feed marked approved; every other field is ignored. Nothing calls it yet. */
  function apply(feed) {
    if (!feed || feed.approved !== true || !feed.asOf || !feed.metrics) return false;
    METRICS.forEach(function (m) {
      var v = feed.metrics[m.id];
      if (typeof v === 'number' && v >= 0 && Math.floor(v) === v) m.value = v;
    });
    window.TLLC_IMPACT.asOf = String(feed.asOf);
    return true;
  }

  window.TLLC_IMPACT = { BENEFICIARIES: BENEFICIARIES, RECORDS: RECORDS, STORIES: STORIES, REPORTS: REPORTS, asOf: AS_OF, METRICS: METRICS, TIMELINE: TIMELINE, STATE_LABEL: STATE_LABEL, STORY: STORY, get: get, show: show, apply: apply };
})();
