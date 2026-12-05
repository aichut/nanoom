/* NaNoom booking wizard (/booking/) and booking lookup (/booking/manage/).
   Talks to data only through window.NanoomStore (see store.js). No libraries. */
(function () {
  'use strict';
  var S = window.NanoomStore, U = window.NanoomUtil, esc = U.esc;
  var main = document.querySelector('main[data-view]');
  if (!main || !S) return;
  var doc = document;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var live = $('#bk-live');
  function say(t) { if (!live) return; live.textContent = ''; setTimeout(function () { live.textContent = t; }, 40); }
  function setErr(input, msg) {
    var box = doc.getElementById(input.id + '-error');
    if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    if (box) box.textContent = msg || '';
  }
  function reviewRow(label, value, goto, what) {
    return '<div class="bk-review__row"><dt>' + label + '</dt><dd>' + value + '</dd>' +
      (goto ? '<dd class="bk-review__edit"><button class="bk-edit" type="button" data-goto="' + goto + '">Change<span class="sr-only"> ' + what + '</span></button></dd>' : '') + '</div>';
  }
  function manageHref(ref) { return new URL('booking/manage/?ref=' + encodeURIComponent(ref), S.root).href; }
  function bookingRows(b, s, c, edit) {
    var e = function (n) { return edit ? n : 0; };
    return reviewRow('Class', esc(c.name), e(1), 'class') +
      reviewRow('Date', esc(U.fmtDateLong(s.date)), e(2), 'date') +
      reviewRow('Time', esc(U.fmtRange(s.time, c.durationMin)) + ' <span class="muted">Pacific Time</span>', e(2), 'time') +
      reviewRow('Guests', String(b.guests), e(3), 'guests') +
      reviewRow('Name', esc(b.name), e(3), 'name') +
      reviewRow('Email', esc(b.email), e(3), 'email') +
      reviewRow('Phone', esc(b.phone), e(3), 'phone') +
      reviewRow('Notes', b.notes ? esc(b.notes) : '<span class="muted">None</span>', e(3), 'notes') +
      reviewRow('Payment', b.pay ? esc(b.pay) : esc(payLabel(b.payment && b.payment.method)) + ' <span class="muted">(' + esc((b.payment && b.payment.status) || 'unpaid') + ')</span>');
  }
  function payLabel(id) { for (var i = 0; i < PAYMENT_METHODS.length; i++) if (PAYMENT_METHODS[i].id === id) return PAYMENT_METHODS[i].label; return id || ''; }

  /* ---------------------------------------------------------------------------------------------------
     PAYMENT METHODS (placeholder). Only 'pay_at_class' is live. To add Stripe or Square: set enabled:true on
     'online', mount the provider's card element into #bk-pay-mount from mount(), and charge inside confirm()
     (or, better, on the server in createBooking). No card fields exist on this site today.
     --------------------------------------------------------------------------------------------------- */
  var PAYMENT_METHODS = [
    { id: 'pay_at_class', label: 'Pay at class', desc: 'Reserve now and pay when you arrive.', enabled: true },
    { id: 'online', label: 'Pay online', desc: 'Credit or debit card.', badge: 'Coming soon', enabled: false, mount: function (el) { /* Stripe/Square element goes here */ } }
  ];

  /* ===================================================================================================
     BOOKING WIZARD
     =================================================================================================== */
  function initBooking() {
    var st = { step: 1, classes: [], info: {}, cls: null, month: null, avail: null, date: null, sessions: [], session: null,
      guests: 1, form: { name: '', email: '', phone: '', notes: '', waiver: false }, pay: 'pay_at_class', booking: null, settings: { maxGuests: 10 }, notice: '', cat: 'all', q: '' };
    var panel = $('#bk-panel'), layout = $('.bk__layout'), sections = $$('.bk-step');
    var list = $('#bk-classes'), count = $('#bk-count');
    var maxGuests = 10;

    /* ---------- data ---------- */
    function loadAll() {
      return Promise.all([S.listClasses({ onlyWithSessions: true }), S.listSessions({}), S.getSettings()]).then(function (r) {
        st.classes = r[0]; st.settings = r[2]; maxGuests = r[2].maxGuests || 10;
        st.info = {};
        r[1].forEach(function (s) {
          var i = st.info[s.classSlug] || (st.info[s.classSlug] = { count: 0, next: null });
          i.count++;
          if (!i.next && s.bookable) i.next = s;
        });
      });
    }
    function imgTag(c, sizes, lazy) {
      var im = c.images, big = im[im.length - 1];
      return '<img src="' + S.root + im[0].src + '" srcset="' + im.map(function (x) { return S.root + x.src + ' ' + x.w + 'w'; }).join(', ') + '" sizes="' + sizes +
        '" width="' + big.w + '" height="' + big.h + '" alt="' + esc(c.alt) + '"' + (lazy ? ' loading="lazy"' : '') + ' decoding="async">';
    }

    /* ---------- step 1: classes ---------- */
    function renderClasses() {
      var q = st.q.trim().toLowerCase();
      var shown = st.classes.filter(function (c) {
        if (st.cat !== 'all' && c.category !== st.cat) return false;
        return !q || (c.name + ' ' + c.tagline + ' ' + c.cook + ' ' + c.categoryLabel).toLowerCase().indexOf(q) > -1;
      });
      count.textContent = shown.length === 0 ? '' : U.plural(shown.length, 'class', 'classes') + (st.cat !== 'all' || q ? ' match' : ' with upcoming dates');
      if (!shown.length) {
        list.innerHTML = '<li class="bk-empty"><p>No classes match that search.</p><button class="btn btn--ghost btn--sm" type="button" data-clear><span>Clear search and filters</span></button></li>';
        return;
      }
      list.innerHTML = shown.map(function (c, n) {
        var inf = st.info[c.slug] || { count: 0 }, nx = inf.next, sel = st.cls && st.cls.slug === c.slug;
        var avail = nx ? 'Next: <strong>' + esc(U.fmtDate(nx.date)) + '</strong>, ' + esc(U.fmtTime(nx.time)) + ' &middot; <span class="' + (nx.seatsLeft <= 3 ? 'is-low' : '') + '">' + U.plural(nx.seatsLeft, 'spot') + ' left</span>' +
          '<span class="bk-class__more">' + U.plural(inf.count, 'date') + ' coming up</span>'
          : (inf.count ? 'Upcoming dates are sold out' : 'No dates scheduled right now');
        return '<li class="bk-class' + (sel ? ' is-selected' : '') + '"><div class="bk-class__media">' + imgTag(c, '(min-width: 1100px) 240px, (min-width: 700px) 30vw, 92vw', n > 2) + '</div>' +
          '<div class="bk-class__body"><p class="card__cat">' + esc(c.categoryLabel) + '</p><h3 class="bk-class__title">' + esc(c.name) + '</h3>' +
          '<p class="bk-class__cook"><span>You will cook</span> ' + esc(c.cook) + '</p>' +
          '<p class="bk-class__meta"><span class="card__price">' + U.money(c.price) + '</span> <span>per person</span><span class="dot" aria-hidden="true"></span><span>' + (c.durationMin / 60) + ' hours</span></p>' +
          '<p class="bk-class__avail">' + avail + '</p>' +
          '<button class="btn btn--primary btn--card" type="button" data-choose="' + esc(c.slug) + '"><span>' + (sel ? 'Selected' : 'Choose') + '<span class="sr-only"> ' + esc(c.name) + '</span></span></button></div></li>';
      }).join('');
    }
    function chooseClass(slug) {
      var p = st.cls && st.cls.slug === slug ? Promise.resolve(st.cls) : S.getClass(slug);
      return p.then(function (c) {
        if (!st.cls || st.cls.slug !== c.slug) { st.session = null; st.date = null; st.month = null; st.guests = 1; }
        st.cls = c;
        try { history.replaceState(history.state, '', '?class=' + encodeURIComponent(c.slug)); } catch (e) { /* file: */ }
        go(2);
      });
    }

    /* ---------- step 2: calendar + times ---------- */
    function prepareStep2() {
      $('#bk-s2-class').innerHTML = '<strong>' + esc(st.cls.name) + '</strong> &middot; ' + U.money(st.cls.price) + ' per person';
      $('#bk-times').innerHTML = '<p class="bk-times__empty">Loading dates…</p>';
      return S.getAvailability({ classSlug: st.cls.slug }).then(function (a) {
        st.avail = a;
        if (!a.firstMonth) { st.month = null; renderCal(); renderTimes(); return; }
        var m = st.month || (st.session && st.session.date.slice(0, 7)) || (a.nextAvailable ? a.nextAvailable.slice(0, 7) : a.firstMonth);
        return loadMonth(m).then(function () {
          if (st.date) return selectDate(st.date, true);
          renderTimes();
        });
      });
    }
    function loadMonth(m) {
      return S.getAvailability({ classSlug: st.cls.slug, month: m }).then(function (a) { st.avail = a; st.month = m; renderCal(); });
    }
    function renderCal() {
      var a = st.avail, body = $('#bk-days'), title = $('#bk-month'), prev = $('#bk-prev'), next = $('#bk-next'), jump = $('#bk-jump');
      if (!st.month) {
        title.textContent = 'No dates yet'; body.innerHTML = ''; prev.disabled = next.disabled = jump.disabled = true;
        return;
      }
      title.textContent = U.monthLabel(st.month);
      prev.disabled = st.month <= a.firstMonth; next.disabled = st.month >= a.lastMonth; jump.disabled = !a.nextAvailable;
      var y = +st.month.slice(0, 4), mo = +st.month.slice(5), first = new Date(Date.UTC(y, mo - 1, 1)).getUTCDay(), dim = new Date(Date.UTC(y, mo, 0)).getUTCDate();
      var cells = [], i;
      for (i = 0; i < first; i++) cells.push('<td></td>');
      for (i = 1; i <= dim; i++) {
        var ds = st.month + '-' + (i < 10 ? '0' : '') + i, d = a.days[ds];
        if (d) {
          var full = d.seatsLeft === 0, sel = st.date === ds;
          var label = U.fmtDateLong(ds).replace(/, \d{4}$/, '') + ': ' + U.plural(d.sessions, 'session') + (full ? ', sold out' : ', ' + U.plural(d.seatsLeft, 'spot') + ' left');
          cells.push('<td><button type="button" class="bk-day is-open' + (full ? ' is-full' : '') + (sel ? ' is-selected' : '') + '" data-date="' + ds + '" aria-pressed="' + sel + '" aria-label="' + esc(label) + '"><span>' + i + '</span></button></td>');
        } else cells.push('<td><span class="bk-day is-off" aria-hidden="true">' + i + '</span></td>');
      }
      while (cells.length % 7) cells.push('<td></td>');
      var rows = ''; for (i = 0; i < cells.length; i += 7) rows += '<tr>' + cells.slice(i, i + 7).join('') + '</tr>';
      body.innerHTML = rows;
    }
    function selectDate(ds, quiet) {
      st.date = ds;
      return S.listSessions({ classSlug: st.cls.slug, date: ds }).then(function (ss) {
        st.sessions = ss;
        if (st.session && !ss.some(function (x) { return x.id === st.session.id; })) st.session = null;
        if (st.session) st.session = ss.filter(function (x) { return x.id === st.session.id; })[0];
        $$('.bk-day.is-open').forEach(function (b) { var on = b.dataset.date === ds; b.classList.toggle('is-selected', on); b.setAttribute('aria-pressed', String(on)); });
        renderTimes();
        syncNext();
        if (!quiet) { say(U.fmtDateLong(ds) + ': ' + U.plural(ss.length, 'time') + ' available. Choose a time.'); var t = $('#bk-times'); if (matchMedia('(max-width: 799.98px)').matches) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
      });
    }
    function renderTimes() {
      var box = $('#bk-times'), notice = st.notice ? '<p class="form__status" role="alert">' + esc(st.notice) + '</p>' : ''; st.notice = '';
      if (!st.avail || !st.avail.firstMonth) {
        box.innerHTML = '<div class="bk-times__empty"><p><strong>No dates are scheduled for this class right now.</strong></p><p>Email <a href="mailto:' + esc(st.settings.email || '') + '?subject=' + encodeURIComponent('Class request: ' + st.cls.name) + '">' + esc(st.settings.email || '') + '</a> and we will let you know when the next one runs, or pick a different class.</p></div>';
        return;
      }
      if (!st.date) { box.innerHTML = notice + '<p class="bk-times__empty">Select a highlighted date to see times.</p>'; return; }
      var h = '<h3 class="bk-times__h">' + esc(U.fmtDateLong(st.date).replace(/, \d{4}$/, '')) + '</h3><fieldset class="bk-slots"><legend class="sr-only">Choose a time</legend>';
      h += st.sessions.map(function (s) {
        var dis = !s.bookable, sel = st.session && st.session.id === s.id;
        var seats = s.seatsLeft === 0 ? 'Sold out' : (s.closed ? 'Booking closed' : U.plural(s.seatsLeft, 'spot') + ' left');
        return '<label class="bk-slot' + (dis ? ' is-full' : '') + (s.seatsLeft > 0 && s.seatsLeft <= 3 && !dis ? ' is-low' : '') + '"><input type="radio" name="slot" value="' + esc(s.id) + '"' + (dis ? ' disabled' : '') + (sel ? ' checked' : '') + '>' +
          '<span class="bk-slot__time">' + esc(U.fmtRange(s.time, s.durationMin)) + '</span><span class="bk-slot__seats">' + seats + '</span></label>';
      }).join('') + '</fieldset><p class="bk-times__hint">Pacific Time</p>';
      box.innerHTML = notice + h;
    }
    function syncNext() {
      var ok = !!st.session, b = $('[data-next]', $('#step-2'));
      b.disabled = !ok; renderSummary();
    }

    /* ---------- summary (desktop sidebar + mobile bar) ---------- */
    function total() { return st.cls ? Math.round(st.cls.price * st.guests * 100) / 100 : 0; }
    function renderSummary() {
      var body = $('#bk-summary-body'), c = st.cls, s = st.session;
      var bar = $('#bk-bar');
      if (!c) {
        body.innerHTML = '<p class="bk-summary__empty">Pick a class to begin. Your selections will appear here.</p>'; bar.hidden = true; return;
      }
      var h = '<div class="bk-summary__class"><div class="bk-summary__img">' + imgTag(c, '120px', false) + '</div><div><p class="bk-summary__name">' + esc(c.name) + '</p><p class="muted">' + U.money(c.price) + ' per person &middot; ' + (c.durationMin / 60) + ' hours</p>' +
        (st.step > 1 && st.step !== 'done' ? '<button class="bk-edit" type="button" data-goto="1">Change<span class="sr-only"> class</span></button>' : '') + '</div></div><dl class="bk-summary__list">';
      h += '<div><dt>Date</dt><dd>' + (s ? esc(U.fmtDate(s.date)) : '<span class="muted">Not chosen yet</span>') + '</dd></div>';
      h += '<div><dt>Time</dt><dd>' + (s ? esc(U.fmtRange(s.time, c.durationMin)) : '<span class="muted">Not chosen yet</span>') + '</dd></div>';
      if (s) h += '<div><dt>Guests</dt><dd>' + st.guests + '</dd></div>';
      h += '</dl>';
      if (s) h += '<div class="bk-summary__price"><span>' + U.money(c.price) + ' &times; ' + U.plural(st.guests, 'guest') + '</span><span>' + U.money(total()) + '</span></div>' +
        '<div class="bk-summary__total"><span>Total</span><strong>' + U.money(total()) + '</strong></div><p class="bk-summary__fine">Pay at class. Credit or transfer up to 7 days before class.</p>';
      body.innerHTML = h;
      // mobile bar
      bar.hidden = st.step === 'done' || (st.step === 1 && !c);
      $('#bk-bar-line').textContent = c.name + (s ? ' · ' + U.fmtDate(s.date) + ', ' + U.fmtTime(s.time) : '');
      $('#bk-bar-total').textContent = s ? U.money(total()) : 'from ' + U.money(c.price);
      var btn = $('#bk-bar-btn'), label = { 1: 'Continue', 2: 'Continue', 3: 'Review booking', 4: 'Confirm' }[st.step] || 'Continue';
      $('span', btn).textContent = label;
      btn.disabled = (st.step === 2 && !s);
    }

    /* ---------- step 3: details ---------- */
    function prepareStep3() {
      var s = st.session, max = Math.max(1, Math.min(maxGuests, s.seatsLeft));
      var g = $('#bk-guests'); g.max = max; st.guests = Math.min(Math.max(1, st.guests), max); g.value = st.guests;
      $('#bk-guests-hint').textContent = U.plural(s.seatsLeft, 'spot') + ' left in this session' + (max < maxGuests ? '' : '. Up to ' + maxGuests + ' per booking.');
      $('#bk-name').value = st.form.name; $('#bk-email').value = st.form.email; $('#bk-phone').value = st.form.phone; $('#bk-notes').value = st.form.notes; $('#bk-waiver').checked = st.form.waiver;
      syncStepper();
    }
    function syncStepper() {
      var g = $('#bk-guests'), v = +g.value || 1;
      $('#bk-minus').disabled = v <= 1; $('#bk-plus').disabled = v >= +g.max;
    }
    var MSG = {
      name: 'Please enter the name for the reservation.',
      email: 'Please enter a valid email address, for example name@example.com.',
      phone: 'Please enter a phone number we can reach you on, for example (206) 555-0123.',
      waiver: 'Please tick the box to confirm you have read the waiver and policy.'
    };
    function guestsError() {
      var g = $('#bk-guests'), v = g.value.trim(), n = +v, max = +g.max;
      if (!/^\d+$/.test(v) || n < 1 || n > max) return 'Please choose between 1 and ' + max + (max === 1 ? ' guest' : ' guests') + ' (that is how many spots are left).';
      return '';
    }
    function fieldCheck(id) {
      var el = $('#bk-' + id), v = el.value ? el.value.trim() : '';
      if (id === 'guests') return guestsError();
      if (id === 'name') return v.length >= 2 ? '' : MSG.name;
      if (id === 'email') return U.emailRe.test(v) ? '' : MSG.email;
      if (id === 'phone') return U.validPhone(v) ? '' : MSG.phone;
      if (id === 'waiver') return el.checked ? '' : MSG.waiver;
      return '';
    }
    function validateDetails() {
      var bad = [];
      ['guests', 'name', 'email', 'phone', 'waiver'].forEach(function (id) {
        var m = fieldCheck(id); setErr($('#bk-' + id), m); if (m) bad.push(id);
      });
      var box = $('#bk-errors');
      if (bad.length) {
        box.hidden = false;
        box.innerHTML = '<strong>Please fix ' + (bad.length === 1 ? 'one thing' : bad.length + ' things') + ' to continue:</strong><ul>' + bad.map(function (id) {
          return '<li><a href="#bk-' + id + '" data-jump="bk-' + id + '">' + esc(fieldCheck(id)) + '</a></li>';
        }).join('') + '</ul>';
        $('#bk-' + bad[0]).focus();
      } else box.hidden = true;
      return !bad.length;
    }
    function readForm() {
      st.guests = Math.floor(+$('#bk-guests').value) || 1;
      st.form = { name: $('#bk-name').value.trim(), email: $('#bk-email').value.trim(), phone: $('#bk-phone').value.trim(), notes: $('#bk-notes').value.trim(), waiver: $('#bk-waiver').checked };
    }

    /* ---------- step 4: review + payment ---------- */
    function renderReview() {
      var b = { guests: st.guests, name: st.form.name, email: st.form.email, phone: st.form.phone, notes: st.form.notes, pay: payLabel(st.pay) };
      $('#bk-review').innerHTML = bookingRows(b, st.session, st.cls, true);
      $('#bk-pay-opts').innerHTML = PAYMENT_METHODS.map(function (m) {
        return '<label class="bk-payopt' + (m.enabled ? '' : ' is-off') + '"><input type="radio" name="pay" value="' + m.id + '"' + (m.enabled ? '' : ' disabled') + (st.pay === m.id ? ' checked' : '') + '><span class="bk-payopt__t"><strong>' + esc(m.label) + '</strong>' + (m.badge ? ' <span class="bk-badge">' + esc(m.badge) + '</span>' : '') + '<small>' + esc(m.desc) + '</small></span></label>';
      }).join('');
      $('#bk-total').textContent = U.money(total());
      $('#bk-confirm-error').hidden = true;
      var cb = $('#bk-confirm'); cb.disabled = false;
    }
    function confirm() {
      var cb = $('#bk-confirm'), err = $('#bk-confirm-error');
      if (cb.disabled) return;
      cb.disabled = true; $('#bk-bar-btn').disabled = true; err.hidden = true;
      cb.querySelector('span').textContent = 'Confirming…';
      S.createBooking({ sessionId: st.session.id, guests: st.guests, name: st.form.name, email: st.form.email, phone: st.form.phone, notes: st.form.notes, waiverAccepted: st.form.waiver, paymentMethod: st.pay })
        .then(function (b) {
          st.booking = b;
          try { sessionStorage.setItem('nanoom.lastBooking', JSON.stringify({ ref: b.ref, email: b.email })); } catch (e) { /* ignore */ }
          showDone();
        })
        .catch(function (e) {
          cb.querySelector('span').textContent = 'Confirm reservation'; cb.disabled = false;
          if (e.code === 'sold_out' || e.code === 'closed') {
            st.notice = e.message + ' Please choose another time.'; st.session = null;
            S.getAvailability({ classSlug: st.cls.slug, month: st.month }).then(function () { go(2); });
            loadAll();
          } else { err.textContent = e.message || 'Sorry, something went wrong. Please try again.'; err.hidden = false; $('#bk-bar-btn').disabled = false; renderSummary(); }
        });
    }
    function showDone() {
      var b = st.booking, c = st.cls, s = st.session;
      layout.classList.add('is-done'); $('#bk-summary').hidden = true; $('#bk-bar').hidden = true;
      $('#bk-progress').hidden = true;
      $('#done-lede').textContent = U.fmtDateLong(s.date) + ' at ' + U.fmtTime(s.time) + ' (Pacific Time), ' + U.plural(b.guests, 'guest') + '. See you in the kitchen!';
      $('#done-ref').textContent = b.ref;
      var full = Object.assign({}, b, { pay: payLabel(b.payment.method) + ' (pay when you arrive)' });
      $('#done-review').innerHTML = bookingRows(full, s, c, false) + reviewRow('Total', '<strong>' + U.money(b.total) + '</strong>');
      $('#done-manage').href = 'manage/?ref=' + encodeURIComponent(b.ref);
      go('done', { push: false, replace: true });
      say('Booking confirmed. Your reference is ' + b.ref + '.');
    }

    /* ---------- navigation ---------- */
    function reachable(n) { return n === 1 || (n === 2 && st.cls) || ((n === 3 || n === 4) && st.cls && st.session && (n === 3 || st.form.name)); }
    function go(n, o) {
      o = o || {};
      if (st.booking && n !== 'done') n = 'done';
      if (n !== 'done' && !reachable(n)) n = st.cls ? 2 : 1;
      st.step = n;
      sections.forEach(function (s) { s.hidden = s.id !== (n === 'done' ? 'step-done' : 'step-' + n); });
      $$('.bk-progress__item').forEach(function (li, i) {
        var num = i + 1, btn = $('.bk-progress__btn', li), cur = num === n;
        li.classList.toggle('is-current', cur); li.classList.toggle('is-done', n !== 'done' && num < n);
        btn.disabled = !(n !== 'done' && num < n); if (cur) btn.setAttribute('aria-current', 'step'); else btn.removeAttribute('aria-current');
      });
      if (n === 1) renderClasses();
      if (n === 2) prepareStep2();
      if (n === 3) prepareStep3();
      if (n === 4) renderReview();
      renderSummary();
      if (o.push !== false && !o.replace) try { history.pushState({ bk: n }, '', location.href); } catch (e) { /* ignore */ }
      if (o.replace) try { history.replaceState({ bk: n }, '', location.href); } catch (e) { /* ignore */ }
      if (o.focus !== false) {
        var h = $('.bk-step__h', $(n === 'done' ? '#step-done' : '#step-' + n));
        if (h) h.focus({ preventScroll: true });
        var top = $('#bk-progress').hidden ? panel.getBoundingClientRect().top : $('#bk-progress').getBoundingClientRect().top;
        window.scrollTo({ top: Math.max(0, top + window.scrollY - 96), behavior: reduce ? 'auto' : 'smooth' });
        say(n === 'done' ? '' : 'Step ' + n + ' of 4: ' + $('.bk-step__h', $('#step-' + n)).textContent);
      }
    }
    window.addEventListener('popstate', function (e) {
      var n = e.state && e.state.bk; if (n) go(n, { push: false });
    });

    /* ---------- events ---------- */
    main.addEventListener('click', function (e) {
      var t;
      if ((t = e.target.closest('[data-choose]'))) { chooseClass(t.dataset.choose); return; }
      if ((t = e.target.closest('[data-clear]'))) { st.q = ''; st.cat = 'all'; $('#bk-q').value = ''; syncChips(); renderClasses(); return; }
      if ((t = e.target.closest('[data-cat]'))) { st.cat = t.dataset.cat; syncChips(); renderClasses(); return; }
      if ((t = e.target.closest('[data-goto]'))) { if (!t.disabled) go(+t.dataset.goto); return; }
      if (e.target.closest('[data-back]')) { go(Math.max(1, st.step - 1)); return; }
      if (e.target.closest('[data-next]')) { if (st.session) go(3); return; }
      if ((t = e.target.closest('.bk-day.is-open'))) { selectDate(t.dataset.date); return; }
      if ((t = e.target.closest('[data-jump]'))) { e.preventDefault(); $('#' + t.dataset.jump).focus(); return; }
    });
    function syncChips() { $$('.chip[data-cat]').forEach(function (c) { var on = c.dataset.cat === st.cat; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', String(on)); }); }
    $('#bk-q').addEventListener('input', function (e) { st.q = e.target.value; renderClasses(); });
    $('#bk-prev').addEventListener('click', function () { loadMonth(U.ymd(new Date(Date.UTC(+st.month.slice(0, 4), +st.month.slice(5) - 2, 1))).slice(0, 7)); });
    $('#bk-next').addEventListener('click', function () { loadMonth(U.ymd(new Date(Date.UTC(+st.month.slice(0, 4), +st.month.slice(5), 1))).slice(0, 7)); });
    $('#bk-jump').addEventListener('click', function () {
      var d = st.avail.nextAvailable; if (!d) return;
      var p = d.slice(0, 7) === st.month ? Promise.resolve() : loadMonth(d.slice(0, 7));
      p.then(function () { return selectDate(d); });
    });
    $('#bk-times').addEventListener('change', function (e) {
      if (e.target.name !== 'slot') return;
      st.session = st.sessions.filter(function (s) { return s.id === e.target.value; })[0];
      st.guests = Math.min(st.guests, Math.max(1, st.session.seatsLeft)); syncNext();
      say(U.fmtTime(st.session.time) + ' selected. ' + U.plural(st.session.seatsLeft, 'spot') + ' left. Press Continue.');
    });
    $('#bk-minus').addEventListener('click', function () { var g = $('#bk-guests'); g.value = Math.max(1, (+g.value || 1) - 1); onGuests(); });
    $('#bk-plus').addEventListener('click', function () { var g = $('#bk-guests'); g.value = Math.min(+g.max, (+g.value || 0) + 1); onGuests(); });
    function onGuests() { var m = guestsError(); setErr($('#bk-guests'), m); if (!m) st.guests = +$('#bk-guests').value; syncStepper(); renderSummary(); }
    $('#bk-guests').addEventListener('input', onGuests);
    ['name', 'email', 'phone', 'waiver'].forEach(function (id) {
      var el = $('#bk-' + id);
      el.addEventListener('blur', function () { if ((el.value && el.value.trim()) || el.getAttribute('aria-invalid')) setErr(el, fieldCheck(id)); });
      el.addEventListener(id === 'waiver' ? 'change' : 'input', function () { if (el.getAttribute('aria-invalid')) setErr(el, fieldCheck(id)); });
    });
    $('#bk-form').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateDetails()) return;
      readForm(); go(4);
    });
    $('#bk-pay-opts').addEventListener('change', function (e) { if (e.target.name === 'pay') st.pay = e.target.value; });
    $('#bk-confirm').addEventListener('click', confirm);
    $('#bk-bar-btn').addEventListener('click', function () {
      if (st.step === 1 && st.cls) go(2);
      else if (st.step === 2 && st.session) go(3);
      else if (st.step === 3) $('#bk-form').requestSubmit();
      else if (st.step === 4) confirm();
    });
    $('#done-ics').addEventListener('click', function () {
      U.download('nanoom-' + st.booking.ref + '.ics', U.toICS(st.booking, st.session, st.cls, manageHref(st.booking.ref)), 'text/calendar');
    });
    $('#done-copy').addEventListener('click', function () {
      var b = $('#done-copy'), ref = st.booking.ref, label = $('span', b);
      function ok() { label.textContent = 'Copied'; say('Reference copied'); setTimeout(function () { label.textContent = 'Copy'; }, 2000); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ref).then(ok, function () { window.prompt('Copy your reference:', ref); });
      else window.prompt('Copy your reference:', ref);
    });

    /* ---------- start ---------- */
    loadAll().then(function () {
      panel.setAttribute('aria-busy', 'false');
      var slug = new URLSearchParams(location.search).get('class');
      try { history.replaceState({ bk: 1 }, '', location.href); } catch (e) { /* ignore */ }
      renderSummary();
      if (slug) {
        S.getClass(slug).then(function (c) { st.cls = c; go(2, { push: false, focus: false }); }, function () { go(1, { push: false, focus: false }); });
      } else go(1, { push: false, focus: false });
    }).catch(function () {
      list.innerHTML = '<li class="bk-empty"><p>Sorry, we could not load the class list. Please refresh the page, or call us to book.</p></li>';
      panel.setAttribute('aria-busy', 'false');
    });
  }

  /* ===================================================================================================
     MANAGE BOOKING
     =================================================================================================== */
  function initManage() {
    var form = $('#mg-form'), refI = $('#mg-ref'), emailI = $('#mg-email'), res = $('#mg-result'), errBox = $('#mg-error'), cur = null;
    var qs = new URLSearchParams(location.search).get('ref') || '';
    refI.value = qs.toUpperCase();
    try { var last = JSON.parse(sessionStorage.getItem('nanoom.lastBooking') || 'null'); if (last && last.ref === refI.value) emailI.value = last.email; } catch (e) { /* ignore */ }

    function show(b) {
      cur = b;
      var s = b.session, c = b.class, cancelled = b.status !== 'confirmed';
      form.hidden = true; res.hidden = false;
      var head = $('#mg-status');
      head.className = 'bk-status ' + (cancelled ? 'is-cancelled' : 'is-ok');
      head.innerHTML = cancelled ? 'This booking was cancelled' + (b.cancelledAt ? ' on ' + esc(new Date(b.cancelledAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })) : '') + '.'
        : 'Confirmed. Reference <strong>' + esc(b.ref) + '</strong>';
      if (s.status === 'cancelled' && !cancelled) head.innerHTML += ' This session was cancelled by NaNoom. We will contact you.';
      $('#mg-review').innerHTML = bookingRows(b, s, c, false) + reviewRow('Total', '<strong>' + U.money(b.total) + '</strong>');
      $('#mg-cancel').hidden = cancelled || s.past; $('#mg-ics').hidden = cancelled;
      var h = $('#mg-h'); h.focus({ preventScroll: true }); say('Booking found.');
    }
    function lookup() {
      var ref = refI.value.trim().toUpperCase(), email = emailI.value.trim(), bad = false;
      setErr(refI, ref ? '' : 'Please enter your booking reference, for example NN-ABC123.'); if (!ref) bad = true;
      var em = U.emailRe.test(email) ? '' : 'Please enter the email address you booked with.'; setErr(emailI, em); if (em) bad = true;
      errBox.hidden = true;
      if (bad) { (ref ? emailI : refI).focus(); return; }
      S.getBooking(ref, { email: email }).then(show, function (e) { errBox.textContent = e.message || 'Something went wrong. Please try again.'; errBox.hidden = false; });
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); lookup(); });
    $('#mg-ics').addEventListener('click', function () { U.download('nanoom-' + cur.ref + '.ics', U.toICS(cur, cur.session, cur.class, manageHref(cur.ref)), 'text/calendar'); });
    var dlg = $('#mg-dialog');
    $('#mg-cancel').addEventListener('click', function () { if (dlg.showModal) dlg.showModal(); else if (window.confirm('Cancel this booking?')) doCancel(); });
    dlg.addEventListener('close', function () { if (dlg.returnValue === 'cancel') doCancel(); });
    function doCancel() {
      S.cancelBooking(cur.ref, { email: cur.email }).then(function () { return S.getBooking(cur.ref, { email: cur.email }); }).then(function (b) { show(b); say('Your booking has been cancelled.'); });
    }
    if (refI.value && emailI.value) lookup();
  }

  if (main.dataset.view === 'booking') initBooking(); else initManage();
})();
