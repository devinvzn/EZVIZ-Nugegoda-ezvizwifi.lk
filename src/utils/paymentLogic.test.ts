import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ACCEPTED_PAYMENT_METHODS,
  calculateKokoInstallment,
  CART_PAYMENT_BADGES,
  FOOTER_PAYMENT_BADGES,
  formatKokoInstallmentRs,
} from './paymentLogic';

describe('paymentLogic KOKO calculator and badges', () => {
  it('computes 1/3 KOKO installments including the 12% Koko convenience fee rounded to nearest LKR', () => {
    // (24500 * 1.12) / 3 = 9146.666... -> 9147
    assert.equal(calculateKokoInstallment(24500), 9147);
    assert.equal(formatKokoInstallmentRs(24500), 'Rs. 9,147');

    // (17020 * 1.12) / 3 = 6354.133... -> 6354
    assert.equal(calculateKokoInstallment(17020), 6354);
    assert.equal(formatKokoInstallmentRs(17020), 'Rs. 6,354');

    // (1000 * 1.12) / 3 = 373.333... -> 373
    assert.equal(calculateKokoInstallment(1000), 373);
    assert.equal(formatKokoInstallmentRs(1000), 'Rs. 373');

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
    assert.equal(
      ACCEPTED_PAYMENT_METHODS.find((item) => item.id === 'koko')?.logoSrc,
      '/images/koko-logo.png'
    );
  });
});
