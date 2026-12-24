<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logos/lockups/pyroswift_lockup_horizontal_darkvoid_RGB.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/logos/lockups/pyroswift_lockup_horizontal_positive_RGB.svg">
    <img alt="PyroSwift Studio" src="assets/logos/lockups/pyroswift_lockup_horizontal_positive_RGB.svg" width="420">
  </picture>
</p>

<h1 align="center">PyroSwift Studio — Brand Visual Identity System</h1>

<p align="center">
  <strong>v2.0.0 Audited Edition</strong> · <em>Thermal Precision &amp; Faceted Aerodynamics</em><br>
  W3C DTCG <code>2025.10</code> · WCAG 2.2 AA/AAA + APCA (<code>Lc</code>) Verified · Display-P3 Enhanced
</p>

<p align="center">
  <a href="docs/specification.md">Brand Specification</a> ·
  <a href="docs/PyroSwift_Brand_Identity_Manual.pdf">PDF Manual</a> ·
  <a href="docs/index.html">Interactive Portal</a> ·
  <a href="tokens/pyroswift.tokens.json">W3C Tokens</a> ·
  <a href="assets/logos/">Logo Library</a>
</p>

---

## Overview

The official single source of truth for **PyroSwift Studio** visual identity across three distinct verticals governed by one fixed geometric and chromatic anchor:

| Vertical | Polarity | Primary Canvas | Elevated Surface | Accent / Signal |
| :--- | :--- | :--- | :--- | :--- |
| **`01 // DESIGN`** | Warm Alabaster | `#F7F6F4` | `#FFFFFF` | `#B8320E` (text) · `#EF4F24` (signal) |
| **`02 // TECH`** | Engineering Slate | `#111317` | `#1A1D24` | `#FF5E2B` (signal) · `#BAC2D0` (secondary) |
| **`03 // GAMING`** | Deep Void | `#08090C` | `#13161E` | `#FF5E2B` (signal) · `#FF8D61` (CTA hover) |

- **80 / 15 / 5 Surface Law:** 80% calm neutral canvas, 15% structural slate & typography, ≤ 5% single-voltage Pyro Ember signal.
- **Empirical Origami Geometry:** 18 planar facets, 27 crease vertices, `+24.7°` forward flight vector, `0.65px` seam-prevention underlay across all production SVGs.
- **Typographic Triad:** `Space Grotesk` (Display) · `Inter` (Editorial & UI) · `JetBrains Mono` with `tnum` (Telemetry).

---

## Repository Structure

```text
brand-visual-identity/
├── docs/
│   ├── index.html                           # Self-contained interactive Brand Portal (GitHub Pages ready)
│   ├── specification.md                     # Complete machine-readable Brand Visual Identity Spec (v2.0)
│   └── PyroSwift_Brand_Identity_Manual.pdf  # Printable multi-page Standards Manual
├── tokens/
│   ├── pyroswift.tokens.json                # W3C DTCG 2025.10 primitive & semantic token schema
│   ├── pyroswift.resolver.json              # W3C DTCG 2025.10 multi-vertical polarity resolver
│   └── pyroswift-tokens.css                 # Production CSS custom properties + Display-P3 overrides
├── assets/
│   ├── logos/
│   │   ├── lockups/                         # Horizontal, vertical-gallery, vertical-compact, divisions, co-branding
│   │   ├── symbols/                         # Standalone marks, micro 16–32px icon, 1-color stencil, adaptive favicon
│   │   ├── raster/                          # High-resolution PNG masters (transparent, dark-void, gallery)
│   │   └── specs/                           # Construction blueprint & secondary motif (Faceted Aerodynamics)
│   ├── social/
│   │   ├── avatars/                         # 1024px SVG & PNG masters for X.com, GitHub Org, LinkedIn, App/Steam, Bot
│   │   └── banners/                         # GitHub OpenGraph (1280×640) & X.com Header (1500×500)
│   └── plates/                              # 6 multi-vertical scenario specimen plates (plate_01..plate_06)
└── scripts/
    └── validate.mjs                         # Zero-dependency validator for tokens, $refs, SVGs, and exports
```

---

## Quick Start

### 1. CSS Design Tokens (Web / Electron / UI)

Import [`tokens/pyroswift-tokens.css`](tokens/pyroswift-tokens.css) directly or install this repository as a dependency:

```bash
npm install github:PyroSwift-Studio/brand-visual-identity
```

```css
@import "@pyroswift/brand-visual-identity/tokens.css";
```

Switch vertical polarity via the `data-vertical` attribute (`design` | `tech` | `gaming`):

```html
<html lang="en" data-vertical="tech">
```

### 2. W3C DTCG `2025.10` Tokens (Style Dictionary / Figma / Native Pipelines)

Consume the canonical token schema and resolver directly:

- Schema: [`tokens/pyroswift.tokens.json`](tokens/pyroswift.tokens.json)
- Resolver: [`tokens/pyroswift.resolver.json`](tokens/pyroswift.resolver.json)

```js
import tokens from "@pyroswift/brand-visual-identity/tokens.json" with { type: "json" };
import resolver from "@pyroswift/brand-visual-identity/resolver.json" with { type: "json" };
```

### 3. Interactive Brand Portal

Open [`docs/index.html`](docs/index.html) locally in any browser (fully self-contained, zero build step), or enable **GitHub Pages** from `main` → `/docs` to host the live portal automatically.

---

## Logo & Avatar Selection Guide

| Context | Approved Asset |
| :--- | :--- |
| Light UI / Editorial header | [`pyroswift_lockup_horizontal_positive_RGB.svg`](assets/logos/lockups/pyroswift_lockup_horizontal_positive_RGB.svg) |
| Dark UI / Tech / Gaming header | [`pyroswift_lockup_horizontal_darkvoid_RGB.svg`](assets/logos/lockups/pyroswift_lockup_horizontal_darkvoid_RGB.svg) |
| Hero cover / Poster (`≥ 240px`) | [`pyroswift_lockup_vertical-gallery_positive_RGB.svg`](assets/logos/lockups/pyroswift_lockup_vertical-gallery_positive_RGB.svg) / [`darkvoid`](assets/logos/lockups/pyroswift_lockup_vertical-gallery_darkvoid_RGB.svg) |
| Card / Compact vertical (`120–239px`) | [`pyroswift_lockup_vertical-compact_positive_RGB.svg`](assets/logos/lockups/pyroswift_lockup_vertical-compact_positive_RGB.svg) / [`darkvoid`](assets/logos/lockups/pyroswift_lockup_vertical-compact_darkvoid_RGB.svg) |
| Browser tab favicon | [`pyroswift_favicon_adaptive_light-dark.svg`](assets/logos/symbols/pyroswift_favicon_adaptive_light-dark.svg) |
| Micro UI icon (`16px–31px`) | [`pyroswift_symbol_micro_16px-32px_RGB.svg`](assets/logos/symbols/pyroswift_symbol_micro_16px-32px_RGB.svg) |
| Laser etch / Foil / 1-color stamp | [`pyroswift_symbol_stencil_1color_knockout.svg`](assets/logos/symbols/pyroswift_symbol_stencil_1color_knockout.svg) |
| GitHub Organization avatar | [`pyroswift_avatar_github_org_upload_master_1024.png`](assets/social/avatars/pyroswift_avatar_github_org_upload_master_1024.png) |
| X.com / Discord / YouTube circular avatar | [`pyroswift_avatar_xcom_upload_master_1024.png`](assets/social/avatars/pyroswift_avatar_xcom_upload_master_1024.png) |
| iOS / macOS / Steam borderless tile | [`pyroswift_avatar_app_steam_borderless_master_1024.png`](assets/social/avatars/pyroswift_avatar_app_steam_borderless_master_1024.png) |

---

## Core Guardrails (Quick Reference)

1. **Naming:** Write **PyroSwift Studio** in prose and **`PYROSWIFT`** in display lockups. Never write `Pyroswift`, `Pyro-Swift`, or `Pyro Swift`.
2. **Dark Surfaces:** Never place positive marks on dark backgrounds or invert the full bird to flat white; always use `*_darkvoid_RGB.svg` or `*_mono-alabaster_RGB.svg`.
3. **Ember Contrast:** Never place white text on `#EF4F24` / `#FF5E2B` (fails WCAG at `2.9:1`); use `#08090C` Obsidian ink on Ember fills (`6.53:1`) and `#B8320E` for accent text on `#F7F6F4` Alabaster (`5.55:1`).
4. **Optical Scale:** Swap to the 5-facet micro-icon below `32px` digital / `8mm` print.
5. **Sharp Geometry:** Enforce `0px–2px` container radii (`4px` max interactive controls); never pair the faceted mark with bubbly pill cards or rainbow RGB gradients.

See [`docs/specification.md`](docs/specification.md) for the complete specification.

---

## Validation

Run the built-in zero-dependency integrity check (also enforced via GitHub Actions):

```bash
npm run validate
```

---

## License

- **Design Tokens & Tooling (`tokens/`, `scripts/`):** Released under the MIT License.
- **Brand Marks, Guidelines & Visual Assets (`assets/`, `docs/`):** Copyright © 2026 PyroSwift Studio. All rights reserved.

See [`LICENSE`](LICENSE) for full terms.
