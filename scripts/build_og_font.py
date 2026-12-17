# /// script
# requires-python = ">=3.12"
# dependencies = ["fonttools>=4.50", "brotli>=1.1"]
# ///
"""Build the .ttf copy of the C64 font used by social-card images.

Why this exists:
  * next/og (Satori) can't read woff2, which is what the site uses.
  * The font is a legacy "symbol" font: its only character map is
    Windows-Symbol (3,0), which puts glyphs at U+F020-U+F0FF instead of
    U+0020-U+00FF. Browsers special-case that; Satori doesn't, so text
    silently fell back to a default font.

This decompresses the woff2 and adds a standard Unicode (3,1) cmap that maps
U+0020-U+00FF to the same glyphs.

Run from the repo root:  uv run scripts/build_og_font.py
"""

from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._c_m_a_p import CmapSubtable

SOURCE = Path("src/app/fonts/Commodore-64-v6.3.woff2")
TARGET = Path("src/app/fonts/Commodore-64-v6.3.ttf")
SYMBOL_OFFSET = 0xF000  # Windows-Symbol fonts map byte b to U+F000 + b


def unicode_map_from_symbol(symbol_map: dict[int, str]) -> dict[int, str]:
    """Shift U+F0xx code points down to their U+00xx equivalents."""
    return {
        code - SYMBOL_OFFSET: glyph
        for code, glyph in symbol_map.items()
        if SYMBOL_OFFSET <= code <= SYMBOL_OFFSET + 0xFF
    }


def main() -> None:
    font = TTFont(SOURCE)
    font.flavor = None  # write plain TrueType, not woff2

    cmap = font["cmap"]
    symbol = cmap.getcmap(3, 0)
    if symbol is None:
        raise SystemExit(f"{SOURCE}: no Windows-Symbol cmap; nothing to fix")

    unicode_table = CmapSubtable.newSubtable(4)
    unicode_table.platformID, unicode_table.platEncID, unicode_table.language = 3, 1, 0
    unicode_table.cmap = unicode_map_from_symbol(symbol.cmap)
    cmap.tables = [t for t in cmap.tables if (t.platformID, t.platEncID) != (3, 1)]
    cmap.tables.append(unicode_table)

    font.save(TARGET)
    print(f"wrote {TARGET} with {len(unicode_table.cmap)} Unicode mappings")


if __name__ == "__main__":
    main()
