import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function loadModule(id, mockedRequire = () => { throw new Error('Unexpected dependency'); }) {
  const text = fs.readFileSync(path.join(root, 'src/modules', id), 'utf8');
  const module = { exports: {} };
  const factory = new Function('require', 'module', 'exports', text);
  factory(mockedRequire, module, module.exports);
  return module.exports;
}
const { mapProductToExportRow } = loadModule('domain/services/product-export-mapper.js');
const xlsxSandbox = {};
vm.runInNewContext(fs.readFileSync(path.join(root, 'src/public/sidepanel/xlsx-runtime.js'), 'utf8'), xlsxSandbox, { timeout: 10000 });
const xlsx = xlsxSandbox.__AMAZON_SPY_XLSX__;
const { buildExcelWorkbook, FINAL_EXPORT_HEADERS } = loadModule(
  'infrastructure/excel/xlsx-exporter.js',
  (id) => {
    assert.equal(id, 'infrastructure/excel/xlsx-runtime.js');
    return { getXlsxRuntime: () => xlsx };
  }
);

const first = {
  title: 'Wooden Hamster Cage with Acrylic Board Base, 39.4"',
  canonicalUrl: 'https://www.amazon.com/dp/B0EXAMPLE1',
  imageUrl: 'https://example.com/cage.jpg',
  pricing: { current: { amount: 104.99 } },
};

test('export mapper includes product name from scanned title', () => {
  assert.deepEqual(mapProductToExportRow(first), {
    productLink: first.canonicalUrl,
    productName: first.title,
    productImageUrl: first.imageUrl,
    productImage: null,
    currentPrice: 104.99,
  });
});

test('empty product title and missing price do not crash export', () => {
  const data = mapProductToExportRow({ canonicalUrl: 'https://amazon.com/dp/X', imageUrl: '', pricing: { current: null } });
  assert.equal(data.productName, '');
  assert.equal(data.currentPrice, null);
  assert.equal(data.productImageUrl, '');
});

test('workbook has correct A-E column order, image reference, hyperlinks and filter', () => {
  assert.deepEqual(Array.from(FINAL_EXPORT_HEADERS), [
    'Product Link', 'Product Name', 'Product Image URL', 'Product Image', 'Current Price',
  ]);
  const workbook = buildExcelWorkbook([mapProductToExportRow(first), mapProductToExportRow({
    title: 'Puppy Cage', canonicalUrl: 'https://www.amazon.com/dp/B0EXAMPLE2',
    imageUrl: 'https://example.com/puppy.png', pricing: { current: { amount: 21 } },
  })]);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  for (let col = 0; col < 5; col++) assert.equal(sheet[`${'ABCDE'[col]}1`].v, FINAL_EXPORT_HEADERS[col]);
  assert.equal(sheet['!ref'], 'A1:E3');
  assert.equal(sheet['!autofilter'].ref, 'A1:E3');
  assert.equal(sheet.B2.v, first.title);
  assert.equal(sheet.C2.v, first.imageUrl);
  assert.equal(sheet.D2.f, '_xlfn.IMAGE(C2)');
  assert.equal(sheet.D3.f, '_xlfn.IMAGE(C3)');
  assert.equal(sheet.E2.v, 104.99);
  assert.equal(sheet.E2.z, '$0.00');
  assert.equal(sheet.A2.l.Target, first.canonicalUrl);
  assert.equal(sheet.C2.l.Target, first.imageUrl);
  assert.equal(sheet['!cols'][1].wch, 60);
  const output = xlsx.write(workbook, { bookType: 'xlsx', type: 'array', compression: true });
  assert.ok(output.byteLength > 1000, 'should serialize a real XLSX file');
});

test('spreadsheet treats Amazon names as text, not formulas', () => {
  const row = mapProductToExportRow({
    ...first, title: '=HYPERLINK("https://example.com", "x")',
  });
  const wb = buildExcelWorkbook([row]);
  const sheet = wb.Sheets[wb.SheetNames[0]];
  assert.equal(sheet.B2.t, 's');
  assert.equal(sheet.B2.f, undefined);
});
