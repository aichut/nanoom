# NaNoom Korean Cooking Classes - Content and Audit Brief

Source site: https://www.nanoom.life/ (Wix; `nanoom.life` 301-redirects to `www`, `http` redirects to `https`).
Audit date: 2026-12-04. Method: curl with a browser User-Agent (server-rendered HTML, JSON-LD, sitemaps) plus the built-in browser for rendered text, images, links and a mobile check. No forms were submitted, nothing was booked, no data was entered. The only interaction was dismissing the homepage gift-card popup.

This file is meant to be sufficient to rebuild the site without revisiting the original. Section 1 = global facts, 2 = per-page content, 3 = class catalogue, 4 = other discovered URLs, 5 = image inventory, 6 = audit, 7 = recommendation.

---

## 1. Global facts (use these everywhere)

| Item | Value |
|---|---|
| Business | NaNoom Korean Cooking Classes (also written "Nanoom Korean Cooking Class", "Nanoom.life", "NaNoom"). Korean name 나눔 = "Sharing" (pronounced "Nah Noom"). |
| Positioning | "Seattle's No. 1 Korean Cooking Class"; "Korean culinary & cultural experience"; "FOOD is MEDICINE" |
| Address | 3908 Aurora Ave N, Seattle, WA 98103 (schema.org: "3908 Aurora Avenue North", postal code 98103-7802). Policy page says "We are no longer in Bellevue!" |
| Geo (from schema) | lat 47.6543228, lng -122.3470544 |
| Phone A (footer on every page, /contact) | (206) 898-0738 (text/voice) |
| Phone B (policy page, class-page cancellation text, homepage schema) | (425) 298-5758 (text/voice) = old Bellevue number; `Restaurant` JSON-LD telephone is +14252985758. **CONFLICT: owner must confirm which is current. (206) 898-0738 is the one shown site-wide in the footer and /contact, so use it by default.** |
| Email | NaNoomSeattle@gmail.com (footer, mailto links; appears lowercase `nanoomseattle@gmail.com` in FAQ/policy body copy) |
| Hours | Not shown anywhere visible. Hidden homepage JSON-LD only: Sun 11:00-18:00, Tue-Sat 11:00-20:00, Monday absent; `acceptsReservations: True`. Unverified. Scheduled class sessions are weekend afternoons/evenings (1:30 pm, 3:00 pm, 3:30 pm, 6:00 pm), each 2 hours. |
| Social | Footer has a "FOLLOW" heading with an empty social bar. On /contact the social icons (Facebook, Twitter, LinkedIn, Instagram) link to Wix's own accounts (facebook.com/wix, twitter.com/wix, linkedin.com/company/wix-com, instagram.com/wix) - template defaults, NOT NaNoom. No real Instagram/Yelp/Google/Facebook link exists anywhere on the site. |
| Brand colours (computed styles) | Crimson `#A52421` (headings, buttons), warm gold `#A9965F` (nav bar), warm grey `#605E5E` (body text), white, black. Gift-card popup: pale lavender/yellow blurred gradient and yellow button with dark serif text. |
| Fonts in use | Museo 700 (slab-serif headings), Avenir LT Light (body), Lulo Clean One Bold (hero "WELCOME"), Montserrat, Playfair Display (popup). |
| Booking/payment system | Wix Bookings (class sessions, calendar, checkout), Wix Events (old `event-details-registration` pages, all expired), Wix eCommerce + Wix Payments (eGift card, cart `/cart-page`), Wix Chat bubble (bottom right, every page), Wix Members "Log In". |
| External links | Google Forms `https://forms.gle/qMM8uEcBoJVx45KMA` (Private Party "Team Building" > More Info) and `https://forms.gle/XCARFJz6zXWPzvXx6` (/book-online "looking for a team building event?" button). A Facebook Like iframe for www.nanoom.life is embedded in every page. |
| Navigation (identical on all pages) | Logo / "The Korean Experience" (-> `/`), Classes we offer (-> `/book-online`), Upcoming classes (-> `/booking`), Private Party (-> `/corporate-events`), FAQs (-> `/faqs`), Gift Card (-> `/gift-card`), About (-> `/about-1`), Contact (-> `/contact`), Waiver & Policy (-> `/policy`, in the "More" overflow), plus Log In and cart (0). Gold (#A9965F) bar with white text. |
| Footer (identical on all pages) | ADDRESS: 3908 Aurora Ave N / Seattle, WA 98103. CONTACT: (206) 898-0738 (text/voice) / NaNoomSeattle@gmail.com. FOLLOW: (empty). |
| Languages | English with Korean (한글) accents. |
| robots.txt | Allow all; blocks only PetalBot and some AdsBot paths; `Sitemap: https://www.nanoom.life/sitemap.xml`. |

### Logos (all under https://static.wixstatic.com/media/)
| File | Size | Shows |
|---|---|---|
| `2b7090_ee459e83cdfb4108be01fd10825c4b90~mv2.jpg` | 2000x360, 96 KB | **Header logo banner on every page**: "NANOOM 나눔 / KOREAN CULINARY & CULTURAL EXPERIENCE" with hanbok-stripe flourish. alt = "NaNoom-Website-Banner-007.jpg" |
| `2b7090_60a43afb3532409086adc95f8195faaf~mv2.jpg` | 1559x1559, 153 KB | Best square logo: "NaNoom" wordmark over brush-stroke house-shaped 나눔 and "Korean Cooking" with red seal. Used as the schema.org image. |
| `2b7090_923f6a5c5f2942e8b38da448ceb49040~mv2.png` | 969x789, 253 KB | Black-framed brush house 나눔 "Korean Cooking" - the site favicon / app icon source. |
| `2b7090_fd67037a137d4201bd13b0eb4571893c~mv2.png` | 1052x1052, 146 KB | Four-petal colour mark with "Unique Culinary Experience for Everyone / www.nanoom.life". Used as the default OG/Twitter image (declared as 2500x1330 in meta but actually square). |

### Sitemap inventory (what Google is told to index)
- `pages-sitemap.xml`: 35 URLs (about 25 are abandoned template/legacy pages, see section 4).
- `booking-services-sitemap.xml`: 28 class pages under `/service-page/<slug>`.
- `event-pages-sitemap.xml`: 40 expired events under `/event-details-registration/<slug>` (all "Registration is closed", 2023-2024).
- `store-products-sitemap.xml`: 1 (`/product-page/organic-ginseng-latte`, leftover).
- `pricing-plans-sitemap.xml`: 1 (`/pricing-plans/plans-pricing`, "Kimchi Club", empty: "No plans available").

---

## 2. Page-by-page content

### 2.1 Home `/`
- URL: https://www.nanoom.life/ ; HTML weight 964,841 bytes (HTML only).
- `<title>`: NaNoom Korean Cooking Classes | authentic Korean food making experience
- Meta description (contains hard line breaks): "Korean Food Beyond the Taste!\nExperience Fun and Hands-on Authentic Korean cooking classes at NaNoom Seattle. \nThis mindful cooking experience is perfect for Anniversary, Birthday party, Bridal shower, Date night and Team building events!"
- Canonical: https://www.nanoom.life (no trailing slash). OG: title and description same as above; og:url https://www.nanoom.life; og:site_name "Nanoom.life"; og:type website; og:image = four-petal logo PNG declared 2500x1330; twitter:card summary_large_image with same title/description/image.
- JSON-LD (3 blocks): `WebSite` + SearchAction (target `/search?q=`, no such page exists), a second `WebSite` (name "Nanoom.life"), and a `Restaurant` (name "www.nanoom.life", address, geo, hours, **old phone +14252985758**, image = square logo). Wrong type for a cooking school, name is the domain.
- Headings: H3 "Seattle's No. 1 Korean Cooking Class" (the hero text, visually largest but an H3), H1 "WELCOME", H2 `나 눔 (pronounced Nah Noom) means "Sharing"` (stray spaces inside 나 눔).
- Layout, desktop top to bottom: gold nav bar; logo banner; hero strip photo with the H3 over it; full-width basket-of-ingredients photo with a white card on top containing WELCOME; "What's cooking" copy section; a muted looping video "The Nanoom Story" (poster is a magenta card with brush logo and "Welcome to NaNoom"); footer. A modal popup "Gift Card" opens on load.
- Verbatim copy:

  WELCOME (H1)
  "Welcome to NaNoom where we share stories, food, culture and life! We have created a space to learn how to make yummy food, to build teams & a supportive community, and to celebrate life."
  Button: "What's cooking" -> `/book-online`

  H2: `나 눔 (pronounced Nah Noom) means "Sharing"`
  "At Nanoom, cooking is not only culinary joy, it is an experience. With fresh ingredients each dish has its own unique combination of FLAVOR and ENERGY. Together they support our body for balanced nutrition and health. This is why we believe, "FOOD is MEDICINE"."
  "We invite you to our unique cultural culinary event, led by expert chefs who also have strong health science background."
  "Explore Korean culinary experience with us at NaNoom Korean Cooking Classes."

  Popup (on load, X to close): title "Gift Card" (Playfair Display italic), subtitle "Give the Gift of Korean Food & Culture", image of the gift card, button "Purchase e-Gift Card" -> `/gift-card`.

- Images (prefix https://static.wixstatic.com/media/):
  - `11062b_7c6b29743eed4fbfa983da50ac47029d~mv2.jpg` (4780x2988, 9 MB) alt "Traditional Korean Food and Alcohol": overhead of a Korean table (grilled meat, kimchi, banchan, two people clinking glasses). Hero strip.
  - `2b7090_759e93c7688f4923ab01fda38fc3e913~mv2.jpg` (4032x3024, 4 MB) alt "IMG_2883.jpg": wicker basket of Korean ingredients (pear, daikon, ginger, chilies, sauces, wooden spoons) on white. Full-width background behind WELCOME card. (Same file is also the Authentic Kimchi Making class image.)
  - `2b7090_0ad08410e1db48a89442a6d3c545763c~mv2.jpeg` (911x327, 60 KB) alt empty: "NaNoom's Promise" with four badges: No MSG, Gluten Free, USDA Organic, Vegetarian / Vegan friendly. (Claims to confirm with owner; only some class descriptions say gluten free / vegan option available.)
  - `2b7090_0ad06855ebe743f795dbd1a221d84aef~mv2.png` (1536x1024, 3.1 MB) alt "Nanoom_Korean Cooking Class_gift card.PNG": gift-card artwork (dumplings in steamer, kimchi, bibimbap with fried egg, tea set, gold script "Gift Card / Korean Cooking Class"). Popup image.
  - `a3c153_9626c8c325f844a9ab99f64662fe1395~mv2.jpg` (1920x1080, 120 KB): blurred lavender/yellow gradient, popup background only; not needed.
  - Video poster `2b7090_80e51726e2c54576860a05af5b742869f000.jpg` (1920x1080, 97 KB).
  - Video "The Nanoom Story" (aria-label), public MP4s: `https://video.wixstatic.com/video/2b7090_80e51726e2c54576860a05af5b742869/480p/mp4/file.mp4` (9.3 MB), `/720p/mp4/file.mp4` (15.2 MB), `/1080p/mp4/file.mp4` (28.0 MB). All returned HTTP 200. Do not autoplay the 1080p file.
- CTAs: nav; "What's cooking" -> /book-online; popup "Purchase e-Gift Card" -> /gift-card; mailto link in footer.
- Unique content: yes - the only brand-story copy and the video. No testimonials, class list, prices, schedule, or map on the page.

### 2.2 About `/about-1`
- URL: https://www.nanoom.life/about-1 ; HTML 977,607 bytes.
- `<title>`: About | Nanoom.life ; meta description: none ; canonical https://www.nanoom.life/about-1 ; no OG tags beyond Wix defaults ; no JSON-LD.
- Headings: H1 "About Us", H2 "Our Story", H2 "Meet The Team", H2 "Our Clients".
- Verbatim copy:

  "Everyone has a story" (subhead)
  "Nanoom is the perfect place to learn about Korean culture and language. Our experienced instructors are passionate about sharing their knowledge and making the learning process enjoyable. We offer a variety of courses, including cooking classes, language classes, and cultural classes. Whether you are looking to learn Korean cooking, language, or culture, you can be sure to find the perfect course for you here."
  "Come join us and let's have a good time together!"

  Our Story
  "Nanoom is the home of passionate Korean women instructors who provide unique cultural and culinary experiences. We offer Korean cooking classes, Korean language classes, and more. Our mission is to provide students and participants with the opportunity to learn in a safe and welcoming environment and to provide them with a holistic Korean experience."
  "At Nanoom, we are committed to creating a supportive and fun learning atmosphere for our students. Our instructors love teaching the Korean language and culture and are dedicated to ensuring our students have a great time."

  Meet The Team
  Dr. Kay Park - Founder & Instructor
  "Dr. Kay, a 3rd generation holistic medicine doctor who has a deep understanding of the therapeutic effects of food, founded NaNoom to share her knowledge and the beauty of Korean culture and cuisine. Dr. Kay teaches easy to follow recipes in a fun and dynamic way."
  "Dr. Kay's classes focus on creating a unique and enjoyable experience that will not only bring you closer to the culture, but will also make you an expert in the kitchen."
  "Dr. Kay specializes in teaching dishes that are tasty and nutritious, while also providing mindful eating practice for optimal health. She has given lectures at international symposiums, universities and companies like Microsoft and Amazon. Dr. Kay's classes are designed to bring people together in a positive atmosphere, while learning about Korean culture and cuisine."

  Hyoung Yon KIM - Lead Cooking Instructor
  "Hyong is a food specialist who has majored in nutritional culinary science and she's passionate about teaching Korean cuisine. Hyoung's classes are designed to help you learn both traditional Korean cooking and fusion recipes that are simple, quick, and delicious." (typo "Hyong" in original)
  "Hyoung, as a native Korean, with a deep passion for Korean culture and cuisine, brings a unique blend of talent and expertise to every class. A multi-talented professional with a background in both culinary arts and food & nutritional science, Hyoung is dedicated to sharing the rich flavors and traditions of Korea with others. Her enthusiasm for teaching is matched only by her love for creating authentic, flavorful dishes, from classic favorites to innovative twists. Whether you're a beginner or an experienced cook, Hyoung ensures that each class is not just a lesson in cooking, but a celebration of Korean food, culture, and community."

  Our Clients (no text, five logo tiles): Amazon, Meta, Microsoft, Salesforce, TikTok.
  (Class pages also name "JungA Chu" as an "expert food specialist" instructor for Ginseng Chicken Soup and Spicy Korean Noodles - not listed on About.)
- Images (prefix https://static.wixstatic.com/media/):
  - Header banner (logo).
  - `11062b_ce2fd8513fae421187d7425625c8bcf9~mv2.jpg` (4480x6720, **14 MB**) alt "Citrus Fruits": limes, oranges, lemon on white marble with grey drape; decorative strip on About and Private Party.
  - `2b7090_c39233a510a5429cbcec59e877860392f000.jpg` (1920x1080, 390 KB) alt empty: green dancheong (painted roof eave) detail in film-frame vignette; About hero.
  - `2b7090_1657daa07eaf4ad0857a93289acfd43e~mv2.png` (800x800, 430 KB) alt "NaNoom Korean Cooking Class_Instructor_Dr Kay.png": circular portrait on beige with brush stroke "COOK WITH Dr. Kay".
  - `2b7090_a96636c930a14ea48f7fcb476f201a47~mv2.png` (800x800, 483 KB) alt "NaNoom Korean Cooking Class_Instructor_Hyoung.png": same style, "COOK WITH Hyoung".
  - Client tiles (100x100): Amazon `2b7090_854a8f913660424aaa6e2054b3b62f9f~mv2.png`; Meta `2b7090_bcc019202e424f88a3b91aef025cc2b7~mv2.png`; Microsoft `2b7090_b7c6b0971146482cb9f8d4563f645556~mv2.png`; Salesforce `2b7090_ccb66fe24833461390bb65c70aba5ad5~mv2.png`; TikTok `2b7090_2c756e0db2844e78af2fa2c3288f3678~mv2.png`. Alt texts are filename fragments. Third-party trademarks: keep only if the owner confirms permission.
- CTAs: none besides nav and footer email.
- Unique content: yes (story, bios, clients). Contradiction: copy promises Korean language classes, but /courses-1 is an empty stub and "Taste & Talk KOREAN" has no sessions.

### 2.3 Classes we offer `/book-online`
- URL: https://www.nanoom.life/book-online ; HTML 1,465,339 bytes.
- `<title>`: Classes we offer | Nanoom.life ; no meta description ; canonical self ; no JSON-LD.
- Headings: H1 "Want to see our upcoming classes?" (top banner), H1 "Classes We Offer" (second H1), 28 H2s (one per class), H2 "looking for a team building event?", H5 "Book our cooking class. Our expert instructors will help your team members bond, communicate and have a great time!"
- Content: Wix Bookings service-list widget, breadcrumb "Home / Services / Classes We Offer / Service Information". Each card has image, name, tagline, "Read More" (-> `/service-page/<slug>`), price ("NNN US dollars" hidden text plus "$NNN"), optional duration, "Book Now" (-> `/booking-calendar/<slug>`), and a "Loading days..." placeholder.
- CTAs: "Click to View Upcoming Classes" -> `/booking`; per-class Read More / Book Now; team-building button -> `https://forms.gle/XCARFJz6zXWPzvXx6` (Google Form).
- Card order as rendered: JapChae, Radish Kimchi, Mandu, Authentic Kimchi, Spicy Korean Noodles with Chives Pancake, Ginseng Chicken Soup, Kimbap & Rice Cake Skewer, Gochujang, Budae Jjigae, Rice Wine & Kimchi Pancake, Fresh Kimchi & Korean noodles, Dakgalbi, Seafood Pancake, Sundubu Jjigae, Spicy BBQ Pork, Rice Cakes Soup, Dolsot Bibimbap, Korean BBQ Short Ribs, Bossam, Meat Jun, Bulgogi, Jjajangmyeon, Banchan, Healing Korean Food and Tea, K-Street Food Feast, TteokGalbi, Taste & Talk KOREAN, GamJaTang. All details are in section 3.
- Mobile: about 15,700 px tall at the site's 320 px viewport; 29 of 36 images have no alt.
- Unique content: this is the master catalogue (needed). It does not duplicate text elsewhere except via /service-page/*.

### 2.4 Upcoming classes `/booking`
- URL: https://www.nanoom.life/booking ; HTML 1,212,419 bytes.
- `<title>`: Upcoming classes | Nanoom.life ; no meta description ; canonical self ; no JSON-LD.
- H1: "Don't see what you're looking for? Check All the Classes/Menus we offer!" (a call-to-action sentence used as H1). Button "Click to View All Classes" -> `/book-online`. Widget heading "Upcoming Class Schedule".
- Page is a Wix Bookings calendar widget (week strip "Week starting Sunday, November 29", Sun-Sat, "Load more sessions"). Visible leftover text: "To play, press and hold the enter key. To stop, release the enter key." (from an autoplay food-photo slideshow whose images are tiny thumbnails: see gallery list in section 5).
- Live snapshot on 2026-12-04 (will change). Every session is "(2 hr)":
  - Sat Dec 5: Authentic Kimchi Making 1:30 pm $125 (Registration closed); Ginseng Chicken Soup & Cucumber Kimchi 3:30 pm $165 (Registration closed); Healing Korean Food and Tea 6:00 pm $125 (12 spots left)
  - Sun Dec 6: Mandu (Korean Potstickers) 3:30 pm $125 (12 spots left)
  - Sat Dec 12: Dakgalbi - Korean BBQ Chicken 3:30 pm $145 (7 spots left)
  - Sat Jan 2: Rice Cakes Soup 3:00 pm $125 (8 left); Mandu 6:00 pm $125 (12 left)
  - Sun Jan 3: GamJaTang 3:30 pm $145 (6 left)
  - Sat Jan 9: JapChae 3:30 pm $125 (10 left); Homemade Gochujang 6:00 pm $145 (10 left)
  - Sun Jan 10: Kimbap & Spicy Rice Cake Skewer 3:30 pm $125 (10 left)
  - Sat Jan 16: Authentic Kimchi Making 3:30 pm $125 (6 left)
- Max class size appears as 10 in kimchi descriptions; live counters show up to 12 spots.
- Dynamic (Wix Bookings). A static site cannot reproduce it; link out (see 6.5).
- Unique content: the only real schedule. Functionally overlaps /book-online.

### 2.5 Contact `/contact`
- URL: https://www.nanoom.life/contact ; HTML 950,828 bytes.
- `<title>`: Contact | Nanoom.life ; no meta description ; canonical self ; no JSON-LD. H2 "Get in Touch"; no H1.
- Copy: "Get in Touch" / "3908 Aurora Ave N" / "Seattle, WA 98103" / "(206) 898-0738 (Text/Voice)" / "NaNoomSeattle@gmail.com". Form fields: First Name, Last Name, Email, Message; button "Send"; success text "Thanks for submitting!". No map. (Form not submitted.)
- Social icons: 25x25 PNGs (Facebook `23fd2a2be53141ed810f4d3dcdcd01fa.png`, Twitter `01ab6619093f45388d66736ec22e5885.png`, LinkedIn `7528824071724d12a3e6c31eee0b40d4.png`, Instagram `81af6121f84c41a5b4391d7d37fce12a.png`, under https://static.wixstatic.com/media/) linking to Wix's own pages - a bug.
- Unique content: only the form; contact details duplicate the footer.

### 2.6 Private Party `/corporate-events`
- URL: https://www.nanoom.life/corporate-events (slug says corporate events, nav says Private Party) ; HTML 953,223 bytes.
- `<title>`: Private Party | Nanoom.life ; no meta description ; canonical self ; no JSON-LD. H2 "PRIVATE PARTY"; no H1.
- Copy (three numbered columns):
  1 TEAM BUILDING - "Try our unique Korean Cooking Class Event for your team. We will teach you how to make some of the most popular and delicious Korean dishes." Button "More Info" -> `https://forms.gle/qMM8uEcBoJVx45KMA` (new tab).
  2 BIRTHDAYS & SHOWERS - "Celebrate special occasions in a fun & unique way! Led by OUR expert instructors, for a fun & memorable experience with your family and friends." Button "More Info" -> `/contact`.
  3 GIFTCARDS - "Our gift cards will create a lasting memory along with a belly full of savory food. We offer a variety of classes that will create something truly special." Button "More Info" -> `/gift-card`.
- Image: the citrus photo `11062b_ce2fd8513fae421187d7425625c8bcf9~mv2.jpg` (decorative).
- No prices, group sizes, menus, lead times. FAQ promises "menu samples and pricing" that do not exist (`/catering-menu` is empty).
- Unique content: modest. Older version of this copy lives at `/copy-of-corporate-events` (section 4).

### 2.7 FAQs `/faqs`
- URL: https://www.nanoom.life/faqs ; HTML 1,403,906 bytes.
- `<title>`: FAQs | Nanoom.life ; no meta description ; canonical self ; no JSON-LD (no FAQPage). An empty H1 exists; the visible "Frequently Asked Questions" is not a heading.
- Verbatim Q&A (original typos kept: "proved", "duing"):
  1. Q: What protective measures will you take during the Covid-19 crisis?
     A: "We take the Covid-19 crisis extremely serious. During all of our classes we will comply with the CDC's guidelines. This includes social distancing, temperature check upon entry, and wearing masks and gloves throughout the cooking class session." Note: "If you forget to bring a mask to the class, we will provide one for you. Gloves will be proved to all class participants." (Outdated; drop or rewrite.)
  2. Q: What's your refund/cancellation policy?
     A: "Cancellation Policy: Classes are non-refundable. If you cannot attend, you can request a class credit or transfer to a different class up to 7 days prior to class or have someone attend in your place." "All sales are final and non-refundable. Thank you for your understanding."
  3. Q: What if I injure myself during class?
     A: "While we don't expect injuries duing class, we realize when handling sharp objects and being near hot items (such as pans and burners), injuries can happen. To minimize the possibility of injury we will supervise instruction, maintain safe distancing between class participants and have a first-aid kit available during all classes. In addition, most classes will include a person trained in First-Aid."
  4. Q: What do I need to bring to class?
     A: "Yourself! ...and a desire to learn how to cook Korean food."
  5. Q: Will I be able to bring home what I make in class?
     A: "Of course! Your creation is yours to keep and to share with your family and friends when you go home. We will provide you with take-out containers, so that you can safely transport your creations home."
  6. Q: Do you offer classes online?
     A: "Yes, some of our classes are offered online as well. Once you're registered for a class, online login information will be provided as well as the list of ingredients." (Not reflected elsewhere; confirm.)
  7. Q: Do you offer private events or corporate team building events?
     A: "Yes, we do! We have hosted many private events for the groups in greater Seattle area. We have several popular menu options to choose from for your private events. Please check out the menu samples and pricing, and let us know when you want to schedule your event. For the prompt response, please contact us at nanoomseattle@gmail.com with desired dates & times and the number of participants."
- Image: header banner only. Unique content: yes, needed.

### 2.8 Gift Card `/gift-card`
- URL: https://www.nanoom.life/gift-card ; HTML 1,661,002 bytes (heaviest of the nine).
- `<title>`: Gift Card | Nanoom.life
- Meta description: "Give the gift of flavor with a Nanoom Korean Cooking Class E-Gift Card! Perfect for any occasion, this unique gift lets your loved ones explore the art of authentic Korean cooking at their own pace. Whether they're beginners or seasoned chefs, it's a fun and delicious experience everyone will enjoy. Best of all, there's no expiration date, so they can redeem it whenever they're ready. Give the gift of unforgettable taste today!" (about 440 chars, far too long). og/twitter description same; og:image four-petal logo.
- H1: "NaNoom Korean Cooking eGift Card". JSON-LD `Product`: AggregateOffer lowPrice 50, highPrice 500, USD, InStock; image = gift card artwork.
- JSON-LD description (only place with card terms): "Choose an amount and add a personalized message to make this gift your own. It can be redeemed for classes and products. This unique gift is perfect for any occasion and has no expiration date."
- Visible widget: "$50"; "Amount" options $50, $100, $150, $200, $500, "Other amount"; "Quantity"; button "Buy Now" (Wix eCommerce). Image = gift card artwork (`2b7090_0ad06855ebe743f795dbd1a221d84aef~mv2.png`).
- Unique content: yes; purchase needs Wix checkout (or another provider).

### 2.9 Waiver & Policy `/policy`
- URL: https://www.nanoom.life/policy ; HTML 925,551 bytes.
- `<title>`: Waiver & Policy | Nanoom.life ; no meta description ; canonical self ; H1 "Cooking class waiver & policy" (the only page with a proper H1 plus body text); no JSON-LD.
- Verbatim copy:

  Registering for Cooking Classes
  "Our address is 3908 Aurora Ave N, Seattle, WA 98103."
  "We are no longer in Bellevue!"
  "The best way to contact us is via Text/voice at (425) 298-5758 or Email nanoomseattle@gmail.com"
  "Enjoy an array of fresh and flavorful organic ingredients as we cook a healthy Korean menu."
  "Our chef instructors will teach you how to make simple but nutritious Korean foods that are super healthy and yummy!"
  "What To Expect: Great cooking is about more than recipes—it's about sharing. In our classes everyone shares stories along with tasty food in a fun, hands-on environment led by our professional chef instructors."
  "FOOD ALLERGIES AND SENSITIVITIES: Please contact us at least 3 days in advance if you have food allergies or sensitivities. You are responsible for advising us of the type and severity of your condition. We will try to accommodate you to the best of our ability, but please understand that menus are prepared in advance, and last-minute changes are generally not accommodated. Reactions due to food allergies and sensitivities are included as risks associated with culinary classes."

  Nanoom Korean Cooking Class Waiver and Release of Liability
  "In consideration of being allowed to participate in a cooking class hosted by Nanoom Korean Cooking Class, I hereby waive, release, and discharge any and all claims for damages, personal injury, death, or property damage that may arise as a result of my participation in this activity. This release is intended to discharge Nanoom Korean Cooking Class, its staff (whether contracted or employed), and any other associated parties from any liability related to my participation."
  "I understand that the activity I am participating in may involve physical or strenuous activities, and that accidents or injuries may occasionally occur. Despite the inherent risks involved, I voluntarily choose to participate and accept full responsibility for any injury, illness, or damage that may occur. I further agree to hold harmless and release Nanoom Korean Cooking Class, and its staff from any claims arising from my participation in the cooking class." (The copy on class pages adds "Jima Institute" after "Nanoom Korean Cooking Class," in this sentence; /policy omits it. Keep one canonical version, confirm with owner.)
  "I also understand that this waiver and release applies to my heirs, assigns, and legal representatives."
  "By registering for classes or events, I confirm that I have carefully read and fully understand the contents of this Hold Harmless Agreement, Waiver, and Release. I acknowledge that this document serves as a release of liability and a binding contract between myself and Nanoom Korean Cooking Class, including any staff, whether contracted or employed."

  Cancellation, Rescheduling & Refund Policy
  "We understand that things happen unexpectedly sometimes, and this policy describes what happens in the event of a cancellation."
  "Classes are non-refundable, however you can request a credit or transfer to a different class up to 7 days prior to class or have someone attend in your place. Please contact us if you need to make a change to your registration."
  "Changes can be made through email or phone: Email: nanoomseattle@gmail.com / Text/voice: (425) 298-5758"
  "When we cancel a class due to inclement weather, or other circumstances beyond our control (e.g., power outages, facility issues, etc.), we will endeavor to contact you by email or telephone with as much notice as possible and issue a credit or refund."
  "Please note that we reserve the right to modify class menus at any time due to ingredient availability or seasonality."
- Phone conflict: policy gives (425) 298-5758, footer gives (206) 898-0738. Legal text, so the owner must confirm before launch.
- Unique content: yes, legally significant. Also reproduced at the bottom of every `/service-page/*`.

---

## 3. Class catalogue (28 class pages, `/service-page/<slug>`)

Common to every class page (one template, build once):
- Wix Bookings service page: breadcrumb "Home / Service list / <name>"; name (H1); tagline; price ("NNN US dollars" hidden plus "$NNN"); location "Seattle"; "Book Now" button (-> `/booking-calendar/<slug>`, shown only when sessions exist); H2 "Service Description"; H2 "Upcoming Sessions" (session list, or "No sessions in the next 7 days." with "Time Zone: Pacific Standard Time (PST)"); H2 "Cancellation Policy" (full waiver and cancellation text as on /policy plus "Jima Institute"); H2 "Contact Details" ("3908 Aurora Avenue North, Seattle, WA, USA").
- Title pattern `<Class name> | Nanoom.life`; meta description = the description below (long, some with raw line breaks and "-" bullets); canonical self; `robots: index`; `Service` JSON-LD with `Offer` (price, USD, url = booking-calendar) and 500x500 `ImageObject`; provider name is the domain.
- Image originals: `https://static.wixstatic.com/media/<id>` (listed per class below). Many originals are multi-MB; resize in the build.
- Duration: only Mandu shows "2 hr" on its card, but every scheduled session is "(2 hr)". Use 2 hours for all unless the owner says otherwise (Taste & Talk has none).
- Price spread: $95 Radish Kimchi; $125 most; $145 meat dishes, gochujang, makgeolli, bossam, gamjatang, tteokgalbi; $165 Ginseng Chicken Soup; $175 Korean BBQ Short Ribs; $69.95 Taste & Talk KOREAN ("Buy 10 Get 1 Free", "Calculated at checkout").
- "NO SESSIONS SCHEDULED" = card says "This service is not available, please contact for more information." and no Book button (11 of 28). They still appear in /book-online. Show as "on request" or hide.
- Capacity is stated only for kimchi classes ("limited to 10 students"); live counters show up to 12. Take-home: "1-2 lbs" (authentic kimchi) or "32 oz" (radish kimchi). In person at 3908 Aurora Ave N; FAQ claims some online.
- Instructors named in descriptions: Dr. Kay (Park), JungA Chu (Ginseng Chicken Soup; Spicy Korean Noodles).

Summary table:

| Class | Price | Status | Page |
|---|---|---|---|
| Authentic Kimchi Making | $125 | bookable | `/service-page/authentic-kimchi-making` |
| Banchan - 3 popular side dishes | $125 | no sessions scheduled (card: "not available") | `/service-page/banchan-3-popular-side-dishes-1` |
| Bossam (7 spiced pork) &  Fresh Kimchi | $145 | bookable | `/service-page/bossam-7-spiced-pork-fresh-kimchi-1` |
| Budae Jjigae (aka Army Soup) | $125 | bookable | `/service-page/budae-jjigae-aka-army-soup` |
| Bulgogi - Korean BBQ Beef | $145 | bookable | `/service-page/bulgogi-korean-bbq-beef-1` |
| Dakgalbi - Korean BBQ Chicken | $145 | bookable | `/service-page/dakgalbi-korean-bbq-chicken` |
| Dolsot Bibimbap (Korean Rice Bowl) | $125 | no sessions scheduled (card: "not available") | `/service-page/dolsot-bibimbap-korean-rice-bowl` |
| Fresh Kimchi making & Korean noodles | $125 | no sessions scheduled (card: "not available") | `/service-page/fresh-kimchi-making-korean-noodles-1` |
| GamJaTang (Pork Ribs and Potato Soup) | $145 | bookable | `/service-page/gamjatang-pork-ribs-and-potato-soup` |
| Ginseng Chicken Soup & Cucumber Kimchi | $165 | bookable | `/service-page/ginseng-chicken-soup-cucumber-kimchi` |
| Healing Korean Food and Tea | $125 | bookable | `/service-page/healing-korean-food-and-tea` |
| Homemade Gochujang - Korean Chili paste | $145 | bookable | `/service-page/homemade-gochujang-korean-chili-paste` |
| Homemade Rice Wine & Kimchi Pancake | $145 | bookable | `/service-page/homemade-rice-wine-kimchi-pancake` |
| JapChae (Korean Glass Noodles) | $125 | bookable | `/service-page/japchae-korean-glass-noodles` |
| Jjajangmyeon - Blackbean noodles | $125 | no sessions scheduled (card: "not available") | `/service-page/jjajangmyeon-blackbean-noodles` |
| K-Street Food Feast | $125 | no sessions scheduled (card: "not available") | `/service-page/k-street-food-feast` |
| Kimbap & Spicy Rice Cake Skewer | $125 | bookable | `/service-page/kimbap-spicy-rice-cake-skewer` |
| Korean BBQ Short Ribs | $175 | no sessions scheduled (card: "not available") | `/service-page/korean-bbq-short-ribs` |
| Mandu (Korean Potstickers) | $125 | bookable | `/service-page/mandu-korean-potstickers` |
| Meat Jun - Korean Hawaiian Pan-fried Beef | $145 | no sessions scheduled (card: "not available") | `/service-page/meat-jun-korean-hawaiian-pan-fried-beef` |
| Radish Kimchi Making | $95 | no sessions scheduled (card: "not available") | `/service-page/radish-kimchi-making` |
| Rice Cakes Soup | $125 | bookable | `/service-page/rice-cakes-soup` |
| Seafood Pancake making | $125 | bookable | `/service-page/seafood-pancake-making` |
| Spicy BBQ Pork | $145 | no sessions scheduled (card: "not available") | `/service-page/spicy-bbq-pork` |
| Spicy Korean Noodles with Chives Pancake | $125 | no sessions scheduled (card: "not available") | `/service-page/spicy-korean-noodles-with-chives-pancake` |
| Sundubu Jjigae making (Soft Tofu Soup) | $125 | bookable | `/service-page/sundubu-jjigae-making-soft-tofu-soup` |
| Taste & Talk KOREAN | $69.95 | no sessions scheduled (card: "not available") | `/service-page/taste-talk-korean` |
| TteokGalbi (Korean Hamburger Steak) | $145 | bookable | `/service-page/tteokgalbi-korean-hamburger-steak` |

Per-class detail (28):

#### Authentic Kimchi Making
- URL: `https://www.nanoom.life/service-page/authentic-kimchi-making` ; booking URL: `https://www.nanoom.life/booking-calendar/authentic-kimchi-making`
- title: Authentic Kimchi Making | Nanoom.life
- Price: $125 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: Bookable (Book Now button)
- Tagline (card): Master the art of the ferment. From garden to jar, the traditional way.
- Image (original): https://static.wixstatic.com/media/2b7090_759e93c7688f4923ab01fda38fc3e913~mv2.jpg
- Full description (identical in meta description, JSON-LD and page body):

```
Wanna make fresh Kimchi that is full of nutrients and great source of probiotics on your own? 
Come join us to experience true Korean flavors and the stories behind. Dr. Kay and her talented team will lead you through exploration of Korean cuisine in a unique and fascinating way. 

- Vegetarian, Vegan, Fresh, Organic ingredients
- Learn Healing Properties and Nutritional Values
- Hands-on cooking lesson & easy to follow recipe
- Take 1-2 lbs of freshly made Kimchi of your own
- Class is limited to 10 students for in-person classes. 

*Ingredients and products are subject to availability and may be changed without notice. Let us know if you have any food restrictions in advance.
```

#### Banchan - 3 popular side dishes
- URL: `https://www.nanoom.life/service-page/banchan-3-popular-side-dishes-1` ; booking URL: `https://www.nanoom.life/booking-calendar/banchan-3-popular-side-dishes-1`
- title: Banchan - 3 popular side dishes | Nanoom.life
- Price: $125 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: NO SESSIONS SCHEDULED, no Book button (card shows: "This service is not available, please contact for more information.")
- Tagline (card): 3 popular side dish making, fish cakes (or tofu), soybean sprouts, radish pickles
- Image (original): https://static.wixstatic.com/media/2b7090_0ee30b0189c6490d90e69d37f4c21711~mv2.jpg
- Full description (identical in meta description, JSON-LD and page body):

```
In a banchan-making class, participants learn to prepare a variety of traditional Korean side dishes, such as kimchi, seasoned vegetables, and marinated tofu. The instructor guides students through key techniques like fermenting, pickling, and seasoning to achieve the perfect balance of flavors. At the end of the class, everyone enjoys their handmade banchan, which can be paired with rice or other Korean dishes.
```

#### Bossam (7 spiced pork) &  Fresh Kimchi
- URL: `https://www.nanoom.life/service-page/bossam-7-spiced-pork-fresh-kimchi-1` ; booking URL: `https://www.nanoom.life/booking-calendar/bossam-7-spiced-pork-fresh-kimchi-1`
- title: Bossam (7 spiced pork) &  Fresh Kimchi | Nanoom.life
- Price: $145 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: Bookable (Book Now button)
- Tagline (card): Tender pork belly meets crisp greens. The ultimate Korean wrap experience.
- Image (original): https://static.wixstatic.com/media/2b7090_372df5fef4b64f0bb76b63982550e957~mv2.jpg
- Full description (identical in meta description, JSON-LD and page body):

```
This popular Korean Anju dish is considered a Korean Soul Food. Experience the authentic pork dish prepared with our special 7 spices, accompanied with fresh radish kimchi to perfectly balance the flavors.
```

#### Budae Jjigae (aka Army Soup)
- URL: `https://www.nanoom.life/service-page/budae-jjigae-aka-army-soup` ; booking URL: `https://www.nanoom.life/booking-calendar/budae-jjigae-aka-army-soup`
- title: Budae Jjigae (aka Army Soup) | Nanoom.life
- Price: $125 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: Bookable (Book Now button)
- Tagline (card): A savory, smoky fusion. The ultimate Korean comfort "army stew."
- Image (original): https://static.wixstatic.com/media/2b7090_7d89b069b54e4d8496548cc61c0e8096~mv2.jpg
- Full description (identical in meta description, JSON-LD and page body):

```
This fusion Korean food has been popular than ever. The mixture of western and eastern flavors and ingredients is irresistible! 
Experience the modern Korean culinary life. It's always about health, community and life!
Our instructors will share the secret recipe & cooking tips to help you create the best tasting Budae jjigae. Yum!

*Vegan/Vegetarian option available.
*Spicy level adjustable.
```

#### Bulgogi - Korean BBQ Beef
- URL: `https://www.nanoom.life/service-page/bulgogi-korean-bbq-beef-1` ; booking URL: `https://www.nanoom.life/booking-calendar/bulgogi-korean-bbq-beef-1`
- title: Bulgogi - Korean BBQ Beef | Nanoom.life
- Price: $145 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: Bookable (Book Now button)
- Tagline (card): Sizzle and savor. Master the secret marinade of Korea’s favorite BBQ beef.
- Image (original): https://static.wixstatic.com/media/2b7090_aacb6ad197534985aa49311d48578e77~mv2.jpeg
- Full description (identical in meta description, JSON-LD and page body):

```
Join us and learn from expert instructors how to make authentic Korean BBQ Beef, Bulgogi. Our classes offer a unique culinary experience inspired by Korean food culture, blending tradition, Asian medicine, and modern science. Perfect your Bulgogi recipe and impress your friends and family with your newfound skills. Book your class now and elevate your cooking expertise with Nanoom Korean Cooking Class!
```

#### Dakgalbi - Korean BBQ Chicken
- URL: `https://www.nanoom.life/service-page/dakgalbi-korean-bbq-chicken` ; booking URL: `https://www.nanoom.life/booking-calendar/dakgalbi-korean-bbq-chicken`
- title: Dakgalbi - Korean BBQ Chicken | Nanoom.life
- Price: $145 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: Bookable (Book Now button)
- Tagline (card): Sizzling spicy chicken. A one-pan masterpiece of heat and flavor.
- Image (original): https://static.wixstatic.com/media/2b7090_51e101f0dc194a75800a628ebc1a13b8~mv2.jpeg
- Full description (identical in meta description, JSON-LD and page body):

```
Dakgalbi, Korean BBQ Chicken is one of the most popular dining picks among Koreans and tourists in Korea. Sweet, spicy, tender, crispy and juicy mixture of Chicken, Vegetables and Cheese is truly irresistible! We will share the secrets of those popular restaurants’ recipes, so you can create this delicious Korean dish whenever you want to!
```

#### Dolsot Bibimbap (Korean Rice Bowl)
- URL: `https://www.nanoom.life/service-page/dolsot-bibimbap-korean-rice-bowl` ; booking URL: `https://www.nanoom.life/booking-calendar/dolsot-bibimbap-korean-rice-bowl`
- title: Dolsot Bibimbap (Korean Rice Bowl) | Nanoom.life
- Price: $125 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: NO SESSIONS SCHEDULED, no Book button (card shows: "This service is not available, please contact for more information.")
- Tagline (card): The sizzle you can hear. Master the art of the perfect crispy rice crust.
- Image (original): https://static.wixstatic.com/media/2b7090_c50d6a524c19451087cc554486f4f123~mv2.jpg
- Full description (identical in meta description, JSON-LD and page body):

```
Learn how to make delicious and nutritiously balanced Korean rice bowl with vegetables. 
- Organic ingredients, gluten free, vegan/vegetarian option available

Bibimbap (비빔밥) is a popular traditional Korean dish. The term bibim means "mixing" and bap is “cooked rice”. It is served as a bowl of warm rice topped with namul (various vegetables) and gochujang (chili pepper paste). Egg and sliced meat are common additions. You would stir and mix all of these thoroughly just before eating. 

Bibimbap is an extensively customizable food with a variety of ingredients that can be used in its creation. It has existed in Korea for centuries and even has a place in society today. In the late 20th century, bibimbap started to become widespread in many countries in the West, due to its simplicity, affordability, and delicious taste. Many airlines connecting to South Korea via Incheon International Airport have begun to serve it, and it has been accepted more globally as a popular Korean dish. 

You will learn the brief history and cultural background before making your own creation of Bibimbap.
```

#### Fresh Kimchi making & Korean noodles
- URL: `https://www.nanoom.life/service-page/fresh-kimchi-making-korean-noodles-1` ; booking URL: `https://www.nanoom.life/booking-calendar/fresh-kimchi-making-korean-noodles-1`
- title: Fresh Kimchi making & Korean noodles | Nanoom.life
- Price: $125 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: NO SESSIONS SCHEDULED, no Book button (card shows: "This service is not available, please contact for more information.")
- Tagline (card): Learn to make authentic fresh kimchi & party noodles with us! Fresh ingredients and healthy recipes.
- Image (original): https://static.wixstatic.com/media/2b7090_82ff5fbc2ba2463e8d7c1c8cda85d4f2~mv2.jpeg
- Full description (identical in meta description, JSON-LD and page body):

```
Wanna learn to make fresh kimchi you can enjoy right away? We will help you master one of the most popular kinds of Kimchi in Korean cuisine. All fresh natural ingredients and traditional methods with loving touch and intuitive preparations are the secret to delicious Kimchi. You can creat it at Nanoom Korean Cooking Class!
```

#### GamJaTang (Pork Ribs and Potato Soup)
- URL: `https://www.nanoom.life/service-page/gamjatang-pork-ribs-and-potato-soup` ; booking URL: `https://www.nanoom.life/booking-calendar/gamjatang-pork-ribs-and-potato-soup`
- title: GamJaTang (Pork Ribs and Potato Soup) | Nanoom.life
- Price: $145 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: Bookable (Book Now button)
- Tagline (card): Simmer the Soul: Master the Art of Authentic Gamjatang
- Image (original): https://static.wixstatic.com/media/2b7090_a1f982a45e7c4c528e4e5d6b1e72211f~mv2.jpg
- Full description (identical in meta description, JSON-LD and page body):

```
Warm, soul-satisfying, and deeply flavorful—master the art of Gamjatang, Korea’s famous "Pork Spine Stew."

In this hands-on workshop, you will go beyond the recipe to learn the traditional techniques that define this hearty classic. We will guide you through the essential process of preparing tender, fall-off-the-bone pork, crafting a complex spicy broth with fermented soybean paste, and finishing the dish with the earthy richness of perilla seeds and fresh aromatics.

Whether you are a seasoned cook or a curious food lover, come join us to simmer, season, and share a communal pot of one of Korea’s most beloved comfort foods.

Highlights include:

The Secret to Clean Broth: Professional parboiling and meat preparation.

Texture & Taste: Using Siraegi (dried greens) and perilla seeds for authentic flavor.

The Finale: Learning to make the perfect "bonus" fried rice with the leftover savory broth.

Join us for a session of slow cooking and shared stories!
```

#### Ginseng Chicken Soup & Cucumber Kimchi
- URL: `https://www.nanoom.life/service-page/ginseng-chicken-soup-cucumber-kimchi` ; booking URL: `https://www.nanoom.life/booking-calendar/ginseng-chicken-soup-cucumber-kimchi`
- title: Ginseng Chicken Soup & Cucumber Kimchi | Nanoom.life
- Price: $165 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: Bookable (Book Now button)
- Tagline (card): The Art of the Healing Bowl: A Samgyetang Masterclass. Warm Up with Soup, Cool Down with Kimchi.
- Image (original): https://static.wixstatic.com/media/2b7090_6f5df4eb9d0647bc9e3ba959e4c5121a~mv2.png
- Full description (identical in meta description, JSON-LD and page body):

```
Join us for a famous Korean dish Ginseng Chicken Soup, accompanied with cucumber kimchi. 
This popular energy boost dish is a perfect example of Food as Medicine. 
Ginseng and other herbs like garlic, ginger, dates and green onion go so well with chicken to tonify Qi (vital energy). 
We will create this super nutritious & the all time favorite Korean dish along with spicy cucumber kimchi. Our expert food specialist JungA Chu will guide you step-by-step with her detailed instructions in this fun & dynamic hands-on class. 
Space is limited. Register soon!
```

#### Healing Korean Food and Tea
- URL: `https://www.nanoom.life/service-page/healing-korean-food-and-tea` ; booking URL: `https://www.nanoom.life/booking-calendar/healing-korean-food-and-tea`
- title: Healing Korean Food and Tea | Nanoom.life
- Price: $125 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: Bookable (Book Now button)
- Tagline (card): Eat for wellness. Discover the medicinal power of Korean food, including temple food.
- Image (original): https://static.wixstatic.com/media/2b7090_1991db826e28454ca28cacfe0d1d7934~mv2.png
- Full description (identical in meta description, JSON-LD and page body):

```
Discover the nourishing power of traditional Korean cuisine in this hands-on cooking class focused on healing and wellness. Learn to prepare time-honored dishes using seasonal ingredients, fermented foods, and herbal elements that support digestion, immunity, and overall balance. Rooted in holistic principles, this class offers more than recipes—it’s a journey into food as medicine. Perfect for anyone seeking to bring harmony to body and spirit through the art of Korean cooking.
```

#### Homemade Gochujang - Korean Chili paste
- URL: `https://www.nanoom.life/service-page/homemade-gochujang-korean-chili-paste` ; booking URL: `https://www.nanoom.life/booking-calendar/homemade-gochujang-korean-chili-paste`
- title: Homemade Gochujang - Korean Chili paste | Nanoom.life
- Price: $145 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: Bookable (Book Now button)
- Tagline (card): Ferment your own fire. Craft authentic Korean chili paste at home. Learn to make Gochujang jjigae.
- Image (original): https://static.wixstatic.com/media/2b7090_82d1a0fb01624926a65434b88cb90fb0~mv2.png
- Full description (identical in meta description, JSON-LD and page body):

```
Great Korean food comes from great  Korean sauces!
This is one of our fermentation series - Korean fermented bean sauces. 
Learn how to make Gochujang, Korean chili bean paste sauce, to experience the rich flavors and nutrients from the healthy microorganisms through the process of fermentation. 
Applications of this Korean staple sauce are endless! 
We will make beef gochujang for bibimbap and spam (lettuce wraps), and spicy rice cakes "tteokbokki" using our Gochujang. 
Tap into the world of Korean culinary experience.
```

#### Homemade Rice Wine & Kimchi Pancake
- URL: `https://www.nanoom.life/service-page/homemade-rice-wine-kimchi-pancake` ; booking URL: `https://www.nanoom.life/booking-calendar/homemade-rice-wine-kimchi-pancake`
- title: Homemade Rice Wine & Kimchi Pancake | Nanoom.life
- Price: $145 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: Bookable (Book Now button)
- Tagline (card): Traditional Makgeolli brewing. From rice to glass, the ancient way.
- Image (original): https://static.wixstatic.com/media/2b7090_88cc42581c7642bd8e3290ba5b8825df~mv2.png
- Full description (identical in meta description, JSON-LD and page body):

```
Makguli, Traditional Korean Rice Wine is a popular drink among Koreans. 
You can learn how to make this historical natural wine that is packed with natural probiotics with rich flavors from scratch!
To complement your creation, we will make Kimchi pancakes together. Makguli can be mixed and served in various ways. We will have some tasting time as well. Bring your inner mixologist out!
```

#### JapChae (Korean Glass Noodles)
- URL: `https://www.nanoom.life/service-page/japchae-korean-glass-noodles` ; booking URL: `https://www.nanoom.life/booking-calendar/japchae-korean-glass-noodles`
- title: JapChae (Korean Glass Noodles) | Nanoom.life
- Price: $125 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: Bookable (Book Now button)
- Tagline (card): Tantalize your taste buds with the perfect balance of glass noodles and color.
- Image (original): https://static.wixstatic.com/media/2b7090_3d87cc812dca4be6a0937a11bcdb886c~mv2.jpg
- Full description (identical in meta description, JSON-LD and page body):

```
Learn how to make one of the most popular Korean foods of all time. Organic ingredients, gluten free, colorful vegetables and sweet-savory food can be created by you! 
- Vegan/Vegetarian option available
```

#### Jjajangmyeon - Blackbean noodles
- URL: `https://www.nanoom.life/service-page/jjajangmyeon-blackbean-noodles` ; booking URL: `https://www.nanoom.life/booking-calendar/jjajangmyeon-blackbean-noodles`
- title: Jjajangmyeon - Blackbean noodles | Nanoom.life
- Price: $125 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: NO SESSIONS SCHEDULED, no Book button (card shows: "This service is not available, please contact for more information.")
- Tagline (card): Dark, rich, and delicious. Learn the secret to authentic black bean sauce.
- Image (original): https://static.wixstatic.com/media/2b7090_e93a105db67a4931814e199e88f8a961~mv2.jpg
- Full description (identical in meta description, JSON-LD and page body):

```
In a jjajangmyeon-making class, participants learn to prepare this beloved Korean-Chinese dish from scratch. The instructor guides students through stir-frying pork, onions, and cabbages with chunjang (black bean paste) to create the dish’s signature savory-sweet flavor. After cooking, everyone enjoys their freshly made jjajangmyeon together - yum!
```

#### K-Street Food Feast
- URL: `https://www.nanoom.life/service-page/k-street-food-feast` ; booking URL: `https://www.nanoom.life/booking-calendar/k-street-food-feast`
- title: K-Street Food Feast | Nanoom.life
- Price: $125 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: NO SESSIONS SCHEDULED, no Book button (card shows: "This service is not available, please contact for more information.")
- Tagline (card): Bringing the market home. Spicy tteokbokki and savory eomuk skewers.
- Image (original): https://static.wixstatic.com/media/2b7090_791e2cb1f4514541a56acdfd2bf3d91e~mv2.png
- Full description (identical in meta description, JSON-LD and page body):

```
In this course, we’ll teach you how to make some of the most delicious and easy-to-prepare Korean street food dishes, including tteokbokki (spicy rice cakes), fish cake soup, and mini kimbap (Korean rice rolls).
```

#### Kimbap & Spicy Rice Cake Skewer
- URL: `https://www.nanoom.life/service-page/kimbap-spicy-rice-cake-skewer` ; booking URL: `https://www.nanoom.life/booking-calendar/kimbap-spicy-rice-cake-skewer`
- title: Kimbap & Spicy Rice Cake Skewer | Nanoom.life
- Price: $125 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: Bookable (Book Now button)
- Tagline (card): Roll like a pro! Craft the ultimate Korean picnic classic, one slice at a time.
- Image (original): https://static.wixstatic.com/media/2b7090_ed90c618db7c4e379f45414644a8e9c9~mv2.jpeg
- Full description (identical in meta description, JSON-LD and page body):

```
Let's make Korean Rice Roll (Gimbap or Kimbap) and Rice Cake Skewer with Sweet and Spicy Sauce. What a fun way to eat Rice and Rice Cake!
```

#### Korean BBQ Short Ribs
- URL: `https://www.nanoom.life/service-page/korean-bbq-short-ribs` ; booking URL: `https://www.nanoom.life/booking-calendar/korean-bbq-short-ribs`
- title: Korean BBQ Short Ribs | Nanoom.life
- Price: $175 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: NO SESSIONS SCHEDULED, no Book button (card shows: "This service is not available, please contact for more information.")
- Tagline (card): King of the grill. Marinate and sear tender, premium Korean short ribs.
- Image (original): https://static.wixstatic.com/media/2b7090_a660dfe85fd745448d131f2db929f259~mv2.jpg
- Full description (identical in meta description, JSON-LD and page body):

```
Korean BBQ Short Ribs, aka Kalbi or Galia, is one of the most famous Korean dishes. Explore the delicious celebration of this iconic dish at NaNoom, led by our expert chef instructors. We only use high quality meat, natural ingredients, and everything fresh from scratch.
```

#### Mandu (Korean Potstickers)
- URL: `https://www.nanoom.life/service-page/mandu-korean-potstickers` ; booking URL: `https://www.nanoom.life/booking-calendar/mandu-korean-potstickers`
- title: Mandu (Korean Potstickers) | Nanoom.life
- Price: $125 USD per person | Duration on card: 2 hr | Location label: Seattle | Status: Bookable (Book Now button)
- Tagline (card): Fold, steam, and savor. Create juicy, handcrafted dumplings from scratch.
- Image (original): https://static.wixstatic.com/media/2b7090_33c27ed808bb405a8bda7a286ac6ed29~mv2.jpg
- Full description (identical in meta description, JSON-LD and page body):

```
Come and learn how to make Korean dumplings called Mandu. 
Mandu can be steamed, fried, or boiled. The dumplings can also be used to make a soup called mandu-guk (만둣국). 
Great flavors from various fresh ingredients all mingled together. The creation is yours to enjoy!

- Organic ingredients, vegan/vegetarian option available.
```

#### Meat Jun - Korean Hawaiian Pan-fried Beef
- URL: `https://www.nanoom.life/service-page/meat-jun-korean-hawaiian-pan-fried-beef` ; booking URL: `https://www.nanoom.life/booking-calendar/meat-jun-korean-hawaiian-pan-fried-beef`
- title: Meat Jun - Korean Hawaiian Pan-fried Beef | Nanoom.life
- Price: $145 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: NO SESSIONS SCHEDULED, no Book button (card shows: "This service is not available, please contact for more information.")
- Tagline (card): Lightly battered, pan-fried perfection. A delicate Korean holiday classic.
- Image (original): https://static.wixstatic.com/media/2b7090_059c79d4e57b41f9b4d9188e379c5d43~mv2.jpeg
- Full description (identical in meta description, JSON-LD and page body):

```
Aloha! We are excited to offer one of the most popular Korean-Hawaiian dishes - Meat Jun making class. We use premium beef, organic eggs and quality ingredients to make mouthwatering Meat Jun! With cucumber kimchi and potato salad, your Aloha Meat Jun plate is ready to enjoy.
```

#### Radish Kimchi Making
- URL: `https://www.nanoom.life/service-page/radish-kimchi-making` ; booking URL: `https://www.nanoom.life/booking-calendar/radish-kimchi-making`
- title: Radish Kimchi Making | Nanoom.life
- Price: $95 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: NO SESSIONS SCHEDULED, no Book button (card shows: "This service is not available, please contact for more information.")
- Tagline (card): Crunchy, tangy, and bold. Master the art of the perfect Kkakdugi snap!
- Image (original): https://static.wixstatic.com/media/2b7090_3364a48161984198abe38706c19093ee~mv2.jpg
- Full description (identical in meta description, JSON-LD and page body):

```
Wanna make fresh Kimchi that is full of nutrients and great source of probiotics on your own? 

Come join us to experience true Korean flavors and stories behind. Dr. Kay Park will lead you through exploration of Korean cuisine in a unique and fascinating way. 

- Vegetarian, Vegan, Fresh, Organic ingredients
- Learn Healing Properties and Nutritional Values
- Hands-on cooking lesson & easy to follow recipe
- Take 32 oz of freshly made Kimchi of your own
- Fee: $95 per person
- Class is limited to 10 students.
```

#### Rice Cakes Soup
- URL: `https://www.nanoom.life/service-page/rice-cakes-soup` ; booking URL: `https://www.nanoom.life/booking-calendar/rice-cakes-soup`
- title: Rice Cakes Soup | Nanoom.life
- Price: $125 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: Bookable (Book Now button)
- Tagline (card): Korean Rice Cakes Soup, aka Tteokguk, New Year's Day tradition, Savory Soup
- Image (original): https://static.wixstatic.com/media/2b7090_ff2fc82fee024003bb7fad1c8bc0b4f5~mv2.jpeg
- Full description (identical in meta description, JSON-LD and page body):

```
Learn to make the traditional Rice Cakes Soup with Nanoom cooking class. This gluten-free soup is not only a popular choice for dining out, but it is also a dish that symbolizes fortune, wellbeing, and prosperity when eaten on the New Year's Day. Our recipe uses a rich broth made from bone, mushroom, and kelp, which is balanced with garlic, ginger, onion, and radish. Join our class and discover how to make this delicious soup that is perfect for any occasion.
```

#### Seafood Pancake making
- URL: `https://www.nanoom.life/service-page/seafood-pancake-making` ; booking URL: `https://www.nanoom.life/booking-calendar/seafood-pancake-making`
- title: Seafood Pancake making | Nanoom.life
- Price: $125 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: Bookable (Book Now button)
- Tagline (card): Crispy, golden, and loaded. Master the savory Haemul Pajeon.
- Image (original): https://static.wixstatic.com/media/2b7090_08659acd2d2444d4801f83a76f50e96e~mv2.png
- Full description (identical in meta description, JSON-LD and page body):

```
Learn the art of Korean seafood pancakes with Nanoom's cooking class. These savory pancakes are a staple in social gatherings and are loved for their crispy exterior and moist, flavorful interior. Our expert instructors will guide you through the process of making the perfect batter and seasoning, ensuring that you leave the class with a new skill to impress your friends and family. Don't miss out on this unique culinary experience. Join us today
```

#### Spicy BBQ Pork
- URL: `https://www.nanoom.life/service-page/spicy-bbq-pork` ; booking URL: `https://www.nanoom.life/booking-calendar/spicy-bbq-pork`
- title: Spicy BBQ Pork | Nanoom.life
- Price: $145 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: NO SESSIONS SCHEDULED, no Book button (card shows: "This service is not available, please contact for more information.")
- Tagline (card): Sweet heat in every bite. Master the spicy kick of Jeyuk Bokkeum.
- Image (original): https://static.wixstatic.com/media/2b7090_d833500ceea54880a61217227a06836a~mv2.jpeg
- Full description (identical in meta description, JSON-LD and page body):

```
Take your taste buds on a trip to Korea with our Spicy BBQ Pork class at Nanoom cooking class. Learn how to prepare this popular dish using sweet and savory seasonings that make it a mouth-watering experience. Along with our beef bulgogi class, this class is a must-try for foodies who are looking for new culinary experiences. Don't miss out on this opportunity to learn from our expert chefs and impress your friends and family with your new cooking skills.
```

#### Spicy Korean Noodles with Chives Pancake
- URL: `https://www.nanoom.life/service-page/spicy-korean-noodles-with-chives-pancake` ; booking URL: `https://www.nanoom.life/booking-calendar/spicy-korean-noodles-with-chives-pancake`
- title: Spicy Korean Noodles with Chives Pancake | Nanoom.life
- Price: $125 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: NO SESSIONS SCHEDULED, no Book button (card shows: "This service is not available, please contact for more information.")
- Tagline (card): The Perfect Pair: Crispy Chive Pancakes and Fiery Spicy Noodles.
- Image (original): https://static.wixstatic.com/media/2b7090_27a3416e63e7460592420ec5b50c5b99~mv2.png
- Full description (identical in meta description, JSON-LD and page body):

```
Refreshing Korean summer food using light wheat noodles and fresh organic vegetables with spicy sauce can be your creation! Expert food specialist JungA Chu will guide you with her detailed step-by-step instructions. Full of nutritions and fun in this hands-on class. Space is limited. Register soon.
```

#### Sundubu Jjigae making (Soft Tofu Soup)
- URL: `https://www.nanoom.life/service-page/sundubu-jjigae-making-soft-tofu-soup` ; booking URL: `https://www.nanoom.life/booking-calendar/sundubu-jjigae-making-soft-tofu-soup`
- title: Sundubu Jjigae making (Soft Tofu Soup) | Nanoom.life
- Price: $125 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: Bookable (Book Now button)
- Tagline (card): Silky tofu and spicy broth. Master this bubbling, heartwarming stew.
- Image (original): https://static.wixstatic.com/media/2b7090_68a50b8eb2914ef2a1b8ede9be8b2ef1~mv2.jpeg
- Full description (identical in meta description, JSON-LD and page body):

```
Join us at Nanoom for a fun and easy cooking class on making Korean soft tofu soup, also known as Sundubu Jjigae. Discover how to create a delicious and healthy meal that is perfect for any occasion. Our experienced chefs will guide you through the process, so you can learn how to make this flavorful dish at home. Don't miss out on this exciting opportunity to expand your culinary skills. Book your class today
```

#### Taste & Talk KOREAN
- URL: `https://www.nanoom.life/service-page/taste-talk-korean` ; booking URL: `https://www.nanoom.life/booking-calendar/taste-talk-korean`
- title: Taste & Talk KOREAN | Nanoom.life
- Price: $69.95 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: NO SESSIONS SCHEDULED, no Book button (card shows: "This service is not available, please contact for more information.") | Extra: Buy 10 Get 1 Free / Calculated at checkout
- Tagline (card): Language Through Food, Stories & Culture.
- Image (original): https://static.wixstatic.com/media/2b7090_651597d936144127821300c5f2e05402~mv2.png
- Full description (identical in meta description, JSON-LD and page body):

```
Taste & Talk Korean: Language Through the Lens of Food
Taste & Talk Korean is not a traditional language class—it’s a cultural experience.
At NaNoom, students learn Korean the way it’s naturally shared in Korea: around the table, through stories, food, music, and everyday conversation. We explore practical Korean language alongside cultural activities such as food tastings, tea rituals, K-drama clips, and casual conversation practice in a warm, welcoming setting.
Perfect for beginners, travelers, food lovers, and K-culture fans, this class is designed to help you understand Korean culture while learning how to actually speak Korean in real life.
No pressure. No memorization overload. Just meaningful learning, connection, and fun.

✨ WHAT MAKES THIS CLASS UNIQUE
Language + culture taught together (not separately)
Learn through food, tea, stories, music, and media
Practical Korean for real-life situations
Beginner-friendly and drop-in friendly
Small group, community-focused learning
Led by a native Korean instructor in a relaxed environment
```

#### TteokGalbi (Korean Hamburger Steak)
- URL: `https://www.nanoom.life/service-page/tteokgalbi-korean-hamburger-steak` ; booking URL: `https://www.nanoom.life/booking-calendar/tteokgalbi-korean-hamburger-steak`
- title: TteokGalbi (Korean Hamburger Steak) | Nanoom.life
- Price: $145 USD per person | Duration on card: not shown on card | Location label: Seattle | Status: Bookable (Book Now button)
- Tagline (card): Sweet, savory, and tender. Hand-knead and grill the royal way.
- Image (original): https://static.wixstatic.com/media/2b7090_d19e95d6d1e34cce814707dd85318c20~mv2.jpg
- Full description (identical in meta description, JSON-LD and page body):

```
Learn to make this classic Korean royal court dish—tender, juicy grilled beef patties seasoned with savory-sweet flavors and aromatic spices. In this hands-on class, you’ll master authentic techniques, cultural stories, and plating tips to recreate this elegant favorite at home. Perfect for food lovers looking to elevate their Korean cooking beyond BBQ. ✨
```

---

## 4. Other URLs discovered (leftover or non-essential)

All return HTTP 200 and are in `pages-sitemap.xml` (so Google may index them). None are in the main nav.

| URL | `<title>` | Content | Verdict |
|---|---|---|---|
| `/home`, `/copy-of-home` | "Wix.com \| Welcome to Mr. Ping's Noodles" | Wix restaurant template remnant | delete |
| `/why-nanoom` | "Why Nanoom - Original" | H1 "나눔 (pronounced NaNoom) = Sharing"; founder first-person story (below) | merge into About |
| `/class-schedule-1` | "Classes - Covid-19" | "Due to Covid-19 we currently are not offering on-site cooking classes..." (obsolete, contradicts live site) | delete |
| `/copy-of-corporate-events` | "Birthday Party" | Old "Corporate Events" copy: Cooking Classes ("Forget the wine and painting class and join us for a Korean Cuisine Cooking Class. We will teach you how to make some of the most popular and delicious Korean dishes."); Virtual Team Lunches ("Have you tried a virtually team lunch? If not, it's time you did. They are uniquely fun and an excellent way to team build. Let us provide all the fixings. We assure you the delicious food will be the center of conversation."); Catered Lunch ("Do you have a team member or colleague that deserves something extra special? Surprise them with an amazingly delicious and healthy lunch."); Gift Cards ("While coffee cards are nice, one of our gift cards will create a lasting memory along with a belly full of savory food.") | mine for Private Party copy; delete URL |
| `/copy-of-contact` | "Feedback" | "How Did We Do?" review form (rating Excellent/Good/Disappointing, "What did you like best?", "How can we improve?", "Would you recommend us to your friends?") | delete |
| `/courses-1` | "Korean Language Courses" (meta: "Korean Language Courses, Private and Group Classes, Workshop, Korean Cultural Learning, Korean Food") | H1 "learn korean", nothing else | delete |
| `/catering-menu`, `/food`, `/vegetarian-and-vegan-foods`, `/health-packs`, `/teas-herbs`, `/tincture`, `/shop`, `/shop-1`, `/product`, `/product-page/organic-ginseng-latte`, `/bright-eyes-tea`, `/copy-of-bright-eyes-tea`, `/copy-of-organic-red-sage-tea`, `/copy-of-soothing-throat` | Catering Menu / Entire Food Selection / Vegetarian and Vegan Foods / Wellness Packs / Herbs & Tea / Tincture / Store / Shop / Cooking Classes / Organic Ginseng Latte / Organic Red Sage Tea / Organic Gogi Berries Extract / Soothing Lung Tea / Liver Detox Tea | Former food-and-tea shop (e.g. "We don't have any products to show here right now.") | delete |
| `/loyalty` | "NaNoom Dangol" | "Loyalty Program is not available." | delete |
| `/pricing-plans/plans-pricing` | "Kimchi Club" | "No plans available" | delete |
| `/members`, `/paywall`, `/payment-request-page`, `/calendar`, `/services-3` | Members / Paywall / Payment Request Page / Calendar / Services | Wix app/system pages | delete or ignore |
| `/event-details-registration/*` (40) | e.g. "KIDS COOKING CAMP", "Date Night Korean Cooking Class", "Free Cooking Class - Asian Pacific Islander Heritage Month Special", Chuseok dumplings 2024, Korean lesson trial classes 2023, Valentine's kimbap, Chi-Maek party, Korean Fried Chicken, Fundraising event | Expired Wix Events pages, all "Registration is closed" (e.g. Kids Cooking Camp, Fri Feb 23 2024, 10:30 AM-1:30 PM, ages 8-12, $225 + $5.63 service fee, extra parent tea-time ticket $35) | do not rebuild; 301 to home |

`/why-nanoom` verbatim (only unique orphan content worth keeping):
"What's in a name? The answer is, "A Lot!"
I started Nanoom with a desire to share my passion for healthy living. Healthy living is not just working out, it's a lifestyle change, but that change doesn't have to be difficult. At Nanoom our goal is to assist you with creating a lifestyle change through food, teas, herbs and natural healthy remedies. All of our food is homemade with only natural and organic ingredients. There are no preservatives, no artificial flavors, and no fancy packaging. Just simply flavor filled healthy Korean Cuisin[e...]" (cut off in the server HTML at "Cuisin")
"A Nanoom dish is not only culinary joy, it is an experience. The crisp fresh aroma is a perfect complement to the bold taste. Upon first sampling, we recommend you take one bite to enjoy the flavor and then another to take in the texture of the ingredients. Each dish has its own unique combination of FLAVOR and ENERGY. Together they support our body for balanced nutrition and health. This is why I often say, "FOOD is MEDICINE"."
"As a health practitioners with 20+ years of experience I have found that by combining knowledge and passion around food preparation can dispel the notion that eating healthy equates to a tasteless unpleasant experience."
"- Dr. Kay Park, DAOM (Founder & Instructor of NaNoom)"

Wix system URLs seen: `/cart-page` (cart), `/booking-calendar/<slug>` (per-class calendar and checkout, 1.47 MB HTML each), member login.

---

## 5. Image inventory (content images)

Prefix for all: `https://static.wixstatic.com/media/`. Strip everything after the filename (`/v1/fill/...`) to get the original. HTML shows `~mv2` as `%7Emv2`; same file. Dimensions are from downloaded originals. Several originals are huge; always resize and convert to WebP/AVIF.

Brand, photography, people and the home/about/gift images are fully described in section 1 (logos) and 2.1, 2.2. Summary:

| File | Size | Shows | Original alt |
|---|---|---|---|
| `2b7090_ee459e83cdfb4108be01fd10825c4b90~mv2.jpg` | 2000x360, 96 KB | Header logo banner | "NaNoom-Website-Banner-007.jpg" |
| `2b7090_60a43afb3532409086adc95f8195faaf~mv2.jpg` | 1559x1559 | Square logo | - |
| `2b7090_923f6a5c5f2942e8b38da448ceb49040~mv2.png` | 969x789 | Favicon source | - |
| `2b7090_fd67037a137d4201bd13b0eb4571893c~mv2.png` | 1052x1052 | Four-petal mark / OG image | - |
| `11062b_7c6b29743eed4fbfa983da50ac47029d~mv2.jpg` | 4780x2988, 9 MB | Overhead Korean table, glasses clinking | "Traditional Korean Food and Alcohol" |
| `2b7090_759e93c7688f4923ab01fda38fc3e913~mv2.jpg` | 4032x3024, 4 MB | Basket of Korean ingredients | "IMG_2883.jpg" |
| `11062b_ce2fd8513fae421187d7425625c8bcf9~mv2.jpg` | 4480x6720, 14 MB | Citrus on marble | "Citrus Fruits" |
| `2b7090_c39233a510a5429cbcec59e877860392f000.jpg` | 1920x1080, 390 KB | Dancheong roof eave | none |
| `2b7090_0ad06855ebe743f795dbd1a221d84aef~mv2.png` | 1536x1024, 3.1 MB | Gift card artwork | "Nanoom_Korean Cooking Class_gift card.PNG" |
| `2b7090_0ad08410e1db48a89442a6d3c545763c~mv2.jpeg` | 911x327 | NaNoom's Promise badges | none |
| `2b7090_80e51726e2c54576860a05af5b742869f000.jpg` | 1920x1080 | Video poster | none |
| `2b7090_1657daa07eaf4ad0857a93289acfd43e~mv2.png` | 800x800 | Dr. Kay portrait | filename |
| `2b7090_a96636c930a14ea48f7fcb476f201a47~mv2.png` | 800x800 | Hyoung portrait | filename |

Client logo tiles: see 2.2. Class images: one per class in section 3.

Slideshow thumbnails on /booking (food photos; the small renditions in HTML can be upscaled from the originals): `2b7090_becbf0d164a34c67adf443c7addf05f5~mv2.jpg` (Korean Temple Cuisine), `2b7090_b1e5e0cc85cb4c2b8dae1d006dadc8df~mv2.jpeg` (tteok skewer), `2b7090_08659acd2d2444d4801f83a76f50e96e~mv2.png` (seafood pancake), `2b7090_68a50b8eb2914ef2a1b8ede9be8b2ef1~mv2.jpeg` (sundubu jjigae), `2b7090_b94066797ccf4c54bd9bae2e72d674ee~mv2.jpeg` (mandu), `2b7090_ff2fc82fee024003bb7fad1c8bc0b4f5~mv2.jpeg` (rice cakes soup), `2b7090_7e4ff4d81acd4599a967f88c6e6909df~mv2.jpeg` (kimchi pancake, alt 김치부침개), `2b7090_1d43d6b47952414fa72a8143e0a8f4a0~mv2.jpg` (kimbap), `2b7090_164b2b0567594e9791c12d14b96aebe5~mv2.jpg` (japchae), `2b7090_5dbcdad2ffa748828b5a4e44dea39473~mv2.jpeg` (bulgogi), `2b7090_14c503072cea46ad86377edac903841c~mv2.jpeg` (tteokbokki), `2b7090_d833500ceea54880a61217227a06836a~mv2.jpeg` (spicy bbq pork), `2b7090_059c79d4e57b41f9b4d9188e379c5d43~mv2.jpeg` (meat jun), `2b7090_e977a775fcca4da69e77f43431547747~mv2.webp` (Korean tofu casserole).

Video: `https://video.wixstatic.com/video/2b7090_80e51726e2c54576860a05af5b742869/{480p|720p|1080p}/mp4/file.mp4`.

Gaps: no photos of the studio/kitchen, students in class, or the finished dishes from real classes; no testimonials, review text or author names anywhere (the only review mechanism is the orphan `/copy-of-contact` form). Plan placeholders and ask the owner for real photos and permissioned reviews (Google/Yelp).

---

## 6. Audit

### 6.1 SEO
- **Titles**: home is decent (66 chars). All others are `Page | Nanoom.life` with generic words ("About", "Contact", "Classes we offer", "Upcoming classes", "Private Party", "FAQs", "Gift Card", "Waiver & Policy"), none containing "Seattle" or "Korean cooking class". Brand spelled three ways (Nanoom.life / NaNoom / Nanoom).
- **Meta descriptions**: present only on home, gift card (about 440 chars, will truncate) and class pages (auto-copied long descriptions with raw line breaks and bullet hyphens). Missing on About, Classes, Upcoming, Contact, Private Party, FAQs, Policy.
- **Headings**: home hero is an H3 and the H1 is one word, "WELCOME". Classes page has two H1s. /booking H1 is a CTA sentence. Contact and Private Party have no H1; FAQs has an empty H1. Class pages are correct.
- **Duplicate/overlapping pages**: `/book-online` (catalogue) vs `/booking` (calendar) - both wrap Wix Bookings widgets, cross-link to each other, and names are inverted (book-online = list of classes, booking = upcoming sessions). `/about-1` ("-1" = Wix duplicate artefact), `/corporate-events` labelled "Private Party". Plus `/copy-of-*`, `/home`, `/why-nanoom`.
- **Canonical**: self-canonical everywhere; home canonical lacks trailing slash while nav links use `/`.
- **Schema**: home `Restaurant` (wrong type, name = domain, old phone +1-425-298-5758, unverified hours, no `sameAs`); WebSite SearchAction points to non-existent `/search`; gift card `Product` is fine; class pages have `Service` (no Course/Event with dates, no ratings, provider name is the domain). Missing: LocalBusiness with correct phone, FAQPage, Person, BreadcrumbList, Review/AggregateRating.
- **Alt text**: filenames or empty ("IMG_2883.jpg", "NaNoom-Website-Banner-007.jpg", logo tiles with filename fragments); 29 of 36 images on /book-online lack alt.
- **Index hygiene**: about 100 junk URLs in the sitemaps (40 expired events, about 25 legacy template pages, shop leftovers) and no `noindex` on stubs ("No plans available", "Loyalty Program is not available.").
- **Social/OG**: only home and gift-card set og:image (square logo declared 2500x1330 - mismatch). Social links are Wix defaults.
- **Local SEO**: no Google Business Profile link, no map, no reviews, no visible hours; address only in the footer.
- **Content gaps**: no page targets "Korean cooking class Seattle", "date night", "team building Seattle", "kimchi class". Three overlapping kimchi classes (Authentic Kimchi Making, Fresh Kimchi making & Korean noodles, Radish Kimchi Making) cannibalise each other.

### 6.2 Performance
- HTML alone (before JS/CSS/images): home 965 KB, About 978 KB, Contact 951 KB, Private Party 953 KB, Policy 926 KB, Booking 1.21 MB, FAQs 1.40 MB, Book-online 1.47 MB, Gift card 1.66 MB, class pages about 1.2-1.3 MB, `/booking-calendar/*` 1.47 MB, event pages about 1.6 MB. Nearly all is inlined Wix Thunderbolt state; the visible text of the home page is under 1 KB.
- Every page loads dozens of Wix/parastorage bundles, five font families, a Wix Chat iframe, two Facebook Like iframes, cart and members widgets.
- Source images are enormous (14 MB citrus photo, 9 MB table photo, 4 MB basket, 3 MB gift card); autoplay video up to 28 MB (1080p), 9.3 MB at 480p.
- Mobile /book-online is about 15,700 px tall with 36 images; page-loader splash with logo before content.
- Target for the rebuild: under 100 KB HTML+CSS per page, first-view images about 300-500 KB, video poster-first.

### 6.3 Mobile (checked at 375 px emulation)
- Viewport meta is `width=320, user-scalable=yes` (not device-width), so the 980 px desktop layout is scaled; 48 text elements render below 12 px on /book-online.
- Long unpaginated class list (28 cards); calendar needs "Load more sessions".
- Nav collapses to a Wix hamburger; "Waiver & Policy" hidden under "More".

### 6.4 Accessibility
- Placeholder strings leak into visible text: "To play, press and hold the enter key. To stop, release the enter key." on /booking; "Loading days..." on every card.
- Missing/filename alt text; decorative images not marked decorative.
- Heading hierarchy broken (H3 before H1, empty H1, CTA as H1, no heading levels on Contact/FAQs).
- White text on gold `#A9965F` nav is about 2.8:1 (fails AA); grey `#605E5E` on white about 6:1 (ok); white on crimson `#A52421` about 8:1 (ok).
- Autoplaying muted video and slideshow without a visible pause control; popup on load with icon-only close.
- Korean text not tagged `lang="ko"`.

### 6.5 Booking flow (critical for a static rebuild)
- System: **Wix Bookings** (class services), **Wix Events** (old events), **Wix eCommerce / Payments** (gift card, cart, checkout). URLs: class detail `/service-page/<slug>`, per-class calendar and checkout `/booking-calendar/<slug>`, cart `/cart-page`.
- Flow: Classes list or Upcoming Classes calendar -> "Book Now"/"Book" -> `/booking-calendar/<slug>` (choose session, participants, details, pay online) -> Wix confirmation email. Sessions are 2 hr, capacity about 6-12, "Registration closed" near cutoff or when full. The waiver is displayed in the Cancellation Policy on the class page; no explicit checkbox was observed (not tested; nothing submitted).
- **Can a static site link to it? Yes.** Every class has a stable deep link `https://www.nanoom.life/booking-calendar/<slug>` (and `/service-page/<slug>`); the calendar is `https://www.nanoom.life/booking`; gift card `https://www.nanoom.life/gift-card`. These only work while Wix keeps serving www.nanoom.life, so **the domain cannot simply be pointed at a new host without a plan for booking**. Options: (a) keep Wix on a subdomain (e.g. `book.nanoom.life`) and point all CTAs there; (b) keep Wix on www and host the new landing page on another domain/apex; (c) move to a separate booking tool (Square Appointments, Acuity, FareHarbor, Eventbrite, Stripe Payment Links) - owner decision, requires migrating existing bookings.
- A live schedule cannot be pre-rendered statically. Choices: link-out button to `/booking`; hand-maintained "next sessions" list with per-class Book links; or a scheduled build that scrapes `/booking` (fragile).
- No booking CTA on About, FAQs, Policy or Contact; Private Party routes team building to a Google Form and birthdays to /contact; gift card is a Wix purchase.

### 6.6 Design / UX weaknesses
- No cohesive visual system: collage hero, 14 MB citrus photo, brown/gold nav, magenta video poster, pastel gift popup, four type families.
- Home is nearly empty: no class highlights, prices, schedule, class photos, testimonials, map or clear primary CTA ("What's cooking" is vague); the popup blocks the first view.
- Same logo banner repeated at the top of every page; ambiguous nav ("Classes we offer" vs "Upcoming classes", "The Korean Experience" = home).
- Copy issues: typos ("proved", "duing", "Hyong", "virtually team lunch", "Cuisin"), 2020 Covid text, "no longer in Bellevue" notice, two phone numbers, language classes mentioned but not offered, online-classes claim unsupported, "Jima Institute" only in waiver text on class pages.
- 11 of 28 classes read "This service is not available" - discouraging.
- Private Party has no prices, menus, group size, lead time, or on-site form.
- No social proof beyond five client logos; no reviews.
- Empty "FOLLOW" footer; Wix chat bubble, cart and Log In icons add noise.

---

## 7. Recommendation

### 7.1 Which pages are needed
| Existing page | Keep as | Rationale |
|---|---|---|
| `/` | **Single landing page** with sections | Brand story, video, CTAs |
| `/about-1` | **Section "About / Meet the team"** (`#about`); optional short `/about/` for SEO | Unique bios and clients, modest length |
| `/book-online` | **Section "Classes"**: card grid of the 17 schedulable classes (others "on request") with price, 2 hr, image, description, Book link | Core product data |
| `/booking` | **Link-out button** "See upcoming dates" to Wix `/booking` (or `book.` subdomain); optionally a hand-maintained "next sessions" list | Dynamic Wix widget |
| `/corporate-events` | **Section "Private parties and team building"** (3 occasion cards, real inquiry button/mailto) | Thin copy |
| `/faqs` | **Section "FAQs"** (accordion + FAQPage schema); remove Covid answer | Unique, useful |
| `/gift-card` | **Section teaser + link-out** to the Wix gift-card page | Purchase needs checkout |
| `/contact` | **Section "Visit and contact"**: address, tel/sms, mailto, map link, form via external service | Duplicates footer |
| `/policy` | **Keep separate** `/policy/` | Legal text, linkable from checkout, long |
| `/service-page/*` (28) | Do not rebuild each; fold into class cards/modals; 301 old URLs to `/#classes` | Same template, little SEO value |
| `/booking-calendar/*` | **Must stay on Wix** | Booking and payment depend on it |
| All items in section 4 (events, copy-of-*, shop, stubs) | Delete / 301 to `/` or `/#classes`; mine `/why-nanoom` for About | Obsolete or empty |

### 7.2 Proposed structure
One landing page `/` with anchored sections: Hero (H1 containing "Korean cooking classes in Seattle", subhead "Hands-on classes where food is medicine", primary CTA "See upcoming classes" -> Wix `/booking`, secondary "Gift cards") -> Promise badges -> Classes grid -> Upcoming dates -> About (Dr. Kay, Hyoung) -> Private parties and team building -> Gift card -> Reviews (to be supplied) -> FAQ -> Location and contact. Plus `/policy/` and a 404. Footer: address, phone, email, real social links, policy link. Fallback multi-page: `/`, `/classes/`, `/private-events/`, `/about/`, `/faq/`, `/policy/` with booking and gift card as Wix link-outs.

### 7.3 Must-confirm with owner before launch
1. Correct phone: (206) 898-0738 vs (425) 298-5758.
2. Which of the 11 unscheduled classes still exist; whether Taste & Talk Korean (language) is active; whether online classes exist.
3. Real opening hours (hidden schema: Tue-Sat 11-8, Sun 11-6).
4. Social accounts, Google Business Profile, Yelp, and permissioned reviews.
5. Permission to show Amazon/Meta/Microsoft/Salesforce/TikTok logos.
6. Booking hosting decision (subdomain vs Wix on www) since `/booking-calendar/*` and gift-card checkout depend on it.
7. Waiver wording ("Jima Institute") and one canonical cancellation text.
8. Private party pricing, minimum group size, lead time.
9. Real photos of studio, classes and finished dishes; confirm the "No MSG / Gluten Free / USDA Organic / Vegetarian" promise.
