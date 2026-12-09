#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Datafit 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (242, 243, 239)
CARD = (253, 254, 250)
INK = (23, 31, 33)
INK2 = (41, 51, 54)
MUT = (75, 85, 88)
FAINT = (88, 96, 90)
RULE = (213, 218, 210)
NAVY = (43, 79, 94)
SIGNAL = (43, 107, 106)
GREEN = (28, 92, 70)
TRACK = (226, 231, 224)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Datafit">\n'
    '<rect width="64" height="64" rx="13" fill="#2b4f5e"/>\n'
    '<rect x="13" y="14" width="38" height="36" rx="3" fill="none" stroke="#eef4f2" stroke-width="3"/>\n'
    '<path d="M13 25h38M25 14v36M13 36h38" stroke="#9fb9bf" stroke-width="2.4"/>\n'
    '<path d="M30 42l4 4 8-10" stroke="#e3c778" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>\n'
    '</svg>\n'
)


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=NAVY)
        d.rounded_rectangle([13 * s, 14 * s, 51 * s, 50 * s], radius=int(3 * s), outline=(238, 244, 242), width=max(1, int(3 * s)))
        d.line([13 * s, 25 * s, 51 * s, 25 * s], fill=(159, 185, 191), width=max(1, int(2.4 * s)))
        d.line([25 * s, 14 * s, 25 * s, 50 * s], fill=(159, 185, 191), width=max(1, int(2.4 * s)))
        d.line([13 * s, 36 * s, 51 * s, 36 * s], fill=(159, 185, 191), width=max(1, int(2.4 * s)))
        d.line([30 * s, 42 * s, 34 * s, 46 * s], fill=(227, 199, 120), width=max(1, int(4 * s)))
        d.line([34 * s, 46 * s, 42 * s, 36 * s], fill=(227, 199, 120), width=max(1, int(4 * s)))
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(233, 236, 231), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(233, 236, 231), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    d.rounded_rectangle([76, 64, 106, 98], radius=3, outline=(238, 244, 242), width=3)
    d.line([76, 75, 106, 75], fill=(159, 185, 191), width=3)
    d.line([89, 64, 89, 98], fill=(159, 185, 191), width=2)
    d.line([91, 88, 94, 92], fill=(227, 199, 120), width=3)
    d.line([94, 92, 102, 80], fill=(227, 199, 120), width=3)
    d.text((136, 50), "Datafit", font=serif_b(40), fill=INK)
    d.text((138, 106), "공공데이터 개방·품질 점검 · dataset readiness", font=sans(17), fill=MUT)

    d.text((64, 168), "이 데이터는", font=serif_b(52), fill=INK)
    d.text((64, 234), "쓸 수 있게 공개됐는가", font=serif_b(52), fill=INK)
    d.text((64, 330), "형식·인코딩·결측·메타데이터·갱신·이용허락을", font=sans(22), fill=INK2)
    d.text((64, 366), "여덟 신호로 판정하고, 어긋난 데이터셋을 짚습니다.", font=sans(22), fill=INK2)

    d.rounded_rectangle([742, 128, 1142, 512], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 152), "표본 · 한빛공원관리공단 2026년", font=sans_b(19), fill=INK)
    d.rounded_rectangle([770, 188, 846, 266], radius=12, fill=(233, 242, 241), outline=SIGNAL, width=2)
    d.text((794, 206), "C", font=serif_b(40), fill=SIGNAL)
    d.text((866, 196), "71.3", font=serif_b(50), fill=NAVY)
    d.text((1004, 224), "/ 100", font=mono(21), fill=FAINT)

    bars = [(1, 0.75, "bad"), (2, 0.83, "mid"), (3, 0.58, "bad"), (4, 0.75, "bad"),
            (5, 0.89, "ok"), (6, 0.66, "bad"), (7, 0.75, "bad"), (8, 0.83, "mid"),
            (9, 0.88, "ok"), (10, 0.95, "ok"), (11, 0.62, "bad")]
    y = 300
    for num, ratio, kind in bars:
        d.text((770, y - 1), f"{num:02d}", font=mono(13), fill=MUT)
        L, R = 806, 1108
        d.rounded_rectangle([L, y, R, y + 8], radius=4, fill=TRACK)
        col = SIGNAL if kind == "bad" else GREEN
        d.rounded_rectangle([L, y, L + int((R - L) * min(1, ratio)), y + 8], radius=4, fill=col)
        y += 17
    d.text((770, 484), "결측 9.3/16 · 갱신 9.3/14 · 지적 18건", font=sans(15), fill=MUT)
    d.text((64, 536), "changgi.github.io/datafit · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")
