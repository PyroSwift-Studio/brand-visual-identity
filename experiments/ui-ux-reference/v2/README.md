# Application studies

12 selected visual studies in the PyroSwift Studio v2.2 visual system (brand revision `7714ddb`). This is an unapproved working draft. The images show possible products, not shipped interfaces. Fine text and sample readings are illustrative.

- [Offline artwork HTML archive](offline-artwork-html.zip) (unzip to open the original interactive studies)
- [Open the PDF](application-studies.pdf)
- [Contact sheet](application-studies-overview.jpg)

**01 · [File transfer](plates/01-files.jpg).** Ember marks the destination you can change; the blue transfer trace reports what the disk actually did.

**02 · [Processes](plates/02-processes.jpg).** The blue bar belongs to one process. Inspect opens its details without stopping it.

**03 · [Performance](plates/03-performance.jpg).** The trace shows the spike; the Ember time cursor lets you inspect it without recoloring the whole chart.

**04 · [Calculator](plates/04-calculator.jpg).** The orange equals key commits the calculation. The smaller blue conversion factor is there to check the units.

**05 · [Agent workbench](plates/05-agent-gui.jpg).** The previous tests passed. This run stopped early, so Inspect interruption takes precedence over applying the patch.

**06 · [Terminal runner](plates/06-agent-tui.jpg).** The command, interruption and previous test result remain separate even when the session loses its colors.

**07 · [Game library](plates/07-game-library.jpg).** Play is easy to find, but the artwork gets the space. The blue frame-time sample lives in the hardware strip.

**09 · [Spreadsheet](plates/09-spreadsheet.jpg).** Read the selected difference in the grid, then check that probe against its tolerance in the inspector.

**10 · [Disk utility](plates/10-disk.jpg).** A blue read-speed trace identifies the selected volume; starting a new measurement is a separate orange action.

**11 · [Debugging IDE](plates/11-ide.jpg).** The orange cursor follows the next instruction, while the blue profiler shows where the last run spent its time.

**13 · [Personal assistant](plates/13-personal-agent.jpg).** Wick checks the diaries. The meeting does not move until you choose the orange action.

**14 · [Wick, the swift-head study](plates/14-wick.jpg).** A graphite crown, light cheek and one Ember throat seam distinguish the assistant from the studio’s full flying mark.


## Same-state colorway studies

[Paired PDF](polarity-comparison.pdf) · compare light and dark in `polarity-comparison.html` from the [HTML archive](offline-artwork-html.zip).

## Interaction proof

[Open the same-state behavior proof](behavior-proof.html). Try the workbench, terminal monochrome and assistant in both modes. [51 browser checks](review/behavior-proof.json) · [Independent retro decisions](review/parent-retro.md).

Run `node verify-studies.mjs` here to verify artwork hashes. For the optional behavior check, run `node verify-behavior.mjs` with Playwright installed (or `PLAYWRIGHT_MODULE` pointing to a local module).

## Character and review

- Wick at 16, 24 and 32 CSS pixels, beside the canonical studio mark: `wick-optical-proof.html` in the [HTML archive](offline-artwork-html.zip)
- [Full GUI, TUI and personal-assistant preview](agent-studies-overview.jpg)
- [Supporting views](supporting-studies/README.md)
- [First review](anti-slop/audit-001-2026-12-25.md)
- [Final curation and follow-up](anti-slop/followup-001-2026-12-25.md)
- [Retrospective](RETRO.md)
- [Rejected exploration](unselected/README.md)
