"""Optional generator for index.html and policy/index.html.

The site is plain static HTML: the generated files are committed and can be edited by hand.
This script only exists so the 28 class cards, the JSON-LD and the shared header/footer stay
consistent.  Run:  python tools/build.py   (standard library only).
"""
import html, io, json, os, re, sys
from urllib.parse import quote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = json.load(open(os.path.join(ROOT, 'tools', 'images.json'), encoding='utf-8'))

SITE = 'https://www.nanoom.life'          # canonical origin of the new site
BOOK = 'https://www.nanoom.life'          # origin of the Wix site: now used ONLY for gift cards (class booking is local: /booking/)
EMAIL = 'NaNoomSeattle@gmail.com'
PHONE_DISPLAY = '(206) 898-0738'
PHONE_E164 = '+12068980738'
MAPS = 'https://www.google.com/maps/search/?api=1&query=3908+Aurora+Ave+N%2C+Seattle%2C+WA+98103'
V = '36'                                   # cache-busting suffix for css/js

e = html.escape

CATS = [
    ('kimchi', 'Kimchi & fermentation'),
    ('bbq', 'BBQ & meat'),
    ('noodles', 'Noodles & rice'),
    ('soups', 'Soups & stews'),
    ('banchan', 'Banchan & small plates'),
    ('drinks', 'Drinks & tea'),
    ('language', 'Language'),
]
CAT = dict(CATS)

# name, slug, image key, category, price, bookable, tagline, alt, description blocks (str = paragraph, list = bullets)
CLASSES = [
    ('Authentic Kimchi Making', 'authentic-kimchi-making', 'authentic-kimchi-making', 'kimchi', '125', True,
     'Master the art of the ferment. From garden to jar, the traditional way.',
     'Wicker basket of kimchi ingredients: napa cabbage, Korean pear, daikon, ginger, chilies and seasonings',
     ['Want to make fresh kimchi that is full of nutrients and a great source of probiotics on your own? Come join us to experience true Korean flavors and the stories behind them. Dr. Kay and her talented team will lead you through an exploration of Korean cuisine in a unique and fascinating way.',
      ['Vegetarian, vegan, fresh, organic ingredients', 'Learn healing properties and nutritional values', 'Hands-on cooking lesson and easy-to-follow recipe', 'Take home 1–2 lbs of your own freshly made kimchi', 'Limited to 10 students for in-person classes'],
      'Ingredients and products are subject to availability and may be changed without notice. Let us know in advance if you have any food restrictions.']),
    ('Bossam (7-Spice Pork) & Fresh Kimchi', 'bossam-7-spiced-pork-fresh-kimchi-1', 'bossam', 'bbq', '145', True,
     'Tender pork belly meets crisp greens. The ultimate Korean wrap experience.',
     'Bossam platter of sliced pork with napa cabbage, radish kimchi and dipping sauces on a woven tray',
     ['This popular Korean anju dish is considered Korean soul food. Experience the authentic pork dish prepared with our special 7 spices, accompanied by fresh radish kimchi to perfectly balance the flavors.']),
    ('Budae Jjigae (Army Stew)', 'budae-jjigae-aka-army-soup', 'budae', 'soups', '125', True,
     'A savory, smoky fusion. The ultimate Korean comfort “army stew.”',
     'Budae jjigae army stew with ramen noodles, sausage and beans simmering in a wide pan',
     ['This fusion Korean food is more popular than ever. The mixture of western and eastern flavors and ingredients is irresistible! Experience modern Korean culinary life. It’s always about health, community and life.',
      'Our instructors will share the secret recipe and cooking tips to help you create the best-tasting budae jjigae.',
      ['Vegan/vegetarian option available', 'Spice level adjustable']]),
    ('Bulgogi (Korean BBQ Beef)', 'bulgogi-korean-bbq-beef-1', 'bulgogi', 'bbq', '145', True,
     'Sizzle and savor. Master the secret marinade of Korea’s favorite BBQ beef.',
     'Bulgogi beef grilling on a wire rack surrounded by lettuce wraps and side dishes',
     ['Join us and learn from expert instructors how to make authentic Korean BBQ beef, bulgogi. Our classes offer a unique culinary experience inspired by Korean food culture, blending tradition, Asian medicine and modern science. Perfect your bulgogi recipe and impress your friends and family with your newfound skills.']),
    ('Dakgalbi (Korean BBQ Chicken)', 'dakgalbi-korean-bbq-chicken', 'dakgalbi', 'bbq', '145', True,
     'Sizzling spicy chicken. A one-pan masterpiece of heat and flavor.',
     'Dakgalbi spicy chicken with a stripe of melted cheese in a round pan',
     ['Dakgalbi, Korean BBQ chicken, is one of the most popular dining picks among Koreans and tourists in Korea. The sweet, spicy, tender, crispy and juicy mixture of chicken, vegetables and cheese is truly irresistible! We will share the secrets of those popular restaurants’ recipes, so you can create this delicious Korean dish whenever you want to.']),
    ('GamJaTang (Pork Ribs & Potato Soup)', 'gamjatang-pork-ribs-and-potato-soup', 'gamjatang', 'soups', '145', True,
     'Simmer the soul: master the art of authentic gamjatang.',
     'Gamjatang pork rib and potato stew in a cream-colored pot topped with perilla leaves',
     ['Warm, soul-satisfying and deeply flavorful: master the art of gamjatang, Korea’s famous “pork spine stew.”',
      'In this hands-on workshop, you will go beyond the recipe to learn the traditional techniques that define this hearty classic. We will guide you through the essential process of preparing tender, fall-off-the-bone pork, crafting a complex spicy broth with fermented soybean paste, and finishing the dish with the earthy richness of perilla seeds and fresh aromatics.',
      'Whether you are a seasoned cook or a curious food lover, come join us to simmer, season and share a communal pot of one of Korea’s most beloved comfort foods.',
      ['The secret to clean broth: professional parboiling and meat preparation', 'Texture and taste: using siraegi (dried greens) and perilla seeds for authentic flavor', 'The finale: learning to make the perfect “bonus” fried rice with the leftover savory broth'],
      'Join us for a session of slow cooking and shared stories!']),
    ('Ginseng Chicken Soup & Cucumber Kimchi', 'ginseng-chicken-soup-cucumber-kimchi', 'ginseng', 'soups', '165', True,
     'The art of the healing bowl: a samgyetang masterclass. Warm up with soup, cool down with kimchi.',
     'Samgyetang ginseng chicken soup in a clay pot with cucumber kimchi alongside',
     ['Join us for the famous Korean dish ginseng chicken soup, accompanied by cucumber kimchi. This popular energy-boosting dish is a perfect example of food as medicine. Ginseng and other herbs like garlic, ginger, dates and green onion go so well with chicken to tonify qi (vital energy).',
      'We will create this super nutritious, all-time favorite Korean dish along with spicy cucumber kimchi. Our expert food specialist JungA Chu will guide you step by step with her detailed instructions in this fun and dynamic hands-on class. Space is limited.']),
    ('Healing Korean Food and Tea', 'healing-korean-food-and-tea', 'healing', 'drinks', '125', True,
     'Eat for wellness. Discover the medicinal power of Korean food, including temple food.',
     'Low wooden table set with a vegetable rice bowl, small side dishes and a teapot beside a garden view',
     ['Discover the nourishing power of traditional Korean cuisine in this hands-on cooking class focused on healing and wellness. Learn to prepare time-honored dishes using seasonal ingredients, fermented foods and herbal elements that support digestion, immunity and overall balance. Rooted in holistic principles, this class offers more than recipes: it’s a journey into food as medicine. Perfect for anyone seeking to bring harmony to body and spirit through the art of Korean cooking.']),
    ('Homemade Gochujang (Korean Chili Paste)', 'homemade-gochujang-korean-chili-paste', 'gochujang', 'kimchi', '145', True,
     'Ferment your own fire. Craft authentic Korean chili paste at home and learn to make gochujang jjigae.',
     'Bowl of deep red gochujang chili paste in front of a Korean earthenware jar',
     ['Great Korean food comes from great Korean sauces! This class is part of our fermentation series on Korean fermented bean sauces.',
      'Learn how to make gochujang, Korean chili bean paste, and experience the rich flavors and nutrients that healthy microorganisms create through fermentation. Applications of this Korean staple sauce are endless!',
      'We will make beef gochujang for bibimbap and ssam (lettuce wraps), and spicy rice cakes, tteokbokki, using our gochujang.']),
    ('Homemade Rice Wine & Kimchi Pancake', 'homemade-rice-wine-kimchi-pancake', 'ricewine', 'drinks', '145', True,
     'Traditional makgeolli brewing. From rice to glass, the ancient way.',
     'Earthenware jar with a bowl and bottle of milky makgeolli rice wine and a plate of kimchi pancakes',
     ['Makgeolli, traditional Korean rice wine, is a popular drink among Koreans. Learn how to make this historical natural wine, packed with natural probiotics and rich flavors, from scratch!',
      'To complement your creation, we will make kimchi pancakes together. Makgeolli can be mixed and served in various ways, and we will have some tasting time as well. Bring your inner mixologist out!']),
    ('JapChae (Korean Glass Noodles)', 'japchae-korean-glass-noodles', 'japchae', 'noodles', '125', True,
     'Tantalize your taste buds with the perfect balance of glass noodles and color.',
     'Japchae glass noodles tossed with colorful vegetables in a dark bowl',
     ['Learn how to make one of the most popular Korean foods of all time. Organic ingredients, gluten free, colorful vegetables and sweet-savory flavor, all created by you!',
      ['Vegan/vegetarian option available']]),
    ('Kimbap & Spicy Rice Cake Skewer', 'kimbap-spicy-rice-cake-skewer', 'kimbap', 'noodles', '125', True,
     'Roll like a pro! Craft the ultimate Korean picnic classic, one slice at a time.',
     'Sliced kimbap rice rolls arranged on a white plate',
     ['Let’s make Korean rice rolls (gimbap or kimbap) and rice cake skewers with sweet and spicy sauce. What a fun way to eat rice and rice cake!']),
    ('Mandu (Korean Potstickers)', 'mandu-korean-potstickers', 'mandu', 'banchan', '125', True,
     'Fold, steam, and savor. Create juicy, handcrafted dumplings from scratch.',
     'Golden pan-fried mandu dumplings resting on a green leaf',
     ['Come and learn how to make Korean dumplings called mandu. Mandu can be steamed, fried or boiled. The dumplings can also be used to make a soup called mandu-guk (<span lang="ko">만둣국</span>).',
      'Great flavors from various fresh ingredients all mingled together. The creation is yours to enjoy!',
      ['Organic ingredients', 'Vegan/vegetarian option available']]),
    ('Rice Cakes Soup (Tteokguk)', 'rice-cakes-soup', 'ricecake-soup', 'soups', '125', True,
     'Korean rice cake soup, aka tteokguk: a savory New Year’s Day tradition.',
     'Tteokguk rice cake soup garnished with egg, scallion and seaweed in a white bowl',
     ['Learn to make traditional rice cake soup with Nanoom. This gluten-free soup is not only a popular choice for dining out; it is also a dish that symbolizes fortune, wellbeing and prosperity when eaten on New Year’s Day. Our recipe uses a rich broth made from bone, mushroom and kelp, balanced with garlic, ginger, onion and radish. Join our class and discover how to make this delicious soup that is perfect for any occasion.']),
    ('Seafood Pancake (Haemul Pajeon)', 'seafood-pancake-making', 'seafood-pancake', 'banchan', '125', True,
     'Crispy, golden, and loaded. Master the savory haemul pajeon.',
     'Golden Korean seafood and scallion pancake on a bamboo mat',
     ['Learn the art of Korean seafood pancakes with Nanoom. These savory pancakes are a staple at social gatherings and are loved for their crispy exterior and moist, flavorful interior. Our expert instructors will guide you through making the perfect batter and seasoning, so you leave the class with a new skill to impress your friends and family.']),
    ('Sundubu Jjigae (Soft Tofu Soup)', 'sundubu-jjigae-making-soft-tofu-soup', 'sundubu', 'soups', '125', True,
     'Silky tofu and spicy broth. Master this bubbling, heartwarming stew.',
     'Sundubu jjigae soft tofu stew bubbling in a black stone pot',
     ['Join us at Nanoom for a fun and easy cooking class on making Korean soft tofu soup, also known as sundubu jjigae. Discover how to create a delicious and healthy meal that is perfect for any occasion. Our experienced chefs will guide you through the process, so you can make this flavorful dish at home.']),
    ('TteokGalbi (Korean Hamburger Steak)', 'tteokgalbi-korean-hamburger-steak', 'tteokgalbi', 'bbq', '145', True,
     'Sweet, savory, and tender. Hand-knead and grill the royal way.',
     'Tteokgalbi grilled beef patties garnished with greens on a brass plate',
     ['Learn to make this classic Korean royal court dish: tender, juicy grilled beef patties seasoned with savory-sweet flavors and aromatic spices. In this hands-on class, you’ll master authentic techniques, cultural stories and plating tips to recreate this elegant favorite at home. Perfect for food lovers looking to elevate their Korean cooking beyond BBQ.']),
    # ---- no sessions currently scheduled on the booking site: "Seasonal / on request"
    ('Banchan: 3 Popular Side Dishes', 'banchan-3-popular-side-dishes-1', 'banchan', 'banchan', '125', False,
     'Three popular side dishes: fish cakes (or tofu), soybean sprouts and radish pickles.',
     'Assorted Korean banchan side dishes in small white bowls',
     ['In a banchan-making class, participants learn to prepare a variety of traditional Korean side dishes, such as kimchi, seasoned vegetables and marinated tofu. The instructor guides students through key techniques like fermenting, pickling and seasoning to achieve the perfect balance of flavors. At the end of the class, everyone enjoys their handmade banchan, which can be paired with rice or other Korean dishes.']),
    ('Dolsot Bibimbap (Korean Rice Bowl)', 'dolsot-bibimbap-korean-rice-bowl', 'bibimbap', 'noodles', '125', False,
     'The sizzle you can hear. Master the art of the perfect crispy rice crust.',
     'Bibimbap in a dark stone bowl with a spoon and chopsticks',
     ['Learn how to make a delicious and nutritionally balanced Korean rice bowl with vegetables.',
      ['Organic ingredients', 'Gluten free', 'Vegan/vegetarian option available'],
      'Bibimbap (<span lang="ko">비빔밥</span>) is a popular traditional Korean dish. The term bibim means “mixing” and bap is “cooked rice.” It is served as a bowl of warm rice topped with namul (various vegetables) and gochujang (chili pepper paste). Egg and sliced meat are common additions. You stir and mix all of these thoroughly just before eating.',
      'Bibimbap is an extensively customizable food with a variety of ingredients that can be used in its creation. It has existed in Korea for centuries and still has a place in society today.',
      'You will learn the brief history and cultural background before making your own bibimbap.']),
    ('Fresh Kimchi & Korean Noodles', 'fresh-kimchi-making-korean-noodles-1', 'fresh-kimchi', 'kimchi', '125', False,
     'Learn to make authentic fresh kimchi and party noodles with us. Fresh ingredients and healthy recipes.',
     'Plate of fresh kimchi beside a bowl of Korean noodles in clear broth',
     ['Want to learn to make fresh kimchi you can enjoy right away? We will help you master one of the most popular kinds of kimchi in Korean cuisine. All fresh natural ingredients and traditional methods, with a loving touch and intuitive preparation, are the secret to delicious kimchi. You can create it at Nanoom Korean Cooking Class!']),
    ('Jjajangmyeon (Black Bean Noodles)', 'jjajangmyeon-blackbean-noodles', 'jjajangmyeon', 'noodles', '125', False,
     'Dark, rich, and delicious. Learn the secret to authentic black bean sauce.',
     'Jjajangmyeon noodles in glossy black bean sauce topped with sliced cucumber',
     ['In a jjajangmyeon-making class, participants learn to prepare this beloved Korean-Chinese dish from scratch. The instructor guides students through stir-frying pork, onions and cabbage with chunjang (black bean paste) to create the dish’s signature savory-sweet flavor. After cooking, everyone enjoys their freshly made jjajangmyeon together.']),
    ('K-Street Food Feast', 'k-street-food-feast', 'street', 'banchan', '125', False,
     'Bringing the market home. Spicy tteokbokki and savory eomuk skewers.',
     'Korean street food: fish cake skewers, spicy tteokbokki and rows of kimbap',
     ['In this course, we’ll teach you how to make some of the most delicious and easy-to-prepare Korean street food dishes, including tteokbokki (spicy rice cakes), fish cake soup and mini kimbap (Korean rice rolls).']),
    ('Korean BBQ Short Ribs', 'korean-bbq-short-ribs', 'shortribs', 'bbq', '175', False,
     'King of the grill. Marinate and sear tender, premium Korean short ribs.',
     'Grilled Korean BBQ short ribs on a black plate',
     ['Korean BBQ short ribs, aka kalbi or galbi, is one of the most famous Korean dishes. Explore the delicious celebration of this iconic dish at NaNoom, led by our expert chef instructors. We only use high-quality meat and natural ingredients, with everything made fresh from scratch.']),
    ('Meat Jun (Korean-Hawaiian Pan-Fried Beef)', 'meat-jun-korean-hawaiian-pan-fried-beef', 'meatjun', 'bbq', '145', False,
     'Lightly battered, pan-fried perfection. A delicate Korean holiday classic.',
     'Meat jun, egg-battered pan-fried beef slices, on a brass plate',
     ['Aloha! We are excited to offer a class on one of the most popular Korean-Hawaiian dishes: meat jun. We use premium beef, organic eggs and quality ingredients to make mouthwatering meat jun. With cucumber kimchi and potato salad, your aloha meat jun plate is ready to enjoy.']),
    ('Radish Kimchi Making', 'radish-kimchi-making', 'radish', 'kimchi', '95', False,
     'Crunchy, tangy, and bold. Master the art of the perfect kkakdugi snap!',
     'Bowl of bright red cubed radish kimchi, kkakdugi',
     ['Want to make fresh kimchi that is full of nutrients and a great source of probiotics on your own? Come join us to experience true Korean flavors and the stories behind them. Dr. Kay Park will lead you through an exploration of Korean cuisine in a unique and fascinating way.',
      ['Vegetarian, vegan, fresh, organic ingredients', 'Learn healing properties and nutritional values', 'Hands-on cooking lesson and easy-to-follow recipe', 'Take home 32 oz of your own freshly made kimchi', 'Limited to 10 students']]),
    ('Spicy BBQ Pork (Jeyuk Bokkeum)', 'spicy-bbq-pork', 'spicy-pork', 'bbq', '145', False,
     'Sweet heat in every bite. Master the spicy kick of jeyuk bokkeum.',
     'Spicy BBQ pork topped with shredded scallions on a cast-iron plate',
     ['Take your taste buds on a trip to Korea with our spicy BBQ pork class. Learn how to prepare this popular dish using sweet and savory seasonings that make it a mouth-watering experience. Along with our beef bulgogi class, this class is a must-try for foodies who are looking for new culinary experiences.']),
    ('Spicy Korean Noodles with Chives Pancake', 'spicy-korean-noodles-with-chives-pancake', 'spicy-noodles', 'noodles', '125', False,
     'The perfect pair: crispy chive pancakes and fiery spicy noodles.',
     'Bowl of spicy Korean noodles with a plate of chive pancakes on a wooden table',
     ['A refreshing Korean summer dish of light wheat noodles and fresh organic vegetables with spicy sauce can be your creation! Expert food specialist JungA Chu will guide you with her detailed step-by-step instructions. A hands-on class full of nutrition and fun.']),
    ('Taste & Talk Korean', 'taste-talk-korean', 'taste-talk', 'language', '69.95', False,
     'Language through food, stories and culture.',
     'Four people studying Korean together around a table of food, with the words Taste & Talk Korean',
     ['Taste &amp; Talk Korean is not a traditional language class; it’s a cultural experience. At NaNoom, students learn Korean the way it’s naturally shared in Korea: around the table, through stories, food, music and everyday conversation.',
      'We explore practical Korean language alongside cultural activities such as food tastings, tea rituals, K-drama clips and casual conversation practice in a warm, welcoming setting. Perfect for beginners, travelers, food lovers and K-culture fans. No pressure. No memorization overload. Just meaningful learning, connection and fun.',
      ['Language and culture taught together, not separately', 'Learn through food, tea, stories, music and media', 'Practical Korean for real-life situations', 'Beginner-friendly and drop-in friendly', 'Small group, community-focused learning', 'Led by a native Korean instructor in a relaxed environment']]),
]

FAQS = [
    # CONFIRM: original answer (2020) described Covid-19 measures: CDC guidelines, distancing, temperature checks, masks and gloves.
    ('What health and safety measures do you take?',
     ['We take the health of our guests seriously and follow current public health guidance in all of our classes. Gloves are provided to all class participants, and if you would like to wear a mask and forget to bring one, we will provide one for you.']),
    ('What’s your refund and cancellation policy?',
     ['Classes are non-refundable. If you cannot attend, you can request a class credit or transfer to a different class up to 7 days prior to class, or have someone attend in your place.',
      'All sales are final and non-refundable. Thank you for your understanding. The full text is on our <a href="{policy}">waiver and policy page</a>.']),
    ('What if I injure myself during class?',
     ['While we don’t expect injuries during class, we realize that when handling sharp objects and being near hot items (such as pans and burners), injuries can happen. To minimize the possibility of injury we supervise instruction, keep a safe distance between class participants and have a first-aid kit available during all classes. In addition, most classes will include a person trained in first aid.']),
    ('What do I need to bring to class?',
     ['Yourself! …and a desire to learn how to cook Korean food.']),
    ('Will I be able to bring home what I make in class?',
     ['Of course! Your creation is yours to keep and to share with your family and friends when you go home. We will provide you with take-out containers so that you can safely transport your creations home.']),
    # CONFIRM: online classes are not reflected anywhere else on the current site.
    ('Do you offer classes online?',
     ['Yes, some of our classes are offered online as well. Once you’re registered for a class, online login information will be provided, as well as the list of ingredients.']),
    ('Do you offer private events or corporate team building events?',
     ['Yes, we do! We have hosted many private events for groups in the greater Seattle area, and we have several popular menu options to choose from. For a prompt response, please contact us at <a href="mailto:{email}">{email}</a> with your desired dates and times and the number of participants.']),
]


def srcset(key, prefix):
    return ', '.join(f"{prefix}assets/img/{i['file']} {i['w']}w" for i in IMG[key])


def img(key, alt, sizes, prefix='', cls='', lazy=True, extra=''):
    items = IMG[key]; big = items[-1]; small = items[0]
    a = [f'src="{prefix}assets/img/{small["file"]}"']
    if len(items) > 1:
        a += [f'srcset="{srcset(key, prefix)}"', f'sizes="{sizes}"']
    a += [f'width="{big["w"]}"', f'height="{big["h"]}"', f'alt="{e(alt)}"']
    a += ['loading="lazy"', 'decoding="async"'] if lazy else ['fetchpriority="high"', 'decoding="async"']
    if cls: a.append(f'class="{cls}"')
    if extra: a.append(extra)
    return '<img ' + ' '.join(a) + '>'


def price(p):
    return '$' + p


def desc_html(blocks, ind='              '):
    out = []
    for b in blocks:
        if isinstance(b, list):
            out.append(ind + '<ul>' + ''.join(f'<li>{x}</li>' for x in b) + '</ul>')
        else:
            out.append(ind + f'<p>{b}</p>')
    return '\n'.join(out)


def desc_text(blocks):
    import re
    parts = []
    for b in blocks:
        parts.append(' '.join(x.rstrip('.') + '.' for x in b) if isinstance(b, list) else b)
    return html.unescape(re.sub(r'<[^>]+>', '', ' '.join(parts)))


def card(c, prefix=''):
    name, slug, key, cat, p, bookable, tag, alt, blocks = c
    en = e(name)
    if bookable:
        action = (f'<a class="btn btn--primary btn--card" href="{prefix}booking/?class={slug}">'
                  f'<span>Book<span class="sr-only"> {en}</span></span>{ARROW}</a>')
        sizes = '(min-width: 1100px) 380px, (min-width: 700px) 45vw, 92vw'
    else:
        subject = quote(f'Class request: {name}')
        action = (f'<a class="btn btn--ghost btn--card" href="mailto:{EMAIL}?subject={subject}" data-open-form data-inquiry="Class request" data-class="{en}">'
                  f'<span>Ask about this class<span class="sr-only">: {en}</span></span>{ARROW}</a>')
        sizes = '(min-width: 700px) 180px, 120px'
    note = '' if bookable else '\n            <p class="card__note">No dates scheduled right now. Email us to request it.</p>'
    return f'''        <li class="card{'' if bookable else ' card--request'}" data-cat="{cat}" id="class-{slug}">
          <div class="card__media">{img('class-' + key, alt, sizes)}</div>
          <div class="card__body">
            <p class="card__cat">{e(CAT[cat])}</p>
            <h4 class="card__title">{en}</h4>
            <p class="card__tag">{tag}</p>
            <p class="card__meta"><span class="card__price">{price(p)}</span> <span>per person</span><span class="dot" aria-hidden="true"></span><span>2 hours</span></p>{note}
            <div class="card__foot">
              {action}
              <details class="card__details">
                <summary><span>Details<span class="sr-only">: {en}</span></span></summary>
                <div class="card__desc">
{desc_html(blocks, '                  ')}
                </div>
              </details>
            </div>
          </div>
        </li>'''


ARROW = '<svg class="arrow" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'


CLOSE = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'

INQUIRY_TYPES = ['Private party', 'Corporate / team building', 'Class request', 'Gift card', 'Other']


def contact_form(p):
    """Inquiry form. Without JS it falls back to a plain mailto: post; with JS see FORM_ENDPOINT in assets/js/main.js."""
    opts = ''.join(f'<option>{e(t)}</option>' for t in INQUIRY_TYPES)
    def field(name, label, control, hint='', optional=False, cls=''):
        opt = ' <span class="field__opt">(optional)</span>' if optional else ''
        h = f'<span class="field__hint" id="{p}-{name}-hint">{hint}</span>' if hint else ''
        return (f'            <div class="field{cls}">\n              <label for="{p}-{name}">{label}{opt}</label>\n              {control}\n'
                f'              {h}<span class="field__error" id="{p}-{name}-error" role="alert"></span>\n            </div>')
    def attrs(name, required=False, hint=False):
        d = f'{p}-{name}-error' + (f' {p}-{name}-hint' if hint else '')
        return f'id="{p}-{name}" name="{name}" aria-describedby="{d}"' + (' required aria-required="true"' if required else '')
    rows = [
        field('name', 'Name', f'<input type="text" {attrs("name", True)} autocomplete="name" maxlength="100">'),
        field('email', 'Email', f'<input type="email" {attrs("email", True)} autocomplete="email" inputmode="email" maxlength="150">'),
        field('phone', 'Phone', f'<input type="tel" {attrs("phone")} autocomplete="tel" inputmode="tel" maxlength="30">', optional=True),
        field('type', 'Inquiry type', f'<select {attrs("type", True)}>{opts}</select>'),
        field('date', 'Preferred date', f'<input type="date" {attrs("date")}>', optional=True),
        field('group', 'Group size', f'<input type="number" {attrs("group")} min="1" max="200" step="1" inputmode="numeric">', optional=True),
        field('message', 'Message', f'<textarea {attrs("message", True)} rows="4" maxlength="3000"></textarea>', cls=' field--wide'),
    ]
    return f'''          <form class="form" data-contact-form action="mailto:{EMAIL}" method="post" enctype="text/plain">
            <div class="form__fields">
{chr(10).join(rows)}
              <div class="field field--hp" aria-hidden="true"><label for="{p}-gotcha">Leave this field empty</label><input type="text" id="{p}-gotcha" name="_gotcha" tabindex="-1" autocomplete="off"></div>
            </div>
            <p class="form__status" role="alert" hidden></p>
            <div class="form__foot">
              <button class="btn btn--primary btn--lg" type="submit" data-magnetic><span>Send message</span>{ARROW}</button>
              <p class="form__fine">We only use these details to reply to your inquiry.</p>
            </div>
          </form>
          <div class="form__success" role="status" tabindex="-1" hidden>
            <span class="form__check" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
            <h3 class="form__success-title" data-success-title>Thank you!</h3>
            <p data-success-text>Your message is on its way. We will get back to you as soon as we can.</p>
            <button class="btn btn--ghost" type="button" data-form-reset><span>Send another message</span></button>
          </div>'''


HEAD_JS = "<script>(function(d){var c=d.classList;c.remove('no-js');c.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches){c.add('motion');setTimeout(function(){if(!window.__nanoomReady)c.remove('motion')},4000)}})(document.documentElement)</script>"
HEAD_JS_STATIC = "<script>(function(d){var c=d.classList;c.remove('no-js');c.add('js')})(document.documentElement)</script>"


def head(title, desc, canonical, prefix, og_type='website', extra='', motion=True):
    return f'''<!doctype html>
<html lang="en" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{canonical}">
<meta name="theme-color" content="#FAF6EF">
<meta property="og:type" content="{og_type}">
<meta property="og:site_name" content="NaNoom Korean Cooking Classes">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{SITE}/assets/img/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="NaNoom Korean Cooking logo beside an overhead view of a Korean table">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(title)}">
<meta name="twitter:description" content="{e(desc)}">
<meta name="twitter:image" content="{SITE}/assets/img/og-image.jpg">
<link rel="icon" href="{prefix}favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="{prefix}favicon-32.png">
<link rel="apple-touch-icon" href="{prefix}apple-touch-icon.png">
<link rel="manifest" href="{prefix}site.webmanifest">
<link rel="preload" href="{prefix}assets/fonts/fraunces-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{prefix}assets/fonts/dm-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
{HEAD_JS if motion else HEAD_JS_STATIC}
<link rel="stylesheet" href="{prefix}assets/css/styles.css?v={V}">
{extra}</head>
'''


def header(prefix, home):
    h = '' if home else prefix
    links = [('classes', 'Classes'), ('how', 'How it works'), ('about', 'About'), ('events', 'Private events'),
             ('gift', 'Gift cards'), ('faq', 'FAQ'), ('contact', 'Contact')]
    lis = '\n'.join(f'        <li><a href="{h}#{i}">{t}</a></li>' for i, t in links)
    return f'''<body>
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header" id="site-header">
  <div class="site-header__inner">
    <a class="brand" href="{'#top' if home else prefix}">
      <img src="{prefix}assets/img/logo-mark.webp" width="{IMG['logo-mark'][0]['w']}" height="{IMG['logo-mark'][0]['h']}" alt="" class="brand__mark">
      <span class="brand__text"><span class="brand__name">NaNoom</span> <span class="brand__sub">Korean Cooking</span></span>
    </a>
    <nav class="nav" id="nav" aria-label="Primary">
      <ul class="nav__list">
{lis}
      </ul>
      <a class="btn btn--primary nav__cta" href="{prefix}booking/"><span>Upcoming dates</span>{ARROW}</a>
    </nav>
    <a class="btn btn--primary btn--sm header__cta" data-magnetic href="{prefix}booking/"><span>Upcoming dates</span></a>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="nav">
      <span class="menu-toggle__bars" aria-hidden="true"><i></i><i></i></span>
      <span class="sr-only">Menu</span>
    </button>
  </div>
</header>
'''


def footer(prefix, home):
    h = '' if home else prefix
    return f'''<footer class="site-footer">
  <div class="container site-footer__grid">
    <div class="site-footer__brand">
      <img src="{prefix}assets/img/logo-mark-light.webp" width="{IMG['logo-mark'][0]['w']}" height="{IMG['logo-mark'][0]['h']}" alt="" loading="lazy" decoding="async">
      <p>NaNoom Korean Cooking Classes<br><span lang="ko">나눔</span> means “sharing.”</p>
    </div>
    <div>
      <h2 class="site-footer__h">Visit</h2>
      <address>3908 Aurora Ave N<br>Seattle, WA 98103</address>
      <p><a href="{MAPS}" rel="noopener">Open in Google Maps</a></p>
    </div>
    <div>
      <h2 class="site-footer__h">Contact</h2>
      <!-- CONFIRM: phone. /contact and the old footer say (206) 898-0738; the old policy page says (425) 298-5758. -->
      <p><a href="tel:{PHONE_E164}">{PHONE_DISPLAY}</a> <span class="muted">(text or voice)</span><br>
      <a href="mailto:{EMAIL}">{EMAIL}</a></p>
    </div>
    <div>
      <h2 class="site-footer__h">Explore</h2>
      <ul class="site-footer__links">
        <li><a href="{h}#classes">Classes</a></li>
        <li><a href="{prefix}booking/">Upcoming dates</a></li>
        <li><a href="{BOOK}/gift-card">Gift cards</a></li>
        <li><a href="{prefix}policy/">Waiver &amp; policy</a></li>
      </ul>
    </div>
  </div>
  <div class="container site-footer__base">
    <p>© <span data-year>2026</span> NaNoom Korean Cooking Classes. Class booking happens on this site; gift card checkout is handled by our secure booking site.</p>
    <a href="{'#top' if home else '#main'}" class="to-top">Back to top</a>
  </div>
</footer>
'''


SCRIPTS = '''<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js" integrity="sha384-g4NTh/Iv5PPU4xPyhEWqPcwtNXOvdaDI8LLnyYfyNZOjKJeYQyjzQ9X5275eBjpt" crossorigin="anonymous" defer></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js" integrity="sha384-Z3REaz79l2IaAZqJsSABtTbhjgOUYyV3p90XNnAPCSHg3EMTz1fouunq9WZRtj3d" crossorigin="anonymous" defer></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.14/dist/lenis.min.js" integrity="sha384-O55L/6rhHr9CFvrxqv5luxOCcmVaBmETbZbJDP+Do8T0pztTACsFBD/IXCNkj7DV" crossorigin="anonymous" defer></script>
<script src="{prefix}assets/js/main.js?v={V}" defer></script>
</body>
</html>
'''


def jsonld():
    biz = {
        '@type': ['LocalBusiness', 'EducationalOrganization'],
        '@id': SITE + '/#business',
        'name': 'NaNoom Korean Cooking Classes',
        'alternateName': ['NaNoom', 'Nanoom Korean Cooking Class', '나눔'],
        'description': 'Hands-on Korean cooking classes in Seattle led by Dr. Kay Park and team: kimchi, mandu, bulgogi, japchae and more, plus private parties and team building events.',
        'url': SITE + '/',
        'image': SITE + '/assets/img/og-image.jpg',
        'logo': SITE + '/icon-512.png',
        'telephone': PHONE_E164,
        'email': EMAIL,
        'priceRange': '$70-$175',
        'address': {'@type': 'PostalAddress', 'streetAddress': '3908 Aurora Ave N', 'addressLocality': 'Seattle',
                    'addressRegion': 'WA', 'postalCode': '98103', 'addressCountry': 'US'},
        'geo': {'@type': 'GeoCoordinates', 'latitude': 47.6543228, 'longitude': -122.3470544},
        'hasMap': MAPS,
        'areaServed': {'@type': 'City', 'name': 'Seattle'},
        'founder': {'@type': 'Person', 'name': 'Dr. Kay Park', 'jobTitle': 'Founder & Instructor'},
        'employee': [{'@type': 'Person', 'name': 'Hyoung Yon Kim', 'jobTitle': 'Lead Cooking Instructor'}],
    }
    site = {'@type': 'WebSite', '@id': SITE + '/#website', 'url': SITE + '/', 'name': 'NaNoom Korean Cooking Classes',
            'inLanguage': 'en-US', 'publisher': {'@id': SITE + '/#business'}}
    items = []
    for n, c in enumerate([c for c in CLASSES if c[5]], 1):
        name, slug, key, cat, p, bookable, tag, alt, blocks = c
        items.append({'@type': 'ListItem', 'position': n, 'item': {
            '@type': 'Course', '@id': f'{SITE}/#class-{slug}', 'name': name, 'description': desc_text(blocks),
            'url': f'{SITE}/#class-{slug}', 'image': f"{SITE}/assets/img/{IMG['class-' + key][-1]['file']}",
            'provider': {'@id': SITE + '/#business'},
            'offers': {'@type': 'Offer', 'price': p, 'priceCurrency': 'USD', 'category': 'Paid',
                       'url': f'{SITE}/booking/?class={slug}'},
            'hasCourseInstance': {'@type': 'CourseInstance', 'courseMode': 'Onsite', 'courseWorkload': 'PT2H',
                                  'location': {'@type': 'Place', 'name': 'NaNoom Korean Cooking Classes',
                                               'address': '3908 Aurora Ave N, Seattle, WA 98103'}}}})
    lst = {'@type': 'ItemList', '@id': SITE + '/#classes', 'name': 'Korean cooking classes at NaNoom', 'itemListElement': items}
    faq = {'@type': 'FAQPage', '@id': SITE + '/#faq', 'mainEntity': [
        {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': desc_text(
            [x.format(policy=SITE + '/policy/', email=EMAIL) for x in a])}} for q, a in FAQS]}
    data = {'@context': 'https://schema.org', '@graph': [biz, site, lst, faq]}
    return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '</script>\n'


CLIENTS = [('Amazon', 'amazon'), ('Meta', 'meta'), ('Microsoft', 'microsoft'), ('Salesforce', 'salesforce'), ('TikTok', 'tiktok')]


def clients():
    """Single-colour client strip. Icons are Simple Icons 9.21.0 (CC0), stored in assets/img/clients and inlined so CSS controls the colour."""
    items = []
    for name, key in CLIENTS:
        svg = io.open(os.path.join(ROOT, 'assets', 'img', 'clients', key + '.svg'), encoding='utf-8').read()
        d = re.search(r'<path d="([^"]+)"', svg).group(1)
        items.append('          <li class="clients__item clients__item--%s" aria-label="%s"><svg class="clients__mark" viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true" focusable="false"><path d="%s"/></svg><span class="clients__name" aria-hidden="true">%s</span></li>' % (key, name, d, name))
    return ("""      <!-- CONFIRM: the old About page shows these five companies as "Our Clients". Third-party trademarks: confirm permission to display these logos before launch. -->
      <div class="clients" data-reveal>
        <h3 class="clients__title" id="clients-title">Teams we&rsquo;ve cooked with</h3>
        <span class="clients__rule" aria-hidden="true"></span>
        <ul class="clients__list" role="list" aria-labelledby="clients-title">
""" + '\n'.join(items) + """
        </ul>
      </div>
""")



def build_index():
    bookable = [c for c in CLASSES if c[5]]
    request = [c for c in CLASSES if not c[5]]
    counts = {k: sum(1 for c in CLASSES if c[3] == k) for k, _ in CATS}
    chips = [f'<button class="chip is-active" type="button" data-filter="all" aria-pressed="true">All <span class="chip__n">{len(CLASSES)}</span></button>']
    chips += [f'<button class="chip" type="button" data-filter="{k}" aria-pressed="false">{e(t)} <span class="chip__n">{counts[k]}</span></button>' for k, t in CATS]
    marquee_names = ['Kimchi', 'Mandu', 'Bulgogi', 'JapChae', 'Kimbap', 'Gochujang', 'Makgeolli', 'Bossam', 'Dakgalbi', 'Sundubu Jjigae', 'Tteokguk', 'Haemul Pajeon']
    mq = ''.join(f'<span>{n}</span><i aria-hidden="true"></i>' for n in marquee_names)
    faq_html = '\n'.join(
        f'''        <details class="faq__item" name="faq" data-reveal>
          <summary><h3>{q}</h3><span class="faq__icon" aria-hidden="true"></span></summary>
          <div class="faq__a">{''.join('<p>' + x.format(policy='policy/', email=EMAIL) + '</p>' for x in a)}</div>
        </details>''' for q, a in FAQS)
    title = 'Korean Cooking Classes in Seattle | NaNoom 나눔'
    desc = 'Hands-on Korean cooking classes in Seattle with Dr. Kay Park and team. Make kimchi, mandu, bulgogi and more in 2 hours. Date nights, parties, team building, gift cards.'
    preload = (f'<link rel="preload" as="image" href="assets/img/{IMG["hero-tall"][0]["file"]}" imagesrcset="{srcset("hero-tall", "")}" '
               f'imagesizes="(min-width: 1024px) 38vw, 92vw" fetchpriority="high">\n')
    page = head(title, desc, SITE + '/', '', extra=preload + jsonld()) + header('', True) + f'''
<main id="main">

  <!-- ============ HERO ============ -->
  <section class="hero" id="top" aria-labelledby="hero-title">
    <div class="hero__bg" aria-hidden="true"><canvas class="hero__fx"></canvas></div>
    <div class="container hero__grid">
      <div class="hero__copy">
        <p class="eyebrow hero__eyebrow"><span lang="ko">나눔</span><span class="sep" aria-hidden="true"></span>pronounced “Nah Noom”<span class="sep" aria-hidden="true"></span>means sharing</p>
        <h1 class="hero__title" id="hero-title">
          <span class="line"><span>Korean cooking</span></span>
          <span class="line"><span>classes in <em>Seattle</em></span></span>
        </h1>
        <p class="hero__lede">Hands-on, two-hour classes where we share stories, food, culture and life. Learn to make kimchi, mandu, bulgogi and more with instructors who believe food is medicine.</p>
        <div class="hero__actions">
          <a class="btn btn--primary btn--lg" data-magnetic href="booking/"><span>See upcoming dates</span>{ARROW}</a>
          <a class="btn btn--ghost btn--lg" data-magnetic href="#classes"><span>Browse all classes</span></a>
        </div>
        <ul class="hero__facts">
          <li><strong>2 hours</strong> hands-on</li>
          <li><strong>$125–$165</strong> most classes</li>
          <li><strong>Aurora Ave N</strong> Seattle</li>
        </ul>
      </div>
      <div class="hero__visual">
        <div class="hero__arch" data-parallax-wrap>
          {img('hero-tall', 'Overhead view of a Korean table with grilled meat, banchan side dishes and two people clinking glasses', '(min-width: 1024px) 38vw, 92vw', lazy=False, extra='data-parallax="6"')}
        </div>
        <div class="hero__chip" data-float>
          {img('class-mandu', 'Pan-fried mandu dumplings', '(min-width: 1024px) 180px, 120px', lazy=True)}
        </div>
        <div class="hero__seal" aria-hidden="true">
          <svg viewBox="0 0 200 200" width="200" height="200" focusable="false">
            <defs><path id="seal-path" d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0"/></defs>
            <text><textPath href="#seal-path" startOffset="0">FOOD IS MEDICINE · NANOOM · KOREAN COOKING · SEATTLE · </textPath></text>
          </svg>
          <span lang="ko">나눔</span>
        </div>
      </div>
    </div>
  </section>

  <!-- ============ MARQUEE ============ -->
  <div class="marquee" aria-hidden="true">
    <div class="marquee__track">
      <div class="marquee__group">{mq}</div>
      <div class="marquee__group">{mq}</div>
    </div>
  </div>

  <!-- ============ PHILOSOPHY ============ -->
  <section class="section philosophy" id="philosophy" aria-labelledby="philosophy-title">
    <div class="container">
      <p class="eyebrow" data-reveal>Our philosophy</p>
      <h2 class="h2 philosophy__title" id="philosophy-title" data-split><span lang="ko">나눔</span> means <em>“sharing”</em></h2>
      <p class="statement" data-words>At Nanoom, cooking is not only culinary joy, it is an experience. With fresh ingredients, each dish has its own unique combination of flavor and energy. Together they support our body for balanced nutrition and health. This is why we believe food is medicine.</p>
      <div class="philosophy__cols">
        <p data-reveal>Welcome to NaNoom, where we share stories, food, culture and life! We have created a space to learn how to make yummy food, to build teams and a supportive community, and to celebrate life.</p>
        <p data-reveal>We invite you to our unique cultural culinary event, led by expert chefs who also have a strong health science background.</p>
      </div>
      <!-- CONFIRM: "NaNoom's Promise" badges on the old home page read: No MSG, Gluten Free, USDA Organic, Vegetarian / Vegan friendly. Wording softened here; confirm each claim. -->
      <ul class="promise" aria-label="NaNoom’s promise">
        <li data-reveal><span class="promise__k">01</span>No MSG</li>
        <li data-reveal><span class="promise__k">02</span>Fresh, organic ingredients</li>
        <li data-reveal><span class="promise__k">03</span>Vegetarian &amp; vegan friendly</li>
        <li data-reveal><span class="promise__k">04</span>Gluten-free friendly</li>
      </ul>
      <dl class="stats">
        <div class="stat" data-reveal><dt>classes on the menu</dt><dd><span data-count="28">28</span></dd></div>
        <div class="stat" data-reveal><dt>hours, hands-on, per class</dt><dd><span data-count="2">2</span></dd></div>
        <div class="stat" data-reveal><dt>years of health practice behind the recipes</dt><dd><span data-count="20">20</span>+</dd></div>
        <div class="stat" data-reveal><dt>generation holistic medicine doctor as founder</dt><dd><span data-count="3">3</span><sup>rd</sup></dd></div>
      </dl>
    </div>
  </section>

  <!-- ============ CLASSES ============ -->
  <section class="section classes" id="classes" aria-labelledby="classes-title">
    <div class="container">
      <div class="section__head">
        <p class="eyebrow" data-reveal>Classes we offer</p>
        <h2 class="h2" id="classes-title" data-split>Pick a dish. <em>We’ll cook it together.</em></h2>
        <p class="section__lede" data-reveal>Every class is a hands-on, two-hour session at our Seattle kitchen. Prices are per person. Pick a class and reserve your seat on our booking calendar.</p>
      </div>
      <div class="filters" role="group" aria-label="Filter classes by category" data-reveal>
        {(chr(10) + '        ').join(chips)}
      </div>
      <p class="sr-only" role="status" aria-live="polite" id="filter-status"></p>

      <div class="class-group" data-group>
        <h3 class="class-group__title"><span>Booking now</span><span class="class-group__count" data-group-count>{len(bookable)} classes</span></h3>
        <ul class="cards" role="list">
{chr(10).join(card(c) for c in bookable)}
        </ul>
      </div>

      <div class="class-group class-group--request" data-group>
        <h3 class="class-group__title"><span>Seasonal / on request</span><span class="class-group__count" data-group-count>{len(request)} classes</span></h3>
        <p class="class-group__lede">These classes are part of our menu but have no dates on the calendar right now. Email us and we will let you know when the next one runs, or ask about them for a private event.</p>
        <ul class="cards cards--request" role="list">
{chr(10).join(card(c) for c in request)}
        </ul>
      </div>
    </div>
  </section>

  <!-- ============ HOW IT WORKS ============ -->
  <section class="how" id="how" aria-labelledby="how-title">
    <div class="how__pin">
      <div class="how__track">
        <div class="how__panel how__panel--intro">
          <p class="eyebrow">How it works</p>
          <h2 class="h2" id="how-title">Three steps to <em>your table</em></h2>
          <p class="how__hint" aria-hidden="true"><span>Scroll</span>{ARROW}</p>
        </div>
        <article class="how__panel how__step">
          <div class="how__media">{img('ingredients', 'Basket of fresh Korean ingredients with small bowls of seasonings', '(min-width: 1024px) 28vw, 92vw')}</div>
          <div class="how__text">
            <span class="how__num" aria-hidden="true">01</span>
            <h3>Choose your class</h3>
            <p>Browse the menu, pick a dish you want to master and choose a date on our booking calendar. You reserve your seat online in a couple of minutes.</p>
            <a class="link-arrow" href="booking/"><span>See upcoming dates</span>{ARROW}</a>
          </div>
        </article>
        <article class="how__panel how__step">
          <div class="how__media">{img('how-cook', 'Pot of gamjatang pork rib stew topped with perilla leaves, ready to share', '(min-width: 1024px) 28vw, 92vw')}</div>
          <div class="how__text">
            <span class="how__num" aria-hidden="true">02</span>
            <h3>Cook together, hands-on</h3>
            <p>Just bring yourself and a desire to learn. For two hours our chef instructors guide you through easy-to-follow recipes, while everyone shares stories along with tasty food.</p>
          </div>
        </article>
        <article class="how__panel how__step">
          <div class="how__media">{img('how-share', 'Two hands clinking glasses over a shared Korean table of kimchi and side dishes', '(min-width: 1024px) 28vw, 92vw')}</div>
          <div class="how__text">
            <span class="how__num" aria-hidden="true">03</span>
            <h3>Take it home and share</h3>
            <p>Your creation is yours to keep. We provide take-out containers so you can bring it home safely and share it with family and friends.</p>
          </div>
        </article>
      </div>
      <div class="how__progress" aria-hidden="true"><span></span></div>
    </div>
  </section>

  <!-- ============ UPCOMING DATES ============ -->
  <section class="dates" id="dates" aria-labelledby="dates-title">
    <div class="dates__bg" data-parallax-wrap>
      {img('dancheong', '', '100vw', extra='data-parallax="12"')}
    </div>
    <div class="container dates__inner">
      <p class="eyebrow eyebrow--light" data-reveal>Upcoming dates</p>
      <h2 class="h2" id="dates-title" data-split>Find a seat at <em>the next class</em></h2>
      <!-- CONFIRM: observed from the live calendar only (weekend sessions at 1:30, 3:00, 3:30 and 6:00 pm). No opening hours are published. -->
      <p class="dates__lede" data-reveal>Our booking calendar shows every scheduled session with the spots left. Classes are small and are usually scheduled on weekend afternoons and evenings.</p>
      <div class="dates__actions" data-reveal>
        <a class="btn btn--light btn--lg" data-magnetic href="booking/"><span>Open the class calendar</span>{ARROW}</a>
      </div>
    </div>
  </section>

  <!-- ============ ABOUT ============ -->
  <section class="section about" id="about" aria-labelledby="about-title">
    <div class="container">
      <div class="section__head">
        <p class="eyebrow" data-reveal>About us</p>
        <h2 class="h2" id="about-title" data-split>Everyone has <em>a story</em></h2>
      </div>
      <div class="about__story">
        <p class="about__big" data-reveal>Nanoom is the home of passionate Korean women instructors who provide unique cultural and culinary experiences.</p>
        <div class="about__text">
          <p data-reveal>Our mission is to give students and participants the opportunity to learn in a safe and welcoming environment and to provide them with a holistic Korean experience. We are committed to creating a supportive and fun learning atmosphere, and our instructors are dedicated to ensuring our students have a great time.</p>
          <p data-reveal>Come join us and let’s have a good time together!</p>
        </div>
      </div>

      <div class="team">
        <article class="person" data-reveal>
          <div class="person__photo">{img('kay', 'Portrait of Dr. Kay Park, founder of NaNoom, with the words Cook with Dr. Kay', '(min-width: 900px) 300px, 60vw')}</div>
          <div class="person__body">
            <p class="person__role">Founder &amp; Instructor</p>
            <h3 class="person__name">Dr. Kay Park</h3>
            <p>Dr. Kay, a 3rd generation holistic medicine doctor who has a deep understanding of the therapeutic effects of food, founded NaNoom to share her knowledge and the beauty of Korean culture and cuisine. She teaches easy-to-follow recipes in a fun and dynamic way.</p>
            <p>Dr. Kay specializes in teaching dishes that are tasty and nutritious, while also providing mindful eating practice for optimal health. She has given lectures at international symposiums, universities and companies like Microsoft and Amazon. Her classes are designed to bring people together in a positive atmosphere while learning about Korean culture and cuisine.</p>
          </div>
        </article>
        <article class="person" data-reveal>
          <div class="person__photo">{img('hyoung', 'Portrait of Hyoung Yon Kim, lead cooking instructor, with the words Cook with Hyoung', '(min-width: 900px) 300px, 60vw')}</div>
          <div class="person__body">
            <p class="person__role">Lead Cooking Instructor</p>
            <h3 class="person__name">Hyoung Yon Kim</h3>
            <p>Hyoung is a food specialist who majored in nutritional culinary science, and she’s passionate about teaching Korean cuisine. Her classes help you learn both traditional Korean cooking and fusion recipes that are simple, quick and delicious.</p>
            <p>A native Korean with a background in both culinary arts and food and nutritional science, Hyoung is dedicated to sharing the rich flavors and traditions of Korea. Whether you’re a beginner or an experienced cook, she makes each class not just a lesson in cooking, but a celebration of Korean food, culture and community.</p>
          </div>
        </article>
      </div>

      <figure class="note" data-reveal>
        <figcaption class="note__label">A note from our founder</figcaption>
        <blockquote>
          <p class="note__lead">What’s in a name? The answer is, “A lot!”</p>
          <!-- CONFIRM: founder note taken from the orphan /why-nanoom page; the first paragraph was cut off in the source after "healthy Korean Cuisin". -->
          <p>I started Nanoom with a desire to share my passion for healthy living. Healthy living is not just working out, it’s a lifestyle change, but that change doesn’t have to be difficult. All of our food is homemade with only natural and organic ingredients. There are no preservatives, no artificial flavors and no fancy packaging. Just simply flavor-filled, healthy Korean cuisine.</p>
          <p>A Nanoom dish is not only culinary joy, it is an experience. Each dish has its own unique combination of flavor and energy. Together they support our body for balanced nutrition and health. This is why I often say, “Food is medicine.”</p>
          <p>As a health practitioner with 20+ years of experience, I have found that combining knowledge and passion around food preparation can dispel the notion that eating healthy equates to a tasteless, unpleasant experience.</p>
        </blockquote>
        <p class="note__sig">Dr. Kay Park, DAOM<span>Founder &amp; Instructor of NaNoom</span></p>
      </figure>

{clients()}    </div>
  </section>

  <!-- ============ PRIVATE & CORPORATE EVENTS ============ -->
  <section class="section events" id="events" aria-labelledby="events-title">
    <div class="container">
      <div class="section__head section__head--split">
        <div>
          <p class="eyebrow eyebrow--light" data-reveal>Private parties &amp; team building</p>
          <h2 class="h2" id="events-title" data-split>Your group, <em>our kitchen</em></h2>
        </div>
        <p class="section__lede" data-reveal>We have hosted many private events for groups in the greater Seattle area, with several popular menu options to choose from.</p>
      </div>
      <ol class="events__list" role="list">
        <li class="event" data-reveal>
          <span class="event__n" aria-hidden="true">1</span>
          <h3>Team building</h3>
          <p>Try our unique Korean cooking class event for your team. We will teach you how to make some of the most popular and delicious Korean dishes, while our expert instructors help your team members bond, communicate and have a great time.</p>
        </li>
        <li class="event" data-reveal>
          <span class="event__n" aria-hidden="true">2</span>
          <h3>Birthdays &amp; showers</h3>
          <p>Celebrate special occasions in a fun and unique way! Led by our expert instructors, for a fun and memorable experience with your family and friends.</p>
        </li>
        <li class="event" data-reveal>
          <span class="event__n" aria-hidden="true">3</span>
          <h3>Date nights &amp; anniversaries</h3>
          <p>This mindful cooking experience is also perfect for an anniversary, a bridal shower or a date night. Ask us about a private class for two or for your whole group.</p>
        </li>
      </ol>
      <!-- CONFIRM: no pricing, minimum group size or lead time is published for private events. -->
      <div class="events__cta" data-reveal>
        <p>Tell us your desired dates and times and the number of participants, and we will reply with menu options.</p>
        <a class="btn btn--light btn--lg" data-magnetic data-open-form data-inquiry="Private party" href="mailto:{EMAIL}?subject={quote('Private event inquiry')}&amp;body={quote('Occasion:' + chr(10) + 'Desired dates and times:' + chr(10) + 'Number of participants:' + chr(10))}"><span>Plan your event</span>{ARROW}</a>
      </div>
    </div>
  </section>

  <!-- ============ GIFT CARDS ============ -->
  <section class="section gift" id="gift" aria-labelledby="gift-title">
    <div class="container gift__grid">
      <div class="gift__visual" data-reveal>
        <div class="gift__card" data-tilt>
          {img('giftcard', 'NaNoom gift card artwork with dumplings in a steamer, kimchi, bibimbap with a fried egg and a tea set', '(min-width: 900px) 46vw, 92vw')}
        </div>
      </div>
      <div class="gift__copy">
        <p class="eyebrow" data-reveal>eGift card</p>
        <h2 class="h2" id="gift-title" data-split>Give the gift of Korean <em>food &amp; culture</em></h2>
        <p data-reveal>Choose an amount and add a personalized message to make the gift your own. It can be redeemed for classes and products, is perfect for any occasion and has no expiration date.</p>
        <ul class="amounts" aria-label="Gift card amounts" data-reveal>
          <li>$50</li><li>$100</li><li>$150</li><li>$200</li><li>$500</li><li class="amounts__other">Other amount</li>
        </ul>
        <div data-reveal>
          <a class="btn btn--primary btn--lg" data-magnetic href="{BOOK}/gift-card"><span>Purchase an eGift card</span>{ARROW}</a>
        </div>
      </div>
    </div>
  </section>

  <!-- ============ FAQ ============ -->
  <section class="section faq" id="faq" aria-labelledby="faq-title">
    <div class="container faq__grid">
      <div class="faq__head">
        <p class="eyebrow" data-reveal>FAQ</p>
        <h2 class="h2" id="faq-title" data-split>Frequently asked <em>questions</em></h2>
        <p data-reveal>Something else on your mind? <a href="#contact">Get in touch</a> and we will be happy to help.</p>
      </div>
      <div class="faq__list">
{faq_html}
      </div>
    </div>
  </section>

  <!-- ============ CONTACT ============ -->
  <section class="section contact" id="contact" aria-labelledby="contact-title">
    <div class="container">
      <p class="eyebrow" data-reveal>Visit &amp; contact</p>
      <h2 class="h2 contact__title" id="contact-title" data-split>Get in <em>touch</em></h2>
      <div class="contact__layout">
        <div class="contact__grid">
          <div class="contact__item" data-reveal>
            <h3>Address</h3>
            <address>3908 Aurora Ave N<br>Seattle, WA 98103</address>
            <a class="link-arrow" href="{MAPS}" rel="noopener"><span>Open in Google Maps</span>{ARROW}</a>
          </div>
          <div class="contact__item" data-reveal>
            <h3>Phone</h3>
            <!-- CONFIRM: phone. /contact and the old footer say (206) 898-0738; the old policy page and old schema say (425) 298-5758. -->
            <p><a class="contact__big" href="tel:{PHONE_E164}">{PHONE_DISPLAY}</a><br><span class="muted">Text or voice</span></p>
            <a class="link-arrow" href="sms:{PHONE_E164}"><span>Send a text</span>{ARROW}</a>
          </div>
          <div class="contact__item" data-reveal>
            <h3>Email</h3>
            <p><a class="contact__big contact__email" href="mailto:{EMAIL}">{EMAIL}</a><br><span class="muted">The best way to plan a private event</span></p>
            <a class="link-arrow" href="mailto:{EMAIL}"><span>Write to us</span>{ARROW}</a>
          </div>
        </div>
        <div class="contact__form" data-reveal>
          <h3 class="contact__form-title">Send us a message</h3>
{contact_form('cf')}
        </div>
      </div>
    </div>
  </section>
</main>

''' + footer('', True) + f'''
<dialog class="modal" id="class-dialog" aria-labelledby="modal-title" data-lenis-prevent>
  <div class="modal__inner">
    <form method="dialog" class="modal__close-form"><button class="modal__close" type="submit" aria-label="Close details">{CLOSE}</button></form>
    <div class="modal__media"></div>
    <div class="modal__body">
      <p class="card__cat" id="modal-cat"></p>
      <h2 class="modal__title" id="modal-title"></h2>
      <p class="card__meta" id="modal-meta"></p>
      <div class="modal__desc" id="modal-desc"></div>
      <div class="modal__actions" id="modal-actions"></div>
      <p class="modal__fine">Menus may change with ingredient availability and season. Please tell us about food allergies at least 3 days in advance. See our <a href="policy/">waiver &amp; policy</a>.</p>
    </div>
  </div>
</dialog>
<dialog class="drawer" id="contact-dialog" aria-labelledby="drawer-title" data-lenis-prevent>
  <div class="drawer__inner">
    <form method="dialog" class="modal__close-form"><button class="modal__close" type="submit" aria-label="Close form">{CLOSE}</button></form>
    <p class="eyebrow">Get in touch</p>
    <h2 class="drawer__title" id="drawer-title">Tell us what you <em>have in mind</em></h2>
    <p class="drawer__lede">Private parties, team building, a class that is not on the calendar, gift cards: send us a note and we will get back to you.</p>
{contact_form('df')}
  </div>
</dialog>
<div class="cursor" aria-hidden="true"><span>View</span></div>
''' + SCRIPTS.format(prefix='', V=V)
    open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8', newline='\n').write(page)


def build_policy():
    title = 'Class Waiver, Cancellation & Refund Policy | NaNoom Seattle'
    desc = 'Registration details, food allergy notice, liability waiver and the cancellation, rescheduling and refund policy for NaNoom Korean Cooking Classes in Seattle.'
    crumbs = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE + '/'},
        {'@type': 'ListItem', 'position': 2, 'name': 'Waiver & policy', 'item': SITE + '/policy/'}]}
    extra = '<script type="application/ld+json">' + json.dumps(crumbs, separators=(',', ':')) + '</script>\n'
    page = head(title, desc, SITE + '/policy/', '../', og_type='article', extra=extra) + header('../', False) + f'''
<main id="main" class="policy">
  <div class="container policy__wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="../">Home</a></li><li aria-current="page">Waiver &amp; policy</li></ol></nav>
    <header class="policy__head">
      <p class="eyebrow">The fine print</p>
      <h1 class="h1 policy__title">Cooking class waiver <em>&amp; policy</em></h1>
      <p class="policy__lede">Please read this page before registering. By registering for a class or event you agree to the waiver and policies below.</p>
      <ul class="policy__toc" aria-label="On this page">
        <li><a href="#registering">Registering</a></li>
        <li><a href="#allergies">Food allergies</a></li>
        <li><a href="#waiver">Waiver &amp; release</a></li>
        <li><a href="#cancellation">Cancellation &amp; refunds</a></li>
      </ul>
    </header>

    <section class="policy__section" id="registering" aria-labelledby="registering-h">
      <h2 id="registering-h">Registering for cooking classes</h2>
      <p>Our address is <strong>3908 Aurora Ave N, Seattle, WA 98103</strong>. Please note that we are no longer in Bellevue.</p>
      <!-- CONFIRM: phone. The old policy page gives (425) 298-5758 (old Bellevue number); /contact and the site footer give (206) 898-0738, used here. -->
      <p>The best way to contact us is by text or voice at <a href="tel:{PHONE_E164}">{PHONE_DISPLAY}</a> or by email at <a href="mailto:{EMAIL}">{EMAIL}</a>.</p>
      <p>Enjoy an array of fresh and flavorful organic ingredients as we cook a healthy Korean menu. Our chef instructors will teach you how to make simple but nutritious Korean foods that are super healthy and yummy!</p>
      <h3>What to expect</h3>
      <p>Great cooking is about more than recipes; it’s about sharing. In our classes everyone shares stories along with tasty food in a fun, hands-on environment led by our professional chef instructors.</p>
    </section>

    <section class="policy__section" id="allergies" aria-labelledby="allergies-h">
      <h2 id="allergies-h">Food allergies and sensitivities</h2>
      <p>Please contact us at least 3 days in advance if you have food allergies or sensitivities. You are responsible for advising us of the type and severity of your condition. We will try to accommodate you to the best of our ability, but please understand that menus are prepared in advance, and last-minute changes are generally not accommodated. Reactions due to food allergies and sensitivities are included as risks associated with culinary classes.</p>
    </section>

    <section class="policy__section" id="waiver" aria-labelledby="waiver-h">
      <h2 id="waiver-h">Nanoom Korean Cooking Class waiver and release of liability</h2>
      <!-- CONFIRM: the waiver copy shown on the old class pages adds "Jima Institute" to the released parties; the old /policy page omits it. This follows /policy. Have the final legal wording confirmed by the owner. -->
      <p>In consideration of being allowed to participate in a cooking class hosted by Nanoom Korean Cooking Class, I hereby waive, release, and discharge any and all claims for damages, personal injury, death, or property damage that may arise as a result of my participation in this activity. This release is intended to discharge Nanoom Korean Cooking Class, its staff (whether contracted or employed), and any other associated parties from any liability related to my participation.</p>
      <p>I understand that the activity I am participating in may involve physical or strenuous activities, and that accidents or injuries may occasionally occur. Despite the inherent risks involved, I voluntarily choose to participate and accept full responsibility for any injury, illness, or damage that may occur. I further agree to hold harmless and release Nanoom Korean Cooking Class, and its staff from any claims arising from my participation in the cooking class.</p>
      <p>I also understand that this waiver and release applies to my heirs, assigns, and legal representatives.</p>
      <p>By registering for classes or events, I confirm that I have carefully read and fully understand the contents of this Hold Harmless Agreement, Waiver, and Release. I acknowledge that this document serves as a release of liability and a binding contract between myself and Nanoom Korean Cooking Class, including any staff, whether contracted or employed.</p>
    </section>

    <section class="policy__section" id="cancellation" aria-labelledby="cancellation-h">
      <h2 id="cancellation-h">Cancellation, rescheduling &amp; refund policy</h2>
      <p>We understand that things happen unexpectedly sometimes, and this policy describes what happens in the event of a cancellation.</p>
      <p>Classes are non-refundable; however, you can request a credit or transfer to a different class up to 7 days prior to class, or have someone attend in your place. Please contact us if you need to make a change to your registration.</p>
      <p>Changes can be made through email or phone:</p>
      <ul>
        <li>Email: <a href="mailto:{EMAIL}">{EMAIL}</a></li>
        <li>Text or voice: <a href="tel:{PHONE_E164}">{PHONE_DISPLAY}</a></li>
      </ul>
      <p>When we cancel a class due to inclement weather or other circumstances beyond our control (e.g., power outages, facility issues, etc.), we will endeavor to contact you by email or telephone with as much notice as possible and issue a credit or refund.</p>
      <p>Please note that we reserve the right to modify class menus at any time due to ingredient availability or seasonality.</p>
    </section>

    <aside class="policy__cta" aria-label="Book a class">
      <p>Ready to cook with us?</p>
      <div>
        <a class="btn btn--primary" data-magnetic href="../booking/"><span>See upcoming dates</span>{ARROW}</a>
        <a class="btn btn--ghost" href="../#classes"><span>Browse all classes</span></a>
      </div>
    </aside>
  </div>
</main>

''' + footer('../', False) + SCRIPTS.format(prefix='../', V=V)
    os.makedirs(os.path.join(ROOT, 'policy'), exist_ok=True)
    open(os.path.join(ROOT, 'policy', 'index.html'), 'w', encoding='utf-8', newline='\n').write(page)


if __name__ == '__main__':
    build_index(); build_policy()
    import build_booking
    build_booking.run(sys.modules[__name__])
    for f in ('index.html', 'policy/index.html', 'booking/index.html', 'booking/manage/index.html', 'admin/index.html', 'data/seed.json'):
        print(f, os.path.getsize(os.path.join(ROOT, f)) // 1024, 'KB')
