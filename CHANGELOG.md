# Changelog

All notable changes to the **PyroSwift Studio Brand Visual Identity System** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.1.0] - 2026-12-24

### Added
- **Optical Navigation Cut & Outlined Masters:** Added optically heavier `horizontal-nav` lockups and converted all horizontal, compact, gallery, division, and banner wordmarks to outlined Space Grotesk paths.
- **Machine-Readable Rules & 1x Optical Proofs:** Added `assets/production-rules.json`, `assets/proofs/optical-metrics.json`, `optical-proof-1x.png`, `gallery-stencil-proof-1x.png`, `social-crop-study.png`, and `logo-off.svg`.
- **Editorial Practice Studies:** Added bespoke 4:3 visual studies (`assets/artwork/study_design_fold.png`, `study_tech_edge.png`, `study_gaming_reveal.png`) driving Plates 01 through 04 and the logo-off comparison.
- **DTCG Resolver Parity Checks:** Added `tokens/pyroswift.primitives.json` and `scripts/resolve-tokens.mjs` to validate all three polarity modes, 21 CSS role bindings, 18 sRGB AA text pairs, and negative alias controls.
- **Reproducible Build Pipeline:** Added `scripts/build-art.py` and `scripts/build-docs.py` (supporting `resvg-py` or Inkscape) to regenerate artwork, Markdown docs, the offline HTML gallery, and the 10-page PDF manual from one rule record.

### Changed
- **Micro Mark & GitHub Org Avatars:** Redesigned the 16 to 31 px micro symbol directly from the canonical swift contour (preserving the crown, beak, neck notch, and forked tail) and restored the canonical 18-facet darkvoid swift on 1024 px GitHub Org avatars.
- **Division Lockups & X Header Safe Zone:** Normalized `DESIGN`, `TECH`, and `GAMING` division labels to a uniform 38 px optical cap height and adjusted the 1500x500 X header layout so the wordmark and full swift stay intact inside the 1120x500 center crop.
- **Secondary Motif & Documentation:** Aligned `pyroswift_secondary_motif_aerodynamics.svg` to the v2.1 80/15/5 surface ratio, retired the 120 px wordmark floor in favor of 160 px (nav/compact) and 240 px (full/gallery) floors, and rebuilt the PDF manual and offline HTML gallery with cleaner layouts and consistent American English copy.

## [2.0.0] - 2026-12-24

### Added
- **W3C DTCG `2025.10` Resolver (`tokens/pyroswift.resolver.json`):** Multi-vertical polarity resolution across `design-alabaster`, `tech-obsidian`, and `gaming-void`.
- **Dual Vertical Lockups:** Dedicated `vertical-gallery` (`4.25x` cap-height gap) and `vertical-compact` (`2.0x` cap-height gap) lockups for both Positive and Dark-Void polarities.
- **1-Color Knockout Stencil & Adaptive Favicon:** Added `pyroswift_symbol_stencil_1color_knockout.svg` and `pyroswift_favicon_adaptive_light-dark.svg`.
- **Co-Branding Specification:** Added `pyroswift_cobranding_partner_lockup_spec.svg`.
- **Social Avatars & Banners (`assets/social/`):** Added circular (`X.com` / `Discord` / `YouTube`), rounded-square (`GitHub Org`), square (`LinkedIn`), borderless (`App Store` / `Steam`), `64px` bot micro-icon, `1500x500` X.com header, `1280x640` GitHub OpenGraph banner, and `plate_06_social_avatars_digital_presence.svg`.
- **Orthogonal Status Palette & Display-P3 Tokens:** Added hue-separated `success`, `info`, `warning`, and `destructive` tokens plus progressive `@supports (color: color(display-p3 ...))` overrides.
- **Repository Infrastructure:** Standardized directory layout (`docs/`, `tokens/`, `assets/`, `scripts/`), `package.json` exports, zero-dependency asset/token validator, and GitHub Actions CI.

### Changed
- **SVG Seam Prevention & Dark-Void Luminance Lift:** Added `0.65px` compound underlay silhouettes to all 18-facet SVGs and lifted dark-void dorsal facets to Titanium Stealth (`#2E3442` to `#7E879B`).
- **APCA Dark-Mode Secondary Ink:** Upgraded dark-mode secondary & `12px` mono text from `#9DA5B4` to `#BAC2D0` (WCAG `10.37:1`, APCA `Lc -68.8`).
- **Social Avatar Optical Compensation:** Updated circular avatar centering to `58%` height with `-1.2% X` / `-1.0% Y` shift and proportional `2.0%` `#3E4759` anti-bleed ring.

### Removed
- Superseded v1 un-audited vertical lockups (`pyroswift_lockup_vertical_positive_RGB.svg`, `pyroswift_lockup_vertical_darkvoid_RGB.svg`) in favor of v2 `vertical-gallery` and `vertical-compact` variants.

## [1.0.0] - 2026-12-24

### Added
- Initial master release of the PyroSwift Studio Brand Visual Identity System (*Thermal Precision & Faceted Aerodynamics*).
- 18-facet / 27-node origami swift mark architecture (`+24.7°` flight vector, `157.2°` wing sweep).
- Triple-polarity surface system (`DESIGN`, `TECH`, `GAMING`), modular typography triad (`Space Grotesk`, `Inter`, `JetBrains Mono`), and 5 scenario visual plates.
- Printable Brand Identity Standards Manual (`docs/PyroSwift_Brand_Identity_Manual.pdf`) and interactive HTML preview portal (`docs/index.html`).
