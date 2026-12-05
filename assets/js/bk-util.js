/* NaNoom booking: small formatting helpers shared by the booking, manage and admin pages.
   Pure functions only, no data access (that lives in store.js). All dates are plain 'YYYY-MM-DD' and
   times plain 'HH:MM' (24h) meaning Pacific Time wall-clock. */
(function (global) {
  'use strict';
  var TZ = 'America/Los_Angeles';
  var ADDRESS = '3908 Aurora Ave N, Seattle, WA 98103';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function parseYMD(s) { var p = s.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
  function ymd(d) { return d.toISOString().slice(0, 10); }
  function addDays(s, n) { var d = parseYMD(s); d.setUTCDate(d.getUTCDate() + n); return ymd(d); }
  var dfShort = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
  var dfLong = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  var dfMonth = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  var dfDay = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  function fmtDate(s) { return dfShort.format(parseYMD(s)); }
  function fmtDateLong(s) { return dfLong.format(parseYMD(s)); }
  function fmtDay(s) { return dfDay.format(parseYMD(s)); }
  function monthLabel(m) { return dfMonth.format(parseYMD(m + '-01')); }
  function fmtTime(t) {
    var p = t.split(':'), h = +p[0], m = p[1], ap = h >= 12 ? 'pm' : 'am';
    h = h % 12; if (h === 0) h = 12;
    return h + ':' + m + ' ' + ap;
  }
  function addMin(t, n) { var p = t.split(':'), x = (+p[0] * 60 + +p[1] + n) % 1440; return pad(Math.floor(x / 60)) + ':' + pad(x % 60); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmtRange(t, dur) { return fmtTime(t) + ' \u2013 ' + fmtTime(addMin(t, dur || 120)); }
  function money(n) {
    n = Number(n) || 0;
    return '$' + (n % 1 === 0 ? String(n) : n.toFixed(2));
  }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }

  /* Pacific wall-clock -> UTC instant (handles daylight saving) */
  var ptFmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  function ptAsUTC(ms) {
    var o = {}; ptFmt.formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = +p.value; });
    return Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute, o.second);
  }
  function ptToUTC(date, time) {
    var d = date.split('-'), t = time.split(':');
    var guess = Date.UTC(+d[0], +d[1] - 1, +d[2], +t[0], +t[1]);
    var real = guess - (ptAsUTC(guess) - guess);
    real = guess - (ptAsUTC(real) - real);
    return new Date(real);
  }
  function icsStamp(d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
  function icsText(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
  function fold(line) {
    var out = [], b = line;
    while (b.length > 73) { out.push(b.slice(0, 73)); b = ' ' + b.slice(73); }
    out.push(b); return out.join('\r\n');
  }
  /* RFC 5545 calendar file for one booking */
  function toICS(booking, session, cls, manageUrl) {
    var start = ptToUTC(session.date, session.time), end = new Date(start.getTime() + (cls.durationMin || 120) * 60000);
    var lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NaNoom Korean Cooking//Booking//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:' + booking.ref + '@nanoom.life',
      'DTSTAMP:' + icsStamp(new Date()),
      'DTSTART:' + icsStamp(start), 'DTEND:' + icsStamp(end),
      'SUMMARY:' + icsText('NaNoom: ' + cls.name),
      'LOCATION:' + icsText('NaNoom Korean Cooking, ' + ADDRESS),
      'DESCRIPTION:' + icsText('Booking ' + booking.ref + ' for ' + plural(booking.guests, 'guest') + '.\nPacific Time. Please tell us about food allergies at least 3 days before class.\nManage: ' + manageUrl),
      'URL:' + manageUrl, 'STATUS:CONFIRMED',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Cooking class tomorrow', 'TRIGGER:-P1D', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'
    ];
    return lines.map(fold).join('\r\n') + '\r\n';
  }
  function download(name, text, mime) {
    var blob = new Blob([text], { type: mime || 'text/plain' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function validPhone(v) { var d = String(v).replace(/\D/g, ''); if (d.charAt(0) === '1') d = d.slice(1); return /^[0-9+().\-\s]+$/.test(v) && d.length === 10; }

  global.NanoomUtil = {
    TZ: TZ, ADDRESS: ADDRESS, esc: esc, parseYMD: parseYMD, ymd: ymd, addDays: addDays, fmtDate: fmtDate, fmtDateLong: fmtDateLong,
    fmtDay: fmtDay, monthLabel: monthLabel, fmtTime: fmtTime, fmtRange: fmtRange, addMin: addMin, money: money, plural: plural,
    ptToUTC: ptToUTC, toICS: toICS, download: download, emailRe: emailRe, validPhone: validPhone
  };
})(window);
