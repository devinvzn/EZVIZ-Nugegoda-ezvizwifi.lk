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
  it('computes 1/3 KOKO installments rounded to nearest LKR cleanly', () => {
    assert.equal(calculateKokoInstallment(24500), 8167);
    assert.equal(formatKokoInstallmentRs(24500), 'Rs. 8,167');

    assert.equal(calculateKokoInstallment(17020), 5673);
    assert.equal(formatKokoInstallmentRs(17020), 'Rs. 5,673');

    assert.equal(calculateKokoInstallment(0), 0);
    assert.equal(calculateKokoInstallment(-500), 0);
    assert.equal(formatKokoInstallmentRs(0), 'Rs. 0');
  });

  it('exposes all 6 accepted payment badges consistently for PDP, Footer, and Cart Drawer without COD', () => {
    const expectedLabels = [
      'Visa',
      'Mastercard',
      'LankaQR',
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
      ACCEPTED_PAYMENT_METHODS.find((item) => item.id === 'koko')?.logoSrc,
      '/images/koko-logo.png'
    );
  });
});
