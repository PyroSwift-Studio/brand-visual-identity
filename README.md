<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/logos/lockups/pyroswift_lockup_horizontal_darkvoid_RGB.svg"><img src="assets/logos/lockups/pyroswift_lockup_horizontal_positive_RGB.svg" width="480" alt="PyroSwift Studio"></picture></p>

# Form. Systems. Worlds.

**PyroSwift Studio — identity system v2.1.0.** Thermal precision: a fold in form, an edge in systems, a reveal in worlds.

<img src="assets/plates/plate_01_bento_system_overview.svg" alt="One gesture, three jobs: editorial, a semantic token interface, and an original world concept." width="100%">

[**Interactive brand gallery**](docs/index.html) · [Production specification](docs/specification.md) · [PDF manual](docs/PyroSwift_Brand_Identity_Manual.pdf) · [Optical proof (1× PNG)](assets/proofs/optical-proof-1x.png)

## Choose the asset, not a scale factor

| Context | Source |
|---|---|
| 16–31px icon | [Light micro](assets/logos/symbols/pyroswift_symbol_micro_16px-32px_RGB.svg) / [Dark micro](assets/logos/symbols/pyroswift_symbol_micro_16px-32px_darkvoid_RGB.svg) / [Adaptive favicon](assets/logos/symbols/pyroswift_favicon_adaptive_light-dark.svg) |
| 32px and above, or a narrow header | [Positive symbol](assets/logos/symbols/pyroswift_symbol_standalone_positive_RGB.svg) / [Dark symbol](assets/logos/symbols/pyroswift_symbol_standalone_darkvoid_RGB.svg) |
| 160px+ compact and nav | [Nav](assets/logos/lockups/pyroswift_lockup_horizontal-nav_positive_RGB.svg) / [Dark nav](assets/logos/lockups/pyroswift_lockup_horizontal-nav_darkvoid_RGB.svg) / [Compact vertical](assets/logos/lockups/pyroswift_lockup_vertical-compact_positive_RGB.svg) |
| 240px+ full marks | [Horizontal](assets/logos/lockups/pyroswift_lockup_horizontal_positive_RGB.svg) / [Dark horizontal](assets/logos/lockups/pyroswift_lockup_horizontal_darkvoid_RGB.svg) / [Gallery](assets/logos/lockups/pyroswift_lockup_vertical-gallery_positive_RGB.svg) |
| Social profile | [Circle upload](assets/social/avatars/pyroswift_avatar_xcom_upload_master_1024.png) / [GitHub Org](assets/social/avatars/pyroswift_avatar_github_org_upload_master_1024.png) / [Borderless app](assets/social/avatars/pyroswift_avatar_app_steam_borderless_master_1024.png) |
| Social banners | [X header PNG](assets/social/banners/pyroswift_banner_xcom_header_1500x500.png) / [OpenGraph PNG](assets/social/banners/pyroswift_banner_github_opengraph_1280x640.png) |
| Single ink | [Stencil](assets/logos/symbols/pyroswift_symbol_stencil_1color_knockout.svg); physical proof required |

Master SVGs contain outlined wordmarks; no runtime font dependency. [All logos](assets/logos/) · [All social masters](assets/social/) · [Production rules](assets/production-rules.json).

## Consume the tokens

```sh
npm install github:PyroSwift-Studio/brand-visual-identity
```

```css
@import "@pyroswift/brand-visual-identity/tokens.css";
```

```html
<html lang="en" data-vertical="tech">
```

Polarity: `design`, `tech`, or `gaming`. Use `--ps-surface-canvas`, `--ps-surface-elevated`, `--ps-text-primary`, `--ps-text-secondary`, `--ps-text-accent` and `--ps-signal-ember` rather than assigning a raw accent as a text colour.

[Source JSON](tokens/pyroswift.tokens.json) · [Resolver](tokens/pyroswift.resolver.json) · [Derived primitives](tokens/pyroswift.primitives.json) · [CSS](tokens/pyroswift-tokens.css). The source preserves primitive paths and the resolver selects one inherited semantic mode.

## Production verification

```sh
npm run validate
npm run resolve
```

The no-dependency gate verifies all 3 resolved modes, 21 semantic CSS roles, 18 base sRGB text pairs, rejection of broken aliases, and asset structure. White on brand ember #EF4F24 = 3.61:1; on radiant #FF5E2B = 3.05:1. Neither passes AA for normal text; use dark ink for the tested radiant CTA. P3 art accents are separately optional, not the measured text baseline.

[Proofs and measurements](assets/proofs/) · [Logo-off direction](assets/proofs/logo-off.svg) · [Six applications](assets/plates/). The submitted release is desktop artwork and resolver evidence, not physical print, live-platform crop, P3 hardware, assistive technology, or viewer research certification. Those remain separate acceptance gates.

Rebuild artwork and docs with `python3 scripts/build-art.py`, then `python3 scripts/build-docs.py`. Build environment: Python, Pillow, fontTools, ReportLab, Inkscape, and local Space Grotesk / Inter input fonts (see spec and exact hashes). The gallery itself works without external assets or network requests.

## License

Tokens/tooling: MIT within the scope of [LICENSE](LICENSE). Marks, visuals and guidelines are separately reserved. No use implies endorsement.
