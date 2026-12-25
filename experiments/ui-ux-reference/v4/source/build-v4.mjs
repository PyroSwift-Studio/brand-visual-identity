#!/usr/bin/env node
/**
 * Build PyroSwift Studio UI/UX Design Book v4 ("Machined Thermal Precision")
 * Single-source offline HTML monograph + 10-page landscape print specification.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const v4Dir = resolve(__dirname, '..');
const repoRoot = resolve(v4Dir, '../../..');

function readText(relFromRepo) {
  return readFileSync(resolve(repoRoot, relFromRepo), 'utf8');
}

function readFontBase64(filename) {
  const buf = readFileSync(resolve(repoRoot, 'experiments/ui-ux-reference/v1/source/fonts', filename));
  return buf.toString('base64');
}

function stripXmlDecl(svg) {
  return svg
    .replace(/<\?xml[^>]*\?>\s*/g, '')
    .replace(/<!DOCTYPE[^>]*>\s*/g, '')
    .trim();
}

const tokens = JSON.parse(readText('tokens/pyroswift.tokens.json'));
const rules = JSON.parse(readText('assets/production-rules.json'));
const styles = readFileSync(resolve(__dirname, 'styles.css'), 'utf8').replace(/\u2014/g, '-');
const appJs = readFileSync(resolve(__dirname, 'app.js'), 'utf8').replace(/\u2014/g, '-');

// Load canonical production SVGs verbatim from assets/logos/
const svgs = {
  lockupLight: stripXmlDecl(readText('assets/logos/lockups/pyroswift_lockup_horizontal-nav_positive_RGB.svg')),
  lockupDark: stripXmlDecl(readText('assets/logos/lockups/pyroswift_lockup_horizontal-nav_darkvoid_RGB.svg')),
  emberMasterLight: stripXmlDecl(readText('assets/logos/symbols/pyroswift_symbol_standalone_positive_RGB.svg')),
  emberMasterDark: stripXmlDecl(readText('assets/logos/symbols/pyroswift_symbol_standalone_darkvoid_RGB.svg')),
  emberMicroLight: stripXmlDecl(readText('assets/logos/symbols/pyroswift_symbol_micro_16px-32px_RGB.svg')),
  emberMicroDark: stripXmlDecl(readText('assets/logos/symbols/pyroswift_symbol_micro_16px-32px_darkvoid_RGB.svg')),
  cobaltMasterLight: stripXmlDecl(readText('assets/logos/symbols/pyroswift_symbol_cobalt-seam_positive_RGB.svg')),
  cobaltMasterDark: stripXmlDecl(readText('assets/logos/symbols/pyroswift_symbol_cobalt-seam_darkvoid_RGB.svg')),
  cobaltMicroLight: stripXmlDecl(readText('assets/logos/symbols/pyroswift_symbol_cobalt-seam_micro_16px-32px_RGB.svg')),
  cobaltMicroDark: stripXmlDecl(readText('assets/logos/symbols/pyroswift_symbol_cobalt-seam_micro_16px-32px_darkvoid_RGB.svg'))
};

// Build embedded OFL @font-face CSS (zero external network calls)
const fontCss = `
@font-face {
  font-family: "Space Grotesk";
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url(data:font/woff2;base64,${readFontBase64('SpaceGrotesk-Regular.woff2')}) format("woff2");
}
@font-face {
  font-family: "Space Grotesk";
  font-style: normal;
  font-weight: 700;
  font-display: swap;
  src: url(data:font/woff2;base64,${readFontBase64('SpaceGrotesk-Bold.woff2')}) format("woff2");
}
@font-face {
  font-family: "Inter";
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url(data:font/woff2;base64,${readFontBase64('Inter-Regular.woff2')}) format("woff2");
}
@font-face {
  font-family: "Inter";
  font-style: normal;
  font-weight: 600;
  font-display: swap;
  src: url(data:font/woff2;base64,${readFontBase64('Inter-SemiBold.woff2')}) format("woff2");
}
@font-face {
  font-family: "JetBrains Mono";
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url(data:font/woff2;base64,${readFontBase64('JetBrainsMono-Regular.woff2')}) format("woff2");
}
`;

const chapters = [
  { id: 'spread-01', num: '01', title: 'Cover & Manifesto', pol: 'Alabaster' },
  { id: 'spread-02', num: '02', title: 'Dual-Temperature Causal Grammar', pol: 'Obsidian' },
  { id: 'spread-03', num: '03', title: 'Three Polarities, One Shell', pol: 'Tri-Split' },
  { id: 'spread-04', num: '04', title: 'Mark Hierarchy & Optical Floors', pol: 'Alabaster' },
  { id: 'spread-05', num: '05', title: 'Typography, Measure & Geometry', pol: 'Alabaster' },
  { id: 'spread-06', num: '06', title: 'Functional Art I: System Relief', pol: 'Obsidian' },
  { id: 'spread-07', num: '07', title: 'Functional Art II: Causal Handoff', pol: 'Obsidian' },
  { id: 'spread-08', num: '08', title: 'Functional Art III: Paper Inset', pol: 'Alabaster' },
  { id: 'spread-09', num: '09', title: 'Motion, Focus & Resilience Bench', pol: 'Obsidian' },
  { id: 'spread-10', num: '10', title: 'Prohibition Plates & Self-Audit', pol: 'Alabaster' }
];

const embeddedPayload = JSON.stringify({
  version: tokens.$description,
  optical: rules.optical,
  svgs: {
    emberMasterLight: svgs.emberMasterLight,
    emberMasterDark: svgs.emberMasterDark,
    emberMicroLight: svgs.emberMicroLight,
    emberMicroDark: svgs.emberMicroDark,
    cobaltMasterLight: svgs.cobaltMasterLight,
    cobaltMasterDark: svgs.cobaltMasterDark,
    cobaltMicroLight: svgs.cobaltMicroLight,
    cobaltMicroDark: svgs.cobaltMicroDark
  }
});

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>PyroSwift Studio UI/UX Design Book v4 (Machined Thermal Precision)</title>
  <meta name="description" content="Interactive UI/UX Design Book and landscape standards monograph for PyroSwift Studio Brand Identity v2.2.0.">
  <style>${fontCss}\n${styles}</style>
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to monograph content</a>

  <header class="book-header" aria-label="Monograph utility controls">
    <div class="book-header-inner">
      <a class="header-brand" href="#spread-01">
        <span aria-hidden="true">${svgs.emberMicroDark}</span>
        <span>PyroSwift UI Design Book</span>
        <span class="header-edition">v4.0 / Brand v2.2.0</span>
      </a>
      <div class="header-controls">
        <div class="polarity-group" role="group" aria-label="Preview polarity mode">
          <button type="button" class="hdr-btn" data-set-polarity="authored" aria-pressed="true">Spreads</button>
          <button type="button" class="hdr-btn" data-set-polarity="alabaster" aria-pressed="false">Alabaster</button>
          <button type="button" class="hdr-btn" data-set-polarity="obsidian" aria-pressed="false">Obsidian</button>
          <button type="button" class="hdr-btn" data-set-polarity="void" aria-pressed="false">Void</button>
        </div>
        <button type="button" class="hdr-btn hdr-outline-btn" id="toggle-reduced-motion" aria-pressed="false">Calm Motion</button>
        <button type="button" class="hdr-btn hdr-outline-btn" id="toggle-drawer" aria-expanded="false" aria-controls="chapter-drawer">Index (10)</button>
      </div>
    </div>
    <nav id="chapter-drawer" class="chapter-drawer" aria-label="Chapter index" hidden>
      <div class="chapter-drawer-inner">
        ${chapters.map(c => `<a class="drawer-link" href="#${c.id}"><span class="drawer-num">${c.num}</span><span>${c.title}</span></a>`).join('\n        ')}
      </div>
      <div style="max-width:var(--max-w);margin:0 auto;padding:0 var(--gutter) 16px;display:flex;flex-wrap:wrap;gap:8px;align-items:center" role="group" aria-label="Mobile polarity selector">
        <span class="mono" style="font-size:0.74rem;color:var(--ps-obsidian-250);margin-right:4px">Polarity:</span>
        <button type="button" class="hdr-btn hdr-outline-btn" data-set-polarity="authored" aria-pressed="true">Spreads</button>
        <button type="button" class="hdr-btn hdr-outline-btn" data-set-polarity="alabaster" aria-pressed="false">Alabaster</button>
        <button type="button" class="hdr-btn hdr-outline-btn" data-set-polarity="obsidian" aria-pressed="false">Obsidian</button>
        <button type="button" class="hdr-btn hdr-outline-btn" data-set-polarity="void" aria-pressed="false">Void</button>
      </div>
    </nav>
    <p id="header-announce" class="sr-only" aria-live="polite"></p>
  </header>

  <main id="main-content">
    <!-- ===================================================================
         SPREAD 01: Asymmetric Monumental Cover (5/7 Full-Bleed Split)
         =================================================================== -->
    <section id="spread-01" class="spread spread-01" data-polarity="alabaster" aria-labelledby="s01-heading">
      <div class="spread-inner">
        <div class="folio-bar">
          <span><span class="folio-num">01 / 10</span> PYROSWIFT STUDIO MONOGRAPH</span>
          <span>DIAL: ENERGY 3 / RHYTHM 3 / MOTION 2</span>
          <span>MODE 01: DESIGN ALABASTER (#F7F6F4)</span>
        </div>

        <div class="cover-grid">
          <div>
            <div class="cover-mark-wrap">
              <div class="cover-lockup" aria-label="PyroSwift Studio canonical horizontal mark">${svgs.lockupLight}</div>
              <span class="mono" style="font-size:0.74rem;color:var(--ink-2)">EDITION 04 / DEC 2026</span>
            </div>

            <h1 id="s01-heading" class="cover-title">Machined Thermal Precision</h1>
            <p class="cover-scope">
              Working UI/UX Design Book for PyroSwift Studio Brand Identity v2.2.0. Every interactive apparatus in this document runs locally on deterministic fixtures and canonical W3C DTCG tokens.
            </p>

            <div class="cover-meta-row">
              <div>
                <span class="cover-meta-label">Primary Signal</span>
                <span class="cover-meta-val" style="color:var(--ember-text)">Ember (Actuation)</span>
              </div>
              <div>
                <span class="cover-meta-label">Secondary Signal</span>
                <span class="cover-meta-val" style="color:var(--cobalt-text)">Cobalt (Evidence)</span>
              </div>
              <div>
                <span class="cover-meta-label">Radius Ladder</span>
                <span class="cover-meta-val">0px / 2px / 4px</span>
              </div>
            </div>

            <ol class="index-ledger" aria-label="Monograph spreads">
              ${chapters.slice(1).map(c => `<li><a href="#${c.id}"><span class="ledger-key">${c.num}</span><span>${c.title}</span><span class="ledger-polarity">${c.pol}</span></a></li>`).join('\n              ')}
            </ol>
            <p class="ledger-hint no-print">Keyboard shortcut: press keys 1 through 0 to jump directly to spreads 01 through 10.</p>
          </div>

          <div class="cover-plate-col">
            <figure class="plate-frame">
              <img src="plates/01-monolith-seam-cover.jpg" width="1344" height="756" fetchpriority="high" alt="Two folded matte charcoal-graphite slate slabs resting on warm honed alabaster limestone, separated by one straight recessed matte Ember seam and a quiet upper Cobalt edge.">
              <figcaption class="plate-caption">
                <span>Plate 01: Monolith &amp; Seam (0px architectural cut)</span>
                <span class="mono">Honed Alabaster / Basalt / 2px Matte Ember</span>
              </figcaption>
            </figure>

            <div class="cover-thesis-grid">
              <div class="thesis-box seam-left-ember">
                <h3>Ember owns human will</h3>
                <p>Use Ember strictly for what the person chooses, triggers, focuses, or commits. Keep it off passive telemetry and decorative borders.</p>
              </div>
              <div class="thesis-box seam-left-cobalt">
                <h3>Cobalt owns measured truth</h3>
                <p>Use Cobalt Flame for verified observations, calibration marks, and bounded anomalies. Never let it masquerade as generic info cyan.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===================================================================
         SPREAD 02: Dual-Temperature Causal Grammar (260px Rail + Right Stage)
         =================================================================== -->
    <section id="spread-02" class="spread" data-polarity="obsidian" aria-labelledby="s02-heading">
      <div class="spread-inner">
        <div class="folio-bar">
          <span><span class="folio-num">02 / 10</span> DUAL-TEMPERATURE CAUSAL GRAMMAR</span>
          <span>SOURCE: assets/production-rules.json</span>
          <span>MODE 02: TECH OBSIDIAN (#111317)</span>
        </div>

        <div class="rail-stage-grid">
          <aside class="concept-rail">
            <h2 id="s02-heading">Two temperatures, zero ambiguity</h2>
            <p>
              Neutral matte surfaces carry at least 80% of every screen. Structural graphite and slate planes hold roughly 15%. Ember and Cobalt Flame share a strict combined ceiling of 5%.
            </p>
            <p>
              On routine surfaces, one temperature leads. Place Ember and Cobalt on the same screen only when separating two explicit causal roles, separated by neutral space so the two hues never collide at 1.27:1 adjacent contrast.
            </p>
            <div class="seam-left-cobalt">
              <p class="mono" style="font-size:0.78rem;color:var(--cobalt-text)">Test the boundary</p>
              <p style="font-size:0.86rem;color:var(--ink-2)">Push the two sliders past 5.0% combined or equalize them to see the production gate fire.</p>
            </div>
          </aside>

          <div class="dual-sim-stage">
            <div class="tab-strip" role="tablist" aria-label="Surface context selector">
              <button type="button" class="tab-btn" role="tab" data-sim-context="design" aria-selected="false">01 Design Editorial</button>
              <button type="button" class="tab-btn cobalt-tab" role="tab" data-sim-context="tech" aria-selected="true">02 Tech Instrument</button>
              <button type="button" class="tab-btn" role="tab" data-sim-context="gaming" aria-selected="false">03 Gaming World</button>
            </div>

            <div class="sim-controls-row">
              <div class="slider-card">
                <div class="slider-head">
                  <label for="sim-ember-slider" style="color:var(--ember-text)">Ember surface share (Actuation)</label>
                  <span id="sim-ember-val" class="mono">1.4%</span>
                </div>
                <input id="sim-ember-slider" type="range" min="0" max="6" step="0.2" value="1.4">
              </div>

              <div class="slider-card">
                <div class="slider-head">
                  <label for="sim-cobalt-slider" style="color:var(--cobalt-text)">Cobalt surface share (Evidence)</label>
                  <span id="sim-cobalt-val" class="mono">2.6%</span>
                </div>
                <input id="sim-cobalt-slider" class="cobalt-range" type="range" min="0" max="6" step="0.2" value="2.6">
              </div>
            </div>

            <div class="proportion-meter-wrap">
              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px">
                <span id="sim-gate-verdict" class="status-tag status-ok" aria-live="polite">[OK] WITHIN 80 / 15 / &lt;=5% GATE</span>
                <span id="sim-wcag-readout" class="mono" style="font-size:0.76rem;color:var(--ink-2)"></span>
              </div>

              <div class="proportion-bar" aria-hidden="true">
                <div id="prop-neutral" class="prop-neutral" style="width:80.8%"></div>
                <div id="prop-structure" class="prop-structure" style="width:15%"></div>
                <div id="prop-ember" class="prop-ember" style="width:1.8%"></div>
                <div id="prop-cobalt" class="prop-cobalt" style="width:2.4%"></div>
              </div>

              <div class="proportion-legend">
                <span id="legend-neutral">Neutral 80.8%</span>
                <span>Structure 15.0%</span>
                <span id="legend-thermal">Combined Thermal 4.2% (cap 5.0%)</span>
              </div>
              <p id="sim-rule-note" style="margin-top:10px;font-size:0.9rem;color:var(--ink-2)"></p>
            </div>

            <div id="sim-preview-surface" class="sim-preview-surface">
              <div>
                <p class="mono" style="font-size:0.74rem;opacity:0.8">LIVE POLARITY SPECIMEN</p>
                <p style="font-weight:600;margin-top:4px">Calibration drift detected on Channel 04 (+0.3 C)</p>
              </div>
              <button type="button" class="btn btn-ember" id="sim-reset-btn">Reset to 1.4 / 2.6%</button>
            </div>

            <div>
              <p class="mono" style="font-size:0.76rem;color:var(--ink-2);margin-bottom:8px">ORTHOGONAL SYSTEM STATUSES (ALWAYS PAIRED WITH SYMBOL + LABEL, WITH PRINT CMYK TARGETS)</p>
              <div class="status-ortho-grid">
                <div class="status-cell">
                  <span class="status-tag status-ok">[OK] Nominal</span>
                  <span class="mono" style="font-size:0.74rem;color:var(--ink-2)">#1F9D6B | CMYK 80/0/65/10</span>
                </div>
                <div class="status-cell">
                  <span class="status-tag status-info">[i] System Info</span>
                  <span class="mono" style="font-size:0.74rem;color:var(--ink-2)">#28B5E1 | CMYK 74/10/0/0</span>
                </div>
                <div class="status-cell">
                  <span class="status-tag status-warn">[!] Warning</span>
                  <span class="mono" style="font-size:0.74rem;color:var(--ink-2)">#E5A91A | CMYK 0/28/94/0</span>
                </div>
                <div class="status-cell">
                  <span class="status-tag status-err">[X] Destructive</span>
                  <span class="mono" style="font-size:0.74rem;color:var(--ink-2)">#E12D53 | CMYK 0/92/54/0</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===================================================================
         SPREAD 03: Three Polarities, One Shell (Full-Bleed Triptych + Crosswalk)
         =================================================================== -->
    <section id="spread-03" class="spread" data-polarity="alabaster" aria-labelledby="s03-heading">
      <div class="spread-inner">
        <div class="folio-bar">
          <span><span class="folio-num">03 / 10</span> THREE POLARITIES, ONE ARCHITECTURAL SHELL</span>
          <span>W3C DTCG 2025.10 / tokens/pyroswift.tokens.json</span>
          <span>SIMULTANEOUS TRI-POLARITY PROOF</span>
        </div>

        <div class="spread-03-head">
          <h2 id="s03-heading" class="spread-title">Same component, three calibrated grounds</h2>
          <p class="spread-lead">
            PyroSwift spans daylight editorial work, dark engineering instruments, and anti-halation game worlds. Select any semantic token below to highlight its exact role and live WCAG contrast across all three polarities.
          </p>
        </div>

        <figure class="plate-frame" style="margin-bottom:20px">
          <img src="plates/02-tri-polarity-materials.jpg" width="1344" height="756" decoding="async" alt="Overhead studio photograph of three architectural tiles side by side: honed warm alabaster travertine with an Ember groove, dark anodized aluminum slate with a Cobalt channel, and matte carbon basalt obsidian with an Ember edge.">
          <figcaption class="plate-caption">
            <span>Plate 02: Physical Material Triptych (Alabaster Stone / Anodized Slate / Carbon Basalt)</span>
            <span class="mono">#F7F6F4 | #111317 | #08090C</span>
          </figcaption>
        </figure>

        <div class="tri-grid">
          <div class="tri-col" data-fixed-polarity="alabaster" data-tri-role="canvas">
            <div class="tri-col-head">
              <strong class="mono" style="font-size:0.8rem">01 / DESIGN ALABASTER</strong>
              <span class="mono" style="font-size:0.74rem;color:var(--ink-2)">#F7F6F4</span>
            </div>
            <div class="tri-elevated" data-tri-role="elevated">
              <strong data-tri-role="text-primary">Editorial proof queue</strong>
              <p style="font-size:0.86rem;color:var(--ink-2)" data-tri-role="text-secondary">Two print plates ready for press check on cotton rag stock.</p>
              <div class="mono" style="font-size:0.8rem;color:var(--cobalt-text)" data-tri-role="signal-cobalt">Measured: 300 DPI / deltaE 0.8</div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px" aria-label="Static token specimen chips">
                <span class="specimen-chip specimen-chip-ember" data-tri-role="signal-ember">CTA: Approve plate</span>
                <span class="specimen-chip" data-tri-role="border-control">Border: Inspect</span>
              </div>
            </div>
          </div>

          <div class="tri-col" data-fixed-polarity="obsidian" data-tri-role="canvas">
            <div class="tri-col-head">
              <strong class="mono" style="font-size:0.8rem">02 / TECH OBSIDIAN</strong>
              <span class="mono" style="font-size:0.74rem;color:var(--ink-2)">#111317</span>
            </div>
            <div class="tri-elevated" data-tri-role="elevated">
              <strong data-tri-role="text-primary">Build runner telemetry</strong>
              <p style="font-size:0.86rem;color:var(--ink-2)" data-tri-role="text-secondary">Incremental cache reused 142 modules; 1 test target pending.</p>
              <div class="mono" style="font-size:0.8rem;color:var(--cobalt-text)" data-tri-role="signal-cobalt">Measured: 24 ms / 0 regressions</div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px" aria-label="Static token specimen chips">
                <span class="specimen-chip specimen-chip-ember" data-tri-role="signal-ember">CTA: Run target</span>
                <span class="specimen-chip" data-tri-role="border-control">Border: Logs</span>
              </div>
            </div>
          </div>

          <div class="tri-col" data-fixed-polarity="void" data-tri-role="canvas">
            <div class="tri-col-head">
              <strong class="mono" style="font-size:0.8rem">03 / GAMING DEEP VOID</strong>
              <span class="mono" style="font-size:0.74rem;color:var(--ink-2)">#08090C</span>
            </div>
            <div class="tri-elevated" data-tri-role="elevated">
              <strong data-tri-role="text-primary">Sector 09 wayfinder</strong>
              <p style="font-size:0.86rem;color:var(--ink-2)" data-tri-role="text-secondary">Ember route stays readable on OLED without halation bloom.</p>
              <div class="mono" style="font-size:0.8rem;color:var(--cobalt-text)" data-tri-role="signal-cobalt">Anomaly: 120 m north chamber</div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px" aria-label="Static token specimen chips">
                <span class="specimen-chip specimen-chip-ember" data-tri-role="signal-ember">CTA: Set waypoint</span>
                <span class="specimen-chip" data-tri-role="border-control">Border: Map</span>
              </div>
            </div>
          </div>
        </div>

        <div class="panel crosswalk-strip">
          <div>
            <p class="mono" style="font-size:0.76rem;color:var(--ink-2);margin-bottom:10px">INSPECT SEMANTIC ROLE ACROSS ALL THREE POLARITIES</p>
            <div class="token-btn-list" role="group" aria-label="Semantic tokens">
              <button type="button" class="token-chip-btn" data-token-key="surface.canvas" aria-pressed="false">surface.canvas</button>
              <button type="button" class="token-chip-btn" data-token-key="surface.elevated" aria-pressed="false">surface.elevated</button>
              <button type="button" class="token-chip-btn" data-token-key="text.primary" aria-pressed="false">text.primary</button>
              <button type="button" class="token-chip-btn" data-token-key="text.secondary" aria-pressed="false">text.secondary</button>
              <button type="button" class="token-chip-btn" data-token-key="border.control" aria-pressed="false">border.control</button>
              <button type="button" class="token-chip-btn" data-token-key="signal.ember" aria-pressed="false">signal.ember</button>
              <button type="button" class="token-chip-btn" data-token-key="signal.cobalt" aria-pressed="true">signal.cobalt</button>
            </div>
            <div style="margin-top:14px;display:flex;flex-wrap:wrap;align-items:center;gap:12px">
              <button type="button" class="btn btn-ember" id="copy-token-btn">Copy CSS token</button>
              <span id="copy-token-status" class="live-region" aria-live="polite"></span>
            </div>
          </div>

          <div>
            <p id="crosswalk-role-desc" class="mono" style="font-size:0.8rem;margin-bottom:8px;color:var(--ink)"></p>
            <table class="crosswalk-table">
              <thead>
                <tr><th>Mode</th><th>Hex</th><th>Computed WCAG 2.2</th><th>Gate</th></tr>
              </thead>
              <tbody id="crosswalk-tbody"></tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    <!-- ===================================================================
         SPREAD 04: Mark Hierarchy, Optical Floors & Clearance (NASA Blueprint)
         =================================================================== -->
    <section id="spread-04" class="spread" data-polarity="alabaster" aria-labelledby="s04-heading">
      <div class="spread-inner">
        <div class="folio-bar">
          <span><span class="folio-num">04 / 10</span> MARK HIERARCHY, OPTICAL FLOORS &amp; CLEARANCE</span>
          <span>LINEAGE: NASA NHB 1430.2 / NYCTA 1970</span>
          <span>CANONICAL PRODUCTION SVGs ONLY</span>
        </div>

        <div style="margin-bottom:20px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:16px">
          <h2 id="s04-heading" class="spread-title">Geometry swaps before pixels collapse</h2>
          <p class="spread-lead">
            Never shrink the 18-facet master swift below 32px. At 16px to 31px, software must switch to the 6-plane optical micro cut. Never display Ember and Cobalt marks side by side as competing headers.
          </p>
        </div>

        <div class="optical-panoramic" aria-label="Canonical mark scale progression">
          <div class="optical-step">
            <div style="width:16px;height:16px" aria-hidden="true">${svgs.emberMicroLight}</div>
            <span class="mono" style="font-size:0.74rem">16px · Micro (6p)</span>
          </div>
          <div class="optical-step">
            <div style="width:24px;height:24px" aria-hidden="true">${svgs.emberMicroLight}</div>
            <span class="mono" style="font-size:0.74rem">24px · Micro (6p)</span>
          </div>
          <div class="optical-step">
            <div style="width:32px;height:32px" aria-hidden="true">${svgs.emberMasterLight}</div>
            <span class="mono" style="font-size:0.74rem">32px · Master (18f)</span>
          </div>
          <div class="optical-step">
            <div style="width:48px;height:48px" aria-hidden="true">${svgs.emberMasterLight}</div>
            <span class="mono" style="font-size:0.74rem">48px · Master (18f)</span>
          </div>
          <div class="optical-step">
            <div style="width:48px;height:48px" aria-hidden="true">${svgs.cobaltMasterLight}</div>
            <span class="mono" style="font-size:0.74rem;color:var(--cobalt-text)">48px · Cobalt Seam</span>
          </div>
          <div class="optical-step">
            <div style="width:24px;height:24px" aria-hidden="true">${svgs.cobaltMicroLight}</div>
            <span class="mono" style="font-size:0.74rem;color:var(--cobalt-text)">24px · Cobalt Micro</span>
          </div>
        </div>

        <div class="optical-bench">
          <div class="panel">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px">
              <div style="display:flex;gap:8px" role="group" aria-label="Mark thermal register">
                <button type="button" class="btn" data-mark-register="ember" aria-pressed="true">Ember Master</button>
                <button type="button" class="btn" data-mark-register="cobalt" aria-pressed="false">Cobalt Thermal Seam</button>
              </div>
              <span id="optical-verdict" class="status-tag status-ok" aria-live="polite"></span>
            </div>

            <div class="slider-head">
              <label for="optical-size-slider">Rendered mark size (slide from 32px to 31px to trigger automatic micro swap)</label>
              <span id="optical-size-readout" class="mono">48px</span>
            </div>
            <input id="optical-size-slider" type="range" min="12" max="128" step="1" value="48">

            <div class="loupe-stage">
              <div class="loupe-box">
                <div id="optical-actual-wrap" aria-label="Actual rendered pixel size preview"></div>
                <span class="mono" style="font-size:0.74rem;color:var(--ink-2)">1x Light Surface</span>
              </div>
              <div class="loupe-box loupe-magnified">
                <div id="optical-loupe-wrap" aria-label="Magnified dark-void optical inspection loupe"></div>
                <span class="mono" style="font-size:0.74rem;color:#BAC2D0">2x Dark Void Loupe</span>
              </div>
            </div>
          </div>

          <div class="panel">
            <h3 style="margin-bottom:10px">Production Optical Floors &amp; Avatar Safe Boxes</h3>
            <table class="spec-table">
              <thead>
                <tr><th>Asset / Context</th><th>Digital Min</th><th>Print Min / Box</th></tr>
              </thead>
              <tbody>
                <tr><td>Micro symbol (6 planes)</td><td class="mono">16px to 31px</td><td class="mono">Digital only</td></tr>
                <tr><td>Standalone master (18 facets)</td><td class="mono">32px</td><td class="mono">8 mm</td></tr>
                <tr><td>Nav horizontal lockup</td><td class="mono">160px wide</td><td class="mono">38 mm</td></tr>
                <tr><td>Primary horizontal lockup</td><td class="mono">240px wide</td><td class="mono">55 mm</td></tr>
                <tr><td>Circle avatar crop</td><td class="mono">0.58h</td><td class="mono">0.38 safe radius</td></tr>
                <tr><td>GitHub square avatar</td><td class="mono">0.66h</td><td class="mono">0.72 safe box</td></tr>
                <tr><td>App icon container</td><td class="mono">0.68h</td><td class="mono">0.75 safe box</td></tr>
              </tbody>
            </table>
            <p style="margin-top:12px;font-size:0.86rem;color:var(--ink-2)">
              All coordinates reference visible polygon bounds <code>[21, 21, 740, 804]</code> exclusive of seam strokes (<code>assets/production-rules.json</code>).
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- ===================================================================
         SPREAD 05: Typography, Measure & Spatial Geometry (65/35 Magazine)
         =================================================================== -->
    <section id="spread-05" class="spread" data-polarity="alabaster" aria-labelledby="s05-heading">
      <div class="spread-inner">
        <div class="folio-bar">
          <span><span class="folio-num">05 / 10</span> TYPOGRAPHY, MEASURE &amp; SPATIAL GEOMETRY</span>
          <span>OFL EMBEDDED: SPACE GROTESK / INTER / JETBRAINS MONO</span>
          <span>8px STRUCTURAL GRID + 0/2/4px RADIUS</span>
        </div>

        <div class="editorial-65-35">
          <div>
            <h2 id="s05-heading" class="spread-title" style="margin-bottom:14px">Type carries structure without ornament</h2>
            <p class="spread-lead" style="margin-bottom:20px">
              Space Grotesk echoes the faceted swift silhouette in sentence-case headlines. Inter anchors long-form reading at 16px / 1.6 inside a 60 to 68 character measure. JetBrains Mono is restricted strictly to tabular telemetry, token paths, and diffs.
            </p>

            <div id="type-specimen-box" class="type-specimen-box">
              <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:14px">
                <div style="display:flex;flex-wrap:wrap;gap:8px">
                  <button type="button" class="btn" id="toggle-8px-grid" aria-pressed="false">8px Grid Overlay</button>
                  <button type="button" class="btn" id="toggle-tnum" aria-pressed="true">Tabular Numerals: ON</button>
                </div>
                <span id="measure-readout" class="mono" style="font-size:0.78rem;color:var(--cobalt-text)"></span>
              </div>

              <div class="slider-head">
                <label for="measure-slider">Simulate reading column width</label>
                <span class="mono" style="font-size:0.76rem;color:var(--ink-2)">320px to 720px</span>
              </div>
              <input id="measure-slider" class="cobalt-range" type="range" min="320" max="720" step="8" value="544">

              <div id="measure-frame" class="measure-frame">
                <p class="type-display-sample">Complex form, made intelligible.</p>
                <p class="type-body-sample">
                  Good typography removes friction before a user notices the font. Keep prose inside 60 to 68 characters on desktop so the eye lands cleanly on each return sweep, and refuse wide-tracked uppercase eyebrows that repeat the headline below them.
                </p>
              </div>

              <div id="tnum-demo" class="tnum-demo">
                <div class="tnum-row" style="color:#BAC2D0;font-size:0.74rem">
                  <span>CALIBRATION CHANNEL</span><span>READING</span><span>DELTA</span>
                </div>
                <div class="tnum-row"><span>Probe A (Alabaster plinth)</span><span>22.01 C</span><span style="color:#9BC5FF">+0.01</span></div>
                <div class="tnum-row"><span>Probe B (Slate chassis)</span><span>21.88 C</span><span style="color:#9BC5FF">-0.12</span></div>
                <div class="tnum-row"><span>Probe C (Thermal seam)</span><span>22.30 C</span><span style="color:#FF5E2B">+0.30</span></div>
              </div>
            </div>
          </div>

          <aside style="display:flex;flex-direction:column;gap:18px">
            <figure class="plate-frame">
              <img src="plates/03-folded-paper-grid-relief.jpg" width="1152" height="864" decoding="async" alt="Folded heavyweight warm alabaster cotton paper in shallow architectural grid relief holding three matte graphite corner-gauge cubes progressing from 0px sharp miter to 2px bevel to a 4px Ember chamfer.">
              <figcaption class="plate-caption">
                <span>Plate 03: Folded Paper Grid &amp; Corner Gauge</span>
                <span class="mono">0 / 2 / 4px</span>
              </figcaption>
            </figure>

            <div class="panel">
              <h3 style="margin-bottom:6px">Radius signals interactivity</h3>
              <p style="font-size:0.86rem;color:var(--ink-2)">Never round every box into a pill. Click each step to inspect its exact role:</p>
              <div class="radius-staircase" role="group" aria-label="Corner radius ladder">
                <button type="button" class="radius-card" style="border-radius:0px" data-radius-pick="0" data-radius-note="0px Architectural: Full-bleed photography, monograph plates, and outer viewport frames." aria-pressed="false">
                  <strong class="mono">0px</strong>
                  <span style="font-size:0.76rem;color:var(--ink-2)">Frames</span>
                </button>
                <button type="button" class="radius-card" style="border-radius:2px" data-radius-pick="2" data-radius-note="2px Precision Panel: Inspector drawers, evidence insets, and telemetry containers." aria-pressed="false">
                  <strong class="mono">2px</strong>
                  <span style="font-size:0.76rem;color:var(--ink-2)">Panels</span>
                </button>
                <button type="button" class="radius-card" style="border-radius:4px" data-radius-pick="4" data-radius-note="4px Tactile Control: Buttons, inputs, toggles, and focusable triggers." aria-pressed="true">
                  <strong class="mono" style="color:var(--ember-text)">4px</strong>
                  <span style="font-size:0.76rem;color:var(--ink-2)">Controls</span>
                </button>
              </div>
              <p id="radius-live-note" class="live-region" style="margin-top:10px" aria-live="polite">4px Tactile Control: Buttons, inputs, toggles, and focusable triggers.</p>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <!-- ===================================================================
         SPREAD 06: Functional Art I: System Relief (2-Tier Horizontal Split)
         =================================================================== -->
    <section id="spread-06" class="spread" data-polarity="obsidian" aria-labelledby="s06-heading">
      <div class="spread-inner">
        <div class="folio-bar">
          <span><span class="folio-num">06 / 10</span> FUNCTIONAL ART I: MACHINED SYSTEM RELIEF</span>
          <span>PATTERN: TECH INSTRUMENT (NUKE MODEL)</span>
          <span>100% DETERMINISTIC VECTOR + TABLE PARITY</span>
        </div>

        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:16px;margin-bottom:20px">
          <div>
            <h2 id="s06-heading" class="spread-title">Make invisible contention tangible</h2>
            <p class="spread-lead" style="margin-top:8px">
              Shallow stepped strata bind visual queue depth directly to plain-text process facts. Cobalt marks measured load; missing samples open an honest gap; one Ember seam isolates the single verified operator action.
            </p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            <button type="button" class="btn" id="toggle-relief-mono" aria-pressed="false">Monochrome Check</button>
          </div>
        </div>

        <div class="tab-strip" role="tablist" aria-label="System relief fixture selector">
          <button type="button" class="tab-btn cobalt-tab" role="tab" data-relief-fixture="nominal" aria-selected="false">Nominal (14% load)</button>
          <button type="button" class="tab-btn" role="tab" data-relief-fixture="contention" aria-selected="true">Shader Contention (PID 4812)</button>
          <button type="button" class="tab-btn cobalt-tab" role="tab" data-relief-fixture="drop" aria-selected="false">Telemetry Drop (Unknown Gap)</button>
        </div>

        <div class="relief-stage-top">
          <div id="relief-canvas-panel" class="relief-canvas-panel">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px">
              <p id="relief-summary" style="font-size:0.9rem;color:var(--ink)" aria-live="polite"></p>
            </div>

            <svg id="relief-svg" class="relief-svg" viewBox="0 0 600 240" role="img" aria-label="Deterministic stepped system relief matching the table rows below"></svg>

            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px">
              <div class="stratum-btn-row" role="group" aria-label="Inspect process stratum">
                <button type="button" class="btn" data-select-stratum="0" aria-pressed="false">PID 2841</button>
                <button type="button" class="btn" data-select-stratum="1" aria-pressed="false">PID 2110</button>
                <button type="button" class="btn" data-select-stratum="2" aria-pressed="true">PID 4812</button>
              </div>
              <button type="button" class="btn btn-ember" id="relief-action-btn">Pause background indexer (PID 4812)</button>
            </div>

            <div id="relief-confirm-box" class="panel" style="border-left:3px solid var(--ember-seam)" hidden>
              <p style="font-size:0.88rem;margin-bottom:10px">Confirm action: Pause PID 4812 (Asset indexer)? Active compiles finish safely; no files are deleted.</p>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="btn btn-ember" id="relief-confirm-yes">Confirm pause</button>
                <button type="button" class="btn" id="relief-confirm-cancel">Cancel</button>
              </div>
            </div>
          </div>

          <figure class="plate-frame">
            <img src="plates/04-machined-system-relief.jpg" width="1344" height="756" decoding="async" alt="CNC-machined dark slate 2.5D architectural relief sculpture with three matte Cobalt calibration channels converging on one elevated block marked by a single matte Ember seam.">
            <figcaption class="plate-caption">
              <span>Plate 04: Physical Sculptural Precedent</span>
              <span class="mono">Zero flames / Zero HUD noise</span>
            </figcaption>
          </figure>
        </div>

        <div class="drawer-table-wrap">
          <table class="drawer-table">
            <thead>
              <tr><th>Process</th><th>PID</th><th>Queue Load</th><th>Wait</th><th>Observed State</th></tr>
            </thead>
            <tbody id="relief-tbody"></tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- ===================================================================
         SPREAD 07: Functional Art II: Causal Handoff (Rail + 55/45 Split)
         =================================================================== -->
    <section id="spread-07" class="spread" data-polarity="obsidian" aria-labelledby="s07-heading">
      <div class="spread-inner">
        <div class="folio-bar">
          <span><span class="folio-num">07 / 10</span> FUNCTIONAL ART II: CAUSAL HANDOFF &amp; UNKNOWN STATES</span>
          <span>PATTERN: AGENT WORKBENCH (RELAY MODEL)</span>
          <span>LAW: REQUESTED DOES NOT MEAN COMPLETED</span>
        </div>

        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:16px">
          <h2 id="s07-heading" class="spread-title">Never allow Apply on an unknown test</h2>
          <p class="spread-lead">
            When an automated check exits mid-run, the outcome is neither pass nor fail. Keep prior passing evidence visually isolated as stale, hold the gap open on the stage rail, and lock destructive or write actions until verification finishes.
          </p>
        </div>

        <div class="tab-strip" role="tablist" aria-label="Causal recovery state steps" style="margin-top:18px">
          <button type="button" class="tab-btn" role="tab" data-relay-step="0" aria-selected="false">1. Patch Staged</button>
          <button type="button" class="tab-btn" role="tab" data-relay-step="1" aria-selected="true">2. Interrupted (Unknown)</button>
          <button type="button" class="tab-btn" role="tab" data-relay-step="2" aria-selected="false">3. Re-run Requested</button>
          <button type="button" class="tab-btn cobalt-tab" role="tab" data-relay-step="3" aria-selected="false">4. Verified Pass</button>
        </div>

        <div id="relay-stage-rail" class="stage-rail" aria-live="polite"></div>

        <div class="relay-55-45">
          <div class="panel" style="display:flex;flex-direction:column;gap:14px">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <strong class="mono" style="font-size:0.84rem">Session: fix/cache-key | src/cache.ts</strong>
              <span class="mono" style="font-size:0.76rem;color:var(--cobalt-text)">Single deterministic diff</span>
            </div>
            <pre class="code-diff"><code>  export function buildCacheKey(id: string, locale: string) {
<span class="diff-del">-   return key(id);</span>
<span class="diff-add">+   return key(id, locale);</span>
  }</code></pre>
            <pre id="relay-log" class="code-diff" style="color:var(--ink-2)"></pre>
            <p id="relay-reason" style="font-size:0.88rem;color:var(--ink)" aria-live="polite"></p>
            <div style="display:flex;gap:10px;flex-wrap:wrap">
              <button type="button" class="btn btn-ember" id="relay-apply-btn" disabled>Apply patch to cache.ts</button>
              <button type="button" class="btn" id="relay-sim-pass-btn">Simulate verified pass</button>
            </div>
          </div>

          <div>
            <div class="stale-card">
              <p class="mono" style="font-size:0.74rem;color:var(--cobalt-text);margin-bottom:4px">PRIOR COMPLETED RUN (STALE EVIDENCE)</p>
              <p style="font-size:0.9rem;font-weight:600">3 passed, 0 failed in 24 ms (before locale edit)</p>
              <p style="font-size:0.82rem;color:var(--ink-2);margin-top:4px">Preserved for provenance only. Does not certify the current staged diff.</p>
            </div>

            <figure class="plate-frame">
              <img src="plates/05-causal-seam-trajectory.jpg" width="1344" height="756" decoding="async" alt="Anodized dark aluminum linear stage blocks linked by an inlaid matte Cobalt wire, interrupted by a clean machined open air gap beside one square matte Ember actuation key.">
              <figcaption class="plate-caption">
                <span>Plate 05: Open Air Gap &amp; Single Actuator</span>
                <span class="mono">Physical honesty for unknown states</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>

    <!-- ===================================================================
         SPREAD 08: Functional Art III: Paper & Evidence Inset (50/50 Split)
         =================================================================== -->
    <section id="spread-08" class="spread" data-polarity="alabaster" aria-labelledby="s08-heading">
      <div class="spread-inner">
        <div class="folio-bar">
          <span><span class="folio-num">08 / 10</span> FUNCTIONAL ART III: PAPER &amp; EVIDENCE INSET</span>
          <span>PATTERN: EDITORIAL COMPANION (WICK MODEL)</span>
          <span>MODE 01: DESIGN ALABASTER (#F7F6F4)</span>
        </div>

        <div class="paper-50-50">
          <div class="wick-thread">
            <h2 id="s08-heading" class="spread-title">Quiet reading, bounded proof, calm receipt</h2>
            <p class="spread-lead">
              Show the calendar facts behind a scheduling proposal and wait for human confirmation before moving anything. Once confirmed, the comparison inset collapses into a three-line reversible receipt.
            </p>

            <figure class="plate-frame">
              <img src="plates/06-alabaster-evidence-inset.jpg" width="1152" height="864" decoding="async" alt="Open heavyweight archival alabaster cotton paper folio with a die-cut recessed dark slate calibration card, one Cobalt vertical alignment rule, and a single matte Ember margin tab.">
              <figcaption class="plate-caption">
                <span>Plate 06: Archival Folio &amp; Recessed Inset</span>
                <span class="mono">Zero invented logos or avatars</span>
              </figcaption>
            </figure>

            <div class="wick-msg wick-msg-user">
              <span class="mono" style="font-size:0.74rem;color:var(--ink-2)">YOU · 10:14</span>
              <p style="margin-top:4px">Can we move the Thursday studio review so Studio, Design, and Press can all attend?</p>
            </div>
            <div class="wick-msg wick-msg-assistant">
              <span class="mono" style="font-size:0.74rem;color:var(--cobalt-text)">WICK · VERIFIED CHECK</span>
              <p style="margin-top:4px">I checked all three calendars for Thursday. Nothing has been moved yet. Inspect the aligned hours on the right and confirm when ready.</p>
            </div>
          </div>

          <div class="evidence-inset">
            <div id="wick-inset-active">
              <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap">
                <h3>Thursday aligned availability</h3>
                <span class="mono" style="font-size:0.76rem;color:var(--cobalt-text)">09:00 to 14:00 (explicit text states)</span>
              </div>
              <p id="wick-proposal-note" style="font-size:0.86rem;color:var(--ink-2);margin-top:6px" aria-live="polite"></p>

              <div id="wick-cal-grid" class="cal-grid" role="group" aria-label="Interactive calendar conflict matrix"></div>

              <p class="mono" style="font-size:0.74rem;color:var(--ink-2);margin-bottom:14px">
                Key: Free* = earliest shared slot across all 3 calendars | Busy = hatched + text label (never color alone).
              </p>
              <button type="button" class="btn btn-ember" id="wick-propose-btn">Propose Thursday, 11:00 to 11:30</button>
            </div>

            <div id="wick-receipt" class="cal-receipt" hidden>
              <span class="mono" style="font-size:0.74rem;color:var(--ember-text)">DURABLE RECEIPT (3 LINES)</span>
              <strong id="wick-receipt-time"></strong>
              <p style="font-size:0.86rem;color:var(--ink-2)">Status: Invite drafted for Studio, Design, and Press. Original slot retained until accepted.</p>
              <div style="margin-top:6px">
                <button type="button" class="btn" id="wick-undo-btn">Undo proposal &amp; reopen calendars</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===================================================================
         SPREAD 09: Motion, Focus Craft & Accessibility Proof (Quad Bench)
         =================================================================== -->
    <section id="spread-09" class="spread" data-polarity="obsidian" aria-labelledby="s09-heading">
      <div class="spread-inner">
        <div class="folio-bar">
          <span><span class="folio-num">09 / 10</span> MOTION, FOCUS CRAFT &amp; RESILIENCE BENCH</span>
          <span>WCAG 2.2 AA+ / R-19 / R-27 / R-32 / R-39</span>
          <span>ZERO AMBIENT LOOPS</span>
        </div>

        <h2 id="s09-heading" class="spread-title" style="margin-bottom:20px">Tested curves, focus rings, and failure states</h2>

        <div class="quad-row-a">
          <div class="panel">
            <h3 style="margin-bottom:6px">A. Tactile Physics Lab (DTCG Curves)</h3>
            <p style="font-size:0.86rem;color:var(--ink-2);margin-bottom:12px">
              Compare <code>aerodynamicGlide (0.16, 1, 0.3, 1)</code> against <code>origamiSnap (0.2, 0, 0, 1)</code>. Every animation runs strictly on user trigger.
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">
              <button type="button" class="btn" data-motion-dur="180" aria-pressed="false">180ms Micro</button>
              <button type="button" class="btn" data-motion-dur="360" aria-pressed="true">360ms Panel</button>
              <button type="button" class="btn" data-motion-dur="620" aria-pressed="false">620ms Hero</button>
              <button type="button" class="btn" id="motion-slow-btn" aria-pressed="false">0.25x Slow Inspect</button>
              <button type="button" class="btn btn-ember" id="motion-trigger-btn">Trigger glide</button>
            </div>
            <p id="motion-curve-readout" class="mono" style="font-size:0.76rem;color:var(--cobalt-text)"></p>
            <div id="track-glide" class="motion-track"><div class="motion-runner glide">Glide</div></div>
            <div id="track-snap" class="motion-track"><div class="motion-runner snap">Snap</div></div>
          </div>

          <div class="panel">
            <h3 style="margin-bottom:6px">B. Focus Perimeter &amp; 44px Target Proof</h3>
            <p style="font-size:0.86rem;color:var(--ink-2);margin-bottom:12px">
              Every control keeps a 2px solid Ember focus outline (<code>outline-offset: 2px</code>, 6.53:1 on Obsidian) and a minimum 44x44px hit box. Press Tab or open the native dialog (Escape closes and restores focus).
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:10px">
              <button type="button" class="btn" id="toggle-hit-inspect" aria-pressed="false">Highlight 44px Hit Boxes</button>
              <button type="button" class="btn btn-ember" id="open-proof-dialog">Open Escape-Closable Dialog</button>
            </div>
          </div>
        </div>

        <div class="quad-row-b">
          <div class="panel">
            <h3 style="margin-bottom:6px">C. Reduced-Motion Guarantee</h3>
            <p style="font-size:0.86rem;color:var(--ink-2);margin-bottom:12px">
              Under <code>prefers-reduced-motion: reduce</code>, transitions resolve instantly (0.01ms) without losing clarity or state feedback.
            </p>
            <button type="button" class="btn" id="s9-reduced-motion-btn" aria-pressed="false">Emulate prefers-reduced-motion</button>
            <p id="s9-motion-status" class="live-region" style="margin-top:12px" aria-live="polite">Standard Motion 2 active: user-triggered transitions only (180ms / 360ms / 620ms).</p>
          </div>

          <div class="panel">
            <h3 style="margin-bottom:6px">D. Three-State Data Resilience (R-27)</h3>
            <div class="tab-strip" role="tablist" aria-label="Resilience state viewer" style="margin-bottom:12px">
              <button type="button" class="tab-btn" role="tab" data-res-state="empty" aria-selected="true">Empty</button>
              <button type="button" class="tab-btn cobalt-tab" role="tab" data-res-state="loading" aria-selected="false">Loading</button>
              <button type="button" class="tab-btn" role="tab" data-res-state="error" aria-selected="false">Error</button>
              <button type="button" class="tab-btn cobalt-tab" role="tab" data-res-state="loaded" aria-selected="false">Loaded</button>
            </div>
            <div id="resilience-box" class="resilience-box" aria-live="polite"></div>
          </div>
        </div>
      </div>

      <dialog id="proof-dialog" class="ps-dialog" aria-labelledby="dialog-title">
        <h3 id="dialog-title" style="margin-bottom:8px">Keyboard Focus &amp; Escape Verification</h3>
        <p style="font-size:0.9rem;color:var(--ink-2);margin-bottom:16px">
          Native HTML <code>&lt;dialog&gt;</code> traps backdrop interaction cleanly, closes on Escape, and returns keyboard focus directly to the trigger button.
        </p>
        <button type="button" class="btn btn-ember" id="close-proof-dialog">Close dialog (Esc)</button>
      </dialog>
    </section>

    <!-- ===================================================================
         SPREAD 10: Prohibition Plates, Live Self-Audit & Colophon
         =================================================================== -->
    <section id="spread-10" class="spread" data-polarity="alabaster" aria-labelledby="s10-heading">
      <div class="spread-inner">
        <div class="folio-bar">
          <span><span class="folio-num">10 / 10</span> PROHIBITION PLATES, GOVERNANCE &amp; SELF-AUDIT</span>
          <span>LINEAGE: NASA / NYCTA PROHIBITIONS + LIVE DOM GATE</span>
          <span>MODE 01: DESIGN ALABASTER (#F7F6F4)</span>
        </div>

        <h2 id="s10-heading" class="spread-title" style="margin-bottom:16px">What breaks the system, and how this book proves itself</h2>

        <figure class="plate-frame">
          <img src="plates/07-prohibition-material-study.jpg" width="1344" height="756" decoding="async" alt="Split editorial material diptych: left side shows prohibited cloudy frosted acrylic plastic with blue-purple-pink neon glare and pill tokens; right side shows canonical honed alabaster stone meeting matte obsidian basalt along clean recessed Ember and Cobalt seams.">
          <figcaption class="plate-caption">
            <span>Left: Prohibited frosted acrylic, neon glare, and pill clutter</span>
            <span class="mono">Right: Canonical Alabaster / Basalt / 2px Seams</span>
          </figcaption>
        </figure>

        <div class="prohibit-grid">
          <div class="prohibit-card">
            <h3>1. Zero frosted blur or neon glow</h3>
            <div class="prohibit-split">
              <div class="do-box">DO: Matte solid planes + 2px seam</div>
              <div class="dont-box">DO NOT: backdrop-filter + halo glow</div>
            </div>
          </div>
          <div class="prohibit-card">
            <h3>2. One thermal lead per screen</h3>
            <div class="prohibit-split">
              <div class="do-box">DO: Ember CTA + Cobalt evidence</div>
              <div class="dont-box">DO NOT: Competing dual headers</div>
            </div>
          </div>
          <div class="prohibit-card">
            <h3>3. Affordance radius ladder</h3>
            <div class="prohibit-split">
              <div class="do-box">DO: 0px frame / 2px panel / 4px ctrl</div>
              <div class="dont-box">DO NOT: 999px pills everywhere</div>
            </div>
          </div>
          <div class="prohibit-card">
            <h3>4. Unobscured focus &amp; AA ink</h3>
            <div class="prohibit-split">
              <div class="do-box">DO: 2px Ember focus + &gt;=4.5:1 ink</div>
              <div class="dont-box">DO NOT: outline:none or 2.5:1 grey</div>
            </div>
          </div>
          <div class="prohibit-card">
            <h3>5. Honest unknown states</h3>
            <div class="prohibit-split">
              <div class="do-box">DO: Disable Apply on unknown test</div>
              <div class="dont-box">DO NOT: Invent metrics or hide gaps</div>
            </div>
          </div>
          <div class="prohibit-card">
            <h3>6. True mobile reflow</h3>
            <div class="prohibit-split">
              <div class="do-box">DO: 0px overflow at 320px to 1440px</div>
              <div class="dont-box">DO NOT: Clip text under overflow:clip</div>
            </div>
          </div>
        </div>

        <div class="audit-ledger">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px">
            <div>
              <h3>Live Document Self-Audit Gate</h3>
              <p style="font-size:0.86rem;color:var(--ink-2)">Measures the rendered DOM of this page in real time against anti-slop and WCAG structural invariants.</p>
            </div>
            <button type="button" class="btn btn-ember" id="run-live-audit">Run Live Document Audit</button>
          </div>
          <ul id="audit-results" class="audit-results" aria-live="polite"></ul>
        </div>
      </div>
    </section>
  </main>

  <footer class="book-footer" data-polarity="alabaster">
    <div class="spread-inner">
      <div class="colophon-grid">
        <div>
          <strong style="color:var(--ink);font-family:var(--font-display)">Colophon &amp; Provenance</strong>
          <p style="margin-top:6px">
            PyroSwift Studio UI/UX Design Book v4 (Unapproved Exploration Monograph on branch <code>design/ui-ux-reference-exploration</code>). Built directly from <code>DESIGN.md</code>, <code>tokens/pyroswift.tokens.json</code> (v2.2.0), <code>assets/production-rules.json</code>, canonical SVGs in <code>assets/logos/</code>, and research documented in <code>experiments/ui-ux-reference/v4/RESEARCH.md</code>.
          </p>
        </div>
        <div class="mono" style="font-size:0.76rem">
          <p>Fonts: Space Grotesk, Inter, JetBrains Mono (SIL OFL 1.1 embedded)</p>
          <p style="margin-top:6px">Artwork: 7 commissioned tactile architectural plates (zero UI text)</p>
          <p style="margin-top:6px">Network: 0 external HTTP(S) requests; works offline from disk</p>
        </div>
      </div>
    </div>
  </footer>

  <script>window.PYRO_V4_DATA = ${embeddedPayload};</script>
  <script>${appJs}</script>
</body>
</html>
`;

const outPath = resolve(v4Dir, 'index.html');
writeFileSync(outPath, html, 'utf8');
const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(`Built ${outPath} (${kb} KB)`);
