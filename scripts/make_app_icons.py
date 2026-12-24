"""Home-screen icons of the installable app, built from the logo.

    python3 scripts/make_app_icons.py [output folder]     (default: public/icons)

- icon-*.png / apple-touch-icon.png: the logo as is (the system only rounds the corners).
- maskable-*.png: Android may crop to a circle of 80% of the width, so the logo is scaled down until every letter fits
  in that circle, and its four colours are extended to the edges.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SCALE = 0.74  # farthest letter corner is 0.54 of the logo's width from the centre: 0.54 * 0.74 = 0.40

logo = Image.open(ROOT / 'src/assets/logo.jpg').convert('RGB')
W = logo.width


def maskable(size: int) -> Image.Image:
    big = 1024
    img = Image.new('RGB', (big, big))
    draw = ImageDraw.Draw(img)
    half, near, far = big // 2, 5, W - 6
    draw.rectangle((0, 0, half, half), fill=logo.getpixel((near, near)))
    draw.rectangle((half, 0, big, half), fill=logo.getpixel((far, near)))
    draw.rectangle((0, half, half, big), fill=logo.getpixel((near, far)))
    draw.rectangle((half, half, big, big), fill=logo.getpixel((far, far)))
    inner = round(big * SCALE / 2) * 2
    img.paste(logo.resize((inner, inner), Image.LANCZOS), ((big - inner) // 2,) * 2)
    return img.resize((size, size), Image.LANCZOS)


if __name__ == '__main__':
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'public/icons'
    out.mkdir(parents=True, exist_ok=True)
    for s in (192, 512):
        logo.resize((s, s), Image.LANCZOS).save(out / f'icon-{s}x{s}.png', optimize=True)
        maskable(s).save(out / f'maskable-{s}x{s}.png', optimize=True)
    logo.resize((180, 180), Image.LANCZOS).save(out / 'apple-touch-icon.png', optimize=True)
