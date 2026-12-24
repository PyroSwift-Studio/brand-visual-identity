#!/usr/bin/env node
// Resolve this kit's DTCG 2025.10 sources in declared order, then validate aliases, CSS parity, and sRGB contrast.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => JSON.parse(readFileSync(p, 'utf8'));
const canonical = read(resolve(root, 'tokens/pyroswift.tokens.json'));
const primitives = read(resolve(root, 'tokens/pyroswift.primitives.json'));
assert.deepEqual(primitives, { primitive: canonical.primitive }, 'Derived primitives are stale');

const path = resolve(root, 'tokens/pyroswift.resolver.json');
const config = read(path);
const plain = x => x && typeof x === 'object' && !Array.isArray(x);

function pointer(o, p) {
  if (!p || p === '#') return o;
  assert(p.startsWith('#/'), 'Invalid JSON pointer ' + p);
  return p.slice(2).split('/').reduce((a, k) => {
    k = k.replace(/~1/g, '/').replace(/~0/g, '~');
    assert(plain(a) && Object.hasOwn(a, k), 'Missing pointer ' + p);
    return a[k];
  }, o);
}

function ref(o) {
  assert(plain(o) && typeof o.$ref === 'string', 'Expected source reference');
  const i = o.$ref.indexOf('#');
  const file = i === -1 ? o.$ref : o.$ref.slice(0, i);
  const frag = i === -1 ? '' : o.$ref.slice(i);
  return pointer(file ? read(resolve(dirname(path), file)) : config, frag);
}

function merge(a, b) {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) {
    if (k.startsWith('$')) continue;
    assert(!['__proto__', 'constructor', 'prototype'].includes(k), 'Unsafe token key');
    out[k] = plain(v) && !Object.hasOwn(v, '$value') && plain(out[k]) ? merge(out[k], v) : v;
  }
  return out;
}

function at(obj, name) {
  return name.split('.').reduce((a, k) => {
    assert(plain(a) && Object.hasOwn(a, k), 'Unresolved alias ' + name);
    return a[k];
  }, obj);
}

function materialize(tree) {
  const result = {};
  function terminal(name, seen = []) {
    assert(!seen.includes(name), 'Alias cycle ' + [...seen, name].join(' -> '));
    const t = at(tree, name);
    assert(plain(t) && t.$type && Object.hasOwn(t, '$value'), 'Invalid token ' + name);
    const match = typeof t.$value === 'string' && t.$value.match(/^\{([^{}]+)\}$/);
    if (!match) return t;
    const v = terminal(match[1], [...seen, name]);
    assert.equal(v.$type, t.$type, 'Alias type mismatch ' + name);
    return { ...t, $value: v.$value };
  }
  function walk(node, parts = []) {
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith('$') || !plain(v)) continue;
      const p = [...parts, k];
      if (Object.hasOwn(v, '$value')) result[p.join('.')] = terminal(p.join('.'));
      else walk(v, p);
    }
  }
  walk(tree);
  return result;
}

function modeTree(mode) {
  let tree = {};
  for (const entry of config.resolutionOrder) {
    const node = ref(entry);
    const sources = node.sources ?? node.contexts?.[mode];
    assert(Array.isArray(sources), 'Unknown context ' + mode);
    for (const source of sources) tree = merge(tree, ref(source));
  }
  return tree;
}

const css = readFileSync(resolve(root, 'tokens/pyroswift-tokens.css'), 'utf8');
const style = selector => {
  const n = css.indexOf(selector);
  assert(n >= 0, 'Missing CSS selector ' + selector);
  const b = css.indexOf('{', n);
  const e = css.indexOf('}', b);
  return Object.fromEntries(
    [...css.slice(b + 1, e).matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(x => [x[1], x[2].trim()])
  );
};

const modes = { 'design-alabaster': 'design', 'tech-obsidian': 'tech', 'gaming-void': 'gaming' };
const roles = [
  'surface.canvas',
  'surface.elevated',
  'text.primary',
  'text.secondary',
  'text.accent',
  'text.cobalt',
  'border.hairline',
  'border.control',
  'signal.ember',
  'signal.cobalt',
];
const base = style('[data-vertical="design"]');

function cssValue(x, vars, seen = []) {
  const m = x?.match(/^var\((--[\w-]+)\)$/);
  if (!m) return x;
  assert(!seen.includes(m[1]), 'CSS variable cycle');
  return cssValue(vars[m[1]], vars, [...seen, m[1]]);
}

function rgba(t) {
  assert.equal(t.$type, 'color');
  const v = t.$value;
  assert.equal(v.colorSpace, 'srgb');
  return [...v.components.map(x => Math.round(x * 255)), v.alpha ?? 1];
}

function parseCss(v) {
  assert(v, 'Missing CSS semantic value');
  if (/^#[\da-f]{6}$/i.test(v)) return [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)).concat(1);
  const m = v.match(/^rgba\(\s*(\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\s*\)$/);
  assert(m, 'Unsupported CSS color ' + v);
  return m.slice(1).map(Number);
}

function relativeL([r, g, b]) {
  const f = x => {
    x = x / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function contrast(a, b) {
  const x = [relativeL(a), relativeL(b)].sort((a, b) => b - a);
  return (x[0] + 0.05) / (x[1] + 0.05);
}

const out = {};
let roleChecks = 0;
let textChecks = 0;
let nonTextChecks = 0;

for (const [mode, selector] of Object.entries(modes)) {
  const resolved = materialize(modeTree(mode));
  const vars = { ...base, ...style('[data-vertical="' + selector + '"]') };
  out[mode] = {};
  for (const role of roles) {
    const actual = rgba(resolved[role]);
    assert.deepEqual(
      parseCss(cssValue(vars['--ps-' + role.replace('.', '-')], vars)),
      actual,
      mode + ' CSS mismatch ' + role
    );
    out[mode][role] = resolved[role].$value;
    roleChecks++;
  }
  for (const fg of ['text.primary', 'text.secondary', 'text.accent', 'text.cobalt']) {
    for (const bg of ['surface.canvas', 'surface.elevated']) {
      const ratio = contrast(rgba(resolved[fg]), rgba(resolved[bg]));
      assert(ratio >= 4.5, mode + ' text contrast under AA ' + fg + '/' + bg + ' ' + ratio.toFixed(2));
      textChecks++;
    }
  }
  for (const fg of ['border.control', 'signal.ember', 'signal.cobalt']) {
    for (const bg of ['surface.canvas', 'surface.elevated']) {
      const ratio = contrast(rgba(resolved[fg]), rgba(resolved[bg]));
      assert(ratio >= 3.0, mode + ' non-text contrast under 3:1 ' + fg + '/' + bg + ' ' + ratio.toFixed(2));
      nonTextChecks++;
    }
  }
}

// Negative controls against the same resolution path.
const mode = modeTree('design-alabaster');
for (const bad of ['{primitive.color.missing.100}', '{text.primary}', '{primitive.dimension.unit}']) {
  const tree = structuredClone(mode);
  tree.text.primary.$value = bad;
  assert.throws(() => materialize(tree), /Unresolved alias|Alias cycle|Alias type mismatch/);
}
assert.throws(() => materialize({ ...mode, ...mode.primitive, primitive: undefined }), /Unresolved alias/);

if (process.argv.includes('--print')) console.log(JSON.stringify(out, null, 2));
else {
  console.log(
    `Resolution PASS: 3 modes, ${roleChecks} CSS role comparisons, ${textChecks} normal-text pairs >=4.5:1, ${nonTextChecks} non-text pairs >=3.0:1; four negative controls refused.`
  );
}
