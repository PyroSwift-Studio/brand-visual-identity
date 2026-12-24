<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/logos/lockups/pyroswift_lockup_horizontal_darkvoid_RGB.svg"><img src="assets/logos/lockups/pyroswift_lockup_horizontal_positive_RGB.svg" width="480" alt="PyroSwift Studio"></picture></p>

# Form. Systems. Worlds.

**PyroSwift Studio Brand Visual Identity System (v2.1.0).** Matte neutral surfaces, faceted geometry, and a single warm ember edge across design, tech, and gaming.

<img src="assets/plates/plate_01_bento_system_overview.svg" alt="PyroSwift Studio system overview showing the Design fold, Tech edge, and Gaming threshold studies." width="100%">

[**Interactive brand gallery**](docs/index.html) · [Production specification](docs/specification.md) · [PDF manual](docs/PyroSwift_Brand_Identity_Manual.pdf) · [Optical proof (1x PNG)](assets/proofs/optical-proof-1x.png)

## Asset selection by size

Pick the optical master built for the target size instead of scaling one SVG across every slot.

| Context | Source |
|---|---|
| 16 to 31 px icon | [Light micro](assets/logos/symbols/pyroswift_symbol_micro_16px-32px_RGB.svg) / [Dark micro](assets/logos/symbols/pyroswift_symbol_micro_16px-32px_darkvoid_RGB.svg) / [Adaptive favicon](assets/logos/symbols/pyroswift_favicon_adaptive_light-dark.svg) |
| 32 px and up, or narrow header | [Positive symbol](assets/logos/symbols/pyroswift_symbol_standalone_positive_RGB.svg) / [Dark symbol](assets/logos/symbols/pyroswift_symbol_standalone_darkvoid_RGB.svg) |
| 160 px+ nav and compact lockups | [Nav](assets/logos/lockups/pyroswift_lockup_horizontal-nav_positive_RGB.svg) / [Dark nav](assets/logos/lockups/pyroswift_lockup_horizontal-nav_darkvoid_RGB.svg) / [Compact vertical](assets/logos/lockups/pyroswift_lockup_vertical-compact_positive_RGB.svg) |
| 240 px+ full lockups | [Horizontal](assets/logos/lockups/pyroswift_lockup_horizontal_positive_RGB.svg) / [Dark horizontal](assets/logos/lockups/pyroswift_lockup_horizontal_darkvoid_RGB.svg) / [Gallery](assets/logos/lockups/pyroswift_lockup_vertical-gallery_positive_RGB.svg) |
| Social profiles | [Circle upload](assets/social/avatars/pyroswift_avatar_xcom_upload_master_1024.png) / [GitHub Org](assets/social/avatars/pyroswift_avatar_github_org_upload_master_1024.png) / [Borderless app](assets/social/avatars/pyroswift_avatar_app_steam_borderless_master_1024.png) |
| Social banners | [X header PNG](assets/social/banners/pyroswift_banner_xcom_header_1500x500.png) / [OpenGraph PNG](assets/social/banners/pyroswift_banner_github_opengraph_1280x640.png) |
| Single-ink production | [Knockout stencil](assets/logos/symbols/pyroswift_symbol_stencil_1color_knockout.svg) |

Master SVG lockups and social banners use outlined Space Grotesk paths, so they render cleanly without loading external fonts. Browse [all logos](assets/logos/), [all social masters](assets/social/), [editorial studies](assets/artwork/), and [production rules](assets/production-rules.json).

## Design tokens

```sh
npm install github:PyroSwift-Studio/brand-visual-identity
```

```css
@import "@pyroswift/brand-visual-identity/tokens.css";
```

```html
<html lang="en" data-vertical="tech">
```

Set `data-vertical` to `design`, `tech`, or `gaming`. Pull semantic roles (`--ps-surface-canvas`, `--ps-surface-elevated`, `--ps-text-primary`, `--ps-text-secondary`, `--ps-text-accent`, and `--ps-signal-ember`) rather than binding raw accent swatches directly to text.

Files: [Source JSON](tokens/pyroswift.tokens.json) · [Resolver](tokens/pyroswift.resolver.json) · [Derived primitives](tokens/pyroswift.primitives.json) · [CSS](tokens/pyroswift-tokens.css).

## Verification and rebuilds

```sh
npm run validate
npm run resolve
```

The zero-dependency validator checks all three resolved polarity modes, 21 CSS role bindings, 18 normal-text contrast pairs (all 4.5:1 or higher on sRGB), broken-alias rejection controls, and asset integrity. On light surfaces, white text on brand ember `#EF4F24` measures 3.61:1 and on radiant ember `#FF5E2B` measures 3.05:1; pair radiant ember buttons with dark ink `#08090C` (6.53:1), and use `#B8320E` for accent text on alabaster. Display-P3 art accents sit alongside the sRGB text baseline.

To rebuild artwork and docs from source, run `python3 scripts/build-art.py` followed by `python3 scripts/build-docs.py`. The scripts require Python 3, Pillow, fontTools, ReportLab, either `resvg-py` or Inkscape, and local Space Grotesk, Inter, and JetBrains Mono TTF files via `PYRO_FONT_DIR`. See [proofs](assets/proofs/), [logo-off study](assets/proofs/logo-off.svg), and [all six plates](assets/plates/).

## License

Design tokens and build scripts are licensed under MIT ([LICENSE](LICENSE)). Brand marks, editorial artwork, and guidelines remain reserved.
