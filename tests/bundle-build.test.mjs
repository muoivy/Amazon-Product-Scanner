import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bundles = JSON.parse(fs.readFileSync(path.join(root, 'src/bundles.json'), 'utf8'));

test('all three original entrypoints remain available', () => {
  assert.deepEqual(bundles.map(({ file }) => file), [
    'service-worker.js', 'amazon-listing-entry.js', 'sidepanel/sidepanel.js',
  ]);
});

test('all bundled CommonJS module imports resolve within their entrypoint', () => {
  for (const bundle of bundles) {
    const ids = new Set(bundle.modules);
    assert.ok(ids.has(bundle.entrypoint));
    for (const id of ids) {
      const filename = path.join(root, 'src/modules', id);
      const source = fs.readFileSync(filename, 'utf8');
      for (const match of source.matchAll(/\brequire\("([^"]+)"\)/g)) {
        assert.ok(ids.has(match[1]), `${bundle.file}: ${id} requires missing ${match[1]}`);
      }
    }
  }
});

test('manifest stays MV3 and version increments to 1.8.2', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'src/public/manifest.json'), 'utf8'));
  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.version, '1.8.2');
  assert.equal(manifest.background.service_worker, 'service-worker.js');
  assert.equal(manifest.side_panel.default_path, 'sidepanel/index.html');
});
