/* NaNoom booking data layer  (window.NanoomStore)
   =====================================================================================================
   THE SWAP POINT. Every page talks to data only through this object, and every method returns a Promise.
   Today it is backed by localStorage and seeded from /data/seed.json (class catalogue and demo sessions).
   To go live, replace THIS FILE with one that has the same methods but calls a real REST API, e.g.

     listClasses(opts)            GET    /api/classes?q=&category=
     getClass(slug)               GET    /api/classes/:slug
     listCategories()             GET    /api/categories
     listSessions(opts)           GET    /api/sessions?classSlug=&date=&from=&to=&includePast=
     getSession(id)               GET    /api/sessions/:id
     getAvailability(opts)        GET    /api/classes/:slug/availability?month=YYYY-MM
     createBooking(input)         POST   /api/bookings          (server re-checks seats: 409 sold_out)
     getBooking(ref, {email})     GET    /api/bookings/:ref?email=
     cancelBooking(ref, opts)     POST   /api/bookings/:ref/cancel
     --- admin only (the server MUST authenticate and authorise these) ---
     listBookings(opts)           GET    /api/admin/bookings?sessionId=&status=
     createSession(input)         POST   /api/admin/sessions
     updateSession(id, patch)     PATCH  /api/admin/sessions/:id
     cancelSession(id)            POST   /api/admin/sessions/:id/cancel
     exportBookingsCSV()          GET    /api/admin/bookings.csv
     getStats()                   GET    /api/admin/stats
     resetDemoData()              (demo only; drop it)
     subscribe(cb)                optional (polling or SSE); localStorage sync across tabs in this version

   Rules a backend must keep: seat counts and validation are decided on the server; a payment step
   (Stripe/Square) belongs between "validate" and "confirm" inside createBooking on the server, with the
   booking staying 'pending' until the payment provider confirms. Errors are StoreError with a `code`
   (validation | sold_out | closed | not_found | forbidden) and, for validation, a `fields` map.
   ===================================================================================================== */
(function (global) {
  'use strict';

  var KEY = 'nanoom.booking.v1';
  var SCRIPT_SRC = (document.currentScript && document.currentScript.src) || location.href;
  var ROOT = new URL('../../', SCRIPT_SRC).href;           // site root, e.g. http://localhost:5180/
  var SEED_URL = ROOT + 'data/seed.json';
  var LATENCY = 40;                                       // ms, mimics a network round trip so the UI handles async honestly

  /* ---------- storage (falls back to memory when localStorage is blocked) ---------- */
  var mem = null;
  function readRaw() { try { return localStorage.getItem(KEY); } catch (e) { return mem; } }
  function writeRaw(s) { try { localStorage.setItem(KEY, s); } catch (e) { mem = s; } }

  function StoreError(code, message, fields) {
    var e = new Error(message); e.name = 'StoreError'; e.code = code; if (fields) e.fields = fields; return e;
  }
  function later(fn) {
    return new Promise(function (res, rej) {
      setTimeout(function () { try { res(fn()); } catch (e) { rej(e); } }, LATENCY);
    });
  }

  /* ---------- seed + state ---------- */
  var seed = null, seedPromise = null, state = null;
  function loadSeed() {
    if (!seedPromise) {
      seedPromise = fetch(SEED_URL, { cache: 'no-cache' }).then(function (r) {
        if (!r.ok) throw new Error('Could not load ' + SEED_URL);
        return r.json();
      }).then(function (s) { seed = s; return s; });
    }
    return seedPromise;
  }
  function freshState() {
    return {
      v: 1, seedGenerated: seed.generated,
      sessions: JSON.parse(JSON.stringify(seed.sessions)),
      bookings: JSON.parse(JSON.stringify(seed.bookings)), nextSession: 5000
    };
  }
  function ready() {
    return loadSeed().then(function () {
      if (state) return;
      var raw = readRaw(), s = null;
      try { s = raw ? JSON.parse(raw) : null; } catch (e) { s = null; }
      if (!s || s.v !== 1 || !Array.isArray(s.sessions) || !Array.isArray(s.bookings)) { s = freshState(); writeRaw(JSON.stringify(s)); }
      state = s;
    });
  }
  function save() { writeRaw(JSON.stringify(state)); }
  function reload() { try { var s = JSON.parse(readRaw()); if (s && s.v === 1) state = s; } catch (e) { /* keep */ } }
  function op(fn) { return ready().then(function () { return later(function () { reload(); return fn(); }); }); }

  /* ---------- time helpers (Pacific wall clock) ---------- */
  var ptFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  function nowPT() {
    var o = {}; ptFmt.formatToParts(new Date()).forEach(function (p) { o[p.type] = +p.value; });
    return { date: o.year + '-' + pad(o.month) + '-' + pad(o.day), minutes: Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute) / 60000 };
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function startMinutes(s) { var d = s.date.split('-'), t = s.time.split(':'); return Date.UTC(+d[0], +d[1] - 1, +d[2], +t[0], +t[1]) / 60000; }
  function isPast(s) { return startMinutes(s) <= nowPT().minutes; }
  function isClosed(s) { return startMinutes(s) - seed.settings.cutoffMinutes <= nowPT().minutes; }

  /* ---------- derived data ---------- */
  function classBySlug(slug) { for (var i = 0; i < seed.classes.length; i++) if (seed.classes[i].slug === slug) return seed.classes[i]; return null; }
  function booked(sessionId) {
    var n = 0; state.bookings.forEach(function (b) { if (b.sessionId === sessionId && b.status === 'confirmed') n += b.guests; }); return n;
  }
  function decorate(s) {
    var b = booked(s.id), c = classBySlug(s.classSlug);
    var left = Math.max(0, s.capacity - b), closed = isClosed(s);
    return {
      id: s.id, classSlug: s.classSlug, className: c ? c.name : s.classSlug, price: c ? c.price : 0, durationMin: c ? c.durationMin : 120,
      date: s.date, time: s.time, capacity: s.capacity, status: s.status, booked: b, seatsLeft: left,
      past: isPast(s), closed: closed, bookable: s.status === 'open' && !closed && left > 0
    };
  }
  function cmpSession(a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.time < b.time ? -1 : a.time > b.time ? 1 : 0; }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }

  function ref() {
    var A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = '';
    var buf = new Uint8Array(6); (global.crypto || global.msCrypto).getRandomValues(buf);
    for (var i = 0; i < 6; i++) r += A[buf[i] % A.length];
    return 'NN-' + r;
  }
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /* =====================================================================================================
     PUBLIC API
     ===================================================================================================== */
  var Store = {
    mode: 'local', root: ROOT,

    listClasses: function (o) {
      o = o || {};
      return op(function () {
        var q = (o.q || '').trim().toLowerCase(), upcoming = {};
        state.sessions.forEach(function (s) { var d = decorate(s); if (s.status === 'open' && !d.closed) upcoming[s.classSlug] = true; });
        return copy(seed.classes.filter(function (c) {
          if (o.category && o.category !== 'all' && c.category !== o.category) return false;
          if (o.onlyWithSessions && !upcoming[c.slug]) return false;
          if (o.onlyBookable && !c.bookable && !upcoming[c.slug]) return false;
          if (q && (c.name + ' ' + c.tagline + ' ' + c.cook + ' ' + c.categoryLabel).toLowerCase().indexOf(q) < 0) return false;
          return true;
        }));
      });
    },
    getClass: function (slug) { return op(function () { var c = classBySlug(slug); if (!c) throw StoreError('not_found', 'Class not found'); return copy(c); }); },
    listCategories: function () {
      return op(function () {
        var seen = {}, out = [];
        seed.classes.forEach(function (c) { if (!seen[c.category]) { seen[c.category] = 1; out.push({ id: c.category, label: c.categoryLabel }); } });
        return out;
      });
    },
    getSettings: function () { return op(function () { return copy(seed.settings); }); },

    /* opts: classSlug, date, from, to (YYYY-MM-DD), includePast, includeCancelled */
    listSessions: function (o) {
      o = o || {};
      return op(function () {
        return state.sessions.map(decorate).filter(function (s) {
          if (o.classSlug && s.classSlug !== o.classSlug) return false;
          if (o.date && s.date !== o.date) return false;
          if (o.from && s.date < o.from) return false;
          if (o.to && s.date > o.to) return false;
          if (!o.includePast && s.past) return false;
          if (!o.includeCancelled && s.status !== 'open') return false;
          return true;
        }).sort(cmpSession);
      });
    },
    getSession: function (id) {
      return op(function () {
        for (var i = 0; i < state.sessions.length; i++) if (state.sessions[i].id === id) return decorate(state.sessions[i]);
        throw StoreError('not_found', 'Session not found');
      });
    },
    /* Which days of a month have sessions. Also returns the first bookable date overall (for "jump to next available"). */
    getAvailability: function (o) {
      return op(function () {
        var all = state.sessions.map(decorate).filter(function (s) { return s.classSlug === o.classSlug && s.status === 'open' && !s.closed; }).sort(cmpSession);
        var days = {}, next = null, months = {};
        all.forEach(function (s) {
          months[s.date.slice(0, 7)] = 1;
          if (!next && s.bookable) next = s.date;
          if (o.month && s.date.slice(0, 7) !== o.month) return;
          var d = days[s.date] || (days[s.date] = { date: s.date, sessions: 0, seatsLeft: 0 });
          d.sessions++; d.seatsLeft += s.seatsLeft;
        });
        var ms = Object.keys(months).sort();
        return { classSlug: o.classSlug, month: o.month || null, days: days, nextAvailable: next, firstMonth: ms[0] || null, lastMonth: ms[ms.length - 1] || null };
      });
    },

    /* input: sessionId, guests, name, email, phone, notes, waiverAccepted, paymentMethod */
    createBooking: function (i) {
      return op(function () {
        var f = {}, s = null;
        state.sessions.forEach(function (x) { if (x.id === i.sessionId) s = x; });
        if (!s) throw StoreError('not_found', 'That session no longer exists.');
        var name = String(i.name || '').trim(), email = String(i.email || '').trim(), phone = String(i.phone || '').trim();
        var guests = Math.floor(Number(i.guests));
        if (name.length < 2) f.name = 'Please enter your name.';
        if (!emailRe.test(email)) f.email = 'Please enter a valid email address.';
        if (phone.replace(/\D/g, '').length < 10) f.phone = 'Please enter a phone number.';
        if (!(guests >= 1)) f.guests = 'Please choose at least 1 guest.';
        if (!i.waiverAccepted) f.waiver = 'Please accept the waiver and policy.';
        if (Object.keys(f).length) throw StoreError('validation', 'Please check the highlighted fields.', f);
        var d = decorate(s);
        if (d.status !== 'open') throw StoreError('closed', 'Sorry, this session was cancelled.');
        if (d.closed) throw StoreError('closed', 'Sorry, booking for this session has closed.');
        if (d.seatsLeft < 1) throw StoreError('sold_out', 'Sorry, this session just sold out.');
        if (guests > d.seatsLeft) throw StoreError('sold_out', 'Only ' + d.seatsLeft + (d.seatsLeft === 1 ? ' spot is' : ' spots are') + ' left for this session.', { guests: 'Only ' + d.seatsLeft + ' left.' });
        var cls = classBySlug(s.classSlug), r;
        do { r = ref(); } while (state.bookings.some(function (b) { return b.ref === r; }));
        var total = Math.round(cls.price * guests * 100) / 100;
        var b = {
          ref: r, sessionId: s.id, guests: guests, name: name, email: email, phone: phone,
          notes: String(i.notes || '').trim().slice(0, 1000), waiver: true, status: 'confirmed',
          // payment placeholder: replace with the provider's intent/charge id when Stripe or Square is added
          payment: { method: i.paymentMethod || 'pay_at_class', status: 'unpaid', amount: total, providerId: null },
          total: total, createdAt: new Date().toISOString(), cancelledAt: null
        };
        state.bookings.push(b); save();
        return copy(b);
      });
    },
    getBooking: function (r, o) {
      return op(function () {
        r = String(r || '').trim().toUpperCase();
        var b = state.bookings.filter(function (x) { return x.ref === r; })[0];
        var email = String((o && o.email) || '').trim().toLowerCase();
        if (!b || (!(o && o.admin) && b.email.toLowerCase() !== email)) throw StoreError('not_found', 'We could not find a booking with that reference and email.');
        var out = copy(b); out.session = decorate(state.sessions.filter(function (s) { return s.id === b.sessionId; })[0]); out.class = copy(classBySlug(out.session.classSlug));
        return out;
      });
    },
    cancelBooking: function (r, o) {
      o = o || {};
      return op(function () {
        r = String(r || '').trim().toUpperCase();
        var b = state.bookings.filter(function (x) { return x.ref === r; })[0];
        if (!b || (o.by !== 'admin' && b.email.toLowerCase() !== String(o.email || '').trim().toLowerCase())) throw StoreError('not_found', 'Booking not found.');
        if (b.status !== 'confirmed') return copy(b);
        b.status = 'cancelled'; b.cancelledBy = o.by === 'admin' ? 'admin' : 'guest'; b.cancelledAt = new Date().toISOString(); save();
        return copy(b);
      });
    },

    /* ---------- admin (a real backend must authenticate these) ---------- */
    listBookings: function (o) {
      o = o || {};
      return op(function () {
        return copy(state.bookings.filter(function (b) {
          return (!o.sessionId || b.sessionId === o.sessionId) && (!o.status || b.status === o.status);
        }).sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; }));
      });
    },
    createSession: function (i) {
      return op(function () {
        var s = validateSession(i, null);
        s.id = 's' + (state.nextSession++); s.status = 'open'; state.sessions.push(s); save();
        return decorate(s);
      });
    },
    updateSession: function (id, patch) {
      return op(function () {
        var s = state.sessions.filter(function (x) { return x.id === id; })[0];
        if (!s) throw StoreError('not_found', 'Session not found');
        var v = validateSession(Object.assign({}, s, patch), s);
        s.classSlug = v.classSlug; s.date = v.date; s.time = v.time; s.capacity = v.capacity; save();
        return decorate(s);
      });
    },
    /* cancels the session and every confirmed booking on it */
    cancelSession: function (id) {
      return op(function () {
        var s = state.sessions.filter(function (x) { return x.id === id; })[0];
        if (!s) throw StoreError('not_found', 'Session not found');
        s.status = 'cancelled'; var n = 0;
        state.bookings.forEach(function (b) {
          if (b.sessionId === id && b.status === 'confirmed') { b.status = 'cancelled'; b.cancelledBy = 'admin'; b.cancelledAt = new Date().toISOString(); n++; }
        });
        save(); var d = decorate(s); d.bookingsCancelled = n; return d;
      });
    },
    getStats: function () {
      return op(function () {
        var up = state.sessions.map(decorate).filter(function (s) { return !s.past && s.status === 'open'; });
        var ids = {}; up.forEach(function (s) { ids[s.id] = 1; });
        var bks = state.bookings.filter(function (b) { return b.status === 'confirmed' && ids[b.sessionId]; });
        return { upcomingSessions: up.length, bookings: bks.length, guests: bks.reduce(function (n, b) { return n + b.guests; }, 0), revenue: bks.reduce(function (n, b) { return n + b.total; }, 0),
                 seatsLeft: up.reduce(function (n, s) { return n + s.seatsLeft; }, 0) };
      });
    },
    exportBookingsCSV: function () {
      return op(function () {
        function cell(v) {
          v = v == null ? '' : String(v);
          if (/^[=+\-@\t\r]/.test(v)) v = "'" + v;                    // neutralise spreadsheet formulas
          return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
        }
        var head = ['reference', 'status', 'class', 'session_date', 'session_time', 'guests', 'total_usd', 'payment', 'name', 'email', 'phone', 'notes', 'booked_at'];
        var rows = state.bookings.slice().sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; }).map(function (b) {
          var s = state.sessions.filter(function (x) { return x.id === b.sessionId; })[0] || {}, c = classBySlug(s.classSlug) || {};
          return [b.ref, b.status, c.name, s.date, s.time, b.guests, b.total.toFixed(2), b.payment.method + ' / ' + b.payment.status, b.name, b.email, b.phone, b.notes, b.createdAt].map(cell).join(',');
        });
        return [head.join(',')].concat(rows).join('\r\n') + '\r\n';
      });
    },
    /* demo only: wipe local data and re-seed */
    resetDemoData: function () {
      seedPromise = null;
      return loadSeed().then(function () { state = freshState(); writeRaw(JSON.stringify(state)); return later(function () { return true; }); });
    },
    /* cb is called when another tab changes the data. Returns an unsubscribe function. */
    subscribe: function (cb) {
      function h(e) { if (!e.key || e.key === KEY) { reload(); cb(); } }
      window.addEventListener('storage', h);
      return function () { window.removeEventListener('storage', h); };
    }
  };

  function validateSession(i, existing) {
    var f = {}, cap = Math.floor(Number(i.capacity));
    if (!classBySlug(i.classSlug)) f.classSlug = 'Please choose a class.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(i.date || '')) f.date = 'Please choose a date.';
    if (!/^\d{2}:\d{2}$/.test(i.time || '')) f.time = 'Please choose a start time.';
    if (!(cap >= 1 && cap <= 40)) f.capacity = 'Capacity must be between 1 and 40.';
    else if (existing && cap < booked(existing.id)) f.capacity = 'Capacity cannot be lower than the ' + booked(existing.id) + ' seats already booked.';
    if (Object.keys(f).length) throw StoreError('validation', 'Please check the highlighted fields.', f);
    return { classSlug: i.classSlug, date: i.date, time: i.time, capacity: cap };
  }

  global.NanoomStore = Store;
})(window);
