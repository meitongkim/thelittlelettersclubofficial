/* TLLC form registry: the one place website buttons get Google Form addresses from.
   This file is public (website and repository), so member-only forms keep responderUrl empty here:
   their links are sent to eligible volunteers directly.
   status: 'open' | 'pending' (no approved form yet) | 'closed'
   visibility: 'public' | 'members'
   A published form is not automatically approved for every campaign. */
(function (w) {
  var FALLBACK = 'office@thelittlelettersclubsg.com';
  function f(id, name, category, status, visibility, audience, extra) {
    var r = { id: id, name: name, category: category, responderUrl: '', status: status, visibility: visibility, audience: audience,
      cycle: '', opens: '', closes: '', lastVerified: '', fallback: FALLBACK };
    for (var k in extra || {}) r[k] = extra[k];
    return r;
  }
  var G = 'https://docs.google.com/forms/d/e/';
  var LIST = [
    f('F01', 'Little Notes subscription', 'newsletter', 'pending', 'public', 'Anyone'),
    f('F02', 'Little Notes unsubscribe', 'newsletter', 'open', 'public', 'Subscribers', { responderUrl: 'https://forms.gle/Xca2sJb6Gazx46s99', lastVerified: '2026-12-29' }),
    f('F03', 'Volunteer application 2027', 'recruitment', 'open', 'public', 'New volunteers', { responderUrl: G + '1FAIpQLSdiPEX7XwlWIpG_FYBBIHM20vicUaKZ1jygas5PjYY9mHpkZA/viewform', cycle: '2027', lastVerified: '2026-12-30' }),
    f('F04', 'Campaign and event registration', 'campaign', 'pending', 'public', 'Volunteers'),
    f('F05-A', 'Art submission', 'submission', 'open', 'members', 'Eligible volunteers, approved activities', { lastVerified: '2026-12-30' }),
    f('F05-B', 'Writing submission', 'submission', 'open', 'members', 'Eligible volunteers, approved activities', { lastVerified: '2026-12-30' }),
    f('F05-C', 'Craft submission', 'submission', 'open', 'members', 'Eligible volunteers, approved activities', { lastVerified: '2026-12-30' }),
    f('F05-D', 'Digital submission', 'submission', 'open', 'members', 'Eligible volunteers, approved activities', { lastVerified: '2026-12-30' }),
    f('F06', 'Volunteer service hours claim', 'hours', 'open', 'members', 'Volunteers with approved contributions', { lastVerified: '2026-12-30' }),
    f('F07', 'Partnership and collaboration', 'partnership', 'pending', 'public', 'Organisations'),
    f('F08', 'General enquiries', 'enquiry', 'pending', 'public', 'Anyone'),
    f('F09', 'Certificate and service record request', 'hours', 'pending', 'members', 'Volunteers'),
    f('F10', 'Volunteer experience feedback', 'feedback', 'pending', 'members', 'Volunteers'),
    f('F11', 'Volunteer onboarding and registration', 'onboarding', 'pending', 'members', 'Accepted volunteers'),
    f('F12', 'EXCO application 2027', 'recruitment', 'open', 'public', 'EXCO applicants', { responderUrl: G + '1FAIpQLScvpXHpOe6jsw-y1-wgHoI8w6CeIk08dmaKZmQe6_sgZIk9tA/viewform', cycle: '2027', lastVerified: '2026-12-30' }),
    f('F13', 'Guardian consent', 'consent', 'pending', 'members', 'Parents and guardians'),
    f('F14', 'Gallery publication consent', 'consent', 'pending', 'members', 'Contributors'),
    f('F15', 'Chapter organiser application', 'recruitment', 'pending', 'public', 'Chapter organisers'),
    f('F16', 'Creative Fellowship application', 'fellowship', 'pending', 'public', 'Fellowship applicants', { cycle: 'Cohort 01, Spring 2027', opens: '2027-01-04', closes: '2027-01-31' }),
    f('F17', 'Sponsorship enquiries', 'partnership', 'pending', 'public', 'Sponsors')
  ];
  function get(id) { for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return LIST[i]; return null; }
  // The responder address, only when the form is open and public.
  function url(id) { var r = get(id); return r && r.status === 'open' && r.visibility === 'public' ? r.responderUrl : ''; }
  function mail(subject) { return 'mailto:' + FALLBACK + '?subject=' + encodeURIComponent(subject); }
  // For buttons: the form, or an email to us when there is no public form.
  function link(id) { var r = get(id); return url(id) || mail(r ? r.name : 'Hello'); }
  w.TLLC_FORMS = { list: LIST, get: get, url: url, link: link, mail: mail };
})(window);
