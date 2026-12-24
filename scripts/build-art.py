#!/usr/bin/env python3
"""Build production vectors, editorial plates, social masters, and 1x optical proofs.
Requires Python 3, fontTools, Pillow, and either resvg-py or Inkscape.
"""
from pathlib import Path
import base64
import hashlib
import html
import io
import json
import math
import os
import shutil
import subprocess

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont, ImageOps

try:
    import resvg_py
except ImportError:
    resvg_py = None

ROOT = Path(__file__).resolve().parents[1]
A = ROOT / 'assets'
L = A / 'logos'
S = A / 'social'
P = A / 'plates'
ART = A / 'artwork'

R = json.loads((A / 'production-rules.json').read_text())
V = R['version']

LIGHT = '#F7F6F4'
WHITE = '#FFFFFF'
INK = '#0F0F13'
SLATE = '#34373E'
MUTED = '#4A4E57'
SILVER = '#BAC2D0'
VOID = '#08090C'
TECH = '#111317'
PANEL = '#1A1D24'
EMBER = '#EF4F24'
HOT = '#FF5E2B'
ACCENT = '#B8320E'
LINE = '#DDD9D0'

CIRCLE = R['avatar']['circle']
GH = R['avatar']['github']
APP = R['avatar']['app']

FONTDIR = Path(os.environ.get('PYRO_FONT_DIR', '/usr/share/fonts/truetype/artifacts'))
REG = Path(os.environ.get('PYRO_DISPLAY_REG', str(FONTDIR / 'space-grotesk/SpaceGrotesk_400Regular.ttf')))
BOLD = Path(os.environ.get('PYRO_DISPLAY_BOLD', str(FONTDIR / 'space-grotesk/SpaceGrotesk_700Bold.ttf')))
BODY = Path(os.environ.get('PYRO_BODY_REG', str(FONTDIR / 'inter/Inter_400Regular.ttf')))
FONT = {k: TTFont(v) for k, v in [('reg', REG), ('bold', BOLD), ('body', BODY)]}

def F(n):
    return f'{n:.4f}'.rstrip('0').rstrip('.') or '0'

def e(s):
    return html.escape(str(s), quote=True)

def group(x, y, k, inner):
    return f'<g transform="translate({F(x)} {F(y)}) scale({F(k)})">{inner}</g>'

def svg(w, h, body, title, desc=''):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" '
        f'viewBox="0 0 {w} {h}" role="img"><title>{e(title)}</title>'
        f'<desc>{e(desc or title)}</desc>\n{body}\n</svg>\n'
    )

def write(path, s):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(s)

def rect(x, y, w, h, c, stroke=None, sw=1, rx=0):
    return (
        f'<rect x="{F(x)}" y="{F(y)}" width="{F(w)}" height="{F(h)}" fill="{c}"'
        + (f' stroke="{stroke}" stroke-width="{sw}"' if stroke else '')
        + (f' rx="{rx}"' if rx else '')
        + '/>'
    )

def line(x1, y1, x2, y2, c, w=1):
    return f'<path d="M{F(x1)} {F(y1)}L{F(x2)} {F(y2)}" fill="none" stroke="{c}" stroke-width="{w}"/>'

def polygon(pts, fill, stroke=None, w=1):
    coords = ' '.join(f'{F(x)},{F(y)}' for x, y in pts)
    return f'<polygon points="{coords}" fill="{fill}"' + (f' stroke="{stroke}" stroke-width="{w}"' if stroke else '') + '/>'

def circle(x, y, r, fill, stroke=None, w=1):
    return f'<circle cx="{F(x)}" cy="{F(y)}" r="{F(r)}" fill="{fill}"' + (f' stroke="{stroke}" stroke-width="{w}"' if stroke else '') + '/>'

def text(x, y, s, size=24, c=INK, kind='body', weight=400, tracking=0, anchor='start'):
    family = {
        'body': 'Inter, Arial, sans-serif',
        'display': 'Space Grotesk, Arial, sans-serif',
        'mono': 'JetBrains Mono, monospace',
    }[kind]
    return (
        f'<text x="{F(x)}" y="{F(y)}" fill="{c}" font-family="{family}" '
        f'font-size="{size}" font-weight="{weight}" letter-spacing="{tracking}" '
        f'text-anchor="{anchor}">{e(s)}</text>'
    )

def _glyph_run(s, face='reg', tracking=0.12):
    font = FONT[face]
    gs = font.getGlyphSet()
    cmap = font.getBestCmap()
    em = font['head'].unitsPerEm
    seq = []
    cur = 0
    lo, hi = math.inf, -math.inf
    ylo, yhi = math.inf, -math.inf
    for ch in s:
        g = cmap[ord(ch)]
        pen = SVGPathPen(gs)
        gs[g].draw(pen)
        bpen = BoundsPen(gs)
        gs[g].draw(bpen)
        if bpen.bounds:
            a, b, c, d = bpen.bounds
            lo = min(lo, cur + a)
            hi = max(hi, cur + c)
            ylo = min(ylo, b)
            yhi = max(yhi, d)
            seq.append((cur, pen.getCommands()))
        cur += font['hmtx'][g][0] + tracking * em
    return seq, lo, hi, ylo, yhi

def outline(s, x, baseline, width, fill, face='reg', tracking=0.12):
    seq, lo, hi, ylo, yhi = _glyph_run(s, face, tracking)
    k = width / (hi - lo)
    paths = ''.join(f'<path d="{p}" transform="translate({F(q)} 0)"/>' for q, p in seq)
    artwork = (
        f'<g aria-label="{e(s)}" fill="{fill}" '
        f'transform="translate({F(x - lo * k)} {F(baseline)}) scale({F(k)} {F(-k)})">{paths}</g>'
    )
    return artwork, (width, (yhi - ylo) * k)

def outline_cap(s, x, baseline, cap_height, fill, face='reg', tracking=0.12):
    """Outline text at a consistent optical cap height so short and long labels share scale."""
    seq, lo, hi, ylo, yhi = _glyph_run(s, face, tracking)
    k = cap_height / (yhi - ylo)
    paths = ''.join(f'<path d="{p}" transform="translate({F(q)} 0)"/>' for q, p in seq)
    artwork = (
        f'<g aria-label="{e(s)}" fill="{fill}" '
        f'transform="translate({F(x - lo * k)} {F(baseline)}) scale({F(k)} {F(-k)})">{paths}</g>'
    )
    return artwork, ((hi - lo) * k, cap_height)

def inside(path):
    s = path.read_text()
    return s[s.index('>') + 1:s.rindex('</svg>')].strip()

def symbol(dark=False):
    tone = 'darkvoid' if dark else 'positive'
    return inside(L / 'symbols' / f'pyroswift_symbol_standalone_{tone}_RGB.svg')

bounds = R['symbolVisibleBounds']
X0, Y0, X1, Y1 = bounds
SW = X1 - X0
SH = Y1 - Y0

def placed_mark(x, y, h, dark=False):
    k = h / SH
    return group(x - X0 * k, y - Y0 * k, k, symbol(dark))

def centered_mark(cx, cy, h, dark=False):
    return placed_mark(cx - SW * h / SH / 2, cy - h / 2, h, dark)

def micro_blocks(dark=False):
    """Faithful 7-plane optical micro reduction derived from the canonical 760x825 swift contour.
    Preserves the crown, beak, neck notch, wing sweep, and forked tail down to 16px.
    """
    if dark:
        mid, deep, ridge, ember = '#5B6478', '#2F3645', '#7B859A', HOT
    else:
        mid, deep, ridge, ember = '#34373E', '#0F0F13', '#525660', EMBER
    polys = [
        ([(4.4, 6.1), (37, 19.9), (32, 2), (47.9, 20.7), (46.7, 28.8), (53.2, 27.6),
          (56.8, 30.9), (59.6, 32.7), (54.1, 33.9), (46.4, 42.6), (31, 47.1),
          (18.1, 62), (24.7, 48.6), (6, 57.3), (31, 38.6), (25.2, 27.1)], deep),
        ([(32, 2), (47.9, 20.7), (46.7, 28.8), (39.8, 24.2), (35, 18.7)], mid),
        ([(4.4, 6.1), (27.6, 25.5), (31, 38.6), (24.2, 27.8)], ember),
        ([(4.4, 6.1), (37, 19.9), (31, 38.6), (26.8, 26.1)], deep),
        ([(37, 19.9), (47.1, 36.6), (31, 38.6)], ridge),
        ([(43.2, 29.7), (46.7, 28.8), (53.2, 27.6), (56.8, 30.9), (59.6, 32.7),
          (54.1, 33.9), (47.1, 36.6)], mid),
        ([(59.6, 32.7), (54.1, 33.9), (46.8, 43.2), (31, 47.6), (18.1, 62),
          (27.8, 46.6), (45.2, 40.4), (53.5, 32.5)], ember),
        ([(31, 38.6), (47.1, 36.6), (55.2, 32.2), (45.2, 40.4), (30.8, 46.4),
          (18.1, 62), (24.7, 48.6), (6, 57.3)], deep),
    ]
    return ''.join(polygon(pts, col) for pts, col in polys)

# 1. Micro symbols and adaptive favicon
for dark in [False, True]:
    name = 'pyroswift_symbol_micro_16px-32px' + ('_darkvoid' if dark else '') + '_RGB.svg'
    mode_label = 'dark' if dark else 'light'
    write(
        L / 'symbols' / name,
        svg(64, 64, micro_blocks(dark), f'PyroSwift micro mark ({mode_label})',
            'Seven-plane optical reduction sized for 16 to 31 CSS pixels.')
    )

adaptive = (
    '<style>.light{display:inline}.dark{display:none}'
    '@media(prefers-color-scheme:dark){.light{display:none}.dark{display:inline}}</style>'
    '<g class="light">' + micro_blocks(False) + '</g>'
    '<g class="dark">' + micro_blocks(True) + '</g>'
)
write(
    L / 'symbols' / 'pyroswift_favicon_adaptive_light-dark.svg',
    svg(64, 64, adaptive, 'PyroSwift adaptive favicon')
)

# 2. Outlined lockups and division masters
metrics = {}
for dark in [False, True]:
    tone = 'darkvoid' if dark else 'positive'
    ink = LIGHT if dark else INK
    for layout, w, h, mx, my, mh, tx, baseline, tw, track, face, minw in [
        ('horizontal', 1460, 470, 64, 58, 354, 474, 286, 920, 0.12, 'reg', 240),
        ('horizontal-nav', 900, 224, 35, 32, 160, 224, 149, 640, 0.055, 'bold', 160),
        ('vertical-compact', 720, 800, 150, 54, 456, 60, 723, 600, 0.105, 'reg', 160),
        ('vertical-gallery', 1100, 1240, 190, 68, 784, 280, 1133, 540, 0.24, 'reg', 240),
    ]:
        word, (ww, cap) = outline('PYROSWIFT', tx, baseline, tw, ink, face, track)
        content = placed_mark(mx, my, mh, dark) + word
        name = f'pyroswift_lockup_{layout}_{tone}_RGB.svg'
        write(
            L / 'lockups' / name,
            svg(w, h, content, f'PyroSwift Studio {layout} lockup ({tone})',
                'Outlined wordmark paired with the canonical swift symbol.')
        )
        metrics[name] = {
            'width': w,
            'height': h,
            'wordInkHeight': round(cap, 3),
            'minWidthPx': minw,
            'inkAtMinimumPx': round(cap * minw / w, 3),
        }
    # Division lockups: lock consistent 38px cap height across DESIGN, TECH, and GAMING
    for div, label in [('design', 'DESIGN'), ('tech', 'TECH'), ('gaming', 'GAMING')]:
        if dark != (div != 'design'):
            continue
        wm, _ = outline('PYROSWIFT', 474, 248, 850, ink, 'reg', 0.12)
        role, _ = outline_cap(label, 474, 344, 38, HOT if dark else ACCENT, 'bold', 0.16)
        write(
            L / 'lockups' / f'pyroswift_division_{div}_horizontal_RGB.svg',
            svg(1460, 470,
                placed_mark(64, 58, 354, dark) + wm + line(474, 282, 1318, 282, '#46505F' if dark else LINE, 2) + role,
                f'PyroSwift Studio: {label}')
        )

# Co-branding guide
wm, _ = outline('PYROSWIFT', 380, 242, 600, LIGHT, 'reg', 0.12)
pm, _ = outline_cap('PARTNER MARK', 1240, 224, 24, SILVER, 'bold', 0.14)
write(
    L / 'lockups' / 'pyroswift_cobranding_partner_lockup_spec.svg',
    svg(1740, 430,
        rect(0, 0, 1740, 430, TECH)
        + placed_mark(50, 58, 310, True)
        + wm
        + line(1060, 98, 1060, 332, '#707987', 2)
        + rect(1140, 126, 490, 178, 'none', '#707987', 2)
        + pm
        + text(1385, 268, 'Balance optical weight across the divider.', 15, SILVER, 'body', 400, 0, 'middle'),
        'PyroSwift co-branding lockup guide',
        'Keep a neutral divider and matched optical weight beside a partner mark.')
)

# 3. Social avatars (all 1024px avatars use the canonical 18-facet swift; 64px bot uses micro)
def avatar_body(mode, rules, dark=True, theme='dark', masked=False):
    bg = LIGHT if not dark else '#11151D'
    ring = '#DDD9D0' if not dark else '#3E4759'
    if theme == 'ember':
        bg = EMBER
        ring = '#B8320E'
    cx = 1024 * (0.5 + rules['offsetX'])
    cy = 1024 * (0.5 + rules['offsetY'])
    h = 1024 * rules['visibleHeight']
    if mode == 'circle':
        content = rect(0, 0, 1024, 1024, bg) + circle(512, 512, 493, 'none', ring, 1024 * rules['ringWidth'])
        if theme == 'ember':
            mono = inside(L / 'symbols' / 'pyroswift_symbol_standalone_mono-obsidian_RGB.svg')
            content += group(cx - SW * h / SH / 2 - X0 * h / SH, cy - h / 2 - Y0 * h / SH, h / SH, mono)
        else:
            content += centered_mark(cx, cy, h, dark)
        if masked:
            return (
                '<defs><clipPath id="mask"><circle cx="512" cy="512" r="512"/></clipPath></defs>'
                '<g clip-path="url(#mask)">' + content + '</g>'
            )
        return content
    return rect(0, 0, 1024, 1024, bg, rx=123 if masked else 0) + centered_mark(cx, cy, h, dark)

avatars = [
    ('pyroswift_avatar_xcom_upload_master_1024', 'circle', CIRCLE, True, 'dark', False),
    ('pyroswift_avatar_xcom_circle_obsidian_primary', 'circle', CIRCLE, True, 'dark', True),
    ('pyroswift_avatar_xcom_circle_alabaster_design', 'circle', CIRCLE, False, 'light', True),
    ('pyroswift_avatar_xcom_circle_ember_launch', 'circle', CIRCLE, True, 'ember', True),
    ('pyroswift_avatar_github_org_upload_master_1024', 'square', GH, True, 'dark', False),
    ('pyroswift_avatar_github_org_rounded_slate', 'square', GH, True, 'dark', True),
    ('pyroswift_avatar_linkedin_square_alabaster_1024', 'square', GH, False, 'light', False),
    ('pyroswift_avatar_app_steam_borderless_master_1024', 'square', APP, True, 'dark', False),
]
for stem, mode, rules, dark, theme, mask in avatars:
    write(
        S / 'avatars' / (stem + '.svg'),
        svg(1024, 1024, avatar_body(mode, rules, dark, theme, mask),
            'PyroSwift ' + stem.replace('pyroswift_avatar_', '').replace('_', ' '))
    )

write(
    S / 'avatars' / 'pyroswift_avatar_github_bot_micro_64px.svg',
    svg(64, 64, rect(0, 0, 64, 64, TECH, rx=8) + group(6, 6, 0.8125, micro_blocks(True)),
        'PyroSwift GitHub bot 64px micro badge')
)

# 4. Social headers: full 1500x500 AND center 1120x500 (x=190..1310) both keep wordmark + swift intact
word, _ = outline('PYROSWIFT', 268, 270, 540, LIGHT, 'reg', 0.12)
kicker_x, _ = outline_cap('PYROSWIFT STUDIO', 270, 166, 15, SILVER, 'bold', 0.16)
sub_x, _ = outline_cap('DESIGN     TECH     GAMING', 270, 332, 15, SILVER, 'reg', 0.14)
header = (
    rect(0, 0, 1500, 500, VOID)
    + polygon([(912, 0), (1500, 0), (1500, 500), (1054, 500), (938, 210)], '#161A23')
    + polygon([(912, 0), (1500, 0), (1320, 172), (938, 210)], '#202632')
    + line(942, 446, 1500, 304, HOT, 4)
    + centered_mark(1108, 248, 216, True)
    + word
    + kicker_x
    + sub_x
)
write(
    S / 'banners' / 'pyroswift_banner_xcom_header_1500x500.svg',
    svg(1500, 500, header, 'PyroSwift Studio profile banner',
        'Wordmark and full swift positioned inside the 1120x500 center crop.')
)

og = (
    rect(0, 0, 1280, 640, TECH)
    + polygon([(904, 0), (1280, 0), (1280, 640), (1060, 640), (904, 386)], '#1A1D24')
    + line(904, 539, 1280, 461, HOT, 4)
    + centered_mark(1080, 307, 286, True)
)
for s_txt, x, y, w, c, face, tr in [
    ('PYROSWIFT', 88, 165, 430, LIGHT, 'reg', 0.12),
    ('FORM.', 88, 295, 275, LIGHT, 'bold', 0),
    ('SYSTEMS.', 88, 389, 436, LIGHT, 'bold', 0),
    ('WORLDS.', 88, 483, 430, LIGHT, 'bold', 0),
    ('BRAND VISUAL IDENTITY  V2.1', 90, 566, 360, SILVER, 'reg', 0.08),
]:
    g, _ = outline(s_txt, x, y, w, c, face, tr)
    og += g
write(
    S / 'banners' / 'pyroswift_banner_github_opengraph_1280x640.svg',
    svg(1280, 640, og, 'PyroSwift Studio: Form. Systems. Worlds.',
        'OpenGraph social card for the PyroSwift brand visual identity kit.')
)

# SVG renderer: prefers resvg-py (fast, zero external daemon, exact font_dirs) with Inkscape fallback
def render(p, w=None, h=None, out=None):
    if resvg_py is not None:
        kwargs = {'svg_path': str(p)}
        if w:
            kwargs['width'] = int(w)
        if h:
            kwargs['height'] = int(h)
        if FONTDIR.exists():
            kwargs['font_dirs'] = [str(FONTDIR)]
        raw = resvg_py.svg_to_bytes(**kwargs)
        im = Image.open(io.BytesIO(raw)).convert('RGBA')
        if out:
            im.save(out, optimize=True)
        return im
    if shutil.which('inkscape'):
        cmd = ['inkscape', str(p), '--export-type=png', '--export-filename=' + str(out or '-')]
        if w:
            cmd += ['--export-width=' + str(w)]
        if h:
            cmd += ['--export-height=' + str(h)]
        r = subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        return Image.open(out if out else io.BytesIO(r.stdout)).convert('RGBA')
    raise RuntimeError('Install resvg-py or Inkscape to rasterize SVGs.')

def export(p, out, w=None):
    im = render(p, w)
    im.save(out, optimize=True)

for stem, *_ in avatars:
    export(S / 'avatars' / (stem + '.svg'), S / 'avatars' / (stem + '.png'), 1024)
for p in (S / 'banners').glob('*.svg'):
    export(p, p.with_suffix('.png'))

# Raster logos synced with outlined gallery SVG
export(L / 'symbols' / 'pyroswift_symbol_standalone_positive_RGB.svg', L / 'raster' / 'pyroswift_symbol_transparent.png', 800)
export(L / 'lockups' / 'pyroswift_lockup_vertical-gallery_positive_RGB.svg', L / 'raster' / 'pyroswift_lockup_vertical_transparent.png', 1100)
for name, tone, bg, sz in [
    ('pyroswift_logo_master_gallery', 'positive', LIGHT, (2720, 1530)),
    ('pyroswift_logo_dark_void', 'darkvoid', VOID, (1600, 1200)),
]:
    im = render(L / 'lockups' / f'pyroswift_lockup_vertical-gallery_{tone}_RGB.svg', h=round(sz[1] * 0.86))
    out_im = Image.new('RGB', sz, bg)
    out_im.paste(im, ((sz[0] - im.width) // 2, (sz[1] - im.height) // 2), im)
    out_im.save(L / 'raster' / (name + '.png'), optimize=True)

proof = A / 'proofs'
proof.mkdir(exist_ok=True)
write(
    proof / 'optical-metrics.json',
    json.dumps({
        'version': V,
        'wordmark': metrics,
        'fontInputs': {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in (REG, BOLD)},
        'basis': R['symbolVisibleBounds'],
    }, indent=2) + '\n'
)
for name, q in metrics.items():
    assert q['inkAtMinimumPx'] >= 8.0, (name, q)

# 5. Construction reference and updated secondary motif spec
grid_x0, grid_y0 = 128, 144
mark_h = 620
mark_w = SW * mark_h / SH
bp = rect(0, 0, 1600, 900, LIGHT) + text(60, 64, 'CONSTRUCTION REFERENCE', 20, INK, 'mono', 600, 2)
bp += line(60, 88, 1540, 88, LINE)
# Clean construction grid aligned exactly to visible mark bounds (8x8 subdivisions)
for i in range(9):
    gx = grid_x0 + mark_w * i / 8
    gy = grid_y0 + mark_h * i / 8
    bp += line(gx, grid_y0 - 20, gx, grid_y0 + mark_h + 20, LINE, 0.8)
    bp += line(grid_x0 - 20, gy, grid_x0 + mark_w + 20, gy, LINE, 0.8)
bp += placed_mark(grid_x0, grid_y0, mark_h) + rect(grid_x0, grid_y0, mark_w, mark_h, 'none', ACCENT, 1.5)
bp += text(grid_x0, 808, 'Visible polygon bounds: (21, 21) to (740, 804), excluding seam strokes.', 16, MUTED, 'mono')
bp += text(860, 186, 'Canonical silhouette', 44, INK, 'display', 600)
bp += text(860, 258, '760 × 825', 30, INK, 'mono', 600) + text(860, 296, 'source coordinate grid', 20, MUTED)
bp += line(860, 332, 1520, 332, LINE)
bp += text(860, 386, '18 facets, unchanged from v2.0', 24, INK, 'display', 500)
bp += text(860, 428, 'Matte neutral dorsal planes with ventral ember edges.', 20, MUTED)
bp += text(860, 510, 'Size-specific optical masters', 24, INK, 'display', 500)
bp += text(860, 548, 'Use the 7-plane micro mark from 16 to 31 px,', 20, MUTED)
bp += text(860, 580, 'and the canonical 18-facet mark from 32 px up.', 20, MUTED)
bp += line(860, 646, 1520, 646, LINE)
bp += text(860, 696, 'Lockup clear space: at least 0.5x visible capital height.', 19, MUTED, 'body')
bp += text(860, 738, 'Standalone symbol: at least 8% of visible mark height.', 19, MUTED, 'body')
write(
    L / 'specs' / 'pyroswift_construction_blueprint.svg',
    svg(1600, 900, bp, 'PyroSwift construction reference',
        'Canonical polygon coordinate bounds and external clear-space rules.')
)

# Clean v2.1 secondary motif (matches 80/15/5 ratio, no blueprint grid or stale colors)
motif = (
    rect(0, 0, 1200, 420, VOID)
    + polygon([(0, 420), (520, 180), (740, 265), (260, 420)], '#14171F')
    + polygon([(520, 180), (1080, 0), (1200, 0), (1200, 115), (740, 265)], '#1E232E')
    + polygon([(260, 420), (740, 265), (762, 279), (324, 420)], EMBER)
    + polygon([(740, 265), (1200, 115), (1200, 129), (762, 279)], HOT)
    + text(44, 54, 'SECONDARY MOTIF  /  +25° FOLDED PLANES', 15, LIGHT, 'mono', 600, 2)
    + text(44, 82, 'Target balance: 80% calm surface, 15% structural planes, up to 5% ember edge.', 14, SILVER, 'body', 400)
)
write(
    L / 'specs' / 'pyroswift_secondary_motif_aerodynamics.svg',
    svg(1200, 420, motif, 'PyroSwift secondary motif',
        'Angular obsidian planes with a single rising +25 degree ember seam.')
)

# 6. Six editorial plates powered by Nano Banana studies + real vector/social specimens
def jpeg_data_uri(img_path, max_w=1080, quality=88):
    im = Image.open(img_path).convert('RGB')
    if im.width > max_w:
        im = im.resize((max_w, round(im.height * max_w / im.width)), Image.Resampling.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, format='JPEG', quality=quality, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode()

def png_data_uri(p):
    return 'data:image/png;base64,' + base64.b64encode(p.read_bytes()).decode()

def art_frame(img_path, x, y, w, h, max_w=1080, border=None):
    uri = jpeg_data_uri(img_path, max_w=max_w)
    out = f'<image href="{uri}" x="{F(x)}" y="{F(y)}" width="{F(w)}" height="{F(h)}" preserveAspectRatio="xMidYMid slice"/>'
    if border:
        out += rect(x, y, w, h, 'none', border, 1)
    return out

def image_href(p, x, y, w, h):
    return f'<image href="{png_data_uri(p)}" x="{F(x)}" y="{F(y)}" width="{F(w)}" height="{F(h)}" preserveAspectRatio="xMidYMid meet"/>'

def plate_header(label, subtitle, dark=False):
    c = SILVER if dark else MUTED
    return (
        text(72, 62, label, 17, c, 'mono', 600, 2.5)
        + text(1528, 62, subtitle, 15, c, 'mono', 400, 1.5, 'end')
        + line(72, 84, 1528, 84, '#2E3542' if dark else LINE)
    )

def plate_footer(dark=False, suffix='BRAND VISUAL IDENTITY  V2.1'):
    c = SILVER if dark else MUTED
    return (
        line(72, 832, 1528, 832, '#2E3542' if dark else LINE)
        + text(72, 866, 'PYROSWIFT STUDIO', 14, c, 'mono', 500, 2)
        + text(1528, 866, suffix, 14, c, 'mono', 400, 1.5, 'end')
    )

DESIGN_ART = ART / 'study_design_fold.jpg'
TECH_ART = ART / 'study_tech_edge.jpg'
GAMING_ART = ART / 'study_gaming_reveal.jpg'

# Plate 01: System overview triptych
p1 = rect(0, 0, 1600, 900, LIGHT) + plate_header('SYSTEM OVERVIEW', 'FOLD  ·  EDGE  ·  REVEAL')
p1 += text(72, 184, 'One geometry,', 80, INK, 'display', 700)
p1 += text(72, 268, 'three practices.', 80, INK, 'display', 700)
p1 += centered_mark(1366, 206, 176)
for i, (key, art_path, word, caption) in enumerate([
    ('DESIGN', DESIGN_ART, 'Fold', 'Clear form, honest material.'),
    ('TECH', TECH_ART, 'Edge', 'Inspectable systems, exact values.'),
    ('GAMING', GAMING_ART, 'Reveal', 'Readable spaces, restrained light.'),
]):
    x = 72 + i * 494
    p1 += art_frame(art_path, x, 326, 468, 351, max_w=800, border=LINE)
    p1 += text(x, 712, f'0{i + 1}  {key}', 15, MUTED, 'mono', 600, 2)
    p1 += text(x, 760, word, 38, INK, 'display', 700)
    p1 += text(x, 794, caption, 19, MUTED, 'body')
p1 += plate_footer()
write(
    P / 'plate_01_bento_system_overview.svg',
    svg(1600, 900, p1, 'PyroSwift Studio system overview',
        'Three practice studies sharing matte neutral surfaces and one exposed ember edge.')
)

# Plate 02: Design polarity editorial study
p2 = rect(0, 0, 1600, 900, LIGHT) + plate_header('DESIGN', 'FORM  ·  EDITORIAL STUDY')
p2 += art_frame(DESIGN_ART, 708, 134, 820, 615, max_w=1100, border=LINE)
p2 += text(72, 174, 'DESIGN POLARITY', 16, ACCENT, 'mono', 600, 2)
p2 += text(72, 278, 'Form held', 74, INK, 'display', 700)
p2 += text(72, 358, 'by a fold.', 74, INK, 'display', 700)
p2 += text(72, 434, 'Calm alabaster carries the layout while a single', 23, MUTED, 'body')
p2 += text(72, 468, 'beveled seam establishes orientation and depth.', 23, MUTED, 'body')
p2 += line(72, 536, 620, 536, LINE, 1)
p2 += text(72, 580, '01', 16, MUTED, 'mono', 600) + text(116, 580, 'Leading plane: matte graphite aluminum', 21, INK)
p2 += text(72, 624, '02', 16, MUTED, 'mono', 600) + text(116, 624, 'Ground: honed alabaster (#F7F6F4)', 21, INK)
p2 += text(72, 668, '03', 16, ACCENT, 'mono', 600) + text(116, 668, 'Exposed bevel: warm ember (#EF4F24)', 21, INK)
p2 += text(708, 782, 'FIG. 01', 15, MUTED, 'mono', 600, 1.5)
p2 += text(1528, 782, 'Folded anodized aluminum on honed stone with inlaid vermilion edge.', 16, MUTED, 'body', 400, 0, 'end')
p2 += plate_footer(False, 'DESIGN POLARITY  #F7F6F4')
write(
    P / 'plate_02_design_stationery_monograph.svg',
    svg(1600, 900, p2, 'PyroSwift Design: Form held by a fold',
        'Editorial fold study on alabaster canvas with exposed ember edge.')
)

# Plate 03: Tech polarity hardware study + real resolved tokens
p3 = rect(0, 0, 1600, 900, TECH) + plate_header('TECH', 'SYSTEMS  ·  HARDWARE + TOKENS', True)
p3 += art_frame(TECH_ART, 708, 134, 820, 615, max_w=1100, border='#2E3542')
p3 += text(72, 174, 'TECH POLARITY', 16, HOT, 'mono', 600, 2)
p3 += text(72, 266, 'Verified down', 64, LIGHT, 'display', 700)
p3 += text(72, 338, 'to the channel.', 64, LIGHT, 'display', 700)
p3 += text(72, 404, 'Every semantic role resolves from one DTCG source', 21, SILVER, 'body')
p3 += text(72, 436, 'and matches the shipped CSS variables.', 21, SILVER, 'body')
# Compact real token resolution reference block
p3 += rect(72, 480, 574, 214, PANEL, '#2E3542', 1, 2)
p3 += line(72, 480, 646, 480, HOT, 2)
p3 += text(94, 514, 'RESOLVED TOKEN SAMPLE', 13, SILVER, 'mono', 600, 2)
p3 += text(94, 554, 'surface.canvas', 20, LIGHT, 'mono', 600)
p3 += rect(416, 535, 22, 22, LIGHT, '#4A4E57', 1)
p3 += text(448, 554, '#F7F6F4', 18, SILVER, 'mono', 500)
p3 += text(94, 582, '{primitive.color.alabaster.100}  ->  --ps-surface-canvas', 14, SILVER, 'mono')
p3 += line(94, 604, 624, 604, '#2E3542', 1)
p3 += text(94, 638, 'text.accent (tech)', 20, LIGHT, 'mono', 600)
p3 += rect(416, 619, 22, 22, HOT, '#2E3542', 1)
p3 += text(448, 638, '#FF5E2B', 18, SILVER, 'mono', 500)
p3 += text(94, 666, '{primitive.color.ember.400}  ->  --ps-text-accent', 14, SILVER, 'mono')
p3 += text(72, 738, '3 modes  ·  21 CSS roles  ·  18 AA text pairs', 17, SILVER, 'mono', 500)
p3 += text(72, 774, 'npm run validate', 18, HOT, 'mono', 600)
p3 += text(708, 782, 'FIG. 02', 15, SILVER, 'mono', 600, 1.5)
p3 += text(1528, 782, 'Bead-blasted obsidian plates divided by a recessed ember seam.', 16, SILVER, 'body', 400, 0, 'end')
p3 += plate_footer(True, 'TECH POLARITY  #111317')
write(
    P / 'plate_03_tech_mesh_telemetry_workbench.svg',
    svg(1600, 900, p3, 'PyroSwift Tech: Verified down to the channel',
        'Precision obsidian hardware study paired with resolved DTCG semantic tokens.')
)

# Plate 04: Gaming polarity environment study
p4 = rect(0, 0, 1600, 900, VOID) + plate_header('GAMING', 'WORLDS  ·  ENVIRONMENT STUDY', True)
p4 += art_frame(GAMING_ART, 676, 128, 852, 639, max_w=1100, border='#272D38')
p4 += text(72, 174, 'GAMING POLARITY', 16, HOT, 'mono', 600, 2)
p4 += text(72, 274, 'The', 78, LIGHT, 'display', 700)
p4 += text(72, 358, 'threshold.', 78, LIGHT, 'display', 700)
p4 += text(72, 432, 'Let architecture and light orient the player', 23, SILVER, 'body')
p4 += text(72, 466, 'before layering interface chrome.', 23, SILVER, 'body')
p4 += line(72, 534, 594, 534, '#272D38')
p4 += text(72, 580, 'ORIENT', 15, HOT, 'mono', 600, 2)
p4 += text(72, 616, 'Pale horizon mist anchors the destination.', 21, SILVER, 'body')
p4 += text(72, 676, 'GUIDE', 15, HOT, 'mono', 600, 2)
p4 += text(72, 712, 'A single inlaid seam marks the path across dark stone.', 21, SILVER, 'body')
p4 += text(676, 796, 'FIG. 03', 15, SILVER, 'mono', 600, 1.5)
p4 += text(1528, 796, 'Volcanic basalt gateway with single warm guide channel.', 16, SILVER, 'body', 400, 0, 'end')
p4 += plate_footer(True, 'GAMING POLARITY  #08090C')
write(
    P / 'plate_04_gaming_void_hud_hardware.svg',
    svg(1600, 900, p4, 'PyroSwift Gaming: The threshold',
        'Atmospheric dark basalt environment study with one warm ember path seam.')
)

# Plate 05: Material and single-ink stencil comparison
p5 = rect(0, 0, 1600, 900, LIGHT) + plate_header('MATERIAL', 'SINGLE INK  +  DISPLAY')
p5 += rect(72, 136, 704, 578, '#E6E2D9', LINE, 1)
p5 += group(233, 168, 0.48, inside(L / 'symbols' / 'pyroswift_symbol_stencil_1color_knockout.svg'))
p5 += text(102, 682, 'SINGLE INK  ·  KNOCKOUT STENCIL', 15, MUTED, 'mono', 600, 2)
p5 += rect(804, 136, 724, 578, TECH)
p5 += centered_mark(1166, 418, 345, True)
p5 += text(834, 682, 'DISPLAY  ·  TONAL SEPARATION', 15, SILVER, 'mono', 600, 2)
p5 += text(72, 772, 'Use the single-ink knockout stencil for etching, stamping, embroidery, and one-color print.', 22, INK, 'body')
p5 += plate_footer(False, 'MANUFACTURING FALLBACK')
write(
    P / 'plate_05_spatial_signage_apparel_techpack.svg',
    svg(1600, 900, p5, 'PyroSwift Material: Single ink and display',
        'Comparison between the one-color knockout stencil and full tonal display mark.')
)

# Plate 06: Social presence and crop masters
p6 = rect(0, 0, 1600, 900, LIGHT) + plate_header('PRESENCE', 'AVATARS  +  SOCIAL BANNERS')
for x, stem, label, note in [
    (72, 'pyroswift_avatar_xcom_circle_obsidian_primary', 'CIRCLE', '58% visible height'),
    (568, 'pyroswift_avatar_github_org_rounded_slate', 'GITHUB ORG', '66% visible height'),
    (1064, 'pyroswift_avatar_app_steam_borderless_master_1024', 'APP / STEAM', '68% visible height'),
]:
    p6 += rect(x, 136, 464, 348, WHITE, LINE, 1)
    p6 += image_href(S / 'avatars' / (stem + '.png'), x + 70, 148, 324, 324)
    p6 += text(x, 518, label, 15, MUTED, 'mono', 600, 2)
    p6 += text(x, 550, note, 20, INK, 'body')
p6 += image_href(S / 'banners' / 'pyroswift_banner_xcom_header_1500x500.png', 72, 588, 682, 227)
p6 += image_href(S / 'banners' / 'pyroswift_banner_github_opengraph_1280x640.png', 784, 588, 454, 227)
p6 += text(1268, 628, 'SAFE ZONE', 14, MUTED, 'mono', 600, 2)
p6 += text(1268, 664, 'Wordmark and swift', 19, INK)
p6 += text(1268, 692, 'stay inside the 1120px', 19, INK)
p6 += text(1268, 720, 'center crop.', 19, INK)
p6 += text(1268, 766, 'App master ships', 19, MUTED)
p6 += text(1268, 794, 'without baked borders.', 19, MUTED)
p6 += plate_footer(False, 'SOCIAL MASTERS  V2.1')
write(
    P / 'plate_06_social_avatars_digital_presence.svg',
    svg(1600, 900, p6, 'PyroSwift Presence: Avatars and banners',
        'Generated social avatar and banner masters using visible-bound sizing.')
)

# 7. Exact 1x optical proof sheets
reg_f = ImageFont.truetype(str(BODY), 18)
small_f = ImageFont.truetype(str(BODY), 14)
title_f = ImageFont.truetype(str(BOLD), 36)

sheet = Image.new('RGB', (1280, 1160), LIGHT)
d = ImageDraw.Draw(sheet)
d.text((48, 30), 'Optical proof: 1 image pixel = 1 CSS pixel', font=title_f, fill=INK)
d.text((48, 80), 'Inspect at 100% zoom to judge real screen legibility across optical cuts.', font=reg_f, fill=MUTED)

def paste_at(path, x, y, w):
    im = render(path, w)
    sheet.paste(im, (int(x), int(y)), im)

for dark, top in [(False, 134), (True, 626)]:
    bg = TECH if dark else WHITE
    c = LIGHT if dark else INK
    m = SILVER if dark else MUTED
    tone = 'darkvoid' if dark else 'positive'
    d.rectangle((34, top, 1246, top + 460), fill=bg)
    d.text((54, top + 16), tone.upper(), font=reg_f, fill=c)
    d.text((54, top + 52), 'Symbol: 7-plane micro below 32 px, canonical 18-facet from 32 px up', font=small_f, fill=m)
    for i, w in enumerate([16, 20, 24, 32, 48, 64]):
        x = 55 + i * 83
        path = (
            L / 'symbols' / ('pyroswift_symbol_micro_16px-32px' + ('_darkvoid' if dark else '') + '_RGB.svg')
            if w < 32 else L / 'symbols' / f'pyroswift_symbol_standalone_{tone}_RGB.svg'
        )
        paste_at(path, x, top + 88, w)
        d.text((x, top + 168), f'{w}px', font=small_f, fill=m)
    d.text((585, top + 52), 'Avatars at 20 px and 36 px', font=small_f, fill=m)
    for x, stem, w in [
        (592, 'pyroswift_avatar_github_org_rounded_slate', 20),
        (678, 'pyroswift_avatar_xcom_circle_obsidian_primary', 36),
        (774, 'pyroswift_avatar_github_bot_micro_64px', 20),
    ]:
        paste_at(S / 'avatars' / (stem + '.svg'), x, top + 90, w)
        d.text((x, top + 168), f'{w}px', font=small_f, fill=m)
    d.text((54, top + 212), '120 px: symbol only', font=small_f, fill=m)
    paste_at(L / 'symbols' / f'pyroswift_symbol_standalone_{tone}_RGB.svg', 54, top + 248, 120)
    d.text((218, top + 212), '160 px: nav', font=small_f, fill=m)
    paste_at(L / 'lockups' / f'pyroswift_lockup_horizontal-nav_{tone}_RGB.svg', 218, top + 256, 160)
    d.text((420, top + 212), '240 px: full horizontal', font=small_f, fill=m)
    paste_at(L / 'lockups' / f'pyroswift_lockup_horizontal_{tone}_RGB.svg', 420, top + 246, 240)
    d.text((720, top + 212), '160 px: compact vertical', font=small_f, fill=m)
    paste_at(L / 'lockups' / f'pyroswift_lockup_vertical-compact_{tone}_RGB.svg', 719, top + 244, 160)
    d.text((965, top + 212), 'Gallery vertical: 240 px floor', font=small_f, fill=m)
    d.text((965, top + 246), 'Shown at 1x on the gallery proof.', font=small_f, fill=m)
sheet.save(proof / 'optical-proof-1x.png', optimize=True)

gallery = Image.new('RGB', (1200, 420), LIGHT)
gd = ImageDraw.Draw(gallery)
gd.text((42, 22), 'Gallery vertical (240 px floor) + stencil', font=title_f, fill=INK)
for dark, x in [(False, 54), (True, 350)]:
    bg = TECH if dark else WHITE
    gd.rectangle((x, 90, x + 270, 386), fill=bg)
    p = L / 'lockups' / f'pyroswift_lockup_vertical-gallery_{"darkvoid" if dark else "positive"}_RGB.svg'
    im = render(p, 240)
    gallery.paste(im, (x + 15, 100), im)
for w, x in [(64, 680), (120, 813)]:
    im = render(L / 'symbols' / 'pyroswift_symbol_stencil_1color_knockout.svg', w)
    gallery.paste(im, (x, 100), im)
    gd.text((x, 247), f'{w}px stencil', font=small_f, fill=MUTED)
gd.text((42, 392), '1x digital proof at 100% zoom. Gallery vertical minimum width: 240 px.', font=small_f, fill=MUTED)
gallery.save(proof / 'gallery-stencil-proof-1x.png', optimize=True)

banner = Image.open(S / 'banners' / 'pyroswift_banner_xcom_header_1500x500.png').convert('RGB')
narrow = Image.new('RGB', (1240, 440), LIGHT)
nd = ImageDraw.Draw(narrow)
nd.text((35, 20), 'Social banner crop study', font=title_f, fill=INK)
nd.text((35, 76), 'Full 1500x500', font=reg_f, fill=MUTED)
nd.text((646, 76), 'Center crop 1120x500', font=reg_f, fill=MUTED)
narrow.paste(ImageOps.contain(banner, (570, 260)), (35, 120))
crop = banner.crop((190, 0, 1310, 500))
narrow.paste(ImageOps.contain(crop, (570, 260)), (646, 120))
nd.text((35, 398), 'Both full and center crops retain the wordmark, division list, and full swift mark.', font=small_f, fill=MUTED)
narrow.save(proof / 'social-crop-study.png', optimize=True)

# Logo-off triptych with Nano Banana studies
off = rect(0, 0, 1600, 560, LIGHT)
off += text(40, 54, 'Logo-off family check', 30, INK, 'display', 600)
for i, art_path in enumerate([DESIGN_ART, TECH_ART, GAMING_ART]):
    off += art_frame(art_path, 40 + i * 514, 86, 492, 369, max_w=800, border=LINE)
off += text(40, 504, 'Three practice studies shown without brand marks or division labels.', 19, MUTED, 'body')
write(
    proof / 'logo-off.svg',
    svg(1600, 560, off, 'Logo-off family check',
        'Three practice studies presented without brand marks or division labels.')
)

print(f'Build {V}: production masters, Nano Banana plates, and 1x proof sheets complete.')
