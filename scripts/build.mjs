import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Rebuild recovered CommonJS module registries without recompiling or changing
// the stable Chrome MV3 scanning runtime. Requires only Node.js >= 18.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(root, 'src');
const outputIndex = process.argv.indexOf('--out');
const output = outputIndex < 0
  ? path.join(root, 'dist', 'extension')
  : path.resolve(process.argv[outputIndex + 1]);
const bundles = JSON.parse(fs.readFileSync(path.join(source, 'bundles.json'), 'utf8'));

if (path.resolve(output) === path.resolve(source) || path.resolve(output) === path.resolve(root)) {
  throw new Error('Unsafe build output directory');
}
fs.rmSync(output, { recursive: true, force: true });
fs.cpSync(path.join(source, 'public'), output, { recursive: true });

const prefix = '"use strict";\n(() => {\nconst __modules = {\n';
const suffix = (entrypoint) => '\n};\n' +
  'const __cache = Object.create(null);\n' +
  'function __require(id) {\n' +
  '  if (__cache[id]) return __cache[id].exports;\n' +
  '  const factory = __modules[id];\n' +
  '  if (!factory) throw new Error("Module not found: " + id);\n' +
  '  const module = { exports: {} };\n' +
  '  __cache[id] = module;\n' +
  '  factory(__require, module, module.exports);\n' +
  '  return module.exports;\n' +
  '}\n' +
  `__require(${JSON.stringify(entrypoint)});\n` +
  '})();\n';

for (const bundle of bundles) {
  const unique = new Set(bundle.modules);
  if (unique.size !== bundle.modules.length) throw new Error(`Duplicate modules in ${bundle.file}`);
  if (!unique.has(bundle.entrypoint)) throw new Error(`Missing entrypoint ${bundle.entrypoint}`);
  const moduleBlocks = bundle.modules.map((id) => {
    if (!/^[a-zA-Z0-9/_\-.]+\.js$/.test(id) || id.includes('..')) throw new Error(`Invalid module ID: ${id}`);
    const file = path.join(source, 'modules', id);
    const contents = fs.readFileSync(file, 'utf8');
    if (!contents.endsWith('\n')) throw new Error(`Module file should end in newline: ${id}`);
    return `${JSON.stringify(id)}: function(require, module, exports) {\n${contents}}`;
  });
  const compiled = prefix + moduleBlocks.join(',\n') + suffix(bundle.entrypoint);
  const destination = path.join(output, bundle.file);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, compiled);
}
console.log(`Built ${bundles.length} bundles -> ${output}`);
