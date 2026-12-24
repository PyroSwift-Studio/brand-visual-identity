# PyroSwift Blue Combustion Study and Convergence Decision

Exploration for issue #2 (baseline `7ca10e4f`), converged into the v2.2.0 unified dual-temperature identity.

## Final Decision

Adopt **both Ember and Cobalt Flame** within a single brand system rather than running two competing identities or leaving blue trapped in an experiment folder:

1. **Master mark stays Ember (00 / 03 Dual Context):** The canonical Ember swift remains the primary studio mark, owning brand attribution, primary calls to action, keyboard focus rings, and navigation routes.
2. **Promote Cobalt Thermal Seam (02) as the approved secondary mark:** Its single flat ventral cobalt facet preserves silhouette clarity and restraint without collapsing into a gradient blur at small sizes. Promoted into `assets/logos/` for R&D editions, precision tooling specimens, and special studies.
3. **Retire Blue Ignition (01) from production marks:** Its white-hot core (`#F5F3E9`) measures 1.03:1 on Alabaster (`#F7F6F4`) and loses its temperature cue at 16 to 32px, where it simplifies to flat blue.
4. **Promote Cobalt Flame tokens into production (`tokens/`):** Added `primitive.color.cobalt.300` through `700` plus semantic `text.cobalt` and `signal.cobalt` roles across all three modes, verified by `npm run validate`.

## Verification Record

- **Geometry invariance:** All 48 vector comparisons retain identical polygon coordinates and outlined wordmark paths from the v2.1 baseline. All 12 dual counterparts match warm sources byte for byte.
- **Raster silhouette invariance:** All 36 native 16, 20, 24, 32, 48, and 64px comparisons matched the baseline alpha mask, 128-threshold contour, and visible bounds. At 16px, fine tail and beak facets simplify to a few pixels, so 16 to 31px uses the 6-plane micro cut. The 120px horizontal nav remains rejected; 160px nav and 240px full horizontal floors hold.
- **Measured sRGB contrast:** On Alabaster (`#F7F6F4`), Cobalt text `#163EAA` measures 8.44:1 and Cobalt edge `#214FDF` measures 5.99:1. On Obsidian (`#111317`), Cobalt text `#9BC5FF` measures 10.47:1 and Cobalt edge `#75A7FF` measures 7.73:1. White-hot core `#F5F3E9` on Alabaster measures 1.03:1 and is restricted to photographic artwork.
- **Concept imagery:** `sources/precision-seam.jpg` and `sources/world-dual.jpg` are retained from the initial study; `sources/editorial-ignition.jpg` was regenerated in v2.2.0 to replace the awkward candle-like flame with a clean architectural fold seam. All three scenes are art-direction concept images, not physical fabrication photos or live gameplay captures.

## Hypothesis Comparison

| Direction | Temperature cue | Craft at small sizes | Role in v2.2.0 |
| --- | --- | --- | --- |
| 00 Ember baseline | Immediate fire association | Strong trailing bevels across all sizes | Retained as master mark and primary action signal |
| 01 Blue ignition | Strong heat cue at large editorial scale | Pale core disappears on light ground; reads flat at 16 to 32px | Archived in study; not promoted to production |
| 02 Thermal seam | Restrained cobalt edge on neutral graphite | Crisp single facet; high legibility in light and dark | Promoted as approved secondary mark for R&D and precision editions |
| 03 Dual-flame context | Ember route paired with bounded Cobalt event | Zero logo dilution; clear functional separation | Adopted as the governing dual-temperature system rule |

## Pending Physical and Viewer Checks

Desktop proofs and sRGB contrast checks do not replace physical press, etch, or embroidery samples, live social platform upload tests, Display-P3 hardware checks, or unfamiliar-viewer testing. The blank five-participant formative test sheet remains in [FORMATIVE-TEST-BLANK.csv](FORMATIVE-TEST-BLANK.csv) for when viewer sessions are scheduled.

## Archive Notes

The standalone 10.1 MB `PyroSwift-Blue-Combustion.html` bundle from the initial draft was removed during the v2.2.0 convergence because the interactive Brand Book in `docs/index.html` and the PDF Brand Book in `docs/PyroSwift_Brand_Identity_Manual.pdf` now document the unified Ember + Cobalt system directly. Technical proof receipts remain in [proofs/technical-proof.json](proofs/technical-proof.json), [proofs/contrast-srgb.csv](proofs/contrast-srgb.csv), and the 1× PNG sheets in [proofs/](proofs/).
