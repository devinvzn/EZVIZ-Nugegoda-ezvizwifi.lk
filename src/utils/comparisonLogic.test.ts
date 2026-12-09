import test from 'node:test';
import assert from 'node:assert/strict';
import { Product, PRODUCTS } from '../data/products';
import {
  addCompareItemId,
  buildComparisonSpecRows,
  isComparableCameraProduct,
  MAX_COMPARE_ITEMS,
  parseStoredCompareIds,
  removeCompareItemId,
  resolveComparedProducts,
  toggleCompareItemId,
} from './comparisonLogic';

function getProduct(id: string): Product {
  const p = PRODUCTS.find((item) => item.id === id);
  assert.ok(p, `Expected product ${id}`);
  return p;
}

test('toggleCompareItemId adds, removes, and enforces max limit cleanly', () => {
  let ids: string[] = [];

  const r1 = toggleCompareItemId(ids, 'cam-1');
  assert.equal(r1.action, 'added');
  assert.deepEqual(r1.nextIds, ['cam-1']);
  ids = r1.nextIds;

  const r2 = toggleCompareItemId(ids, 'cam-2');
  const r3 = toggleCompareItemId(r2.nextIds, 'cam-3');
  const r4 = toggleCompareItemId(r3.nextIds, 'cam-4');
  assert.equal(r4.nextIds.length, MAX_COMPARE_ITEMS);

  const r5 = toggleCompareItemId(r4.nextIds, 'cam-5');
  assert.equal(r5.action, 'limit-reached');
  assert.equal(r5.maxReached, true);
  assert.equal(r5.nextIds.length, MAX_COMPARE_ITEMS);

  // Removing an existing item works even when full
  const rRemove = toggleCompareItemId(r5.nextIds, 'cam-2');
  assert.equal(rRemove.action, 'removed');
  assert.deepEqual(rRemove.nextIds, ['cam-1', 'cam-3', 'cam-4']);
});

test('addCompareItemId deduplicates and removeCompareItemId removes cleanly', () => {
  const first = addCompareItemId(['cam-1'], 'cam-1');
  assert.deepEqual(first.nextIds, ['cam-1']);

  const added = addCompareItemId(['cam-1'], 'cam-2');
  assert.deepEqual(added.nextIds, ['cam-1', 'cam-2']);

  assert.deepEqual(removeCompareItemId(added.nextIds, 'cam-1'), ['cam-2']);
});

test('parseStoredCompareIds handles malformed JSON and caps length', () => {
  assert.deepEqual(parseStoredCompareIds(null), []);
  assert.deepEqual(parseStoredCompareIds('{bad json'), []);
  assert.deepEqual(
    parseStoredCompareIds(JSON.stringify(['a', 'b', 'a', 'c', 'd', 'e'])),
    ['a', 'b', 'c', 'd']
  );
});

test('isComparableCameraProduct allows cameras and excludes memory cards', () => {
  assert.equal(isComparableCameraProduct(getProduct('ezviz-h8c-pro-4k')), true);
  const sdCard: Product = {
    ...getProduct('ezviz-h8c-pro-3mp'),
    id: 'lexar-633x-128gb',
    name: 'Lexar 633x 128GB microSDXC',
    category: 'memory-cards',
    categoryLabel: 'Memory Cards',
  };
  assert.equal(isComparableCameraProduct(sdCard), false);
});

test('resolveComparedProducts preserves order and resolves live catalog models', () => {
  const resolved = resolveComparedProducts(
    ['ezviz-h8c-pro-4k', 'ezviz-h9c-dual-lens', 'ezviz-h6c-pro-3mp'],
    PRODUCTS
  );
  assert.deepEqual(
    resolved.map((p) => p.id),
    ['ezviz-h8c-pro-4k', 'ezviz-h9c-dual-lens', 'ezviz-h6c-pro-3mp']
  );
});

test('buildComparisonSpecRows extracts side-by-side specs and detects differences', () => {
  const camA = getProduct('ezviz-h8c-pro-3mp');
  const camB = getProduct('ezviz-h8c-pro-4k');
  const rows = buildComparisonSpecRows([camA, camB]);

  const resRow = rows.find((r) => r.key === 'resolution');
  assert.ok(resRow);
  assert.equal(resRow.values.length, 2);
  assert.equal(resRow.hasDifference, true);

  const bitrateRow = rows.find((r) => r.key === 'bitrate');
  assert.ok(bitrateRow);
  assert.match(bitrateRow.values[0], /2\.5 Mbps/);
  assert.match(bitrateRow.values[1], /4\.5 Mbps/);
  assert.equal(bitrateRow.hasDifference, true);

  const warrantyRow = rows.find((r) => r.key === 'warranty');
  assert.ok(warrantyRow);
  assert.equal(warrantyRow.hasDifference, false);
});

test('buildComparisonSpecRows resolves true camera resolution for minimal Shopify products', () => {
  const shopify2Mp: Product = {
    ...getProduct('ezviz-ty1-pro-2mp'),
    id: 'shopify-ty1-pro',
    name: 'TY1 PRO (2MP)',
    specs: [
      { label: 'SKU', value: 'CS-TY1-2MP' },
      { label: 'Category', value: 'Indoor & Cube' },
    ],
  };
  const shopify3Mp: Product = {
    ...getProduct('ezviz-h6c-pro-3mp'),
    id: 'shopify-h6c-pro',
    name: 'H6C PRO (3MP)',
    specs: [
      { label: 'SKU', value: 'CS-H6C-3MP' },
      { label: 'Category', value: 'Indoor & Cube' },
    ],
  };
  const rows = buildComparisonSpecRows([shopify2Mp, shopify3Mp]);
  const resRow = rows.find((r) => r.key === 'resolution');
  assert.ok(resRow);
  assert.doesNotMatch(resRow.values[0], /h\.265/i);
  assert.doesNotMatch(resRow.values[1], /h\.265/i);
  assert.equal(resRow.values[0], '1080p Full HD (2MP)');
  assert.equal(resRow.values[1], '2K (3MP)');
  assert.equal(resRow.hasDifference, true);
});
