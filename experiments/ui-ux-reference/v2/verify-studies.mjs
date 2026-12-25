import { readFile, stat } from 'node:fs/promises';
import { resolve, relative, isAbsolute } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const root = resolve('.');
const manifest = JSON.parse(await readFile(resolve(root,'manifest.json'),'utf8'));
assert.equal(manifest.status,'Unapproved design art reference');
assert.ok(/^[0-9a-f]{40}$/.test(manifest.brand_revision));
const seen=new Set();
function inside(asset){const path=resolve(root,asset),rel=relative(root,path);assert.ok(rel&&!rel.startsWith('..')&&!isAbsolute(rel),`Outside study: ${asset}`);return path}
assert.ok(manifest.selected_visual_references.length>0);
for(const plate of manifest.selected_visual_references){
  const path=inside(plate.asset);assert.ok(!seen.has(path),`Duplicate asset: ${plate.asset}`);seen.add(path);
  assert.ok(Number.isInteger(plate.width)&&plate.width>0&&Number.isInteger(plate.height)&&plate.height>0,plate.asset);
  const digest=createHash('sha256').update(await readFile(path)).digest('hex');assert.equal(digest,plate.sha256,plate.asset);
}
for(const name of manifest.not_selected){assert.ok(/^[\d]{2}-[a-z-]+$/.test(name));const path=inside(`unselected/${name}.jpg`);assert.ok((await stat(path)).isFile()&&!seen.has(path),name)}
const sums=JSON.parse(await readFile(resolve(root,'SHA256SUMS.json'),'utf8'));
for(const [asset,expected] of Object.entries(sums)){const hash=createHash('sha256').update(await readFile(inside(asset))).digest('hex');assert.equal(hash,expected,asset)}
console.log(`PASS: ${seen.size} selected study assets, ${Object.keys(sums).length} file hashes; brand ${manifest.brand_revision.slice(0,7)}`);
