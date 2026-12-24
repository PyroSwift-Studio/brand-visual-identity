# AGENTS.md

## Before editing

- Read [DESIGN.md](DESIGN.md) before changing brand visuals, colors, typography, or copy.
- Check `git log --left-right --oneline origin/main...HEAD` before modifying an existing PR branch.

## Sources of truth

- **Rules & optical floors:** [assets/production-rules.json](assets/production-rules.json).
- **Design tokens:** [tokens/pyroswift.tokens.json](tokens/pyroswift.tokens.json); keep `pyroswift.primitives.json` and `pyroswift-tokens.css` synchronized.
- **Production marks:** `assets/logos/` (both Ember master and Cobalt Thermal Seam secondary marks).

## Build and verify

- `npm run build:docs` rebuilds `docs/index.html` and `docs/PyroSwift_Brand_Identity_Manual.pdf` using Node.js and local Chrome (`scripts/build-brand-book.mjs`).
- `npm run build:site` assembles `_site/` for GitHub Pages (`brand.pyroswift.com`).
- `npm run validate` is the release gate (DTCG resolution, CSS parity, sRGB contrast, SVG paths, HTML links/sizing, and em-dash hygiene).

## Gotchas

- `experiments/blue-combustion/masters/*.svg` are frozen proof baselines hashed in `experiments/blue-combustion/proofs/technical-proof.json`. Do not modify them.
- `scripts/build-art.py` regenerates outlined SVGs, plates, and 1x proofs (requires Python 3, Pillow, fontTools, Inkscape or `resvg-py`, and local TTF fonts via `PYRO_FONT_DIR`).
