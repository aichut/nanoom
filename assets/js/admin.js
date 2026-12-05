/* NaNoom admin dashboard (/admin/).

   !!! LOCAL PLACEHOLDER AUTH !!!
   The username/password below are checked in the browser and the "logged in" flag is a plain
   sessionStorage value. This protects NOTHING: anyone can read this file or set the flag in the console.
   It exists only so the dashboard can be built and demoed against the localStorage demo store.
   REPLACE WITH REAL SERVER-SIDE AUTHENTICATION (and authorise every admin call in the API) BEFORE DEPLOY.
   See docs/README.md ("Booking system"). */
(function () {
  'use strict';
  var ADMIN_USER = 'admin', ADMIN_PASS = 'admin', FLAG = 'nanoom.admin.session';   // PLACEHOLDER, see note above

  var S = window.NanoomStore, U = window.NanoomUtil, esc = U.esc;
  var doc = document, $ = function (s, c) { return (c || doc).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var live = $('#adm-live');
  function say(t) { live.textContent = ''; setTimeout(function () { live.textContent = t; }, 40); toast(t); }
  var toastEl = null, toastT = 0;
  function toast(t) {
    if (!toastEl) { toastEl = doc.createElement('div'); toastEl.className = 'adm-toast'; toastEl.setAttribute('aria-hidden', 'true'); doc.body.appendChild(toastEl); }
    toastEl.textContent = t; toastEl.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 3200);
  }

  var st = { view: 'list', classSlug: '', past: false, month: null, day: null, classes: [], sessions: [], bookings: [], stats: null, open: {} };
  var byClass = {};

  /* ---------- login ---------- */
  var login = $('#adm-login'), app = $('#adm-app'), logout = $('#adm-logout');
  function showApp(on) { login.hidden = on; app.hidden = !on; logout.hidden = !on; }
  $('#login-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target.elements;
    if (f.user.value.trim() === ADMIN_USER && f.pass.value === ADMIN_PASS) {      // PLACEHOLDER check
      sessionStorage.setItem(FLAG, '1'); $('#login-error').hidden = true; f.pass.value = ''; showApp(true); start();
    } else { $('#login-error').hidden = false; f.pass.focus(); }
  });
  logout.addEventListener('click', function () { sessionStorage.removeItem(FLAG); showApp(false); $('#adm-user').focus(); });

  /* ---------- data ---------- */
  function refresh() {
    return Promise.all([S.listSessions({ includePast: true, includeCancelled: true }), S.listBookings({}), S.getStats(), S.listClasses({})]).then(function (r) {
      st.sessions = r[0]; st.bookings = r[1]; st.stats = r[2]; st.classes = r[3]; byClass = {};
      st.classes.forEach(function (c) { byClass[c.slug] = c; });
      fillClassSelects(); render();
    });
  }
  function fillClassSelects() {
    var f = $('#adm-class'), cur = f.value, opts = '<option value="">All classes</option>';
    var used = {}; st.sessions.forEach(function (s) { used[s.classSlug] = 1; });
    st.classes.forEach(function (c) { if (used[c.slug]) opts += '<option value="' + esc(c.slug) + '">' + esc(c.name) + '</option>'; });
    f.innerHTML = opts; f.value = cur;
    var sd = $('#sd-class'), sv = sd.value;
    sd.innerHTML = st.classes.map(function (c) { return '<option value="' + esc(c.slug) + '">' + esc(c.name) + (c.bookable ? '' : ' (seasonal)') + '</option>'; }).join(''); if (sv) sd.value = sv;
  }

  /* ---------- render ---------- */
  function render() {
    var s = st.stats;
    $('#adm-stats').innerHTML = [['Upcoming sessions', s.upcomingSessions], ['Bookings', s.bookings], ['Guests booked', s.guests], ['Seats still open', s.seatsLeft], ['Expected revenue', U.money(s.revenue)]]
      .map(function (x) { return '<div class="adm-stat"><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('');
    ensureMonth(); renderCal();
    renderList();
  }
  function ensureMonth() { if (!st.month) { var f = st.sessions.filter(function (x) { return !x.past && x.status === 'open'; })[0] || st.sessions[0]; st.month = (f ? f.date : new Date().toISOString()).slice(0, 7); } }
  function visibleSessions() {
    return st.sessions.filter(function (s) {
      if (st.classSlug && s.classSlug !== st.classSlug) return false;
      if (st.day) return s.date === st.day;
      return st.past || !s.past;
    });
  }
  function bookingsOf(id) { return st.bookings.filter(function (b) { return b.sessionId === id; }); }
  function renderList() {
    var ss = visibleSessions(), box = $('#adm-list');
    $('#adm-list-h').textContent = st.day ? 'Sessions on ' + U.fmtDateLong(st.day) : 'Sessions';
    $('#adm-clear-day').hidden = !st.day;
    if (!ss.length) { box.innerHTML = '<p class="adm-empty">No sessions to show. Use <strong>Add session</strong> to schedule one.</p>'; return; }
    var html = '', last = '';
    ss.forEach(function (s) {
      if (s.date !== last) { if (last) html += '</div>'; html += '<h3 class="adm-date">' + esc(U.fmtDateLong(s.date)) + '</h3><div class="adm-day">'; last = s.date; }
      var bks = bookingsOf(s.id), conf = bks.filter(function (b) { return b.status === 'confirmed'; }), open = !!st.open[s.id];
      var pct = Math.min(100, Math.round(s.booked / s.capacity * 100));
      var badge = s.status === 'cancelled' ? '<span class="bk-badge is-bad">Cancelled</span>' : s.past ? '<span class="bk-badge">Past</span>' : s.seatsLeft === 0 ? '<span class="bk-badge is-warn">Full</span>' : s.closed ? '<span class="bk-badge">Booking closed</span>' : '';
      html += '<article class="adm-s' + (s.status === 'cancelled' ? ' is-cancelled' : '') + (s.past ? ' is-past' : '') + '" data-id="' + esc(s.id) + '"><div class="adm-s__main">' +
        '<div class="adm-s__time"><strong>' + esc(U.fmtTime(s.time)) + '</strong><span>' + esc(U.fmtDate(s.date)) + '</span></div>' +
        '<div class="adm-s__info"><h4 class="adm-s__name">' + esc(s.className) + ' ' + badge + '</h4>' +
        '<div class="adm-meter" aria-hidden="true"><span style="width:' + pct + '%"></span></div>' +
        '<p class="adm-s__seats">' + s.booked + ' of ' + s.capacity + ' seats booked &middot; ' + s.seatsLeft + ' left</p></div>' +
        '<div class="adm-s__btns"><button class="btn btn--ghost btn--sm" type="button" data-act="toggle" aria-expanded="' + open + '" aria-controls="sb-' + esc(s.id) + '"><span>Bookings (' + conf.length + ')</span></button>' +
        '<button class="btn btn--ghost btn--sm" type="button" data-act="edit"><span>Edit<span class="sr-only"> session ' + esc(s.className) + ' ' + esc(U.fmtDate(s.date)) + '</span></span></button>' +
        (s.status === 'open' ? '<button class="btn btn--ghost btn--sm" type="button" data-act="cancel-session"><span>Cancel session<span class="sr-only"> ' + esc(s.className) + ' ' + esc(U.fmtDate(s.date)) + '</span></span></button>' : '') + '</div></div>' +
        '<div class="adm-s__bk" id="sb-' + esc(s.id) + '"' + (open ? '' : ' hidden') + '>' + bookingsHTML(bks) + '</div></article>';
    });
    box.innerHTML = html + '</div>';
  }
  function bookingsHTML(bks) {
    if (!bks.length) return '<p class="adm-empty">No bookings yet.</p>';
    return '<ul class="adm-bks" role="list">' + bks.map(function (b) {
      var c = b.status !== 'confirmed';
      return '<li class="adm-b' + (c ? ' is-cancelled' : '') + '"><div><p class="adm-b__name"><strong>' + esc(b.name) + '</strong> <span class="adm-b__ref">' + esc(b.ref) + '</span> ' + (c ? '<span class="bk-badge is-bad">Cancelled' + (b.cancelledBy ? ' by ' + esc(b.cancelledBy) : '') + '</span>' : '') + '</p>' +
        '<p class="adm-b__line">' + U.plural(b.guests, 'guest') + ' &middot; ' + U.money(b.total) + ' &middot; ' + esc(b.payment.method === 'pay_at_class' ? 'pay at class' : b.payment.method) + ' (' + esc(b.payment.status) + ')</p>' +
        '<p class="adm-b__line"><a href="mailto:' + esc(b.email) + '">' + esc(b.email) + '</a> &middot; <a href="tel:' + esc(b.phone.replace(/[^\d+]/g, '')) + '">' + esc(b.phone) + '</a></p>' +
        (b.notes ? '<p class="adm-b__notes">' + esc(b.notes) + '</p>' : '') + '</div>' +
        (c ? '' : '<button class="btn btn--ghost btn--sm" type="button" data-act="cancel-booking" data-ref="' + esc(b.ref) + '"><span>Cancel booking<span class="sr-only"> ' + esc(b.ref) + '</span></span></button>') + '</li>';
    }).join('') + '</ul>';
  }

  /* ---------- calendar view ---------- */
  function renderCal() {
    var m = st.month, y = +m.slice(0, 4), mo = +m.slice(5), first = new Date(Date.UTC(y, mo - 1, 1)).getUTCDay(), dim = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    $('#adm-month').textContent = U.monthLabel(m);
    var per = {};
    st.sessions.forEach(function (s) {
      if (s.status !== 'open' || s.date.slice(0, 7) !== m || (st.classSlug && s.classSlug !== st.classSlug)) return;
      var d = per[s.date] || (per[s.date] = { n: 0, g: 0, left: 0 }); d.n++; d.g += s.booked; d.left += s.seatsLeft;
    });
    var cells = [], i;
    for (i = 0; i < first; i++) cells.push('<td></td>');
    for (i = 1; i <= dim; i++) {
      var ds = m + '-' + (i < 10 ? '0' : '') + i, d = per[ds];
      if (d) cells.push('<td><button type="button" class="bk-day is-open adm-day' + (d.left === 0 ? ' is-fullday' : '') + (d.g === 0 ? ' is-empty' : '') + (st.day === ds ? ' is-selected' : '') + '" data-date="' + ds + '" aria-pressed="' + (st.day === ds) + '" title="' + esc(U.fmtDate(ds) + ': ' + U.plural(d.n, 'session') + ', ' + U.plural(d.g, 'guest') + ' booked' + (d.left === 0 ? ' (full)' : '')) + '" aria-label="' + esc(U.fmtDate(ds) + ': ' + U.plural(d.n, 'session') + ', ' + U.plural(d.g, 'guest') + ' booked' + (d.left === 0 ? ', fully booked' : '')) + '"><span>' + i + '</span><small>' + d.g + '</small></button></td>');
      else cells.push('<td><span class="bk-day is-off" aria-hidden="true">' + i + '</span></td>');
    }
    while (cells.length % 7) cells.push('<td></td>');
    var rows = ''; for (i = 0; i < cells.length; i += 7) rows += '<tr>' + cells.slice(i, i + 7).join('') + '</tr>';
    $('#adm-days').innerHTML = rows;
  }
  function shiftMonth(n) { st.month = U.ymd(new Date(Date.UTC(+st.month.slice(0, 4), +st.month.slice(5) - 1 + n, 1))).slice(0, 7); renderCal(); }
  $('#adm-prev').addEventListener('click', function () { shiftMonth(-1); });
  $('#adm-next').addEventListener('click', function () { shiftMonth(1); });
  $('#adm-days').addEventListener('click', function (e) {
    var b = e.target.closest('.adm-day'); if (!b) return;
    st.day = st.day === b.dataset.date ? null : b.dataset.date; renderCal(); renderList();
    var lst = $('#adm-list'); lst.scrollTop = 0;
    if (st.day && window.innerWidth < 1024) $('#adm-list-h').scrollIntoView({ block: 'start', behavior: 'smooth' });
  });
  $('#adm-clear-day').addEventListener('click', function () { st.day = null; renderCal(); renderList(); });

  /* ---------- toolbar ---------- */
  $$('[data-view]', $('.adm-views')).forEach(function (b) {
    b.addEventListener('click', function () {
      st.view = b.dataset.view;
      $$('[data-view]', $('.adm-views')).forEach(function (x) { var on = x === b; x.classList.toggle('is-active', on); x.setAttribute('aria-pressed', String(on)); });
      $('#adm-main').dataset.view = st.view;
      ensureMonth(); renderCal(); if (st.view !== 'cal') st.day = null; renderList();
    });
  });
  $('#adm-class').addEventListener('change', function (e) { st.classSlug = e.target.value; renderCal(); renderList(); });
  $('#adm-past').addEventListener('change', function (e) { st.past = e.target.checked; renderList(); });
  var more = $('#adm-more');
  doc.addEventListener('click', function (e) { if (more.open && (!more.contains(e.target) || e.target.closest('.adm-more__item'))) more.open = false; });
  more.addEventListener('keydown', function (e) { if (e.key === 'Escape' && more.open) { more.open = false; $('summary', more).focus(); } });
  $('#adm-csv').addEventListener('click', function () {
    S.exportBookingsCSV().then(function (csv) { U.download('nanoom-bookings-' + new Date().toISOString().slice(0, 10) + '.csv', '﻿' + csv, 'text/csv;charset=utf-8'); say('Bookings exported.'); });
  });
  $('#adm-reset').addEventListener('click', function () {
    ask('Reset demo data?', 'This erases every booking and session in this browser and restores the original demo sessions.', 'Reset demo data').then(function (ok) {
      if (ok) S.resetDemoData().then(refresh).then(function () { st.open = {}; render(); say('Demo data reset.'); });
    });
  });

  /* ---------- list actions ---------- */
  $('#adm-list').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-act]'); if (!btn) return;
    var art = btn.closest('.adm-s'), id = art.dataset.id, s = st.sessions.filter(function (x) { return x.id === id; })[0];
    var act = btn.dataset.act;
    if (act === 'toggle') {
      var open = btn.getAttribute('aria-expanded') !== 'true'; st.open[id] = open;
      btn.setAttribute('aria-expanded', String(open)); $('#sb-' + id).hidden = !open;
    } else if (act === 'edit') openSession(s, btn);
    else if (act === 'cancel-session') {
      var n = bookingsOf(id).filter(function (b) { return b.status === 'confirmed'; }).length;
      ask('Cancel this session?', s.className + ', ' + U.fmtDateLong(s.date) + ' at ' + U.fmtTime(s.time) + '.' + (n ? ' ' + U.plural(n, 'booking') + ' will be cancelled too. Contact those guests yourself, no email is sent.' : ' It has no bookings.'), 'Cancel session').then(function (ok) {
        if (ok) S.cancelSession(id).then(refresh).then(function () { say('Session cancelled.'); });
      });
    } else if (act === 'cancel-booking') {
      var b = st.bookings.filter(function (x) { return x.ref === btn.dataset.ref; })[0];
      ask('Cancel this booking?', b.name + ' (' + b.ref + '), ' + U.plural(b.guests, 'guest') + '. Their seats will be released. No email is sent.', 'Cancel booking').then(function (ok) {
        if (ok) S.cancelBooking(b.ref, { by: 'admin' }).then(refresh).then(function () { say('Booking ' + b.ref + ' cancelled.'); });
      });
    }
  });

  /* ---------- dialogs ---------- */
  var cdlg = $('#adm-confirm'), cResolve = null;
  function ask(title, text, yes) {
    $('#cf-h').textContent = title; $('#cf-text').textContent = text; $('#cf-yes').firstElementChild.textContent = yes;
    return new Promise(function (res) { cResolve = res; cdlg.returnValue = 'no'; cdlg.showModal(); });
  }
  cdlg.addEventListener('close', function () { if (cResolve) { var r = cResolve; cResolve = null; r(cdlg.returnValue === 'yes'); } });

  var sdlg = $('#adm-session-dialog'), sform = $('#sd-form'), editing = null, sdTrigger = null;
  function openSession(s, trigger) {
    editing = s || null; sdTrigger = trigger || $('#adm-add');
    $('#sd-h').textContent = s ? 'Edit session' : 'Add session';
    $$('.field__error', sform).forEach(function (x) { x.textContent = ''; }); $$('[aria-invalid]', sform).forEach(function (x) { x.removeAttribute('aria-invalid'); });
    var f = sform.elements, tomorrow = U.addDays(new Date().toISOString().slice(0, 10), 1);
    f.classSlug.value = s ? s.classSlug : (st.classSlug || st.classes[0].slug);
    f.date.value = s ? s.date : tomorrow; f.time.value = s ? s.time : '11:00'; f.capacity.value = s ? s.capacity : 10;
    f.date.min = s ? '' : new Date().toISOString().slice(0, 10);
    $('#sd-cap-hint').textContent = s ? s.booked + ' seats already booked' : '';
    sdlg.showModal();
  }
  $('#adm-add').addEventListener('click', function () { openSession(null); });
  $('#sd-cancel').addEventListener('click', function () { sdlg.close(); });
  sdlg.addEventListener('click', function (e) { if (e.target === sdlg) sdlg.close(); });
  sform.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = sform.elements, data = { classSlug: f.classSlug.value, date: f.date.value, time: f.time.value, capacity: f.capacity.value };
    $$('.field__error', sform).forEach(function (x) { x.textContent = ''; }); $$('[aria-invalid]', sform).forEach(function (x) { x.removeAttribute('aria-invalid'); });
    var p = editing ? S.updateSession(editing.id, data) : S.createSession(data);
    p.then(function (s) {
      sdlg.close(); st.open[s.id] = false; return refresh().then(function () { say((editing ? 'Session updated: ' : 'Session added: ') + s.className + ', ' + U.fmtDate(s.date) + ' ' + U.fmtTime(s.time) + '.'); });
    }, function (err) {
      var first = null;
      Object.keys(err.fields || {}).forEach(function (k) {
        var el = f[k === 'classSlug' ? 'classSlug' : k], map = { classSlug: 'sd-class', date: 'sd-date', time: 'sd-time', capacity: 'sd-cap' };
        var input = doc.getElementById(map[k]); if (!input) return;
        input.setAttribute('aria-invalid', 'true'); doc.getElementById(map[k] + '-error').textContent = err.fields[k]; if (!first) first = input; void el;
      });
      if (first) first.focus();
    });
  });
  sdlg.addEventListener('close', function () { if (sdTrigger && doc.contains(sdTrigger)) sdTrigger.focus(); });

  /* ---------- start ---------- */
  var started = false;
  function start() {
    if (started) { refresh(); return; }
    started = true; refresh();
    S.subscribe(function () { refresh(); });
  }
  if (sessionStorage.getItem(FLAG) === '1') { showApp(true); start(); } else showApp(false);
})();
