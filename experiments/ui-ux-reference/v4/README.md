# PyroSwift Studio UI/UX Design Book v4 (Machined Thermal Precision)

Unapproved working UI/UX monograph for PyroSwift Studio Brand Visual Identity `v2.2.0` (`Dual-Temperature Precision: Ember and Cobalt Flame`). Built on the `design/ui-ux-reference-exploration` branch without modifying production files in `DESIGN.md`, `docs/`, or `tokens/`.

## Deliverables

- `index.html`: Offline interactive UI/UX Design Book (707 KB, zero external network requests, embedded SIL OFL `Space Grotesk`, `Inter`, and `JetBrains Mono`, canonical SVGs from `assets/logos/`, 10 distinct spreads, 10 deterministic interactive apparatuses).
- `PyroSwift-UI-UX-Design-Book-v4.pdf`: 10-page landscape print monograph (`297mm x 186mm`, `0px` print overflow across all 10 spreads) rendered directly from `index.html` via `@media print`.
- `RESEARCH.md`: Primary-source research specification synthesizing live `blood-lang.org` analysis, v1 to v3 failure diagnosis, NASA/NYCTA/Braun/Müller-Brockmann/WCAG 2.2/W3C DTCG foundations, and PyroSwift's own Machined Thermal Precision philosophy.
- `plates/`: 7 commissioned tactile architectural and sculptural relief plates (`1344x756` and `1152x864`, zero UI text, zero neon bloom, zero invented logos).
- `anti-slop/audit-001-2026-12-25.md`: Post-build `/antislop` `after`-mode audit and Delivery Gate verification report.
- `review/browser-qa.json`: Headless Chrome CDP verification log (offline check, 11/11 interactive click-through assertions, 5-viewport reflow check at `320px` to `1440px`, reduced-motion check, and 10-page print overflow metrics).

## Rebuild and Verify

```sh
node experiments/ui-ux-reference/v4/source/build-v4.mjs
node experiments/ui-ux-reference/v4/source/verify-and-print.mjs \
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  "$PWD/experiments/ui-ux-reference/v4/index.html" \
  "$PWD/experiments/ui-ux-reference/v4/PyroSwift-UI-UX-Design-Book-v4.pdf" \
  "$PWD/experiments/ui-ux-reference/v4/review/browser-qa.json" \
  "$PWD/experiments/ui-ux-reference/v4/review"
```

## Design Direction & Dials

- **Identity:** Machined Thermal Precision (honed alabaster stone, dark anodized slate, folded paper/architectural relief, `2px` recessed Ember/Cobalt seams).
- **Dials (Monograph):** `ENERGY 3 / RHYTHM 3 / MOTION 2` (routine product apps keep `DESIGN.md`'s `ENERGY 2 / RHYTHM 2 / MOTION 1`).
- **Dual-Temperature Grammar:** Ember owns human will, focus, and actuation; Cobalt Flame owns measured truth, telemetry, and calibration. Both share a `<= 5%` surface budget against `>= 80%` matte neutral grounds.
