# Changelog

All notable changes to the PyroSwift Studio Brand Visual Identity System are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.2.0] - 2026-12-25

### Added
- **Unified Dual-Temperature Palette (`tokens/`):** Promoted `primitive.color.cobalt.300/400/500/700` plus semantic `text.cobalt` and `signal.cobalt` roles across `design-alabaster`, `tech-obsidian`, and `gaming-void`.
- **Accessible Control Border Tokens:** Added `primitive.color.alabaster.400` (`#8A8479`), `primitive.color.obsidian.400` (`#6D7688`), and semantic `border.control` across all three modes (each >= 3.0:1 on both canvas and elevated panels).
- **Approved Secondary Mark (Cobalt Thermal Seam):** Promoted 8 exact-geometry Cobalt Thermal Seam SVGs (positive and darkvoid standalone, micro, horizontal, and nav lockups) into `assets/logos/` for R&D publications and precision tooling editions.
- **Root Design Direction (`DESIGN.md`):** Documented explicit liveliness dials (`ENERGY 2 / RHYTHM 2 / MOTION 1`), palette proportion rules, typography rationale, and one-line visual decision records.
- **Refined Editorial Imagery (`assets/artwork/`):** Added Nano Banana architectural photography (`study-design-fold.jpg`, `study-dual-thermal.jpg`) alongside `study-tech-seam.jpg` and `study-gaming-world.jpg` to replace flat vector study placeholders.
- **Portable Brand Book Builder (`scripts/build-brand-book.mjs`):** Generates the interactive HTML Brand Book (`docs/index.html`) and print-ready 10-page landscape PDF Brand Book (`docs/PyroSwift_Brand_Identity_Manual.pdf`) with Node.js and headless Chrome.

### Changed
- **Token Validator (`scripts/resolve-tokens.mjs`, `scripts/validate.mjs`):** Expanded checks to 30 CSS role comparisons, 24 normal-text AA pairs (>= 4.5:1), 18 non-text pairs (>= 3.0:1), `DESIGN.md` presence, and Cobalt Thermal Seam outlined wordmarks.
- **Documentation & Copy:** Rewrote `README.md`, `docs/specification.md`, and `experiments/blue-combustion/` records for natural prose, removing em dashes and AI-rhythm boilerplate.
- **Blue Combustion Study Archive (`experiments/blue-combustion/`):** Converged the issue #2 study into v2.2.0, replaced `editorial-ignition.jpg` with the refined architectural fold study, and removed the redundant 10.1 MB standalone HTML dump.

## [2.1.0] - 2026-12-24

- Retained canonical master swift silhouette and ember; outlined horizontal, navigation, compact, gallery and division lockups.
- Defined visible-bound avatar geometry in one rule record; distinct micro avatar and dark micro symbol, upload-ready social crops.
- Replaced repeated brand-first specimens with original content-first vector art, logo-off study and real-pixel optical proofs.
- Preserved primitive namespace in selected resolver sources; checked three modes, CSS parity, text contrast and failures.
- Rebuilt Markdown/PDF/HTML from the production record; removed stale v1 claims and ambiguous licensing from the kit social card.
- Explicitly deferred press/device/platform and viewer approval; blue-fire exploration remained separate.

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
- Initial master release of the PyroSwift Studio Brand Visual Identity System.
- 18-facet / 27-node origami swift mark architecture (`+24.7°` flight vector, `157.2°` wing sweep).
- Triple-polarity surface system (`DESIGN`, `TECH`, `GAMING`), typography system (`Space Grotesk`, `Inter`, `JetBrains Mono`), and 5 scenario visual plates.
- Printable Brand Identity Standards Manual (`docs/PyroSwift_Brand_Identity_Manual.pdf`) and interactive HTML preview portal (`docs/index.html`).
