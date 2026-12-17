import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ACCEPTED_PAYMENT_METHODS,
  calculateKokoInstallment,
  CART_PAYMENT_BADGES,
  FOOTER_PAYMENT_BADGES,
  formatKokoInstallmentRs,
  KOKO_CUSTOMER_EDUCATION_URL,
  KOKO_LOGO_SRC,
  shouldShowKokoInstallment,
} from './paymentLogic';

describe('paymentLogic KOKO calculator and badges', () => {
  it('computes 1/3 KOKO installments as Math.round(price / 3) formatted with commas and hides for non-positive prices', () => {
    // 7100 / 3 = 2366.666... -> 2367
    assert.equal(calculateKokoInstallment(7100), 2367);
    assert.equal(formatKokoInstallmentRs(7100), 'Rs. 2,367');

    // 24500 / 3 = 8166.666... -> 8167
    assert.equal(calculateKokoInstallment(24500), 8167);
    assert.equal(formatKokoInstallmentRs(24500), 'Rs. 8,167');

    // 17020 / 3 = 5673.333... -> 5673
    assert.equal(calculateKokoInstallment(17020), 5673);
    assert.equal(formatKokoInstallmentRs(17020), 'Rs. 5,673');

    // 18000 / 3 = 6000
    assert.equal(calculateKokoInstallment(18000), 6000);
    assert.equal(formatKokoInstallmentRs(18000), 'Rs. 6,000');

    // Non-positive or invalid prices
    assert.equal(shouldShowKokoInstallment(7100), true);
    assert.equal(shouldShowKokoInstallment(0), false);
    assert.equal(shouldShowKokoInstallment(-500), false);
    assert.equal(shouldShowKokoInstallment(Number.NaN), false);
    assert.equal(calculateKokoInstallment(0), 0);
    assert.equal(calculateKokoInstallment(-500), 0);
    assert.equal(formatKokoInstallmentRs(0), 'Rs. 0');
  });

  it('exposes all 5 accepted payment badges consistently for PDP, Footer, and Cart Drawer without COD or LankaQR', () => {
    const expectedLabels = [
      'Visa',
      'Mastercard',
      'Bank Transfer',
      'KOKO',
      'Pay at Store',
    ];

    assert.deepEqual(CART_PAYMENT_BADGES, expectedLabels);
    assert.deepEqual(FOOTER_PAYMENT_BADGES, expectedLabels);
    assert.deepEqual(
      ACCEPTED_PAYMENT_METHODS.map((item) => item.label),
      expectedLabels
    );
    assert.equal(
      ACCEPTED_PAYMENT_METHODS.some((item) => item.label === 'COD'),
      false
    );
    assert.equal(
      ACCEPTED_PAYMENT_METHODS.some((item) => /lanka[\s_-]?qr/i.test(item.label) || /lanka/i.test(item.id)),
      false
    );
    assert.equal(KOKO_LOGO_SRC, '/koko-logo.png');
    assert.equal(
      KOKO_CUSTOMER_EDUCATION_URL,
      'https://paykoko.com/customer-education'
    );
    assert.equal(
      ACCEPTED_PAYMENT_METHODS.find((item) => item.id === 'koko')?.logoSrc,
      '/koko-logo.png'
    );
  });
});
