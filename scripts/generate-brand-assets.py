#!/usr/bin/env python3
"""Generate favicon, apple touch icon, and Open Graph image."""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"

BG = (250, 249, 246)
INK = (20, 20, 19)
MUTED = (92, 90, 84)
ACCENT = (44, 74, 62)
RULE = (228, 224, 214)

SERIF = "/usr/share/fonts/truetype/noto/NotoSerif-Regular.ttf"
SERIF_ITALIC = "/usr/share/fonts/truetype/noto/NotoSerif-Italic.ttf"
SANS = "/usr/share/fonts/truetype/macos/Inter-Regular.ttf"
MONO = "/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Regular.ttf"


MAC_FONTS = Path("/System/Library/Fonts/Supplemental")
if not Path(SERIF).exists() and MAC_FONTS.exists():
    SERIF = str(MAC_FONTS / "Georgia.ttf")
    SERIF_ITALIC = str(MAC_FONTS / "Georgia Italic.ttf")
    SANS = str(MAC_FONTS / "Arial.ttf")
    MONO = str(MAC_FONTS / "Courier New.ttf")


def font(path: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, size)


def make_icon(size: int, path: Path) -> None:
    img = Image.new("RGB", (size, size), BG)
    draw = ImageDraw.Draw(img)
    inset = max(2, size // 18)
    draw.rectangle((inset, inset, size - inset - 1, size - inset - 1), outline=ACCENT, width=max(1, size // 42))
    face = font(SERIF, int(size * 0.34))
    text = "TM"
    bbox = draw.textbbox((0, 0), text, font=face)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    draw.text(((size - tw) / 2 - bbox[0], (size - th) / 2 - bbox[1] - size * 0.02), text, font=face, fill=INK)
    img.save(path)


def make_og() -> None:
    w, h = 1200, 630
    img = Image.new("RGB", (w, h), BG)
    draw = ImageDraw.Draw(img)
    draw.rectangle((48, 48, w - 49, h - 49), outline=RULE, width=1)
    draw.rectangle((48, 48, 56, h - 49), fill=ACCENT)

    kicker = font(MONO, 22)
    name = font(SERIF, 78)
    headline = font(SERIF_ITALIC, 30)
    body = font(SANS, 26)

    draw.text((96, 150), "ATLANTA, GA", font=kicker, fill=MUTED)
    draw.text((96, 200), "Tobé Madu", font=name, fill=INK)
    draw.text((96, 310), "Healthcare Analytics  ·  Artificial Intelligence  ·  Digital Assets", font=headline, fill=MUTED)
    draw.line((96, 380, 520, 380), fill=RULE, width=1)
    draw.text((96, 410), "Essays, interactive projects and wound care research.", font=body, fill=INK)
    img.save(PUBLIC / "og.png", optimize=True)


def main() -> None:
    PUBLIC.mkdir(exist_ok=True)
    make_icon(32, PUBLIC / "favicon-32.png")
    make_icon(180, PUBLIC / "apple-touch-icon.png")
    make_og()

    ico = Image.open(PUBLIC / "favicon-32.png")
    ico.save(PUBLIC / "favicon.ico", sizes=[(32, 32)])


if __name__ == "__main__":
    main()
