import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ABOUT_SHOWCASE_IMAGE_URL,
  ABOUT_TRUST_METRICS,
  ABOUT_WHY_CHOOSE_FEATURES,
  formatAnimatedMetricValue,
} from './aboutLogic';

describe('aboutLogic data and animated metric formatting', () => {
  it('defines the 4 required trust metrics and 3 Why Choose Us feature pillars', () => {
    assert.equal(ABOUT_TRUST_METRICS.length, 4);
    assert.deepEqual(
      ABOUT_TRUST_METRICS.map((m) => m.display),
      ['100%', '2,500+', '1 Year', '24–48h']
    );

    assert.equal(ABOUT_WHY_CHOOSE_FEATURES.length, 3);
    assert.deepEqual(
      ABOUT_WHY_CHOOSE_FEATURES.map((f) => f.title),
      [
        'Authentic Hardware & Warranty',
        'Expert Technical Support',
        'Fast Islandwide Shipping',
      ]
    );
    assert.match(
      ABOUT_SHOWCASE_IMAGE_URL,
      /about_ezviz_studio_showcase_1796381416792(?:-[\w-]+)?\.jpg$/
    );
  });

  it('interpolates trust metrics cleanly from 0 to final display string', () => {
    const [genuine, homes, warranty, delivery] = ABOUT_TRUST_METRICS;

    assert.equal(formatAnimatedMetricValue(genuine, 0), '0%');
    assert.equal(formatAnimatedMetricValue(genuine, 1), '100%');

    assert.equal(formatAnimatedMetricValue(homes, 0), '0+');
    assert.equal(formatAnimatedMetricValue(homes, 1), '2,500+');
    const midHomes = formatAnimatedMetricValue(homes, 0.5);
    assert.match(midHomes, /^[\d,]+\+$/);

    assert.equal(formatAnimatedMetricValue(warranty, 0), '1 Year');
    assert.equal(formatAnimatedMetricValue(warranty, 1), '1 Year');

    assert.equal(formatAnimatedMetricValue(delivery, 0), '24–24h');
    assert.equal(formatAnimatedMetricValue(delivery, 1), '24–48h');
  });
});
