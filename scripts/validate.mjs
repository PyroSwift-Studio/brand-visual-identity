#!/usr/bin/env node
/**
 * Zero-dependency integrity validator for PyroSwift Studio Brand Visual Identity.
 * Verifies W3C DTCG 2025.10 token & resolver integrity, CSS vertical definitions,
 * SVG well-formedness, package.json exports, and repository cleanliness.
 */

import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const stats = {
  tokens: 0,
  tokenRefs: 0,
  resolverRefs: 0,
  svgs: 0,
  pngs: 0,
};

function fail(msg) {
  errors.push(msg);
}

function walk(dir, results = []) {
  for (const entry of readdirSync(dir)) {
    if (entry === ".git" || entry === "node_modules") continue;
    const full = join(dir, entry);
    if (entry === ".DS_Store") {
      fail(`Forbidden OS artifact found: ${full.replace(ROOT + "/", "")}`);
      continue;
    }
    const st = statSync(full);
    if (st.isDirectory()) {
      walk(full, results);
    } else {
      results.push(full);
    }
  }
  return results;
}

function resolvePointer(obj, pointer) {
  const parts = pointer.replace(/^#\/?/, "").split("/").filter(Boolean);
  let curr = obj;
  for (const part of parts) {
    if (curr && typeof curr === "object" && part in curr) {
      curr = curr[part];
    } else {
      return undefined;
    }
  }
  return curr;
}

function resolveTokenPath(obj, dottedPath) {
  const parts = dottedPath.split(".");
  let curr = obj;
  for (const part of parts) {
    if (curr && typeof curr === "object" && part in curr) {
      curr = curr[part];
    } else {
      return undefined;
    }
  }
  return curr;
}

// 1. Validate W3C DTCG tokens & internal alias references
const tokensPath = join(ROOT, "tokens/pyroswift.tokens.json");
const resolverPath = join(ROOT, "tokens/pyroswift.resolver.json");
const cssPath = join(ROOT, "tokens/pyroswift-tokens.css");

let tokensJson = null;
let resolverJson = null;

try {
  tokensJson = JSON.parse(readFileSync(tokensPath, "utf8"));
} catch (err) {
  fail(`Invalid JSON in tokens/pyroswift.tokens.json: ${err.message}`);
}

try {
  resolverJson = JSON.parse(readFileSync(resolverPath, "utf8"));
} catch (err) {
  fail(`Invalid JSON in tokens/pyroswift.resolver.json: ${err.message}`);
}

if (tokensJson) {
  function inspectNode(node, path = []) {
    if (!node || typeof node !== "object") return;
    if ("$value" in node) {
      stats.tokens++;
      if (!("$type" in node)) {
        fail(`Token ${path.join(".")} is missing $type`);
      }
      if (typeof node.$value === "string" && /^\{.+\}$/.test(node.$value)) {
        stats.tokenRefs++;
        const refKey = node.$value.slice(1, -1);
        const target = resolveTokenPath(tokensJson, refKey);
        if (!target || !("$value" in target)) {
          fail(`Unresolved token reference ${node.$value} at ${path.join(".")}`);
        }
      }
      return;
    }
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith("$")) continue;
      inspectNode(v, [...path, k]);
    }
  }
  inspectNode(tokensJson);
}

// 2. Validate DTCG resolver $ref pointers
if (resolverJson && tokensJson) {
  function inspectRefs(node) {
    if (Array.isArray(node)) {
      node.forEach(inspectRefs);
      return;
    }
    if (!node || typeof node !== "object") return;
    if (typeof node.$ref === "string") {
      stats.resolverRefs++;
      const ref = node.$ref;
      if (ref.startsWith("#/")) {
        if (resolvePointer(resolverJson, ref) === undefined) {
          fail(`Unresolved internal resolver $ref: ${ref}`);
        }
      } else {
        const [filePart, pointerPart] = ref.split("#");
        const targetFile = resolve(dirname(resolverPath), filePart);
        if (!existsSync(targetFile)) {
          fail(`Missing file in resolver $ref: ${ref}`);
        } else if (pointerPart) {
          const targetObj = JSON.parse(readFileSync(targetFile, "utf8"));
          if (resolvePointer(targetObj, pointerPart) === undefined) {
            fail(`Unresolved pointer in resolver $ref: ${ref}`);
          }
        }
      }
    }
    Object.values(node).forEach(inspectRefs);
  }
  inspectRefs(resolverJson);
}

// 3. Validate CSS tokens file
if (!existsSync(cssPath)) {
  fail("Missing tokens/pyroswift-tokens.css");
} else {
  const css = readFileSync(cssPath, "utf8");
  for (const vertical of ["design", "tech", "gaming"]) {
    if (!css.includes(`[data-vertical="${vertical}"]`)) {
      fail(`tokens/pyroswift-tokens.css missing [data-vertical="${vertical}"] selector`);
    }
  }
}

// 4. Validate package.json export targets
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
for (const [key, target] of Object.entries(pkg.exports ?? {})) {
  if (target.includes("*")) continue;
  const abs = resolve(ROOT, target);
  if (!existsSync(abs)) {
    fail(`package.json export "${key}" points to missing file: ${target}`);
  }
}

// 5. Walk all files, validate SVGs and check core docs
const allFiles = walk(ROOT);
for (const file of allFiles) {
  const rel = file.replace(ROOT + "/", "");
  if (file.endsWith(".svg")) {
    stats.svgs++;
    const content = readFileSync(file, "utf8").trim();
    if (!/^<(?:<\?xml[\s\S]*?\?>\s*)?svg[\s>]/i.test(content) && !content.includes("<svg")) {
      fail(`Invalid SVG root in ${rel}`);
    }
    if (!content.endsWith("</svg>")) {
      fail(`SVG does not terminate cleanly with </svg>: ${rel}`);
    }
    if (!/viewBox\s*=\s*"[^"]+"/.test(content)) {
      fail(`SVG missing viewBox attribute: ${rel}`);
    }
  } else if (file.endsWith(".png")) {
    stats.pngs++;
    const buf = readFileSync(file);
    // PNG magic header: 89 50 4E 47 0D 0A 1A 0A
    if (buf.length < 8 || buf[0] !== 0x89 || buf[1] !== 0x50 || buf[2] !== 0x4e || buf[3] !== 0x47) {
      fail(`Corrupted PNG header: ${rel}`);
    }
  }
}

for (const required of ["README.md", "CHANGELOG.md", "DESIGN.md", "LICENSE", "docs/specification.md", "docs/index.html", "docs/PyroSwift_Brand_Identity_Manual.pdf"]) {
  if (!existsSync(join(ROOT, required))) {
    fail(`Missing required repository file: ${required}`);
  }
}

// Release consistency: machine-readable rules, producer documentation and outlined distribution masters.
const rules = JSON.parse(readFileSync(join(ROOT, "assets/production-rules.json"), "utf8"));
const optical = JSON.parse(readFileSync(join(ROOT, "assets/proofs/optical-metrics.json"), "utf8"));
for (const [label, version] of [["production rules",rules.version],["optical receipt",optical.version]]) {
  if (version !== pkg.version) fail(`Version mismatch: ${label}`);
}
for (const doc of ["README.md","docs/specification.md","docs/index.html"]) {
  if (!readFileSync(join(ROOT,doc),"utf8").includes(pkg.version)) fail(`Stale release version: ${doc}`);
}
const minima = {"horizontal":rules.optical.horizontal.minWidthPx,"horizontal-nav":rules.optical.nav.minWidthPx,"vertical-compact":rules.optical.verticalCompact.minWidthPx,"vertical-gallery":rules.optical.verticalGallery.minWidthPx};
for (const [layout,min] of Object.entries(minima)) {
  for (const tone of ["positive","darkvoid"]) {
    const filename = `pyroswift_lockup_${layout}_${tone}_RGB.svg`;
    const art = readFileSync(join(ROOT,"assets/logos/lockups",filename),"utf8");
    const metric = optical.wordmark[filename];
    if (/<text[\s>]/.test(art)) fail(`Unoutlined wordmark: ${filename}`);
    if (!metric || metric.minWidthPx !== min || metric.inkAtMinimumPx < 8) fail(`Invalid optical floor: ${filename}`);
  }
}
for (const [layout, min] of [["horizontal", rules.optical.horizontal.minWidthPx], ["horizontal-nav", rules.optical.nav.minWidthPx]]) {
  for (const tone of ["positive", "darkvoid"]) {
    const filename = `pyroswift_lockup_cobalt-seam_${layout}_${tone}_RGB.svg`;
    const art = readFileSync(join(ROOT, "assets/logos/lockups", filename), "utf8");
    const metric = optical.wordmark[filename];
    if (/<text[\s>]/.test(art)) fail(`Unoutlined Cobalt wordmark: ${filename}`);
    if (!metric || metric.minWidthPx !== min || metric.inkAtMinimumPx < 8) fail(`Invalid Cobalt optical floor: ${filename}`);
  }
}
for (const name of ["pyroswift_banner_github_opengraph_1280x640","pyroswift_banner_xcom_header_1500x500"]) {
  const f=join(ROOT,"assets/social/banners",name);
  if (!existsSync(f+".png")) fail(`Missing banner upload: ${name}`);
  if (/<text[\s>]/.test(readFileSync(f+".svg","utf8"))) fail(`Unoutlined banner: ${name}`);
}

// Guardrail: no em dashes in production docs, tokens, or production SVGs.
const emDashTargets = [
  "README.md",
  "DESIGN.md",
  "CHANGELOG.md",
  "docs/specification.md",
  "docs/index.html",
  "package.json",
  "assets/production-rules.json",
  "tokens/pyroswift.tokens.json",
  "tokens/pyroswift.primitives.json",
  "tokens/pyroswift-tokens.css",
];
for (const rel of emDashTargets) {
  const abs = join(ROOT, rel);
  if (existsSync(abs) && readFileSync(abs, "utf8").includes("\u2014")) {
    fail(`Em dash found in production file: ${rel}`);
  }
}
for (const file of allFiles) {
  const rel = file.replace(ROOT + "/", "");
  if (rel.startsWith("assets/") && rel.endsWith(".svg")) {
    if (readFileSync(file, "utf8").includes("\u2014")) {
      fail(`Em dash found in production SVG: ${rel}`);
    }
  }
  if (rel.startsWith("experiments/") && rel.endsWith(".html") && statSync(file).size > 1024 * 1024) {
    fail(`Oversized standalone HTML in experiments/ (>1 MB): ${rel}`);
  }
}

// Guardrail: docs/index.html media sizing, hero priority, local links, and size budget.
const indexAbs = join(ROOT, "docs/index.html");
if (existsSync(indexAbs)) {
  const indexHtml = readFileSync(indexAbs, "utf8");
  if (statSync(indexAbs).size > 512 * 1024) {
    fail(`docs/index.html exceeds 512 KB budget (${statSync(indexAbs).size} bytes)`);
  }
  if (!indexHtml.includes('fetchpriority="high"')) {
    fail('docs/index.html is missing fetchpriority="high" on its hero image');
  }
  for (const tag of indexHtml.matchAll(/<img\b[^>]*>/g)) {
    if (!/\bwidth=/.test(tag[0]) || !/\bheight=/.test(tag[0])) {
      fail(`docs/index.html has unsized <img>: ${tag[0].slice(0, 80)}`);
    }
  }
  for (const match of indexHtml.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
    const target = match[1];
    if (/^(?:#|https?:|mailto:|data:)/.test(target)) continue;
    const resolved = resolve(dirname(indexAbs), target.split("#")[0].split("?")[0]);
    if (!existsSync(resolved)) {
      fail(`docs/index.html broken relative link: ${target}`);
    }
  }
}

if (errors.length > 0) {
  console.error("Brand Visual Identity validation FAILED:");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `Validation PASSED: ${stats.tokens} DTCG tokens (${stats.tokenRefs} alias refs, ${stats.resolverRefs} resolver refs), ${stats.svgs} SVGs, ${stats.pngs} PNGs.`
);
