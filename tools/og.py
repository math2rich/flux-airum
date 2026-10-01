"""Génère les images de partage (1200x630), les icônes et la miniature de la photo.

Usage : python tools/og.py   (après node tools/build.mjs, qui écrit tools/og-pages.json)
Nécessite Pillow.
"""
import json
import os

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(ROOT, 'tools', 'fonts')
PAPER, INK, INK2, LINE = '#FAF8F4', '#1B222C', '#4A525D', '#DCD5C8'
BRAND, ACCENT, ACCENT_DARK = '#1F3A5A', '#C2410C', '#9A3412'

# Le « F » de Fluxairum, dans un carré de 32 unités.
MARK = [
    (ACCENT, [(5.5, 3), (26.5, 3), (22.9, 10), (5.5, 10)]),
    (BRAND, [(5.5, 10), (12.7, 10), (12.7, 23.6), (5.5, 29.5)]),
    (BRAND, [(12.7, 14.2), (18.9, 14.2), (22, 19.8), (12.7, 19.8)]),
]


def font(weight, size):
    name = {'regular': 'Barlow-Regular.ttf', 'semibold': 'Barlow-SemiBold.ttf', 'bold': 'Barlow-Bold.ttf'}[weight]
    return ImageFont.truetype(os.path.join(FONTS, name), size)


def draw_mark(draw, x, y, size):
    k = size / 32
    for color, pts in MARK:
        draw.polygon([(x + px * k, y + py * k) for px, py in pts], fill=color)


def wrap(draw, text, fnt, width):
    words, lines, line = text.split(), [], ''
    for w in words:
        test = f'{line} {w}'.strip()
        if draw.textlength(test, font=fnt) <= width:
            line = test
        else:
            lines.append(line)
            line = w
    lines.append(line)
    return lines


def og_image(path, title, kicker):
    scale = 2  # dessin en 2x puis réduction, pour un texte net
    W, H = 1200 * scale, 630 * scale
    img = Image.new('RGB', (W, H), PAPER)
    d = ImageDraw.Draw(img)
    m = 80 * scale
    draw_mark(d, m - 8 * scale, 62 * scale, 64 * scale)
    d.text((m + 62 * scale, 70 * scale), 'Fluxairum', font=font('bold', 46 * scale), fill=INK)
    d.text((m, 190 * scale), kicker, font=font('semibold', 32 * scale), fill=ACCENT_DARK)
    for size in (70, 64, 58, 52, 46):
        f = font('bold', size * scale)
        lines = wrap(d, title, f, W - 2 * m)
        if len(lines) <= 3:
            break
    y = 240 * scale
    for ln in lines:
        d.text((m, y), ln, font=f, fill=INK)
        y += int(size * 1.12 * scale)
    d.line([(m, 520 * scale), (W - m, 520 * scale)], fill=LINE, width=2 * scale)
    d.text((m, 545 * scale), 'Saint-Étienne · Loire · partout en France', font=font('regular', 28 * scale), fill=INK2)
    url = 'www.fluxairum.com'
    f_url = font('semibold', 28 * scale)
    d.text((W - m - d.textlength(url, font=f_url), 545 * scale), url, font=f_url, fill=BRAND)
    d.rectangle([(0, H - 14 * scale), (W, H)], fill=ACCENT)
    img = img.resize((1200, 630), Image.LANCZOS)
    img = img.quantize(colors=96, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path, optimize=True)


def icon(size, background=True):
    scale = 4
    S = size * scale
    img = Image.new('RGBA', (S, S), PAPER if background else (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    pad = S * (0.12 if background else 0.02)
    draw_mark(d, pad, pad - S * 0.01, S - 2 * pad)
    return img.resize((size, size), Image.LANCZOS)


def main():
    pages = json.load(open(os.path.join(ROOT, 'tools', 'og-pages.json'), encoding='utf-8'))
    for p in pages:
        og_image(os.path.join(ROOT, p['file']), p['title'], p['kicker'])
    og_image(os.path.join(ROOT, 'assets', 'img', 'og-image.png'), 'Automatisation pour les entreprises du bâtiment', 'Fluxairum')

    icons = os.path.join(ROOT, 'assets', 'icons')
    icon(180).convert('RGB').save(os.path.join(ROOT, 'apple-touch-icon.png'), optimize=True)
    for s in (96, 192, 512):
        icon(s).save(os.path.join(icons, f'icon-{s}.png' if s != 96 else 'favicon-96x96.png'), optimize=True)
    for s in (16, 32):
        icon(s).save(os.path.join(icons, f'favicon-{s}x{s}.png'), optimize=True)
    icon(48).save(os.path.join(ROOT, 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)])
    paths = ''.join(
        f'<path fill="{c}" d="M{" L".join(f"{x:g} {y:g}" for x, y in pts)}Z"/>' for c, pts in MARK
    )
    with open(os.path.join(icons, 'icon.svg'), 'w', encoding='utf-8') as f:
        f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="{PAPER}"/>{paths}</svg>\n')

    photo = Image.open(os.path.join(ROOT, 'assets', 'img', 'mathys.webp'))
    photo.convert('RGB').resize((192, 192), Image.LANCZOS).save(os.path.join(ROOT, 'assets', 'img', 'mathys-192.webp'), quality=82, method=6)
    print(f'{len(pages)} images de partage, icônes et miniature générées.')


if __name__ == '__main__':
    main()
