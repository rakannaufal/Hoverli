"""Build the local Hoverli UI font. Requires fonttools 4.62.1 and brotli 1.2.0."""

from pathlib import Path
from string import ascii_letters, digits
from xml.etree import ElementTree

from fontTools import subset
from fontTools.otlLib.builder import buildLookup, buildSingleSubstSubtable
from fontTools.pens.areaPen import AreaPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.svgLib.path import parse_path
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import otTables as ot

PUBLIC = Path(__file__).resolve().parents[2] / "public"
FONT = PUBLIC / "fonts"

# Original lettering in wordmark coordinates. Baseline 85, x-height 31,
# cap height 13. Positive advances include space for tight headline tracking.
# The last contours of multi-contour letters are counters, except the dots.
LETTERS = {
    "a": (600, "M2 39Q12 31 27 31Q51 31 51 53V85H36V79Q30 86 18 86Q0 86 0 70Q0 57 17 54L35 51Q34 44 25 44Q16 44 8 50ZM35 61L23 63Q16 64 16 69Q16 74 23 74Q35 74 35 61Z"),
    "b": (650, "M0 27Q0 18 9 16L16 14V37Q22 31 32 31C46 31 56 42 56 58S46 86 32 86Q21 86 15 79V85H0ZM16 59Q16 72 28 72Q40 72 40 59Q40 45 28 45Q16 45 16 59Z"),
    "c": (590, "M51 41L41 51Q36 45 29 45C12 45 12 72 29 72Q37 72 42 65L52 75Q44 86 28 86C-9 86 -9 31 28 31Q43 31 51 41Z"),
    "d": (650, "M40 27Q40 18 49 16L56 14V85H41V79Q35 86 24 86C10 86 0 75 0 59S10 31 24 31Q34 31 40 37ZM40 59Q40 45 28 45Q16 45 16 59Q16 72 28 72Q40 72 40 59Z"),
    "f": (395, "M6 85V46H0V33H6Q6 10 35 13V26Q22 24 22 33H34V46H22V85Z"),
    "g": (650, "M41 38V34L56 30V78Q56 105 27 105Q12 105 2 97L9 85Q18 92 27 92Q40 92 40 80V77Q34 83 24 83C10 83 0 72 0 57S10 31 24 31Q35 31 41 38ZM40 57Q40 45 28 45Q16 45 16 57Q16 69 28 69Q40 69 40 57Z"),
    "h": (610, "M0 27Q0 18 9 16L16 14V38Q22 31 33 31Q52 31 52 54V85H36V56Q36 45 27 45Q16 45 16 58V85H0Z"),
    "j": (275, "M8 36L24 32V85Q24 106 0 105V91Q8 92 8 84ZM8 22Q8 14 15 12L24 10V18Q24 25 17 27L8 30Z"),
    "k": (590, "M0 27Q0 18 9 16L16 14V53L30 37Q34 32 43 32H53L32 55L54 85H42Q35 85 31 79L21 65L16 71V85H0Z"),
    "m": (920, "M0 35L15 31V39Q21 31 31 31Q42 31 47 40Q54 31 65 31Q83 31 83 53V85H67V56Q67 45 59 45Q49 45 49 58V85H33V56Q33 45 25 45Q16 45 16 58V85H0Z"),
    "n": (610, "M0 35L15 31V39Q22 31 33 31Q52 31 52 54V85H36V56Q36 45 27 45Q16 45 16 58V85H0Z"),
    "p": (650, "M0 35L15 31V38Q21 31 32 31C46 31 56 42 56 58S46 86 32 86Q22 86 16 80V92Q16 101 7 103L0 105ZM16 59Q16 72 28 72Q40 72 40 59Q40 45 28 45Q16 45 16 59Z"),
    "q": (650, "M41 38V34L56 30V101L40 105V80Q34 86 24 86C10 86 0 75 0 59S10 31 24 31Q35 31 41 38ZM40 59Q40 45 28 45Q16 45 16 59Q16 72 28 72Q40 72 40 59Z"),
    "s": (535, "M1 78L8 68Q15 74 26 74Q32 74 32 70C32 63 1 68 1 48Q1 31 24 31Q37 31 46 38L39 48Q32 43 23 43Q17 43 17 47C17 54 48 49 48 69Q48 86 24 86Q10 86 1 78Z"),
    "t": (415, "M7 33V20L23 16V33H35V46H23V64Q23 75 35 71V84Q7 91 7 66V46H0V33Z"),
    "u": (610, "M0 35L16 31V61Q16 72 25 72Q36 72 36 59V35L52 31V85H37V78Q30 86 19 86Q0 86 0 63Z"),
    "w": (855, "M0 32H8Q15 32 17 39L24 64L34 32H47L57 64L64 39Q66 34 72 33L81 30L65 78Q63 85 54 85H50L40 56L31 85H16Z"),
    "x": (565, "M0 32H12Q18 32 21 37L28 47L38 32H55L37 58L56 85H44Q38 85 35 80L27 69L17 85H0L18 58Z"),
    "y": (580, "M0 32H8Q16 32 19 40L29 65L39 39Q41 34 47 33L57 30L33 90Q27 106 6 105V92Q15 93 20 84Z"),
    "z": (530, "M1 32H47V43L21 72H47V85H0V74L26 45H1Z"),
    "A": (728, "M0 85L24 23Q27 15 35 14L44 12L72 85H53L48 71H23L18 85ZM28 57H44L36 34Z"),
    "B": (667, "M0 14H31C57 14 64 37 49 48C67 56 62 85 33 85H0ZM17 28V43H29C42 43 42 28 29 28ZM17 56V71H31C45 71 45 56 31 56Z"),
    "C": (714, "M65 25L54 37Q47 28 37 28C10 28 10 71 37 71Q48 71 55 61L67 72Q56 86 36 86C-12 86 -12 13 36 13Q55 13 65 25Z"),
    "D": (745, "M0 14H28C79 14 79 85 28 85H0ZM17 29V70H27C56 70 56 29 27 29Z"),
    "E": (605, "M0 14H52V28H17V43L47 39V53L17 57V71H53V85H0Z"),
    "F": (580, "M0 14H52V29H17V45L46 41V56L17 60V73Q17 82 8 84L0 86Z"),
    "G": (776, "M66 25L55 36Q48 28 37 28C10 28 10 71 37 71Q52 71 54 58H36V44H71V49Q71 86 36 86C-12 86 -12 13 37 13Q55 13 66 25Z"),
    "I": (288, "M0 27Q0 18 9 16L17 14V73Q17 82 8 84L0 86Z"),
    "J": (530, "M14 61Q15 71 23 71Q31 71 31 61V27Q31 18 40 16L48 14V61Q48 86 23 86Q1 86 0 65Z"),
    "K": (670, "M0 27Q0 18 9 16L17 14V44L38 20Q43 14 50 14H64L35 45L66 85H52Q45 85 41 80L24 57L17 65V85H0Z"),
    "L": (547, "M0 27Q0 18 9 16L17 14V70H49V85H0Z"),
    "M": (884, "M0 85V17L17 13L40 51L62 14H79V85H62V43L44 72H35L17 43V85Z"),
    "N": (719, "M0 85V17L15 13L46 55V27Q46 18 55 16L63 14V85H49L17 43V85Z"),
    "O": (802, "M0 50C0 29 15 13 37 13S74 29 74 50S59 86 37 86S0 71 0 50ZM17 50C17 78 57 78 57 50S17 21 17 50Z"),
    "P": (650, "M0 14H30C68 14 68 63 30 63H17V73Q17 82 8 84L0 86ZM17 29V48H29C44 48 44 29 29 29Z"),
    "Q": (813, "M0 50C0 29 15 13 37 13S74 29 74 50Q74 65 64 75L75 87L59 91L52 83Q45 86 37 86C15 86 0 71 0 50ZM17 50Q17 73 42 71L33 61L48 57L53 63C75 26 17 13 17 50Z"),
    "R": (674, "M0 14H31C63 14 68 49 47 59L63 85H51Q43 85 39 78L30 63H17V85H0ZM17 29V48H29C44 48 44 29 29 29Z"),
    "S": (610, "M0 74L9 62Q19 71 31 71Q40 71 40 65C40 54 2 61 2 35Q2 13 29 13Q44 13 55 23L46 35Q37 28 28 28Q19 28 19 34C19 44 57 38 57 64Q57 86 29 86Q12 86 0 74Z"),
    "T": (600, "M0 14H59V29H38V73Q38 82 29 84L21 86V29H0Z"),
    "U": (705, "M0 18L17 14V55Q17 71 31 71Q45 71 45 55V18L62 14V55Q62 86 31 86Q0 86 0 55Z"),
    "V": (710, "M0 14H9Q17 14 20 22L36 64L52 22Q54 16 61 15L72 12L46 77Q43 85 34 85H27Z"),
    "W": (988, "M0 14H8Q17 14 19 22L30 60L43 14H56L70 60L81 22Q83 16 89 15L100 12L78 85H62L50 43L37 85H22Z"),
    "X": (673, "M0 14H12Q20 14 24 21L34 37L48 14H68L44 49L68 85H55Q47 85 43 78L33 62L19 85H0L23 49Z"),
    "Y": (653, "M0 14H12Q19 14 22 20L34 41L46 20Q49 15 56 14L68 12L42 56V85H25V56Z"),
    "Z": (622, "M1 14H58V26L23 70H58V85H0V73L35 29H1Z"),
}

FIGURES = [
    "M0 50C0 26 11 13 29 13S58 26 58 50S47 86 29 86S0 73 0 50ZM17 50C17 78 41 78 41 50S17 21 17 50Z",
    "M0 24L23 15L34 12V70H47V85H3V70H17V34L0 40Z",
    "M0 30Q7 13 27 13C51 13 62 35 44 53L25 71H53V85H1V73L30 44C41 33 28 18 12 39Z",
    "M2 14H52V26L35 43C61 45 61 86 27 86Q10 86 0 75L10 64C20 76 38 73 38 63Q38 54 16 57V46L33 28H2Z",
    "M0 58L31 19Q35 14 42 14H50V56H59V70H50V85H34V70H0ZM17 56H34V34Z",
    "M5 14H51V28H19L18 40C62 31 67 86 27 86Q10 86 0 75L10 64C21 76 37 73 37 62Q37 49 14 54L3 51Z",
    "M52 20L44 32C30 23 17 28 16 46C30 32 56 41 56 62Q56 86 29 86C9 86 0 71 0 51C0 16 27 4 52 20ZM17 62C17 76 40 76 40 62S17 48 17 62Z",
    "M0 14H54V27L31 77Q28 85 19 85H9L36 29H0Z",
    "M11 48C-7 37 3 13 28 13S63 37 45 48C65 57 58 86 28 86S-9 57 11 48ZM18 35C18 46 38 46 38 35S18 24 18 35ZM16 63C16 76 40 76 40 63S16 50 16 63Z",
    "M4 79L12 67C26 76 39 71 40 53C26 67 0 58 0 37Q0 13 27 13C47 13 56 28 56 48C56 83 29 95 4 79ZM39 37C39 23 16 23 16 37S39 51 39 37Z",
]


def alphabet():
    wordmark = ElementTree.parse(PUBLIC / "brand/hoverli.svg").getroot()[-1]
    paths = [path.attrib["d"] for path in wordmark]
    paths[-2:] = [paths[-2] + paths[-1]]
    brand = dict(zip("Hoverli", zip([700, 652, 613, 627, 410, 263, 263], paths, strict=True)))
    figures = {digit: (656, path) for digit, path in zip(digits, FIGURES, strict=True)}
    result = LETTERS | brand | figures
    assert set(result) == set(ascii_letters + digits)
    return result


def draw(char, advance, path):
    # SVG even-odd holes need opposite contour directions in TrueType.
    pen = TTGlyphPen(None)
    for index, data in enumerate(path.split("M")[1:]):
        contour = RecordingPen()
        parse_path("M" + data, contour)
        area = AreaPen()
        contour.replay(area)
        hole = index > 0 and char not in "ij"
        outline = Cu2QuPen(pen, 1, reverse_direction=(area.value > 0) == hole)
        contour.replay(TransformPen(outline, (10, 0, 0, -10, 0, 850)))
    glyph = pen.glyph()
    glyph.recalcBounds(None)
    # Leave at least 0.03 em between outlines after -0.04 em tracking.
    bounds = BoundsPen(None)
    glyph.draw(bounds, None)
    left, _, right, _ = bounds.bounds
    if char not in digits:
        advance = max(advance, round(right - left) + 70)
    offset = round((advance - left - right) / 2)
    glyph.coordinates.translate((offset, 0))
    glyph.recalcBounds(None)
    return glyph, advance


def add_display_set(font):
    cmap = font.getBestCmap()
    widths = font["HVAR"].table.AdvWidthMap.mapping
    substitutions = {}
    for char, (advance, path) in alphabet().items():
        base = cmap[ord(char)]
        name = base + ".lipat"
        glyph, advance = draw(char, advance, path)
        font["glyf"][name] = glyph
        font["hmtx"][name] = (advance, glyph.xMin)
        font["gvar"].variations[name] = []
        widths[name] = widths["zero.tf"]
        substitutions[base] = name
        if char in digits:
            substitutions[base + ".tf"] = name
    font.setGlyphOrder(font["glyf"].glyphOrder)
    table = font["GSUB"].table
    lookup = buildLookup([buildSingleSubstSubtable(substitutions)])
    feature = ot.FeatureRecord()
    feature.FeatureTag = "ss01"
    feature.Feature = ot.Feature()
    feature.Feature.FeatureParams = None
    feature.Feature.LookupListIndex = [len(table.LookupList.Lookup)]
    feature.Feature.LookupCount = 1
    table.LookupList.Lookup.append(lookup)
    table.LookupList.LookupCount += 1
    features = table.FeatureList.FeatureRecord
    features.append(feature)
    table.FeatureList.FeatureCount += 1
    for script in table.ScriptList.ScriptRecord:
        systems = [rec.LangSys for rec in script.Script.LangSysRecord]
        if script.Script.DefaultLangSys:
            systems.append(script.Script.DefaultLangSys)
        for system in systems:
            system.FeatureIndex.append(len(features) - 1)
            system.FeatureCount += 1


def build():
    font = TTFont(FONT / "plus-jakarta-sans-latin.woff2", recalcTimestamp=False)
    options = subset.Options()
    options.hinting = False
    options.layout_features = ["kern", "tnum", "liga", "locl", "ccmp"]
    options.name_IDs += [13, 14]
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(unicodes=list(font.getBestCmap()))
    subsetter.subset(font)
    add_display_set(font)
    for key, text in {
        1: "Hoverli Sans", 3: "1.000;HoverliSans-Regular", 4: "Hoverli Sans Regular",
        5: "Version 1.000", 6: "HoverliSans-Regular", 25: "HoverliSans",
        13: "Licensed under the SIL Open Font License, Version 1.1.",
    }.items():
        font["name"].setName(text, key, 3, 1, 0x409)
    font["head"].fontRevision = 1.0
    output = FONT / "hoverli-lipat.woff2"
    font.save(output)
    size = output.stat().st_size
    print(f"{output.name}: {size} bytes")
    assert size <= 28 * 1024


if __name__ == "__main__":
    build()
