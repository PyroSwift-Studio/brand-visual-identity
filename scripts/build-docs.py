#!/usr/bin/env python3
"""Build synchronized Markdown spec, self-contained HTML gallery, and 10-page PDF manual.
Requires Python 3, Pillow, ReportLab, either resvg-py or Inkscape, and local OFL fonts.
"""
from pathlib import Path
import base64
import html
import io
import json
import os
import shutil
import subprocess

from PIL import Image
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

try:
    import resvg_py
except ImportError:
    resvg_py = None

ROOT = Path(__file__).resolve().parents[1]
A = ROOT / 'assets'
D = ROOT / 'docs'
FONTDIR = Path(os.environ.get('PYRO_FONT_DIR', '/usr/share/fonts/truetype/artifacts'))

r = json.loads((A / 'production-rules.json').read_text())
v = r['version']
O = r['optical']
av = r['avatar']
K = r['practice']
metrics = json.loads((A / 'proofs/optical-metrics.json').read_text())['wordmark']

def E(s):
    return html.escape(str(s), quote=True)

def pct(x):
    return f'{x * 100:g}%'

def signed(x):
    return f'{x * 100:+g}%'

def hexof(color):
    return color.get('hex') or '#' + ''.join(f'{round(x * 255):02X}' for x in color['components'])

t = json.loads((ROOT / 'tokens/pyroswift.tokens.json').read_text())

def resolve(token):
    value = token['$value']
    if isinstance(value, str) and value.startswith('{'):
        obj = t
        for x in value[1:-1].split('.'):
            obj = obj[x]
        return resolve(obj)
    return value

def luminance(s):
    a = [int(s[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return sum(w * (x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x, w in zip(a, (0.2126, 0.7152, 0.0722)))

def ratio(a, b):
    hi, lo = sorted([luminance(a), luminance(b)], reverse=True)
    return (hi + 0.05) / (lo + 0.05)

colors = {}
for mode, q in t['semantic'].items():
    colors[mode] = {f'{g}.{k}': hexof(resolve(o)) for g, vals in q.items() for k, o in vals.items() if g != 'border'}

def getrow(name, kind):
    file = f'pyroswift_lockup_{kind}_positive_RGB.svg'
    x = metrics[file]
    return f"| {name} | {x['minWidthPx']} px | {x['inkAtMinimumPx']:.2f} px |"

opt_rows = '\n'.join([
    getrow('Navigation', 'horizontal-nav'),
    getrow('Full horizontal', 'horizontal'),
    getrow('Compact vertical', 'vertical-compact'),
    getrow('Gallery vertical', 'vertical-gallery'),
])
avrows = '\n'.join(
    f"| {label} | {pct(q['visibleHeight'])} | {signed(q['offsetX'])}, {signed(q['offsetY'])} | {safe} |"
    for label, q, safe in [
        ('Circular', av['circle'], 'r = 38% of canvas; 2% outer ring'),
        ('GitHub Org', av['github'], '72% square; canonical darkvoid mark'),
        ('App / Steam', av['app'], '75% square; borderless'),
    ]
)
colorrows = '\n'.join(
    f"| {name} | {q['surface.canvas']} / {q['surface.elevated']} | {q['text.primary']} / {q['text.secondary']} | {q['text.accent']} | "
    f"{min(ratio(q[f], q[b]) for f in ['text.primary', 'text.secondary', 'text.accent'] for b in ['surface.canvas', 'surface.elevated']):.2f}:1 |"
    for name, q in colors.items()
)

# 1. Production specification Markdown (humanized, direct, single verification-scope section)
spec = '''# PyroSwift Studio Brand Visual Identity System
**Release __V__ · Thermal Precision**

[Portable PDF manual](PyroSwift_Brand_Identity_Manual.pdf) · [Interactive gallery and downloads](index.html) · [Machine-readable production rules](../assets/production-rules.json)

## 01 / Visual architecture

PyroSwift works across three practices: **Design, Tech, and Gaming**. The faceted swift mark establishes the core grammar (matte neutral planes, a +25° rising fold, and a single warm ember edge), allowing each practice to share one recognizable signature without stamping the logo across every surface.

| Practice | Audience | Promise | Visual study |
| --- | --- | --- | --- |
__PRACTICES__

**Fixed across the studio:** the canonical swift silhouette, matte neutral surfaces, one ember accent family, orthogonal typography, and generous calm space. **Flexible by medium:** image scale, surface polarity, information density, and pacing.

### Composition rules

Start from an 8 px spacing unit, using 4 px half-steps in dense interfaces. Keep text layouts orthogonal while structural dividers or graphic folds follow a nominal +25° rising diagonal. For routine layouts, aim for roughly 80% calm ground, 15% structural tone, and up to 5% ember accent. Identity artwork uses crisp 0, 2, or 4 px corners, while shipping UI controls should follow platform ergonomics and touch-target requirements. Avoid ambient RGB glows, decorative blueprint grids, or full-bleed orange washes.

## 02 / Optical masters

The canonical [positive](../assets/logos/symbols/pyroswift_symbol_standalone_positive_RGB.svg) and [darkvoid](../assets/logos/symbols/pyroswift_symbol_standalone_darkvoid_RGB.svg) 18-facet marks remain byte-identical to v2.0. Visible polygon bounds span (21, 21) to (740, 804) inside the 760x825 viewBox, excluding seam strokes. The darkvoid master lifts dorsal slate values so the silhouette holds on dark surfaces while keeping its dark-winged character. For small sizes, the 7-plane micro mark simplifies internal dorsal facets while keeping the crown, beak, wing sweep, and forked tail intact.

- **Below 16 CSS px:** omit custom mark guarantees and rely on the host platform icon.
- **16 to 31 CSS px:** use the light or dark 7-plane micro symbol, or the adaptive favicon.
- **32 CSS px and up (or 8 mm+ in print):** use the canonical 18-facet symbol. Switch to the one-color knockout stencil for etching, stamping, or single-ink print.
- **Below lockup minimums:** drop the wordmark and render the standalone symbol. The `horizontal-nav` cut uses bolder strokes and tighter tracking for small headers; `vertical-gallery` keeps a wider vertical gap for spacious placements.

| Approved lockup | Minimum width (CSS px) | Wordmark cap height at minimum |
| --- | ---: | ---: |
__OPT_ROWS__

All distribution lockups, division marks (`DESIGN`, `TECH`, `GAMING`, locked to a consistent 38 px optical cap height), and social headers ship with outlined Space Grotesk paths so they render reliably without webfont loads. Live applications use Space Grotesk, Inter, and JetBrains Mono. Reserve external clear space of at least 0.5x visible wordmark cap height around lockups (1x in print or editorial layouts) and at least 8% of visible mark height around a standalone symbol.

Reference sheets: [1x optical proof](../assets/proofs/optical-proof-1x.png), [1x gallery and stencil proof](../assets/proofs/gallery-stencil-proof-1x.png), and [optical metrics receipt](../assets/proofs/optical-metrics.json). View the PNG proofs at 100% zoom for exact CSS pixel rendering.

## 03 / Surface polarities and contrast

All functional contrast checks run against the sRGB baseline. Each mode resolves seven semantic roles before rendering. The table below lists the lowest contrast ratio across primary, secondary, and accent text on both canvas and elevated panel surfaces.

| Mode | Canvas / panel | Primary / secondary ink | Accent text | Minimum ratio |
| --- | --- | --- | --- | ---: |
__COLOR_ROWS__

White text on brand ember `#EF4F24` measures 3.61:1 and on radiant ember `#FF5E2B` measures 3.05:1, which falls short of WCAG AA for normal body text. Pair radiant ember buttons with dark `#08090C` ink (6.53:1; hover `#FF8D61` reaches 8.76:1). On light alabaster surfaces, use `#B8320E` for accent text and visible focus rings, keeping `#EF4F24` for structural edges or tested large fills. Always pair status colors with explicit labels or icons, and verify hover, focus, disabled, and error states in the shipping product.

Optional Display-P3 art tokens (`--ps-art-ember`) sit alongside the semantic roles without overriding tested sRGB text contrast. See [WCAG 2.2 contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html).

### Typography and motion

- **Space Grotesk** handles display headlines and brand wordmarks (regular for spacious gallery work, bold for compact UI headers). Avoid setting long paragraphs in all caps.
- **Inter** handles UI and editorial body copy, typically 16 px / 1.6 line-height at a 60 to 68 character measure.
- **JetBrains Mono** handles identifiers, token names, and tabular numeric columns. For CJK or other non-Latin scripts, pair with native system fallbacks and neutral letter-spacing.
- **Motion** follows the cubic-bezier tokens in `pyroswift-tokens.css` to confirm state changes or reveal structure. Respect `prefers-reduced-motion: reduce` and keep critical actions accessible without hover-only triggers.

## 04 / Social avatars and banners

Avatar scaling is measured from visible polygon bounds (excluding seam strokes) relative to the 1024x1024 square canvas. Offsets shift the mark from geometric center (`+X` right, `+Y` down) so the forward-leaning silhouette feels optically centered. All 1024 px platform masters use the canonical 18-facet swift; the dedicated 64 px GitHub bot badge uses the 7-plane micro mark. Upload opaque masters when a platform applies its own mask, and reserve pre-masked files for documentation previews.

| Crop | Visible height | X, Y offset | Safe framing |
| --- | ---: | ---: | --- |
__AV_ROWS__

Avoid placing wordmarks inside square avatars. The ember launch circle is reserved for temporary campaign windows; return to obsidian or alabaster once the campaign ends. On the 1500x500 X header, both the wordmark and the complete swift sit inside the 1120x500 center crop (`x = 190..1310`) so narrow viewports keep the full composition intact. See [social banner crop study](../assets/proofs/social-crop-study.png). The 1280x640 OpenGraph banner identifies this visual identity kit.

## 05 / Editorial plates and logo-off study

[System overview](../assets/plates/plate_01_bento_system_overview.svg) · [Design fold study](../assets/plates/plate_02_design_stationery_monograph.svg) · [Tech hardware and tokens](../assets/plates/plate_03_tech_mesh_telemetry_workbench.svg) · [Gaming threshold study](../assets/plates/plate_04_gaming_void_hud_hardware.svg) · [Material stencil proof](../assets/plates/plate_05_spatial_signage_apparel_techpack.svg) · [Social presence masters](../assets/plates/plate_06_social_avatars_digital_presence.svg).

Source 4:3 editorial studies live in `assets/artwork/` and are embedded into Plates 01 through 04 and the [logo-off family check](../assets/proofs/logo-off.svg) so teams can evaluate whether all three practices feel cohesive without marks or division labels.

## 06 / Tokens and builds

[Source tokens](../tokens/pyroswift.tokens.json) keep the `primitive.*` namespace intact. [Derived primitives](../tokens/pyroswift.primitives.json) preserve that wrapper so [the resolver](../tokens/pyroswift.resolver.json) can merge primitives before applying one semantic mode, following the [DTCG 2025.10 Resolver specification](https://www.designtokens.org/tr/2025.10/resolver/#aliases). [CSS tokens](../tokens/pyroswift-tokens.css) mirror the resolved sRGB values.

Run `npm run validate` to verify JSON/SVG/PNG structure, resolve all three polarity modes, confirm 21 semantic-to-CSS role matches, check 18 normal-text contrast pairs, and assert four negative alias controls fail as expected. Run `npm run resolve` to print the resolved role table.

`assets/production-rules.json` drives `scripts/build-art.py` (outlined lockups, micro symbols, social masters, plates, and 1x proofs) and `scripts/build-docs.py` (this specification, the offline HTML gallery, and the 10-page PDF manual). Both scripts run offline using Python 3, Pillow, fontTools, ReportLab, either `resvg-py` or Inkscape, and local Space Grotesk, Inter, and JetBrains Mono TTF files via `PYRO_FONT_DIR`.

**License:** Design tokens and build scripts are licensed under MIT ([LICENSE](../LICENSE)). Brand marks, editorial artwork, and guidelines remain reserved.
'''

practices = '\n'.join(
    f"| {name.capitalize()} | {k['audience']} | {k['promise']} | {k['proof']} |"
    for name, k in K.items()
)
spec = (
    spec.replace('__V__', v)
    .replace('__PRACTICES__', practices)
    .replace('__OPT_ROWS__', opt_rows)
    .replace('__AV_ROWS__', avrows)
    .replace('__COLOR_ROWS__', colorrows)
)
(D / 'specification.md').write_text(spec)

# SVG rasterization helper (resvg-py preferred, Inkscape fallback)
def render_svg_png(p, w=1600):
    if resvg_py is not None:
        kwargs = {'svg_path': str(p), 'width': int(w)}
        if FONTDIR.exists():
            kwargs['font_dirs'] = [str(FONTDIR)]
        return resvg_py.svg_to_bytes(**kwargs)
    if shutil.which('inkscape'):
        return subprocess.run(
            ['inkscape', str(p), '--export-type=png', '--export-filename=-', f'--export-width={int(w)}'],
            capture_output=True,
            check=True,
        ).stdout
    raise RuntimeError('Install resvg-py or Inkscape to render SVG assets.')

def uri(path):
    ext = path.suffix.lower()
    mime = {
        '.svg': 'image/svg+xml',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.json': 'application/json',
        '.css': 'text/css',
        '.md': 'text/markdown',
        '.pdf': 'application/pdf',
    }[ext]
    return 'data:' + mime + ';base64,' + base64.b64encode(path.read_bytes()).decode()

def raster_jpeg(p, w=1280, quality=90):
    b = render_svg_png(p, w)
    im = Image.open(io.BytesIO(b)).convert('RGB')
    o = io.BytesIO()
    im.save(o, 'JPEG', quality=quality, optimize=True)
    return o.getvalue()

def preview(p, w=1280):
    if p.suffix.lower() == '.svg':
        return 'data:image/jpeg;base64,' + base64.b64encode(raster_jpeg(p, w)).decode()
    return uri(p)

def download(path, label=None):
    return f'<a class="download" href="{uri(path)}" download="{E(path.name)}">{E(label or path.name)}</a>'

# 2. Self-contained offline HTML gallery (clean layout, balanced grids, no slop arrows/stripes)
logo = lambda tone: A / 'logos/lockups' / f'pyroswift_lockup_horizontal-nav_{tone}_RGB.svg'
plate_files = sorted((A / 'plates').glob('*.svg'))
plate_labels = [
    'System overview: One geometry, three practices',
    'Design: Form held by a fold',
    'Tech: Verified down to the channel',
    'Gaming: The threshold',
    'Material: Single ink and display',
    'Presence: Avatars and social banners',
]
plate_html = ''.join(
    f'<figure><img width="1600" height="900" loading="lazy" alt="{E(label)}" src="{preview(p, 1280)}">'
    f'<figcaption><strong>{E(label)}</strong>{download(p, "Download SVG")}</figcaption></figure>'
    for p, label in zip(plate_files, plate_labels)
)

opt_im = Image.open(A / 'proofs/optical-proof-1x.png')
gal_im = Image.open(A / 'proofs/gallery-stencil-proof-1x.png')
crop_im = Image.open(A / 'proofs/social-crop-study.png')

proof_primary_html = (
    f'<figure class="proof-wide">'
    f'<img width="{opt_im.width}" height="{opt_im.height}" loading="lazy" '
    f'src="{uri(A / "proofs/optical-proof-1x.png")}" alt="1x optical proof across 16 px to 240 px">'
    f'<figcaption><strong>1x optical proof (16 px to 240 px)</strong>'
    f'{download(A / "proofs/optical-proof-1x.png", "Download 1x PNG")}</figcaption></figure>'
)
proof_pair_html = ''.join(
    f'<figure><img width="{im.width}" height="{im.height}" loading="lazy" src="{uri(p)}" alt="{E(label)}">'
    f'<figcaption><strong>{E(label)}</strong>{download(p, "Download 1x PNG")}</figcaption></figure>'
    for p, im, label in [
        (A / 'proofs/gallery-stencil-proof-1x.png', gal_im, 'Gallery 240 px floor and stencil proof'),
        (A / 'proofs/social-crop-study.png', crop_im, 'Social header full and 1120 px center crop'),
    ]
)

swatches = ''.join(
    f'<li><span class="swatch" style="background:var(--ps-{role.replace(".", "-")});"></span>'
    f'<div><strong>{E(label)}</strong><code data-role="{role}"></code></div></li>'
    for role, label in [
        ('surface.canvas', 'Canvas'),
        ('surface.elevated', 'Panel'),
        ('text.primary', 'Primary ink'),
        ('text.secondary', 'Secondary ink'),
        ('text.accent', 'Accent text'),
        ('signal.ember', 'Signal ember'),
    ]
)
roles_download = ''.join(
    download(ROOT / 'tokens' / f, label)
    for f, label in [
        ('pyroswift.tokens.json', 'Tokens JSON'),
        ('pyroswift.primitives.json', 'Primitives JSON'),
        ('pyroswift.resolver.json', 'Resolver JSON'),
        ('pyroswift-tokens.css', 'CSS tokens'),
    ]
)

download_groups = [
    ('Lockups (SVG)', (A / 'logos/lockups').glob('*.svg')),
    ('Symbols (SVG)', (A / 'logos/symbols').glob('*.svg')),
    ('Specifications (SVG)', (A / 'logos/specs').glob('*.svg')),
    ('Raster logos (PNG)', (A / 'logos/raster').glob('*.png')),
    ('Editorial studies (JPEG)', (A / 'artwork').glob('*.jpg')),
    ('Social avatars and banners', list((A / 'social/avatars').glob('*.png')) + list((A / 'social/banners').glob('*'))),
    ('Rules and specification', [A / 'production-rules.json', A / 'proofs/optical-metrics.json', D / 'specification.md']),
]
downloads_html = ''.join(
    '<details><summary>' + E(category) + '</summary><div class="files">'
    + ''.join(download(p) for p in sorted(paths))
    + '</div></details>'
    for category, paths in download_groups
)

css = (ROOT / 'tokens/pyroswift-tokens.css').read_text()
page = '''<!doctype html>
<html lang="en" data-vertical="design">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>PyroSwift Studio Brand Visual Identity v__V__</title>
<style>
__CSS__
*{box-sizing:border-box}
body{margin:0;color:var(--ps-text-primary);background:var(--ps-surface-canvas);font:16px/1.6 var(--ps-font-body)}
a{color:var(--ps-text-accent);text-underline-offset:4px;cursor:pointer}
a:hover{opacity:.82}
button{font:inherit;color:var(--ps-text-primary);background:var(--ps-surface-elevated);border:1px solid var(--ps-border-hairline);padding:10px 18px;cursor:pointer;min-height:44px;border-radius:var(--ps-radius-panel);transition:border-color 140ms var(--ps-ease-snap),background 140ms var(--ps-ease-snap)}
button:hover{border-color:var(--ps-text-secondary)}
button[aria-pressed="true"]{border-color:var(--ps-text-accent);border-bottom:3px solid var(--ps-text-accent);font-weight:600}
a:focus-visible,button:focus-visible,summary:focus-visible{outline:3px solid var(--ps-text-accent);outline-offset:4px}
header,main,footer{max-width:1360px;margin:auto;padding:0 clamp(20px,5vw,68px)}
header{display:flex;gap:16px;flex-wrap:wrap;align-items:center;justify-content:space-between;padding-top:24px;padding-bottom:24px}
header img{width:185px;height:auto;display:block}
nav{display:flex;gap:22px;flex-wrap:wrap}
nav a{text-decoration:none;font-weight:500;padding:8px 0}
nav a:hover{text-decoration:underline}
section{padding:clamp(44px,7vw,84px) 0;border-top:1px solid var(--ps-border-hairline)}
.kicker{font-family:var(--ps-font-mono);font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--ps-text-secondary)}
h1,h2,h3{font-family:var(--ps-font-display);line-height:1.08;letter-spacing:-.03em;margin:.3em 0 .5em}
h1{font-size:clamp(52px,8vw,120px);max-width:9ch;font-weight:600}
h2{font-size:clamp(32px,4.8vw,60px);font-weight:600}
h3{font-size:24px;font-weight:600}
p{max-width:66ch}
.hero{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:clamp(24px,4vw,56px);align-items:center;border-top:none;padding-top:clamp(24px,4vw,52px)}
.hero>*,.practice>*{min-width:0}
.hero p{font-size:clamp(19px,2.2vw,25px);line-height:1.45;color:var(--ps-text-secondary);margin-bottom:24px}
.hero-link{display:inline-block;padding:12px 20px;background:var(--ps-surface-elevated);border:1px solid var(--ps-border-hairline);text-decoration:none;font-weight:600;border-radius:var(--ps-radius-panel)}
.hero-link:hover{border-color:var(--ps-text-accent);opacity:1}
.hero-visual{padding:clamp(20px,4vw,44px);background:var(--ps-surface-elevated);border:1px solid var(--ps-border-hairline)}
.hero-visual img{width:100%;height:auto;display:block}
.lead{color:var(--ps-text-secondary);font-size:19px}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px;margin-top:32px}
figure{margin:0;min-width:0}
figure img{display:block;width:100%;height:auto;background:var(--ps-surface-elevated);border:1px solid var(--ps-border-hairline)}
figcaption{padding:12px 0 8px;display:flex;gap:12px;justify-content:space-between;flex-wrap:wrap;align-items:baseline}
figcaption strong{font-weight:500}
.proof-wide{margin-top:32px}
.logo-off{margin-top:36px}
details{padding:16px 0;border-bottom:1px solid var(--ps-border-hairline)}
summary{font-size:19px;cursor:pointer;font-weight:600;min-height:44px;display:flex;align-items:center}
.files{display:flex;flex-wrap:wrap;gap:10px 20px;align-items:baseline;padding-top:8px}
.download{display:inline-block;overflow-wrap:anywhere;max-width:100%;text-decoration:underline;padding:6px 0;font-size:15px}
.swatches{list-style:none;padding:0;margin:24px 0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.swatches li{border:1px solid var(--ps-border-hairline);display:flex;gap:12px;align-items:center;padding:12px;min-width:0;background:var(--ps-surface-elevated)}
.swatch{display:block;flex:0 0 36px;height:36px;border:1px solid var(--ps-border-hairline)}
.swatches code{display:block;color:var(--ps-text-secondary);font-family:var(--ps-font-mono);font-size:13px}
.modes{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}
.note{margin-top:24px;color:var(--ps-text-secondary);font-size:15px}
footer{padding-top:32px;padding-bottom:64px;border-top:1px solid var(--ps-border-hairline);color:var(--ps-text-secondary);font-size:15px}
.practice{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;margin-top:32px}
.practice article{border-top:2px solid var(--ps-text-accent);padding-top:14px}
.practice p{color:var(--ps-text-secondary);margin-bottom:0}
@media(max-width:760px){.hero,.grid,.practice{grid-template-columns:minmax(0,1fr)}.swatches{grid-template-columns:repeat(2,minmax(0,1fr))}header{align-items:start}.hero-visual{max-width:500px;width:100%}.swatches li{flex-wrap:wrap}}
@media(max-width:420px){.swatches{grid-template-columns:minmax(0,1fr)}nav{gap:14px;font-size:15px}}
@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
</style>
</head>
<body>
<header>
  <a href="#top"><img id="navmark" alt="PyroSwift Studio" src="__NAV_L__" width="900" height="224"></a>
  <nav aria-label="Site sections">
    <a href="#system">System</a>
    <a href="#optics">Optics</a>
    <a href="#polarity">Color</a>
    <a href="#library">Library</a>
  </nav>
</header>
<main id="top">
  <section class="hero">
    <div>
      <div class="kicker">Brand visual identity · v__V__</div>
      <h1>Form.<br>Systems.<br>Worlds.</h1>
      <p>Matte neutral surfaces, faceted geometry, and one warm ember edge shared across design, tech, and gaming.</p>
      <a class="hero-link" href="#system">View the six brand plates</a>
    </div>
    <div class="hero-visual">
      <img id="hero-mark" alt="Faceted PyroSwift bird mark with warm ember trailing edges" width="760" height="825" fetchpriority="high" src="__MARK_L__">
    </div>
  </section>

  <section id="system">
    <div class="kicker">01 / Visual system</div>
    <h2>One geometry, three practices.</h2>
    <p class="lead">Each studio applies the same fold and single ember seam in its own medium, so the identity holds together without repeating the mark on every surface.</p>
    <div class="practice">__PRACTICES__</div>
    <div class="grid">__PLATES__</div>
    <figure class="logo-off">
      <img width="1600" height="560" loading="lazy" alt="Logo-off family check showing Design, Tech, and Gaming studies without marks or division labels" src="__OFF__">
      <figcaption><strong>Logo-off family check</strong>__OFF_DL__</figcaption>
    </figure>
  </section>

  <section id="optics">
    <div class="kicker">02 / Optical scale</div>
    <h2>Size-specific masters.</h2>
    <p class="lead">Use the 7-plane micro mark from 16 to 31 px, the canonical 18-facet symbol from 32 px up, nav or compact lockups from 160 px, and full horizontal or gallery lockups from 240 px.</p>
    __PROOF_PRIMARY__
    <div class="grid">__PROOF_PAIR__</div>
    <p class="note">Browser previews scale to fit your viewport. Download the PNG files and inspect them at 100% zoom to judge exact CSS pixel rendering.</p>
  </section>

  <section id="polarity">
    <div class="kicker">03 / Surface and color</div>
    <h2>Three polarities, one accent family.</h2>
    <div class="modes" role="group" aria-label="Preview polarity mode">__MODES__</div>
    <ul class="swatches">__SWATCHES__</ul>
    <p>All three modes resolve through the DTCG resolver and match the shipped CSS variables across 21 semantic roles. Every normal-text foreground and background pair passes 4.5:1 or higher on sRGB; Display-P3 art accents remain optional.</p>
    <div class="files">__TOKENS__</div>
  </section>

  <section id="library">
    <div class="kicker">04 / Asset library</div>
    <h2>Production files.</h2>
    <p>Outlined SVG lockups, optical symbol cuts, high-resolution editorial studies, upload-ready social PNGs, and machine-readable rules.</p>
    __DOWNLOADS__
  </section>
</main>
<footer>
  <p>PyroSwift Studio Brand Visual Identity System v__V__ · Tokens and scripts are MIT licensed; brand marks and editorial artwork are reserved.</p>
</footer>
<script>
const colors = __COLORS__;
const nav = { light: __NAVL_JSON__, dark: __NAVD_JSON__ };
const marks = { light: __MARKL_JSON__, dark: __MARKD_JSON__ };
function setMode(name) {
  document.documentElement.dataset.vertical = name === 'design-alabaster' ? 'design' : name === 'tech-obsidian' ? 'tech' : 'gaming';
  const dark = name !== 'design-alabaster';
  document.getElementById('navmark').src = nav[dark ? 'dark' : 'light'];
  document.getElementById('hero-mark').src = marks[dark ? 'dark' : 'light'];
  document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === name));
  document.querySelectorAll('[data-role]').forEach(el => { el.textContent = colors[name][el.dataset.role]; });
}
document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
setMode('design-alabaster');
</script>
</body>
</html>
'''

marks = lambda tone: uri(A / 'logos/symbols' / f'pyroswift_symbol_standalone_{tone}_RGB.svg')
pract_html = ''.join(
    f'<article><div class="kicker">0{i + 1} / {E(n)}</div><h3>{E(x["promise"])}</h3><p>{E(x["proof"])}</p></article>'
    for i, (n, x) in enumerate(K.items())
)
replaces = {
    '__V__': v,
    '__CSS__': css,
    '__NAV_L__': uri(logo('positive')),
    '__MARK_L__': marks('positive'),
    '__PRACTICES__': pract_html,
    '__PLATES__': plate_html,
    '__OFF__': preview(A / 'proofs/logo-off.svg', 1400),
    '__OFF_DL__': download(A / 'proofs/logo-off.svg', 'Download SVG'),
    '__PROOF_PRIMARY__': proof_primary_html,
    '__PROOF_PAIR__': proof_pair_html,
    '__MODES__': ''.join(
        f'<button type="button" data-mode="{k}" aria-pressed="{str(i == 0).lower()}">{["Design", "Tech", "Gaming"][i]}</button>'
        for i, k in enumerate(colors)
    ),
    '__SWATCHES__': swatches,
    '__TOKENS__': roles_download,
    '__DOWNLOADS__': downloads_html,
    '__COLORS__': json.dumps(colors),
    '__NAVL_JSON__': json.dumps(uri(logo('positive'))),
    '__NAVD_JSON__': json.dumps(uri(logo('darkvoid'))),
    '__MARKL_JSON__': json.dumps(marks('positive')),
    '__MARKD_JSON__': json.dumps(marks('darkvoid')),
}
for k, val in replaces.items():
    page = page.replace(k, val)
(D / 'index.html').write_text(page)

# 3. 10-page landscape A4 review manual (clean spreads, zero duplicate titles or conflicting numbers)
for n, env, default in [
    ('Display', 'PYRO_DISPLAY_REG', 'space-grotesk/SpaceGrotesk_400Regular.ttf'),
    ('DisplayBold', 'PYRO_DISPLAY_BOLD', 'space-grotesk/SpaceGrotesk_700Bold.ttf'),
    ('Body', 'PYRO_BODY_REG', 'inter/Inter_400Regular.ttf'),
]:
    pdfmetrics.registerFont(TTFont(n, os.environ.get(env, str(FONTDIR / default))))

W, H = landscape(A4)
LIGHT = '#F7F6F4'
INK = '#0F0F13'
MUTED = '#4A4E57'
TECH = '#111317'
VOID = '#08090C'
SILVER = '#BAC2D0'
EMBER = '#B8320E'
HOT = '#FF5E2B'
LINE = '#DDD9D0'

c = canvas.Canvas(str(D / 'PyroSwift_Brand_Identity_Manual.pdf'), pagesize=(W, H), invariant=1)
c.setTitle(f'PyroSwift Studio Brand Visual Identity Manual v{v}')
c.setAuthor('PyroSwift Studio')

def fill(col):
    c.setFillColor(HexColor(col))

def box(x, y, w, h, col):
    fill(col)
    c.rect(x, H - y - h, w, h, stroke=0, fill=1)

def stroke_box(x, y, w, h, col, width=0.6):
    c.setStrokeColor(HexColor(col))
    c.setLineWidth(width)
    c.rect(x, H - y - h, w, h, stroke=1, fill=0)

def ln(x1, y1, x2, y2, col=LINE, width=1):
    c.setStrokeColor(HexColor(col))
    c.setLineWidth(width)
    c.line(x1, H - y1, x2, H - y2)

def txt(x, y, s, size=12, col=INK, font='Body'):
    c.setFont(font, size)
    fill(col)
    c.drawString(x, H - y, s)

def wrap(x, y, s, maxw, size=13, lead=19, col=MUTED, font='Body'):
    row = ''
    cur = y
    for word in s.split():
        candidate = (row + ' ' + word).strip()
        if pdfmetrics.stringWidth(candidate, font, size) > maxw and row:
            txt(x, cur, row, size, col, font)
            cur += lead
            row = word
        else:
            row = candidate
    if row:
        txt(x, cur, row, size, col, font)
        cur += lead
    return cur

def place_image(p, x, y, w, h, bg=None, frame_col=None, jpeg=False):
    if p.suffix.lower() == '.svg':
        b = render_svg_png(p, w=1800)
        im = Image.open(io.BytesIO(b)).convert('RGBA')
    else:
        im = Image.open(p).convert('RGBA')
    if bg:
        bgim = Image.new('RGBA', im.size, bg)
        bgim.alpha_composite(im)
        im = bgim
    ar = min(w / im.width, h / im.height)
    ww = im.width * ar
    hh = im.height * ar
    dx = x + (w - ww) / 2
    dy = y + (h - hh) / 2
    if jpeg:
        buf = io.BytesIO()
        im.convert('RGB').save(buf, format='JPEG', quality=92, optimize=True)
        buf.seek(0)
        c.drawImage(ImageReader(buf), dx, H - dy - hh, ww, hh)
    else:
        c.drawImage(ImageReader(im), dx, H - dy - hh, ww, hh, mask='auto')
    if frame_col:
        stroke_box(dx, dy, ww, hh, frame_col, 0.75)

pg = 0

def start(label, tone='light'):
    global pg
    pg += 1
    dark = tone in ('dark', 'void')
    bg = VOID if tone == 'void' else (TECH if tone == 'dark' else LIGHT)
    col = SILVER if dark else MUTED
    rule = '#2D3440' if dark else LINE
    box(0, 0, W, H, bg)
    txt(32, 28, f'PYROSWIFT STUDIO  ·  IDENTITY {v}', 9.5, col, 'DisplayBold')
    c.setFont('Body', 9.5)
    fill(col)
    c.drawRightString(W - 32, H - 28, label)
    ln(32, 40, W - 32, 40, rule)
    ln(32, H - 32, W - 32, H - 32, rule)
    txt(32, H - 15, 'BRAND VISUAL IDENTITY MANUAL', 8.5, col)
    c.setFont('Body', 8.5)
    fill(col)
    c.drawRightString(W - 32, 15, f'{pg:02d}')

def end():
    c.showPage()

# Page 01: Cover
start(f'RELEASE {v}')
txt(42, 98, 'THERMAL PRECISION', 13, EMBER, 'DisplayBold')
txt(40, 196, 'Form.', 76, INK, 'DisplayBold')
txt(40, 280, 'Systems.', 76, INK, 'DisplayBold')
txt(40, 364, 'Worlds.', 76, INK, 'DisplayBold')
wrap(42, 424, 'Matte neutral surfaces, faceted geometry, and one warm ember edge across design, tech, and gaming.', 355, 17, 24)
place_image(A / 'logos/symbols/pyroswift_symbol_standalone_positive_RGB.svg', 474, 72, 320, 412, LIGHT)
txt(42, 526, f'PRODUCTION STANDARD  ·  V{v}', 11, MUTED, 'DisplayBold')
end()

def plate_page(section_label, p, tone='light'):
    """Present each 16:9 editorial plate cleanly without repeating its headline."""
    start(section_label, tone)
    bg = VOID if tone == 'void' else (TECH if tone == 'dark' else LIGHT)
    frame = '#2D3440' if tone in ('dark', 'void') else LINE
    place_image(p, 32, 54, W - 64, H - 102, bg=bg, frame_col=frame, jpeg=True)
    end()

# Page 02: Plate 01 (System overview)
plate_page('01 / SYSTEM OVERVIEW', plate_files[0], 'light')

# Page 03: Optical masters
start('02 / OPTICAL MASTERS')
txt(32, 82, 'Optical masters and minimum floors', 28, INK, 'DisplayBold')
txt(32, 108, 'Wordmark cap height measured directly from outlined SVG paths', 12, MUTED)
yy = 144
for name, key in [
    ('Navigation', 'horizontal-nav'),
    ('Full horizontal', 'horizontal'),
    ('Compact vertical', 'vertical-compact'),
    ('Gallery vertical', 'vertical-gallery'),
]:
    q = metrics['pyroswift_lockup_' + key + '_positive_RGB.svg']
    ln(32, yy - 14, 318, yy - 14)
    txt(32, yy, name, 14, INK, 'DisplayBold')
    txt(32, yy + 20, f'{q["minWidthPx"]} px floor  ·  {q["inkAtMinimumPx"]:.2f} px cap height', 11.5, MUTED)
    yy += 64
wrap(32, 426, 'Drop the wordmark below 160 px. Use the 7-plane micro symbol from 16 to 31 px and the canonical 18-facet mark from 32 px up.', 288, 12, 18)
place_image(A / 'proofs/optical-proof-1x.png', 348, 122, 462, 408, frame_col=LINE)
txt(348, 544, 'Scaled preview; open assets/proofs/optical-proof-1x.png at 100% zoom for 1:1 CSS pixels.', 9.5, MUTED)
end()

# Page 04: Color and contrast
start('03 / COLOR AND CONTRAST')
txt(32, 82, 'Three polarities, measured sRGB contrast', 28, INK, 'DisplayBold')
for i, (mode, q) in enumerate(colors.items()):
    x = 32 + i * 266
    y = 122
    box(x, y, 245, 208, q['surface.canvas'])
    stroke_box(x, y, 245, 208, LINE if i == 0 else '#2D3440', 0.75)
    box(x + 14, y + 14, 217, 70, q['surface.elevated'])
    txt(x + 23, y + 43, 'PRIMARY INK', 13.5, q['text.primary'], 'DisplayBold')
    txt(x + 23, y + 66, 'Secondary body ink', 11.5, q['text.secondary'])
    txt(x + 14, y + 124, mode.replace('-', ' ').title(), 16.5, q['text.primary'], 'DisplayBold')
    txt(x + 14, y + 156, 'Accessible accent link', 12.5, q['text.accent'])
    box(x + 14, y + 179, 217, 3, q['signal.ember'])
    rr = min(
        ratio(q[f], q[b])
        for f in ['text.primary', 'text.secondary', 'text.accent']
        for b in ['surface.canvas', 'surface.elevated']
    )
    txt(x, y + 232, f'Minimum {rr:.2f}:1 across 6 text pairs', 12.5, MUTED)
txt(32, 406, 'All 18 normal-text foreground/background pairs pass WCAG AA (4.5:1+) on sRGB.', 15, INK, 'DisplayBold')
wrap(
    32,
    438,
    'White text on brand ember #EF4F24 measures 3.61:1 and on radiant #FF5E2B measures 3.05:1. Use dark #08090C ink on radiant ember buttons (6.53:1) and #B8320E for accent text on alabaster. Display-P3 art tokens remain separate from semantic text roles.',
    W - 64,
    13.5,
    20,
)
end()

# Pages 05-09: Plates 02 through 06
for section_label, p, tone in [
    ('04 / DESIGN', plate_files[1], 'light'),
    ('05 / TECH', plate_files[2], 'dark'),
    ('06 / GAMING', plate_files[3], 'void'),
    ('07 / MATERIAL', plate_files[4], 'light'),
    ('08 / PRESENCE', plate_files[5], 'light'),
]:
    plate_page(section_label, p, tone)

# Page 10: Social framing and production summary
start('09 / PRODUCTION')
txt(32, 80, 'Social framing and production reference', 28, INK, 'DisplayBold')
txt(32, 120, 'AVATAR VISIBLE HEIGHT AND OFFSET', 11.5, EMBER, 'DisplayBold')
yy = 148
for name, q in [('Circle', av['circle']), ('GitHub Org', av['github']), ('App / Steam', av['app'])]:
    txt(32, yy, name, 14, INK, 'DisplayBold')
    txt(148, yy, f'{pct(q["visibleHeight"])}  ·  offset {signed(q["offsetX"])}, {signed(q["offsetY"])}', 13, MUTED)
    yy += 30
place_image(A / 'proofs/social-crop-study.png', 32, 246, 392, 140, frame_col=LINE)
place_image(A / 'proofs/gallery-stencil-proof-1x.png', 32, 400, 392, 138, frame_col=LINE)

txt(458, 120, 'PRODUCTION NOTES', 11.5, EMBER, 'DisplayBold')
notes = [
    ('Tokens and CSS', '3 polarity modes (design, tech, gaming) resolving 21 semantic roles across DTCG JSON and CSS.'),
    ('Contrast baseline', 'All 18 normal-text pairs pass WCAG AA (4.5:1+) on sRGB. Pair radiant ember buttons with #08090C ink.'),
    ('Vector masters', 'Outlined Space Grotesk lockups, 7-plane micro marks (16-31 px), and canonical 18-facet symbols (32 px+).'),
    ('Single ink and CI', 'Use the knockout stencil for etching or one-color print. Run npm run validate after token or asset edits.'),
]
yy = 148
for st, desc in notes:
    txt(458, yy, st, 13.5, INK, 'DisplayBold')
    yy = wrap(458, yy + 18, desc, 344, 11.5, 16.5, MUTED) + 14
end()

c.save()
print(f'Built Markdown spec, offline HTML gallery, and {pg}-page PDF manual v{v}.')
