import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLuxuryCartWhatsAppMessage,
  buildShopifyCheckoutPayload,
  calculateCartTotalsByPaymentMethod,
  calculateLuxuryCartSummary,
  clampCartQuantity,
  filterMerchandiseCartLines,
  formatCartItemCount,
  formatCartLkr,
  getEffectiveMaxQuantity,
  LuxuryCartLine,
  parseStoredCartPaymentMethod,
  removeLocalCartLine,
  shouldShowVariantLabel,
  updateLocalCartLineQty,
  upsertLocalCartLine,
} from './cartLogic';
import {
  isValidShopifyCartGid,
  isValidShopifyCartLineGid,
  mapShopifyCartResponse,
} from '../shopify/shopifyUtils';

const SAMPLE_LINE: Omit<LuxuryCartLine, 'linePrice'> = {
  id: 'ezviz-h9c-dual-lens::camera-only',
  productId: 'ezviz-h9c-dual-lens',
  productHandle: 'ezviz-h9c-dual-lens',
  title: 'EZVIZ H9c 3K Dual-Lens Pan & Tilt',
  variantId: 'camera-only',
  variantTitle: 'Camera Only',
  sku: 'CS-H9C-R100-8H33WKFL',
  image: new URL('../assets/images/official/h9c-dual-3k.png', import.meta.url).href,
  unitPrice: 24500,
  quantity: 1,
  availableForSale: true,
  quantityAvailable: 3,
  currencyCode: 'LKR',
};

describe('cartLogic pure helpers', () => {
  it('formats LKR amounts and singular/plural item count pills cleanly', () => {
    assert.equal(formatCartLkr(24500), 'Rs. 24,500');
    assert.equal(formatCartLkr(0), 'Rs. 0');
    assert.equal(formatCartItemCount(0), '0 items');
    assert.equal(formatCartItemCount(1), '1 item');
    assert.equal(formatCartItemCount(4), '4 items');
  });

  it('hides empty or Default Title variant labels', () => {
    assert.equal(shouldShowVariantLabel('Default Title'), false);
    assert.equal(shouldShowVariantLabel('  default title  '), false);
    assert.equal(shouldShowVariantLabel(''), false);
    assert.equal(shouldShowVariantLabel(null), false);
    assert.equal(shouldShowVariantLabel('Camera + 128GB MicroSD'), true);
  });

  it('enforces Shopify inventory limits cleanly via clampCartQuantity', () => {
    assert.equal(
      getEffectiveMaxQuantity({ quantityAvailable: 4, availableForSale: true }),
      4
    );
    assert.equal(
      getEffectiveMaxQuantity({ quantityAvailable: 50, availableForSale: true }),
      20
    );
    assert.equal(
      getEffectiveMaxQuantity({ quantityAvailable: 4, availableForSale: false }),
      0
    );

    const withinStock = clampCartQuantity(2, 5);
    assert.equal(withinStock.quantity, 2);
    assert.equal(withinStock.cappedAtStock, false);

    const exceedsStock = clampCartQuantity(7, 3);
    assert.equal(exceedsStock.quantity, 3);
    assert.equal(exceedsStock.cappedAtStock, true);
  });

  it('upserts, updates, removes lines and computes accurate totals', () => {
    const added = upsertLocalCartLine([], SAMPLE_LINE);
    assert.equal(added.lines.length, 1);
    assert.equal(added.lines[0].linePrice, 24500);
    assert.equal(added.cappedAtStock, false);

    // Adding 5 more exceeds quantityAvailable = 3 -> capped cleanly at 3
    const capped = upsertLocalCartLine(added.lines, {
      ...SAMPLE_LINE,
      quantity: 5,
    });
    assert.equal(capped.lines[0].quantity, 3);
    assert.equal(capped.lines[0].linePrice, 73500);
    assert.equal(capped.cappedAtStock, true);

    const updated = updateLocalCartLineQty(capped.lines, SAMPLE_LINE.id, 2);
    assert.equal(updated.lines[0].quantity, 2);
    assert.equal(updated.lines[0].linePrice, 49000);

    const summary = calculateLuxuryCartSummary(updated.lines);
    assert.deepEqual(summary, { totalQuantity: 2, subtotal: 49000 });

    const waText = buildLuxuryCartWhatsAppMessage(
      updated.lines,
      summary.subtotal
    );
    assert.match(waText, /EZVIZ H9c 3K Dual-Lens Pan & Tilt/);
    assert.match(waText, /Rs\. 49,000/);

    const removed = removeLocalCartLine(updated.lines, SAMPLE_LINE.id);
    assert.equal(removed.length, 0);
  });
});

describe('Shopify Cart GID validators and mapper', () => {
  it('validates Shopify Cart and CartLine GIDs including query key tokens', () => {
    assert.equal(
      isValidShopifyCartGid(
        'gid://shopify/Cart/Z2NwLXVzLWNlbnRyYWwxOjAxSjEyMw?key=abc123XYZ'
      ),
      true
    );
    assert.equal(isValidShopifyCartGid('gid://shopify/Product/12345'), false);
    assert.equal(isValidShopifyCartGid('javascript:alert(1)'), false);

    assert.equal(
      isValidShopifyCartLineGid(
        'gid://shopify/CartLine/line-98765?cart=Z2NwLXVz'
      ),
      true
    );
    assert.equal(isValidShopifyCartLineGid('bad-line-id'), false);
  });

  it('maps raw Shopify cart payload with custom checkout domain safely and rejects non-HTTPS checkoutUrl', () => {
    const mapped = mapShopifyCartResponse(
      {
        id: 'gid://shopify/Cart/Z2NwLXVzLWNlbnRyYWwxOjAxSjEyMw?key=tok123',
        checkoutUrl: 'https://checkout.ezvizwifi.lk/cart/c/tok123',
        totalQuantity: 2,
        cost: {
          subtotalAmount: { amount: '49000.00', currencyCode: 'LKR' },
        },
        lines: {
          nodes: [
            {
              id: 'gid://shopify/CartLine/line-1?cart=tok123',
              quantity: 2,
              cost: {
                amountPerQuantity: { amount: '24500.00', currencyCode: 'LKR' },
                totalAmount: { amount: '49000.00', currencyCode: 'LKR' },
              },
              merchandise: {
                id: 'gid://shopify/ProductVariant/123456',
                title: 'Default Title',
                sku: 'CS-H9C',
                availableForSale: true,
                quantityAvailable: 5,
                price: { amount: '24500.00', currencyCode: 'LKR' },
                image: { url: 'https://cdn.shopify.com/s/files/h9c.png' },
                product: {
                  id: 'gid://shopify/Product/999',
                  handle: 'ezviz-h9c-dual-lens',
                  title: 'EZVIZ H9c Dual-Lens',
                },
              },
            },
          ],
        },
      },
      'ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com'
    );

    assert.ok(mapped);
    assert.equal(
      mapped.checkoutUrl,
      'https://checkout.ezvizwifi.lk/cart/c/tok123'
    );
    assert.equal(mapped.totalQuantity, 2);
    assert.equal(mapped.subtotal, 49000);
    assert.equal(mapped.lines.length, 1);
    assert.equal(mapped.lines[0].quantityAvailable, 5);
    assert.equal(mapped.lines[0].productHandle, 'ezviz-h9c-dual-lens');

    // Rejects unsafe non-HTTPS checkoutUrl
    const unsafe = mapShopifyCartResponse(
      {
        id: 'gid://shopify/Cart/Z2NwLXVzLWNlbnRyYWwxOjAxSjEyMw?key=tok123',
        checkoutUrl: 'javascript:alert(1)',
        totalQuantity: 1,
        lines: { nodes: [] },
      },
      'ezviz-wifi-hub-s54mx-bbz82ev0.myshopify.com'
    );
    assert.equal(unsafe, null);
  });
});

describe('Payment-method-based Service Charge (Koko 12%) and checkout payload', () => {
  const SERVICE_CHARGE_VARIANT_GID =
    'gid://shopify/ProductVariant/999000111222';
  const CAMERA_LINE: LuxuryCartLine = {
    ...SAMPLE_LINE,
    shopifyVariantId: 'gid://shopify/ProductVariant/123456789',
    unitPrice: 24500,
    quantity: 1,
    linePrice: 24500,
  };
  const STALE_SERVICE_CHARGE_LINE: LuxuryCartLine = {
    id: 'service-charge-line',
    productId: 'gid://shopify/Product/999000',
    productHandle: 'service-charge',
    title: 'Service Charge',
    variantId: SERVICE_CHARGE_VARIANT_GID,
    variantTitle: 'Default Title',
    shopifyVariantId: SERVICE_CHARGE_VARIANT_GID,
    sku: 'SERVICE-CHARGE',
    image: '',
    unitPrice: 1,
    quantity: 2940,
    linePrice: 2940,
    availableForSale: true,
    quantityAvailable: null,
    currencyCode: 'LKR',
  };

  it('parses stored payment method safely and defaults to standard', () => {
    assert.equal(parseStoredCartPaymentMethod('koko'), 'koko');
    assert.equal(parseStoredCartPaymentMethod('standard'), 'standard');
    assert.equal(parseStoredCartPaymentMethod(null), 'standard');
    assert.equal(parseStoredCartPaymentMethod('unknown'), 'standard');
  });

  it('computes 0 service charge for standard and 12% rounded service charge + ceil/3 installment for Koko', () => {
    const standardTotals = calculateCartTotalsByPaymentMethod(
      [CAMERA_LINE],
      'standard',
      SERVICE_CHARGE_VARIANT_GID
    );
    assert.deepEqual(standardTotals, {
      totalQuantity: 1,
      merchandiseSubtotal: 24500,
      serviceChargeAmount: 0,
      finalTotal: 24500,
      kokoInstallmentAmount: 8167,
    });

    const kokoTotals = calculateCartTotalsByPaymentMethod(
      [CAMERA_LINE],
      'koko',
      SERVICE_CHARGE_VARIANT_GID
    );
    // 24500 * 0.12 = 2940; total = 27440; Math.ceil(27440 / 3) = 9147
    assert.deepEqual(kokoTotals, {
      totalQuantity: 1,
      merchandiseSubtotal: 24500,
      serviceChargeAmount: 2940,
      finalTotal: 27440,
      kokoInstallmentAmount: 9147,
    });
  });

  it('strictly excludes internal service-charge lines from merchandiseSubtotal so charges never compound', () => {
    const filtered = filterMerchandiseCartLines(
      [CAMERA_LINE, STALE_SERVICE_CHARGE_LINE],
      SERVICE_CHARGE_VARIANT_GID
    );
    assert.equal(filtered.length, 1);
    assert.equal(filtered[0].productHandle, 'ezviz-h9c-dual-lens');

    const totals = calculateCartTotalsByPaymentMethod(
      [CAMERA_LINE, STALE_SERVICE_CHARGE_LINE],
      'koko',
      SERVICE_CHARGE_VARIANT_GID
    );
    assert.equal(totals.totalQuantity, 1);
    assert.equal(totals.merchandiseSubtotal, 24500);
    assert.equal(totals.serviceChargeAmount, 2940);
    assert.equal(totals.finalTotal, 27440);
  });

  it('builds Shopify checkout payload with service charge line + Koko attribute/note only when Koko is selected', () => {
    const standardPayload = buildShopifyCheckoutPayload(
      [CAMERA_LINE],
      'standard',
      SERVICE_CHARGE_VARIANT_GID
    );
    assert.deepEqual(standardPayload.lines, [
      {
        merchandiseId: 'gid://shopify/ProductVariant/123456789',
        quantity: 1,
      },
    ]);
    assert.equal(standardPayload.serviceChargeAmount, 0);
    assert.equal(standardPayload.includedServiceChargeLine, false);
    assert.equal(standardPayload.missingServiceChargeVariant, false);
    assert.equal(standardPayload.note, undefined);
    assert.equal(standardPayload.attributes, undefined);

    const kokoPayload = buildShopifyCheckoutPayload(
      [CAMERA_LINE],
      'koko',
      SERVICE_CHARGE_VARIANT_GID
    );
    assert.deepEqual(kokoPayload.lines, [
      {
        merchandiseId: 'gid://shopify/ProductVariant/123456789',
        quantity: 1,
      },
      {
        merchandiseId: SERVICE_CHARGE_VARIANT_GID,
        quantity: 2940,
      },
    ]);
    assert.equal(kokoPayload.serviceChargeAmount, 2940);
    assert.equal(kokoPayload.finalTotal, 27440);
    assert.equal(kokoPayload.includedServiceChargeLine, true);
    assert.equal(kokoPayload.missingServiceChargeVariant, false);
    assert.equal(kokoPayload.note, 'Payment Preference: Koko');
    assert.deepEqual(kokoPayload.attributes, [
      { key: 'Payment Preference', value: 'Koko' },
    ]);

    // Graceful fallback when service-charge variantId is missing (does not crash checkout)
    const missingVariantPayload = buildShopifyCheckoutPayload(
      [CAMERA_LINE],
      'koko',
      null
    );
    assert.equal(missingVariantPayload.lines.length, 1);
    assert.equal(missingVariantPayload.includedServiceChargeLine, false);
    assert.equal(missingVariantPayload.missingServiceChargeVariant, true);
    assert.equal(missingVariantPayload.note, 'Payment Preference: Koko');
  });

  it('formats WhatsApp fallback message with Service Charge and Total when Koko is selected', () => {
    const msg = buildLuxuryCartWhatsAppMessage([CAMERA_LINE], 24500, {
      paymentMethod: 'koko',
      serviceChargeAmount: 2940,
      finalTotal: 27440,
    });
    assert.match(msg, /Subtotal: Rs\. 24,500/);
    assert.match(msg, /Service Charge: Rs\. 2,940/);
    assert.match(msg, /Total: Rs\. 27,440/);
    assert.match(msg, /Payment Preference: Koko/);
    assert.doesNotMatch(msg, /12%/);
  });
});
