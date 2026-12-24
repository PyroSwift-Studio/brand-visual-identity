#!/usr/bin/env node
/**
 * Build the PyroSwift Studio v2.2.0 Interactive HTML Brand Book (docs/index.html)
 * and Print-Ready 10-Page Landscape PDF Manual (docs/PyroSwift_Brand_Identity_Manual.pdf).
 * Zero external npm dependencies; uses Node.js + local Chrome/Chromium for PDF export.
 */
import { readFileSync, writeFileSync, readdirSync, existsSync, unlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = join(ROOT, 'docs');
const ASSETS = join(ROOT, 'assets');
const TOKENS = join(ROOT, 'tokens');

const rules = JSON.parse(readFileSync(join(ASSETS, 'production-rules.json'), 'utf8'));
const metrics = JSON.parse(readFileSync(join(ASSETS, 'proofs/optical-metrics.json'), 'utf8'));
const tokensJson = JSON.parse(readFileSync(join(TOKENS, 'pyroswift.tokens.json'), 'utf8'));
const tokensCss = readFileSync(join(TOKENS, 'pyroswift-tokens.css'), 'utf8');
const version = rules.version;

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function resolveToken(node) {
  const val = node.$value;
  if (typeof val === 'string' && /^\{.+\}$/.test(val)) {
    const parts = val.slice(1, -1).split('.');
    let cur = tokensJson;
    for (const p of parts) cur = cur[p];
    return resolveToken(cur);
  }
  return val;
}

function hexOf(val) {
  if (val.alpha !== undefined && val.alpha < 1) {
    const [r, g, b] = val.components.map(x => Math.round(x * 255));
    return `rgba(${r}, ${g}, ${b}, ${val.alpha})`;
  }
  return val.hex || '#' + val.components.map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function lum(hex) {
  const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = rgb.map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function ratio(a, b) {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const modeData = {};
for (const [modeKey, modeObj] of Object.entries(tokensJson.semantic)) {
  const flat = {};
  for (const [group, entries] of Object.entries(modeObj)) {
    for (const [k, tok] of Object.entries(entries)) {
      flat[`${group}.${k}`] = hexOf(resolveToken(tok));
    }
  }
  const canvas = flat['surface.canvas'];
  const panel = flat['surface.elevated'];
  modeData[modeKey] = {
    vertical: modeKey === 'design-alabaster' ? 'design' : modeKey === 'tech-obsidian' ? 'tech' : 'gaming',
    label: modeKey === 'design-alabaster' ? 'Design Alabaster' : modeKey === 'tech-obsidian' ? 'Tech Obsidian' : 'Gaming Void',
    tokens: flat,
    ratios: {
      'text.primary': Math.min(ratio(flat['text.primary'], canvas), ratio(flat['text.primary'], panel)).toFixed(2),
      'text.secondary': Math.min(ratio(flat['text.secondary'], canvas), ratio(flat['text.secondary'], panel)).toFixed(2),
      'text.accent': Math.min(ratio(flat['text.accent'], canvas), ratio(flat['text.accent'], panel)).toFixed(2),
      'text.cobalt': Math.min(ratio(flat['text.cobalt'], canvas), ratio(flat['text.cobalt'], panel)).toFixed(2),
      'border.control': Math.min(ratio(flat['border.control'], canvas), ratio(flat['border.control'], panel)).toFixed(2),
      'signal.ember': Math.min(ratio(flat['signal.ember'], canvas), ratio(flat['signal.ember'], panel)).toFixed(2),
      'signal.cobalt': Math.min(ratio(flat['signal.cobalt'], canvas), ratio(flat['signal.cobalt'], panel)).toFixed(2),
    },
  };
}

function listFiles(relDir, filterFn = () => true) {
  const dir = join(ROOT, relDir);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter(f => !f.startsWith('.') && filterFn(f))
    .sort()
    .map(f => ({ name: f, rel: `../${relDir}/${f}` }));
}

const assetCatalog = [
  ...listFiles('assets/logos/symbols', f => f.endsWith('.svg') && !f.includes('cobalt')).map(x => ({
    ...x,
    category: 'ember',
    categoryLabel: 'Ember marks',
    kind: 'Symbol SVG',
  })),
  ...listFiles('assets/logos/lockups', f => f.endsWith('.svg') && !f.includes('cobalt')).map(x => ({
    ...x,
    category: 'ember',
    categoryLabel: 'Ember marks',
    kind: 'Lockup SVG',
  })),
  ...listFiles('assets/logos/symbols', f => f.endsWith('.svg') && f.includes('cobalt')).map(x => ({
    ...x,
    category: 'cobalt',
    categoryLabel: 'Cobalt marks',
    kind: 'Secondary symbol SVG',
  })),
  ...listFiles('assets/logos/lockups', f => f.endsWith('.svg') && f.includes('cobalt')).map(x => ({
    ...x,
    category: 'cobalt',
    categoryLabel: 'Cobalt marks',
    kind: 'Secondary lockup SVG',
  })),
  ...listFiles('assets/logos/raster', f => f.endsWith('.png')).map(x => ({
    ...x,
    category: 'ember',
    categoryLabel: 'Ember marks',
    kind: 'Raster PNG',
  })),
  ...listFiles('assets/social/avatars', f => f.endsWith('.png') || f.endsWith('.svg')).map(x => ({
    ...x,
    category: 'social',
    categoryLabel: 'Social masters',
    kind: x.name.endsWith('.png') ? 'Upload PNG' : 'Source SVG',
  })),
  ...listFiles('assets/social/banners', f => f.endsWith('.png') || f.endsWith('.svg')).map(x => ({
    ...x,
    category: 'social',
    categoryLabel: 'Social masters',
    kind: x.name.endsWith('.png') ? 'Banner PNG' : 'Banner SVG',
  })),
  ...[
    { name: 'pyroswift.tokens.json', rel: '../tokens/pyroswift.tokens.json', kind: 'DTCG tokens' },
    { name: 'pyroswift.primitives.json', rel: '../tokens/pyroswift.primitives.json', kind: 'Primitives' },
    { name: 'pyroswift.resolver.json', rel: '../tokens/pyroswift.resolver.json', kind: 'DTCG resolver' },
    { name: 'pyroswift-tokens.css', rel: '../tokens/pyroswift-tokens.css', kind: 'CSS variables' },
    { name: 'production-rules.json', rel: '../assets/production-rules.json', kind: 'Rules record' },
    { name: 'optical-metrics.json', rel: '../assets/proofs/optical-metrics.json', kind: 'Optical receipt' },
    { name: 'DESIGN.md', rel: '../DESIGN.md', kind: 'Design direction' },
    { name: 'specification.md', rel: 'specification.md', kind: 'Full spec' },
    { name: 'PyroSwift_Brand_Identity_Manual.pdf', rel: 'PyroSwift_Brand_Identity_Manual.pdf', kind: 'PDF Brand Book' },
  ].map(x => ({ ...x, category: 'tokens', categoryLabel: 'Tokens and specs' })),
];

const swatchMeta = [
  { role: 'surface.canvas', css: '--ps-surface-canvas', label: 'Canvas', note: 'Primary page ground (80%+ area)' },
  { role: 'surface.elevated', css: '--ps-surface-elevated', label: 'Elevated panel', note: 'Cards, drawers, specimen stages' },
  { role: 'text.primary', css: '--ps-text-primary', label: 'Primary ink', note: 'Headlines and body copy' },
  { role: 'text.secondary', css: '--ps-text-secondary', label: 'Secondary ink', note: 'Supporting copy and captions' },
  { role: 'text.accent', css: '--ps-text-accent', label: 'Ember text', note: 'Links, active focus rings, primary accent' },
  { role: 'text.cobalt', css: '--ps-text-cobalt', label: 'Cobalt text', note: 'Research labels and precision callouts' },
  { role: 'signal.ember', css: '--ps-signal-ember', label: 'Ember signal', note: 'Primary mark edge and active route' },
  { role: 'signal.cobalt', css: '--ps-signal-cobalt', label: 'Cobalt signal', note: 'Secondary mark seam and anomaly edge' },
  { role: 'border.control', css: '--ps-border-control', label: 'Control border', note: 'Buttons, inputs, interactive boundaries' },
];

const interactiveHtml = `<!doctype html>
<html lang="en" data-vertical="design">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>PyroSwift Studio Brand Book v${esc(version)}</title>
  <link rel="icon" type="image/svg+xml" href="../assets/logos/symbols/pyroswift_favicon_adaptive_light-dark.svg">
  <style>
${tokensCss}

    *, *::before, *::after { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      background: var(--ps-surface-canvas);
      color: var(--ps-text-primary);
      font-family: var(--ps-font-body);
      font-size: 16px;
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }

    /* Base-layer interaction affordances (R-39) */
    a[href], button:not(:disabled), summary, label[for], input[type="search"] {
      cursor: pointer;
    }
    input[type="search"] { cursor: text; }
    button:disabled { cursor: not-allowed; opacity: 0.55; }

    /* Skip link (R-32) */
    .skip-link {
      position: absolute;
      left: -9999px;
      top: 8px;
      z-index: 100;
      padding: 12px 18px;
      background: var(--ps-text-primary);
      color: var(--ps-surface-canvas);
      font-weight: 600;
      text-decoration: none;
      border-radius: var(--ps-radius-control);
    }
    .skip-link:focus { left: 16px; }

    /* Keyboard focus (R-32) */
    a:focus-visible,
    button:focus-visible,
    summary:focus-visible,
    input:focus-visible {
      outline: 3px solid var(--ps-text-accent);
      outline-offset: 3px;
    }

    .container {
      max-width: 1320px;
      margin: 0 auto;
      padding: 0 clamp(16px, 4vw, 56px);
    }

    /* Header */
    .site-header {
      border-bottom: 1px solid var(--ps-border-hairline);
      padding: 18px 0;
    }
    .header-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }
    .brand-link {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      padding: 4px 0;
    }
    .brand-link img {
      display: block;
      width: 176px;
      height: 44px;
      object-fit: contain;
      object-position: left center;
    }
    .site-nav {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .site-nav a {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      padding: 8px 12px;
      color: var(--ps-text-primary);
      text-decoration: none;
      font-size: 15px;
      font-weight: 500;
      border: 1px solid transparent;
      border-radius: var(--ps-radius-control);
      transition: background-color 180ms var(--ps-ease-snap), border-color 180ms var(--ps-ease-snap);
    }
    .site-nav a:hover {
      background: var(--ps-surface-elevated);
      border-color: var(--ps-border-control);
      text-decoration: underline;
      text-underline-offset: 4px;
    }
    .site-nav a:active {
      border-color: var(--ps-text-accent);
    }

    /* Typography */
    h1, h2, h3 {
      font-family: var(--ps-font-display);
      letter-spacing: -0.03em;
      line-height: 1.08;
      margin: 0;
      color: var(--ps-text-primary);
    }
    h1 { font-size: clamp(40px, 6vw, 76px); font-weight: 700; max-width: 12ch; }
    h2 { font-size: clamp(28px, 3.8vw, 46px); font-weight: 700; }
    h3 { font-size: clamp(20px, 2.2vw, 26px); font-weight: 600; }
    p { margin: 0; max-width: 65ch; }
    code { font-family: var(--ps-font-mono); font-size: 0.9em; }

    .section-index {
      font-family: var(--ps-font-mono);
      font-size: 14px;
      color: var(--ps-text-secondary);
      margin-bottom: 10px;
      display: block;
    }

    /* Buttons & links */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 44px;
      padding: 10px 18px;
      font-family: var(--ps-font-body);
      font-size: 15px;
      font-weight: 600;
      text-decoration: none;
      border-radius: var(--ps-radius-control);
      border: 1px solid var(--ps-border-control);
      background: var(--ps-surface-elevated);
      color: var(--ps-text-primary);
      transition: background-color 180ms var(--ps-ease-snap), border-color 180ms var(--ps-ease-snap), transform 120ms var(--ps-ease-snap);
    }
    .btn:hover {
      border-color: var(--ps-text-primary);
      background: var(--ps-surface-canvas);
    }
    .btn:active { transform: translateY(1px); }

    .btn-primary {
      background: var(--ps-obsidian-900);
      color: var(--ps-alabaster-100);
      border-color: var(--ps-obsidian-900);
    }
    .btn-primary:hover {
      background: var(--ps-obsidian-600);
      border-color: var(--ps-obsidian-600);
      color: var(--ps-alabaster-100);
    }
    [data-vertical="tech"] .btn-primary,
    [data-vertical="gaming"] .btn-primary {
      background: var(--ps-ember-400);
      color: var(--ps-obsidian-950);
      border-color: var(--ps-ember-400);
    }
    [data-vertical="tech"] .btn-primary:hover,
    [data-vertical="gaming"] .btn-primary:hover {
      background: var(--ps-ember-300);
      border-color: var(--ps-ember-300);
      color: var(--ps-obsidian-950);
    }

    .seg-group {
      display: inline-flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .seg-btn {
      min-height: 44px;
      padding: 8px 16px;
      font-family: var(--ps-font-body);
      font-size: 14px;
      font-weight: 600;
      background: var(--ps-surface-elevated);
      color: var(--ps-text-primary);
      border: 1px solid var(--ps-border-control);
      border-radius: var(--ps-radius-control);
      transition: background-color 180ms var(--ps-ease-snap), border-color 180ms var(--ps-ease-snap);
    }
    .seg-btn:hover {
      border-color: var(--ps-text-primary);
    }
    .seg-btn[aria-pressed="true"] {
      border-color: var(--ps-text-accent);
      box-shadow: inset 0 -3px 0 var(--ps-signal-ember);
    }
    .seg-btn.cobalt[aria-pressed="true"] {
      border-color: var(--ps-text-cobalt);
      box-shadow: inset 0 -3px 0 var(--ps-signal-cobalt);
    }

    /* Sections with distinct rhythm (R-05, RHYTHM 2) */
    section {
      padding: clamp(40px, 6vw, 80px) 0;
      border-top: 1px solid var(--ps-border-hairline);
    }

    /* 00 Hero: Asymmetric editorial split */
    .hero {
      border-top: 0;
      padding-top: clamp(28px, 4vw, 56px);
      display: grid;
      grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
      gap: clamp(24px, 4vw, 56px);
      align-items: center;
    }
    .hero-copy { display: flex; flex-direction: column; gap: 20px; }
    .hero-meta {
      font-size: 14px;
      color: var(--ps-text-secondary);
      font-weight: 500;
    }
    .hero-lede {
      font-size: clamp(18px, 2vw, 22px);
      line-height: 1.5;
      color: var(--ps-text-secondary);
      max-width: 44ch;
    }
    .hero-actions { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
    .hero-polarity {
      padding-top: 16px;
      border-top: 1px solid var(--ps-border-hairline);
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .hero-polarity-label { font-size: 14px; color: var(--ps-text-secondary); }
    .hero-media {
      margin: 0;
      border: 1px solid var(--ps-border-hairline);
      background: var(--ps-obsidian-950);
    }
    .hero-media img {
      display: block;
      width: 100%;
      height: auto;
    }
    .hero-media figcaption {
      padding: 12px 16px;
      font-size: 14px;
      color: var(--ps-text-secondary);
      background: var(--ps-surface-elevated);
      border-top: 1px solid var(--ps-border-hairline);
    }

    /* 01 Thesis: Proportion bar + ownership comparison */
    .thesis-grid {
      display: grid;
      grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
      gap: clamp(24px, 4vw, 56px);
      align-items: start;
      margin-top: 28px;
    }
    .proportion-bar {
      display: flex;
      height: 18px;
      border: 1px solid var(--ps-border-control);
      margin: 20px 0 12px;
    }
    .prop-neutral { width: 80%; background: var(--ps-surface-elevated); }
    .prop-structure { width: 15%; background: var(--ps-obsidian-600); }
    .prop-ember { width: 3.2%; background: var(--ps-signal-ember); }
    .prop-cobalt { width: 1.8%; background: var(--ps-signal-cobalt); }
    .prop-legend {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      font-size: 14px;
      color: var(--ps-text-secondary);
      margin-bottom: 20px;
    }
    .role-pair {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
    }
    .role-box {
      background: var(--ps-surface-elevated);
      border: 1px solid var(--ps-border-control);
      border-radius: var(--ps-radius-panel);
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .role-seam { height: 3px; width: 48px; }
    .role-seam.ember { background: var(--ps-signal-ember); }
    .role-seam.cobalt { background: var(--ps-signal-cobalt); }
    .role-box p { font-size: 15px; color: var(--ps-text-secondary); }
    .role-box ul {
      margin: 4px 0 0;
      padding-left: 18px;
      font-size: 14px;
      color: var(--ps-text-primary);
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    /* 02 Color & Token Workbench */
    .section-head-split {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 20px;
      flex-wrap: wrap;
      margin-bottom: 28px;
    }
    .swatch-grid {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
    }
    .swatch-card {
      background: var(--ps-surface-elevated);
      border: 1px solid var(--ps-border-control);
      border-radius: var(--ps-radius-panel);
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .swatch-top {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .swatch-chip {
      flex: 0 0 44px;
      height: 44px;
      border: 1px solid var(--ps-border-control);
      border-radius: var(--ps-radius-panel);
    }
    .swatch-name { font-weight: 600; font-size: 15px; }
    .swatch-hex {
      display: block;
      font-family: var(--ps-font-mono);
      font-size: 13px;
      color: var(--ps-text-secondary);
    }
    .swatch-note { font-size: 14px; color: var(--ps-text-secondary); }
    .swatch-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      padding-top: 10px;
      border-top: 1px solid var(--ps-border-hairline);
    }
    .ratio-readout {
      font-family: var(--ps-font-mono);
      font-size: 13px;
      color: var(--ps-text-primary);
    }
    .copy-btn {
      min-height: 44px;
      padding: 6px 12px;
      font-family: var(--ps-font-mono);
      font-size: 12px;
      background: var(--ps-surface-canvas);
      color: var(--ps-text-primary);
      border: 1px solid var(--ps-border-control);
      border-radius: var(--ps-radius-control);
      transition: border-color 180ms var(--ps-ease-snap), background-color 180ms var(--ps-ease-snap);
    }
    .copy-btn:hover { border-color: var(--ps-text-accent); }
    .copy-btn:active { background: var(--ps-surface-elevated); }

    .status-strip {
      margin-top: 24px;
      padding: 18px 20px;
      background: var(--ps-surface-elevated);
      border: 1px solid var(--ps-border-control);
      border-radius: var(--ps-radius-panel);
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
    }
    .status-swatches {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      font-size: 14px;
    }
    .status-item { display: inline-flex; align-items: center; gap: 8px; }
    .status-box {
      width: 16px;
      height: 16px;
      display: inline-block;
      border: 1px solid var(--ps-border-control);
    }

    /* 03 Marks & Optical Floors */
    .mark-stage {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
      margin-top: 24px;
    }
    .stage-tile {
      border: 1px solid var(--ps-border-control);
      border-radius: var(--ps-radius-panel);
      padding: 28px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 20px;
      min-height: 280px;
    }
    .stage-light { background: #F7F6F4; color: #0F0F13; }
    .stage-dark { background: #08090C; color: #F7F6F4; }
    .stage-art {
      display: flex;
      align-items: center;
      justify-content: space-around;
      gap: 24px;
      flex-wrap: wrap;
      min-height: 150px;
    }
    .stage-art img.sym { width: 112px; height: 122px; object-fit: contain; }
    .stage-art img.lockup { width: 260px; height: 84px; object-fit: contain; }
    .stage-caption {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      font-size: 13px;
      font-family: var(--ps-font-mono);
      border-top: 1px solid currentColor;
      padding-top: 10px;
      opacity: 0.85;
    }

    .spec-table-wrap { margin-top: 28px; }
    table.spec-table {
      width: 100%;
      border-collapse: collapse;
      background: var(--ps-surface-elevated);
      border: 1px solid var(--ps-border-control);
    }
    table.spec-table th,
    table.spec-table td {
      padding: 12px 16px;
      text-align: left;
      border-bottom: 1px solid var(--ps-border-hairline);
      font-size: 15px;
    }
    table.spec-table th { font-weight: 600; color: var(--ps-text-secondary); font-size: 14px; }
    table.spec-table tr:last-child td { border-bottom: 0; }

    .proof-drawer {
      margin-top: 20px;
      border: 1px solid var(--ps-border-control);
      background: var(--ps-surface-elevated);
      border-radius: var(--ps-radius-panel);
    }
    .proof-drawer summary {
      padding: 14px 18px;
      min-height: 44px;
      font-weight: 600;
      list-style-position: inside;
    }
    .proof-drawer summary:hover { text-decoration: underline; text-underline-offset: 4px; }
    .proof-grid {
      padding: 0 18px 18px;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
    }
    .proof-grid figure { margin: 0; }
    .proof-grid img {
      display: block;
      width: 100%;
      height: auto;
      border: 1px solid var(--ps-border-hairline);
      background: #FFFFFF;
    }
    .proof-grid figcaption {
      padding-top: 8px;
      font-size: 14px;
      color: var(--ps-text-secondary);
      display: flex;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }

    /* 04 Three Practices: Alternating full editorial spreads */
    .practice-stack {
      display: flex;
      flex-direction: column;
      gap: clamp(32px, 5vw, 60px);
      margin-top: 32px;
    }
    .spread {
      display: grid;
      grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
      gap: clamp(20px, 3.5vw, 44px);
      align-items: center;
    }
    .spread.reverse {
      grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
    }
    .spread.reverse .spread-media { order: 2; }
    .spread-media {
      margin: 0;
      border: 1px solid var(--ps-border-hairline);
      background: var(--ps-obsidian-950);
    }
    .spread-media img { display: block; width: 100%; height: auto; }
    .spread-body { display: flex; flex-direction: column; gap: 14px; }
    .spread-tag {
      font-family: var(--ps-font-mono);
      font-size: 13px;
      color: var(--ps-text-accent);
    }
    .spread-tag.cobalt { color: var(--ps-text-cobalt); }
    .spread-body p { color: var(--ps-text-secondary); }
    .spread-meta {
      padding-top: 12px;
      border-top: 1px solid var(--ps-border-hairline);
      font-size: 14px;
      color: var(--ps-text-secondary);
    }

    /* 05 Typography & Social */
    .type-row {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 20px;
      margin-top: 24px;
    }
    .type-card {
      background: var(--ps-surface-elevated);
      border: 1px solid var(--ps-border-control);
      border-radius: var(--ps-radius-panel);
      padding: 22px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .type-sample { font-size: clamp(28px, 3vw, 38px); line-height: 1.1; }
    .type-sample.display { font-family: var(--ps-font-display); font-weight: 700; }
    .type-sample.body { font-family: var(--ps-font-body); font-weight: 500; }
    .type-sample.mono { font-family: var(--ps-font-mono); font-size: clamp(22px, 2.4vw, 30px); }
    .type-card p { font-size: 14px; color: var(--ps-text-secondary); }

    .social-showcase {
      margin-top: 32px;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 20px;
    }
    .social-card {
      background: var(--ps-surface-elevated);
      border: 1px solid var(--ps-border-control);
      border-radius: var(--ps-radius-panel);
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .social-card img {
      display: block;
      width: 120px;
      height: 120px;
      border: 1px solid var(--ps-border-hairline);
    }
    .social-card p { font-size: 14px; color: var(--ps-text-secondary); }

    /* 06 Asset Library with Search + Empty State (R-27) */
    .library-controls {
      margin-top: 24px;
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: flex-end;
      justify-content: space-between;
    }
    .search-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      min-width: min(100%, 300px);
    }
    .search-field label { font-size: 14px; font-weight: 600; }
    .search-field input {
      min-height: 44px;
      padding: 8px 12px;
      font: inherit;
      color: var(--ps-text-primary);
      background: var(--ps-surface-elevated);
      border: 1px solid var(--ps-border-control);
      border-radius: var(--ps-radius-control);
    }
    .library-status {
      margin-top: 16px;
      font-size: 14px;
      color: var(--ps-text-secondary);
    }
    .asset-list {
      list-style: none;
      margin: 16px 0 0;
      padding: 0;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }
    .asset-row {
      background: var(--ps-surface-elevated);
      border: 1px solid var(--ps-border-control);
      border-radius: var(--ps-radius-panel);
      padding: 12px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      min-width: 0;
    }
    .asset-info { min-width: 0; }
    .asset-name {
      display: block;
      font-family: var(--ps-font-mono);
      font-size: 13px;
      overflow-wrap: anywhere;
    }
    .asset-kind { font-size: 13px; color: var(--ps-text-secondary); }
    .asset-dl {
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      padding: 6px 12px;
      color: var(--ps-text-accent);
      font-size: 14px;
      font-weight: 600;
      text-decoration: underline;
      text-underline-offset: 4px;
      border-radius: var(--ps-radius-control);
    }
    .asset-dl:hover { background: var(--ps-surface-canvas); }

    .empty-state {
      margin-top: 20px;
      padding: 28px;
      border: 1px solid var(--ps-border-control);
      background: var(--ps-surface-elevated);
      border-radius: var(--ps-radius-panel);
      display: none;
      flex-direction: column;
      align-items: flex-start;
      gap: 14px;
    }
    .empty-state.visible { display: flex; }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    footer {
      border-top: 1px solid var(--ps-border-hairline);
      padding: 36px 0 56px;
      font-size: 14px;
      color: var(--ps-text-secondary);
    }
    .footer-inner {
      display: flex;
      justify-content: space-between;
      gap: 20px;
      flex-wrap: wrap;
    }
    footer a {
      color: var(--ps-text-accent);
      text-underline-offset: 4px;
    }

    /* Tablet / small laptop breakpoint (640px to 1024px) */
    @media (max-width: 1024px) {
      .hero, .thesis-grid, .spread, .spread.reverse {
        grid-template-columns: 1fr;
      }
      .spread.reverse .spread-media { order: 0; }
      .swatch-grid, .type-row, .social-showcase {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .asset-list { grid-template-columns: 1fr; }
    }

    /* Phone breakpoint (< 640px) */
    @media (max-width: 640px) {
      section { padding: 36px 0; }
      .role-pair, .swatch-grid, .mark-stage, .proof-grid, .type-row, .social-showcase {
        grid-template-columns: 1fr;
      }
      .stage-tile { padding: 20px; min-height: 220px; }
      .stage-art img.lockup { width: 200px; height: 64px; }

      /* Reflow spec tables cleanly without horizontal scroll (R-03) */
      table.spec-table, table.spec-table thead, table.spec-table tbody, table.spec-table tr, table.spec-table td {
        display: block;
        width: 100%;
      }
      table.spec-table thead { display: none; }
      table.spec-table tr {
        padding: 12px 14px;
        border-bottom: 1px solid var(--ps-border-control);
      }
      table.spec-table td {
        padding: 4px 0;
        border-bottom: 0;
        display: flex;
        justify-content: space-between;
        gap: 12px;
      }
      table.spec-table td::before {
        content: attr(data-label);
        font-weight: 600;
        color: var(--ps-text-secondary);
      }
    }
  </style>
</head>
<body>
  <a class="skip-link" href="#main">Skip to main content</a>

  <header class="site-header">
    <div class="container header-inner">
      <a class="brand-link" href="#top" aria-label="PyroSwift Studio Brand Book top">
        <img id="nav-logo" src="../assets/logos/lockups/pyroswift_lockup_horizontal-nav_positive_RGB.svg" width="176" height="44" alt="PyroSwift Studio">
      </a>
      <nav class="site-nav" aria-label="Brand book sections">
        <a href="#thesis">System</a>
        <a href="#color">Color</a>
        <a href="#marks">Marks</a>
        <a href="#practices">Practices</a>
        <a href="#library">Assets</a>
      </nav>
    </div>
  </header>

  <main id="main" class="container">
    <section id="top" class="hero">
      <div class="hero-copy">
        <span class="hero-meta">PyroSwift Studio Brand Book · Release ${esc(version)}</span>
        <h1>One silhouette. Two temperatures.</h1>
        <p class="hero-lede">Ember anchors the studio mark and everyday interaction. Cobalt Flame marks peak-heat precision across research, engineering, and world anomalies. Matte Alabaster and Obsidian carry the rest.</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#color">Inspect color tokens</a>
          <a class="btn" href="PyroSwift_Brand_Identity_Manual.pdf" download>Download 10-page PDF manual</a>
        </div>
        <div class="hero-polarity">
          <span class="hero-polarity-label">Preview this Brand Book in each studio polarity:</span>
          <div class="seg-group" role="group" aria-label="Vertical polarity switcher">
            <button type="button" class="seg-btn" data-mode="design-alabaster" aria-pressed="true">Design Alabaster</button>
            <button type="button" class="seg-btn" data-mode="tech-obsidian" aria-pressed="false">Tech Obsidian</button>
            <button type="button" class="seg-btn" data-mode="gaming-void" aria-pressed="false">Gaming Void</button>
          </div>
        </div>
      </div>
      <figure class="hero-media">
        <img src="../assets/artwork/study-dual-thermal.jpg" width="1344" height="756" fetchpriority="high" alt="Matte obsidian and dark basalt architectural planes featuring one recessed ember seam in the foreground and one cobalt precision seam behind it">
        <figcaption>Dual-temperature material study: matte neutral planes carrying both Ember and Cobalt inside recessed seams.</figcaption>
      </figure>
    </section>

    <section id="thesis">
      <span class="section-index">01 / System architecture</span>
      <h2>Governed proportion keeps both colors disciplined.</h2>
      <div class="thesis-grid">
        <div>
          <p>Adding Cobalt Flame alongside Ember works only when both colors stay scarce and own separate jobs. Routine layouts keep at least 80% neutral ground, around 15% structural graphite or slate, and at most 5% combined thermal signal.</p>
          <div class="proportion-bar" role="img" aria-label="Surface ratio: 80 percent neutral canvas, 15 percent structure, 3.2 percent Ember, 1.8 percent Cobalt">
            <span class="prop-neutral"></span>
            <span class="prop-structure"></span>
            <span class="prop-ember"></span>
            <span class="prop-cobalt"></span>
          </div>
          <div class="prop-legend">
            <span>80% neutral canvas</span>
            <span>15% structure</span>
            <span>&le;5% Ember + Cobalt combined</span>
          </div>
          <p>Let one temperature lead per surface. Place Ember and Cobalt in the same composition only when their contrast clarifies two distinct roles, such as a primary route leading toward a bounded research event.</p>
        </div>
        <div class="role-pair">
          <article class="role-box">
            <span class="role-seam ember" aria-hidden="true"></span>
            <h3>Ember (primary register)</h3>
            <p>Immediate brand recognition and everyday action across studio touchpoints.</p>
            <ul>
              <li>Canonical master swift mark and social profiles</li>
              <li>Primary CTAs and active keyboard focus rings</li>
              <li>Navigation routes and editorial seam accents</li>
            </ul>
          </article>
          <article class="role-box">
            <span class="role-seam cobalt" aria-hidden="true"></span>
            <h3>Cobalt Flame (secondary register)</h3>
            <p>Peak-heat precision reserved for specialized technical and research contexts.</p>
            <ul>
              <li>Cobalt Thermal Seam secondary mark for R&amp;D</li>
              <li>Engineering benchmarks and calibration highlights</li>
              <li>Named world anomalies, never generic system info</li>
            </ul>
          </article>
        </div>
      </div>
    </section>

    <section id="color">
      <div class="section-head-split">
        <div>
          <span class="section-index">02 / Dual-temperature color tokens</span>
          <h2>Measured on opaque sRGB across all three modes.</h2>
        </div>
        <div class="seg-group" role="group" aria-label="Color workbench polarity switcher">
          <button type="button" class="seg-btn" data-mode="design-alabaster" aria-pressed="true">Design Alabaster</button>
          <button type="button" class="seg-btn" data-mode="tech-obsidian" aria-pressed="false">Tech Obsidian</button>
          <button type="button" class="seg-btn" data-mode="gaming-void" aria-pressed="false">Gaming Void</button>
        </div>
      </div>

      <ul class="swatch-grid">
        ${swatchMeta
          .map(
            s => `<li class="swatch-card">
          <div class="swatch-top">
            <span class="swatch-chip" style="background: var(${s.css});"></span>
            <div>
              <div class="swatch-name">${esc(s.label)}</div>
              <code class="swatch-hex" data-role-hex="${s.role}"></code>
            </div>
          </div>
          <p class="swatch-note">${esc(s.note)}</p>
          <div class="swatch-foot">
            <span class="ratio-readout" data-role-ratio="${s.role}"></span>
            <button type="button" class="copy-btn" data-copy="var(${s.css})">Copy ${s.css}</button>
          </div>
        </li>`
          )
          .join('\n        ')}
      </ul>

      <div class="status-strip">
        <div>
          <strong>Orthogonal status hues (always paired with icon and text):</strong>
          <p style="font-size:14px; color:var(--ps-text-secondary); margin-top:4px;">White on Ember (#EF4F24 = 3.61:1, #FF5E2B = 3.05:1) fails AA for normal text; pair dark ink #08090C on #FF5E2B (6.53:1).</p>
        </div>
        <div class="status-swatches">
          <span class="status-item"><span class="status-box" style="background:#1F9D6B;"></span>Success <code>#1F9D6B</code></span>
          <span class="status-item"><span class="status-box" style="background:#28B5E1;"></span>Info <code>#28B5E1</code></span>
          <span class="status-item"><span class="status-box" style="background:#E5A91A;"></span>Warning <code>#E5A91A</code></span>
          <span class="status-item"><span class="status-box" style="background:#E12D53;"></span>Destructive <code>#E12D53</code></span>
        </div>
      </div>
    </section>

    <section id="marks">
      <div class="section-head-split">
        <div>
          <span class="section-index">03 / Marks and optical floors</span>
          <h2>Same silhouette across every thermal register.</h2>
        </div>
        <div class="seg-group" role="group" aria-label="Mark register preview">
          <button type="button" class="seg-btn" data-register="ember" aria-pressed="true">Ember Master</button>
          <button type="button" class="seg-btn cobalt" data-register="cobalt" aria-pressed="false">Cobalt Thermal Seam</button>
          <button type="button" class="seg-btn" data-register="mono" aria-pressed="false">Single-Ink Stencil</button>
        </div>
      </div>

      <p id="register-note" style="color:var(--ps-text-secondary);">Default master across studio products, websites, banners, and social avatars. Outlined vector paths require zero client fonts.</p>

      <div class="mark-stage">
        <div class="stage-tile stage-light">
          <div class="stage-art">
            <img id="mark-light-sym" class="sym" src="../assets/logos/symbols/pyroswift_symbol_standalone_positive_RGB.svg" width="112" height="122" alt="PyroSwift mark on light Alabaster surface">
            <img id="mark-light-lockup" class="lockup" src="../assets/logos/lockups/pyroswift_lockup_horizontal_positive_RGB.svg" width="260" height="84" alt="PyroSwift horizontal lockup on light Alabaster surface">
          </div>
          <div class="stage-caption">
            <span id="mark-light-label">POSITIVE / #F7F6F4</span>
            <span>760 &times; 825 grid</span>
          </div>
        </div>
        <div class="stage-tile stage-dark">
          <div class="stage-art">
            <img id="mark-dark-sym" class="sym" src="../assets/logos/symbols/pyroswift_symbol_standalone_darkvoid_RGB.svg" width="112" height="122" alt="PyroSwift mark on dark Void surface">
            <img id="mark-dark-lockup" class="lockup" src="../assets/logos/lockups/pyroswift_lockup_horizontal_darkvoid_RGB.svg" width="260" height="84" alt="PyroSwift horizontal lockup on dark Void surface">
          </div>
          <div class="stage-caption">
            <span id="mark-dark-label">DARKVOID / #08090C</span>
            <span>Dorsal slate lifted</span>
          </div>
        </div>
      </div>

      <div class="spec-table-wrap">
        <table class="spec-table">
          <thead>
            <tr>
              <th>Asset class</th>
              <th>Minimum size</th>
              <th>Wordmark ink height</th>
              <th>Rule</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td data-label="Asset class">Micro icon (Ember or Cobalt)</td>
              <td data-label="Minimum size"><code>16&ndash;31 px</code></td>
              <td data-label="Wordmark ink height">Symbol only</td>
              <td data-label="Rule">Use the 6-plane optical simplification; never shrink the 18-facet mesh</td>
            </tr>
            <tr>
              <td data-label="Asset class">Standalone symbol</td>
              <td data-label="Minimum size"><code>32 px+</code> / 8 mm print</td>
              <td data-label="Wordmark ink height">Symbol only</td>
              <td data-label="Rule">Preserve at least 8% visible mark height as external clear space</td>
            </tr>
            <tr>
              <td data-label="Asset class">Navigation lockup (Ember or Cobalt)</td>
              <td data-label="Minimum size"><code>160 px</code> width</td>
              <td data-label="Wordmark ink height"><code>14.34 px</code></td>
              <td data-label="Rule">120 px wordmark is rejected; switch to symbol-only below 160 px</td>
            </tr>
            <tr>
              <td data-label="Asset class">Full horizontal / Gallery lockup</td>
              <td data-label="Minimum size"><code>240 px</code> width</td>
              <td data-label="Wordmark ink height"><code>17.69 px</code> / <code>11.94 px</code></td>
              <td data-label="Rule">Keep 0.5&times; cap height clear space (1&times; on editorial spreads)</td>
            </tr>
          </tbody>
        </table>
      </div>

      <details class="proof-drawer">
        <summary>Inspect 1&times; pixel optical proof sheets (Ember, Cobalt, stencil, social crops)</summary>
        <div class="proof-grid">
          <figure>
            <img src="../assets/proofs/optical-proof-1x.png" width="1280" height="1160" loading="lazy" alt="Actual 1x pixel proof for Ember symbols and lockups">
            <figcaption><span>Ember 1&times; optical sheet</span><a href="../assets/proofs/optical-proof-1x.png" download>Download PNG</a></figcaption>
          </figure>
          <figure>
            <img src="../experiments/blue-combustion/proofs/01-icons-1x.png" width="1500" height="1200" loading="lazy" alt="Actual 1x pixel proof comparing Ember and Cobalt Thermal Seam icons from 16px to 64px">
            <figcaption><span>Ember vs. Cobalt 1&times; icon comparison</span><a href="../experiments/blue-combustion/proofs/01-icons-1x.png" download>Download PNG</a></figcaption>
          </figure>
          <figure>
            <img src="../assets/proofs/gallery-stencil-proof-1x.png" width="1200" height="420" loading="lazy" alt="240px gallery lockup floor and single-ink stencil proof">
            <figcaption><span>Gallery floor and knockout stencil</span><a href="../assets/proofs/gallery-stencil-proof-1x.png" download>Download PNG</a></figcaption>
          </figure>
          <figure>
            <img src="../assets/proofs/social-crop-study.png" width="1240" height="440" loading="lazy" alt="X header 1500x500 full view compared against 1120x500 center crop">
            <figcaption><span>Social banner safe-zone crop study</span><a href="../assets/proofs/social-crop-study.png" download>Download PNG</a></figcaption>
          </figure>
        </div>
      </details>
    </section>

    <section id="practices">
      <span class="section-index">04 / Three practices in context</span>
      <h2>Content leads. The thermal seam follows.</h2>
      <div class="practice-stack">
        <article class="spread">
          <figure class="spread-media">
            <img src="../assets/artwork/study-design-fold.jpg" width="1344" height="756" loading="lazy" alt="Folded matte anthracite sculpture on honed travertine limestone with an ember thermal edge and pinpoint cobalt highlight inside the crease">
          </figure>
          <div class="spread-body">
            <span class="spread-tag">01 / Design</span>
            <h3>Complex form, made intelligible.</h3>
            <p>Alabaster grounds and quiet negative space let tactile surfaces do the work. Warm Ember marks the exposed fold while Cobalt appears only at the hottest interior point, keeping total chroma restrained.</p>
            <div class="spread-meta">Default polarity: <code>data-vertical="design"</code> · Canvas <code>#F7F6F4</code></div>
          </div>
        </article>

        <article class="spread reverse">
          <figure class="spread-media">
            <img src="../assets/artwork/study-tech-seam.jpg" width="1376" height="768" loading="lazy" alt="Macro industrial photograph of two matte black anodized metal planes clamped in a machined steel fixture with a crisp cobalt thermal seam">
          </figure>
          <div class="spread-body">
            <span class="spread-tag cobalt">02 / Tech</span>
            <h3>Complex systems, made inspectable.</h3>
            <p>Dark Obsidian surfaces reduce glare in developer tools and telemetry workbenches. Ember retains primary actions and focus rings; Cobalt Flame marks calibration seams, research parameters, and R&amp;D specimens without colliding with cyan system info.</p>
            <div class="spread-meta">Default polarity: <code>data-vertical="tech"</code> · Canvas <code>#111317</code></div>
          </div>
        </article>

        <article class="spread">
          <figure class="spread-media">
            <img src="../assets/artwork/study-gaming-world.jpg" width="1376" height="768" loading="lazy" alt="Explorer standing on a basalt observatory walkway guided by a thin ember edge toward a distant chamber burning with blue-white flame">
          </figure>
          <div class="spread-body">
            <span class="spread-tag">03 / Gaming</span>
            <h3>Complex worlds, made discoverable.</h3>
            <p>Environmental cues replace noisy HUD overlays. An Ember line guides traversal and everyday player interaction; a contained Cobalt chamber signals a high-energy anomaly or narrative encounter.</p>
            <div class="spread-meta">Default polarity: <code>data-vertical="gaming"</code> · Canvas <code>#08090C</code></div>
          </div>
        </article>
      </div>
    </section>

    <section id="typography-social">
      <span class="section-index">05 / Type and digital presence</span>
      <h2>Three typefaces with clear jobs. Three verified avatar crops.</h2>
      <div class="type-row">
        <article class="type-card">
          <div class="type-sample display">Space Grotesk</div>
          <h3>Display and identity</h3>
          <p>Angular geometric terminals echo the faceted swift mark. Use bold for compact headings and regular for editorial display.</p>
        </article>
        <article class="type-card">
          <div class="type-sample body">Inter Regular</div>
          <h3>Editorial and UI prose</h3>
          <p>Default 16 px / 1.6 line-height across 60 to 68 character lines. Pair with Noto Sans CJK SC without forcing Latin letter spacing.</p>
        </article>
        <article class="type-card">
          <div class="type-sample mono">#EF4F24 / #214FDF</div>
          <h3>Specs and tabular data</h3>
          <p>Reserved for token paths, hex values, contrast numbers, and optical pixel specs. Avoid wide-tracked decorative uppercase headings.</p>
        </article>
      </div>

      <div class="social-showcase">
        <article class="social-card">
          <img src="../assets/social/avatars/pyroswift_avatar_xcom_circle_obsidian_primary.png" width="120" height="120" loading="lazy" alt="Circular Obsidian social avatar">
          <h3>Circular avatar (58% height)</h3>
          <p>Offset <code>-1.2% X, -1% Y</code> inside a 38% radius safe circle with a 2% anti-bleed ring. Upload the opaque master PNG for X, Discord, and YouTube.</p>
        </article>
        <article class="social-card">
          <img src="../assets/social/avatars/pyroswift_avatar_github_org_rounded_slate.png" width="120" height="120" loading="lazy" alt="GitHub Org dark micro avatar">
          <h3>GitHub Org (66% height)</h3>
          <p>Uses the 6-plane dark micro optical cut inside a 72% square safe box so pull-request list thumbnails stay crisp at 20 px.</p>
        </article>
        <article class="social-card">
          <img src="../assets/social/avatars/pyroswift_avatar_app_steam_borderless_master_1024.png" width="120" height="120" loading="lazy" alt="App Store and Steam borderless avatar">
          <h3>App and Steam (68% height)</h3>
          <p>Full 18-facet mark centered inside a 75% safe square with zero baked outer borders so OS store masks crop cleanly.</p>
        </article>
      </div>
    </section>

    <section id="library">
      <span class="section-index">06 / Asset library and tokens</span>
      <h2>Download the exact production file.</h2>
      <p style="color:var(--ps-text-secondary); margin-top:10px;">Filter by register or filename. Every asset below links directly to the repository source file.</p>

      <div class="library-controls">
        <div class="seg-group" role="group" aria-label="Filter asset categories">
          <button type="button" class="seg-btn" data-cat="all" aria-pressed="true">All (${assetCatalog.length})</button>
          <button type="button" class="seg-btn" data-cat="ember" aria-pressed="false">Ember marks</button>
          <button type="button" class="seg-btn cobalt" data-cat="cobalt" aria-pressed="false">Cobalt marks</button>
          <button type="button" class="seg-btn" data-cat="social" aria-pressed="false">Social</button>
          <button type="button" class="seg-btn" data-cat="tokens" aria-pressed="false">Tokens and specs</button>
        </div>
        <div class="search-field">
          <label for="asset-search">Filter by filename</label>
          <input id="asset-search" type="search" placeholder="e.g. cobalt, nav, tokens">
        </div>
      </div>

      <p id="library-count" class="library-status" aria-live="polite">Showing ${assetCatalog.length} of ${assetCatalog.length} files.</p>

      <ul id="asset-list" class="asset-list">
        ${assetCatalog
          .map(
            item => `<li class="asset-row" data-category="${item.category}" data-name="${esc(item.name.toLowerCase())} ${esc(item.kind.toLowerCase())}">
          <div class="asset-info">
            <code class="asset-name">${esc(item.name)}</code>
            <span class="asset-kind">${esc(item.categoryLabel)} · ${esc(item.kind)}</span>
          </div>
          <a class="asset-dl" href="${esc(item.rel)}" download>Download</a>
        </li>`
          )
          .join('\n        ')}
      </ul>

      <div id="empty-state" class="empty-state" role="status">
        <h3>No files match that filter.</h3>
        <p id="empty-reason" style="color:var(--ps-text-secondary);">Try another filename term or reset the category filter to view all ${assetCatalog.length} production files.</p>
        <button type="button" id="reset-filter" class="btn">Reset filter</button>
      </div>
    </section>
  </main>

  <footer>
    <div class="container footer-inner">
      <p>PyroSwift Studio Brand Visual Identity v${esc(version)}. Desktop sRGB and vector validation verified via <code>npm run validate</code>. Physical press/etch/embroidery samples, live social platform uploads, and unfamiliar-viewer sessions remain open acceptance gates.</p>
      <p><a href="specification.md">Specification</a> · <a href="PyroSwift_Brand_Identity_Manual.pdf" download>PDF Manual</a> · <a href="../DESIGN.md">DESIGN.md</a> · <a href="../LICENSE">License</a></p>
    </div>
  </footer>

  <div id="live-status" class="sr-only" aria-live="polite"></div>

  <script>
    const MODES = ${JSON.stringify(modeData)};
    const REGISTERS = {
      ember: {
        note: 'Default master across studio products, websites, banners, and social avatars. Outlined vector paths require zero client fonts.',
        lightSym: '../assets/logos/symbols/pyroswift_symbol_standalone_positive_RGB.svg',
        lightLockup: '../assets/logos/lockups/pyroswift_lockup_horizontal_positive_RGB.svg',
        darkSym: '../assets/logos/symbols/pyroswift_symbol_standalone_darkvoid_RGB.svg',
        darkLockup: '../assets/logos/lockups/pyroswift_lockup_horizontal_darkvoid_RGB.svg',
        lightLabel: 'EMBER POSITIVE / #F7F6F4',
        darkLabel: 'EMBER DARKVOID / #08090C',
      },
      cobalt: {
        note: 'Approved secondary mark for R&D publications, engineering benchmarks, and precision tool editions. Never pair side by side with the Ember mark as competing headers.',
        lightSym: '../assets/logos/symbols/pyroswift_symbol_cobalt-seam_positive_RGB.svg',
        lightLockup: '../assets/logos/lockups/pyroswift_lockup_cobalt-seam_horizontal_positive_RGB.svg',
        darkSym: '../assets/logos/symbols/pyroswift_symbol_cobalt-seam_darkvoid_RGB.svg',
        darkLockup: '../assets/logos/lockups/pyroswift_lockup_cobalt-seam_horizontal_darkvoid_RGB.svg',
        lightLabel: 'COBALT SEAM POSITIVE / #F7F6F4',
        darkLabel: 'COBALT SEAM DARKVOID / #08090C',
      },
      mono: {
        note: 'Single-ink knockout stencil and monochrome marks for embossing, laser etching, screen print, and embroidery. Establish apex tolerance on a physical sample.',
        lightSym: '../assets/logos/symbols/pyroswift_symbol_stencil_1color_knockout.svg',
        lightLockup: '../assets/logos/symbols/pyroswift_symbol_standalone_mono-obsidian_RGB.svg',
        darkSym: '../assets/logos/symbols/pyroswift_symbol_standalone_mono-alabaster_RGB.svg',
        darkLockup: '../assets/logos/symbols/pyroswift_symbol_standalone_wireframe_RGB.svg',
        lightLabel: 'SINGLE-INK STENCIL + MONO OBSIDIAN',
        darkLabel: 'MONO ALABASTER + WIREFRAME',
      }
    };

    const navLogo = document.getElementById('nav-logo');
    const liveStatus = document.getElementById('live-status');

    function setMode(modeKey) {
      const m = MODES[modeKey];
      if (!m) return;
      document.documentElement.dataset.vertical = m.vertical;
      const dark = m.vertical !== 'design';
      navLogo.src = dark
        ? '../assets/logos/lockups/pyroswift_lockup_horizontal-nav_darkvoid_RGB.svg'
        : '../assets/logos/lockups/pyroswift_lockup_horizontal-nav_positive_RGB.svg';
      document.querySelectorAll('[data-mode]').forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.dataset.mode === modeKey));
      });
      document.querySelectorAll('[data-role-hex]').forEach(el => {
        el.textContent = m.tokens[el.dataset.roleHex] || '';
      });
      document.querySelectorAll('[data-role-ratio]').forEach(el => {
        const r = m.ratios[el.dataset.roleRatio];
        el.textContent = r ? ('Min ' + r + ':1') : 'Surface role';
      });
      liveStatus.textContent = 'Switched Brand Book preview to ' + m.label;
    }

    document.querySelectorAll('[data-mode]').forEach(btn => {
      btn.addEventListener('click', () => setMode(btn.dataset.mode));
    });

    function setRegister(key) {
      const r = REGISTERS[key];
      if (!r) return;
      document.getElementById('register-note').textContent = r.note;
      document.getElementById('mark-light-sym').src = r.lightSym;
      document.getElementById('mark-light-lockup').src = r.lightLockup;
      document.getElementById('mark-dark-sym').src = r.darkSym;
      document.getElementById('mark-dark-lockup').src = r.darkLockup;
      document.getElementById('mark-light-label').textContent = r.lightLabel;
      document.getElementById('mark-dark-label').textContent = r.darkLabel;
      document.querySelectorAll('[data-register]').forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.dataset.register === key));
      });
      liveStatus.textContent = 'Showing ' + key + ' mark register';
    }

    document.querySelectorAll('[data-register]').forEach(btn => {
      btn.addEventListener('click', () => setRegister(btn.dataset.register));
    });

    document.querySelectorAll('.copy-btn').forEach(btn => {
      const original = btn.textContent;
      btn.addEventListener('click', async () => {
        const val = btn.dataset.copy;
        try {
          await navigator.clipboard.writeText(val);
        } catch {
          /* Clipboard API may be restricted on file://; still confirm selected string */
        }
        btn.textContent = 'Copied ' + val;
        liveStatus.textContent = 'Copied ' + val;
        setTimeout(() => { btn.textContent = original; }, 1600);
      });
    });

    let activeCat = 'all';
    const searchInput = document.getElementById('asset-search');
    const rows = [...document.querySelectorAll('#asset-list .asset-row')];
    const countEl = document.getElementById('library-count');
    const emptyEl = document.getElementById('empty-state');
    const emptyReason = document.getElementById('empty-reason');

    function filterAssets() {
      const q = searchInput.value.trim().toLowerCase();
      let shown = 0;
      rows.forEach(row => {
        const catOk = activeCat === 'all' || row.dataset.category === activeCat;
        const textOk = !q || row.dataset.name.includes(q);
        const visible = catOk && textOk;
        row.style.display = visible ? '' : 'none';
        if (visible) shown++;
      });
      countEl.textContent = 'Showing ' + shown + ' of ' + rows.length + ' files.';
      if (shown === 0) {
        emptyEl.classList.add('visible');
        emptyReason.textContent = q
          ? 'No files match "' + searchInput.value.trim() + '". Clear the search or pick All categories.'
          : 'No files in this category. Pick All categories to browse all ' + rows.length + ' files.';
      } else {
        emptyEl.classList.remove('visible');
      }
    }

    document.querySelectorAll('[data-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeCat = btn.dataset.cat;
        document.querySelectorAll('[data-cat]').forEach(b => {
          b.setAttribute('aria-pressed', String(b.dataset.cat === activeCat));
        });
        filterAssets();
      });
    });

    searchInput.addEventListener('input', filterAssets);
    searchInput.addEventListener('keydown', e => {
      if (e.key === 'Escape' && searchInput.value) {
        searchInput.value = '';
        filterAssets();
      }
    });

    document.getElementById('reset-filter').addEventListener('click', () => {
      activeCat = 'all';
      searchInput.value = '';
      document.querySelectorAll('[data-cat]').forEach(b => {
        b.setAttribute('aria-pressed', String(b.dataset.cat === 'all'));
      });
      filterAssets();
      searchInput.focus();
    });

    setMode('design-alabaster');
  </script>
</body>
</html>
`;

writeFileSync(join(DOCS, 'index.html'), interactiveHtml, 'utf8');
console.log(`Wrote docs/index.html (${interactiveHtml.length.toLocaleString()} bytes)`);

// Build 10-page landscape A4 PDF Brand Book via headless Chrome
const printHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>PyroSwift Studio Brand Book v${esc(version)}</title>
  <style>
    @page { size: 297mm 210mm; margin: 0; }
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .page {
      width: 297mm;
      height: 210mm;
      padding: 12mm 14mm 11mm;
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
    }
    .page:last-child { page-break-after: auto; break-after: auto; }
    .light { background: #F7F6F4; color: #0F0F13; }
    .dark { background: #111317; color: #F7F6F4; }
    .void { background: #08090C; color: #F7F6F4; }

    .p-head, .p-foot {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: 'JetBrains Mono', 'SF Mono', Menlo, monospace;
      font-size: 7.5pt;
      letter-spacing: 0.04em;
    }
    .p-head {
      padding-bottom: 3.5mm;
      border-bottom: 0.35mm solid #DDD9D0;
      color: #4A4E57;
    }
    .dark .p-head, .void .p-head { border-color: #353D4B; color: #BAC2D0; }
    .p-foot {
      padding-top: 3mm;
      border-top: 0.35mm solid #DDD9D0;
      color: #4A4E57;
    }
    .dark .p-foot, .void .p-foot { border-color: #353D4B; color: #BAC2D0; }

    .p-body {
      flex: 1;
      padding: 6mm 0 4mm;
      display: flex;
      flex-direction: column;
      justify-content: center;
      min-height: 0;
    }

    h1, h2, h3 {
      font-family: 'Space Grotesk', 'Avenir Next', 'Helvetica Neue', Arial, sans-serif;
      margin: 0;
      letter-spacing: -0.03em;
      line-height: 1.05;
    }
    h1 { font-size: 40pt; font-weight: 700; }
    h2 { font-size: 24pt; font-weight: 700; margin-bottom: 3mm; }
    h3 { font-size: 13pt; font-weight: 600; margin-bottom: 1.5mm; }
    p { margin: 0; font-size: 9.5pt; line-height: 1.5; color: #4A4E57; }
    .dark p, .void p { color: #BAC2D0; }
    code { font-family: 'JetBrains Mono', 'SF Mono', Menlo, monospace; font-size: 8.2pt; }

    /* Cover */
    .cover-grid {
      display: grid;
      grid-template-columns: 1.02fr 1.18fr;
      gap: 10mm;
      height: 100%;
      align-items: center;
    }
    .cover-left { display: flex; flex-direction: column; gap: 6mm; }
    .dual-rule { display: flex; width: 42mm; height: 1.6mm; }
    .dual-rule span:first-child { flex: 0.65; background: #EF4F24; }
    .dual-rule span:last-child { flex: 0.35; background: #214FDF; }
    .cover-img {
      width: 100%;
      height: 146mm;
      object-fit: cover;
      display: block;
      border: 0.35mm solid #DDD9D0;
    }

    /* Two-column / three-column utilities */
    .cols-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8mm; align-items: start; }
    .cols-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6mm; align-items: stretch; }
    .spread-img {
      width: 100%;
      height: 122mm;
      object-fit: cover;
      display: block;
      border: 0.35mm solid #353D4B;
    }
    .light .spread-img { border-color: #DDD9D0; }

    .card {
      background: #FFFFFF;
      border: 0.35mm solid #8A8479;
      padding: 4.5mm;
      border-radius: 1mm;
    }
    .dark .card { background: #1A1D24; border-color: #6D7688; }
    .void .card { background: #13161E; border-color: #6D7688; }

    .prop-bar { display: flex; height: 6mm; border: 0.35mm solid #8A8479; margin: 3.5mm 0 2.5mm; }
    .prop-bar .n { width: 80%; background: #FFFFFF; }
    .prop-bar .s { width: 15%; background: #33373E; }
    .prop-bar .e { width: 3.2%; background: #EF4F24; }
    .prop-bar .c { width: 1.8%; background: #214FDF; }

    table.ptable {
      width: 100%;
      border-collapse: collapse;
      font-size: 8.5pt;
      margin-top: 3mm;
    }
    table.ptable th, table.ptable td {
      padding: 2.3mm 2.5mm;
      text-align: left;
      border-bottom: 0.25mm solid #DDD9D0;
    }
    .dark table.ptable th, .dark table.ptable td { border-color: #353D4B; }
    table.ptable th { font-weight: 600; color: #4A4E57; }
    .dark table.ptable th { color: #BAC2D0; }

    .swatch-strip {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 2.5mm;
      margin-top: 3mm;
    }
    .sw-item {
      display: flex;
      align-items: center;
      gap: 2.5mm;
      font-size: 7.8pt;
    }
    .sw-box {
      width: 7mm;
      height: 7mm;
      border: 0.25mm solid #6D7688;
      flex-shrink: 0;
    }
    .mark-box {
      padding: 5mm;
      border: 0.35mm solid #8A8479;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 3mm;
      height: 62mm;
    }
    .mark-box.mb-light { background: #FFFFFF; color: #0F0F13; }
    .mark-box.mb-dark { background: #08090C; color: #F7F6F4; border-color: #6D7688; }
    .mark-box-art {
      display: flex;
      align-items: center;
      justify-content: space-around;
      gap: 4mm;
      flex: 1;
    }
    .mark-box-foot {
      font-family: 'JetBrains Mono', monospace;
      font-size: 7.5pt;
      opacity: 0.85;
      border-top: 0.25mm solid currentColor;
      padding-top: 2mm;
      display: flex;
      justify-content: space-between;
    }
    .badge-line {
      height: 1.1mm;
      width: 14mm;
      margin-bottom: 2.5mm;
    }
  </style>
</head>
<body>
  <!-- Page 01: Cover -->
  <section class="page light">
    <div class="p-head"><span>PYROSWIFT STUDIO</span><span>BRAND VISUAL IDENTITY MANUAL · v${esc(version)}</span></div>
    <div class="p-body">
      <div class="cover-grid">
        <div class="cover-left">
          <img src="../assets/logos/lockups/pyroswift_lockup_horizontal-nav_positive_RGB.svg" style="width:46mm; height:auto;" alt="PyroSwift Studio">
          <div class="dual-rule"><span></span><span></span></div>
          <h1>One silhouette.<br>Two temperatures.</h1>
          <p style="font-size:11pt; max-width:44ch;">Unified dual-temperature identity manual for PyroSwift Studio across Design, Tech, and Gaming. Ember anchors the studio mark and primary actions; Cobalt Flame marks peak-heat precision across research and engineering.</p>
          <div style="margin-top:4mm; font-family:'JetBrains Mono',monospace; font-size:8pt; color:#4A4E57;">
            RELEASE ${esc(version)} · W3C DTCG 2025.10 · SRGB VERIFIED
          </div>
        </div>
        <img class="cover-img" src="../assets/artwork/study-dual-thermal.jpg" alt="Dual-temperature architectural material study">
      </div>
    </div>
    <div class="p-foot"><span>PYROSWIFT STUDIO BRAND BOOK</span><span>01 / 10</span></div>
  </section>

  <!-- Page 02: Dual-Temperature Brand Thesis -->
  <section class="page light">
    <div class="p-head"><span>01 / SYSTEM ARCHITECTURE</span><span>DUAL-TEMPERATURE COMBUSTION</span></div>
    <div class="p-body">
      <h2>Ember and Cobalt Flame share one discipline.</h2>
      <p style="max-width:78ch; margin-bottom:5mm;">Combustion runs across two physical registers: warm Ember ignition and higher-energy Cobalt flame. Both live inside one visual system governed by strict surface proportion and clear functional ownership.</p>

      <div class="prop-bar"><span class="n"></span><span class="s"></span><span class="e"></span><span class="c"></span></div>
      <div style="display:flex; gap:10mm; font-family:'JetBrains Mono',monospace; font-size:8pt; color:#4A4E57; margin-bottom:6mm;">
        <span>80%+ NEUTRAL GROUND</span>
        <span>15% GRAPHITE / SLATE STRUCTURE</span>
        <span style="color:#B8320E;">EMBER (PRIMARY &le;5% COMBINED)</span>
        <span style="color:#163EAA;">COBALT FLAME (SECONDARY)</span>
      </div>

      <div class="cols-2">
        <div class="card">
          <div class="badge-line" style="background:#EF4F24;"></div>
          <h3>Ember owns studio presence and action</h3>
          <p>Use Ember for the canonical master swift, social profiles, primary CTAs, keyboard focus rings, and everyday navigation cues. White ink fails AA on raw Ember; pair dark ink #08090C on #FF5E2B (6.53:1) or use #B8320E text on Alabaster (5.55:1).</p>
        </div>
        <div class="card">
          <div class="badge-line" style="background:#214FDF;"></div>
          <h3>Cobalt Flame owns peak-heat precision</h3>
          <p>Use Cobalt Flame for R&amp;D publications, engineering calibration highlights, telemetry callouts, and named world anomalies. Cobalt never replaces primary CTAs or generic cyan system info states.</p>
        </div>
      </div>

      <table class="ptable" style="margin-top:5mm;">
        <thead><tr><th>Practice</th><th>Audience</th><th>Focus</th><th>Default polarity</th><th>Thermal balance</th></tr></thead>
        <tbody>
          <tr><td><strong>Design</strong></td><td>Readers and makers</td><td>Complex form, made intelligible.</td><td><code>design-alabaster</code> (#F7F6F4)</td><td>Ember fold lead; pinpoint Cobalt accent</td></tr>
          <tr><td><strong>Tech</strong></td><td>Builders and operators</td><td>Complex systems, made inspectable.</td><td><code>tech-obsidian</code> (#111317)</td><td>Ember CTAs/focus; Cobalt precision seams</td></tr>
          <tr><td><strong>Gaming</strong></td><td>Players and worldbuilders</td><td>Complex worlds, made discoverable.</td><td><code>gaming-void</code> (#08090C)</td><td>Ember player route; Cobalt chamber anomaly</td></tr>
        </tbody>
      </table>
    </div>
    <div class="p-foot"><span>PYROSWIFT STUDIO BRAND BOOK</span><span>02 / 10</span></div>
  </section>

  <!-- Page 03: Color System & Verified Contrast -->
  <section class="page light">
    <div class="p-head"><span>02 / COLOR AND ACCESSIBILITY</span><span>MEASURED SRGB POLARITIES</span></div>
    <div class="p-body">
      <h2>Three polarities. Verified contrast on every role.</h2>
      <p style="margin-bottom:5mm;">Every semantic text role clears WCAG AA (&ge;4.5:1) and every interactive control border and thermal signal clears WCAG 1.4.11 (&ge;3.0:1) on both canvas and elevated panel, checked automatically by <code>npm run validate</code>.</p>

      <div class="cols-3">
        ${['design-alabaster', 'tech-obsidian', 'gaming-void']
          .map(k => {
            const m = modeData[k];
            const t = m.tokens;
            const dark = k !== 'design-alabaster';
            return `<div style="background:${t['surface.canvas']}; color:${t['text.primary']}; border:0.4mm solid ${t['border.control']}; padding:4.5mm; border-radius:1mm; display:flex; flex-direction:column; justify-content:space-between;">
          <div>
            <div style="font-family:'JetBrains Mono',monospace; font-size:7.5pt; color:${t['text.secondary']}; margin-bottom:1.5mm;">${k.toUpperCase()}</div>
            <h3 style="color:${t['text.primary']}; font-size:13pt;">${m.label}</h3>
            <div style="background:${t['surface.elevated']}; border:0.35mm solid ${t['border.control']}; padding:3mm; margin-top:3mm;">
              <div style="font-weight:700; font-size:9pt; color:${t['text.primary']};">Primary ink ${t['text.primary']}</div>
              <div style="font-size:8pt; color:${t['text.secondary']}; margin-top:1mm;">Secondary ${t['text.secondary']}</div>
              <div style="display:flex; gap:4mm; margin-top:2mm; font-size:8pt; font-weight:600;">
                <span style="color:${t['text.accent']};">Ember ${t['text.accent']}</span>
                <span style="color:${t['text.cobalt']};">Cobalt ${t['text.cobalt']}</span>
              </div>
            </div>
            <div class="swatch-strip">
              <div class="sw-item"><span class="sw-box" style="background:${t['signal.ember']};"></span><div><strong>Ember</strong><br><code>${t['signal.ember']}</code></div></div>
              <div class="sw-item"><span class="sw-box" style="background:${t['signal.cobalt']};"></span><div><strong>Cobalt</strong><br><code>${t['signal.cobalt']}</code></div></div>
              <div class="sw-item"><span class="sw-box" style="background:${t['border.control']};"></span><div><strong>Control</strong><br><code>${t['border.control']}</code></div></div>
              <div class="sw-item"><span class="sw-box" style="background:${t['surface.elevated']};"></span><div><strong>Panel</strong><br><code>${t['surface.elevated']}</code></div></div>
            </div>
          </div>
          <div style="margin-top:3.5mm; padding-top:2.5mm; border-top:0.25mm solid ${dark ? '#353D4B' : '#DDD9D0'}; font-family:'JetBrains Mono',monospace; font-size:7.3pt; color:${t['text.secondary']};">
            Ember text ${m.ratios['text.accent']}:1 · Cobalt text ${m.ratios['text.cobalt']}:1 · Border ${m.ratios['border.control']}:1
          </div>
        </div>`;
          })
          .join('')}
      </div>

      <div class="card" style="margin-top:5mm; display:flex; justify-content:space-between; align-items:center; gap:8mm;">
        <p style="font-size:8.5pt;"><strong>Status hues stay orthogonal:</strong> pair Success (<code>#1F9D6B</code>), Info (<code>#28B5E1</code>), Warning (<code>#E5A91A</code>), and Destructive (<code>#E12D53</code>) with explicit text labels and icons. Raw info cyan on Alabaster measures 2.21:1 and is never small text.</p>
        <div style="display:flex; gap:3mm; flex-shrink:0;">
          <span class="sw-box" style="background:#1F9D6B;"></span>
          <span class="sw-box" style="background:#28B5E1;"></span>
          <span class="sw-box" style="background:#E5A91A;"></span>
          <span class="sw-box" style="background:#E12D53;"></span>
        </div>
      </div>
    </div>
    <div class="p-foot"><span>PYROSWIFT STUDIO BRAND BOOK</span><span>03 / 10</span></div>
  </section>

  <!-- Page 04: Master Mark & Approved Cobalt Secondary Mark -->
  <section class="page light">
    <div class="p-head"><span>03 / MARK SYSTEM</span><span>EMBER MASTER + COBALT THERMAL SEAM</span></div>
    <div class="p-body">
      <h2>Two approved color marks. Zero silhouette drift.</h2>
      <p style="margin-bottom:5mm;">Every approved mark uses the exact 18-facet canonical swift. The Cobalt Thermal Seam mark shifts only the ventral belly keel to flat Cobalt and keeps remaining edges neutral. Blue Ignition (gradient core) was retired because its pale core fails contrast on light paper (1.03:1).</p>

      <div class="cols-2">
        <div class="mark-box mb-light">
          <div class="mark-box-art">
            <img src="../assets/logos/symbols/pyroswift_symbol_standalone_positive_RGB.svg" style="height:34mm; width:auto;" alt="Ember positive mark">
            <img src="../assets/logos/lockups/pyroswift_lockup_horizontal_positive_RGB.svg" style="width:62mm; height:auto;" alt="Ember positive lockup">
          </div>
          <div class="mark-box-foot"><span>MASTER MARK / EMBER POSITIVE</span><span>DEFAULT STUDIO MARK</span></div>
        </div>
        <div class="mark-box mb-dark">
          <div class="mark-box-art">
            <img src="../assets/logos/symbols/pyroswift_symbol_standalone_darkvoid_RGB.svg" style="height:34mm; width:auto;" alt="Ember darkvoid mark">
            <img src="../assets/logos/lockups/pyroswift_lockup_horizontal_darkvoid_RGB.svg" style="width:62mm; height:auto;" alt="Ember darkvoid lockup">
          </div>
          <div class="mark-box-foot"><span>MASTER MARK / EMBER DARKVOID</span><span>LIFTED DORSAL SLATE</span></div>
        </div>
        <div class="mark-box mb-light">
          <div class="mark-box-art">
            <img src="../assets/logos/symbols/pyroswift_symbol_cobalt-seam_positive_RGB.svg" style="height:34mm; width:auto;" alt="Cobalt positive mark">
            <img src="../assets/logos/lockups/pyroswift_lockup_cobalt-seam_horizontal_positive_RGB.svg" style="width:62mm; height:auto;" alt="Cobalt positive lockup">
          </div>
          <div class="mark-box-foot"><span>SECONDARY MARK / COBALT SEAM POSITIVE</span><span>R&amp;D + PRECISION EDITIONS</span></div>
        </div>
        <div class="mark-box mb-dark">
          <div class="mark-box-art">
            <img src="../assets/logos/symbols/pyroswift_symbol_cobalt-seam_darkvoid_RGB.svg" style="height:34mm; width:auto;" alt="Cobalt darkvoid mark">
            <img src="../assets/logos/lockups/pyroswift_lockup_cobalt-seam_horizontal_darkvoid_RGB.svg" style="width:62mm; height:auto;" alt="Cobalt darkvoid lockup">
          </div>
          <div class="mark-box-foot"><span>SECONDARY MARK / COBALT SEAM DARKVOID</span><span>NEVER COMPETE ON ONE HEADER</span></div>
        </div>
      </div>
    </div>
    <div class="p-foot"><span>PYROSWIFT STUDIO BRAND BOOK</span><span>04 / 10</span></div>
  </section>

  <!-- Page 05: Construction, Clear Space & Optical Floors -->
  <section class="page light">
    <div class="p-head"><span>04 / OPTICAL FLOORS</span><span>MEASURED SIZING AND STENCIL FALLBACK</span></div>
    <div class="p-body">
      <h2>Choose the optical cut before scaling.</h2>
      <div class="cols-2" style="margin-top:3mm; align-items:center;">
        <div>
          <p style="margin-bottom:4mm;">Visible polygon bounds span <code>(21, 21)</code> to <code>(740, 804)</code> inside the <code>760 &times; 825</code> grid. Reserve at least <code>0.5&times;</code> cap height around lockups (<code>1&times;</code> in print) and <code>8%</code> mark height around standalone symbols.</p>
          <table class="ptable">
            <thead><tr><th>Lockup / Mark</th><th>Min width</th><th>Ink height</th></tr></thead>
            <tbody>
              <tr><td>Micro 6-plane cut</td><td><code>16&ndash;31 px</code></td><td>Symbol only</td></tr>
              <tr><td>Standalone 18-facet</td><td><code>32 px+</code> / 8 mm</td><td>Symbol only</td></tr>
              <tr><td>Horizontal nav (Ember / Cobalt)</td><td><code>160 px</code></td><td><code>14.34 px</code></td></tr>
              <tr><td>Compact vertical</td><td><code>160 px</code></td><td><code>15.90 px</code></td></tr>
              <tr><td>Full horizontal (Ember / Cobalt)</td><td><code>240 px</code></td><td><code>17.69 px</code></td></tr>
              <tr><td>Gallery vertical</td><td><code>240 px</code></td><td><code>11.94 px</code></td></tr>
            </tbody>
          </table>
          <div class="card" style="margin-top:4mm; display:flex; align-items:center; gap:5mm;">
            <img src="../assets/logos/symbols/pyroswift_symbol_stencil_1color_knockout.svg" style="width:18mm; height:auto;" alt="Knockout stencil">
            <p style="font-size:8.3pt;"><strong>Single-ink fallback:</strong> use the knockout stencil for one-ink print, laser etch, or embroidery. Confirm physical apex tolerance on a real press or stitch sample.</p>
          </div>
        </div>
        <div class="card" style="padding:3mm;">
          <img src="../assets/proofs/optical-proof-1x.png" style="width:100%; height:auto; display:block;" alt="1x optical proof preview">
          <p style="font-size:7.5pt; margin-top:2mm; font-family:'JetBrains Mono',monospace;">Scaled manual preview. Inspect assets/proofs/optical-proof-1x.png at 100% zoom for true pixel rendering.</p>
        </div>
      </div>
    </div>
    <div class="p-foot"><span>PYROSWIFT STUDIO BRAND BOOK</span><span>05 / 10</span></div>
  </section>

  <!-- Page 06: Typography, Spacing & Motion -->
  <section class="page light">
    <div class="p-head"><span>05 / TYPOGRAPHY AND SYSTEM RHYTHM</span><span>TYPE, GRID, RADII, AND MOTION</span></div>
    <div class="p-body">
      <h2>Orthogonal typography built for reading.</h2>
      <div class="cols-3" style="margin-top:4mm;">
        <div class="card">
          <div style="font-family:'Space Grotesk',sans-serif; font-size:22pt; font-weight:700; margin-bottom:2mm;">Space Grotesk</div>
          <h3>Display and wordmarks</h3>
          <p>Angular geometric terminals echo the swift facets. Use bold for compact headings, regular for large editorial statements, and avoid all-caps paragraphs.</p>
        </div>
        <div class="card">
          <div style="font-family:'Inter',sans-serif; font-size:22pt; font-weight:500; margin-bottom:2mm;">Inter 16 / 1.6</div>
          <h3>Body and UI copy</h3>
          <p>High x-height clarity across Alabaster and Obsidian. Keep prose within 60 to 68 characters per line and fall back cleanly to Noto Sans CJK SC without Latin tracking.</p>
        </div>
        <div class="card">
          <div style="font-family:'JetBrains Mono',monospace; font-size:17pt; font-weight:600; margin-bottom:2mm;">#EF4F24 / #214FDF</div>
          <h3>Technical metadata</h3>
          <p>Tabular numerals for token paths, hex values, contrast scores, and optical floors. Never used for giant decorative headings or wide-tracked eyebrows.</p>
        </div>
      </div>

      <div class="cols-3" style="margin-top:5mm;">
        <div class="card">
          <h3>Spacing unit: 8 px</h3>
          <p><code>--ps-unit: 8px</code> governs layout rhythm, with 4 px half-units permitted in compact engineering panels. Minimum interactive touch target: 44 &times; 44 px.</p>
        </div>
        <div class="card">
          <h3>Corner radii: 0 / 2 / 4 px</h3>
          <p><code>0 px</code> for photography and architectural frames, <code>2 px</code> for elevated panels, and <code>4 px</code> for interactive controls. Never pill-shape every component.</p>
        </div>
        <div class="card">
          <h3>Motion dial: MOTION 1</h3>
          <p>State feedback only: <code>180 ms</code> micro snap, <code>360 ms</code> panel glide, <code>620 ms</code> hero transition. Zero looping pulses; honor <code>prefers-reduced-motion</code>.</p>
        </div>
      </div>
    </div>
    <div class="p-foot"><span>PYROSWIFT STUDIO BRAND BOOK</span><span>06 / 10</span></div>
  </section>

  <!-- Page 07: Practice 01 - Design -->
  <section class="page light">
    <div class="p-head"><span>06 / PRACTICE 01 · DESIGN</span><span>ALABASTER POLARITY · FORM</span></div>
    <div class="p-body">
      <div class="cols-2" style="grid-template-columns: 0.72fr 1.28fr; align-items:center;">
        <div style="display:flex; flex-direction:column; gap:4mm;">
          <div class="badge-line" style="background:#EF4F24;"></div>
          <h2>Complex form, made intelligible.</h2>
          <p>Editorial layouts lead with generous warm Alabaster space (<code>#F7F6F4</code>), tactile paper and stone surfaces, and high-contrast Obsidian ink (<code>#0F0F13</code>).</p>
          <p>Ember marks the primary architectural fold while a pinpoint Cobalt interior highlight hints at higher thermal energy without flooding the page.</p>
          <div class="card" style="margin-top:2mm;">
            <div style="font-family:'JetBrains Mono',monospace; font-size:7.8pt; color:#4A4E57;">MODE: design-alabaster</div>
            <div style="font-size:8.5pt; margin-top:1.5mm;">Canvas <code>#F7F6F4</code> · Ember ink <code>#B8320E</code> (5.55:1) · Cobalt ink <code>#163EAA</code> (8.44:1)</div>
          </div>
        </div>
        <img class="spread-img" src="../assets/artwork/study-design-fold.jpg" alt="Folded anthracite sculpture on limestone plinth">
      </div>
    </div>
    <div class="p-foot"><span>CONCEPT EDITORIAL STUDY · NOT A FABRICATION PHOTOGRAPH</span><span>07 / 10</span></div>
  </section>

  <!-- Page 08: Practice 02 - Tech -->
  <section class="page dark">
    <div class="p-head"><span>07 / PRACTICE 02 · TECH</span><span>OBSIDIAN POLARITY · SYSTEMS</span></div>
    <div class="p-body">
      <div class="cols-2" style="grid-template-columns: 1.22fr 0.78fr; align-items:center;">
        <img class="spread-img" src="../assets/artwork/study-tech-seam.jpg" alt="Machined obsidian plates with cobalt thermal seam">
        <div style="display:flex; flex-direction:column; gap:4mm;">
          <div class="badge-line" style="background:#75A7FF;"></div>
          <h2>Complex systems, made inspectable.</h2>
          <p>Developer tools and telemetry surfaces run on Engineering Slate (<code>#111317</code>) and elevated panels (<code>#1A1D24</code>) with accessible 3:1+ control borders (<code>#6D7688</code>).</p>
          <p>Ember remains the primary action and keyboard focus role. Cobalt Flame marks precision seams, calibration focus, and R&amp;D inspection panes.</p>
          <div class="card" style="margin-top:1mm;">
            <div style="font-family:'JetBrains Mono',monospace; font-size:7.8pt; color:#9BC5FF;">ROLE SEPARATION</div>
            <div style="font-size:8.3pt; color:#F7F6F4; margin-top:2mm; line-height:1.55;">
              <code>--ps-signal-ember</code> #FF5E2B · CTA + focus<br>
              <code>--ps-signal-cobalt</code> #75A7FF · Precision seam<br>
              <code>--ps-status-info</code> #28B5E1 · Label + info icon<br>
              <code>--ps-status-success</code> #1F9D6B · Label + check
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="p-foot"><span>CONCEPT INDUSTRIAL STUDY · SEMANTIC ROLES VERIFIED ON SRGB</span><span>08 / 10</span></div>
  </section>

  <!-- Page 09: Practice 03 - Gaming -->
  <section class="page void">
    <div class="p-head"><span>08 / PRACTICE 03 · GAMING</span><span>DEEP VOID POLARITY · WORLDS</span></div>
    <div class="p-body">
      <div class="cols-2" style="grid-template-columns: 0.75fr 1.25fr; align-items:center;">
        <div style="display:flex; flex-direction:column; gap:4mm;">
          <div class="dual-rule"><span></span><span></span></div>
          <h2>Complex worlds, made discoverable.</h2>
          <p>Interactive worlds use Deep Void (<code>#08090C</code>) to keep screen chrome quiet so environmental architecture guides attention.</p>
          <p>Here both thermal registers work together cleanly: the narrow Ember seam anchors the navigable path while the distant Cobalt chamber defines a bounded anomaly encounter.</p>
          <div class="card" style="margin-top:2mm;">
            <div style="font-family:'JetBrains Mono',monospace; font-size:7.8pt; color:#FF5E2B;">EMBER = ROUTE &amp; STUDIO OWNERSHIP</div>
            <div style="font-family:'JetBrains Mono',monospace; font-size:7.8pt; color:#9BC5FF; margin-top:1.5mm;">COBALT = BOUNDED ANOMALY EVENT</div>
          </div>
        </div>
        <img class="spread-img" src="../assets/artwork/study-gaming-world.jpg" alt="Volcanic observatory walkway with ember edge and distant blue chamber">
      </div>
    </div>
    <div class="p-foot"><span>ORIGINAL ENVIRONMENT CONCEPT · NOT IN-GAME FOOTAGE</span><span>09 / 10</span></div>
  </section>

  <!-- Page 10: Digital Presence, Tokens & Release Governance -->
  <section class="page light">
    <div class="p-head"><span>09 / PRESENCE AND GOVERNANCE</span><span>SOCIAL MASTERS, TOKENS, AND GATES</span></div>
    <div class="p-body">
      <h2>Ship verified tokens and upload-ready masters.</h2>
      <div class="cols-2" style="margin-top:3mm;">
        <div>
          <h3>Social avatar geometry (1024 &times; 1024 masters)</h3>
          <div style="display:flex; gap:4mm; margin:3mm 0;">
            <img src="../assets/social/avatars/pyroswift_avatar_xcom_circle_obsidian_primary.png" style="width:26mm; height:26mm; border:0.25mm solid #8A8479;" alt="Circular avatar">
            <img src="../assets/social/avatars/pyroswift_avatar_github_org_rounded_slate.png" style="width:26mm; height:26mm; border:0.25mm solid #8A8479;" alt="GitHub avatar">
            <img src="../assets/social/avatars/pyroswift_avatar_app_steam_borderless_master_1024.png" style="width:26mm; height:26mm; border:0.25mm solid #8A8479;" alt="App avatar">
          </div>
          <table class="ptable">
            <thead><tr><th>Format</th><th>Mark height</th><th>Offset (X, Y)</th><th>Safe zone</th></tr></thead>
            <tbody>
              <tr><td>Circular (X/Discord)</td><td>58%</td><td>-1.2%, -1%</td><td>r = 38%; 2% ring</td></tr>
              <tr><td>GitHub Org</td><td>66%</td><td>-1%, -1%</td><td>72% box; 6-plane micro</td></tr>
              <tr><td>App / Steam</td><td>68%</td><td>-1%, -1%</td><td>75% box; borderless</td></tr>
            </tbody>
          </table>
          <img src="../assets/social/banners/pyroswift_banner_xcom_header_1500x500.png" style="width:100%; height:auto; margin-top:4mm; border:0.25mm solid #8A8479;" alt="X header banner 1500x500">
        </div>
        <div style="display:flex; flex-direction:column; gap:4mm;">
          <div class="card">
            <h3>Consume DTCG 2025.10 tokens</h3>
            <p style="font-family:'JetBrains Mono',monospace; font-size:7.6pt; color:#0F0F13; margin-top:2mm; line-height:1.55;">
              npm install github:PyroSwift-Studio/brand-visual-identity<br>
              @import "@pyroswift/brand-visual-identity/tokens.css";<br>
              &lt;html lang="en" data-vertical="tech"&gt;
            </p>
          </div>
          <div class="card">
            <h3>Automated release checks (<code>npm run validate</code>)</h3>
            <p style="font-size:8.3pt; margin-top:1mm;">Verifies 3 modes, 30 CSS role comparisons, 24 normal-text AA pairs (&ge;4.5:1), 18 non-text control/signal pairs (&ge;3.0:1), 4 negative alias controls, version parity, and outlined SVG paths across both Ember and Cobalt lockups.</p>
          </div>
          <div class="card">
            <h3>Pending external acceptance gates</h3>
            <p style="font-size:8.3pt; margin-top:1mm;">Physical press, etch, and embroidery samples; live social platform upload crops; Display-P3 hardware calibration; and unfamiliar-viewer research (<code>experiments/blue-combustion/FORMATIVE-TEST-BLANK.csv</code>).</p>
          </div>
        </div>
      </div>
    </div>
    <div class="p-foot"><span>TOKENS MIT LICENSED · MARKS AND ARTWORK SEPARATELY RESERVED</span><span>10 / 10</span></div>
  </section>
</body>
</html>
`;

const tmpPrint = join(DOCS, '.print-brand-book.tmp.html');
const pdfOut = join(DOCS, 'PyroSwift_Brand_Identity_Manual.pdf');
writeFileSync(tmpPrint, printHtml, 'utf8');

const chromeCandidates = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  'google-chrome',
  'chromium',
].filter(Boolean);

const chromeBin = chromeCandidates.find(c => c.startsWith('/') ? existsSync(c) : true);
if (!chromeBin) {
  unlinkSync(tmpPrint);
  throw new Error('Could not find Google Chrome or Chromium to render the PDF Brand Book.');
}

try {
  execFileSync(
    chromeBin,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-pdf-header-footer',
      '--print-to-pdf=' + pdfOut,
      pathToFileURL(tmpPrint).href,
    ],
    { stdio: 'pipe' }
  );
  console.log(`Wrote docs/PyroSwift_Brand_Identity_Manual.pdf via ${chromeBin}`);
} finally {
  if (existsSync(tmpPrint)) unlinkSync(tmpPrint);
}
