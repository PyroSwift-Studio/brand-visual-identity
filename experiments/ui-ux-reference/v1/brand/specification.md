# PyroSwift Studio Brand Visual Identity Specification

**Release 2.2.0 · Dual-Temperature Precision**

[PDF Brand Book](PyroSwift_Brand_Identity_Manual.pdf) · [Interactive Brand Book](index.html) · [Design Direction](../DESIGN.md) · [Production Rules JSON](../assets/production-rules.json)

## 1. Brand Architecture

PyroSwift Studio works across three practices: Design, Tech, and Gaming. All three share one 18-facet swift silhouette, matte architectural neutrals, and a dual-temperature thermal color system built from **Ember** (primary ignition) and **Cobalt Flame** (peak-heat precision).

| Practice | Audience | Focus | Visual proof |
| --- | --- | --- | --- |
| Design | Readers and makers | Make complex form intelligible. | A folded anthracite sculpture on warm alabaster with a single recessed thermal seam. |
| Tech | Builders and operators | Make complex systems inspectable. | Machined obsidian planes meeting along a calibrated cobalt seam. |
| Gaming | Players and worldbuilders | Make complex worlds discoverable. | An ember walkway guiding the traveler toward a contained cobalt chamber. |

### Fixed vs. flexible rules

Keep these constant across every touchpoint: the canonical swift silhouette, matte neutral grounds, the Ember and Cobalt Flame color tokens, orthogonal text grids, and generous breathing room. Adjust image scale, light or dark surface polarity, information density, and transition timing to fit each medium.

### Composition and proportion

- Base spacing unit: `8 px` (`4 px` half-units for compact UI controls).
- Corner radii: `0 px` for frames and editorial imagery, `2 px` for elevated panels, `4 px` for interactive controls. Platform accessibility and 44 px touch targets take precedence over rigid corners.
- Surface proportion on routine pages: at least `80%` neutral canvas, roughly `15%` structural graphite or slate, and at most `5%` combined thermal color.
- Temperature lead rule: let one temperature lead per surface. Pair Ember and Cobalt on the same screen only when their contrast separates two clear roles (for example, an Ember primary route paired with a Cobalt research highlight). Avoid background grids, ambient glow halos, and full-surface color washes.

## 2. Marks and Optical Floors

The canonical [positive](../assets/logos/symbols/pyroswift_symbol_standalone_positive_RGB.svg) and [darkvoid](../assets/logos/symbols/pyroswift_symbol_standalone_darkvoid_RGB.svg) swift geometry is unchanged from v2.0. Visible polygon bounds run from `(21, 21)` to `(740, 804)` inside the `760 × 825` source grid (excluding `0.65 px` seam strokes). On dark surfaces, the dorsal planes lift into cool slate so the bird silhouette stays legible without inverting the mark to flat white.

### Primary vs. secondary mark

- **Ember Master (default):** Use across studio websites, product headers, social profiles, banners, and co-branding lockups.
- **Cobalt Thermal Seam (approved secondary mark):** Promoted from the issue #2 study into `assets/logos/` (`pyroswift_symbol_cobalt-seam_*` and `pyroswift_lockup_cobalt-seam_*`). It keeps the exact 18-facet silhouette while shifting only the ventral belly keel to flat Cobalt (`#214FDF` on light, `#75A7FF` on dark) and turning remaining warm bevels neutral. Reserve it for R&D monographs, engineering benchmarks, and precision tool editions. Never place Ember and Cobalt marks side by side as competing headers.
- **Single-ink fallback:** Use the [knockout stencil](../assets/logos/symbols/pyroswift_symbol_stencil_1color_knockout.svg) or solid silhouette whenever physical printing, etching, or embroidery allows one ink. Establish physical apex tolerances on an actual press or stitch sample rather than a desktop render.

### Size thresholds

- **Under 16 CSS px:** Do not force the swift mark; defer to platform icon fallbacks.
- **16–31 CSS px:** Use the 6-plane optical micro cut (Ember light/dark, Cobalt light/dark, or adaptive favicon).
- **32 CSS px+ (or 8 mm+ print):** Use the 18-facet standalone symbol.
- **Below 160 CSS px width:** Drop the wordmark and show the standalone symbol instead of shrinking type below legible ink height.

| Approved lockup | Minimum width (CSS px) | Wordmark ink height at minimum |
| --- | ---: | ---: |
| Horizontal nav (Ember and Cobalt) | 160 px | 14.34 px |
| Full horizontal (Ember and Cobalt) | 240 px | 17.69 px |
| Compact vertical (Ember) | 160 px | 15.90 px |
| Gallery vertical (Ember) | 240 px | 11.94 px |

All master SVG lockups and social headers use outlined Space Grotesk paths with zero client font dependency. Clear space: keep at least `0.5×` visible wordmark cap height outside lockups (`1×` on editorial and print layouts), and at least `8%` of visible mark height around standalone symbols. Do not count internal SVG padding as permission to crowd neighboring elements.

Reference proofs: [1× optical proof](../assets/proofs/optical-proof-1x.png), [gallery and stencil proof](../assets/proofs/gallery-stencil-proof-1x.png), [Cobalt 1× icon proof](../experiments/blue-combustion/proofs/01-icons-1x.png), and [optical metrics receipt](../assets/proofs/optical-metrics.json). View 1× PNGs at 100% zoom.

## 3. Dual-Temperature Color and Accessibility

All contrast figures below are computed on opaque sRGB values using the WCAG 2.x relative luminance formula and enforced automatically by `npm run validate`.

| Mode | Canvas / panel | Primary / secondary ink | Ember text (`>=4.5:1`) | Cobalt text (`>=4.5:1`) | Control border (`>=3.0:1`) |
| --- | --- | --- | --- | --- | --- |
| `design-alabaster` | `#F7F6F4` / `#FFFFFF` | `#0F0F13` / `#4A4E57` | `#B8320E` (5.55:1) | `#163EAA` (8.44:1) | `#8A8479` (3.44:1) |
| `tech-obsidian` | `#111317` / `#1A1D24` | `#F7F6F4` / `#BAC2D0` | `#FF5E2B` (5.53:1) | `#9BC5FF` (9.50:1) | `#6D7688` (3.69:1) |
| `gaming-void` | `#08090C` / `#13161E` | `#F7F6F4` / `#BAC2D0` | `#FF5E2B` (5.93:1) | `#9BC5FF` (10.18:1) | `#6D7688` (3.96:1) |

### Practical color guardrails

- **Primary CTAs:** White text on `#EF4F24` measures `3.61:1` and on `#FF5E2B` measures `3.05:1`, both below AA for normal text. On dark surfaces, set `#08090C` ink on `#FF5E2B` (`6.53:1`) with `#FF8D61` hover (`8.76:1`). On light surfaces, use `#B8320E` for accessible accent text and focus rings (`5.55:1` on canvas, `5.99:1` on white) or solid `#0F0F13` buttons with `#F7F6F4` text.
- **Cobalt edges and labels:** Use `--ps-signal-cobalt` (`#214FDF` light at `5.99:1`, `#75A7FF` dark at `7.73:1`) for non-text precision seams and active research indicators. Use `--ps-text-cobalt` (`#163EAA` light at `8.44:1`, `#9BC5FF` dark at `10.47:1`) for research labels and technical callouts.
- **Status color separation:** Keep `success` (`#1F9D6B`), `info` (`#28B5E1`), `warning` (`#E5A91A`), and `destructive` (`#E12D53`) paired with explicit text labels and icons. Never use raw status fills as small text on light paper (`#28B5E1` on `#F7F6F4` is `2.21:1`; `#1F9D6B` is `3.19:1`).
- **Control boundaries:** Use `--ps-border-control` (`#8A8479` light, `#6D7688` dark) on buttons, inputs, and interactive cards so every control edge passes WCAG 1.4.11 (`>= 3.0:1`). Reserve `--ps-border-hairline` strictly for non-interactive section dividers.
- **Wide gamut:** Display-P3 art accents (`--ps-art-ember`) are progressive visual enhancements and never override tested sRGB semantic tokens.

## 4. Typography and Motion

- **Space Grotesk (display):** Mirrors the angular geometry of the swift mark. Use bold for compact headings and regular for large editorial display. Avoid long uppercase prose.
- **Inter (body and UI):** Default body at `16 px / 1.6` with a `60–68 ch` reading measure. Use native script fallbacks (`Noto Sans CJK SC`) for localized copy without applying Latin tracking to CJK characters.
- **JetBrains Mono (technical specs):** Reserved for token names, hex values, dimensions, and tabular numbers. Avoid wide-tracked decorative uppercase headers.
- **Motion (`MOTION 1`):** Restrict motion to purposeful state feedback (`180 ms` micro snap, `360 ms` panel glide, `620 ms` hero). Disable non-essential transitions under `prefers-reduced-motion: reduce`. No looping pulses or hover-only content.

## 5. Social Avatars and Banners

Avatar sizing is measured against visible polygon bounds (excluding seam strokes), with positive X right and positive Y down from canvas center. Upload opaque master PNGs where platforms apply their own masks; use pre-masked SVGs for editorial previews only.

| Format | Visible mark height | Center offset (X, Y) | Safe zone and notes |
| --- | ---: | ---: | --- |
| Circular (X / Discord / YouTube) | 58% | -1.2%, -1% | `r = 38%` of canvas; `2%` anti-bleed ring |
| GitHub Org | 66% | -1%, -1% | `72%` square; dark 6-plane micro cut for PR list clarity |
| App / Steam | 68% | -1%, -1% | `75%` square; no baked outer border |

Keep wordmarks out of square avatars and use the separate `64 px` micro bot icon for automated accounts. The ember launch circle is a temporary campaign asset; return to obsidian or alabaster masters afterward. On the `1500 × 500` X header, keep typography inside `x = 440–1020`, `y = 70–430` so the ember seam stays clear of the title zone. See [social crop study](../assets/proofs/social-crop-study.png).

## 6. Tokens, Validation, and Release Gates

[pyroswift.tokens.json](../tokens/pyroswift.tokens.json) holds the canonical DTCG 2025.10 source under `primitive.*` and `semantic.*`. [pyroswift.primitives.json](../tokens/pyroswift.primitives.json) exports the wrapped primitive tree, [pyroswift.resolver.json](../tokens/pyroswift.resolver.json) selects primitives plus one vertical mode, and [pyroswift-tokens.css](../tokens/pyroswift-tokens.css) mirrors every resolved sRGB value.

Running `npm run validate` verifies:
- JSON schema structure, valid aliases, and rejection of missing aliases, cycles, and type mismatches.
- Exact parity between resolved DTCG values and CSS custom properties across all 30 semantic roles (10 per mode).
- 24 normal-text sRGB contrast pairs (`>= 4.5:1`) and 18 non-text control/signal pairs (`>= 3.0:1`).
- Version parity across `package.json`, `assets/production-rules.json`, `assets/proofs/optical-metrics.json`, `README.md`, `docs/specification.md`, and `docs/index.html`.
- Outlined vector paths (zero live `<text>` nodes) across all Ember and Cobalt lockups and social banners.

Rebuild the interactive HTML Brand Book and print PDF locally with `node scripts/build-brand-book.mjs` (Node.js + Google Chrome/Chromium). Physical print/etch/embroidery tests, live platform upload checks, Display-P3 hardware calibration, assistive-technology testing, and unfamiliar-viewer research (`experiments/blue-combustion/FORMATIVE-TEST-BLANK.csv`) remain open acceptance gates outside desktop validation.

## License

Tokens and scripts are MIT-licensed under [LICENSE](../LICENSE). Marks, editorial artwork, and brand book layouts remain separately reserved.
