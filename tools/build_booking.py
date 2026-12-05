"""Generator for the local booking system pages and demo data.

Called from tools/build.py (python tools/build.py). Writes:
  data/seed.json            class catalogue + demo sessions for the next 8 weeks + a few demo bookings
  booking/index.html        4-step booking wizard
  booking/manage/index.html look up / cancel a booking
  admin/index.html          admin dashboard (placeholder client-side login, noindex)
The class data (names, slugs, prices, categories, images) comes straight from build.CLASSES: single source.
"""
import datetime, html, json, os, random, re

# Short "what you'll cook" lines for the booking cards (slug -> text). Falls back to the tagline.
COOK = {
    'authentic-kimchi-making': 'Napa cabbage kimchi, made the traditional way. Take home 1–2 lbs.',
    'bossam-7-spiced-pork-fresh-kimchi-1': '7-spice pork belly bossam with fresh radish kimchi and dipping sauces.',
    'budae-jjigae-aka-army-soup': 'Budae jjigae army stew with ramen, sausage and beans.',
    'bulgogi-korean-bbq-beef-1': 'Marinated bulgogi beef, grilled and served in lettuce wraps.',
    'dakgalbi-korean-bbq-chicken': 'Spicy dakgalbi chicken with vegetables and melted cheese.',
    'gamjatang-pork-ribs-and-potato-soup': 'Gamjatang pork rib and potato stew, plus “bonus” fried rice.',
    'ginseng-chicken-soup-cucumber-kimchi': 'Samgyetang ginseng chicken soup and spicy cucumber kimchi.',
    'healing-korean-food-and-tea': 'Seasonal healing dishes with fermented foods, and herbal tea.',
    'homemade-gochujang-korean-chili-paste': 'Gochujang chili paste, beef gochujang and tteokbokki.',
    'homemade-rice-wine-kimchi-pancake': 'Makgeolli rice wine to brew, and kimchi pancakes to eat.',
    'japchae-korean-glass-noodles': 'Japchae glass noodles tossed with colorful vegetables.',
    'kimbap-spicy-rice-cake-skewer': 'Kimbap rice rolls and sweet-and-spicy rice cake skewers.',
    'mandu-korean-potstickers': 'Hand-folded mandu dumplings, steamed or pan-fried.',
    'rice-cakes-soup': 'Tteokguk rice cake soup with a bone, mushroom and kelp broth.',
    'seafood-pancake-making': 'Crispy haemul pajeon seafood and scallion pancake.',
    'sundubu-jjigae-making-soft-tofu-soup': 'Sundubu jjigae: silky soft tofu in a spicy, bubbling broth.',
    'tteokgalbi-korean-hamburger-steak': 'Hand-kneaded, grilled tteokgalbi beef patties.',
}

NAMES = ['Jamie Rivera', 'Priya Shah', 'Marcus Lee', 'Hannah Brooks', 'Daniel Park', 'Sofia Alvarez', 'Ethan Cole',
         'Mina Choi', 'Olivia Grant', 'Noah Kim', 'Lena Fischer', 'Tom Nguyen', 'Grace Miller', 'Aiden Wong']


def strip(t):
    return html.unescape(re.sub(r'<[^>]+>', '', t))


def write_seed(B):
    today = datetime.date.today()
    rng = random.Random(42)
    classes = []
    for name, slug, key, cat, p, bookable, tag, alt, blocks in B.CLASSES:
        para = next((b for b in blocks if isinstance(b, str)), tag)
        bullets = next((b for b in blocks if isinstance(b, list)), [])
        imgs = B.IMG['class-' + key]
        classes.append({
            'slug': slug, 'name': name, 'category': cat, 'categoryLabel': B.CAT[cat],
            'price': float(p) if '.' in p else int(p), 'durationMin': 120, 'bookable': bookable,
            'tagline': strip(tag), 'cook': COOK.get(slug, strip(tag)), 'summary': strip(para),
            'bullets': [strip(x) for x in bullets], 'alt': alt,
            'images': [{'w': i['w'], 'h': i['h'], 'src': 'assets/img/' + i['file']} for i in imgs],
        })
    by_slug = {c['slug']: c for c in classes}
    rotation = [c['slug'] for c in classes if c['bookable']]
    rng.shuffle(rotation)

    sessions, n, ci = [], 1000, 0
    for d in range(1, 57):
        day = today + datetime.timedelta(days=d)
        wd = day.weekday()          # Mon=0
        week = (d - 1) // 7
        times = {5: ['11:00', '15:30', '18:30'], 6: ['11:00', '15:30'], 3: ['18:00'], 4: ['18:00']}.get(wd, [])
        if wd == 2:
            times = ['18:00']
        for t in times:
            n += 1
            weekend = wd in (5, 6)
            sessions.append({'id': 's%d' % n, 'classSlug': rotation[ci % len(rotation)], 'date': day.isoformat(), 'time': t,
                             'capacity': 10 if weekend else 8, 'status': 'open'})
            ci += 1

    bookings = []
    def add_booking(sess, guests, k):
        c = by_slug[sess['classSlug']]
        nm = NAMES[k % len(NAMES)]
        first, last = nm.lower().split()
        ref = 'NN-DEMO%02d' % (len(bookings) + 1)
        bookings.append({'ref': ref, 'sessionId': sess['id'], 'guests': guests, 'name': nm,
                         'email': '%s.%s@example.com' % (first, last), 'phone': '(206) 555-01%02d' % (10 + k),
                         'notes': 'Demo booking' if k % 3 else 'Demo booking. One guest is vegetarian.',
                         'waiver': True, 'status': 'confirmed',
                         'payment': {'method': 'pay_at_class', 'status': 'unpaid', 'amount': c['price'] * guests},
                         'total': round(c['price'] * guests, 2),
                         'createdAt': datetime.datetime.now().replace(microsecond=0).isoformat() + 'Z',
                         'cancelledAt': None})
    k = 0
    for i, s in enumerate(sessions):
        if i == 1:                      # sold out
            add_booking(s, s['capacity'] - 3, k); k += 1; add_booking(s, 3, k); k += 1
        elif i == 3:                    # two seats left
            add_booking(s, s['capacity'] - 2, k); k += 1
        elif rng.random() < .4:
            used = 0
            for _ in range(rng.choice([1, 1, 2])):
                g = min(rng.choice([1, 2, 2, 3, 4]), s['capacity'] - used - 1)
                if g > 0:
                    add_booking(s, g, k); k += 1; used += g

    seed = {
        'generated': today.isoformat(),
        'note': 'Demo data written by tools/build_booking.py. Dates are relative to the build day. Re-run python tools/build.py to refresh.',
        'settings': {'timezone': 'America/Los_Angeles', 'timezoneLabel': 'Pacific Time', 'cutoffMinutes': 120,
                     'maxGuests': 10, 'defaultCapacity': 10, 'durationMin': 120,
                     'address': '3908 Aurora Ave N, Seattle, WA 98103', 'phone': B.PHONE_DISPLAY, 'email': B.EMAIL,
                     'cancelDaysBefore': 7},
        'classes': classes, 'sessions': sessions, 'bookings': bookings,
    }
    os.makedirs(os.path.join(B.ROOT, 'data'), exist_ok=True)
    with open(os.path.join(B.ROOT, 'data', 'seed.json'), 'w', encoding='utf-8', newline='\n') as f:
        json.dump(seed, f, ensure_ascii=False, indent=1)
        f.write('\n')


def scripts(B, prefix, names):
    return '\n'.join(f'<script src="{prefix}assets/js/{n}.js?v={B.V}" defer></script>' for n in names) + '\n</body>\n</html>\n'


def page_extra(B, prefix, robots=None, preload_seed=True):
    x = ''
    if robots:
        x += f'<meta name="robots" content="{robots}">\n'
    x += f'<link rel="stylesheet" href="{prefix}assets/css/booking.css?v={B.V}">\n'
    if preload_seed:
        x += f'<link rel="preload" href="{prefix}data/seed.json" as="fetch" crossorigin>\n'
    return x


def field(B, name, label, control, hint='', opt=False, cls=''):
    o = ' <span class="field__opt">(optional)</span>' if opt else ''
    h = f'<span class="field__hint" id="bk-{name}-hint">{hint}</span>' if hint else ''
    return (f'<div class="field{cls}"><label for="bk-{name}">{label}{o}</label>{control}'
            f'{h}<span class="field__error" id="bk-{name}-error" role="alert"></span></div>')


def writepage(B, rel, page):
    path = os.path.join(B.ROOT, *rel.split('/'))
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w', encoding='utf-8', newline='\n').write(page)


def build_booking(B):
    A = B.ARROW
    title = 'Book a Korean Cooking Class | NaNoom Seattle'
    desc = 'Choose a Korean cooking class, pick a date and reserve your seat online. Two-hour hands-on classes in Seattle with NaNoom.'
    steps = [('Class', 1), ('Date & time', 2), ('Your details', 3), ('Review & pay', 4)]
    prog = ''.join(
        f'<li class="bk-progress__item"><button class="bk-progress__btn" type="button" data-goto="{n}" disabled>'
        f'<span class="bk-progress__n" aria-hidden="true">{n}</span><span class="bk-progress__label">{l}</span></button></li>'
        for l, n in steps)
    chips = ('<button class="chip is-active" type="button" data-cat="all" aria-pressed="true">All</button>' +
             ''.join(f'<button class="chip" type="button" data-cat="{k}" aria-pressed="false">{B.e(t)}</button>' for k, t in B.CATS))
    faq_idx = [1, 3, 4, 0]
    faq = '\n'.join(
        f'''        <details class="faq__item" name="bkfaq">
          <summary><h3>{q}</h3><span class="faq__icon" aria-hidden="true"></span></summary>
          <div class="faq__a">{''.join('<p>' + x.format(policy='../policy/', email=B.EMAIL) + '</p>' for x in a)}</div>
        </details>''' for q, a in [B.FAQS[i] for i in faq_idx])
    details_fields = ''.join([
        field(B, 'name', 'Full name', '<input type="text" id="bk-name" name="name" autocomplete="name" maxlength="100" required aria-required="true" aria-describedby="bk-name-error">', cls=' field--wide'),
        field(B, 'email', 'Email', '<input type="email" id="bk-email" name="email" autocomplete="email" inputmode="email" maxlength="150" required aria-required="true" aria-describedby="bk-email-hint bk-email-error">', hint='Your booking reference is shown on screen after you confirm.'),
        field(B, 'phone', 'Phone', '<input type="tel" id="bk-phone" name="phone" autocomplete="tel" inputmode="tel" maxlength="30" required aria-required="true" aria-describedby="bk-phone-hint bk-phone-error">', hint='In case we need to reach you about class.'),
        field(B, 'notes', 'Allergies or notes', '<textarea id="bk-notes" name="notes" rows="3" maxlength="1000" aria-describedby="bk-notes-hint bk-notes-error"></textarea>', hint='Please tell us about food allergies at least 3 days before class.', opt=True, cls=' field--wide'),
    ])
    page = B.head(title, desc, B.SITE + '/booking/', '../', extra=page_extra(B, '../'), motion=False) + B.header('../', False) + f'''
<main id="main" class="bk" data-view="booking" data-root="../">
  <div class="container">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="../">Home</a></li><li aria-current="page">Book a class</li></ol></nav>
    <header class="bk__head">
      <p class="eyebrow">Book a class</p>
      <h1 class="h1 bk__title">Reserve your <em>seat</em></h1>
      <p class="bk__lede">Choose a class, pick a date and tell us who is coming. It takes about two minutes. All times are Pacific Time.</p>
    </header>
    <noscript><p class="form__status">Online booking needs JavaScript. To reserve a seat, call or text <a href="tel:{B.PHONE_E164}">{B.PHONE_DISPLAY}</a> or email <a href="mailto:{B.EMAIL}">{B.EMAIL}</a>.</p></noscript>

    <ol class="bk-progress" id="bk-progress" aria-label="Booking progress">{prog}</ol>
    <p class="sr-only" id="bk-live" role="status" aria-live="polite"></p>

    <div class="bk__layout">
      <div class="bk__col">
        <div class="bk__panel" id="bk-panel" aria-busy="true">

          <!-- STEP 1: class -->
          <section class="bk-step" id="step-1" data-step="1" aria-labelledby="step-1-h">
            <h2 class="bk-step__h" id="step-1-h" tabindex="-1">Choose your class</h2>
            <p class="bk-step__lede">Every class is a hands-on, two-hour session at our Seattle kitchen. Prices are per person.</p>
            <div class="bk-tools">
              <div class="bk-search">
                <label class="sr-only" for="bk-q">Search classes</label>
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
                <input type="search" id="bk-q" placeholder="Search, e.g. kimchi" autocomplete="off" aria-controls="bk-classes">
              </div>
              <div class="filters" role="group" aria-label="Filter classes by category">{chips}</div>
            </div>
            <p class="bk-count" id="bk-count" aria-live="polite"></p>
            <ul class="bk-classes" id="bk-classes" role="list"><li class="bk-loading">Loading classes…</li></ul>
          </section>

          <!-- STEP 2: date and time -->
          <section class="bk-step" id="step-2" data-step="2" aria-labelledby="step-2-h" hidden>
            <button class="bk-back" type="button" data-back><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Change class</span></button>
            <h2 class="bk-step__h" id="step-2-h" tabindex="-1">Pick a date and time</h2>
            <p class="bk-step__lede" id="bk-s2-class"></p>
            <div class="bk-when">
              <div class="bk-cal" id="bk-cal">
                <div class="bk-cal__head">
                  <button class="bk-cal__nav" type="button" id="bk-prev" aria-label="Previous month"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
                  <h3 class="bk-cal__title" id="bk-month" aria-live="polite"></h3>
                  <button class="bk-cal__nav" type="button" id="bk-next" aria-label="Next month"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
                </div>
                <table class="bk-cal__grid" aria-labelledby="bk-month"><thead><tr>{''.join(f'<th scope="col" abbr="{f}"><span aria-hidden="true">{s}</span></th>' for s, f in [('S','Sunday'),('M','Monday'),('T','Tuesday'),('W','Wednesday'),('T','Thursday'),('F','Friday'),('S','Saturday')])}</tr></thead><tbody id="bk-days"></tbody></table>
                <p class="bk-cal__legend"><span class="bk-cal__swatch" aria-hidden="true"></span>Dates with open sessions</p>
                <button class="btn btn--ghost btn--sm bk-jump" type="button" id="bk-jump"><span>Jump to next available</span></button>
              </div>
              <div class="bk-times" id="bk-times" tabindex="-1" aria-live="polite">
                <p class="bk-times__empty">Select a highlighted date to see times.</p>
              </div>
            </div>
            <p class="bk-tz">All times are <strong>Pacific Time</strong> (Seattle). Classes run two hours.</p>
            <div class="bk-nav"><button class="btn btn--primary btn--lg" type="button" data-next disabled><span>Continue</span>{A}</button></div>
          </section>

          <!-- STEP 3: details -->
          <section class="bk-step" id="step-3" data-step="3" aria-labelledby="step-3-h" hidden>
            <button class="bk-back" type="button" data-back><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Change date</span></button>
            <h2 class="bk-step__h" id="step-3-h" tabindex="-1">Your details</h2>
            <p class="bk-step__lede">Tell us who is coming. We only use these details for your booking.</p>
            <form class="form bk-form" id="bk-form" novalidate>
              <div class="bk-errors" id="bk-errors" role="alert" tabindex="-1" hidden></div>
              <div class="form__fields">
                <div class="field field--wide">
                  <label for="bk-guests">Number of guests</label>
                  <div class="bk-stepper">
                    <button class="bk-stepper__btn" type="button" id="bk-minus" aria-label="Fewer guests">&minus;</button>
                    <input type="number" id="bk-guests" name="guests" min="1" max="10" step="1" value="1" inputmode="numeric" aria-describedby="bk-guests-hint bk-guests-error">
                    <button class="bk-stepper__btn" type="button" id="bk-plus" aria-label="More guests">+</button>
                    <span class="field__hint" id="bk-guests-hint"></span>
                  </div>
                  <span class="field__error" id="bk-guests-error" role="alert"></span>
                </div>
                {details_fields}
              </div>
              <div class="field bk-waiver">
                <label class="bk-check"><input type="checkbox" id="bk-waiver" name="waiver" aria-describedby="bk-waiver-error"><span>I have read and agree to the <a href="../policy/#waiver" target="_blank" rel="noopener">waiver and cancellation policy<span class="sr-only"> (opens in a new tab)</span></a>, for me and everyone in my group.</span></label>
                <span class="field__error" id="bk-waiver-error" role="alert"></span>
              </div>
              <div class="bk-nav"><button class="btn btn--primary btn--lg" type="submit"><span>Review booking</span>{A}</button></div>
            </form>
          </section>

          <!-- STEP 4: review + payment placeholder -->
          <section class="bk-step" id="step-4" data-step="4" aria-labelledby="step-4-h" hidden>
            <button class="bk-back" type="button" data-back><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Edit details</span></button>
            <h2 class="bk-step__h" id="step-4-h" tabindex="-1">Review and confirm</h2>
            <p class="bk-step__lede">Check everything below, then confirm your reservation.</p>
            <dl class="bk-review" id="bk-review"></dl>

            <!-- PAYMENT: placeholder. Methods live in PAYMENT_METHODS in assets/js/booking.js; to add Stripe or Square
                 enable a method there, mount its element into #bk-pay-mount and take the payment inside confirm(). -->
            <fieldset class="bk-pay" id="bk-pay">
              <legend>Payment</legend>
              <div class="bk-pay__opts" id="bk-pay-opts"></div>
              <div id="bk-pay-mount"></div>
              <p class="bk-pay__note">No card details are collected on this site yet. Online payment is coming soon.</p>
            </fieldset>

            <div class="bk-total"><span>Total due</span><strong id="bk-total"></strong></div>
            <p class="bk-policy">Classes are non-refundable. You can request a class credit or transfer to a different class up to 7 days before class, or send someone in your place. See the <a href="../policy/#cancellation" target="_blank" rel="noopener">full policy<span class="sr-only"> (opens in a new tab)</span></a>.</p>
            <p class="form__status" id="bk-confirm-error" role="alert" hidden></p>
            <div class="bk-nav"><button class="btn btn--primary btn--lg" type="button" id="bk-confirm"><span>Confirm reservation</span>{A}</button></div>
          </section>

          <!-- CONFIRMATION -->
          <section class="bk-step bk-done" id="step-done" aria-labelledby="done-h" hidden>
            <span class="form__check" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
            <h2 class="bk-step__h" id="done-h" tabindex="-1">You are booked!</h2>
            <p class="bk-step__lede" id="done-lede"></p>
            <div class="bk-ref"><span class="bk-ref__label">Booking reference</span><strong class="bk-ref__code" id="done-ref"></strong><button class="btn btn--ghost btn--sm" type="button" id="done-copy"><span>Copy</span></button></div>
            <dl class="bk-review" id="done-review"></dl>
            <div class="bk-done__actions">
              <button class="btn btn--primary" type="button" id="done-ics"><span>Add to calendar (.ics)</span></button>
              <a class="btn btn--ghost" id="done-manage" href="manage/"><span>Manage or cancel booking</span></a>
              <a class="link-arrow" href="./"><span>Book another class</span>{A}</a>
            </div>
            <p class="bk-policy">This preview does not send confirmation emails yet, so please save your reference. Questions? Call or text <a href="tel:{B.PHONE_E164}">{B.PHONE_DISPLAY}</a>.</p>
          </section>
        </div>

        <!-- mobile sticky bar (shown below 1000px) -->
        <div class="bk-bar" id="bk-bar" hidden>
          <div class="bk-bar__text"><span class="bk-bar__line" id="bk-bar-line"></span><strong class="bk-bar__total" id="bk-bar-total"></strong></div>
          <button class="btn btn--primary" type="button" id="bk-bar-btn"><span>Continue</span></button>
        </div>
      </div>

      <aside class="bk-summary" id="bk-summary" aria-labelledby="sum-h">
        <h2 class="bk-summary__h" id="sum-h">Your booking</h2>
        <div id="bk-summary-body"><p class="bk-summary__empty">Pick a class to begin. Your selections will appear here.</p></div>
      </aside>
    </div>
  </div>

  <section class="bk-info" aria-labelledby="info-h">
    <div class="container">
      <h2 class="bk-info__h h2" id="info-h">Before you <em>come</em></h2>
      <div class="bk-info__grid">
        <div class="bk-info__card">
          <h3>What to bring</h3>
          <ul><li>Yourself, and a desire to learn how to cook Korean food.</li><li>We provide gloves and take-out containers for your creation.</li><li>Tell us about food allergies at least 3 days before class.</li></ul>
        </div>
        <div class="bk-info__card">
          <h3>Where we are</h3>
          <address>NaNoom Korean Cooking<br>3908 Aurora Ave N<br>Seattle, WA 98103</address>
          <p><a href="{B.MAPS}" rel="noopener">Open in Google Maps</a></p>
        </div>
        <div class="bk-info__card">
          <h3>Cancellation</h3>
          <p>Classes are non-refundable. Request a credit or transfer up to 7 days before class, or send someone in your place. <a href="../policy/#cancellation">Read the policy</a>.</p>
        </div>
      </div>
      <div class="bk-info__faq">
        <h3 class="bk-info__sub">Quick answers</h3>
        <div class="faq__list">
{faq}
        </div>
        <p class="bk-info__more">Planning a private event or a group? <a href="../#events">Tell us about it</a>.</p>
      </div>
    </div>
  </section>
</main>

''' + B.footer('../', False) + scripts(B, '../', ['bk-util', 'store', 'booking', 'main'])
    writepage(B, 'booking/index.html', page)


def build_manage(B):
    A = B.ARROW
    title = 'Manage Your Booking | NaNoom Seattle'
    desc = 'Look up or cancel your NaNoom cooking class booking.'
    page = B.head(title, desc, B.SITE + '/booking/manage/', '../../', extra=page_extra(B, '../../', robots='noindex'), motion=False) + B.header('../../', False) + f'''
<main id="main" class="bk bk--manage" data-view="manage" data-root="../../">
  <div class="container bk-manage">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="../../">Home</a></li><li><a href="../">Book a class</a></li><li aria-current="page">Manage booking</li></ol></nav>
    <header class="bk__head">
      <p class="eyebrow">Your booking</p>
      <h1 class="h1 bk__title">Manage your <em>reservation</em></h1>
      <p class="bk__lede">Enter your booking reference and the email you booked with.</p>
    </header>
    <p class="sr-only" id="bk-live" role="status" aria-live="polite"></p>
    <div class="bk__panel bk-manage__panel">
      <form class="form bk-form" id="mg-form" novalidate>
        <div class="form__fields">
          <div class="field"><label for="mg-ref">Booking reference</label><input type="text" id="mg-ref" name="ref" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20" placeholder="NN-ABC123" aria-describedby="mg-ref-error"><span class="field__error" id="mg-ref-error" role="alert"></span></div>
          <div class="field"><label for="mg-email">Email</label><input type="email" id="mg-email" name="email" autocomplete="email" inputmode="email" maxlength="150" aria-describedby="mg-email-error"><span class="field__error" id="mg-email-error" role="alert"></span></div>
        </div>
        <p class="form__status" id="mg-error" role="alert" hidden></p>
        <div class="bk-nav"><button class="btn btn--primary btn--lg" type="submit"><span>Find booking</span>{A}</button></div>
      </form>
      <div id="mg-result" hidden>
        <h2 class="bk-step__h" id="mg-h" tabindex="-1">Booking details</h2>
        <p class="bk-status" id="mg-status"></p>
        <dl class="bk-review" id="mg-review"></dl>
        <div class="bk-done__actions">
          <button class="btn btn--primary" type="button" id="mg-ics"><span>Add to calendar (.ics)</span></button>
          <button class="btn btn--ghost" type="button" id="mg-cancel"><span>Cancel this booking</span></button>
        </div>
        <p class="bk-policy" id="mg-policy">Classes are non-refundable. To request a class credit or a transfer to another date (up to 7 days before class), contact us at <a href="mailto:{B.EMAIL}">{B.EMAIL}</a> or <a href="tel:{B.PHONE_E164}">{B.PHONE_DISPLAY}</a>. Cancelling here releases your seats.</p>
      </div>
    </div>
  </div>
</main>
<dialog class="modal bk-dialog" id="mg-dialog" aria-labelledby="mg-dialog-h">
  <form method="dialog" class="bk-dialog__inner">
    <h2 class="bk-dialog__h" id="mg-dialog-h">Cancel this booking?</h2>
    <p>Your seats will be released. Classes are non-refundable; contact us if you would like a credit or a transfer instead.</p>
    <div class="bk-dialog__actions"><button class="btn btn--ghost" value="keep"><span>Keep booking</span></button><button class="btn btn--primary" value="cancel"><span>Yes, cancel booking</span></button></div>
  </form>
</dialog>

''' + B.footer('../../', False) + scripts(B, '../../', ['bk-util', 'store', 'booking', 'main'])
    writepage(B, 'booking/manage/index.html', page)


def build_admin(B):
    A = B.ARROW
    title = 'Admin | NaNoom'
    page = B.head(title, 'NaNoom booking admin (private).', B.SITE + '/admin/', '../', extra=page_extra(B, '../', robots='noindex, nofollow'), motion=False) + f'''<body class="adm-body">
<!-- ======================================================================================
     LOCAL PLACEHOLDER ADMIN. The login below is checked in the browser only (see assets/js/admin.js)
     and protects nothing: anyone can read the credentials or set the session flag. It exists so the
     dashboard can be built and demoed. REPLACE WITH REAL SERVER-SIDE AUTHENTICATION BEFORE DEPLOY.
     ====================================================================================== -->
<a class="skip-link" href="#main">Skip to content</a>
<header class="adm-top">
  <div class="adm-top__inner">
    <a class="brand" href="../"><img src="../assets/img/logo-mark.webp" width="{B.IMG['logo-mark'][0]['w']}" height="{B.IMG['logo-mark'][0]['h']}" alt="" class="brand__mark"><span class="brand__text"><span class="brand__name">NaNoom</span> <span class="brand__sub">Admin</span></span></a>
    <div class="adm-top__right"><a class="adm-link" href="../booking/"><span class="adm-link__x">View&nbsp;</span>booking<span class="adm-link__x">&nbsp;page</span></a><button class="btn btn--ghost btn--sm" type="button" id="adm-logout" hidden><span>Log out</span></button></div>
  </div>
</header>
<main id="main" class="adm" data-root="../">
  <p class="sr-only" id="adm-live" role="status" aria-live="polite"></p>

  <section class="adm-login" id="adm-login" aria-labelledby="login-h">
    <div class="adm-login__card">
      <p class="eyebrow">Staff only</p>
      <h1 class="adm-login__h" id="login-h">Sign in</h1>
      <p class="adm-login__note">Local preview only. This login is a placeholder and must be replaced with real authentication before the site is deployed.</p>
      <form class="form" id="login-form" novalidate>
        <div class="form__fields adm-login__fields">
          <div class="field"><label for="adm-user">Username</label><input type="text" id="adm-user" name="user" autocomplete="username" autocapitalize="off" spellcheck="false"></div>
          <div class="field"><label for="adm-pass">Password</label><input type="password" id="adm-pass" name="pass" autocomplete="current-password"></div>
        </div>
        <p class="form__status" id="login-error" role="alert" hidden>That username or password is not right.</p>
        <div class="bk-nav"><button class="btn btn--primary btn--lg" type="submit"><span>Sign in</span>{A}</button></div>
      </form>
    </div>
  </section>

  <div class="adm-app container" id="adm-app" hidden>
    <div class="adm-head">
      <h1 class="adm-h1">Bookings dashboard</h1>
      <p class="adm-banner" role="note" title="Demo data lives in this browser only (localStorage). The admin login is a local placeholder.">Demo data, this browser only. Login is a placeholder.</p>
      <div class="adm-actions">
        <button class="btn btn--primary btn--sm" type="button" id="adm-add"><span>Add session</span></button>
        <details class="adm-more" id="adm-more">
          <summary class="btn btn--ghost btn--sm"><span>More</span></summary>
          <div class="adm-more__menu">
            <button class="adm-more__item" type="button" id="adm-csv">Export bookings (CSV)</button>
            <button class="adm-more__item" type="button" id="adm-reset">Reset demo data</button>
          </div>
        </details>
      </div>
    </div>
    <dl class="adm-stats" id="adm-stats"></dl>

    <div class="adm-main" data-view="list" id="adm-main">
    <div class="adm-bar">
      <div class="adm-views" role="group" aria-label="View">
        <button class="chip is-active" type="button" data-view="list" aria-pressed="true">List</button>
        <button class="chip" type="button" data-view="cal" aria-pressed="false">Calendar</button>
      </div>
      <div class="adm-filters">
        <div class="field"><label for="adm-class">Class</label><select id="adm-class"><option value="">All classes</option></select></div>
        <label class="bk-check adm-past"><input type="checkbox" id="adm-past"><span>Show past sessions</span></label>
      </div>
    </div>

    <div id="adm-cal">
      <div class="bk-cal adm-cal">
        <div class="bk-cal__head">
          <button class="bk-cal__nav" type="button" id="adm-prev" aria-label="Previous month"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
          <h2 class="bk-cal__title" id="adm-month" aria-live="polite"></h2>
          <button class="bk-cal__nav" type="button" id="adm-next" aria-label="Next month"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        </div>
        <table class="bk-cal__grid" aria-labelledby="adm-month"><thead><tr>{''.join(f'<th scope="col" abbr="{f}"><span aria-hidden="true">{s}</span></th>' for s, f in [('S','Sunday'),('M','Monday'),('T','Tuesday'),('W','Wednesday'),('T','Thursday'),('F','Friday'),('S','Saturday')])}</tr></thead><tbody id="adm-days"></tbody></table>
        <p class="bk-cal__legend">Number under a day = guests booked. Select a day to filter the list. <button class="adm-link" type="button" id="adm-clear-day" hidden>Show all days</button></p>
      </div>
    </div>

    <section class="adm-listpanel" aria-labelledby="adm-list-h">
      <h2 class="adm-h2" id="adm-list-h">Sessions</h2>
      <div id="adm-list" class="adm-list"></div>
    </section>
    </div>
  </div>
</main>

<dialog class="modal bk-dialog" id="adm-session-dialog" aria-labelledby="sd-h">
  <form class="bk-dialog__inner" id="sd-form" method="dialog" novalidate>
    <h2 class="bk-dialog__h" id="sd-h">Add session</h2>
    <div class="form__fields">
      <div class="field field--wide"><label for="sd-class">Class</label><select id="sd-class" name="classSlug"></select><span class="field__error" id="sd-class-error" role="alert"></span></div>
      <div class="field"><label for="sd-date">Date</label><input type="date" id="sd-date" name="date"><span class="field__error" id="sd-date-error" role="alert"></span></div>
      <div class="field"><label for="sd-time">Start time (Pacific)</label><input type="time" id="sd-time" name="time" step="900"><span class="field__error" id="sd-time-error" role="alert"></span></div>
      <div class="field"><label for="sd-cap">Capacity</label><input type="number" id="sd-cap" name="capacity" min="1" max="40" step="1" inputmode="numeric"><span class="field__hint" id="sd-cap-hint"></span><span class="field__error" id="sd-cap-error" role="alert"></span></div>
    </div>
    <div class="bk-dialog__actions"><button class="btn btn--ghost" type="button" id="sd-cancel"><span>Close</span></button><button class="btn btn--primary" type="submit"><span>Save session</span></button></div>
  </form>
</dialog>
<dialog class="modal bk-dialog" id="adm-confirm" aria-labelledby="cf-h">
  <form method="dialog" class="bk-dialog__inner">
    <h2 class="bk-dialog__h" id="cf-h">Are you sure?</h2>
    <p id="cf-text"></p>
    <div class="bk-dialog__actions"><button class="btn btn--ghost" value="no"><span>Go back</span></button><button class="btn btn--primary" value="yes" id="cf-yes"><span>Confirm</span></button></div>
  </form>
</dialog>
''' + scripts(B, '../', ['bk-util', 'store', 'admin'])
    writepage(B, 'admin/index.html', page)


def run(B):
    write_seed(B)
    build_booking(B)
    build_manage(B)
    build_admin(B)
