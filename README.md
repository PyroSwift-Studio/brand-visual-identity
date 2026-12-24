<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/logos/lockups/pyroswift_lockup_horizontal_darkvoid_RGB.svg"><img src="assets/logos/lockups/pyroswift_lockup_horizontal_positive_RGB.svg" width="460" alt="PyroSwift Studio"></picture></p>

# PyroSwift Studio Brand Visual Identity (v2.2.0)

Official brand book, vector and raster marks, social upload masters, and W3C DTCG 2025.10 design tokens for PyroSwift Studio across Design, Tech, and Gaming.

<img src="assets/artwork/study-dual-thermal.jpg" alt="Matte obsidian and basalt architectural planes with a recessed ember edge and a separate cobalt precision seam" width="100%">

- [**Interactive Brand Book**](docs/index.html) (open locally in any browser; works offline)
- [**PDF Brand Book**](docs/PyroSwift_Brand_Identity_Manual.pdf) (10-page landscape manual)
- [**Production Specification**](docs/specification.md) · [**Design Direction (`DESIGN.md`)**](DESIGN.md) · [**1× Optical Proof**](assets/proofs/optical-proof-1x.png)

## Unified Dual-Temperature System

Starting in v2.2.0, PyroSwift uses one faceted swift silhouette and two governed thermal color registers over matte neutral surfaces (Alabaster `#F7F6F4` on light layouts; Obsidian `#08090C` to `#1A1D24` on dark layouts):

| Register | Hex tokens (light / dark) | Ownership |
| --- | --- | --- |
| **Ember (primary)** | `#EF4F24` mark · `#B8320E` light text (`5.55:1`) · `#FF5E2B` dark accent & CTA fill (`6.53:1` with `#08090C` ink) | Master brand mark, primary CTAs, keyboard focus indicators, navigation routes, everyday touchpoints |
| **Cobalt Flame (secondary)** | `#214FDF` light edge (`5.99:1`) · `#163EAA` light text (`8.44:1`) · `#75A7FF` dark edge (`7.73:1`) · `#9BC5FF` dark text (`10.47:1`) | Research editions, engineering calibration highlights, telemetry markers, bounded world anomalies |

Keep at least 80% of a routine layout neutral, roughly 15% structural graphite or slate, and at most 5% combined thermal signal. Let one temperature lead per surface unless the composition deliberately contrasts an Ember route against a Cobalt research event. Semantic status colors (`success`, `info`, `warning`, `destructive`) always ship with text labels and shapes so Cobalt Flame is never confused with system `info`.

## Choose the Right Asset

Master SVGs outline all typography so consumers have zero runtime font dependency. Pick by rendered size and register rather than scaling one file down:

| Use case | Ember master (primary) | Cobalt Thermal Seam (R&D secondary) |
| --- | --- | --- |
| 16–31 px icon | [Light micro](assets/logos/symbols/pyroswift_symbol_micro_16px-32px_RGB.svg) · [Dark micro](assets/logos/symbols/pyroswift_symbol_micro_16px-32px_darkvoid_RGB.svg) · [Adaptive favicon](assets/logos/symbols/pyroswift_favicon_adaptive_light-dark.svg) | [Light micro](assets/logos/symbols/pyroswift_symbol_cobalt-seam_micro_16px-32px_RGB.svg) · [Dark micro](assets/logos/symbols/pyroswift_symbol_cobalt-seam_micro_16px-32px_darkvoid_RGB.svg) |
| 32 px+ standalone | [Positive](assets/logos/symbols/pyroswift_symbol_standalone_positive_RGB.svg) · [Darkvoid](assets/logos/symbols/pyroswift_symbol_standalone_darkvoid_RGB.svg) | [Positive](assets/logos/symbols/pyroswift_symbol_cobalt-seam_positive_RGB.svg) · [Darkvoid](assets/logos/symbols/pyroswift_symbol_cobalt-seam_darkvoid_RGB.svg) |
| 160 px+ nav / compact | [Positive nav](assets/logos/lockups/pyroswift_lockup_horizontal-nav_positive_RGB.svg) · [Dark nav](assets/logos/lockups/pyroswift_lockup_horizontal-nav_darkvoid_RGB.svg) · [Compact vertical](assets/logos/lockups/pyroswift_lockup_vertical-compact_positive_RGB.svg) | [Positive nav](assets/logos/lockups/pyroswift_lockup_cobalt-seam_horizontal-nav_positive_RGB.svg) · [Dark nav](assets/logos/lockups/pyroswift_lockup_cobalt-seam_horizontal-nav_darkvoid_RGB.svg) |
| 240 px+ full lockup | [Positive horizontal](assets/logos/lockups/pyroswift_lockup_horizontal_positive_RGB.svg) · [Dark horizontal](assets/logos/lockups/pyroswift_lockup_horizontal_darkvoid_RGB.svg) · [Gallery vertical](assets/logos/lockups/pyroswift_lockup_vertical-gallery_positive_RGB.svg) | [Positive horizontal](assets/logos/lockups/pyroswift_lockup_cobalt-seam_horizontal_positive_RGB.svg) · [Dark horizontal](assets/logos/lockups/pyroswift_lockup_cobalt-seam_horizontal_darkvoid_RGB.svg) |
| Social profiles | [Circle upload](assets/social/avatars/pyroswift_avatar_xcom_upload_master_1024.png) · [GitHub Org](assets/social/avatars/pyroswift_avatar_github_org_upload_master_1024.png) · [App / Steam](assets/social/avatars/pyroswift_avatar_app_steam_borderless_master_1024.png) | Use Ember masters for studio-wide social profiles |
| Social banners | [X header (1500×500)](assets/social/banners/pyroswift_banner_xcom_header_1500x500.png) · [OpenGraph (1280×640)](assets/social/banners/pyroswift_banner_github_opengraph_1280x640.png) | Reserved for primary studio presence |
| Single ink | [Knockout stencil](assets/logos/symbols/pyroswift_symbol_stencil_1color_knockout.svg) (verify tolerance on physical sample) | Same single-ink stencil |

Browse [all logos](assets/logos/), [all social masters](assets/social/), [editorial artwork](assets/artwork/), and [production rules](assets/production-rules.json).

## Use the Design Tokens

Install from GitHub and import the CSS custom properties:

```sh
npm install github:PyroSwift-Studio/brand-visual-identity
```

```css
@import "@pyroswift/brand-visual-identity/tokens.css";
```

Set the vertical polarity on the document root (`design`, `tech`, or `gaming`):

```html
<html lang="en" data-vertical="tech">
```

Prefer semantic variables over raw hex values:

- Surfaces: `--ps-surface-canvas`, `--ps-surface-elevated`
- Text: `--ps-text-primary`, `--ps-text-secondary`, `--ps-text-accent` (Ember), `--ps-text-cobalt` (Cobalt)
- Borders: `--ps-border-hairline` (dividers), `--ps-border-control` (3:1+ interactive boundaries)
- Signals: `--ps-signal-ember`, `--ps-signal-cobalt`

Token sources: [pyroswift.tokens.json](tokens/pyroswift.tokens.json) · [pyroswift.resolver.json](tokens/pyroswift.resolver.json) · [pyroswift.primitives.json](tokens/pyroswift.primitives.json) · [pyroswift-tokens.css](tokens/pyroswift-tokens.css).

## Verify and Rebuild

```sh
npm run validate
npm run resolve
```

`npm run validate` runs with zero external npm dependencies and checks all 3 resolved modes, 30 CSS role comparisons, 24 normal-text sRGB pairs (`>= 4.5:1`), 18 non-text border and signal pairs (`>= 3.0:1`), 4 negative alias controls, outlined SVG lockups, and PNG headers.

To rebuild the HTML Brand Book and PDF Brand Book locally (requires Node.js and Google Chrome or Chromium):

```sh
node scripts/build-brand-book.mjs
```

Desktop proofs and sRGB contrast checks cover digital baselines only. Physical press/etch/embroidery samples, live platform avatar crops, Display-P3 hardware calibration, and unfamiliar-viewer research remain separate acceptance gates. See [experiments/blue-combustion/DESIGN-DECISION.md](experiments/blue-combustion/DESIGN-DECISION.md) for the historical blue-combustion study that led to v2.2.0.

## License

Tokens and validation tooling are MIT-licensed under [LICENSE](LICENSE). PyroSwift marks, artwork, and brand book content remain separately reserved; usage does not imply endorsement.
