#!/usr/bin/env python3
"""Build the three synchronized documentation formats from the release manifest.
Python 3, Pillow, ReportLab, Inkscape and the two OFL font families are build-time only.
"""
from pathlib import Path
import os, json, html, base64, subprocess, io, re
from PIL import Image
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import landscape,A4
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
ROOT=Path(__file__).resolve().parents[1]; A=ROOT/'assets'; D=ROOT/'docs'
r=json.loads((A/'production-rules.json').read_text()); v=r['version']; O=r['optical']; av=r['avatar']; K=r['practice']
metrics=json.loads((A/'proofs/optical-metrics.json').read_text())['wordmark']
def E(s):return html.escape(str(s))
def pct(x):return f'{x*100:g}%'
def signed(x):return f'{x*100:+g}%'
def hexof(color):return color.get('hex') or '#'+''.join(f'{round(x*255):02X}' for x in color['components'])
t=json.loads((ROOT/'tokens/pyroswift.tokens.json').read_text())
def resolve(token):
    value=token['$value']
    if isinstance(value,str) and value.startswith('{'):
        obj=t
        for x in value[1:-1].split('.'):obj=obj[x]
        return resolve(obj)
    return value
def luminance(s):
    a=[int(s[i:i+2],16)/255 for i in (1,3,5)]
    return sum(w*(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x,w in zip(a,(.2126,.7152,.0722)))
def ratio(a,b):
    hi,lo=sorted([luminance(a),luminance(b)],reverse=True);return (hi+.05)/(lo+.05)
colors={}
for mode,q in t['semantic'].items():
    colors[mode]={f'{g}.{k}':hexof(resolve(o)) for g,vals in q.items() for k,o in vals.items() if g!='border'}
def getrow(name,kind):
    file=f'pyroswift_lockup_{kind}_positive_RGB.svg'; x=metrics[file]
    return f"| {name} | {x['minWidthPx']} px | {x['inkAtMinimumPx']:.2f} px |"
opt_rows='\n'.join([getrow('Navigation','horizontal-nav'),getrow('Full horizontal','horizontal'),getrow('Compact vertical','vertical-compact'),getrow('Gallery vertical','vertical-gallery')])
avrows='\n'.join(f"| {label} | {pct(q['visibleHeight'])} | {signed(q['offsetX'])}, {signed(q['offsetY'])} | {safe} |" for label,q,safe in [('Circular',av['circle'],'r = 38% of canvas; 2% ring'),('GitHub',av['github'],'72% square; dark micro optical'),('App / Steam',av['app'],'75% square; no baked border')])
colorrows='\n'.join(f"| {name} | {q['surface.canvas']} / {q['surface.elevated']} | {q['text.primary']} / {q['text.secondary']} | {q['text.accent']} | {min(ratio(q[f],q[b]) for f in ['text.primary','text.secondary','text.accent'] for b in ['surface.canvas','surface.elevated']):.2f}:1 |" for name,q in colors.items())
s='''# PyroSwift Studio — Brand Visual Identity System
**Release __V__ · Thermal Precision**

[Portable manual](PyroSwift_Brand_Identity_Manual.pdf) · [Interactive gallery and downloads](index.html) · [Machine-readable production rules](../assets/production-rules.json)

## 01 / One gesture, three jobs

PyroSwift makes complex things intelligible: **form, systems, worlds**. The swift's long wing, forked tail and single warm exposed edge are the master anchor. Identity is a behavior, not a logo repeated on every surface.

| Practice | Audience | Promise | Proof |
| --- | --- | --- | --- |
__PRACTICES__

**Fixed:** exact master silhouette, matte neutral surfaces, one ember family, orthogonal text hierarchy, calm space. **Flexible:** image scale, medium, surface polarity, information density, timing. The diagonal is a fold in print, a selected event in a tool, a path in a world. Nothing requires three separate logos.

### Composition

Use the 8 px spacing unit as a starting point; half-units are allowed for dense UI. Keep the typographic grid orthogonal; structure can run on a nominal +25° rising diagonal. Set a baseline 80% calm surface / 15% structure / at most 5% ember for routine pages, not a pixel-count claim. Content may occupy the canvas; branding does not need its own giant tile. Use 0/2/4 px corner profiles for identity artwork; actual platform controls, accessibility and touch target needs take precedence. No generic RGB glow, faux telemetry metrics, or orange wash as the default.

## 02 / Optical masters

The canonical [positive](../assets/logos/symbols/pyroswift_symbol_standalone_positive_RGB.svg) and [darkvoid](../assets/logos/symbols/pyroswift_symbol_standalone_darkvoid_RGB.svg) mark geometry remains unchanged from v2.0. The source polygon bounds are (21,21) to (740,804), excluding seam strokes, in the 760×825 grid. The dark master lifts the dorsal planes to maintain silhouette on low-light surfaces, not to invert the bird white. The six-plane micro drawing is an optical simplification, not a scaled 18-facet mesh.

- Below 16 CSS pixels: do not guarantee recognition; prefer the browser/platform's icon treatment.
- 16–31 CSS px: use the explicit light or dark micro variant, or adaptive favicon (test the actual consumer).
- 32 CSS px and up, or 8 mm print and up: standalone mark. Use the mono/stencil only when the medium calls for single ink. Physical apex tolerance must be established with a press, etch or stitch sample, not a desktop render.
- Under the lockup width floor, omit the wordmark instead of squeezing it. The nav-only optical cut has heavier strokes and tighter tracking; gallery keeps its quiet vertical gap.

| Approved lockup | Minimum asset width (CSS px) | Calculated wordmark ink height at minimum |
| --- | ---: | ---: |
__OPT_ROWS__

Master SVG lockups and social headers use outlined Space Grotesk artwork; no client font load is required. The geometry and source typography are rebuildable via `scripts/build-art.py` (font files hashed in the optical metric receipt). Editable application type remains Space Grotesk / Inter / JetBrains Mono. The exported lockups include SVG titles and descriptions; use a meaningful equivalent alt in their embedding context. Clear space: reserve at least 0.5× the visible wordmark capital height outside the art for lockups (1× on editorial/physical layouts); for a solitary symbol, preserve at least 8% of visible mark height as the external minimum. Do not count internal SVG padding as permission to crowd other elements.

Proofs: [actual pixel optical sheet](../assets/proofs/optical-proof-1x.png), [gallery and stencil](../assets/proofs/gallery-stencil-proof-1x.png), [measurement receipt](../assets/proofs/optical-metrics.json). View PNGs at 100%; pixels are 1:1. These are desktop raster/vector observations, not approval on every physical device or size.

## 03 / Surface and readable signals

sRGB is the measured baseline. The seven semantic roles in each mode are resolved before use. Functional text and controls are not logos; preserve accessible contrast for their true foreground, fill, state and size. The minimum below covers primary, secondary and accent text on both canvas and panel.

| Mode | Canvas / panel | Primary / secondary ink | Accent text | Minimum ratio |
| --- | --- | --- | --- | ---: |
__COLOR_ROWS__

Brand ember #EF4F24 on white gives 3.61:1; radiant #FF5E2B on white gives 3.05:1. Neither is suitable for normal white text. Use dark #08090C on #FF5E2B (6.53:1); its hover #FF8D61 gives 8.76:1. On light surfaces use accessible #B8320E ink, including visible focus indicators; reserve bright ember for decorative edges or independently tested fills. Status colors communicate through labels/shape as well as hue; never infer that a raw status swatch is a compliant text color. Test focus, disabled, hover, selected and error states for the actual product. Decorative hairlines are not the only control boundary.

Display-P3 is an optional art-only accent, separate from the tested semantic sRGB roles. APCA is supplementary guidance, not WCAG certification; no P3 hardware, APCA-font pairing, full UI, or assistive technology certification is claimed. See [WCAG text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html). Logotypes have a specific text-contrast exemption; design for legibility anyway.

### Typography + motion

- Space Grotesk: display and identity; regular airy gallery or bold quiet nav. Use prominent high contrast headlines, not all-uppercase long prose. Inter: editorial and UI, typical body 16px / 1.6 with 60–68ch reading measure; set mobile sizes by measured hierarchy. JetBrains Mono: meaningful IDs, numbers and captions, not decorative pseudo-code; tabular figures for comparable numbers. Localized content may use an appropriate script fallback; don't force Latin tracking onto CJK.
- Use animate-on-purpose motion, e.g. a trace reveals selection or a route is exposed. Baseline easing/durations are in tokens; reduced motion removes nonessential animation. No automatic moving siren, parallax, or hidden content behind a hover-only action.
- Art direction: show real content before the brand. Make print, UI and narrative world surfaces tangible through their medium; use a single exposed edge as a recurring relationship, not a decoration everywhere.

## 04 / Avatar and banner production

All avatar measurements refer to the visible polygon bounds in a square canvas (not its SVG viewBox), excluding seam strokes. Offsets are from centered visible bounds; positive X right, positive Y down. The GitHub dark masters use the six-plane optical cut for PR lists; app and editorial avatars retain the full mark. Use prepared opaque upload master where the platform applies its own mask, and the pre-masked art only for editorial preview.

| Crop | Visible height | X, Y compensation | Boundary |
| --- | ---: | --- | --- |
__AV_ROWS__

Use separate micro bot asset; do not put a wordmark inside a square avatar. The ember launch circle is a temporary campaign exception, not the everyday palette; revert when campaign completes. X header is 1500×500: keep the type in x=440–1020, y=70–430; the ember seam belongs beyond that title zone and away from the mark. See [crop proof](../assets/proofs/social-crop-study.png) for whole and center 1120×500 comparison. Platform chrome/resampling can change; actual platform upload inspection remains pending. The 1280×640 OpenGraph card identifies the brand kit, not an SDK or the license of unrelated software. PNGs are available for upload; SVG is the source-accurate artwork.

## 05 / Applications

[System overview](../assets/plates/plate_01_bento_system_overview.svg) · [Editorial study](../assets/plates/plate_02_design_stationery_monograph.svg) · [Actual token inspector specimen](../assets/plates/plate_03_tech_mesh_telemetry_workbench.svg) · [Original world concept](../assets/plates/plate_04_gaming_void_hud_hardware.svg) · [One-ink proof](../assets/plates/plate_05_spatial_signage_apparel_techpack.svg) · [Social masters](../assets/plates/plate_06_social_avatars_digital_presence.svg).

The content-first artwork is original editable vector concept work. The token inspector displays a real resolved semantic value but is not a shipped SDK UI; the scene is not game footage; the material study is not a press sample. Use [logo-off plate](../assets/proofs/logo-off.svg) to compare whether the family is apparent without name and mark. Formative study pending: ask five unfamiliar viewers to group these and describe the content type without division labels; retain misses and notes. Do not claim user-study approval until completed.

## 06 / Resolver, provenance and release gates

[Source tokens](../tokens/pyroswift.tokens.json) retain the `primitive.*` addresses. [Derived primitive source](../tokens/pyroswift.primitives.json) preserves that wrapper; [resolver](../tokens/pyroswift.resolver.json) selects its source followed by one semantic mode. [CSS](../tokens/pyroswift-tokens.css) preserves the same sRGB channel values. This follows [DTCG 2025.10 Resolver, ordering and aliases](https://www.designtokens.org/tr/2025.10/resolver/#aliases); DTCG is a published Community Group report, not a W3C Recommendation.

`npm run validate` checks source/asset structure, resolves all three modes in resolver order, validates types/unresolved+cycle failures, compares all 21 resolved semantic values to CSS and verifies 18 text pairs (six per mode). `npm run resolve` emits the resolved role table. This is a tested kit resolver, not a certification of every external importer.

`assets/production-rules.json` is the release record for measured optical thresholds, avatar geometry, safe zone, surface proportion and practice roles. The Markdown specification, portable PDF, HTML and captions are generated or synchronized from that record. The geometry source masters remain authoritative. `scripts/build-art.py` regenerates artwork and exact-size proofs; `scripts/build-docs.py` rebuilds this guide, the portal and PDF. Both require Inkscape, Python/Pillow, fontTools (art), ReportLab (manual) and locally available Space Grotesk regular/bold plus Inter regular. Set PYRO_FONT_DIR or individual PYRO_DISPLAY_REG, PYRO_DISPLAY_BOLD, PYRO_BODY_REG paths when fonts differ; match the input hashes to regenerate the same outlined art. No network at viewing time. The PDF is a visual review manual, not a tagged accessibility PDF; use the responsive HTML for a readable alternative.

Release checklist: run validation; inspect 1× proof sheets, dark/light and social crops; verify release version and asset links; inspect PDF pages; review text copy/license scope. Separate pending acceptance: actual physical print/etch/stitch, platform upload crops, P3 hardware/APCA typography, device/keyboard/screen reader checks and the formative logo-off review. Do not silently promote speculative imagery or a profile color experiment to the official brand.

**License**: [LICENSE](../LICENSE) remains unchanged. MIT applies to the specifically licensed tokens/tooling; marks, guidelines and artwork are separately reserved. No logo use implies endorsement. Blue combustion is a separate experimental direction, not part of this release.
'''
practices='\n'.join(f"| {name.capitalize()} | {k['audience']} | {k['promise']} | {k['proof']} |" for name,k in K.items())
s=s.replace('__V__',v).replace('__PRACTICES__',practices).replace('__OPT_ROWS__',opt_rows).replace('__AV_ROWS__',avrows).replace('__COLOR_ROWS__',colorrows)
(D/'specification.md').write_text(s)
# Accessible self-contained HTML preview, direct data URLs for downloads and all art; no extra network or JS libraries.
def uri(path):
    ext=path.suffix.lower();mime={'.svg':'image/svg+xml','.png':'image/png','.json':'application/json','.css':'text/css','.md':'text/markdown','.pdf':'application/pdf'}[ext]
    return 'data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode()
def raster(p,w=1200):
    b=subprocess.run(['inkscape',str(p),'--export-type=png','--export-filename=-','--export-width='+str(w)],capture_output=True,check=True).stdout
    im=Image.open(io.BytesIO(b)).convert('RGB');o=io.BytesIO();im.save(o,'JPEG',quality=91,optimize=True);return o.getvalue()
def preview(p,w=1200):return 'data:image/jpeg;base64,'+base64.b64encode(raster(p,w)).decode() if p.suffix=='.svg' else uri(p)
def download(path,label=None):
    return f'<a class="download" href="{uri(path)}" download="{E(path.name)}">{E(label or path.name)} <span aria-hidden="true">↘</span></a>'
logo=lambda tone:A/'logos/lockups'/f'pyroswift_lockup_horizontal-nav_{tone}_RGB.svg'
plate_files=sorted((A/'plates').glob('*.svg'))
labels=['One gesture. Three jobs.','Design / A fold is a decision.','Tech / Trust what resolves.','Gaming / The threshold.','Material / One-ink direction.','Presence / Masks and social masters.']
plate_html=''.join(f'<figure><img width="1600" height="900" loading="lazy" alt="{E(label)}" src="{preview(p)}"><figcaption><strong>{E(label)}</strong>{download(p,"SVG artwork")}</figcaption></figure>' for p,label in zip(plate_files,labels))
proof_html=''.join(f'<figure><img src="{uri(p)}" alt="{E(label)}" loading="lazy"><figcaption>{E(label)} {download(p,"Full-resolution PNG")}</figcaption></figure>' for p,label in [(A/'proofs/optical-proof-1x.png','Actual 1× optical proof'),(A/'proofs/gallery-stencil-proof-1x.png','Actual 1× gallery + stencil'),(A/'proofs/social-crop-study.png','Social crop study')])
swatches=''.join(f'<li><span class="swatch" style="background:var(--ps-{role.replace(".","-")});"></span><div><strong>{E(label)}</strong><code data-role="{role}"></code></div></li>' for role,label in [('surface.canvas','Canvas'),('surface.elevated','Panel'),('text.primary','Primary ink'),('text.secondary','Secondary ink'),('text.accent','Accent text'),('signal.ember','Signal')])
roles_download=''.join(download(ROOT/'tokens'/f,label) for f,label in [('pyroswift.tokens.json','Tokens JSON'),('pyroswift.primitives.json','Primitives JSON'),('pyroswift.resolver.json','Resolver JSON'),('pyroswift-tokens.css','CSS tokens')])
# Include all variants, not just those currently visible. Names explicit.
downloads=''.join('<details><summary>'+E(category)+'</summary><div class="files">'+''.join(download(p) for p in sorted(paths))+'</div></details>' for category,paths in [('Lockups', (A/'logos/lockups').glob('*.svg')),('Symbols', (A/'logos/symbols').glob('*.svg')),('Raster logos',(A/'logos/raster').glob('*.png')),('Social uploads and banners',list((A/'social/avatars').glob('*.png'))+list((A/'social/banners').glob('*'))),('Rules and measurements',[A/'production-rules.json',A/'proofs/optical-metrics.json',D/'specification.md'])])
css=(ROOT/'tokens/pyroswift-tokens.css').read_text()
page='''<!doctype html><html lang="en" data-vertical="design"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>PyroSwift Studio / Identity __V__</title><style>
__CSS__
*{box-sizing:border-box}body{margin:0;color:var(--ps-text-primary);background:var(--ps-surface-canvas);font:16px/1.6 var(--ps-font-body)}a{color:var(--ps-text-accent);text-underline-offset:4px}button{font:inherit;color:var(--ps-text-primary);background:var(--ps-surface-elevated);border:1px solid var(--ps-text-secondary);padding:10px 15px;cursor:pointer;min-height:44px}button[aria-pressed="true"]{border-bottom:4px solid var(--ps-text-accent);font-weight:700}a:focus-visible,button:focus-visible,summary:focus-visible{outline:3px solid var(--ps-text-accent);outline-offset:4px}hr{border:0;border-top:1px solid var(--ps-border-hairline)}header,main,footer{max-width:1360px;margin:auto;padding:0 clamp(20px,5vw,68px)}header{display:flex;gap:16px;flex-wrap:wrap;align-items:center;justify-content:space-between;padding-top:24px;padding-bottom:24px}header img{width:185px;height:auto}nav{display:flex;gap:18px;flex-wrap:wrap}section{padding:clamp(40px,7vw,84px) 0;border-top:1px solid var(--ps-border-hairline)}.kicker{font-family:var(--ps-font-mono);font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:var(--ps-text-secondary)}h1,h2,h3{font-family:var(--ps-font-display);line-height:1.08;letter-spacing:-.035em;margin:.3em 0 .5em}h1{font-size:clamp(54px,8.5vw,132px);max-width:10ch;font-weight:600}h2{font-size:clamp(34px,5.3vw,68px)}h3{font-size:28px}p{max-width:65ch}.hero{display:grid;grid-template-columns:1.05fr .95fr;gap:24px;align-items:center}.hero p{font-size:clamp(20px,2.5vw,29px);line-height:1.4;color:var(--ps-text-secondary)}.hero-visual{padding:clamp(18px,4vw,42px);background:var(--ps-surface-elevated)}.hero-visual img{width:100%;height:auto;display:block}.lead{color:var(--ps-text-secondary);font-size:20px}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}figure{margin:0;min-width:0}figure img{display:block;width:100%;height:auto;background:var(--ps-surface-elevated)}figcaption{padding:15px 0 20px;display:flex;gap:12px;justify-content:space-between;flex-wrap:wrap;align-items:baseline}figcaption strong{font-weight:500}details{padding:18px 0;border-bottom:1px solid var(--ps-border-hairline)}summary{font-size:20px;cursor:pointer;font-weight:600;min-height:44px}.files{display:flex;flex-wrap:wrap;gap:12px;align-items:baseline}.download{display:inline-block;overflow-wrap:anywhere;max-width:100%;text-decoration:underline;padding:8px 0}.swatches{list-style:none;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.swatches li{border:1px solid var(--ps-border-hairline);display:flex;gap:12px;align-items:center;padding:12px;min-width:0;background:var(--ps-surface-elevated)}.swatch{display:block;flex:0 0 36px;height:36px;border:1px solid var(--ps-text-secondary)}.swatches code{display:block;color:var(--ps-text-secondary);font-size:13px}.modes{display:flex;gap:8px;flex-wrap:wrap}.notes{border-left:4px solid var(--ps-text-accent);padding-left:16px}.soft{color:var(--ps-text-secondary)}footer{padding-top:30px;padding-bottom:70px}.practice{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;margin-top:34px}.practice article{border-top:2px solid var(--ps-text-accent);padding-top:10px}.practice p{color:var(--ps-text-secondary)}
@media(max-width:760px){.hero,.grid,.practice{grid-template-columns:1fr}.swatches{grid-template-columns:1fr 1fr}header{align-items:start}.hero-visual{max-width:500px}.swatches li{flex-wrap:wrap}}@media(max-width:400px){.swatches{grid-template-columns:1fr}nav{font-size:14px}}@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
</style></head><body><header><a href="#top"><img id="navmark" alt="PyroSwift Studio" src="__NAV_L__" width="900" height="224"></a><nav aria-label="Site sections"><a href="#system">System</a><a href="#optics">Optics</a><a href="#polarity">Colour</a><a href="#library">Library</a></nav></header><main id="top"><section class="hero"><div><div class="kicker">Identity / release __V__</div><h1>Form.<br>Systems.<br>Worlds.</h1><p>Thermal precision. One fold, one edge, one reveal.</p><a href="#system">Explore the three practices ↓</a></div><div class="hero-visual"><img id="hero-mark" alt="Faceted PyroSwift bird with warm exposed trailing edges" width="760" height="825" src="__MARK_L__"></div></section>
<section id="system"><div class="kicker">01 / Content first</div><h2>One gesture. Three jobs.</h2><p class="lead">The same decision becomes an editorial fold, a chosen event, and a route through a world. The studios share a signature, not a repeated poster.</p><div class="practice">__PRACTICES__</div><div class="grid">__PLATES__</div><figure><img alt="Original logo-off content comparison: editorial fold, token interface and world scene" src="__OFF__"><figcaption><strong>Logo-off comparison / formative test pending</strong></figcaption></figure></section>
<section id="optics"><div class="kicker">02 / Production scale</div><h2>Read it before you ship it.</h2><p class="lead">16–31 px: micro. 32 px and up: symbol. 160 px and up: navigation or compact. 240 px and up: full horizontal or gallery. No miniature wordmark.</p><div class="grid">__PROOFS__</div><p class="notes">Preview scales with your screen. Download the original proof and open at 100% for real pixel sizes. The print and physical-device claims are pending.</p></section>
<section id="polarity"><div class="kicker">03 / Surface and signal</div><h2>Three polarities. One accent.</h2><div class="modes" aria-label="Preview color mode">__MODES__</div><ul class="swatches">__SWATCHES__</ul><p>Primitive wrapper and mode aliases actually resolve. All 21 roles agree with shipped CSS; 18 base text pairs pass 4.5:1 or greater on sRGB. Runtime focus and product states must be tested separately. P3 art is optional, not the functional color baseline.</p><div class="files">__TOKENS__</div></section>
<section id="library"><div class="kicker">04 / Production library</div><h2>Take the correct file.</h2><p>Outlined publication masters, optical variants, upload-ready PNGs, machine-readable rules. The original artwork is separately reserved; tokens and tooling are licensed as described in the repository LICENSE.</p>__DOWNLOADS__</section></main><footer><p class="soft">Visual concept work and desktop proofs only. Physical printing, platform chrome, P3 hardware, assistive-technology and unfamiliar-viewer approval remain pending. Blue combustion is a separate exploratory issue.</p></footer><script>
const colours=__COLORS__;const nav={light:__NAVL_JSON__,dark:__NAVD_JSON__};const marks={light:__MARKL_JSON__,dark:__MARKD_JSON__};
function setMode(name){document.documentElement.dataset.vertical=name==='design-alabaster'?'design':name==='tech-obsidian'?'tech':'gaming';const dark=name!=='design-alabaster';document.getElementById('navmark').src=nav[dark?'dark':'light'];document.getElementById('hero-mark').src=marks[dark?'dark':'light'];document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===name));document.querySelectorAll('[data-role]').forEach(e=>e.textContent=colours[name][e.dataset.role]);}
document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));setMode('design-alabaster');</script></body></html>'''
marks=lambda tone:uri(A/'logos/symbols'/f'pyroswift_symbol_standalone_{tone}_RGB.svg')
pract_html=''.join(f'<article><div class="kicker">0{i+1} / {E(n)}</div><h3>{E(x["promise"])}</h3><p>{E(x["proof"])}</p></article>' for i,(n,x) in enumerate(K.items()))
replaces={'__V__':v,'__CSS__':css,'__NAV_L__':uri(logo('positive')),'__MARK_L__':marks('positive'),'__PRACTICES__':pract_html,'__PLATES__':plate_html,'__OFF__':preview(A/'proofs/logo-off.svg'),'__PROOFS__':proof_html,'__MODES__':''.join(f'<button type="button" data-mode="{k}" aria-pressed="{str(i==0).lower()}">{["Design","Tech","Gaming"][i]}</button>' for i,k in enumerate(colors)),'__SWATCHES__':swatches,'__TOKENS__':roles_download,'__DOWNLOADS__':downloads,'__COLORS__':json.dumps(colors),'__NAVL_JSON__':json.dumps(uri(logo('positive'))),'__NAVD_JSON__':json.dumps(uri(logo('darkvoid'))),'__MARKL_JSON__':json.dumps(marks('positive')),'__MARKD_JSON__':json.dumps(marks('darkvoid'))}
for k,val in replaces.items():page=page.replace(k,val)
(D/'index.html').write_text(page)
# A landscape review manual, with the same art and rule record. Use vector assets for manufacturing.
FONTDIR=Path(os.environ.get('PYRO_FONT_DIR','/usr/share/fonts/truetype/artifacts'))
for n,env,default in [('Display','PYRO_DISPLAY_REG','space-grotesk/SpaceGrotesk_400Regular.ttf'),('DisplayBold','PYRO_DISPLAY_BOLD','space-grotesk/SpaceGrotesk_700Bold.ttf'),('Body','PYRO_BODY_REG','inter/Inter_400Regular.ttf')]:
    pdfmetrics.registerFont(TTFont(n,os.environ.get(env,str(FONTDIR/default))))
W,H=landscape(A4); LIGHT='#F7F6F4'; INK='#0F0F13'; MUTED='#4A4E57'; TECH='#111317'; SILVER='#BAC2D0'; EMBER='#B8320E'; HOT='#FF5E2B'
c=canvas.Canvas(str(D/'PyroSwift_Brand_Identity_Manual.pdf'),pagesize=(W,H),invariant=1)
c.setTitle('PyroSwift Studio — Brand Visual Identity Standards Manual v'+v);c.setAuthor('PyroSwift Studio')
def fill(v):c.setFillColor(HexColor(v))
def box(x,y,w,h,col):fill(col);c.rect(x,H-y-h,w,h,stroke=0,fill=1)
def ln(x1,y1,x2,y2,col='#DDD9D0',width=1):c.setStrokeColor(HexColor(col));c.setLineWidth(width);c.line(x1,H-y1,x2,H-y2)
def txt(x,y,s,size=12,col=INK,font='Body'):
    c.setFont(font,size);fill(col);c.drawString(x,H-y,s)
def wrap(x,y,s,maxw,size=13,lead=19,col=MUTED,font='Body'):
    row='';cur=y
    for word in s.split():
        candidate=(row+' '+word).strip()
        if pdfmetrics.stringWidth(candidate,font,size)>maxw and row:
            txt(x,cur,row,size,col,font);cur+=lead;row=word
        else:row=candidate
    if row:txt(x,cur,row,size,col,font);cur+=lead
    return cur
def image(p,x,y,w,h,bg=None):
    if p.suffix=='.svg':
        b=subprocess.run(['inkscape',str(p),'--export-type=png','--export-filename=-','--export-width=1800'],capture_output=True,check=True).stdout
        im=Image.open(io.BytesIO(b)).convert('RGBA')
    else:im=Image.open(p).convert('RGBA')
    if bg:
        bgim=Image.new('RGBA',im.size,bg);bgim.alpha_composite(im);im=bgim
    ar=min(w/im.width,h/im.height);ww=im.width*ar;hh=im.height*ar
    c.drawImage(ImageReader(im),x+(w-ww)/2,H-y-(h+hh)/2,ww,hh,mask='auto')
pg=0
def start(label,tone='light'):
    global pg
    pg+=1;dark=tone=='dark';bg=TECH if dark else LIGHT;col=SILVER if dark else MUTED
    box(0,0,W,H,bg);txt(32,30,'PYROSWIFT STUDIO  /  IDENTITY '+v,10,col,'DisplayBold');c.setFont('Body',10);fill(col);c.drawRightString(W-32,H-30,label)
    ln(32,42,W-32,42,'#414854' if dark else '#DDD9D0')
    ln(32,H-34,W-32,H-34,'#414854' if dark else '#DDD9D0')
    txt(32,H-16,'BRAND VISUAL IDENTITY / DESKTOP PROOF',9,col);c.setFont('Body',9);fill(col);c.drawRightString(W-32,16,f'{pg:02d}')
def end():c.showPage()
start('MANUAL / RELEASE '+v)
txt(40,100,'THERMAL PRECISION',14,EMBER,'DisplayBold')
txt(40,196,'Form.',76,INK,'DisplayBold');txt(40,281,'Systems.',76,INK,'DisplayBold');txt(40,366,'Worlds.',76,INK,'DisplayBold')
wrap(42,429,'One fold, one edge, one reveal. A studio identity made to work without repeating the bird.',350,19,26)
image(A/'logos/symbols/pyroswift_symbol_standalone_positive_RGB.svg',470,68,324,414,LIGHT)
txt(42,525,'PRODUCTION STANDARD  /  v'+v,12,MUTED,'DisplayBold');end()
def plate_page(number,title,p,dark=False):
    start(number,'dark' if dark else 'light');col=LIGHT if dark else INK
    txt(32,86,title,27,col,'DisplayBold')
    image(p,32,100,W-64,H-154,TECH if dark else LIGHT);end()
plate_page('01 / SYSTEM','One gesture. Three jobs.',plate_files[0])
start('02 / OPTICAL MASTERS')
txt(32,83,'Choose the optical cut.',30,INK,'DisplayBold')
txt(32,111,'Measured wordmark ink height at the nominated floor',12,MUTED)
yy=145
for name,key in [('Navigation','horizontal-nav'),('Full horizontal','horizontal'),('Compact vertical','vertical-compact'),('Gallery vertical','vertical-gallery')]:
    q=metrics['pyroswift_lockup_'+key+'_positive_RGB.svg'];ln(32,yy-15,320,yy-15)
    txt(32,yy,name,14,INK,'DisplayBold');txt(32,yy+20,f'{q["minWidthPx"]} px floor  /  {q["inkAtMinimumPx"]:.2f} px ink',12,MUTED);yy+=64
wrap(32,432,'Below 160px omit the wordmark. Micro 16–31px; canonical standalone from 32px. SVG output is outlined. Keep an external quiet margin.',290,12,18)
image(A/'proofs/optical-proof-1x.png',350,120,460,420)
txt(350,539,'Scaled manual preview; use original PNG at 100% for exact pixels.',10,MUTED);end()
start('03 / COLOR + ACCESS')
txt(32,84,'The edge signals. The text reads.',30,INK,'DisplayBold')
for i,(mode,q) in enumerate(colors.items()):
    x=32+i*266; y=124
    box(x,y,245,207,q['surface.canvas']);box(x+14,y+14,217,70,q['surface.elevated'])
    txt(x+23,y+43,'PRIMARY INK',14,q['text.primary'],'DisplayBold');txt(x+23,y+66,'Secondary and accent',12,q['text.secondary'])
    txt(x+14,y+125,mode.replace('-',' ').title(),17,q['text.primary'],'DisplayBold')
    txt(x+14,y+158,'Read the active state',13,q['text.accent'])
    box(x+14,y+179,217,3,q['signal.ember'])
    rr=min(ratio(q[f],q[b]) for f in ['text.primary','text.secondary','text.accent'] for b in ['surface.canvas','surface.elevated'])
    txt(x,y+231,f'Minimum {rr:.2f}:1 / base text roles',13,MUTED)
txt(32,411,'Six normal-text pairs per mode; all 18 pass ≥4.5:1 on sRGB.',16,INK,'DisplayBold')
wrap(32,444,'White on #EF4F24 is 3.61:1; white on #FF5E2B is 3.05:1. Dark ink on radiant ember passes 6.53:1. P3 art is optional; it does not replace the semantic baseline. Test actual product states and non-text controls.',W-64,14,21)
end()
for i,p in enumerate(plate_files[1:],start=4):plate_page(f'{i:02d} / {["DESIGN","TECH","GAMING","MATERIAL","PRESENCE"][i-4]}',labels[i-3],p,dark=i in [5,6])
start('09 / FIELD CHECKS');txt(32,84,'Verify before declaring the release done.',29,INK,'DisplayBold')
txt(32,125,'SOCIAL VISIBLE HEIGHT / OFFSET',14,EMBER,'DisplayBold')
yy=155
for name,q in [('Circle',av['circle']),('GitHub',av['github']),('App',av['app'])]:
    txt(32,yy,name,16,INK,'DisplayBold');txt(149,yy,f'{pct(q["visibleHeight"])}  /  {signed(q["offsetX"])}, {signed(q["offsetY"])}',14,MUTED);yy+=34
image(A/'proofs/social-crop-study.png',32,265,385,144)
image(A/'proofs/gallery-stencil-proof-1x.png',32,410,385,126)
txt(450,125,'RELEASE GATES',14,EMBER,'DisplayBold')
checks=[('Verified','3 token modes, 21 CSS roles, 18 text pairs and rejection controls.'),('Verified','Outlined masters; real-pixel and center crop proofs; version parity.'),('Pending','Platform profile chrome/resampling and device accessibility testing.'),('Pending','Physical material samples and unfamiliar-viewer research.'),('Separate','Blue-fire experiments require their own review; official ember remains.')]
yy=152
for st,desc in checks:
    txt(450,yy,st,14,INK,'DisplayBold');yy=wrap(450,yy+20,desc,347,12,17,MUTED)+14
end();c.save();print(f'Built Markdown, self-contained portal and {pg}-page print-review manual v{v}.')
