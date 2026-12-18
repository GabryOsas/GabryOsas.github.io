"""Draws "Scryvia" in every handwriting below and saves the shapes to assets/scryvia.json.

The page then shows them as SVG paths: one small file instead of 40 web fonts.
To add or remove a handwriting, edit FONTS (Google Fonts name: size tweak, so they all look
about the same size) and run, from the repository folder:

    pip install fonttools uharfbuzz brotli
    python tools/scryvia.py
"""
import io
import json
import re
import urllib.request
from pathlib import Path

import uharfbuzz as hb
from fontTools.pens.basePen import BasePen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

WORD = "Scryvia"
EM = 64              # units per em of the title: enough detail, short numbers
FONTS = {
    "Caveat": 1.2, "Dancing Script": 1.1, "Pacifico": 0.95, "Homemade Apple": 0.85, "Permanent Marker": 0.95,
    "Shadows Into Light": 1.15, "Indie Flower": 1.05, "Satisfy": 1.1, "Great Vibes": 1.25, "Sacramento": 1.35,
    "Kalam": 1, "Reenie Beanie": 1.35, "La Belle Aurore": 1.05, "Nothing You Could Do": 0.95, "Cedarville Cursive": 1,
    "Mrs Saint Delafield": 1.4, "Rock Salt": 0.8, "Zeyada": 1.3, "Allura": 1.25, "Parisienne": 1.1,
    "Yellowtail": 1.1, "Kaushan Script": 1, "Marck Script": 1.1, "Playfair Display": 1, "UnifrakturMaguntia": 1.05,
    "Special Elite": 1, "Press Start 2P": 0.62, "Monoton": 0.85, "Cinzel": 0.95, "Lobster": 1.05,
    "Abril Fatface": 1, "Bodoni Moda": 1, "VT323": 1.3, "Silkscreen": 0.9, "Major Mono Display": 0.8,
    "Fraunces": 1, "Pinyon Script": 1.1, "Italianno": 1.4, "Meddon": 0.8, "Herr Von Muellerhoff": 1.4,
}


class ShortPen(BasePen):
    """SVG path with whole-number coordinates and relative commands: as short as it gets."""

    def __init__(self, glyphs):
        super().__init__(glyphs)
        self.out, self.cur, self.start, self.last = [], (0, 0), (0, 0), None

    def _cmd(self, c, points):
        points = [(round(x), round(y)) for x, y in points]
        nums, (x0, y0) = "", self.cur
        for x, y in points:
            for v in (x - x0, y - y0):
                nums += str(v) if not nums or v < 0 else " " + str(v)
        self.cur = points[-1]
        if c == self.last and c != "m":
            self.out.append(nums if nums.startswith("-") else " " + nums)
        else:
            self.out.append(c + nums)
        self.last = c

    def _moveTo(self, p):
        self._cmd("m", [p])
        self.start = self.cur

    def _lineTo(self, p):
        if (round(p[0]), round(p[1])) != self.cur:
            self._cmd("l", [p])

    def _qCurveToOne(self, a, b):
        self._cmd("q", [a, b])

    def _curveToOne(self, a, b, c):
        self._cmd("c", [a, b, c])

    def _closePath(self):
        self.out.append("z")
        self.cur, self.last = self.start, "z"


def fetch(url):
    agent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36"
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": agent})).read()


def main():
    families = "&".join("family=" + f.replace(" ", "+") for f in FONTS)
    css = fetch(f"https://fonts.googleapis.com/css2?{families}&text={WORD}").decode()
    files = dict(re.findall(r"font-family: '([^']+)';.*?url\(([^)]+)\)", css, re.S))
    shapes = []
    for family, size in FONTS.items():
        font = TTFont(io.BytesIO(fetch(files[family])))
        font.flavor = None                                  # HarfBuzz reads TrueType, not woff2
        raw = io.BytesIO()
        font.save(raw)
        font = TTFont(io.BytesIO(raw.getvalue()))
        shaper = hb.Font(hb.Face(raw.getvalue()))
        buf = hb.Buffer()
        buf.add_str(WORD)
        buf.guess_segment_properties()
        hb.shape(shaper, buf, {})                           # joins and kerning as the font wants them

        k = EM * size * 1.12 / font["head"].unitsPerEm
        glyphs, order = font.getGlyphSet(), font.getGlyphOrder()
        pen, box, x = ShortPen(glyphs), BoundsPen(glyphs), 0
        for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
            move = (k, 0, 0, -k, (x + pos.x_offset) * k, -pos.y_offset * k)
            for p in (pen, box):
                glyphs[order[info.codepoint]].draw(TransformPen(p, move))
            x += pos.x_advance
        x0, y0, x1, y1 = box.bounds
        shapes.append([round(x0) - 2, round(y0) - 2, round(x1 - x0) + 4, round(y1 - y0) + 4, "".join(pen.out)])

    out = Path(__file__).resolve().parent.parent / "assets" / "scryvia.json"
    out.write_text(json.dumps(shapes, separators=(",", ":")))
    print(f"{len(shapes)} handwritings, {out.stat().st_size // 1024} KB → {out}")


if __name__ == "__main__":
    main()
