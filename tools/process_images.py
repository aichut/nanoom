"""Resize/convert the Wix originals in _src/orig into responsive WebP in assets/img.
Run:  python tools/process_images.py   (needs Pillow). Not needed to serve the site."""
import json, os, sys
from PIL import Image, ImageOps, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, '_src', 'orig'); OUT = os.path.join(ROOT, 'assets', 'img')
os.makedirs(OUT, exist_ok=True)
manifest = {}

def load(name, bg=(250, 246, 239)):
    im = Image.open(os.path.join(SRC, name))
    im = ImageOps.exif_transpose(im)
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA'); base = Image.new('RGBA', im.size, bg + (255,)); base.alpha_composite(im); im = base
    return im.convert('RGB')

def cover(im, ratio, cx=0.5, cy=0.5):
    w, h = im.size
    if w / h > ratio:
        nw = round(h * ratio); x = round((w - nw) * cx); return im.crop((x, 0, x + nw, h))
    nh = round(w / ratio); y = round((h - nh) * cy); return im.crop((0, y, w, y + nh))

def emit(key, im, widths, q=74):
    out = []
    for w in widths:
        if w > im.width:                      # never upscale: fall back to the source width
            w = im.width
            if out and w <= out[-1]['w'] * 1.15:
                continue
        h = round(im.height * w / im.width)
        r = im.resize((w, h), Image.LANCZOS)
        fn = f'{key}-{w}.webp'
        r.save(os.path.join(OUT, fn), 'WEBP', quality=q, method=6)
        out.append({'w': w, 'h': h, 'file': fn})
    manifest[key] = out

classes = {f[2:].rsplit('.', 1)[0]: f for f in os.listdir(SRC) if f.startswith('c-')}
focus = {'bossam': 0.45, 'gamjatang': 0.5, 'tteokgalbi': 0.55, 'kimbap': 0.5}
for key, f in sorted(classes.items()):
    im = cover(load(f), 4 / 3, cy=focus.get(key, 0.5))
    emit('class-' + key, im, [400, 800], q=72)

hero = load('hero-table.jpg')
emit('hero', cover(hero, 16 / 10), [640, 1280, 1920], q=62)
emit('hero-tall', cover(hero, 4 / 5, cx=0.42), [480, 800, 1200], q=64)
emit('ingredients', cover(load('c-authentic-kimchi-making.jpg'), 4 / 5, cx=0.45), [480, 960], q=72)
d = load('dancheong.jpg').crop((150, 190, 1840, 930))
emit('dancheong', cover(d, 21 / 9), [640, 1280, 1690], q=70)
emit('giftcard', load('giftcard.png'), [640, 1280], q=76)
emit('kay', load('kay.png'), [320, 640], q=80)
emit('hyoung', load('hyoung.png'), [320, 640], q=80)
emit('how-cook', cover(load('c-gamjatang.jpg'), 4 / 5), [480, 960], q=70)
emit('how-share', cover(hero, 4 / 5, cx=0.02), [480, 960], q=68)

# ---- logo mark (ink -> alpha) from the app-icon source
src = Image.open(os.path.join(SRC, 'logo-icon.png')).convert('RGBA')
white = Image.new('RGBA', src.size, (255, 255, 255, 255)); white.alpha_composite(src)
g = white.convert('L').crop((60, 60, 909, 600))            # house + 나눔, without frame/"Korean Cooking"
alpha = g.point(lambda v: 0 if v > 200 else min(255, int((200 - v) * 1.6)))
ImageDraw.Draw(alpha).rectangle((0, int(alpha.height * 0.8), int(alpha.width * 0.2), alpha.height), fill=0)  # stray seal fragment
bbox = alpha.getbbox(); alpha = alpha.crop(bbox)
def mark(colour, h):
    m = Image.new('RGBA', alpha.size, colour + (0,)); m.putalpha(alpha)
    w = round(alpha.width * h / alpha.height); return m.resize((w, h), Image.LANCZOS)
ink = (28, 22, 20)
m = mark(ink, 160); m.save(os.path.join(OUT, 'logo-mark.webp'), 'WEBP', quality=90, method=6, lossless=True)
m = mark((250, 246, 239), 160); m.save(os.path.join(OUT, 'logo-mark-light.webp'), 'WEBP', lossless=True, method=6)
manifest['logo-mark'] = [{'w': m.width, 'h': m.height, 'file': 'logo-mark.webp'}]

def icon(size, pad=0.16, radius=0.2, bg=(250, 246, 239), fg=ink):
    S = size * 4
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); dr = ImageDraw.Draw(im)
    dr.rounded_rectangle((0, 0, S - 1, S - 1), radius=int(S * radius), fill=bg + (255,))
    inner = int(S * (1 - 2 * pad)); mk = mark(fg, 400); mk.thumbnail((inner, inner), Image.LANCZOS)
    im.alpha_composite(mk, ((S - mk.width) // 2, (S - mk.height) // 2))
    return im.resize((size, size), Image.LANCZOS)
crimson = (158, 34, 32)
for s, fn in [(180, 'apple-touch-icon.png'), (192, 'icon-192.png'), (512, 'icon-512.png'), (32, 'favicon-32.png')]:
    im = icon(s, radius=0 if s == 180 else 0.2, pad=0.06 if s == 32 else 0.13)
    if s == 180:
        b = Image.new('RGB', im.size, (250, 246, 239)); b.paste(im, (0, 0), im); im = b
    im.save(os.path.join(ROOT, fn), optimize=True)
icon(512, pad=0.24, radius=0).save(os.path.join(ROOT, 'icon-maskable-512.png'), optimize=True)
icon(64, pad=0.1).save(os.path.join(ROOT, 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)])

# ---- social share image 1200x630
og = cover(hero, 1200 / 630).resize((1200, 630), Image.LANCZOS)
panel = Image.new('RGB', (470, 630), (250, 246, 239)); og.paste(panel, (0, 0))
lg = load('logo-square.jpg', bg=(255, 255, 255)).resize((390, 390), Image.LANCZOS)
lg = Image.eval(lg, lambda v: v)  # keep
mask = lg.convert('L').point(lambda v: 255 if v < 245 else 0)
og.paste(lg, (40, 120), mask)
og.save(os.path.join(OUT, 'og-image.jpg'), 'JPEG', quality=82, optimize=True, progressive=True)

json.dump(manifest, open(os.path.join(ROOT, 'tools', 'images.json'), 'w'), indent=1)
tot = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
print('files', len(os.listdir(OUT)), 'total KB', tot // 1024)
