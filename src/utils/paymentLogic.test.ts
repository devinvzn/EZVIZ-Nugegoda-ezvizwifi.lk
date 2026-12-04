import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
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

  it('exposes exact requested Cart Drawer and Footer payment badge labels', () => {
    assert.deepEqual(CART_PAYMENT_BADGES, [
      'VISA / Mastercard',
      'KOKO',
      'Cash on Delivery',
      'Store Pickup',
    ]);
    assert.deepEqual(FOOTER_PAYMENT_BADGES, [
      'Visa',
      'Mastercard',
      'KOKO',
      'COD',
      'Store Pickup',
    ]);
  });
});
