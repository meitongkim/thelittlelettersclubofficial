/*
 * The Little Calendar: campaign and event lifecycle rules. PUBLIC FILE, logic only.
 * Records live in campaigns.js. TLLC_DATA.scheduleState() decides whether a record's dates are
 * 'confirmed', 'planned' (preview only, always labelled) or 'hidden'.
 */
(function () {
  'use strict';
  var TZ = 'Asia/Singapore';

  // field, label, filter category. `range` items take {start, end} (or one date).
  var MILESTONES = [
    { id: 'registrationOpens', label: 'Registration opens', cat: 'registration' },
    { id: 'registrationCloses', label: 'Registration closes', cat: 'registration' },
    { id: 'volunteerConfirmation', label: 'Volunteer confirmation', cat: 'registration', by: true },
    { id: 'onboarding', label: 'Onboarding and briefing', cat: 'onboarding', by: true },
    { id: 'campaign', label: 'Campaign runs', eventLabel: 'Event day', cat: 'active', from: 'campaignStart', to: 'campaignEnd' },
    { id: 'submissionDeadline', label: 'Submission deadline', cat: 'submission', campaignOnly: true },
    { id: 'review', label: 'Review period', cat: 'review', campaignOnly: true },
    { id: 'revisionDeadline', label: 'Revision deadline', cat: 'submission', campaignOnly: true, optional: true },
    { id: 'outcomeNotification', label: 'Contribution outcomes sent privately', cat: 'review', campaignOnly: true, by: true },
    { id: 'hoursClaimOpens', label: 'Hours claims open', cat: 'hours' },
    { id: 'hoursClaimCloses', label: 'Hours claims close', cat: 'hours' },
    { id: 'hoursVerification', label: 'Hours verification', cat: 'hours' },
    { id: 'recapPublished', label: 'Recap published', cat: 'recognition' },
    { id: 'recognitionAvailable', label: 'Service records available', cat: 'recognition', optional: true },
    { id: 'resourceRelease', label: 'Proposed resource release', cat: 'recognition', campaignOnly: true, optional: true }
  ];
  var CATEGORIES = [
    { id: 'registration', label: 'Registration', art: '/assets/a3554ad343d55b60f7157c0b4962c3ad.webp' },
    { id: 'onboarding', label: 'Onboarding', art: '/assets/cae7e9d19b46583263bff02dfaaa6150.png' },
    { id: 'active', label: 'Active campaigns', art: '/assets/e5b97ba2c28351efacbf3c2a1a9e5001.webp' },
    { id: 'submission', label: 'Submission deadlines', art: '/assets/97f7070fb41bf61cd71e2bebf94d7ff8.webp' },
    { id: 'review', label: 'Reviews', art: '/assets/ddfeee74de178b943d676f14636aff05.webp' },
    { id: 'hours', label: 'Hours claims', art: '/assets/9165ca1f0fed9b9aadc86a1aebdbe67a.webp' },
    { id: 'recognition', label: 'Recognition and releases', art: '/assets/3d14025a0ee394f245eb539ebaa6d849.webp' }
  ];

  function scheduleState(r) {
    var D = window.TLLC_DATA, a = r.approvals || {};
    if (D && D.scheduleState) return D.scheduleState(r);
    return a.founder && a.dates ? 'confirmed' : 'hidden';
  }
  function approvedDates(r) { return scheduleState(r) === 'confirmed'; }
  function cancelled(r) { return !!r.cancelled || r.status === 'cancelled'; }

  // A bare date means the whole Singapore day.
  function ms(v, end) {
    if (!v) return NaN;
    return Date.parse(v.length === 10 ? v + (end ? 'T23:59:59+08:00' : 'T00:00:00+08:00') : v);
  }
  function dayKey(v) {
    if (v.length === 10) return v;
    return new Date(Date.parse(v) + 8 * 3600000).toISOString().slice(0, 10);
  }
  // `by` marks a latest time: "9 Jan 2027, by 6:00 pm SGT".
  function fmt(v, by) {
    if (!v) return '';
    var s = new Intl.DateTimeFormat('en-SG', { day: 'numeric', month: 'short', year: 'numeric', timeZone: TZ }).format(new Date(ms(v)));
    if (v.length === 10) return s;
    var time = new Intl.DateTimeFormat('en-SG', { hour: 'numeric', minute: '2-digit', timeZone: TZ }).format(new Date(ms(v)));
    return s + ', ' + (by ? 'by ' : '') + time + ' SGT';
  }

  function span(r, def) {
    var m = r.milestones || {};
    if (def.from) {
      var a = m[def.from] || m[def.to], b = m[def.to] || m[def.from];
      return a ? { start: a, end: b } : null;
    }
    var v = m[def.id];
    if (!v) return null;
    if (typeof v === 'string') return { start: v, end: v };
    return v.start ? { start: v.start, end: v.end || v.start } : null;
  }

  function labelFor(item, def) {
    var r = item.data, m = r.milestones || {};
    if (item.type === 'event' && def.eventLabel) return def.eventLabel;
    if (def.id === 'review' && r.reviewIncludesRevisions) return 'Review and revisions';
    if (def.id === 'recapPublished' && m.recapPublished && m.recapPublished === m.recognitionAvailable) return 'Recap and eligible recognition';
    return def.label;
  }

  // Every dated milestone of one record that may be shown here.
  function milestones(item) {
    var r = item.data, state = scheduleState(r);
    if (state === 'hidden') return [];
    var m = r.milestones || {};
    // One recap-and-recognition milestone when both fall on the same date.
    var joint = !!m.recapPublished && m.recapPublished === m.recognitionAvailable;
    var out = [];
    MILESTONES.forEach(function (def) {
      if (def.campaignOnly && item.type === 'event') return;
      if (joint && def.id === 'recognitionAvailable') return;
      var s = span(r, def);
      if (!s || isNaN(ms(s.start))) return;
      var was = (r.changes || {})[def.id];
      var label = labelFor(item, def);
      var range = dayKey(s.start) !== dayKey(s.end);
      out.push({
        id: def.id, label: label, cat: def.cat, start: s.start, end: s.end, range: range,
        startDay: dayKey(s.start), endDay: dayKey(s.end),
        when: (range ? fmt(s.start) + ' to ' + fmt(s.end) : fmt(s.start, def.by)) + (def.id === 'hoursClaimOpens' && r.outcomesIssued === false ? ', once outcomes are sent' : ''),
        planned: state === 'planned',
        changed: was ? (ms(s.end) > ms(was) ? 'Extended' : 'Date changed') + ' (was ' + fmt(was) + ')' : '',
        cancelled: cancelled(r), item: item
      });
    });
    return out;
  }

  // Aggregate places only. Applications are never counted as confirmed places.
  function capacity(item, now) {
    var c = item.data.capacity || {};
    var n = function (v) { return typeof v === 'number' && v >= 0 ? v : null; };
    var approved = n(c.approved), applications = n(c.applications), confirmed = n(c.confirmed);
    var remaining = approved !== null && confirmed !== null ? Math.max(0, approved - confirmed) : null;
    var m = item.data.milestones || {};
    var status;
    if (cancelled(item.data)) status = 'Cancelled';
    else if (remaining === 0) status = 'Full: all places confirmed';
    else if (c.registrationStatus === 'paused') status = 'Paused';
    else if (approvedDates(item.data) && m.registrationCloses && now >= ms(m.registrationCloses, true)) status = 'Closed';
    else if (canRegister(item, now)) status = 'Open';
    else status = 'Not open';
    return { approved: approved, applications: applications, confirmed: confirmed, remaining: remaining, status: status,
      full: remaining === 0, any: approved !== null || applications !== null || confirmed !== null };
  }

  // Registration needs approvals, a tested responder link, an open window and a free place. Dates alone are not enough.
  function canRegister(item, now) {
    var D = window.TLLC_DATA, r = item.data, m = r.milestones || {}, c = r.capacity || {};
    if (!D || item.type !== 'campaign' || cancelled(r) || !approvedDates(r)) return false;
    if (typeof c.approved === 'number' && typeof c.confirmed === 'number' && c.confirmed >= c.approved) return false;
    if (c.registrationStatus === 'paused') return false;
    if (m.registrationOpens && now < ms(m.registrationOpens)) return false;
    if (m.registrationCloses && now >= ms(m.registrationCloses, true)) return false;
    return D.canRegister(r, now);
  }

  function within(r, id, now) {
    var def = MILESTONES.filter(function (d) { return d.id === id; })[0], s = span(r, def);
    return !!s && now >= ms(s.start) && now <= ms(s.end, true);
  }

  // Which stage a record is in. Returns { id, label, current: milestone id }.
  function stage(item, now) {
    var r = item.data, m = r.milestones || {};
    if (cancelled(r)) return { id: 'cancelled', label: 'Cancelled', current: '' };
    var list = milestones(item);
    if (!list.length) return { id: 'undated', label: 'Dates to be announced', current: '' };
    // Planning dates never put a campaign "in" a stage.
    if (scheduleState(r) === 'planned') return { id: 'planned', label: 'Planned, not yet confirmed', current: '' };
    var past = function (v) { return !!v && now > ms(v, true); };
    var from = function (v) { return !!v && now >= ms(v); };
    var S = function (id, label, current) { return { id: id, label: label, current: current }; };
    if (m.registrationOpens && now < ms(m.registrationOpens)) return S('before', 'Registration opens ' + fmt(m.registrationOpens), '');
    if (from(m.registrationOpens) && !past(m.registrationCloses)) return S('registration', 'Registration period', 'registrationOpens');
    if (within(r, 'onboarding', now)) return S('onboarding', 'Onboarding', 'onboarding');
    if (m.volunteerConfirmation && past(m.registrationCloses) && !past(m.volunteerConfirmation)) return S('confirmation', 'Confirmation period', 'volunteerConfirmation');
    var closes = m.submissionDeadline || m.campaignEnd;
    if (from(m.campaignStart) && !past(closes)) return S('campaign', item.type === 'event' ? 'Event day' : 'Active campaign and submissions', 'campaign');
    if (past(closes) && within(r, 'review', now)) return S('review', 'Review period', 'review');
    if (m.revisionDeadline && past(closes) && !past(m.revisionDeadline)) return S('revision', 'Revision period', 'revisionDeadline');
    if (within(r, 'hoursClaimOpens', now) || (from(m.hoursClaimOpens) && m.hoursClaimCloses && !past(m.hoursClaimCloses))) {
      return r.outcomesIssued === false ? S('outcomes', 'Waiting for contribution outcomes', 'outcomeNotification') : S('hours', 'Hours claim period', 'hoursClaimOpens');
    }
    if (within(r, 'hoursVerification', now)) return S('verifying', 'Hours verification', 'hoursVerification');
    if (within(r, 'review', now) || (past(closes) && m.outcomeNotification && !past(m.outcomeNotification))) return S('review', 'Review period', 'review');
    if (from(m.recognitionAvailable)) return S('recognition', 'Recognition period', 'recognitionAvailable');
    if (from(m.recapPublished)) return S('recap', 'Recap published', 'recapPublished');
    var next = list.filter(function (x) { return ms(x.start) > now; }).sort(function (a, b) { return ms(a.start) - ms(b.start); })[0];
    return next ? S('waiting', 'Next: ' + next.label.toLowerCase() + ', ' + fmt(next.start), '') : S('finished', 'Finished', '');
  }

  // The one next step for a stage. href is set only when there is something real to open.
  function action(item, now) {
    var D = window.TLLC_DATA, r = item.data, st = stage(item, now), cap = capacity(item, now);
    var isEvent = item.type === 'event';
    var brief = { label: isEvent ? 'Read the plan' : 'View creative brief', href: item.href };
    var interest = { label: 'Register interest by email', href: D.mail((isEvent ? 'Event' : 'Campaign') + ' interest: ' + r.title, D.INTEREST_BODY) };
    var forms = D.FORMS || {};
    var privately = function (kind) { return forms[kind] && forms[kind].access === 'accepted'; };
    var view = isEvent ? {} : D.view(r, now);
    var out = { label: '', href: '', note: '', second: brief };
    switch (st.id) {
      case 'cancelled': out.note = 'This has been cancelled. No sign-ups or submissions are being taken.'; break;
      case 'undated': out.label = interest.label; out.href = interest.href; out.note = 'No dates are approved yet.'; break;
      case 'planned': out.label = interest.label; out.href = interest.href; out.note = 'These are planning dates. Registration is not open and no places are offered yet.'; break;
      case 'outcomes': out.label = 'Await contribution outcomes'; out.note = 'Hours claims open only after outcome notifications have been sent.'; break;
      case 'before': out.label = interest.label; out.href = interest.href; out.note = 'Registration has not opened.'; break;
      case 'registration':
        if (cap.full) { out.note = 'All places are confirmed, so registration is closed.'; break; }
        out.label = isEvent ? 'Register for this event' : 'Register for campaign';
        if (canRegister(item, now)) out.href = view.registerUrl;
        else { out.note = 'The registration form is not available yet.'; out.second = interest; }
        break;
      case 'confirmation': out.label = 'Check your confirmation email'; out.note = 'Confirmations are sent privately. Registering does not mean you have been accepted.'; break;
      case 'onboarding': out.label = 'Read approved briefing instructions'; out.note = 'Briefings are shared privately with confirmed volunteers. There is no public link.'; break;
      case 'campaign':
        if (view.submitUrl && !privately('submission')) { out.label = 'Submit your contribution'; out.href = view.submitUrl; }
        else if (view.isOpen && privately('submission')) { out.label = 'Submit your contribution'; out.note = 'Confirmed volunteers receive the submission link privately.'; }
        else { out.label = brief.label; out.href = brief.href; out.second = null; if (!isEvent) out.note = 'Submissions are not open: reviewer, eligibility and form checks must be complete first.'; }
        break;
      case 'revision': out.label = 'Await reviewer feedback'; out.note = 'If your reviewer asks for a change, send it by the revision deadline.'; break;
      case 'review': out.label = 'Await reviewer feedback'; out.note = 'Contribution outcomes are sent to each volunteer privately.'; break;
      case 'hours':
        out.label = 'Claim eligible volunteer hours';
        if (view.hoursUrl && !privately('hours')) out.href = view.hoursUrl;
        else out.note = 'Confirmed volunteers receive the claim link privately. Hours count only after a reviewer verifies them.';
        break;
      case 'verifying': out.label = brief.label; out.href = brief.href; out.second = null; out.note = 'Reviewers are checking hours claims. Hours count only once verified.'; break;
      case 'recognition':
        out.label = 'Request eligible service record';
        out.href = D.mail('Service record request: ' + r.title);
        out.note = 'Issued only after your time and identity are checked.';
        break;
      default: out.label = brief.label; out.href = brief.href; out.second = null;
    }
    if (out.second && out.second.href === out.href) out.second = null;
    return out;
  }

  var OUTCOMES = [['contributionsReceived', 'Contributions received'], ['contributionsApproved', 'Contributions approved'], ['verifiedHours', 'Verified volunteer hours'], ['creationsDistributed', 'Approved creations distributed']];
  function outcomes(item) {
    var o = item.data.outcomes;
    if (!o || o.approved !== true) return [];
    return OUTCOMES.filter(function (k) { return typeof o[k[0]] === 'number' && o[k[0]] >= 0; }).map(function (k) { return { label: k[1], value: String(o[k[0]]) }; });
  }

  // ---- Calendar export ----
  function stamp(v) { return new Date(ms(v)).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
  function compact(day) { return day.replace(/-/g, ''); }
  function nextDay(day) { return new Date(Date.parse(day + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10); }
  function allDay(x) { return x.range || x.start.length === 10; }
  function esc(s) { return String(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1'); }
  function fold(line) { var out = []; while (line.length > 70) { out.push(line.slice(0, 70)); line = ' ' + line.slice(70); } out.push(line); return out.join('\r\n'); }
  function title(x) { return (x.planned ? 'Planned: ' : '') + x.item.title + ': ' + x.label; }
  function ics(list) {
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//The Little Letters Club//The Little Calendar//EN', 'CALSCALE:GREGORIAN'];
    list.forEach(function (x) {
      lines.push('BEGIN:VEVENT', 'UID:' + x.item.slug + '-' + x.id + '@thelittlelettersclubsg.com', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''));
      if (allDay(x)) lines.push('DTSTART;VALUE=DATE:' + compact(x.startDay), 'DTEND;VALUE=DATE:' + compact(nextDay(x.endDay)));
      else lines.push('DTSTART:' + stamp(x.start), 'DTEND:' + stamp(x.start));
      lines.push('SUMMARY:' + esc(title(x)), 'DESCRIPTION:' + esc('The Little Letters Club. Check the website for changes.'), 'STATUS:' + (x.cancelled ? 'CANCELLED' : x.planned ? 'TENTATIVE' : 'CONFIRMED'), 'END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(lines.map(fold).join('\r\n') + '\r\n');
  }
  function google(x) {
    var dates = allDay(x) ? compact(x.startDay) + '/' + compact(nextDay(x.endDay)) : stamp(x.start) + '/' + stamp(x.start);
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title(x)) + '&dates=' + dates + '&details=' + encodeURIComponent('The Little Letters Club. Check the website for changes.');
  }

  // The records the calendar draws. `sample` is used only by the review board on the design canvas.
  function source(sample) {
    var D = window.TLLC_DATA, S = window.TLLC_CAL_SAMPLE;
    if (!D) return null;
    if (sample && !S) return null;
    var camps = sample ? S.CAMPAIGNS : D.CAMPAIGNS.filter(function (c) { return c.status !== 'archived'; });
    var events = sample ? S.EVENTS : D.EVENTS;
    var items = camps.map(function (c) { return { key: 'c:' + c.slug, type: 'campaign', slug: c.slug, title: c.title, data: c, href: sample ? '#sample' : D.href(c.slug) }; })
      .concat((events || []).map(function (e) { return { key: 'e:' + e.id, type: 'event', slug: e.id, title: e.title, data: e, href: sample ? '#sample' : (e.page || '/events/') }; }));
    return { items: items, now: sample ? Date.parse(S.now) : Date.now() };
  }

  // Month-only planning windows, shown where planning dates are shown.
  function windows(sample) {
    var D = window.TLLC_DATA;
    if (sample || !D || !D.WINDOWS || !D.planningVisible()) return [];
    return D.WINDOWS.map(function (w) {
      var c = D.CAMPAIGNS.filter(function (x) { return x.id === w.campaignId; })[0];
      return { id: w.id, from: w.from, to: w.to, title: w.title, output: w.output, when: D.windowText(w), href: c ? D.href(c.slug) : '' };
    });
  }

  // Time order. Hours claims open only after that day's outcomes (by 6pm), so they sort just after them.
  function order(a, b) {
    var at = function (x) { return x.id === 'hoursClaimOpens' && x.start.length === 10 ? ms(x.start) + 18 * 36e5 + 1 : ms(x.start); };
    return at(a) - at(b);
  }

  window.TLLC_CAL = { order: order, MILESTONES: MILESTONES, CATEGORIES: CATEGORIES, windows: windows, labelFor: labelFor, scheduleState: scheduleState, source: source, milestones: milestones, stage: stage, action: action,
    capacity: capacity, canRegister: canRegister, outcomes: outcomes, ics: ics, google: google, fmt: fmt, ms: ms, dayKey: dayKey, approvedDates: approvedDates, cancelled: cancelled };
})();
