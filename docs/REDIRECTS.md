# Redirects from the old Wix URLs

The old site had many pages; the new site is one page plus `/policy/`. `_redirects` (repo root) sends every old URL
to the matching section with a 301 so search rankings and old links carry over.

| Old URL(s) | New target |
| --- | --- |
| `/about-1`, `/why-nanoom` | `/#about` |
| `/book-online`, `/services-3`, `/product`, `/courses-1`, `/service-page/*`, `/event-details-registration/*` | `/#classes` |
| `/class-schedule-1`, `/calendar` | `/#dates` |
| `/corporate-events`, `/copy-of-corporate-events`, `/catering-menu` | `/#events` |
| `/faqs` | `/#faq` |
| `/contact`, `/copy-of-contact` | `/#contact` |
| `/policy` | `/policy/` |
| `/home`, `/copy-of-home`, retired shop / tea / loyalty pages | `/` |

See `_redirects` for the complete list.

## Format

`_redirects` uses the Netlify / Cloudflare Pages syntax (`/old  /new  301`, `*` as a wildcard, first match wins).
Both hosts pick the file up automatically from the published folder.

Other hosts:

- **Vercel**: copy the rules into `vercel.json` under `redirects` (`"permanent": true`).
- **Apache**: `Redirect 301 /faqs /#faq` in `.htaccess` (use `NE` with `RewriteRule` so `#` is not escaped).
- **Nginx**: `location = /faqs { return 301 /#faq; }`.
- **GitHub Pages / S3**: no server redirects; create small HTML stubs with `<meta http-equiv="refresh">` and a canonical link, or put Cloudflare in front.

## Booking URLs

`/booking`, `/booking-calendar/*`, `/gift-card` and checkout pages are still served by Wix and must NOT be redirected
to the new site. If Wix moves to a subdomain (e.g. `book.nanoom.life`), uncomment the block at the bottom of `_redirects`
so those paths forward to the subdomain, and update `BOOK` in `tools/build.py`.

## After launch

Submit `https://www.nanoom.life/sitemap.xml` in Google Search Console and spot-check a few old URLs for a 301.
