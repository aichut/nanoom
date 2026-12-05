/* NaNoom — interactions and motion.
   Part 1 (always on): header state, mobile menu, class filters, detail modal.
   Part 2 (only when motion is allowed and GSAP loaded): Lenis smooth scroll, reveals, parallax,
   pinned horizontal story, counters, magnetic buttons, cursor. With prefers-reduced-motion
   the <html> element never gets the .motion class, so all content is simply visible. */
(function () {
  'use strict';

  /* ---------------------------------------------------------------------
     CONTACT FORM ENDPOINT
     Paste a form-backend URL here (Formspree style: it must accept a POST of
     FormData and answer JSON), for example 'https://formspree.io/f/abcdwxyz'.
     Basin, Getform, Formspark, Netlify Forms proxies etc. work the same way.
     While this is empty the form falls back to opening the visitor's email
     app with a prefilled message to CONTACT_EMAIL (no data is sent by us).
     --------------------------------------------------------------------- */
  var FORM_ENDPOINT = '';
  var CONTACT_EMAIL = 'NaNoomSeattle@gmail.com';
  var THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

  var doc = document, root = doc.documentElement;
  var SCRIPT_SRC = (doc.currentScript && doc.currentScript.src) || location.href;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var motion = !reduce && hasGsap && root.classList.contains('motion');
  var lenis = null;
  if (!motion) root.classList.remove('motion');
  window.__nanoomReady = true;

  var header = $('#site-header');
  var year = $('[data-year]'); if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- header: shrink on scroll, hide on scroll down ---------- */
  var lastY = window.scrollY, ticking = false;
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 24);
    var menuOpen = header.classList.contains('menu-open');
    if (!menuOpen && y > 600 && y > lastY + 4) header.classList.add('is-hidden');
    else if (y < lastY - 4 || y <= 600) header.classList.remove('is-hidden');
    lastY = y; ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  header.addEventListener('focusin', function () { header.classList.remove('is-hidden'); });
  onScroll();

  /* ---------- mobile menu ---------- */
  var toggle = $('.menu-toggle'), nav = $('#nav');
  var mqDesktop = window.matchMedia('(min-width: 1140px)');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    header.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    root.style.overflow = open ? 'hidden' : '';
    if (lenis) { if (open) lenis.stop(); else lenis.start(); }
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
    });
    // keep focus inside header + menu while it is open
    doc.addEventListener('focusin', function (e) {
      if (toggle.getAttribute('aria-expanded') === 'true' && !header.contains(e.target)) toggle.focus();
    });
    mqDesktop.addEventListener('change', function () { setMenu(false); });
  }

  /* ---------- anchor links ---------- */
  function scrollToTarget(el, immediate) {
    var offset = -((header ? 64 : 0) + 8);
    if (lenis) lenis.scrollTo(el, { offset: offset, immediate: !!immediate, duration: 1.4 });
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: reduce ? 'auto' : 'smooth' });
  }
  doc.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    var el = id ? doc.getElementById(id) : null;
    if (!el) return;
    e.preventDefault();
    if (id === 'top') { if (lenis) lenis.scrollTo(0, { duration: 1.4 }); else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }
    else scrollToTarget(el);
    history.pushState(null, '', '#' + id);
    if (id !== 'top') { el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }
  });

  /* ---------- class filters ---------- */
  var chips = $$('.chip[data-filter]'), cards = $$('.card[data-cat]'), status = $('#filter-status'), bar = $('.filters');
  function pageRect(el) { var r = el.getBoundingClientRect(); return { x: r.left + window.scrollX, y: r.top + window.scrollY }; }
  function applyFilter(cat, animate) {
    var flip = motion && animate, first = new Map(), shown = [];
    if (flip) cards.forEach(function (c) { if (!c.hidden) first.set(c, pageRect(c)); });
    chips.forEach(function (c) { var on = c.dataset.filter === cat; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', String(on)); });
    cards.forEach(function (card) { var show = cat === 'all' || card.dataset.cat === cat; card.hidden = !show; if (show) shown.push(card); });
    $$('[data-group]').forEach(function (g) {
      var n = $$('.card:not([hidden])', g).length; g.hidden = n === 0;
      var c = $('[data-group-count]', g); if (c) c.textContent = n + (n === 1 ? ' class' : ' classes');
    });
    if (status) status.textContent = shown.length + (shown.length === 1 ? ' class shown' : ' classes shown');
    if (flip) {
      // FLIP: cards that stay glide from their old spot, new ones fade and scale in
      gsap.killTweensOf(cards);
      gsap.set(shown, { clearProps: 'transform' });
      var fresh = [];
      shown.forEach(function (card) {
        var a = first.get(card);
        if (!a) { fresh.push(card); return; }
        var b = pageRect(card);
        gsap.fromTo(card, { x: a.x - b.x, y: a.y - b.y, opacity: 1 }, { x: 0, y: 0, opacity: 1, duration: .7, ease: 'power3.inOut', clearProps: 'transform' });
      });
      gsap.fromTo(fresh, { opacity: 0, scale: .94, y: 16 }, { opacity: 1, scale: 1, y: 0, duration: .55, delay: .15, ease: 'power3.out', stagger: .035, clearProps: 'transform' });
      ScrollTrigger.refresh();
    }
  }
  function updateFades() {
    if (!bar) return;
    bar.classList.toggle('is-scrolled', bar.scrollLeft > 4);
    bar.classList.toggle('is-end', bar.scrollLeft + bar.clientWidth >= bar.scrollWidth - 4);
  }
  if (bar) {
    bar.addEventListener('scroll', updateFades, { passive: true });
    window.addEventListener('resize', updateFades);
    updateFades();
  }
  chips.forEach(function (c) { c.addEventListener('click', function () {
    applyFilter(c.dataset.filter, true);
    // bring the active chip fully into view inside the scrolling row
    if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: c.offsetLeft - (bar.clientWidth - c.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
    // the list just changed height: keep the filter bar (and the first results) in view
    var top = bar.getBoundingClientRect().top;
    if (top < 60 || top > window.innerHeight * .6) scrollToTarget(bar);
  }); });

  /* ---------- class detail modal ---------- */
  var dialog = $('#class-dialog'), lastTrigger = null;
  function openCard(card, trigger) {
    if (!dialog || !dialog.showModal) return false;
    var im = $('.card__media img', card), media = $('.modal__media', dialog);
    media.innerHTML = '';
    if (im) { var c = im.cloneNode(); c.removeAttribute('loading'); c.setAttribute('sizes', '(min-width: 800px) 420px, 92vw'); media.appendChild(c); }
    $('#modal-cat').textContent = $('.card__cat', card).textContent;
    $('#modal-title').textContent = $('.card__title', card).textContent;
    $('#modal-meta').innerHTML = $('.card__meta', card).innerHTML;
    $('#modal-desc').innerHTML = $('.card__desc', card).innerHTML;
    var actions = $('#modal-actions'); actions.innerHTML = '';
    var btn = $('.btn--card', card); if (btn) { var b = btn.cloneNode(true); b.classList.add('btn--lg'); actions.appendChild(b); }
    lastTrigger = trigger || null;
    dialog.showModal();
    $('.modal__body', dialog).scrollTop = 0; $('.modal__inner', dialog).scrollTop = 0;
    if (lenis) lenis.stop();
    return true;
  }
  if (dialog) {
    doc.addEventListener('click', function (e) {
      var summary = e.target.closest('.card__details summary');
      var media = e.target.closest('.card__media');
      if (!summary && !media) return;
      var card = e.target.closest('.card');
      if (card && openCard(card, summary || $('.card__details summary', card)) && summary) e.preventDefault();
    });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', function () {
      if (lenis) lenis.start();
      if (lastTrigger) lastTrigger.focus({ preventScroll: true });
    });
  }

  /* ---------- US phone auto-format: (206) 555-0123 ---------- */
  function fmtPhone(raw) {
    var d = String(raw).replace(/\D/g, '');
    if (d.charAt(0) === '1') d = d.slice(1);
    d = d.slice(0, 10);
    if (!d) return '';
    if (d.length <= 3) return '(' + d;
    if (d.length <= 6) return '(' + d.slice(0, 3) + ') ' + d.slice(3);
    return '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6);
  }
  doc.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || el.tagName !== 'INPUT' || el.type !== 'tel') return;
    var v = el.value, pos = el.selectionStart == null ? v.length : el.selectionStart;
    var digitsBefore = v.slice(0, pos).replace(/\D/g, '').length;
    var del = e.inputType && e.inputType.indexOf('deleteContentBackward') === 0;
    var plain = v.replace(/\D/g, '');
    // backspace over a formatting character (space, ")" or "-") removes the digit before it instead of doing nothing
    if (del && el._ph && plain === el._ph.replace(/\D/g, '') && digitsBefore > 0) {
      var i = 0, n = 0; while (i < v.length && n < digitsBefore - 1) { if (/\d/.test(v.charAt(i))) n++; i++; }
      while (i < v.length && !/\d/.test(v.charAt(i))) i++;
      v = v.slice(0, i) + v.slice(i + 1); digitsBefore--;
    }
    var out = fmtPhone(v);
    if (v.replace(/\D/g, '').charAt(0) === '1' && digitsBefore > 0) digitsBefore--; // leading 1 / +1 is dropped
    el.value = out; el._ph = out;
    var c = 0, seen = 0; if (digitsBefore > 0) { while (c < out.length && seen < digitsBefore) { if (/\d/.test(out.charAt(c))) seen++; c++; } }
    try { el.setSelectionRange(c, c); } catch (x) { /* ignore */ }
  }, true);
  function phoneOk(v) { var d = String(v).replace(/\D/g, ''); if (d.charAt(0) === '1') d = d.slice(1); return d.length === 10; }

  /* ---------- contact form (inline + drawer) ---------- */
  var drawer = $('#contact-dialog'), drawerTrigger = null;
  var MESSAGES = {
    name: 'Please enter your name.',
    email: 'Please enter a valid email address, for example name@example.com.',
    phone: 'Please enter a 10-digit phone number, for example (206) 555-0123, or leave this empty.',
    type: 'Please choose an inquiry type.',
    date: 'Please choose a date from today onward.',
    group: 'Group size must be a whole number of 1 or more.',
    message: 'Please tell us a little about what you have in mind.'
  };
  function todayISO() { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); }
  function fieldError(el) {
    var v = el.value.trim(), n = el.name;
    if (n === 'name') return v.length >= 2 ? '' : MESSAGES.name;
    if (n === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : MESSAGES.email;
    if (n === 'phone') return !v || phoneOk(v) ? '' : MESSAGES.phone;
    if (n === 'type') return v ? '' : MESSAGES.type;
    if (n === 'date') return !v || v >= todayISO() ? '' : MESSAGES.date;
    if (n === 'group') return !v || (/^\d+$/.test(v) && +v >= 1) ? '' : MESSAGES.group;
    if (n === 'message') return v.length >= 5 ? '' : MESSAGES.message;
    return '';
  }
  function showError(el, msg) {
    var box = doc.getElementById(el.id + '-error');
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    if (box) box.textContent = msg;
  }
  function formControls(form) { return $$('input, select, textarea', form).filter(function (el) { return el.name && el.name !== '_gotcha'; }); }
  function setupForm(form) {
    var success = form.nextElementSibling, status = $('.form__status', form), submit = $('[type="submit"]', form);
    form.noValidate = true;
    var date = form.elements.date; if (date) date.min = todayISO();
    formControls(form).forEach(function (el) {
      el.addEventListener('blur', function () { if (el.value.trim() || el.getAttribute('aria-invalid')) showError(el, fieldError(el)); });
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid')) showError(el, fieldError(el)); });
    });
    function done(viaMail) {
      $('[data-success-title]', success).textContent = viaMail ? 'Almost done' : 'Thank you!';
      $('[data-success-text]', success).textContent = viaMail
        ? 'Your email app should now be open with your message filled in. Press send there and we will get back to you. If nothing opened, write to us at ' + CONTACT_EMAIL + '.'
        : 'Your message is on its way. We will get back to you as soon as we can.';
      form.hidden = true; success.hidden = false; success.focus();
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null;
      formControls(form).forEach(function (el) { var m = fieldError(el); showError(el, m); if (m && !first) first = el; });
      status.hidden = true;
      if (first) { first.focus(); return; }
      if (form.elements._gotcha && form.elements._gotcha.value) { done(false); return; }   // bots
      var f = form.elements, lines = [
        'Name: ' + f.name.value.trim(), 'Email: ' + f.email.value.trim(), 'Phone: ' + (f.phone.value.trim() || '-'),
        'Inquiry type: ' + f.type.value, 'Preferred date: ' + (f.date.value || '-'), 'Group size: ' + (f.group.value || '-'), '', f.message.value.trim()
      ];
      var subject = 'Website inquiry: ' + f.type.value + ' (' + f.name.value.trim() + ')';
      if (!FORM_ENDPOINT) {
        var a = doc.createElement('a');
        a.href = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
        a.click(); done(true); return;
      }
      var data = new FormData(form); data.append('_subject', subject);
      form.classList.add('is-sending'); submit.disabled = true;
      fetch(FORM_ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); done(false); })
        .catch(function () {
          status.textContent = 'Sorry, your message could not be sent. Please try again, or email us at ' + CONTACT_EMAIL + '.';
          status.hidden = false;
        })
        .then(function () { form.classList.remove('is-sending'); submit.disabled = false; });
    });
    $('[data-form-reset]', success).addEventListener('click', function () {
      form.reset(); formControls(form).forEach(function (el) { showError(el, ''); });
      success.hidden = true; form.hidden = false; form.elements.name.focus();
    });
  }
  $$('[data-contact-form]').forEach(setupForm);

  if (drawer && drawer.showModal) {
    doc.addEventListener('click', function (e) {
      var t = e.target.closest('[data-open-form]');
      if (!t) return;
      e.preventDefault();
      var inClassDialog = dialog && dialog.contains(t);
      drawerTrigger = inClassDialog ? lastTrigger : t;
      if (inClassDialog) { lastTrigger = null; dialog.close(); }
      var form = $('[data-contact-form]', drawer), success = form.nextElementSibling;
      if (!success.hidden) { success.hidden = true; form.hidden = false; form.reset(); }
      if (t.dataset.inquiry) form.elements.type.value = t.dataset.inquiry;
      if (t.dataset.class) {
        var msg = form.elements.message, line = 'I would like to request this class: ' + t.dataset.class + '.';
        if (!msg.value.trim() || /^I would like to request this class: /.test(msg.value)) msg.value = line + '\n';
      }
      drawer.showModal();
      $('.drawer__inner', drawer).scrollTop = 0;
      form.elements.name.focus({ preventScroll: true });
      if (lenis) lenis.stop();
    });
    drawer.addEventListener('click', function (e) { if (e.target === drawer) drawer.close(); });
    drawer.addEventListener('close', function () {
      if (lenis) lenis.start();
      if (drawerTrigger && doc.contains(drawerTrigger)) drawerTrigger.focus({ preventScroll: true });
    });
  }

  /* ---------- hero three.js background ----------
     Starts soon after DOMContentLoaded (this file is deferred), in an idle slot, never later than 1.5 s.
     hero-scene.js is a classic script so it also loads when the page is opened straight from disk. */
  var fx = $('.hero__fx');
  if (fx) {
    var startFx = function () {
      var sc = doc.createElement('script');
      sc.src = new URL('hero-scene.js' + (SCRIPT_SRC.indexOf('?') > -1 ? SCRIPT_SRC.slice(SCRIPT_SRC.indexOf('?')) : ''), SCRIPT_SRC).href;
      sc.async = true;
      sc.onload = function () {
        if (!window.NanoomHero) return;
        window.NanoomHero.init(fx, { threeUrl: THREE_URL, reducedMotion: reduce }).catch(function () { /* decorative: the CSS wash stays */ });
      };
      doc.head.appendChild(sc);
    };
    /* Deferred so building the models never competes with first paint / interactivity:
       start on the first user interaction, or once the page has loaded and settled (~2.5 s), whichever comes first. */
    var fxStarted = false;
    var kickFx = function () {
      if (fxStarted) return; fxStarted = true;
      ['pointermove', 'pointerdown', 'touchstart', 'keydown', 'wheel', 'scroll'].forEach(function (t) { window.removeEventListener(t, kickFx, { passive: true }); });
      if ('requestIdleCallback' in window) requestIdleCallback(startFx, { timeout: 800 }); else setTimeout(startFx, 50);
    };
    ['pointermove', 'pointerdown', 'touchstart', 'keydown', 'wheel', 'scroll'].forEach(function (t) { window.addEventListener(t, kickFx, { passive: true }); });
    var afterLoad = function () { setTimeout(kickFx, 2500); };
    if (doc.readyState === 'complete') afterLoad(); else window.addEventListener('load', afterLoad);
  }

  if (!motion) return;

  /* =====================================================================
     MOTION
     ===================================================================== */
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out' });

  /* ---------- Lenis smooth scroll ---------- */
  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- masked word reveals for headings ---------- */
  function splitWords(el, outer, inner) {
    var walker = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var parts = node.nodeValue.split(/(\s+)/), frag = doc.createDocumentFragment();
      parts.forEach(function (p) {
        if (!p) return;
        if (/^\s+$/.test(p)) { frag.appendChild(doc.createTextNode(' ')); return; }
        var o = doc.createElement('span'); o.className = outer;
        if (inner) { var i = doc.createElement('span'); i.className = inner; i.textContent = p; o.appendChild(i); } else o.textContent = p;
        frag.appendChild(o);
      });
      node.parentNode.replaceChild(frag, node);
    });
  }
  $$('[data-split]').forEach(function (el) {
    splitWords(el, 'w', 'wi');
    var inner = $$('.wi', el);
    gsap.set(inner, { yPercent: 110 });
    el.classList.add('is-split');
    ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: function () {
      gsap.to(inner, { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: .07 });
    } });
  });

  /* ---------- scrubbed statement ---------- */
  $$('[data-words]').forEach(function (el) {
    splitWords(el, 'ww');
    gsap.to($$('.ww', el), { opacity: 1, ease: 'none', stagger: .5, scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 55%', scrub: .5 } });
  });

  /* ---------- staggered reveals ---------- */
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%', once: true,
    onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: 1, stagger: .09, overwrite: true }); }
  });
  // class cards get their own batch so rows stagger nicely
  if (cards.length) gsap.set(cards, { opacity: 0, y: 40 });
  if (cards.length) ScrollTrigger.batch(cards, {
    start: 'top 92%', once: true,
    onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: .9, stagger: .08, overwrite: true, clearProps: 'transform' }); }
  });

  /* ---------- parallax imagery ---------- */
  $$('[data-parallax]').forEach(function (im) {
    var amt = parseFloat(im.dataset.parallax) || 8;
    var wrap = im.closest('[data-parallax-wrap]') || im.parentNode;
    gsap.fromTo(im, { yPercent: -amt }, { yPercent: amt, ease: 'none', scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  if ($('.hero__seal')) gsap.to('.hero__seal', { yPercent: -60, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* ---------- marquee reacts to scroll direction/velocity ---------- */
  var mTrack = $('.marquee__track');
  if (mTrack && mTrack.getAnimations) {
    var skew = gsap.quickTo(mTrack, 'skewX', { duration: .5, ease: 'power3.out' });
    ScrollTrigger.create({ trigger: '.marquee', start: 'top bottom', end: 'bottom top', onUpdate: function (self) {
      var v = gsap.utils.clamp(-1, 1, self.getVelocity() / 2500);
      skew(v * -8);
      var a = mTrack.getAnimations()[0]; if (a) a.playbackRate = 1 + Math.abs(v) * 3;
    } });
  }

  /* ---------- counters ---------- */
  $$('[data-count]').forEach(function (el) {
    var end = parseFloat(el.dataset.count), o = { v: 0 };
    el.textContent = '0';
    ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: function () {
      gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out', onUpdate: function () { el.textContent = String(Math.round(o.v)); } });
    } });
  });

  /* ---------- how it works: pinned horizontal story (desktop) ---------- */
  var mm = gsap.matchMedia();
  mm.add('(min-width: 1024px)', function () {
    var pin = $('.how__pin'), track = $('.how__track'), bar = $('.how__progress span');
    if (!pin || !track) return;
    var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
    var tween = gsap.to(track, { x: function () { return -dist(); }, ease: 'none', scrollTrigger: {
      trigger: pin, start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: .6, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: function (self) { if (bar) gsap.set(bar, { scaleX: self.progress }); }
    } });
    $$('.how__step', track).forEach(function (step) {
      gsap.from($$('.how__num, h3, p, .link-arrow', step), { opacity: 0, y: 40, duration: .9, stagger: .08,
        scrollTrigger: { trigger: step, containerAnimation: tween, start: 'left 78%', toggleActions: 'play none none reverse' } });
      gsap.fromTo($('.how__media img', step), { scale: 1.25 }, { scale: 1, ease: 'none',
        scrollTrigger: { trigger: step, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
    });
  });
  mm.add('(max-width: 1023.98px)', function () {
    $$('.how__step').forEach(function (step) {
      gsap.from(step, { opacity: 0, y: 50, duration: 1, scrollTrigger: { trigger: step, start: 'top 85%', once: true } });
    });
  });

  /* ---------- pointer effects (desktop) ---------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('[data-magnetic]').forEach(function (el) {
      var xTo = gsap.quickTo(el, 'x', { duration: .5, ease: 'power3.out' }), yTo = gsap.quickTo(el, 'y', { duration: .5, ease: 'power3.out' });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * .28); yTo((e.clientY - (r.top + r.height / 2)) * .4);
      });
      el.addEventListener('pointerleave', function () { gsap.to(el, { x: 0, y: 0, duration: .9, ease: 'elastic.out(1, .4)', overwrite: true }); });
    });

    var cursor = $('.cursor');
    if (cursor) {
      var cx = gsap.quickTo(cursor, 'x', { duration: .35, ease: 'power3.out' }), cy = gsap.quickTo(cursor, 'y', { duration: .35, ease: 'power3.out' });
      window.addEventListener('pointermove', function (e) {
        cx(e.clientX); cy(e.clientY);
        cursor.classList.toggle('is-active', !!(e.target.closest && e.target.closest('.card__media')));
      }, { passive: true });
      doc.addEventListener('pointerleave', function () { cursor.classList.remove('is-active'); });
      window.addEventListener('scroll', function () { cursor.classList.remove('is-active'); }, { passive: true });
    }

    $$('[data-tilt]').forEach(function (el) {
      var p = el.parentNode;
      p.addEventListener('pointermove', function (e) {
        var r = p.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        gsap.to(el, { rotationY: px * 14, rotationX: -py * 12, rotation: -2.5 + px * 2, duration: .6, overwrite: true });
      });
      p.addEventListener('pointerleave', function () { gsap.to(el, { rotationY: 0, rotationX: 0, rotation: -2.5, duration: 1, ease: 'elastic.out(1, .5)', overwrite: true }); });
    });
  }

  /* ---------- finish ---------- */
  window.addEventListener('load', function () {
    ScrollTrigger.refresh();
    if (location.hash.length > 1) { var t = doc.getElementById(location.hash.slice(1)); if (t) scrollToTarget(t, true); }
  });
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
