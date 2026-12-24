# PyroSwift Studio — Brand Visual Identity System
**Release 2.1.0 · Thermal Precision**

[Portable manual](PyroSwift_Brand_Identity_Manual.pdf) · [Interactive gallery and downloads](index.html) · [Machine-readable production rules](../assets/production-rules.json)

## 01 / One gesture, three jobs

PyroSwift makes complex things intelligible: **form, systems, worlds**. The swift's long wing, forked tail and single warm exposed edge are the master anchor. Identity is a behavior, not a logo repeated on every surface.

| Practice | Audience | Promise | Proof |
| --- | --- | --- | --- |
| Design | Readers and makers | Complex form, made intelligible. | An editorial study of a single fold. |
| Tech | Builders and operators | Complex systems, made inspectable. | A semantic token resolved to its visible surface. |
| Gaming | Players and worldbuilders | Complex worlds, made discoverable. | A navigable threshold shown as an original scene concept. |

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
| Navigation | 160 px | 14.34 px |
| Full horizontal | 240 px | 17.69 px |
| Compact vertical | 160 px | 15.90 px |
| Gallery vertical | 240 px | 11.94 px |

Master SVG lockups and social headers use outlined Space Grotesk artwork; no client font load is required. The geometry and source typography are rebuildable via `scripts/build-art.py` (font files hashed in the optical metric receipt). Editable application type remains Space Grotesk / Inter / JetBrains Mono. The exported lockups include SVG titles and descriptions; use a meaningful equivalent alt in their embedding context. Clear space: reserve at least 0.5× the visible wordmark capital height outside the art for lockups (1× on editorial/physical layouts); for a solitary symbol, preserve at least 8% of visible mark height as the external minimum. Do not count internal SVG padding as permission to crowd other elements.

Proofs: [actual pixel optical sheet](../assets/proofs/optical-proof-1x.png), [gallery and stencil](../assets/proofs/gallery-stencil-proof-1x.png), [measurement receipt](../assets/proofs/optical-metrics.json). View PNGs at 100%; pixels are 1:1. These are desktop raster/vector observations, not approval on every physical device or size.

## 03 / Surface and readable signals

sRGB is the measured baseline. The seven semantic roles in each mode are resolved before use. Functional text and controls are not logos; preserve accessible contrast for their true foreground, fill, state and size. The minimum below covers primary, secondary and accent text on both canvas and panel.

| Mode | Canvas / panel | Primary / secondary ink | Accent text | Minimum ratio |
| --- | --- | --- | --- | ---: |
| design-alabaster | #F7F6F4 / #FFFFFF | #0F0F13 / #4A4E57 | #B8320E | 5.55:1 |
| tech-obsidian | #111317 / #1A1D24 | #F7F6F4 / #BAC2D0 | #FF5E2B | 5.53:1 |
| gaming-void | #08090C / #13161E | #F7F6F4 / #BAC2D0 | #FF5E2B | 5.93:1 |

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
| Circular | 58% | -1.2%, -1% | r = 38% of canvas; 2% ring |
| GitHub | 66% | -1%, -1% | 72% square; dark micro optical |
| App / Steam | 68% | -1%, -1% | 75% square; no baked border |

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
