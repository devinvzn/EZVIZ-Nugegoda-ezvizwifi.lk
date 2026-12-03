import assert from 'node:assert/strict';
import test from 'node:test';
import { PRODUCTS } from './products';
import { getProductDetailProfile } from './productDetailProfile';

test('getProductDetailProfile populates complete EZVIZ detail sections for every catalog product', () => {
  for (const product of PRODUCTS) {
    const profile = getProductDetailProfile(product);
    assert.ok(profile.shortModelName.length > 0, `Missing shortModelName for ${product.id}`);
    assert.ok(profile.resolutionBadge.length > 0, `Missing resolutionBadge for ${product.id}`);
    assert.equal(profile.overviewFeatures.length, 6, `Expected 6 overview features for ${product.id}`);
    assert.equal(profile.techHighlights.length, 3, `Expected 3 tech highlights for ${product.id}`);
    assert.equal(profile.presetsSection.points.length, 4, `Expected 4 interactive presets for ${product.id}`);
    assert.ok(profile.specGroups.length >= 2, `Expected grouped spec tables for ${product.id}`);
    assert.ok(profile.inTheBox.length >= 2, `Expected in-the-box items for ${product.id}`);
  }
});

test('getProductDetailProfile maps model-specific badges and storage accurately', () => {
  const h8cPro = PRODUCTS.find((p) => p.id === 'ezviz-h8c-pro-4k')!;
  const h8cProfile = getProductDetailProfile(h8cPro);
  assert.equal(h8cProfile.resolutionBadge, '4K Ultra HD');
  assert.equal(h8cProfile.coverage.horizontalAngle, '350°');
  assert.equal(h8cProfile.coverage.verticalAngle, '80°');

  const h9c = PRODUCTS.find((p) => p.id === 'ezviz-h9c-dual-lens')!;
  const h9cProfile = getProductDetailProfile(h9c);
  assert.equal(h9cProfile.resolutionBadge, 'Dual 3K');

  const hb8 = PRODUCTS.find((p) => p.id === 'ezviz-hb8-wirefree')!;
  const hb8Profile = getProductDetailProfile(hb8);
  assert.equal(hb8Profile.resolutionBadge, '2K+ QHD');
  assert.match(hb8Profile.storageOptions.localTitle, /32 GB/i);
});
