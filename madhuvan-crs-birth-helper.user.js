// ==UserScript==
// @name         Madhuvan CRS Birth Helper
// @namespace    madhuvan.crs.birth
// @version      1.3.1
// @description  Type once from the 4-page birth registration form, page by page; it fills the CRS "Report Birth" form. It never saves, submits or logs in.
// @match        https://dc.crsorgi.gov.in/crs/*
// @homepageURL  https://github.com/coolboss/crs-birth-helper
// @updateURL    https://raw.githubusercontent.com/coolboss/crs-birth-helper/main/madhuvan-crs-birth-helper.user.js
// @downloadURL  https://raw.githubusercontent.com/coolboss/crs-birth-helper/main/madhuvan-crs-birth-helper.user.js
// @run-at       document-idle
// @noframes
// @grant        none
// ==/UserScript==

/* Privacy: details stay in this page's memory only. Nothing is stored and nothing is sent anywhere by this helper.
   Safety : it never presses Save as Draft, Next, Back or Confirm. */

(function () {
  'use strict';
  if (window.__mdvCrsBirth) return;
  window.__mdvCrsBirth = true;

  var EDU = ['Pre-Primary', 'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 12', 'ITI', 'Diploma/Certificate', 'Bachelor/Undergraduate', 'PG Diploma', 'Master/Post Graduate', 'M.Phil', 'Doctorate & above', 'Literate without formal education', 'Illiterate', 'Not Known'];
  var OCC = ['Non worker', 'PrivateEmployee (Other than Domestic Helper)', 'Government Employee', 'Single/Family Worker/Self Employed', 'Employer', 'Cultivator', 'Agriculture Labourer', 'Daily wages Earner(Other than Agriculture Labourer)', 'Domestic Helper', 'Not Known'];
  var REL = ['Hindu', 'Muslim', 'Christian', 'Sikh', 'Budhist', 'Jain', 'Other', 'not known'];
  /* [wording on the paper form, value on the portal], in the paper's order */
  var P_EDU = [['1', 'Class 1'], ['2', 'Class 2'], ['3', 'Class 3'], ['4', 'Class 4'], ['5', 'Class 5'], ['6', 'Class 6'], ['7', 'Class 7'], ['8', 'Class 8'], ['9', 'Class 9'], ['10', 'Class 10'], ['11 (portal has no 11, so 10)', 'Class 10'], ['12', 'Class 12'], ['ITI', 'ITI'], ['Diploma, certificate', 'Diploma/Certificate'], ['Graduate', 'Bachelor/Undergraduate'], ['PG diploma', 'PG Diploma'], ['Post graduate', 'Master/Post Graduate'], ['M.Phil', 'M.Phil'], ['Ph.D. or above', 'Doctorate & above'], ['Literate, no school', 'Literate without formal education'], ['Not literate', 'Illiterate'], ['Pre-primary', 'Pre-Primary'], ['Unknown', 'Not Known']];
  var P_REL = [['Hindu', 'Hindu'], ['Muslim', 'Muslim'], ['Christian', 'Christian'], ['Sikh', 'Sikh'], ['Buddhist', 'Budhist'], ['Jain', 'Jain'], ['Other', 'Other'], ['Unknown', 'not known']];
  var P_OCC = [['Private job', 'PrivateEmployee (Other than Domestic Helper)'], ['Government job', 'Government Employee'], ['Own business', 'Single/Family Worker/Self Employed'], ['Employer, has paid staff', 'Employer'], ['Farmer', 'Cultivator'], ['Farm labourer', 'Agriculture Labourer'], ['Daily wages', 'Daily wages Earner(Other than Agriculture Labourer)'], ['Domestic helper', 'Domestic Helper'], ['Housewife, no job', 'Non worker'], ['Unknown', 'Not Known']];
  var SEX = ['Male', 'Female', 'Transgender Person'];
  var DEL = ['Normal', 'Caesarean', 'Forceps/Vacuum'];
  var DIST = 'Ahmedabad,Amreli,Anand,Arvalli,Banas Kantha,Bharuch,Bhavnagar,Botad,Chhotaudepur,Dahod,Dangs,Devbhumi Dwarka,Gandhinagar,Gir Somnath,Jamnagar,Junagadh,Kachchh,Kheda,Mahesana,Mahisagar,Morbi,Narmada,Navsari,Panch Mahals,Patan,Porbandar,Rajkot,Sabar kantha,Surat,Surendranagar,Tapi,Vadodara,Valsad,Vav-Tharad'.split(',');
  var WARD = 'Adarshnagar,Akota,Atladara,Atladara UCHC,Bapod,Bhayli,Bill,Chhani,Chhani UCHC,Danteshwar,Diwalipura,Ektanagar,Fateganj,Fatepura,Gajarawadi,Gokulnagar,Gorwa,Gotri,Harni,Kapurai,Khodiyarnagar,Kishanwadi,Kishanwadi UCHC,Makarpura,Maneja,Manjalpur,Manjalpur UCHC,Mujmahuda,Navapura,Navayard,Navi Dharti,Panigate,Ramdevnagar,Sama,Sawad,Shiyabag,Subhanpura,Sudamapuri,Tandalja,Tarsali,Undera,Vadsar,Warsiya,Yamunamil'.split(',');
  var SUBS = 'Dabhoi,Desar,Karjan,Padra,Savli,Sinor,Vadodara,Vaghodia'.split(',');
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  /* ---------- pure functions (also used by the tests) ---------- */
  function norm(s) { return String(s || '').split(' / ')[0].toLowerCase().replace(/[^a-z0-9]/g, ''); }

  function parseDate(s) {
    s = String(s || '').trim();
    var d, m, y, a = s.match(/^(\d{1,2})[\/.\- ](\d{1,2})[\/.\- ](\d{2}|\d{4})$/);
    if (a) { d = +a[1]; m = +a[2]; y = +a[3]; }
    else {
      var n = s.replace(/\D/g, '');
      if (n !== s || (n.length !== 6 && n.length !== 8)) return null;
      d = +n.slice(0, 2); m = +n.slice(2, 4); y = +n.slice(4);
    }
    if (y < 100) y += 2000;
    var t = new Date(y, m - 1, d);
    return (t.getFullYear() === y && t.getMonth() === m - 1 && t.getDate() === d) ? t : null;
  }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function dmy(t) { return two(t.getDate()) + '/' + two(t.getMonth() + 1) + '/' + t.getFullYear(); }

  /* 2235 or 10:35 pm -> "10:35 PM" */
  function parseTime(s) {
    s = String(s || '').trim();
    if (!s) return '';
    var a = s.match(/^(\d{1,2})[:. ]?(\d{2})\s*([ap])?\.?\s*m?\.?$/i);
    if (!a) return null;
    var h = +a[1], m = +a[2], p = a[3] ? a[3].toLowerCase() : '';
    if (m > 59 || h > 23 || (p && (h > 12 || h < 1))) return null;
    if (p === 'p' && h < 12) h += 12;
    if (p === 'a' && h === 12) h = 0;
    return (h % 12 || 12) + ':' + two(m) + ' ' + (h < 12 ? 'AM' : 'PM');
  }
  function timeNeedsAmPm(s) {
    var a = String(s || '').trim().match(/^(\d{1,2})[:. ]?(\d{2})$/);
    return !!(a && +a[1] >= 1 && +a[1] <= 12);
  }

  function aadhaarOk(s) {
    if (!/^[2-9]\d{11}$/.test(s)) return false;
    var d = [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 0, 6, 7, 8, 9, 5], [2, 3, 4, 0, 1, 7, 8, 9, 5, 6], [3, 4, 0, 1, 2, 8, 9, 5, 6, 7], [4, 0, 1, 2, 3, 9, 5, 6, 7, 8], [5, 9, 8, 7, 6, 0, 4, 3, 2, 1], [6, 5, 9, 8, 7, 1, 0, 4, 3, 2], [7, 6, 5, 9, 8, 2, 1, 0, 4, 3], [8, 7, 6, 5, 9, 3, 2, 1, 0, 4], [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]];
    var p = [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 5, 7, 6, 2, 8, 3, 0, 9, 4], [5, 8, 0, 3, 7, 9, 6, 1, 4, 2], [8, 9, 1, 6, 0, 4, 3, 5, 2, 7], [9, 4, 5, 3, 1, 2, 6, 8, 7, 0], [4, 2, 8, 6, 5, 7, 3, 9, 0, 1], [2, 7, 9, 3, 8, 0, 6, 4, 1, 5], [7, 0, 4, 6, 9, 1, 3, 2, 5, 8]];
    var c = 0, r = s.split('').reverse();
    for (var i = 0; i < 12; i++) c = d[c][p[i % 8][+r[i]]];
    return c === 0;
  }

  function weightKg(s) {
    s = String(s || '').trim().replace(/\s*(kg|gm|g)s?\.?$/i, '');
    if (!/^\d+(\.\d+)?$/.test(s)) return null;
    var n = +s;
    if (n > 100) n = n / 1000;
    return n;
  }

  function mapEdu(s) {
    var t = String(s || '').toLowerCase().trim();
    if (!t) return '';
    var hit = EDU.filter(function (o) { return norm(o) === norm(t); })[0];
    if (hit) return hit;
    if (/ph\.?\s?d|doctorate/.test(t)) return 'Doctorate & above';
    if (/m\.?\s?phil/.test(t)) return 'M.Phil';
    if (/pg dip|post.?graduate dip/.test(t)) return 'PG Diploma';
    if (/post|master|^m\.?\s?(a|com|sc|tech|ba|ca|e)\b/.test(t)) return 'Master/Post Graduate';
    if (/bachelor|graduat|degree|^b\.?\s?(a|com|sc|tech|ba|ca|e|ed)\b/.test(t)) return 'Bachelor/Undergraduate';
    if (/\biti\b/.test(t)) return 'ITI';
    if (/diploma/.test(t)) return 'Diploma/Certificate';
    if (/illiterate|no school/.test(t)) return 'Illiterate';
    var n = t.match(/^(?:class|std\.?|standard)?\s*(\d{1,2})(?:th|st|nd|rd)?(?:\s*(?:pass|std|class|standard))?$/);
    if (n && EDU.indexOf('Class ' + n[1]) >= 0) return 'Class ' + n[1];
    return '';
  }
  function mapOcc(s) {
    var t = String(s || '').toLowerCase().trim();
    if (!t) return '';
    var hit = OCC.filter(function (o) { return norm(o) === norm(t); })[0];
    if (hit) return hit;
    if (/house ?wife|home ?maker|^nil$|^none$|not working|house ?work/.test(t)) return 'Non worker';
    if (/gov/.test(t)) return 'Government Employee';
    if (/private|pvt/.test(t)) return 'PrivateEmployee (Other than Domestic Helper)';
    if (/business|self|shop|trade/.test(t)) return 'Single/Family Worker/Self Employed';
    if (/farmer|farming/.test(t)) return 'Cultivator';
    return '';
  }
  function mapRel(s) {
    var t = String(s || '').toLowerCase();
    if (!t.trim()) return '';
    if (/hindu/.test(t)) return 'Hindu';
    if (/muslim|islam/.test(t)) return 'Muslim';
    if (/christ/.test(t)) return 'Christian';
    if (/sikh/.test(t)) return 'Sikh';
    if (/budd?h/.test(t)) return 'Budhist';
    if (/jain/.test(t)) return 'Jain';
    return 'Other';
  }

  function splitName(s) {
    var a = String(s || '').trim().replace(/\s+/g, ' ').toUpperCase().split(' ').filter(Boolean);
    if (!a.length) return ['', '', ''];
    if (a.length === 1) return [a[0], '', ''];
    return [a[0], a.slice(1, -1).join(' '), a[a.length - 1]];
  }

  /* "House 5, Shanti Flats, Gotri, Ward 9, Vadodara, Vadodara, Vadodara, Gujarat, PIN 390021" */
  function splitAddress(s) {
    var o = { house: '', loc: '', ward: '', town: '', sub: '', dist: '', state: '', pin: '' };
    var a = String(s || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
    if (!a.length) return o;
    var m = a[a.length - 1].match(/^PIN\s*(\d+)$/i);
    if (m) { o.pin = m[1]; a.pop(); }
    var h = a.length && a[0].match(/^(?:House|મકાન નં\.?)\s+(.*)$/i);
    if (h) { o.house = h[1]; a.shift(); }
    var w = -1;
    a.forEach(function (x, i) { if (/^(Ward|વોર્ડ)\s+/i.test(x)) w = i; });
    var tail;
    if (w >= 0) { o.ward = a[w].replace(/^(Ward|વોર્ડ)\s+/i, ''); o.loc = a.slice(0, w).join(', '); tail = a.slice(w + 1); }
    else { var k = Math.max(0, a.length - 4); o.loc = a.slice(0, k).join(', '); tail = a.slice(k); }
    if (tail.length === 4) { o.town = tail[0]; o.sub = tail[1]; o.dist = tail[2]; o.state = tail[3]; }
    else if (tail.length) { o.town = tail[0]; o.state = tail.length > 1 ? tail[tail.length - 1] : ''; o.dist = tail.length > 2 ? tail[tail.length - 2] : ''; }
    return o;
  }

  function parseMessage(text) {
    var L = String(text || '').replace(/\r/g, '').split('\n').map(function (x) { return x.replace(/^[\s>*_]+/, '').trim(); });
    var sec = '', o = { m: {}, f: {}, notes: [] };
    function val(l) { return l.slice(l.indexOf(':') + 1).trim(); }
    L.forEach(function (l) {
      if (!l) return;
      if (/^MOTHER\b/.test(l) && l.indexOf(':') < 0) { sec = 'm'; return; }
      if (/^FATHER\b/.test(l) && l.indexOf(':') < 0) { sec = 'f'; return; }
      if (/^CHILD NAME/.test(l)) { sec = ''; o.child = /not decided/i.test(val(l)) ? '' : val(l); o.childKnown = true; return; }
      if (/^ADDRESS AT TIME OF BIRTH/.test(l)) { sec = 'a1'; return; }
      if (/^PERMANENT ADDRESS/.test(l)) { sec = 'a2'; return; }
      if (/^USUAL RESIDENCE/.test(l)) { sec = 'res'; return; }
      if (/^DOCUMENTS/.test(l)) { sec = 'doc'; return; }
      if (sec === 'm' || sec === 'f') {
        var p = o[sec];
        if (/^Name:/i.test(l)) p.name = val(l);
        else if (/^Aadhaar:/i.test(l)) p.aadhaar = val(l).replace(/\D/g, '');
        else if (/^Mobile:/i.test(l)) p.mobile = val(l).replace(/\D/g, '').slice(-10);
        else if (/^Email:/i.test(l)) p.email = val(l);
        else if (/^Religion:/i.test(l)) p.religion = val(l);
        else if (/^Education:/i.test(l)) p.edu = val(l);
        else if (/^Occupation:/i.test(l)) p.occ = val(l);
        else if (/^Age at marriage:/i.test(l)) {
          var g = l.match(/marriage:\s*(\d+)/i), n = l.match(/age now:\s*(\d+)/i);
          p.agemar = g ? g[1] : ''; p.agenow = n ? n[1] : '';
        } else if (/^Living children/i.test(l)) p.prev = val(l).replace(/\D/g, '');
      } else if (sec === 'a1') { o.a1 = splitAddress(l); sec = ''; }
      else if (sec === 'a2') { if (/^same/i.test(l)) o.same = true; else { o.same = false; o.a2 = splitAddress(l); } sec = ''; }
      else if (sec === 'res') {
        if (/^Type:/i.test(l)) o.resType = val(l);
        else if (/^same/i.test(l)) { o.resSame = true; sec = ''; }
        else { o.resSame = false; o.res = splitAddress(l); sec = ''; }
      }
    });
    o.ok = !!(o.m.name || o.m.aadhaar);
    return o;
  }

  function lastDate(t) { return new Date(t.getFullYear(), t.getMonth(), t.getDate() + 21); }
  function guOk(s) { return /^[\u0A80-\u0AFF\u200C\u200D0-9 .,\-\/()]+$/.test(s); }
  /* the portal's building box takes 20 letters; a longer society name goes in front of the locality */
  function building(b, l) { b = (b || '').trim(); l = (l || '').trim(); return b.length > 20 ? ['', b + (l ? ', ' + l : '')] : [b, l]; }

  /* the message made by the speaking form page */
  var LINES = [['Father', 'f', 'name'], ['Father mobile', 'fmo'], ['Father e-mail', 'fem'], ['Mother', 'm', 'name'], ['Mother mobile', 'mmo'], ['Mother e-mail', 'mem'], ['Child', 'c', 'name'],
    ['6 Building', 'abldg', 'both'], ['6 Locality', 'aloc', 'both'], ['6 House', 'ahouse'], ['6 Type', 'atype'], ['6 Place', 'atown', 'both'], ['6 Taluka', 'asub', 'both'], ['6 District', 'adist', 'both'], ['6 State', 'astate', 'both'], ['6 PIN', 'apin'], ['6 Ward', 'award'],
    ['7 Permanent', 'same'],
    ['7 Building', 'pbldg', 'both'], ['7 Locality', 'ploc', 'both'], ['7 House', 'phouse'], ['7 Type', 'ptype'], ['7 Place', 'ptown', 'both'], ['7 Taluka', 'psub', 'both'], ['7 District', 'pdist', 'both'], ['7 State', 'pstate', 'both'], ['7 PIN', 'ppin'], ['7 Ward', 'pward'],
    ['10 Mother lives', 'res'], ['10 Type', 'rtype'], ['10 Place', 'rtown', 'both'], ['10 Taluka', 'rsub', 'both'], ['10 District', 'rdist', 'both'], ['10 State', 'rstate', 'both'],
    ['12 Father education', 'fed'], ['13 Mother education', 'med'], ['11 Father religion', 'fre'], ['11 Mother religion', 'mre'], ['14 Father occupation', 'foc'], ['15 Mother occupation', 'moc'],
    ['16 Age at marriage', 'agemar'], ['17 Age now', 'agenow'], ['18 Children born alive', 'kids'],
    ['1 Birth date', 'dob'], ['1 Time', 'time'], ['21 Weight', 'wt'], ['22 Weeks', 'wk'], ['2 Sex', 'sex'], ['20 Delivery', 'del'], ['Indoor no', 'indoor']];
  var HEAD = 'BIRTH FORM, SPOKEN DRAFT';
  function readSpoken(t) {
    t = String(t || '');
    if (t.indexOf(HEAD) < 0) return null;
    var v = {};
    t.split(/\r?\n/).forEach(function (l) {
      var i = l.indexOf(':'); if (i < 0) return;
      var name = l.slice(0, i).replace(/^[\s>*_]+/, '').trim(), val = l.slice(i + 1).trim();
      var L = LINES.filter(function (x) { return x[0] === name; })[0]; if (!L || !val) return;
      var k = L[1], p = val.split(' = ');
      if (L[2] === 'name') {
        if (/^not decided/.test(val)) { v.notnamed = true; return; }
        [['', p[0]], ['g', p[1]]].forEach(function (z) { if (z[1]) z[1].split('/').forEach(function (x, j) { if (j < 3 && x.trim()) v[k + (j + 1) + z[0]] = x.trim(); }); });
      } else if (k === 'same') v.same = /^same/.test(val);
      else if (L[2]) { v[k] = p[0].trim(); if (p[1]) v[k + 'g'] = p[1].trim(); }
      else v[k] = val;
    });
    return v;
  }
  /* paper wording to portal value */
  function spokenValues(t) {
    var v = readSpoken(t); if (!v) return null;
    function via(list, x) { var h = list.filter(function (p) { return p[0] === x || p[0].indexOf(x + ' (') === 0; })[0]; return h ? h[1] : ''; }
    ['f', 'm'].forEach(function (w) { v[w + 'ed'] = via(P_EDU, v[w + 'ed']); v[w + 're'] = via(P_REL, v[w + 're']); v[w + 'oc'] = via(P_OCC, v[w + 'oc']); });
    if (v.sex === 'Transgender') v.sex = 'Transgender Person';
    if (v.del) v.del = v.del.replace(' / ', '/');
    return v;
  }

  /* B-28 typed or heard in English letters -> બી-28, so the Gujarati box takes it */
  var LETTERS = { A: 'એ', B: 'બી', C: 'સી', D: 'ડી', E: 'ઈ', F: 'એફ', G: 'જી', H: 'એચ', I: 'આઈ', J: 'જે', K: 'કે', L: 'એલ', M: 'એમ', N: 'એન', O: 'ઓ', P: 'પી', Q: 'ક્યુ', R: 'આર', S: 'એસ', T: 'ટી', U: 'યુ', V: 'વી', W: 'ડબલ્યુ', X: 'એક્સ', Y: 'વાય', Z: 'ઝેડ' };
  function guFix(t) { return String(t || '').trim().replace(/(^|[\s,\-\/(])([A-Za-z])(?=\d|[\s,\-\/)]|$)/g, function (m, a, b) { return a + LETTERS[b.toUpperCase()]; }).replace(/([\u0A80-\u0AFF])\s?(\d)/g, function (m, a, b, i, all) { return /(^|[\s,\/(])(એ|બી|સી|ડી|ઈ|એફ|જી|એચ|આઈ|જે|કે|એલ|એમ|એન|ઓ|પી|ક્યુ|આર|એસ|ટી|યુ|વી|ડબલ્યુ|એક્સ|વાય|ઝેડ)$/.test(all.slice(0, i + 1)) ? a + '-' + b : m; }); }

  /* returns list of {f: field key, t: text, hard: must be fixed} */
  function check(v, today) {
    var out = [];
    function add(f, t, hard) { out.push({ f: f, t: t, hard: !!hard }); }
    function names(k, who) {
      ['1', '2', '3'].forEach(function (i) {
        var s = (v[k + i] || '').trim();
        if (!s) return;
        if (/[^A-Za-z .'\-]/.test(s)) add(k + i, who + ': only English letters in this name', true);
        else if (/\./.test(s) || s.split(/\s+/).some(function (x) { return x.length === 1; })) add(k + i, who + ': "' + s + '" looks like initials. Write the full name');
      });
    }
    var d = parseDate(v.dob);
    today = today || new Date();
    var t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (!d) add('dob', 'Birth date is missing or wrong', true);
    else {
      var days = Math.round((t0 - d) / 864e5);
      if (days < 0) add('dob', 'Birth date is in the future', true);
      else if (days > 21) add('dob', 'Birth was ' + days + ' days ago. Past 21 days needs a late fee, and past 30 days written permission');
    }
    var tm = parseTime(v.time);
    if (tm === null) add('time', 'Time is not clear. Write like 10:35 PM or 22:35', true);
    else if (v.time && timeNeedsAmPm(v.time)) add('time', 'Time: write AM or PM', true);
    if (!v.sex) add('sex', 'Choose the sex', true);
    if (!v.notdup) add('notdup', 'First make sure this birth is not already registered, then tick it', true);
    if (!v.notnamed && !(v.c1 || '').trim()) add('c1', 'Write the baby\'s name or tick "Not decided"', true);
    if (!v.notnamed) names('c', 'Baby');
    if (!(v.m1 || '').trim()) add('m1', 'Mother\'s first name is missing', true);
    else if (!(v.m3 || '').trim()) add('m3', 'Mother\'s surname is missing. The portal needs it', true);
    names('m', 'Mother'); names('f', 'Father');
    [['m1g', 'Mother'], ['m2g', 'Mother'], ['m3g', 'Mother'], ['f1g', 'Father'], ['f2g', 'Father'], ['f3g', 'Father'], ['c1g', 'Baby'], ['c2g', 'Baby'], ['c3g', 'Baby'], ['abldgg', 'Address'], ['alocg', 'Address'], ['pbldgg', 'Permanent address'], ['plocg', 'Permanent address']].forEach(function (x) {
      if (v[x[0]] && !guOk(guFix(v[x[0]]))) add(x[0], x[1] + ': this Gujarati box has English words. It will be left to the portal\'s own Gujarati');
    });
    /* Gujarati is optional here: a blank box keeps the portal's own Gujarati */
    if (!(v.f1 || '').trim()) add('f1', 'Father\'s name is blank. Leave it blank only if the mother has not given it');
    else if (!(v.f3 || '').trim()) add('f3', 'Father\'s surname is blank. Please check');
    [['maa', 'Mother\'s Aadhaar'], ['faa', 'Father\'s Aadhaar']].forEach(function (x) {
      var s = (v[x[0]] || '').replace(/\D/g, '');
      if (!s) add(x[0], x[1] + ' is blank');
      else if (!aadhaarOk(s)) add(x[0], x[1] + ' has a wrong digit. Check the card', true);
    });
    if (v.maa && (v.maa || '').replace(/\D/g, '') === (v.faa || '').replace(/\D/g, '')) add('faa', 'Mother and father have the same Aadhaar number', true);
    [['mmo', 'Mother\'s mobile'], ['fmo', 'Father\'s mobile']].forEach(function (x) {
      var s = (v[x[0]] || '').replace(/\D/g, '');
      if (s && !/^[6-9]\d{9}$/.test(s)) add(x[0], x[1] + ' must be 10 digits', true);
    });
    if (!v.mmo && !v.fmo) add('mmo', 'No mobile number. Parents will not get the CRS message');
    [['mem', 'Mother\'s e-mail'], ['fem', 'Father\'s e-mail']].forEach(function (x) {
      if (v[x[0]] && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v[x[0]])) add(x[0], x[1] + ' is not correct', true);
    });
    var sets = [['a', 'Address']];
    if (!v.same) sets.push(['p', 'Permanent address']);
    sets.forEach(function (x) {
      if (!v[x[0] + 'state'] || !v[x[0] + 'dist'] || !v[x[0] + 'town']) add(x[0] + 'town', x[1] + ': state, district and town are needed', true);
      if (!v[x[0] + 'house'] && !v[x[0] + 'loc'] && !v[x[0] + 'bldg']) add(x[0] + 'house', x[1] + ': house, building and locality are blank');
      if (building(v[x[0] + 'bldg'], v[x[0] + 'loc'])[1].length > 100) add(x[0] + 'loc', x[1] + ': building and locality together are too long. Shorten them', true);
      if (v[x[0] + 'type'] === 'Village' && /^(vadodara|baroda)$/i.test(v[x[0] + 'town'] || '')) add(x[0] + 'town', x[1] + ': village is ticked but the name says Vadodara', true);
      if (/^(vadodara|baroda)( city)?$/i.test(v[x[0] + 'town'] || '') && v[x[0] + 'type'] !== 'Village' && !v[x[0] + 'ward']) add(x[0] + 'ward', x[1] + ': VMC ward is blank');
      if (!v[x[0] + 'pin']) add(x[0] + 'pin', x[1] + ': PIN code is blank');
      else if (!/^[1-9]\d{5}$/.test(v[x[0] + 'pin'])) add(x[0] + 'pin', x[1] + ': PIN code must be 6 digits', true);
    });
    if (!v.res) add('res', 'Choose where the mother usually lives', true);
    else if (v.res === 'r' && (!v.rstate || !v.rdist || !v.rtown)) add('rtown', 'Mother\'s usual residence is incomplete', true);
    [['mre', 'Mother\'s religion'], ['med', 'Mother\'s education'], ['moc', 'Mother\'s occupation'], ['del', 'Method of delivery']].forEach(function (x) { if (!v[x[0]]) add(x[0], x[1] + ' is needed', true); });
    var now = +v.agenow, mar = +v.agemar;
    if (!/^\d{2}$/.test(v.agenow || '')) add('agenow', 'Mother\'s age now is needed', true);
    else if (now < 18 || now > 50) add('agenow', 'Mother\'s age is ' + now + '. Please check');
    if (v.agemar && (!/^\d{1,2}$/.test(v.agemar) || (now && mar > now))) add('agemar', 'Age at marriage is more than age now', true);
    if (!/^\d{1,2}$/.test(v.kids || '') || +v.kids < 1) add('kids', 'Children born alive: count this baby too, so at least 1', true);
    else if (+v.kids > 6) add('kids', 'Children born alive is ' + v.kids + '. Please check');
    var w = weightKg(v.wt);
    if (w === null) add('wt', 'Birth weight is needed, like 2.850', true);
    else if (w < 0.3 || w > 7) add('wt', 'Birth weight ' + w + ' kg is not possible', true);
    else if (w < 1 || w > 4.8) add('wt', 'Birth weight is ' + w + ' kg. Please check');
    if (!/^\d{2}$/.test(v.wk || '') || +v.wk > 44 || +v.wk < 20) add('wk', 'Weeks of pregnancy must be 20 to 44', true);
    else if (+v.wk < 28) add('wk', 'Only ' + v.wk + ' weeks. Please check');
    return out;
  }

  var PURE = { parseDate: parseDate, dmy: dmy, parseTime: parseTime, timeNeedsAmPm: timeNeedsAmPm, aadhaarOk: aadhaarOk, lastDate: lastDate, spokenValues: spokenValues, building: building, guOk: guOk, guFix: guFix, weightKg: weightKg, mapEdu: mapEdu, mapOcc: mapOcc, mapRel: mapRel, splitName: splitName, splitAddress: splitAddress, parseMessage: parseMessage, check: check, norm: norm };
  if (window.__mdvCrsTest) { window.__mdvCrsTest(PURE); }

  /* ---------- portal side ---------- */
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function el(n) { return document.querySelector('[formcontrolname="' + n + '"]'); }
  var nativeSet = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  function fire(e, type) { e.dispatchEvent(new Event(type, { bubbles: true })); }
  function tabKey(e, type) { e.dispatchEvent(new KeyboardEvent(type, { key: 'Tab', code: 'Tab', keyCode: 9, which: 9, bubbles: true })); }
  function txt(e) { return (e ? e.textContent : '').replace(/\s+/g, ' ').trim(); }

  async function setText(n, v, translate) {
    var e = el(n);
    if (!e) return false;
    v = String(v == null ? '' : v);
    if (e.maxLength > 0 && v.length > e.maxLength) return false;
    if (e.value === v) return true;
    e.focus();
    nativeSet.call(e, v);
    fire(e, 'input');
    if (translate) { tabKey(e, 'keydown'); tabKey(e, 'keyup'); }
    fire(e, 'change'); fire(e, 'blur'); e.blur();
    await wait(60);
    /* the portal shows Aadhaar as 1234-1234-1234 */
    var strip = /Aadhar$/.test(n) ? /[\s-]/g : /\s/g;
    return !!el(n) && el(n).value.replace(strip, '') === v.replace(strip, '');
  }

  function closeOverlay() {
    var b = document.querySelectorAll('.cdk-overlay-backdrop');
    if (b.length) b[b.length - 1].click();
  }
  var ALIAS = { waghodia: 'vaghodia', waghodiya: 'vaghodia', vaghodiya: 'vaghodia', dabhoiya: 'dabhoi', mehsana: 'mahesana', kutch: 'kachchh', banaskantha: 'banaskantha', chhotaudepur: 'chhotaudepur', chotaudepur: 'chhotaudepur', panchmahal: 'panchmahals' };
  function findOption(opts, want) {
    var w = norm(want); w = ALIAS[w] || w;
    var names = opts.map(function (o) { return norm(o.textContent); });
    function only(fn) { var h = opts.filter(function (o, i) { return names[i] && fn(names[i]); }); return h.length === 1 ? h[0] : null; }
    var i = names.indexOf(w);
    if (i >= 0) return opts[i];
    return w.length > 3 ? only(function (n) { return n.indexOf(w) === 0; }) : null;
  }
  async function pick(n, want, tries) {
    if (!want) return false;
    tries = tries || 16;
    for (var i = 0; i < tries; i++) {
      var s = el(n);
      if (s && s.getAttribute('aria-disabled') !== 'true') {
        (s.querySelector('.mat-select-trigger') || s).click();
        await wait(300);
        var o = Array.prototype.slice.call(document.querySelectorAll('.cdk-overlay-container mat-option'));
        var h = findOption(o, want);
        if (h) {
          var label = norm(h.textContent);
          h.click();
          await wait(350);
          return norm(txt(el(n).querySelector('.mat-select-value') || el(n))).indexOf(label) === 0;
        }
        closeOverlay();
        await wait(250);
        if (o.length > 1) return false;
      }
      await wait(600);
    }
    return false;
  }

  async function pickDate(n, t) {
    var e = el(n);
    if (!e) return false;
    if (e.value === dmy(t)) return true;
    var f = e.closest('mat-form-field');
    var b = f && f.querySelector('mat-datepicker-toggle button');
    if (!b) return false;
    b.click();
    await wait(500);
    var want = t.getDate() + ' ' + MON[t.getMonth()] + ' ' + t.getFullYear();
    for (var i = 0; i < 30; i++) {
      var c = Array.prototype.slice.call(document.querySelectorAll('.mat-calendar-body-cell'));
      var hit = c.filter(function (x) { return x.getAttribute('aria-label') === want; })[0];
      if (hit) {
        if (hit.getAttribute('aria-disabled') === 'true') break;
        hit.click();
        await wait(700);
        return el(n).value === dmy(t);
      }
      var a = c.length && (c[0].getAttribute('aria-label') || '').split(' ');
      if (!a || a.length < 3) break;
      var shown = new Date(+a[2], MON.indexOf(a[1]), 1);
      var go = document.querySelector(shown > t ? '.mat-calendar-previous-button' : '.mat-calendar-next-button');
      if (!go || go.disabled) break;
      go.click();
      await wait(250);
    }
    closeOverlay();
    await wait(300);
    return false;
  }

  async function fillPlace(pre, a, res) {
    var bad = [], N = res ? { t: 'RMPtown_village' } : { t: pre + 'village_town' };
    if (!await pick(pre + 'state', a.state)) return ['State'];
    if (!await pick(pre + 'district', a.dist)) return ['District', 'Taluka', 'Town'];
    var sub = a.sub || a.dist;
    if (!await pick(pre + 'subdistrict', /^vadodara/i.test(sub) ? 'Vadodara' : sub)) return ['Taluka', 'Town'];
    if (!await pick(N.t, a.type || 'Town')) return ['Town or village'];
    var town = /^(vadodara|baroda)( city)?$/i.test(a.town.trim()) && (a.type || 'Town') === 'Town' ? 'Vadodara Municipal Corporation' : a.town;
    if (!await pick(pre + 'village', town)) return ['Town / village name'];
    await wait(900);
    var ward = document.querySelector('mat-select[formcontrolname^="' + pre + 'ward"]');
    if (ward && a.ward && !await pick(ward.getAttribute('formcontrolname'), a.ward)) bad.push('Ward');
    return bad;
  }

  /* fills the page. Returns {done: n, hand: [text]} */
  async function fillPortal(v, say) {
    var done = 0, hand = [];
    function mark(ok, name) { if (ok) done++; else hand.push(name); }
    async function text(n, val, name, tr) { if (val) mark(await setText(n, val, tr), name); }
    var up = function (s) { return (s || '').trim().replace(/\s+/g, ' ').toUpperCase(); };
    var dob = parseDate(v.dob);

    say('Birth details');
    mark(await pickDate('gdob', dob), 'Date of birth');
    mark(await pickDate('confirmdob', dob), 'Confirm date of birth');
    if (v.time) {
      var t = el('gtob'), tv = parseTime(v.time);
      if (t) { nativeSet.call(t, tv); fire(t, 'input'); fire(t, 'change'); await wait(250); }
      mark(t && t.value.replace(/^0/, '').toUpperCase() === tv, 'Time of birth');
    }
    mark(await pick('ggender', v.sex), 'Sex');
    var gone = !el('BDPfirstname');
    if (!!v.notnamed !== gone) {
      var cb = Array.prototype.slice.call(document.querySelectorAll('mat-checkbox')).filter(function (c) { return /Child not named/i.test(c.textContent); })[0];
      if (cb) { cb.querySelector('input').click(); await wait(600); }
    }
    if (v.notnamed) mark(!el('BDPfirstname'), 'Tick "Child not named"');
    else {
      await text('BDPfirstname', up(v.c1), 'Baby first name', true);
      await text('BDPmiddlename', up(v.c2), 'Baby middle name', true);
      await text('BDPlastname', up(v.c3), 'Baby surname', true);
      await text('BDPconfirmfirstname', up(v.c1), 'Confirm baby first name');
      await text('BDPconfirmmiddlename', up(v.c2), 'Confirm baby middle name');
      await text('BDPconfirmlastname', up(v.c3), 'Confirm baby surname');
    }

    say('Parents');
    var who = [['FIP', 'FIDAadhar', 'f', 'Father'], ['MIP', 'MIDAadhar', 'm', 'Mother']];
    for (var i = 0; i < 2; i++) {
      var w = who[i];
      await text(w[0] + 'firstname', up(v[w[2] + '1']), w[3] + ' first name', true);
      await text(w[0] + 'middlename', up(v[w[2] + '2']), w[3] + ' middle name', true);
      await text(w[0] + 'lastname', up(v[w[2] + '3']), w[3] + ' surname', true);
      await text(w[0] + 'mobile', (v[w[2] + 'mo'] || '').replace(/\D/g, ''), w[3] + ' mobile');
      await text(w[0] + 'email', (v[w[2] + 'em'] || '').trim(), w[3] + ' e-mail');
      await text(w[1], (v[w[2] + 'aa'] || '').replace(/\D/g, ''), w[3] + ' Aadhaar');
    }

    say('Address');
    function place(k) { return { state: v[k + 'state'], dist: v[k + 'dist'], sub: v[k + 'sub'], type: v[k + 'type'], town: v[k + 'town'] || '', ward: v[k + 'ward'] }; }
    async function address(pre, k, label) {
      (await fillPlace(pre, place(k))).forEach(function (x) { hand.push(label + ': ' + x); });
      await text(pre + 'pin', v[k + 'pin'], label + ': PIN');
      var bl = building(v[k + 'bldg'], v[k + 'loc']);
      await text(pre + 'buildingno', bl[0], label + ': building', true);
      await text(pre + 'houseno', (v[k + 'house'] || '').trim(), label + ': house no.', true);
      await text(pre + 'locality', bl[1], label + ': locality', true);
    }
    await address('CAPP', 'a', 'Address');
    var r = document.querySelector('mat-radio-group[formcontrolname="PAPPsameascurent"] input[value="' + (v.same ? '1' : '0') + '"]');
    if (r) { r.click(); await wait(700); }
    mark(r && r.checked, 'Permanent address same: ' + (v.same ? 'Yes' : 'No'));
    if (!v.same) { say('Permanent address'); await address('PAPP', 'p', 'Permanent address'); }

    say('Family and delivery');
    (await fillPlace('RMP', place(v.res === 'p' && v.same ? 'a' : v.res), true)).forEach(function (x) { hand.push('Mother\'s residence: ' + x); });
    var sel = [['FMPfathersreligion', v.fre, 'Father\'s religion'], ['FMPfatherseducation', v.fed, 'Father\'s education'], ['FMPfathersoccupation', v.foc, 'Father\'s occupation'], ['FMPmotherreligion', v.mre, 'Mother\'s religion'], ['FMPmotherseducation', v.med, 'Mother\'s education'], ['FMPmotheroccupation', v.moc, 'Mother\'s occupation'], ['RMPtypeattentiondelivery', 'Institutional - Private or Non-Government', 'Type of attention'], ['RMPtypedelivery', v.del, 'Method of delivery']];
    for (i = 0; i < sel.length; i++) if (sel[i][1]) mark(await pick(sel[i][0], sel[i][1], 6), sel[i][2]);
    await text('RMPmothermarriageage', v.agemar, 'Age at marriage');
    await text('RMPmotherage', v.agenow, 'Mother\'s age now');
    await text('RMPnochildren', v.kids, 'Children born alive');
    await text('RMPbirthweight', weightKg(v.wt).toFixed(3), 'Birth weight');
    await text('RMPpregnancy', v.wk, 'Weeks');

    say('Gujarati names');
    await wait(2500);
    /* what the parents wrote replaces what the portal guessed */
    async function guj(n, val, name) { val = guFix(val); if (val && guOk(val)) mark(await setText(n, val), name + ' in Gujarati'); }
    var gn = [['MIS', 'm', 'Mother'], ['FIS', 'f', 'Father']];
    if (!v.notnamed) gn.push(['BDS', 'c', 'Baby']);
    for (i = 0; i < gn.length; i++) {
      await guj(gn[i][0] + 'firstname', v[gn[i][1] + '1g'], gn[i][2] + ' first name');
      await guj(gn[i][0] + 'middlename', v[gn[i][1] + '2g'], gn[i][2] + ' middle name');
      await guj(gn[i][0] + 'lastname', v[gn[i][1] + '3g'], gn[i][2] + ' surname');
    }
    var ga = [['CAPS', 'a', 'Address']];
    if (!v.same) ga.push(['PAPS', 'p', 'Permanent address']);
    for (i = 0; i < ga.length; i++) {
      var k = ga[i][1], moved = building(v[k + 'bldg'], v[k + 'loc'])[0] !== (v[k + 'bldg'] || '').trim();
      if (!moved) await guj(ga[i][0] + 'buildingno', v[k + 'bldgg'], ga[i][2] + ': building');
      await guj(ga[i][0] + 'locality', (moved ? [v[k + 'bldgg'], v[k + 'locg']].filter(Boolean).join(', ') : v[k + 'locg']), ga[i][2] + ': locality');
    }
    function shown(pre, a) { return a.map(function (x) { var e = el(pre + x); return e ? e.value.trim() : ''; }).filter(Boolean).join(' '); }
    var NM = ['firstname', 'middlename', 'lastname'], AD = ['houseno', 'buildingno', 'locality'];
    var read = [['Father', shown('FIS', NM)], ['Mother', shown('MIS', NM)], ['Baby', shown('BDS', NM)], ['Address', shown('CAPS', AD)], ['Permanent', shown('PAPS', AD)]].filter(function (x) { return x[1]; });
    var gu = ['BDS', 'FIS', 'MIS', 'CAPS', 'PAPS'].some(function (g) {
      return Array.prototype.some.call(document.querySelectorAll('input[formcontrolname^="' + g + '"]'), function (s) {
        var en = el(s.getAttribute('formcontrolname').replace(/^(..)(.?)S/, '$1$2P'));
        return en && en.value && !s.value;
      });
    });
    return { done: done, hand: hand, gujarati: gu, read: read };
  }

  /* ---------- panel ---------- */
  var CSS = ':host{all:initial}*{box-sizing:border-box;font-family:"Segoe UI","Nirmala UI",Roboto,sans-serif}' +
    '.open{position:fixed;right:18px;bottom:18px;z-index:900;background:#14503c;color:#fff;border:0;border-radius:26px;padding:14px 22px;font-size:16px;font-weight:600;cursor:pointer;box-shadow:0 4px 16px #0005}' +
    '.box{position:fixed;right:0;top:0;bottom:0;width:430px;max-width:96vw;z-index:900;background:#fff;color:#1b1b1b;box-shadow:-4px 0 22px #0004;display:flex;flex-direction:column;font-size:14px}' +
    '.top{background:#14503c;color:#fff;padding:12px 16px;display:flex;align-items:center;gap:10px}.top b{font-size:16px;flex:1}' +
    '.top button{background:none;border:0;color:#fff;font-size:22px;line-height:1;cursor:pointer;width:32px;height:32px}' +
    '.tabs{display:flex;background:#e8f0ec}.tabs button{flex:1;border:0;background:none;padding:10px 2px 8px;font-size:13px;color:#14503c;cursor:pointer;border-bottom:3px solid transparent}' +
    '.tabs button.on{font-weight:700;border-color:#14503c;background:#fff}.tabs button.bad::after{content:" \\25CF";color:#c62828}' +
    '.body{flex:1;overflow:auto;padding:14px 16px 24px}.pg{display:none}.pg.on{display:block}' +
    'h4{margin:18px 0 8px;font-size:14.5px;color:#14503c}h4 i{display:inline-block;font-style:normal;background:#14503c;color:#fff;border-radius:12px;min-width:24px;padding:2px 8px;text-align:center;font-size:12.5px;margin-right:8px}.low{align-items:end}.last{margin:0;font-weight:600;color:#14503c}table{border-collapse:collapse;margin:0 0 8px;font-size:15px}td{padding:2px 10px 2px 0;vertical-align:top}h4:first-child{margin-top:0}' +
    '.row{display:grid;gap:8px;margin-bottom:8px}.c2{grid-template-columns:1fr 1fr}.c3{grid-template-columns:1fr 1fr 1fr}' +
    'label{display:block;font-size:12.5px;color:#444}input,select,textarea{width:100%;font-size:15px;padding:8px;border:1.4px solid #9aa8a1;border-radius:5px;background:#fff;color:#111;margin-top:3px}' +
    'input:focus,select:focus,textarea:focus{outline:2px solid #14503c;outline-offset:0}.up{text-transform:uppercase}.err{border-color:#c62828;background:#fff1f0}.warn{border-color:#b26a00;background:#fff8ea}' +
    '.tick{display:flex;gap:8px;align-items:center;font-size:14px;color:#1b1b1b;margin:6px 0 10px}.tick input{width:19px;height:19px;margin:0}' +
    'details{margin-bottom:14px;border-bottom:1px solid #ccd6d1;padding-bottom:10px}summary{cursor:pointer;color:#14503c;font-weight:600}.box{color-scheme:light}textarea{height:92px;font-size:13px}.was{font-size:12px;color:#8a4b00}' +
    '.foot{border-top:1px solid #ccd6d1;padding:12px 16px;background:#f6f9f7}.go{width:100%;border:0;border-radius:6px;background:#14503c;color:#fff;font-size:16px;font-weight:600;padding:12px;cursor:pointer}.go:disabled{background:#8aa398}' +
    '.sec{background:#fff;color:#14503c;border:1.4px solid #14503c;border-radius:6px;padding:9px 12px;font-size:14px;font-weight:600;cursor:pointer}' +
    '.msg{max-height:44vh;overflow:auto;margin-bottom:10px;font-size:14px;line-height:1.45}.msg p{margin:0 0 6px}.msg ul{margin:0 0 8px;padding-left:20px}.msg li{cursor:pointer}.r{color:#b71c1c}.o{color:#8a4b00}.k{color:#14503c;font-weight:600}' +
    'button:focus-visible{outline:3px solid #f0a020;outline-offset:1px}';

  function pn(n, t) { return '<h4><i>' + n + '</i>' + t + '</h4>'; }
  function opts(a, first) { return '<option value="">' + (first || 'Choose') + '</option>' + a.map(function (x) { var p = x.pop ? x : [x, x]; return '<option value="' + p[1].replace(/&/g, '&amp;') + '">' + p[0].replace(/&/g, '&amp;') + '</option>'; }).join(''); }
  function inp(k, l, more, cls) { return '<label>' + l + '<input data-k="' + k + '" autocomplete="off" class="' + (cls || '') + '" ' + (more || '') + '></label>'; }
  function sl(k, l, a, first) { return '<label>' + l + '<select data-k="' + k + '">' + opts(a, first) + '</select><span class="was" data-was="' + k + '"></span></label>'; }
  function names3(k) {
    return '<div class="row c3">' + inp(k + '1', 'First', '', 'up') + inp(k + '2', 'Middle', '', 'up') + inp(k + '3', 'Surname', '', 'up') + '</div>' +
      '<div class="row c3" data-gu>' + inp(k + '1g', 'નામ', 'lang="gu"') + inp(k + '2g', 'વચ્ચેનું નામ', 'lang="gu"') + inp(k + '3g', 'અટક', 'lang="gu"') + '</div>';
  }
  function person(k) {
    return names3(k) + '<div class="row c2">' + inp(k + 'aa', 'Aadhaar', 'inputmode="numeric" maxlength="14"') + inp(k + 'mo', 'Mobile', 'inputmode="numeric" maxlength="10"') + '</div><div class="row">' + inp(k + 'em', 'E-mail', 'maxlength="70"') + '</div>';
  }
  function placeHtml(k, full) {
    return (full ? '<div class="row c2">' + inp(k + 'bldg', 'Building, society', 'maxlength="100"') + inp(k + 'loc', 'Locality, road', 'maxlength="100"') + '</div><div class="row c2" data-gu>' + inp(k + 'bldgg', 'મકાન, સોસાયટી', 'lang="gu"') + inp(k + 'locg', 'વિસ્તાર, રોડ', 'lang="gu"') + '</div>' : '') +
      '<div class="row ' + (full ? 'c3' : 'c2') + '">' + (full ? inp(k + 'house', 'House no.', 'maxlength="50"') : '') + '<label>Town or village<select data-k="' + k + 'type"><option>Town</option><option>Village</option></select></label>' + inp(k + 'town', 'Its name') + '</div>' +
      '<div class="row c3">' + inp(k + 'sub', 'Taluka', 'list="d-sub"') + inp(k + 'dist', 'District', 'list="d-dist"') + inp(k + 'state', 'State') + '</div>' +
      '<div class="row c2">' + (full ? inp(k + 'pin', 'PIN', 'inputmode="numeric" maxlength="6"') : '') + inp(k + 'ward', 'Ward (Vadodara city only)', 'list="d-ward"') + '</div>';
  }
  function pair(k, a) { return '<div class="row c2">' + sl('f' + k, 'Father', a) + sl('m' + k, 'Mother', a) + '</div>'; }
  function dl(id, a) { return '<datalist id="' + id + '">' + a.map(function (x) { return '<option value="' + x + '">'; }).join('') + '</datalist>'; }
  var HTML = '<button class="open" type="button">Birth helper</button><div class="box" hidden role="dialog" aria-label="Birth helper">' +
    '<div class="top"><b>Birth helper</b><button type="button" data-a="hide" aria-label="Hide">&#8722;</button></div>' +
    '<div class="tabs"><button type="button" data-t="0" class="on">1 Names</button><button type="button" data-t="1">2 Address</button><button type="button" data-t="2">3 Family</button><button type="button" data-t="3">4 Hospital</button></div>' +
    '<div class="body">' + dl('d-dist', DIST) + dl('d-ward', WARD) + dl('d-sub', SUBS) +
    '<div class="pg on"><details><summary>Fill from a WhatsApp message</summary><p>Paste the whole message here: the spoken form, or the one parents send.</p><textarea data-x="paste" aria-label="WhatsApp message"></textarea><p><button type="button" class="sec" data-a="read">Read message</button></p><p class="x-read r" role="status"></p></details>' + pn(4, 'Father') + person('f') + pn(5, 'Mother') + person('m') +
    pn(3, 'Child\'s name') + '<label class="tick"><input type="checkbox" data-k="notnamed">Not decided yet</label>' + names3('c') +
    '</div>' +
    '<div class="pg">' + pn(6, 'Address when the child is born') + placeHtml('a', true) + pn(7, 'Permanent address') + '<label class="tick"><input type="checkbox" data-k="same">Same as 6</label><div data-show="same">' + placeHtml('p', true) + '</div>' +
    pn(10, 'Where does the mother usually live?') + '<div class="row"><label>Tick on the paper<select data-k="res"><option value="">Choose</option><option value="a">Address 6</option><option value="p">Address 7</option><option value="r">Elsewhere</option></select></label></div><div data-show="res" hidden>' + placeHtml('r') + '</div></div>' +
    '<div class="pg">' + pn('12, 13', 'Education') + pair('ed', P_EDU) + pn(11, 'Religion') + pair('re', P_REL) + pn('14, 15', 'Occupation') + pair('oc', P_OCC) +
    pn('16, 17, 18', 'Mother') + '<div class="row c3 low">' + inp('agemar', 'Age at first marriage', 'maxlength="2" inputmode="numeric"') + inp('agenow', 'Age at this birth', 'maxlength="2" inputmode="numeric"') + inp('kids', 'Children born alive, with this child', 'maxlength="2" inputmode="numeric"') + '</div></div>' +
    '<div class="pg">' + pn(1, 'Birth date and time') + '<div class="row c2">' + inp('dob', 'Date (day month year)', 'placeholder="22122026"') + inp('time', 'Time', 'placeholder="10:35 PM"') + '</div><p class="last" role="status"></p>' +
    pn('21, 22', 'Weight and weeks') + '<div class="row c2">' + inp('wt', 'Weight, kg', 'placeholder="2.850" inputmode="decimal"') + inp('wk', 'Weeks', 'maxlength="2" inputmode="numeric"') + '</div>' +
    pn('2, 20', 'Sex and delivery') + '<div class="row c2">' + sl('sex', 'Sex', SEX) + sl('del', 'Delivery', DEL) + '</div>' +
    '<h4>Before filling</h4><label class="tick"><input type="checkbox" data-k="notdup">Checked: not registered before</label></div>' +
    '</div><div class="foot"><div class="msg" role="status"></div><button type="button" class="go">Check and fill</button></div></div>';

  var host, root, busy = false, okWarn = '';
  function q(s) { return root.querySelector(s); }
  function qa(s) { return Array.prototype.slice.call(root.querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function field(k) { return q('[data-k="' + k + '"]'); }
  function put(k, val) { var f = field(k); if (!f) return; if (f.type === 'checkbox') f.checked = !!val; else f.value = val == null ? '' : val; }
  function values() { var o = {}; qa('[data-k]').forEach(function (f) { o[f.dataset.k] = f.type === 'checkbox' ? f.checked : f.value.trim(); }); return o; }
  function tab(i) { qa('.tabs button').forEach(function (b, j) { b.classList.toggle('on', i === j); }); qa('.pg').forEach(function (p, j) { p.classList.toggle('on', i === j); }); q('.body').scrollTop = 0; }
  function shows() {
    q('[data-show="same"]').hidden = field('same').checked;
    q('[data-show="res"]').hidden = field('res').value !== 'r';
    ['c1', 'c2', 'c3', 'c1g', 'c2g', 'c3g'].forEach(function (k) { field(k).disabled = field('notnamed').checked; });
    var d = parseDate(field('dob').value), n = new Date(), t = d && lastDate(d), left = d && Math.round((t - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5);
    q('.last').textContent = d && left <= 21 ? 'Last date: ' + dmy(t) + (left < 0 ? ' (passed)' : left === 0 ? ' (today)' : ' (' + left + (left === 1 ? ' day' : ' days') + ' left)') : '';
  }

  function defaults() { ['a', 'p', 'r'].forEach(function (k) { put(k + 'state', 'Gujarat'); put(k + 'dist', 'Vadodara'); put(k + 'sub', 'Vadodara'); put(k + 'town', 'Vadodara'); }); }
  function clearAll() {
    qa('[data-k]').forEach(function (f) { if (f.type === 'checkbox') f.checked = false; else if (f.tagName === 'SELECT') f.selectedIndex = 0; else f.value = ''; });
    qa('.was[data-was]').forEach(function (w) { w.textContent = ''; });
    q('[data-x="paste"]').value = ''; q('.x-read').textContent = ''; q('.msg').innerHTML = ''; okWarn = '';
    marks([]); defaults(); shows(); tab(0);
  }

  function readMessage() {
    var t = q('[data-x="paste"]').value, say = q('.x-read'), sp = spokenValues(t);
    if (sp) {
      clearAll();
      Object.keys(sp).forEach(function (k) { put(k, sp[k]); });
      shows(); q('details').open = false;
      q('.msg').innerHTML = '<p class="k">Spoken form read. Now type both Aadhaar numbers from the cards, and compare every page with the papers.</p>';
      field('faa').focus();
      return;
    }
    var o = parseMessage(t);
    if (!o.ok) { say.textContent = 'This is not a birth form message. Please paste the whole message.'; return; }
    [['m', o.m], ['f', o.f]].forEach(function (x) {
      var k = x[0], p = x[1], n = splitName(p.name);
      put(k + '1', n[0]); put(k + '2', n[1]); put(k + '3', n[2]);
      put(k + 'aa', p.aadhaar); put(k + 'mo', p.mobile); put(k + 'em', p.email);
      [['re', mapRel(p.religion), p.religion], ['ed', mapEdu(p.edu), p.edu], ['oc', mapOcc(p.occ), p.occ]].forEach(function (z) {
        put(k + z[0], z[1]);
        q('[data-was="' + k + z[0] + '"]').textContent = z[2] && norm(z[2]) !== norm(z[1]) ? 'Parents wrote: ' + z[2] : '';
      });
    });
    put('agemar', o.m.agemar); put('agenow', o.m.agenow);
    if (o.m.prev !== undefined && o.m.prev !== '') put('kids', +o.m.prev + 1);
    var c = splitName(o.child); put('c1', c[0]); put('c2', c[1]); put('c3', c[2]); put('notnamed', o.childKnown && !o.child);
    [['a', o.a1], ['p', o.a2], ['r', o.res]].forEach(function (x) {
      if (!x[1]) return;
      ['house', 'loc', 'ward', 'town', 'sub', 'dist', 'state', 'pin'].forEach(function (f) { put(x[0] + f, x[1][f]); });
    });
    put('same', o.same !== false); put('res', o.resSame !== false ? 'a' : 'r');
    if (/village/i.test(o.resType || '')) { put('rtype', 'Village'); if (o.resSame !== false) put('atype', 'Village'); }
    q('[data-x="paste"]').value = '';
    shows();
    tab(0);
    q('details').open = false;
    q('.msg').innerHTML = '<p class="k">Message read. Compare pages 1, 2 and 3 with the Aadhaar cards, then fill page 4.</p>';
  }

  function marks(list) {
    qa('.err,.warn').forEach(function (e) { e.classList.remove('err', 'warn'); });
    qa('.tabs button').forEach(function (b) { b.classList.remove('bad'); });
    list.forEach(function (p) {
      var f = field(p.f); if (!f) return;
      if (!f.classList.contains('err')) f.classList.add(p.hard ? 'err' : 'warn');
      if (p.hard) qa('.tabs button')[qa('.pg').indexOf(f.closest('.pg'))].classList.add('bad');
    });
  }
  function list(a, cls) { return '<ul class="' + cls + '">' + a.map(function (p) { return '<li' + (p.f ? ' data-go="' + p.f + '"' : '') + '>' + esc(p.t || p) + '</li>'; }).join('') + '</ul>'; }

  async function go() {
    if (busy) return;
    var v = values(), L = check(v), hard = L.filter(function (p) { return p.hard; }), soft = L.filter(function (p) { return !p.hard; }), m = q('.msg'), b = q('.go');
    marks(L);
    if (hard.length) { m.innerHTML = '<p class="r"><b>Please correct these first.</b> Tap a line to go there.</p>' + list(hard, 'r') + (soft.length ? list(soft, 'o') : ''); okWarn = ''; b.textContent = 'Check and fill'; return; }
    var key = JSON.stringify(v);
    if (soft.length && okWarn !== key) { okWarn = key; m.innerHTML = '<p class="o"><b>Please look at these once.</b> If they are right, press the button again.</p>' + list(soft, 'o'); b.textContent = 'These are right, fill now'; return; }
    if (!el('gdob')) { m.innerHTML = '<p class="r">Open Birth, then Report Birth on the portal first.</p>'; return; }
    busy = true; b.disabled = true; b.textContent = 'Filling, please wait';
    try {
      var r = await fillPortal(v, function (s) { m.innerHTML = '<p class="k">Filling: ' + esc(s) + '. Do not click on the portal.</p>'; });
      m.innerHTML = '<p class="k">Filled ' + r.done + ' items. Nothing has been saved yet.</p>' +
        (r.hand.length ? '<p class="r"><b>Do these by hand:</b></p>' + list(r.hand, 'r') : '') +
        (r.gujarati ? '<p class="o">Some Gujarati boxes are empty in the portal. Type them there only if it asks.</p>' : '') +
        (r.read.length ? '<p class="o"><b>Compare this Gujarati with the paper.</b> Correct any wrong spelling in the portal.</p><table>' + r.read.map(function (x) { return '<tr><td>' + x[0] + '</td><td lang="gu">' + esc(x[1]) + '</td></tr>'; }).join('') + '</table>' : '') +
        '<p>Then compare the portal with the 4 pages, attach the original discharge card, and press Next and Confirm yourself.</p>' +
        '<p><button type="button" class="sec" data-a="twin">Next twin</button> <button type="button" class="sec" data-a="clear">New birth</button></p>';
    } catch (e) {
      m.innerHTML = '<p class="r">The helper stopped at one box. Check the portal and finish by hand. (' + esc(e.message) + ')</p>';
    }
    busy = false; b.disabled = false; b.textContent = 'Check and fill'; okWarn = '';
  }

  function twin() {
    ['sex', 'wt', 'time', 'c1', 'c2', 'c3', 'c1g', 'c2g', 'c3g', 'del', 'notdup'].forEach(function (k) { put(k, ''); });
    if (/^\d+$/.test(field('kids').value)) put('kids', +field('kids').value + 1);
    tab(3); shows();
    q('.msg').innerHTML = '<p class="k">Parents\' details are kept. Open a new Report Birth form, then fill this baby\'s time, weight, sex and delivery.</p>';
  }

  function mount() {
    host = document.createElement('div');
    host.id = 'mdv-crs-birth';
    root = host.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>' + CSS + '</style>' + HTML;
    document.body.appendChild(host);
    defaults();
    function show(on) { q('.box').hidden = !on; q('.open').hidden = on; q('.box').style.display = on ? 'flex' : 'none'; }
    show(false);
    q('.open').onclick = function () { show(true); };
    q('.go').onclick = go;
    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-t]'), a = e.target.closest('[data-a]'), g = e.target.closest('[data-go]');
      if (t) tab(+t.dataset.t);
      if (a) ({ hide: function () { show(false); }, read: readMessage, twin: twin, clear: clearAll })[a.dataset.a]();
      if (g) { var f = field(g.dataset.go); tab(qa('.pg').indexOf(f.closest('.pg'))); f.focus(); }
    });
    root.addEventListener('change', function (e) {
      shows();
      /* check the box just typed, without waiting for the end */
      var f = e.target, k = f.dataset && f.dataset.k;
      if (!k || f.type === 'checkbox') return;
      if (/^(maa|faa)$/.test(k)) f.value = f.value.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ');
      if (k === 'dob' && parseDate(f.value)) f.value = dmy(parseDate(f.value));
      if (k === 'wt' && weightKg(f.value)) f.value = weightKg(f.value).toFixed(3);
      if (k === 'time' && parseTime(f.value) && !timeNeedsAmPm(f.value)) f.value = parseTime(f.value);
      f.classList.remove('err', 'warn');
      if (!f.value.trim()) return;
      var p = check(values()).filter(function (x) { return x.f === k; })[0];
      if (p) f.classList.add(p.hard ? 'err' : 'warn');
      if (!busy) q('.msg').innerHTML = p ? '<p class="' + (p.hard ? 'r' : 'o') + '">' + esc(p.t) + '</p>' : '';
    });
    root.addEventListener('focusin', function (e) { if (e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') e.target.select(); });
    root.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || !e.target.dataset || !e.target.dataset.k) return;
      e.preventDefault();
      var pg = e.target.closest('.pg'), a = Array.prototype.filter.call(pg.querySelectorAll('[data-k]'), function (x) { return !x.disabled && x.offsetParent !== null; });
      var nx = a[a.indexOf(e.target) + 1], i = qa('.pg').indexOf(pg);
      if (nx) nx.focus();
      else if (i < 3) { tab(i + 1); qa('.pg')[i + 1].querySelector('[data-k]').focus(); }
      else q('.go').focus();
    });
    /* keep the portal's own key handling away from the panel */
    ['keydown', 'keyup', 'keypress'].forEach(function (n) { host.addEventListener(n, function (e) { e.stopPropagation(); }); });
  }

  function tick() {
    var on = /\/ReportEvent\/ReportBirth/i.test(location.pathname);
    if (on && !host) mount();
    if (host) host.style.display = on ? '' : 'none';
    if (host && /\/Auth\//i.test(location.pathname)) { host.remove(); host = null; }
  }
  setInterval(tick, 1000);
  tick();
})();
