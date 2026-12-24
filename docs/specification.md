# PyroSwift Studio Brand Visual Identity System
**Release 2.1.0 · Thermal Precision**

[Portable PDF manual](PyroSwift_Brand_Identity_Manual.pdf) · [Interactive gallery and downloads](index.html) · [Machine-readable production rules](../assets/production-rules.json)

## 01 / Visual architecture

PyroSwift works across three practices: **Design, Tech, and Gaming**. The faceted swift mark establishes the core grammar (matte neutral planes, a +25° rising fold, and a single warm ember edge), allowing each practice to share one recognizable signature without stamping the logo across every surface.

| Practice | Audience | Promise | Visual study |
| --- | --- | --- | --- |
| Design | Readers and makers | Complex form, made clear. | A folded matte aluminum study resting on honed alabaster with one exposed ember edge. |
| Tech | Builders and operators | Complex systems, made inspectable. | Precision-machined obsidian plates paired with verified semantic design tokens. |
| Gaming | Players and worldbuilders | Complex worlds, made navigable. | A dark basalt threshold where a single inlaid seam traces the route ahead. |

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
| Navigation | 160 px | 14.34 px |
| Full horizontal | 240 px | 17.69 px |
| Compact vertical | 160 px | 15.90 px |
| Gallery vertical | 240 px | 11.94 px |

All distribution lockups, division marks (`DESIGN`, `TECH`, `GAMING`, locked to a consistent 38 px optical cap height), and social headers ship with outlined Space Grotesk paths so they render reliably without webfont loads. Live applications use Space Grotesk, Inter, and JetBrains Mono. Reserve external clear space of at least 0.5x visible wordmark cap height around lockups (1x in print or editorial layouts) and at least 8% of visible mark height around a standalone symbol.

Reference sheets: [1x optical proof](../assets/proofs/optical-proof-1x.png), [1x gallery and stencil proof](../assets/proofs/gallery-stencil-proof-1x.png), and [optical metrics receipt](../assets/proofs/optical-metrics.json). View the PNG proofs at 100% zoom for exact CSS pixel rendering.

## 03 / Surface polarities and contrast

All functional contrast checks run against the sRGB baseline. Each mode resolves seven semantic roles before rendering. The table below lists the lowest contrast ratio across primary, secondary, and accent text on both canvas and elevated panel surfaces.

| Mode | Canvas / panel | Primary / secondary ink | Accent text | Minimum ratio |
| --- | --- | --- | --- | ---: |
| design-alabaster | #F7F6F4 / #FFFFFF | #0F0F13 / #4A4E57 | #B8320E | 5.55:1 |
| tech-obsidian | #111317 / #1A1D24 | #F7F6F4 / #BAC2D0 | #FF5E2B | 5.53:1 |
| gaming-void | #08090C / #13161E | #F7F6F4 / #BAC2D0 | #FF5E2B | 5.93:1 |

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
| Circular | 58% | -1.2%, -1% | r = 38% of canvas; 2% outer ring |
| GitHub Org | 66% | -1%, -1% | 72% square; canonical darkvoid mark |
| App / Steam | 68% | -1%, -1% | 75% square; borderless |

Avoid placing wordmarks inside square avatars. The ember launch circle is reserved for temporary campaign windows; return to obsidian or alabaster once the campaign ends. On the 1500x500 X header, both the wordmark and the complete swift sit inside the 1120x500 center crop (`x = 190..1310`) so narrow viewports keep the full composition intact. See [social banner crop study](../assets/proofs/social-crop-study.png). The 1280x640 OpenGraph banner identifies this visual identity kit.

## 05 / Editorial plates and logo-off study

[System overview](../assets/plates/plate_01_bento_system_overview.svg) · [Design fold study](../assets/plates/plate_02_design_stationery_monograph.svg) · [Tech hardware and tokens](../assets/plates/plate_03_tech_mesh_telemetry_workbench.svg) · [Gaming threshold study](../assets/plates/plate_04_gaming_void_hud_hardware.svg) · [Material stencil proof](../assets/plates/plate_05_spatial_signage_apparel_techpack.svg) · [Social presence masters](../assets/plates/plate_06_social_avatars_digital_presence.svg).

Source 4:3 editorial studies live in `assets/artwork/` and are embedded into Plates 01 through 04 and the [logo-off family check](../assets/proofs/logo-off.svg) so teams can evaluate whether all three practices feel cohesive without marks or division labels.

## 06 / Tokens and builds

[Source tokens](../tokens/pyroswift.tokens.json) keep the `primitive.*` namespace intact. [Derived primitives](../tokens/pyroswift.primitives.json) preserve that wrapper so [the resolver](../tokens/pyroswift.resolver.json) can merge primitives before applying one semantic mode, following the [DTCG 2025.10 Resolver specification](https://www.designtokens.org/tr/2025.10/resolver/#aliases). [CSS tokens](../tokens/pyroswift-tokens.css) mirror the resolved sRGB values.

Run `npm run validate` to verify JSON/SVG/PNG structure, resolve all three polarity modes, confirm 21 semantic-to-CSS role matches, check 18 normal-text contrast pairs, and assert four negative alias controls fail as expected. Run `npm run resolve` to print the resolved role table.

`assets/production-rules.json` drives `scripts/build-art.py` (outlined lockups, micro symbols, social masters, plates, and 1x proofs) and `scripts/build-docs.py` (this specification, the offline HTML gallery, and the 10-page PDF manual). Both scripts run offline using Python 3, Pillow, fontTools, ReportLab, either `resvg-py` or Inkscape, and local Space Grotesk, Inter, and JetBrains Mono TTF files via `PYRO_FONT_DIR`.

**License:** Design tokens and build scripts are licensed under MIT ([LICENSE](../LICENSE)). Brand marks, editorial artwork, and guidelines remain reserved.
