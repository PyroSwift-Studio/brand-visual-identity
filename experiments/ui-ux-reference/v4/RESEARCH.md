# PyroSwift Studio UI/UX Design Book (v4): Primary-Source Research & Architectural Specification

**Status:** Primary-Source Research Specification (Pre-Production Blueprint)  
**Target System:** PyroSwift Studio Brand Visual Identity `v2.2.0` (Dual-Temperature Precision: Ember and Cobalt Flame)  
**Target Dials (v4 Monograph):** `ENERGY 3 / RHYTHM 3 / MOTION 2` (elevated for the flagship Design Book while preserving `DESIGN.md` invariants for routine studio software at `ENERGY 2 / RHYTHM 2 / MOTION 1`)  
**Date:** December 2026

---

## 1. Executive Diagnosis: Why v1, v2, and v3 Missed the Mark

Three prior iterations inside `experiments/ui-ux-reference/` proved useful boundaries, yet none achieved an unmistakable, living studio interface language. Reviewing the rendered artifacts side by side exposes three distinct failure modes.

### 1.1 Direction 01 (`v1`): Sterile Swiss Textbook

- **Artifacts inspected:** `experiments/ui-ux-reference/v1/README.md`, `experiments/ui-ux-reference/v1/PyroSwift-UI-UX-Overview.jpg`, `experiments/ui-ux-reference/v1/PyroSwift-UI-UX-Reference.pdf`.
- **What succeeded:** Clean offline HTML/PDF parity, verified zero-overflow responsiveness across 320, 375, 768, and 1280 CSS px, working `prefers-reduced-motion` handling, and faithful adherence to `v2.2.0` color tokens.
- **Concrete visual evidence of failure:** Inspecting all 24 thumbnail plates in `PyroSwift-UI-UX-Overview.jpg` reveals a single repeating page skeleton from Page 01 through Page 24: identical top folio hairline (`PYROSWIFT STUDIO / PRODUCT INTERFACE REFERENCE`), identical left-title / right-explanation header strip, identical rectangular middle frame holding a static diagram or boxed raster mockup, and identical `Acceptance example:` footer strip.
- **Root cause:** Operating at `ENERGY 2 / RHYTHM 2 / MOTION 1` without spread-to-spread compositional variation turned the book into a flat compliance slide deck. Only one optional motion demo existed in the zipped HTML; every other principle (state transitions, optical mark floors, density switching, causal errors) remained inert prose over static pictures.

### 1.2 Direction 02 (`v2`): Generic Desktop OS Skinning

- **Artifacts inspected:** `experiments/ui-ux-reference/v2/RETRO.md`, `experiments/ui-ux-reference/v2/application-studies-overview.jpg`, `experiments/ui-ux-reference/v2/agent-studies-overview.jpg`.
- **What succeeded:** Established disciplined state semantics (especially in `Relay` and `Wick`: distinguishing `Result unknown` from `Failed`, keeping prior passing evidence visually separate, and collapsing a calendar proposal into a three-line confirmation receipt).
- **Concrete visual evidence of failure:** In `application-studies-overview.jpg`, the 12 studies read as standard macOS and desktop utilities wearing PyroSwift paint: `01 File transfer` is macOS Finder with an orange button; `02 Processes` and `03 Performance` are Activity Monitor with a cobalt sparkline; `04 Calculator` is a standard calculator grid; `11 Debugging IDE` is stock VS Code; `13 Personal assistant` is a generic desktop chat window. As `v3/ART-DIRECTION.md` observed, strip the orange and blue accents and these screens could belong to any cautious software vendor.
- **Factual fragility of raster-only UI mockups:** As `v2/RETRO.md` documented, asking an image generator to invent complex UI tables and rulers produced deceptive graphics: a scheduling ruler repeated `11:00`, and `09 Spreadsheet` rendered a calibration plot contradicting its own cell values (`Probe C`, `22.0`, `22.3`, `+0.3`, `+/-0.1`).

### 1.3 Direction 03 (`v3`): Sci-Fi HUD Drift

- **Artifacts inspected:** `experiments/ui-ux-reference/v3/ART-DIRECTION.md`, `experiments/ui-ux-reference/v3/VISUAL-REVIEW.md`, `experiments/ui-ux-reference/v3/plates/01-thermal-atlas.jpg`, `02-flight-deck.jpg`, `03-paper-instrument.jpg`.
- **What succeeded:** Identified the core strategic insight ("functional art: make invisible work visible") and uncovered one genuinely ownable formal seed in `01-thermal-atlas.jpg`: matte dark architectural relief planes interrupted by an active spatial seam showing where work blocks.
- **Concrete visual evidence of failure:** Evocative prompt terms ("thermal", "exhilarating", "remarkable") drove the image model straight into generic sci-fi command-center clichés:
  - `01-thermal-atlas.jpg`: Isometric glowing magma block with literal flame tongues rising from a CPU die, neon pipes, faux CAD corner reticles, garbled nonsense telemetry (`1300%` CPU scale, `EXLERT`, `CPU, EMABERS`, `8RU (5FRM)`), and an unsafe invented action (`RE-ALLOCATE COBALT POOL`).
  - `02-flight-deck.jpg`: Heavy neon-rimmed glowing cards, an unsafe `Apply` button seated directly inside a staged patch while the test remains `INTERRUPTED (Result Unknown)`, and an inaccurate diff (`cache_v2_patch_final` instead of adding `locale` to the cache key).
  - `03-paper-instrument.jpg`: Abandoned its "Paper & Instrument" premise for a dark glossy marketing render featuring an unauthorized 3D glowing metallic bird (violating PyroSwift's flat 18-facet mark hierarchy), soft orange button glow, a tiny placeholder portrait avatar, and exterior marketing labels.

### 1.4 The Strategic Synthesis for v4

v1 had rigor without soul. v2 had utility without identity. v3 chased identity through image-model fantasy and lost architectural honesty. **v4 resolves the tension structurally:**

1. **Deterministic HTML/SVG/CSS renders every UI specimen, number, timeline, and token table**, eliminating hallucinated metrics (`1300%`, duplicate `11:00`) forever.
2. **Playable interactive apparatuses** turn static rules into felt cause-and-effect instruments in the browser, while clean static print states render into a 10-spread landscape PDF.
3. **Commissioned Nano Banana plates are restricted to tactile architectural, sculptural, and printmaking material studies** (alabaster, honed graphite, anodized slate, recessed 2px thermal seams) with zero fabricated UI text, zero glowing HUDs, and zero invented logos.

---

## 2. Deep Teardown of `blood-lang.org` Design Philosophy

Inspection of the live `blood-lang.org` source (`index.html`, `Home.css`, `llms.txt`) and rendered desktop/mobile captures (`desktop-hero.png`, `band-2.png`, `band-3.png`, `band-4.png`, `mobile-hero.png`) reveals why a dark technical site feels unforgettable without a single marketing carousel, gradient hero orb, or frosted-glass card.

### 2.1 Playable Apparatuses (Explorable Explanations Bound to Source Truth)

Blood refuses to describe compiler capabilities with abstract prose or static screenshots. Below the hero, the page unfolds as a sequence of **inline interactive physical models** directly coupled to syntax-highlighted code:

- **Benchmarks Stage (`#bench`, `desktop-hero.png`):** Seven workload tabs (`grep`, `tools`, `JSON`, `zlib`, `floats`, `images`, `size`) share one comparison stage (`184px` stage height, `46px` rows). Switching tabs rolls tabular digits through vertical odometer masks (`.bn-val`, `.bm-wheel`, `.bm-reel`) while red-hatched Blood bars compress against diagonally hatched rival voids (`.bs-fb-fill` vs `.bs-fb-void`).
- **Metaprogramming (`#meta`, `band-4.png`):** Four live derive apparatuses (`JSON`, `CLI`, `SoA`, `HTTP`). In `JSON`, clicking craters (`Herschel`, `Arthur`, `Merlin`) on a dithered moon canvas toggles `Option<str>` and mutates the live JSON output under `@std.Json(omit_empty: true)`. In `SoA`, dragging a star updates parallel `x` and `y` memory columns in real time.
- **Model Checking (`#verify`, `band-2.png`):** An airlock invariant simulator (`bug` vs `fixed`) with a stepped timeline scrubber (`.air-steps`, 44px hit height) and live door labels (`inner: open`, `outer: open`). Users inspect the exact 4-step counterexample path where `interlock: false` lets both doors open simultaneously, then switch to `fixed` (`interlock: true`) to see the proof hold.
- **Native UI (`#ui`, `band-2.png`, `band-3.png`):** A live WebAssembly drum machine (`beat.wasm`) running inside switchable `browser`, `macOS`, and `Linux` host window frames (`.ui-window[data-os=...]`) positioned directly beside its actual Blood `match s.os` and `pub fn on` message-handler code.
- **Property Tests & Shrinking (`#shrinking`, `band-3.png`):** A bank-vault balance step chart (`.vault`, aspect ratio `880/260`) illustrating a failing 8-step random sequence (`deposit 71`, `withdraw 197`, `deposit 33`, `lock`, ..., `withdraw 23` dropping locked balance from `104` to `81` with a red hatched breach zone), paired with a `minimal repro` tab that shrinks the trace down to the shortest failing case.
- **Effects Wiring (`#effects`, `band-4.png`):** A constant `save_note` function wired via live SVG cubic splines (`.eff-wires`, `.pen`, `.eff-socket`, `.eff-plug`) to dithered hardware/virtual device illustrations (`Clock.Live` / `Clock.Fixed` and `SystemFs` / `MemFs` / `SimFs`). Switching `main`, `test`, and `write error` swaps the attached devices while holding the function body fixed.
- **Incremental Compilation (`#store`, `band-4.png`):** A clickable call graph (`price` -> `subtotal` -> `with_tax`/`shipping` -> `receipt` -> three tests) coupled to an `edit body` vs `change signature` toggle and a live unified diff (`.ic-diff`), proving causal reach (`cached` vs `recheck` vs `rerun`).
- **Refinement Types (`#refinements`), WebAssembly Fluid (`#wasm`), Borrowing (`#borrowing`), Concurrency (`#concurrency`), and Zero Unsafe SIMD (`#proof`):** Every concept pairs a direct manipulation verb (`.try-act`, preceded by a tiny red CSS right-triangle pointer `border-left: .42em solid var(--bs-red)`) with live deterministic feedback (for example, dragging a 32-byte SIMD window past the 70-byte boundary triggers `.search-alarm` and a `trap` badge).

### 2.2 Tactile Print & 1-Bit Dither Materiality (Zero Glassmorphism)

Blood achieves visual density through **printmaking and 1-bit raster craft** rather than modern web blur/shadow clichés:

- **Verified zero `backdrop-filter`:** Automated inspection of the full 153,434-byte `Home.css` confirms `0` occurrences of `backdrop-filter`.
- **SVG ink-edge displacement filters (`index.html`):** Five inline `<filter>` definitions use `<feTurbulence>` + `<feDisplacementMap>`: `#bs-ink` (`baseFrequency="0.025 0.0325"`, `numOctaves="2"`, `seed="3"`, `scale="1.9"`) softens the vector edges of the drop logo and `BLOOD` wordmark; `#bs-stamp-ink` through `#bs-stamp-ink-4` (`baseFrequency="0.055 0.085"`, `seed="7/19/31/43"`, `scale="3.4"`) cycle via `:nth-of-type(4n+k)` so adjacent ink-stamped labels never repeat identical irregular borders.
- **Paper/ink grain layers (`Home.css`):** Two full-sheet pointer-events-none overlays (`.bs-ink-grain` using `mix-blend-mode: multiply; opacity: .24` and `.bs-ink-paper` using `mix-blend-mode: screen; opacity: .025`) tile a 260x260px monochrome SVG `fractalNoise` texture across `--bs-ground: #0a0a0a`.
- **Hatched analytical fills:** Instead of flat pastel bars or glowing neon fills, Blood layers fine diagonal hatching: `.bs-fb-fill` combines `repeating-linear-gradient(135deg, #0a0a0a38 0 1px, #0000 1px 3px)` over `#b8162e -> #dc1f3a -> #e8324c`; `.bs-fb-void` uses subtle `-45deg` 1px grey rules (`#202020`); `.search-alarm` uses high-urgency `135deg` red stripes (`#ff2541 0 2px, #0000 2px 6px`).
- **Dithered monochrome illustrations:** The moon, airlock chamber, astronaut, analog clock, disk platter, and vault histogram render onto `<canvas>` with Floyd-Steinberg / ordered monochrome dithering (`image-rendering: pixelated`), grounding technical abstractions in tactile physical artifacts.

### 2.3 Zero-Chrome Asymmetric Rail Geometry

Exact layout CSS tokens in `.bs-full` (`Home.css`):

| Token | Value | Structural Role |
|---|---|---|
| `--bs-ground` | `#0a0a0a` | Matte obsidian-black sheet ground |
| `--bs-red` | `#dc1f3a` | Single high-saturation crimson ink accent |
| `--bs-gutter` | `clamp(16px, 4vw, 48px)` | Responsive outer page margin |
| `--bs-page` | `calc(1200px + 2 * var(--bs-gutter))` | Maximum reading & specimen width |
| `--bs-rail-w` | `260px` | Fixed left conceptual rail (`clamp(216px, calc(28vw - 70.4px), 260px)` at `<=1180px`) |
| `--bs-col-gap` | `clamp(32px, 4vw, 60px)` | Generous architectural separation between rail and apparatus |
| `--bs-band` | `clamp(72px, 7vw, 136px)` | Vertical chapter spacing rhythm (`--bs-band-k: .4`) |

There is **no top navigation bar** and **no card grid**. A minimalist corner utility cluster (`.bs-corner`: `tools [5]` + mute icon) sits top-right. Each section `.bs-band` pairs a quiet 260px left rail (`h2`, 1 to 2 sentences, optional external link) with an open right apparatus stage (`max-width: 880px`), explicitly stripping interior boxes via `.bs-full .bs-wide-main :where(:not(.bs-tools-panel, .bs-tools-panel *)) { border-width: 0 !important }`. Negative space and 1px tab rules do all structural work.

### 2.4 Typographic Contrast & Tabular Discipline

- **Three distinct font voices:** `Anton` (`--bs-wordmark`, compressed poster impact reserved solely for the `BLOOD` masthead lockup), `OpenMono Cond` (`--bs-head-face`, weight 500, uppercase, `letter-spacing: .04em`, `1.3x` body size for left-rail headings), and `OpenMono Kinky` (`--bs-text`, 400/400i/500/700, `--bs-fs: clamp(15px, 14px + .1vw, 16px)`, `--bs-lh: 1.65`) for prose and code.
- **Metric-matched fallbacks:** Custom `@font-face` fallbacks (`OpenMono Kinky Fallback`, `OpenMono Cond Fallback`, `Anton Fallback`) specify `size-adjust`, `ascent-override`, and `descent-override` to minimize cumulative layout shift.
- **Ligature & numeral discipline:** `font-variant-numeric: tabular-nums lining-nums` applies across `.bs-wide-main`, while contextual ligatures stay off in prose (`"calt" 0`) and activate exclusively inside `pre, code` (`"calt" 1`).
- **Inline jump stamps:** In the hero lead (`desktop-hero.png`), `.bs-stamp` links (`STUPIDLY FAST`, `MEMORY-SAFE`, `TYPED EFFECTS`, `BUILT-IN VERIFICATION`, `NATIVE UI`) act as both editorial emphasis and functional anchor navigation (`#bench`, `#borrowing`, `#effects`, `#verify`, `#ui`).

### 2.5 Brutally Honest, Low-Ego Technical Voice

- Directly below the hero promise (and repeated in `llms.txt`), Blood prints an unvarnished disclaimer: **`early pre-alpha. cryptography and TLS are unaudited. do not use them in production.`**
- Copy avoids every AI marketing cliché. Descriptions name concrete mechanisms in plain lowercase sentences: `"a bank vault. a locked balance must never decrease. press play."`, `"the shrinking test fails on purpose."`, and even concedes when a rival is safe (`"data.contains(&b) is a safe alternative"` in the Rust AVX2 comparison).
- Machine-readable `llms.txt` (`<link rel="alternate" type="text/plain" href="./llms.txt">`) states exact compiler version (`Blood 0.0.19`) and links directly to runnable `.blood.txt` checked examples.

### 2.6 Critical Weaknesses & Accessibility Failures PyroSwift Must Not Repeat

A rigorous audit of `Home.css` and `mobile-hero.png` exposes five concrete defects that PyroSwift v4 explicitly forbids:

1. **Severe Mobile Horizontal Clipping at 375px (`mobile-hero.png`):** The 375px capture visibly clips the right side of `tools [5]`, the hero lead (`language for building a...`), the pre-alpha warning (`cryptography and TLS ar...`), the command `copy` button, and the benchmark multiplier column (`2.37x` shaved off the right margin). Root cause: `.blood-root` and `.blood-sheet` apply `overflow-x: clip`, silently hiding overflowing children caused by fixed `ch` grids, `white-space: nowrap` stamps, and absolute corner controls rather than fixing reflow. **Violates WCAG 1.4.10 Reflow and antislop R-03.**
2. **Global Keyboard Focus Ring Suppression (`Home.css`):** `.blood-sheet :is(a,button,[role=tab],[role=radio]):is(:focus,:focus-visible){outline:none!important;box-shadow:none!important}` strips native focus outlines globally and substitutes either color-only changes (`color: #fff !important`) or a faint 1px bottom line (`box-shadow: inset 0 -1px #eee`). **Violates WCAG 2.2 SC 2.4.7 Focus Visible (Level A), SC 2.4.13 Focus Appearance (2px perimeter at >= 3:1), and antislop R-32.**
3. **Sub-AA Muted Ink Contrast (Mathematically Verified):** Computing exact WCAG 2.2 relative luminance ratios against `--bs-ground: #0a0a0a` proves multiple text roles fail the 4.5:1 AA floor for normal text:
   - `#52504c` (`.ic-name` unedited graph labels): **2.46:1** (FAIL)
   - `#555555` (`.bs-col-head`, `.bs-ch-rival`): **2.66:1** (FAIL)
   - `#5c5c5c` (`.bs-foot`, `.bs-val-rival`, `.bs-colophon`): **2.96:1** (FAIL)
   - `#686868` (`--bs-ink-3`, inactive tabs, comments, metadata): **3.55:1** (FAIL)
   - `#707070` (`.nb-note`, `.sw-node`): **4.00:1** (FAIL)
   - `#dc1f3a` (`--bs-red`, `.bs-rail-link`, `.tk-k`, and `#0a0a0a` on `#dc1f3a` `.bs-stamp`): **4.05:1** (FAIL for normal text under 18.66px bold; only `#ff4258` at **5.82:1** clears AA).
   **Violates WCAG 2.2 SC 1.4.3 and antislop R-25.**
4. **Single-Polarity Monolith & Unbounded Audio/Easter-Egg Noise:** Blood ships dark-only (`#0a0a0a`), providing no light reading polarity for daylight or print publication. Its CSS also carries hidden novelty overrides (`html[data-hemo-mode]` pastel-kawaii bubbles and `html[data-groove]` beat-synced DOM pulsing `@keyframes bs-kick-stamp-a` / `bs-kick-drop-a`), which undermine calm technical authority.
5. **Uniform Vertical Band Cadence:** While the interactive widgets inside each band vary brilliantly, nearly every section below the hero repeats the exact same `260px rail + 880px body` macro-grid. A world-class UI Design Book requires genuine spread-to-spread architectural rhythm (`RHYTHM 3`).

---

## 3. Transmuting the Philosophy into PyroSwift's Own Identity ("Machined Thermal Precision")

Per antislop **R-30 (Do Not Clone Popular Products)**, PyroSwift v4 adopts Blood's **method** (playable explorable apparatuses, tactile zero-blur materiality, low-chrome focus, brutal honesty) while diverging completely in visual language, materiality, polarity, typography, and color semantics. Remove the PyroSwift swift mark and desaturate the page, and the system must remain recognizably PyroSwift.

### 3.1 Zero-Cloning Divergence Matrix

| Design Dimension | `blood-lang.org` | PyroSwift Studio v4 ("Machined Thermal Precision") |
|---|---|---|
| **Material Metaphor** | Wet crimson rubber-stamp ink, 1-bit dithered woodcut/halftone paper on carbon black | Honed alabaster stone, bead-blasted dark anodized aluminum slate, folded origami relief planes, recessed `2px` architectural thermal seams |
| **Polarity Model** | Single dark ground (`#0a0a0a`) | **Dual-Polarity + Tri-Vertical System**: Mode 01 Design Alabaster (`#F7F6F4`), Mode 02 Tech Obsidian (`#111317`), Mode 03 Gaming Deep Void (`#08090C`) |
| **Color Semantics** | Single crimson accent (`#dc1f3a`) carrying links, highlights, errors, and wins simultaneously | **Dual-Temperature Causal Grammar**: Ember (`#EF4F24`/`#B8320E`/`#FF5E2B`) = Human Will, Route, Focus, Actuation; Cobalt Flame (`#214FDF`/`#163EAA`/`#75A7FF`/`#9BC5FF`) = Measured Truth, Calibration, Telemetry, Bounded Anomaly; orthogonal 4-color status set paired with shape + label |
| **Identity Motif** | SVG fractal displacement (`#bs-stamp-ink`) creating irregular hand-stamped borders | Razor-sharp `2px` to `3px` machined thermal seam + faceted origami geometry (zero organic blur, zero displacement fuzz, zero glow) |
| **Typography** | Poster sans (`Anton`) + condensed mono (`OpenMono Cond`) + quirky mono (`OpenMono Kinky`) | Geometric faceted display (`Space Grotesk`) + neutral high-x-height editorial body (`Inter`, `16px / 1.6`, `60-68ch`) + restrained technical metadata (`JetBrains Mono`, tabular numerals only) |
| **Radius Discipline** | Mixed `0px`, `2px` stamps, `6-14px` OS window chrome | **Strict Affordance Radius Ladder**: `0px` architectural frames & visual plates, `2px` panels/insets, `4px` interactive controls (zero pills) |
| **Accessibility Floor** | Fails AA muted ink (`2.46:1-4.05:1`), strips focus outline, clips at 375px | **Strict WCAG 2.2 AA+**: every text pair >= `5.55:1` (canonical tokens range `5.55:1` to `17.71:1`), borders >= `3.44:1`, solid `2px` Ember focus perimeter (`offset: 2px`), `>=44x44px` touch targets, `0px` overflow at `320px-1440px` |

### 3.2 Dual-Temperature Causal Grammar (Token-Verified)

Directly anchored to `DESIGN.md`, `tokens/pyroswift.tokens.json`, `tokens/pyroswift-tokens.css`, and `assets/production-rules.json`:

- **Neutral Architectural Base (>= 80% of any layout):** Warm Alabaster (`--ps-alabaster-100: #F7F6F4`, `--ps-alabaster-50: #FFFFFF`, `--ps-alabaster-200: #ECEAE4`) for editorial/light spreads; Obsidian (`--ps-obsidian-850: #111317`, `--ps-obsidian-750: #1A1D24`) for engineering/instrument spreads; Deep Void (`--ps-obsidian-950: #08090C`, `--ps-obsidian-800: #13161E`) for anti-halation gaming spreads.
- **Structural Graphite & Slate (~15%):** Dorsal slate `#33373E`, dark-void shadow `#2E3442`, secondary ink `#4A4E57` (light, `7.72:1`) and `#BAC2D0` (dark, `10.37:1`), accessible control borders `#8A8479` (light, `3.44:1` on canvas / `3.71:1` on elevated) and `#6D7688` (dark, `3.69:1` on elevated / `4.07:1` on canvas).
- **Thermal Signal Budget (<= 5% combined Ember + Cobalt Flame):**
  - **Ember = Human Will & Actuation:** Canonical master swift mark (`#EF4F24`, Pantone 1655 C), light accessible text/focus (`#B8320E`, `5.55:1`), dark accent/CTA fill (`#FF5E2B` with `#08090C` ink at `6.53:1`), dark hover (`#FF8D61`, `8.76:1`).
  - **Cobalt Flame = Measured Truth & Evidence:** Research editions, calibration marks, measured work strata, bounded anomalies (`#214FDF` light edge `5.99:1`, `#163EAA` light text `8.44:1`, `#75A7FF` dark edge `7.73:1`, `#9BC5FF` dark text `10.47:1`).
  - **One-Temperature Lead Rule:** Routine surfaces lead with one thermal register. Both registers appear on the same screen only when separating two explicit causal roles (an Ember human decision leading into or out of a Cobalt measured evidence field), always separated by neutral breathing distance.
  - **Orthogonal Status States:** `#1F9D6B` (success), `#28B5E1` (info), `#E5A91A` (warning), `#E12D53` (destructive) always pair color with explicit text and geometric shape so Cobalt Flame is never confused with generic system info cyan.

### 3.3 Dial Elevation & Governance Reconciliation: `ENERGY 3 / RHYTHM 3 / MOTION 2`

`DESIGN.md` sets `ENERGY 2 / RHYTHM 2 / MOTION 1` for everyday studio products and documentation. For the flagship **v4 UI/UX Design Book monograph**, this specification deliberately raises the dials to **`ENERGY 3 / RHYTHM 3 / MOTION 2`** with strict guardrails so it never violates `DESIGN.md`'s physical principles:

- **Why `ENERGY 3` (Monograph Authority Without Decoration):** v1 proved that `ENERGY 2` inside a 24-page reference manual reads as an academic textbook. Raising energy to `3` enables monumental display scale (`Space Grotesk` chapter numerals and headlines up to `clamp(40px, 5.5vw, 76px)`), dramatic full-bleed Alabaster-to-Obsidian polarity shifts between chapters, and commissioned architectural relief plates (`0px` edge-to-edge architectural cuts). Crucially, `ENERGY 3` is earned through **scale, material contrast, and interactive intelligence**, never through glow, blur, neon gradients, or exceeding the `<=5%` thermal signal budget.
- **Why `RHYTHM 3` (Zero Repeated Consecutive Layouts):** Every single spread in v4 adopts a unique architectural grid dictated by its subject matter (asymmetric monument cover, split rail workbench, tri-polarity vertical triptych, NASA-style optical blueprint, editorial magazine marginalia, horizontal relief stage, chronological causal timeline, quiet paper-and-inset spread, quad engineering telemetry bench, and prohibition folio). No two adjacent spreads share a grid skeleton (antislop R-05).
- **Why `MOTION 2` (Purposeful Seam Choreography & Playable Instruments):** Static diagrams cannot teach how `aerodynamicGlide` (`cubic-bezier(0.16, 1, 0.3, 1)`), `origamiSnap` (`cubic-bezier(0.2, 0, 0, 1)`), optical mark switching, or causal interruption states behave. `MOTION 2` powers user-triggered seam transitions (`180ms` micro, `360ms` panel, `620ms` hero), smooth polarity morphing, and live interactive scrubbers. It strictly obeys `DESIGN.md` and antislop R-19/R-39: **zero endless ambient loops, zero pulsing dots, zero scroll-jacking, explicit pause controls on any playback exceeding 5 seconds, and complete transition suppression under `@media (prefers-reduced-motion: reduce)`** (`0.01ms` instant state resolution).

---

## 4. Industry-Highest-Standard UI Design Book Architecture (v4 Blueprint)

### 4.1 Grounding in Primary Design & Standards Lineage

Every architectural rule in v4 traces directly to authoritative primary sources rather than contemporary web-design trends:

1. **NASA Graphics Standards Manual (NHB 1430.2, 1975/1976, Richard Danne & Bruce Blackburn) & NYCTA Graphics Standards Manual (1970, Massimo Vignelli & Bob Noorda):** Established the gold standard for technical identity manuals: mathematical clearance formulas, exact physical/optical tolerances, unmistakable specimen grids, and explicit visual Prohibition ("Do Not") plates that guard a system against entropy. v4 directly mirrors this rigor in **Spread 04 (Optical Floors & Clearance)** and **Spread 10 (Prohibition Plates & Governance)**.
2. **Josef Müller-Brockmann (*Grid Systems in Graphic Design*, Verlag Arthur Niggli, 1981) & Dieter Rams / Braun (*Ten Principles for Good Design*, late 1970s):** Müller-Brockmann proved that mathematical grids exist to create asymmetric typographic tension and calm structural whitespace rather than boring uniformity. Rams's Principles 4, 6, 8, and 10 (understandable, honest, thorough down to the last detail, *Weniger, aber besser*) anchor v4's strict zero-fabrication policy and calm instrument surfaces.
3. **W3C WCAG 2.2 Recommendation (2023/2024) & W3C DTCG Design Tokens Format Module 2025.10:** v4 treats accessibility and token fidelity as primary visual architecture, not an afterthought:
   - **WCAG 1.4.3 Contrast (Minimum):** >= `4.5:1` normal text, >= `3:1` large text (PyroSwift canonical text tokens clear `5.55:1` to `17.71:1`).
   - **WCAG 1.4.11 Non-text Contrast:** >= `3:1` UI component boundaries and graphical objects (PyroSwift control borders clear `3.44:1` light and `3.69:1` dark).
   - **WCAG 2.4.7 Focus Visible (Level A), 2.4.11 Focus Not Obscured (Level AA), & 2.4.13 Focus Appearance (AAA benchmark):** Unobscured solid `2px` Ember perimeter (`outline-offset: 2px`, >= `3:1` contrast change) on every focusable control.
   - **WCAG 2.5.8 Target Size (Minimum):** Exceeds the `24x24` CSS px AA floor by enforcing `>=44x44` CSS px on all primary touch/pointer controls (antislop R-03).
   - **W3C DTCG 2025.10 (`https://www.designtokens.org/TR/2025.10/`):** Every color, dimension, font family, duration, and cubic-bezier value in v4 resolves programmatically from `tokens/pyroswift.tokens.json` (`$value`, `$type`, `$description`, `{alias}`).
4. **Bret Victor (*Explorable Explanations*, 2011), Teenage Engineering (Technical Hardware Manuals), & Stripe Press (Print-to-Digital Editorial Craft):** Victor demonstrated that reactive documents turn passive readers into active thinkers who test system boundaries firsthand. Teenage Engineering models how raw isometric/orthographic schematics and crisp safety honesty make manuals collectible artifacts. Stripe Press proves that digital publications can carry the tactile dignity and reading measure of fine press books.

### 4.2 Dual-Medium Deliverable Architecture

v4 ships from **one single HTML/CSS/JS source of truth** compiled offline with embedded OFL fonts (`Space Grotesk`, `Inter`, `JetBrains Mono`), canonical production SVGs from `assets/logos/`, and 7 commissioned Nano Banana plates:

- **Interactive Web Monograph (`experiments/ui-ux-reference/v4/index.html`):** Full `ENERGY 3 / RHYTHM 3 / MOTION 2` experience with 10 live interactive apparatuses, keyboard navigation, zero external network dependencies, and full responsiveness across `320px`, `375px`, `768px`, `1280px`, and `1440px`.
- **Landscape Print Edition (`experiments/ui-ux-reference/v4/PyroSwift-UI-UX-Design-Book-v4.pdf`):** Rendered directly from the same source via `@media print` and headless Chrome (`10` crisp landscape spreads at `16:10` / `297mm x 186mm`, `page-break-after: always`), where every interactive apparatus renders its clearest authoritative reference state with printed parameter readouts and zero UI chrome artifacts.

---

### 4.3 Detailed 10-Spread / 10-Chapter Blueprint

> **Anti-Monotony Guarantee (`RHYTHM 3`):** No two consecutive spreads share the same grid geometry or polarity rhythm.

#### Spread 01: Cover & Manifesto ("Machined Thermal Precision")
- **Polarity Lead:** Mode 01 Design Alabaster (`#F7F6F4`) with canonical Ember master mark (`#EF4F24`) and recessed `2px` Ember thermal seam.
- **Layout Composition:** **Asymmetric Monumental Opening (5-col / 7-col Full-Bleed Split).** Left 5 columns hold the canonical horizontal/standalone Ember swift mark, monumental `Space Grotesk` sentence-case title (`PyroSwift Interface Architecture`), concise honest edition scope ("Working UI/UX monograph for Brand Identity v2.2.0. Deterministic browser apparatuses, not a shipped operating system."), and a compact keyboard-accessible 10-chapter index ledger. Right 7 columns bleed flush-right (`0px` radius) with Commissioned Plate 01. Zero top navbar chrome.
- **Live Interactive Apparatus:** **Keyboard-Driven Spread Navigator & Polarity Preview Switcher.** Pressing `1` through `0` or clicking any ledger row jumps smoothly to that spread; a compact top-right utility strip (`44x44px` targets) previews `Alabaster`, `Obsidian`, or `Reduced Motion` globally without obscuring focus.
- **Commissioned Nano Banana Plate:** **Plate 01 (`plates/01-monolith-seam-cover.png`, 16:9).** Architectural studio photograph of two folded matte charcoal-graphite slate slabs resting on warm honed alabaster limestone (`#F7F6F4`), separated by a single razor-sharp recessed `2px` matte Ember vermilion seam (`#EF4F24`). Diffused raking gallery light, crisp origami-angled edge shadows, zero text, zero glow, zero floating particles.
- **Hard Acceptance Criteria:** Single `<h1>`; hero `<img>` uses explicit `width`/`height` and `fetchpriority="high"` (R-40); zero horizontal overflow at `320px` and `375px`; primary ink `#0F0F13` on `#F7F6F4` verifies `17.71:1`; every chapter anchor scrolls to an existing section (R-24).

#### Spread 02: Dual-Temperature Causal Grammar
- **Polarity Lead:** Mode 02 Tech Obsidian (`#111317`).
- **Layout Composition:** **Split 260px Asymmetric Rail + Right Interactive Stage & Bottom Proportion Meter.** Adopts the clarity of Blood's asymmetric left rail (`260px` on desktop, clean single-column stack `<=980px`) while pairing it with a dedicated full-width horizontal proportion bar at the base of the stage.
- **Live Interactive Apparatus:** **Dual-Temperature Surface Budget & Role Simulator.** Readers switch context (`Design Editorial`, `Tech Instrument`, `Gaming World`) and drag two independent allocation sliders (`Ember %` for actuation/focus and `Cobalt Flame %` for measured evidence/anomalies). A live sRGB canvas diagram and WCAG calculator dynamically verify contrast ratios and trigger an explicit `Proportion Gate Breach (>5.0%)` or `Competing Thermal Lead` diagnostic when rules from `assets/production-rules.json` are violated.
- **Commissioned Nano Banana Plate:** *None* (intentional visual breather so the interactive vector gauge and live color physics dominate the spread).
- **Hard Acceptance Criteria:** Exact DTCG token values pulled from `tokens/pyroswift.tokens.json`; every computed text pair reports >= `4.5:1` and every control border >= `3.0:1`; proportion gate triggers deterministically at `ember + cobalt > 5.0%`; orthogonal status badges (`Success`, `Info`, `Warning`, `Destructive`) pair icon + label and remain distinct from Cobalt Flame.

#### Spread 03: Three Polarities, One Architectural Shell
- **Polarity Lead:** **Tri-Polarity Simultaneous Split** (Alabaster `#F7F6F4` | Obsidian `#111317` | Deep Void `#08090C`).
- **Layout Composition:** **Full-Bleed Three-Column Comparative Triptych + Bottom Token Crosswalk.** Three equal-width vertical architectural columns render the exact same miniature interface component (header, body copy, control border, Cobalt telemetry datum, Ember primary CTA) across Mode 01, Mode 02, and Mode 03 simultaneously, anchored above a compact horizontal token crosswalk strip and Plate 02 material diptych/triptych strip.
- **Live Interactive Apparatus:** **Synchronized Token Crosswalk Inspector.** Clicking or arrow-keying any semantic token (`surface.canvas`, `surface.elevated`, `text.primary`, `text.secondary`, `border.control`, `signal.ember`, `signal.cobalt`) draws a crisp `2px` seam callout across all three live polarity columns simultaneously, displays exact hex + WCAG contrast ratio per mode, and offers a working `Copy CSS var` button with `aria-live="polite"` confirmation.
- **Commissioned Nano Banana Plate:** **Plate 02 (`plates/02-tri-polarity-materials.png`, 16:9).** Overhead macro studio photography of three physical material tiles arranged edge-to-edge in a horizontal triptych under flat calibrated studio lighting: left warm matte alabaster stone (`#F7F6F4`), center bead-blasted dark anodized aluminum slate (`#111317`), right ultra-matte carbon obsidian (`#08090C`). Each tile features one precision-milled chamfered channel holding a matte hairline seam. Zero text, zero logos.
- **Hard Acceptance Criteria:** All three polarities render and pass WCAG 1.4.3 and 1.4.11 simultaneously (R-34); clipboard copy works via keyboard and pointer; stacks cleanly into 3 vertical cards with `0px` clipping at `<=768px`.

#### Spread 04: Mark Hierarchy, Optical Floors & Clearance
- **Polarity Lead:** Mode 01 Design Alabaster (`#F7F6F4`).
- **Layout Composition:** **Swiss Blueprint Specimen Grid (NASA NHB 1430.2 / NYCTA Lineage).** Top panoramic horizontal optical-scale bar showing the canonical Ember and Cobalt Thermal Seam marks stepped from `16px` up to `128px`; bottom asymmetric 2-column matrix (left: geometric clearance & avatar safe-box math for Circle `0.58h / 0.38r`, GitHub `0.66h / 0.72 box`, App `0.68h / 0.75 box`; right: Cobalt Thermal Seam secondary-mark governance rules and single-ink fallback).
- **Live Interactive Apparatus:** **Live Optical-Floor Pixel Magnifier & Boundary Switcher.** Dragging a pixel-size slider (`12px` to `128px`) scales the genuine repository SVGs (`assets/logos/symbols/pyroswift_symbol_*.svg`). Crossing the `32px -> 31px` optical floor automatically swaps the 18-facet master SVG for the 6-plane micro SVG (`production-rules.json`), updates an `8x` pixel-grid inspection loupe beside it, and flashes a clear `Below 16px Floor` prohibition state from `12px` to `15px`. Also toggles between Ember master and Cobalt Thermal Seam secondary marks (never showing both colored marks as competing headers).
- **Commissioned Nano Banana Plate:** *None* (strictly uses canonical production vector assets from `assets/logos/` so no image model ever distorts the 18-facet swift geometry).
- **Hard Acceptance Criteria:** Uses exact production SVGs from `assets/logos/`; automatic swap occurs strictly between `31px` and `32px`; minimum sizes match `assets/production-rules.json` verbatim (`16-31px` micro, `32px / 8mm` standalone, `160px / 38mm` nav, `240px / 55mm` horizontal).

#### Spread 05: Typography, Measure & Spatial Geometry
- **Polarity Lead:** Mode 01 Design Alabaster (`#F7F6F4`) with a recessed Obsidian specimen inset.
- **Layout Composition:** **Editorial Magazine Spread (65/35 Type Specimen + Marginalia Staircase).** Left 65% showcases `Space Grotesk` display anatomy, `Inter` 16px/1.6 reading prose (`60 to 68ch`), and `JetBrains Mono` tabular telemetry columns inside an inspectable typographic frame. Right 35% marginalia column houses the `8px` spatial rhythm ladder (`4px`, `8px`, `16px`, `24px`, `32px`, `48px`, `64px`), the `0px / 2px / 4px` radius-as-affordance staircase, and Plate 03.
- **Live Interactive Apparatus:** **Measure, Baseline Grid & Radius Workbench.** Toggle an `8px` vertical/horizontal structural overlay directly over the specimen, scrub simulated container width (`320px` to `820px`) to inspect how prose locks cleanly inside `60-68ch` without orphaned widows, toggle `tabular-nums` on/off in a live data column to observe horizontal digit jitter vs alignment, and click `0px` (frame), `2px` (panel), `4px` (control) to highlight live affordance roles.
- **Commissioned Nano Banana Plate:** **Plate 03 (`plates/03-folded-paper-grid-relief.png`, 4:3).** Minimalist Swiss printmaker's physical paper-fold sculpture on warm archival alabaster (`#F7F6F4`) illustrating clean stepped 8-unit geometric elevations and three machined corner edge studies (`0px` razor miter, `2px` micro bevel, `4px` tactile control chamfer) under crisp raking daylight. Zero letters, zero grid-paper clichés.
- **Hard Acceptance Criteria:** Zero large monospace headings and zero wide-tracked uppercase decorative eyebrows (R-06); body prose stays within `60-68ch` on desktop; embedded OFL fonts (`Space Grotesk`, `Inter`, `JetBrains Mono`) load offline with `document.fonts.status === 'loaded'`.

#### Spread 06: Functional Art I: System Relief (Tech Instrument)
- **Polarity Lead:** Mode 02 Tech Obsidian (`#111317`).
- **Layout Composition:** **Cinematic 2-Tier Horizontal Split (Full-Width Relief Stage Above + Synchronized Evidence Drawer Below).** Evolves v3's `Thermal Atlas` concept while stripping every sci-fi cliché (zero flame graphics, zero neon glow, zero fake `1300%` metrics). Full-width top architectural stage presents a shallow 2.5D SVG/Canvas machined relief flanked by Plate 04; lower drawer displays a sortable plain-text process & metric table bound to the exact same state model.
- **Live Interactive Apparatus:** **Playable Causal Bottleneck Relief ("Nuke" System Model).** Switch between three deterministic fixtures: `Nominal (14% queue load)`, `Shader Compile Contention (pid 4812 blocking 3 worker queues)`, and `Telemetry Drop (Unknown sample window 14:02:10 to 14:02:18)`. Cobalt strata map real measured queue depth and wait duration; missing samples render as an explicit open stepped gap (never interpolated fiction); one single Ember seam marks the verified next human action (`Pause background indexer`), opening a safe inline confirmation before mutating state. Selecting any relief stratum focuses its exact row in the plain-text drawer below, and a `Monochrome Check` toggle proves full readability without color.
- **Commissioned Nano Banana Plate:** **Plate 04 (`plates/04-machined-system-relief.png`, 16:9).** Printmaker-grade matte dark obsidian and graphite 2.5D architectural relief sculpture: stepped horizontal strata of precision-milled dark slate inlaid with fine matte cobalt calibration edges (`#75A7FF`) converging at one clean recessed Ember seam (`#FF5E2B`). Flat diffused industrial lighting, crisp geometric bevels, zero flames, zero glowing energy pipes, zero HUD text.
- **Hard Acceptance Criteria:** 100% numeric parity between visual strata and plain-text table rows; monochrome toggle maintains clear separation between measured work, unknown gap, and action; zero unsafe or invented actions.

#### Spread 07: Functional Art II: Causal Handoff & Unknown States (Agent Systems)
- **Polarity Lead:** Mode 02 Tech Obsidian (`#111317`).
- **Layout Composition:** **Full-Width Chronological Stage Rail + Lower 55/45 Diff & Provenance Split.** Directly transforms v2 `Relay` and v3 `Flight Deck` into PyroSwift's own **seam-and-path** language. Top band renders a crisp horizontal four-stage trajectory (`01 Read` -> `02 Patch` -> `03 Test` -> `04 Deploy`) with an explicit open gap on interrupted steps; lower left (`55%`) displays the deterministic `cache.ts` diff (`- return key(id);` / `+ return key(id, locale);`) and command bar; lower right (`45%`) isolates the stamped `Prior Run (Stale: 3 passed, 24ms)` provenance record plus Plate 05 inset.
- **Live Interactive Apparatus:** **Interactive Interrupted-Run Recovery Console ("Relay" Model).** Step interactively through four causal transitions (`1. Patch Staged`, `2. Test Interrupted / Result Unknown`, `3. Re-run Requested [In Flight]`, `4. Verified Pass -> Apply Enabled`). While in state `2` or `3`, the `Apply Patch` button remains visibly disabled (`cursor: not-allowed`) with an explicit reason (`Outcome unknown: test exited on signal`), demonstrating the studio law **"Requested does not mean completed."** Users can inspect the exact interrupted stderr trace, re-run verification, and observe `Apply` transition cleanly to an enabled Ember actuation only upon verified pass.
- **Commissioned Nano Banana Plate:** **Plate 05 (`plates/05-causal-seam-trajectory.png`, 16:9).** Minimalist industrial-design orthographic hardware study: matte charcoal aluminum linear track modules connected by fine inlaid cobalt guide rails, interrupted by one deliberate precision-machined open air gap (representing an unresolved unknown state) beside a single tactile matte Ember toggle actuator. Dieter Rams / Teenage Engineering restraint; zero glowing boxes, zero dark-mode UI screenshots.
- **Hard Acceptance Criteria:** `Apply` is programmatically `disabled` whenever test state is `Unknown` or `Requested`; diff matches exact `locale` fixture; prior evidence stays visually demarcated as stale; keyboard stepping (`ArrowLeft`/`ArrowRight`) updates `aria-live` status readout.

#### Spread 08: Functional Art III: Paper & Evidence Inset (Editorial & Companion)
- **Polarity Lead:** Mode 01 Design Alabaster (`#F7F6F4`).
- **Layout Composition:** **Asymmetric 50/50 Quiet Editorial Split (Reading Surface Left + Framed Tactile Evidence Inset Right).** Reclaims the quiet paper warmth that v3's `03-paper-instrument.jpg` abandoned. Left column renders an airy, high-legibility alabaster reading thread with generous whitespace and Plate 06 tucked as a crisp architectural header plate (`0px` radius); right column opens a `2px`-radius recessed white/alabaster evidence inset aligning three calendars (`Studio`, `Design`, `Press`) on one exact deterministic timeline (`09:00` to `15:00`, zero duplicate ticks).
- **Live Interactive Apparatus:** **Interactive Proposal-to-Receipt Instrument ("Wick" Model).** Displays verified availability for `Thursday, 11:00 to 11:30` with explicit text labels (`Free`, `Busy`, `Proposed`) so hue is never the sole carrier. Users can click any time slot to inject a real conflict on `Design` and watch the assistant honestly retract its proposal and compute the next valid shared opening (`13:30 to 14:00`), or click the single Ember CTA (`Propose Thursday 11:00`) to collapse the entire inset into a calm 3-line durable confirmation receipt with an explicit `Undo proposal` control.
- **Commissioned Nano Banana Plate:** **Plate 06 (`plates/06-alabaster-evidence-inset.png`, 4:3).** Editorial still-life photography of an open heavyweight archival warm alabaster paper folio (`#F7F6F4`) containing a recessed matte charcoal-slate calibration card seated inside a clean die-cut paper inset, marked with one fine cobalt hairline rule (`#214FDF`) and a small precision Ember index tab (`#EF4F24`). Natural north-window gallery light, tactile cotton paper fiber, zero invented bird icons, zero UI text.
- **Hard Acceptance Criteria:** Deterministic timeline ticks (`09:00, 10:00, 11:00, 12:00, 13:00, 14:00, 15:00`) with zero repetition; every block carries visible text status; collapsed receipt retains exact timestamp and reversible `Undo`.

#### Spread 09: Motion Choreography, Focus Craft & Accessibility Proof
- **Polarity Lead:** Mode 02 Tech Obsidian (`#111317`).
- **Layout Composition:** **Quad-Instrument Telemetry Bench (2x2 Asymmetric Engineering Matrix).** Four purpose-built live test instruments occupying an asymmetric `58% / 42%` upper row and `42% / 58%` lower row: (A) Easing & Duration Curve Lab (`aerodynamicGlide` vs `origamiSnap`), (B) Live WCAG 2.2 Focus Perimeter & `44x44px` Target Size Auditor, (C) Three-State Resilience Proof (`Empty` / `Loading` / `Error` per R-27), and (D) Reduced-Motion Verification Switch.
- **Live Interactive Apparatus:** **Interactive Motion, Focus & Resilience Bench.**
  - Trigger `180ms` micro, `360ms` panel, and `620ms` hero seam glides on real SVG cubic-bezier tracks with a `1x / 0.25x` playback speed selector and explicit `Pause` control.
  - Toggle `Inspect Hit Targets & Focus` to render exact `44x44px` bounding overlays and test real `Tab` focus rings (`2px solid #FF5E2B`, `outline-offset: 2px`, >= `6.53:1` contrast on Obsidian).
  - Switch a live telemetry list between `Empty` (honest zero-data guidance), `Loading` (calm non-flashing progress indicator), and `Error` (actionable retry with preserved input) states.
  - Flip `Emulate prefers-reduced-motion: reduce` to verify instant `0.01ms` transitions across the entire page.
- **Commissioned Nano Banana Plate:** *None* (pure live engineering verification bench).
- **Hard Acceptance Criteria:** All interactive elements show `cursor: pointer` when enabled and `cursor: not-allowed` when disabled (R-39); keyboard Tab order follows visual DOM order cleanly; `prefers-reduced-motion` emulation halts all animation durations immediately; all three data states (`Empty`, `Loading`, `Error`) are live and inspectable.

#### Spread 10: Prohibition Plates, Governance & Verification Ledger
- **Polarity Lead:** Mode 01 Design Alabaster (`#F7F6F4`).
- **Layout Composition:** **NASA/NYCTA Prohibition Folio (2x3 Visual Comparison Matrix + Plate 07 Diptych + Full-Width Live Audit Ledger & Colophon).** Top section pairs Plate 07 with six compact, unmistakable `Canonical vs Prohibited` specimen cards directly codifying the lessons of v1, v2, v3, and Blood: (1) No glow/blur glassmorphism (`0` `backdrop-filter`), (2) No competing Ember + Cobalt headers, (3) No pill-radius inflation (`0/2/4px` only), (4) No suppressed focus rings or sub-AA muted grey ink, (5) No fabricated metrics or unverified `Apply` on `Unknown` states, (6) No horizontal clipping at `320px/375px`. Bottom ledger holds the live automated self-audit gate and full provenance colophon.
- **Live Interactive Apparatus:** **Live In-Browser Anti-Slop & WCAG Self-Audit Gate.** Clicking `Run Live Document Audit` inspects the rendered DOM of the v4 Design Book itself and reports real measured pass/fail assertions:
  1. `Em-dash count in visible text === 0` (R-02)
  2. `Computed backdrop-filter usage === 0` (R-10)
  3. `Horizontal overflow (scrollWidth <= clientWidth) at current viewport` (R-03)
  4. `Loaded embedded fonts count (Space Grotesk, Inter, JetBrains Mono)`
  5. `Minimum interactive target dimensions check` (WCAG 2.5.8 / R-03)
  6. `Active focus-visible rule verification` (WCAG 2.4.7 / R-32)
  7. `Every <img> naturalWidth > 0 with explicit dimensions` (R-40)
- **Commissioned Nano Banana Plate:** **Plate 07 (`plates/07-prohibition-material-study.png`, 16:9).** Crisp split-screen architectural material diptych photographed straight-on: left half shows rejected material excess (cloudy frosted acrylic blur, bleeding magenta-cyan LED glare, cluttered glossy rounded plastic chips); right half shows canonical PyroSwift discipline (honed warm alabaster and matte charcoal slate planes meeting cleanly at one razor-sharp `2px` unblurred Ember seam). Zero text labels inside the artwork (captions live in crisp HTML).
- **Hard Acceptance Criteria:** Live audit script executes cleanly with zero console errors and passes 7/7 checks; colophon cites exact pinned repo sources (`DESIGN.md`, `tokens/pyroswift.tokens.json`, `assets/production-rules.json`, OFL font licenses); `@media print` produces an exact 10-page landscape PDF with zero overlapping footers or clipped elements.

---

### 4.4 Commissioned Nano Banana Visual Plates Roster (7 Plates)

All 7 plates share one unified art-direction constitution: **tactile architectural photography and printmaker sculptural relief** (honed warm alabaster `#F7F6F4`, matte charcoal graphite `#33373E`, bead-blasted obsidian slate `#111317`, hairline matte Ember `#EF4F24`/`#FF5E2B`, calibrated matte Cobalt `#214FDF`/`#75A7FF`). **Strict negative constraints on every plate:** zero UI text or numbers, zero glowing neon/bloom, zero flames or fire graphics, zero invented bird logos, zero sci-fi HUD reticles, zero frosted-glass blur.

| # | Filename | Spread | Aspect | Subject & Material Purpose |
|---|---|---|---|---|
| 01 | `plates/01-monolith-seam-cover.png` | Spread 01 | `16:9` | Folded matte charcoal slate monoliths on warm honed alabaster divided by one recessed `2px` Ember seam (cover gravitas) |
| 02 | `plates/02-tri-polarity-materials.png` | Spread 03 | `16:9` | Overhead 3-tile physical material triptych: honed alabaster, anodized tech obsidian slate, and matte gaming carbon void |
| 03 | `plates/03-folded-paper-grid-relief.png` | Spread 05 | `4:3` | Swiss archival paper-fold architectural relief showing 8-unit steps and `0/2/4mm` chamfered edge progression |
| 04 | `plates/04-machined-system-relief.png` | Spread 06 | `16:9` | Shallow 2.5D matte obsidian & graphite relief strata with calibrated cobalt inlaid edges meeting one Ember bottleneck seam |
| 05 | `plates/05-causal-seam-trajectory.png` | Spread 07 | `16:9` | Orthographic anodized slate linear track blocks with inlaid cobalt guide rails, one deliberate open air-gap discontinuity, and a matte Ember manual toggle |
| 06 | `plates/06-alabaster-evidence-inset.png` | Spread 08 | `4:3` | Open archival cotton-alabaster folio with a precision die-cut recessed dark-slate calibration card, fine cobalt hairline, and Ember index tab |
| 07 | `plates/07-prohibition-material-study.png` | Spread 10 | `16:9` | Split diptych comparing prohibited frosted-plastic neon clutter (left) against canonical unblurred alabaster-and-slate seam precision (right) |

---

## 5. Primary Source Index

### 5.1 Local Primary Sources Inspected

- **Blood Language Live Capture & Rendered Proofs:**
  - `/Users/tian/.gemini/antigravity/brain/752bda5b-fa41-4f34-8d55-320252516abd/scratch/blood-lang/index.html`
  - `/Users/tian/.gemini/antigravity/brain/752bda5b-fa41-4f34-8d55-320252516abd/scratch/blood-lang/Home.css`
  - `/Users/tian/.gemini/antigravity/brain/752bda5b-fa41-4f34-8d55-320252516abd/scratch/blood-lang/llms.txt`
  - `/Users/tian/.gemini/antigravity/brain/752bda5b-fa41-4f34-8d55-320252516abd/scratch/blood-lang/desktop-hero.png`
  - `/Users/tian/.gemini/antigravity/brain/752bda5b-fa41-4f34-8d55-320252516abd/scratch/blood-lang/band-2.png`
  - `/Users/tian/.gemini/antigravity/brain/752bda5b-fa41-4f34-8d55-320252516abd/scratch/blood-lang/band-3.png`
  - `/Users/tian/.gemini/antigravity/brain/752bda5b-fa41-4f34-8d55-320252516abd/scratch/blood-lang/band-4.png`
  - `/Users/tian/.gemini/antigravity/brain/752bda5b-fa41-4f34-8d55-320252516abd/scratch/blood-lang/mobile-hero.png`
- **PyroSwift Studio Canonical Brand Sources:**
  - `/Users/tian/Documents/PyroSwiftStudio/brand-visual-identity/DESIGN.md`
  - `/Users/tian/Documents/PyroSwiftStudio/brand-visual-identity/tokens/pyroswift.tokens.json`
  - `/Users/tian/Documents/PyroSwiftStudio/brand-visual-identity/tokens/pyroswift-tokens.css`
  - `/Users/tian/Documents/PyroSwiftStudio/brand-visual-identity/assets/production-rules.json`
- **Prior UI/UX Reference Explorations (v1, v2, v3):**
  - `/Users/tian/Documents/PyroSwiftStudio/brand-visual-identity/experiments/ui-ux-reference/v1/README.md`
  - `/Users/tian/Documents/PyroSwiftStudio/brand-visual-identity/experiments/ui-ux-reference/v1/PyroSwift-UI-UX-Overview.jpg`
  - `/Users/tian/Documents/PyroSwiftStudio/brand-visual-identity/experiments/ui-ux-reference/v2/RETRO.md`
  - `/Users/tian/Documents/PyroSwiftStudio/brand-visual-identity/experiments/ui-ux-reference/v2/application-studies-overview.jpg`
  - `/Users/tian/Documents/PyroSwiftStudio/brand-visual-identity/experiments/ui-ux-reference/v2/agent-studies-overview.jpg`
  - `/Users/tian/Documents/PyroSwiftStudio/brand-visual-identity/experiments/ui-ux-reference/v3/ART-DIRECTION.md`
  - `/Users/tian/Documents/PyroSwiftStudio/brand-visual-identity/experiments/ui-ux-reference/v3/VISUAL-REVIEW.md`
  - `/Users/tian/Documents/PyroSwiftStudio/brand-visual-identity/experiments/ui-ux-reference/v3/plates/01-thermal-atlas.jpg`
  - `/Users/tian/Documents/PyroSwiftStudio/brand-visual-identity/experiments/ui-ux-reference/v3/plates/02-flight-deck.jpg`
  - `/Users/tian/Documents/PyroSwiftStudio/brand-visual-identity/experiments/ui-ux-reference/v3/plates/03-paper-instrument.jpg`

### 5.2 Authoritative External Primary References

- **Blood Language Official Site & Repository:** https://blood-lang.org/ and https://github.com/anomalyco/blood
- **NASA Graphics Standards Manual (NHB 1430.2, Danne & Blackburn, 1975/1976):** https://www.nasa.gov/wp-content/uploads/2015/01/nasa_graphics_manual_nhb_1430-2_jan_1976.pdf
- **NYCTA Graphics Standards Manual (Massimo Vignelli & Bob Noorda, Unimark International, 1970):** MoMA Architecture & Design Collection / Standards Manual archival facsimile (2014).
- **Josef Müller-Brockmann, *Grid Systems in Graphic Design / Raster Systeme für die Visuele Gestaltung* (Verlag Arthur Niggli, 1981):** Primary treatise on mathematical typographic grids and asymmetric editorial proportion.
- **Dieter Rams, *Ten Principles for Good Design* (Braun, late 1970s; *Domus*, 1993):** Industrial restraint, honesty, thoroughness, and "less, but better" (*Weniger, aber besser*).
- **W3C Web Content Accessibility Guidelines (WCAG) 2.2 Recommendation:** https://www.w3.org/TR/WCAG22/
  - SC 1.4.3 Contrast (Minimum): https://www.w3.org/TR/WCAG22/#contrast-minimum
  - SC 1.4.11 Non-text Contrast: https://www.w3.org/TR/WCAG22/#non-text-contrast
  - SC 2.4.7 Focus Visible: https://www.w3.org/TR/WCAG22/#focus-visible
  - SC 2.4.11 Focus Not Obscured (Minimum): https://www.w3.org/TR/WCAG22/#focus-not-obscured-minimum
  - SC 2.4.13 Focus Appearance: https://www.w3.org/TR/WCAG22/#focus-appearance
  - SC 2.5.8 Target Size (Minimum): https://www.w3.org/TR/WCAG22/#target-size-minimum
- **W3C Design Tokens Community Group (DTCG) Format Module 2025.10:** https://www.designtokens.org/TR/2025.10/
- **Bret Victor, *Explorable Explanations* (2011):** https://worrydream.com/ExplorableExplanations/
- **Teenage Engineering Technical Guides & Hardware Manuals:** https://teenage.engineering/guides
- **Stripe Press Editorial & Typography System:** https://press.stripe.com/
