# NaNoom Korean Cooking Classes: static site

A fast one-page replacement for the Wix site at https://www.nanoom.life/, plus a policy page.
Plain HTML, CSS and JS. There is no build step: upload the folder to any static host.

## Structure

```
index.html              landing page (hero, classes, how it works, dates, about, clients, events, gift cards, FAQ, contact)
policy/index.html       waiver, cancellation and refund policy
assets/css/styles.css   design system and all styles
assets/js/main.js       menu, filters, class modal, contact form, animations (GSAP + Lenis)
assets/js/hero-scene.js three.js hero background: silk ribbons + drifting ingredients (starts in an idle slot after DOMContentLoaded)
assets/fonts/           Fraunces + DM Sans, self-hosted woff2 (latin subset)
assets/img/             responsive WebP images, logo, og-image
assets/img/clients/     single-colour client marks (Simple Icons 9.21.0, fill=currentColor)
favicon.ico, favicon-32.png, apple-touch-icon.png, icon-*.png, site.webmanifest
robots.txt, sitemap.xml, _redirects
docs/                   AUDIT.md (audit of the old site), REDIRECTS.md, this file
tools/                  optional generators (not needed on the server)
_src/                   original downloads and scratch files (do NOT deploy, git-ignored)
```

Third-party scripts come from jsDelivr at pinned versions: GSAP 3.12.5 and ScrollTrigger 3.12.5,
Lenis 1.1.14 (with SRI hashes) and three.js 0.160.0 (ES module, imported in an idle slot after DOMContentLoaded).
The site works without them: content is visible and usable with JavaScript off or with
`prefers-reduced-motion` on (all motion off, the hero scene renders one still frame).

## Editing content

Either edit `index.html` / `policy/index.html` directly, or edit the data in `tools/build.py`
(classes, prices, FAQ, contact details) and regenerate:

```
python tools/build.py            # rewrites index.html and policy/index.html (stdlib only)
python tools/process_images.py   # only when images in _src/orig change (needs Pillow)
```

When you change CSS or JS, bump `V` at the top of `tools/build.py` (the `?v=` cache-busting suffix) and rebuild.
If you edit the HTML by hand, remember that the next `build.py` run overwrites it.

Search the HTML for `CONFIRM:` to find every fact that still needs the owner's sign-off.

## Contact form

The form (inline in Contact, and the drawer opened by "Plan your event" and "Ask about this class")
posts to a pluggable endpoint. At the top of `assets/js/main.js`:

```js
var FORM_ENDPOINT = '';   // e.g. 'https://formspree.io/f/xxxxxxx'
```

- Empty (the default): the form opens the visitor's mail app with a prefilled message to NaNoomSeattle@gmail.com.
- Set to a Formspree-style URL (any endpoint that accepts a JSON POST and answers 2xx): messages are sent in the background
  and a thank-you state is shown. A hidden `_gotcha` honeypot field filters basic spam.

No endpoint was configured or tested against a live service.

## Deploying

Any static host works (Netlify, Cloudflare Pages, GitHub Pages, S3, plain web hosting).
Upload everything except `_src/`, `tools/`, `.lighthouse/` and `.claude/`. `docs/` is optional.

- `_redirects` is in Netlify / Cloudflare Pages format. On other hosts translate it (see `docs/REDIRECTS.md`).
- Set long cache lifetimes for `/assets/*` (files are versioned with `?v=`) and a short one for the HTML.
- Canonical URLs, sitemap and JSON-LD assume the site lives at `https://www.nanoom.life/`.
  If the domain changes, update `SITE` in `tools/build.py`, rebuild, and edit `sitemap.xml` and `robots.txt`.

### Booking stays on Wix: pick one option

All Book buttons, the calendar and gift-card buttons link to Wix (`BOOK` in `tools/build.py`,
currently `https://www.nanoom.life`). The new site and Wix cannot both answer on `www.nanoom.life`, so choose:

1. **Recommended: move Wix to a subdomain.** Connect the Wix site to e.g. `book.nanoom.life`, point `www` at the new host,
   set `BOOK = 'https://book.nanoom.life'`, rebuild, and uncomment the booking block in `_redirects` so old
   `/booking-calendar/*`, `/booking` and `/gift-card` links keep working.
2. **Keep Wix on `www` for now** and publish this site on another hostname (e.g. a preview domain) until you are ready. No changes needed; do not deploy `_redirects` rules for booking paths.
3. **Replace Wix Bookings** with another booking tool later and change the links in `tools/build.py` (one `slug` per class).

Before launch, click through a few Book links: the deep links (`/booking-calendar/<slug>`) were taken from the audit and were not re-tested.

## Questions for the owner

1. **Phone number.** The old site shows both (206) 898-0738 and (425) 298-5758. The new site uses (206) 898-0738. Which is correct?
2. **Unscheduled classes.** 11 classes have no sessions and are listed as "Seasonal / on request". Which are still offered? Is Taste & Talk Korean still running? Are online classes offered?
3. **Hours.** None are published. Should the site show class times or contact hours?
4. **Social and reviews.** Are there Instagram / Facebook / Google Business / Yelp profiles to link? Real reviews we may quote? (None were invented.)
5. **Client logos.** Do you have permission to display the Amazon, Meta, Microsoft, Salesforce and TikTok logos in "Teams we've cooked with"? If not, switch to plain names or remove the strip.
6. **Booking hosting.** Which of the three options above?
7. **Waiver wording.** The waiver mentions "Jima Institute". Is that still the right legal name?
8. **Private events.** Pricing, minimum group size and lead time, so we can state them.
9. **Health and safety answer.** The 2020 Covid FAQ was rewritten neutrally. Please confirm the current practice.
10. **Promise badges and claims.** "No MSG", "organic ingredients", "vegetarian & vegan friendly", "gluten-free friendly", "20+ years", "3rd generation": confirm each claim.
11. **Photos.** The banchan class photo carries a third-party watermark ("CHILBO Foods & Trading") on the live site too; please supply your own photo. Three request-only classes only have small source images. Real studio and class photos would lift the whole site.
12. **Calendar sentence.** "Usually scheduled on weekend afternoons and evenings" came from the current calendar. Is it accurate?

## Booking system (local, replaces Wix class booking)

Class booking now lives on this site: `/booking/` (4-step wizard, `?class=<slug>` preselects), `/booking/manage/?ref=...`
(look up, add to calendar, cancel) and `/admin/` (dashboard). Gift cards still go to Wix (`BOOK` in `tools/build.py`).
Old `/booking-calendar/<slug>` links redirect to `/booking/?class=<slug>` via `_redirects`.

- **Generated by `python tools/build.py`**: the pages, plus `data/seed.json` (class catalogue from `CLASSES` in build.py, demo sessions for the next 8 weeks,
  a few demo bookings). Dates are relative to the build day, so rebuild to refresh. Page code is in `tools/build_booking.py`.
- **Files**: `assets/js/store.js` (data layer), `bk-util.js` (formatting, .ics), `booking.js` (wizard + manage), `admin.js`, `assets/css/booking.css`.
  Booking pages load no GSAP, Lenis or three.js.
- **The swap point is `assets/js/store.js`.** Every page calls `window.NanoomStore` (async methods: listClasses, listSessions, getAvailability,
  createBooking, cancelBooking, updateSession, ...). Today it uses localStorage (key `nanoom.booking.v1`) seeded from `data/seed.json`. To go live,
  replace that one file with an implementation of the same methods that calls a REST API; the endpoint mapping is in the header comment of the file.
  Seat limits and validation must be enforced on the server. Bookings are per browser until then, and no emails are sent.
- **Payment is a placeholder.** Step 4 offers "Pay at class" (live) and "Pay online" (disabled, "coming soon"); no card fields exist. See `PAYMENT_METHODS`
  in `booking.js`; add Stripe/Square there and take payment on the server inside `createBooking` (keep the booking `pending` until the provider confirms).
- **Admin auth is a local placeholder.** `/admin/` checks `admin` / `admin` in the browser (`assets/js/admin.js`) and stores a flag in sessionStorage. This
  protects nothing. **Replace it with real server-side authentication, and authorise every admin API call, before deploying.** The page is `noindex` and not in the sitemap.
  Admin can add/edit/cancel sessions, cancel bookings, export bookings as CSV and reset demo data.
