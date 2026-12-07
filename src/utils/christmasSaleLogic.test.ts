import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHRISTMAS_SALE_CONFIG,
  ENABLE_CHRISTMAS_SALE,
} from '../config/seasonal';
import {
  computeChristmasCountdown,
  getChristmasSaleTargetDate,
  resolveProductChristmasDeal,
} from './christmasSaleLogic';

test('Christmas sale config preserves exact announcement and hero promotional copy', () => {
  assert.equal(ENABLE_CHRISTMAS_SALE, true);
  assert.equal(
    CHRISTMAS_SALE_CONFIG.announcementText,
    '🎄 Christmas Limited Time Sale – Special festive prices valid only until December 25th!'
  );
  assert.equal(
    CHRISTMAS_SALE_CONFIG.heroHeadline,
    'Celebrate Safely – Exclusive Christmas Pricing Active'
  );
  assert.equal(CHRISTMAS_SALE_CONFIG.dealBadgeLabel, 'Christmas Deal');
});

test('computeChristmasCountdown calculates exact remaining time until Dec 25 23:59:59 +05:30', () => {
  const target = getChristmasSaleTargetDate(new Date('2026-12-07T07:00:00Z'));
  assert.equal(target.toISOString(), '2026-12-25T18:29:59.000Z');

  // Exactly 18 days, 11 hours, 29 minutes, 59 seconds before deadline
  const sampleNow = new Date('2026-12-07T07:00:00.000Z');
  const active = computeChristmasCountdown(sampleNow, true);
  assert.equal(active.isActive, true);
  assert.equal(active.isExpired, false);
  assert.equal(active.days, 18);
  assert.equal(active.hours, 11);
  assert.equal(active.minutes, 29);
  assert.equal(active.seconds, 59);
  assert.equal(active.daysPadded, '18');
  assert.equal(active.hoursPadded, '11');

  // After December 25th deadline
  const expired = computeChristmasCountdown(
    new Date('2026-12-26T00:00:00+05:30'),
    true
  );
  assert.equal(expired.isActive, false);
  assert.equal(expired.isExpired, true);
  assert.equal(expired.days, 0);
  assert.equal(expired.secondsPadded, '00');
});

test('resolveProductChristmasDeal detects discounted Shopify items and computes savings accurately', () => {
  const discounted = resolveProductChristmasDeal({
    basePrice: 18500,
    compareAtPrice: 23500,
    variants: [],
  });
  assert.equal(discounted.isDiscounted, true);
  assert.equal(discounted.salePrice, 18500);
  assert.equal(discounted.originalPrice, 23500);
  assert.equal(discounted.savingsAmount, 5000);
  assert.equal(discounted.savingsPercent, 21);
  assert.equal(discounted.badgeLabel, 'Christmas Deal');

  const regular = resolveProductChristmasDeal({
    basePrice: 21000,
    compareAtPrice: 21000,
    variants: [],
  });
  assert.equal(regular.isDiscounted, false);
  assert.equal(regular.originalPrice, undefined);
  assert.equal(regular.savingsAmount, 0);
  assert.equal(regular.savingsPercent, null);

  // Variant-level discount fallback
  const variantDiscounted = resolveProductChristmasDeal({
    basePrice: 44098,
    compareAtPrice: undefined,
    variants: [
      {
        id: 'v1',
        label: 'Standard',
        note: 'Factory sealed',
        priceDelta: 0,
        price: 44098,
        compareAtPrice: 52000,
        availableForSale: true,
      },
    ],
  });
  assert.equal(variantDiscounted.isDiscounted, true);
  assert.equal(variantDiscounted.originalPrice, 52000);
  assert.equal(variantDiscounted.savingsAmount, 7902);
  assert.equal(variantDiscounted.savingsPercent, 15);
});
