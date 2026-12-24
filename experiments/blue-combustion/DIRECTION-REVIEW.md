# Direction Review: Convergence to Dual-Temperature Identity (v2.2.0)

**Outcome: Approved for convergence into the unified v2.2.0 brand system.**

Following review of issue #2 and PR #4, PyroSwift Studio adopts both Ember and Cobalt Flame inside one visual system rather than keeping blue isolated as a separate experiment.

## What Converged into Production

- **Ember remains primary:** Canonical master swift, primary CTAs, focus indicators, and routine brand touchpoints stay unchanged.
- **Cobalt Flame becomes the governed secondary register:** Added `cobalt.300/400/500/700` primitives and semantic `text.cobalt` and `signal.cobalt` roles to `tokens/pyroswift.tokens.json`, `tokens/pyroswift.primitives.json`, and `tokens/pyroswift-tokens.css`.
- **Cobalt Thermal Seam (Hypothesis 02) promoted as secondary mark:** Eight exact-geometry SVGs (light/dark standalone, micro, horizontal, and nav lockups) now live in `assets/logos/` for R&D publications and precision editions.
- **Blue Ignition (Hypothesis 01) retired from production:** Retained here as historical exploration only; its pale core fails contrast on light surfaces.
- **Unified Brand Book and README:** `DESIGN.md`, `README.md`, `docs/specification.md`, `docs/index.html`, and `docs/PyroSwift_Brand_Identity_Manual.pdf` now reflect v2.2.0.

## Evidence and Remaining Gates

- `npm run validate` verifies all 3 modes, 30 CSS role comparisons, 24 normal-text AA pairs (>=4.5:1), 18 non-text pairs (>=3.0:1), and outlined SVG lockups for both Ember and Cobalt Thermal Seam.
- The 48 vector geometry checks and 36 native pixel mask proofs from baseline `7ca10e4f` remain preserved in `proofs/technical-proof.json`.
- Physical print/etch/embroidery samples, live platform avatar uploads, P3 hardware verification, and unfamiliar-viewer testing (`FORMATIVE-TEST-BLANK.csv`) remain separate post-merge acceptance checks.

Refs #2.
