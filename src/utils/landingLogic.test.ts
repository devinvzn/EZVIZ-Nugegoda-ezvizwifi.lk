import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADVANTAGE_CARDS,
  getAdvantagePair,
  getVisibleReviewWindow,
  INTERACTIVE_FEATURES,
  LUXURY_BUYER_REVIEWS,
  stepCircularIndex,
  validateNewsletterEmail,
} from './landingLogic';

test('stepCircularIndex wraps positively and negatively without out-of-bounds', () => {
  assert.equal(stepCircularIndex(0, 1, 5), 1);
  assert.equal(stepCircularIndex(4, 1, 5), 0);
  assert.equal(stepCircularIndex(0, -1, 5), 4);
  assert.equal(stepCircularIndex(1, -3, 5), 3);
  assert.equal(stepCircularIndex(2, 1, 0), 0);
});

test('getAdvantagePair returns distinct 2-card pairs and wraps circularly', () => {
  const firstPair = getAdvantagePair(0, ADVANTAGE_CARDS);
  assert.equal(firstPair.length, 2);
  assert.equal(firstPair[0].id, 'panoramic-360');
  assert.equal(firstPair[1].id, 'color-night-ai');

  const secondPair = getAdvantagePair(1, ADVANTAGE_CARDS);
  assert.equal(secondPair[0].id, 'solar-24-7');
  assert.equal(secondPair[1].id, 'active-defense');

  // Wrapping around slide 2 returns slide 0
  const wrappedPair = getAdvantagePair(2, ADVANTAGE_CARDS);
  assert.equal(wrappedPair[0].id, firstPair[0].id);
  assert.equal(wrappedPair[1].id, firstPair[1].id);
});

test('getVisibleReviewWindow returns left, center, right circular neighbors', () => {
  const win0 = getVisibleReviewWindow(0, LUXURY_BUYER_REVIEWS);
  assert.ok(win0);
  assert.equal(win0.center.index, 0);
  assert.equal(win0.left.index, LUXURY_BUYER_REVIEWS.length - 1);
  assert.equal(win0.right.index, 1);

  const win1 = getVisibleReviewWindow(1, LUXURY_BUYER_REVIEWS);
  assert.ok(win1);
  assert.equal(win1.left.index, 0);
  assert.equal(win1.center.index, 1);
  assert.equal(win1.right.index, 2);
});

test('validateNewsletterEmail rejects blank/invalid addresses and normalizes valid emails', () => {
  const emptyRes = validateNewsletterEmail('   ');
  assert.equal(emptyRes.valid, false);
  assert.ok(emptyRes.error);

  const badRes = validateNewsletterEmail('not-an-email');
  assert.equal(badRes.valid, false);
  assert.ok(badRes.error);

  const okRes = validateNewsletterEmail('  Buyer@EZVIZWifi.LK ');
  assert.equal(okRes.valid, true);
  assert.equal(okRes.normalizedEmail, 'buyer@ezvizwifi.lk');
  assert.equal(okRes.error, undefined);
});

test('interactive features dataset contains the 4 required tabs starting with Video Clarity', () => {
  assert.deepEqual(
    INTERACTIVE_FEATURES.map((f) => f.label),
    ['Video Clarity', 'Night Vision', 'Weatherproof', 'Smart Connectivity']
  );
});
