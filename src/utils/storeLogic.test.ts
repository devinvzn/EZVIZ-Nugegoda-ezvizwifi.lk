import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS, STORE_INFO } from '../data/products';
import {
  buildStoreHash,
  buildWhatsAppCartMessage,
  buildWhatsAppUrl,
  calculateCartTotals,
  CartItem,
  CheckoutFormValues,
  filterAndSortProducts,
  formatLKR,
  generateOrderNumber,
  isValidSriLankanPhone,
  parseStoreHash,
  validateCheckoutForm,
} from './storeLogic';

const sampleItem: CartItem = {
  key: 'ezviz-h8c-2k::plus-64gb::no-install',
  productId: 'ezviz-h8c-2k',
  sku: 'CS-H8c-R100-1K3WKFL',
  name: 'EZVIZ H8c 2K+ Outdoor Pan & Tilt',
  variantId: 'plus-64gb',
  variantLabel: '+ 64GB MicroSD',
  unitBasePrice: 17900,
  variantDelta: 2400,
  includeInstallation: false,
  installationFeePerUnit: 3500,
  quantity: 1,
};

test('formatLKR formats whole rupee amounts cleanly', () => {
  assert.equal(formatLKR(17900), 'LKR 17,900');
  assert.equal(formatLKR(0), 'LKR 0');
});

test('calculateCartTotals computes delivery fees and free Colombo threshold accurately', () => {
  const colomboBelow = calculateCartTotals([sampleItem], 'colombo');
  assert.equal(colomboBelow.subtotal, 20300);
  assert.equal(colomboBelow.deliveryFee, STORE_INFO.colomboDeliveryFee);
  assert.equal(colomboBelow.freeDeliveryQualified, false);
  assert.equal(colomboBelow.amountToFreeDelivery, 4700);
  assert.equal(colomboBelow.grandTotal, 20750);

  const colomboFree = calculateCartTotals([{ ...sampleItem, quantity: 2 }], 'colombo');
  assert.equal(colomboFree.subtotal, 40600);
  assert.equal(colomboFree.deliveryFee, 0);
  assert.equal(colomboFree.freeDeliveryQualified, true);
  assert.equal(colomboFree.grandTotal, 40600);

  const islandwide = calculateCartTotals([{ ...sampleItem, quantity: 2 }], 'islandwide');
  assert.equal(islandwide.deliveryFee, STORE_INFO.islandwideDeliveryFee);
  assert.equal(islandwide.grandTotal, 41250);

  const pickupWithInstall = calculateCartTotals(
    [{ ...sampleItem, includeInstallation: true }],
    'pickup'
  );
  assert.equal(pickupWithInstall.installationSubtotal, 3500);
  assert.equal(pickupWithInstall.subtotal, 23800);
  assert.equal(pickupWithInstall.deliveryFee, 0);
  assert.equal(pickupWithInstall.grandTotal, 23800);
});

test('filterAndSortProducts filters by category, search query, and sorts by price', () => {
  const dualBullet = filterAndSortProducts(PRODUCTS, {
    category: 'dual-bullet',
    query: '',
    sort: 'featured',
  });
  assert.equal(dualBullet.length, 3);
  assert.equal(dualBullet[0].id, 'ezviz-h9c-dual-lens');

  const searchDoorbell = filterAndSortProducts(PRODUCTS, {
    category: 'all',
    query: 'DB2',
    sort: 'featured',
  });
  assert.equal(searchDoorbell.length, 1);
  assert.equal(searchDoorbell[0].id, 'ezviz-db2-2k-doorbell');

  const sortedAsc = filterAndSortProducts(PRODUCTS, {
    category: 'all',
    query: '',
    sort: 'price-asc',
  });
  for (let i = 1; i < sortedAsc.length; i++) {
    assert.ok(sortedAsc[i].basePrice >= sortedAsc[i - 1].basePrice);
  }
});

test('Sri Lankan phone and checkout form validation catch missing/invalid inputs', () => {
  assert.equal(isValidSriLankanPhone('077 450 8820'), true);
  assert.equal(isValidSriLankanPhone('+94774508820'), true);
  assert.equal(isValidSriLankanPhone('12345'), false);

  const emptyDeliveryForm: CheckoutFormValues = {
    fullName: '',
    phone: '077',
    paymentMethod: 'cod',
    deliveryZone: 'colombo',
    district: '',
    address: '',
    notes: '',
  };
  const deliveryErrors = validateCheckoutForm(emptyDeliveryForm);
  assert.ok(deliveryErrors.fullName);
  assert.ok(deliveryErrors.phone);
  assert.ok(deliveryErrors.district);
  assert.ok(deliveryErrors.address);

  const validPickupForm: CheckoutFormValues = {
    fullName: 'Kasun Perera',
    phone: '0771234567',
    paymentMethod: 'store-pickup',
    deliveryZone: 'pickup',
    district: '',
    address: '',
    notes: '',
  };
  assert.deepEqual(validateCheckoutForm(validPickupForm), {});
});

test('buildWhatsAppCartMessage and buildWhatsAppUrl include order number, domain, and totals', () => {
  const totals = calculateCartTotals([sampleItem], 'colombo');
  const orderNumber = generateOrderNumber(0, new Date('2026-12-03T10:00:00Z'));
  const msg = buildWhatsAppCartMessage({
    items: [sampleItem],
    totals,
    deliveryZone: 'colombo',
    orderNumber,
  });

  assert.match(msg, /ezvizwifi\.lk/);
  assert.match(msg, new RegExp(orderNumber));
  assert.match(msg, /EZVIZ H8c 2K\+/);
  assert.match(msg, /LKR 20,750/);

  const url = buildWhatsAppUrl(msg);
  assert.ok(url.startsWith(`https://wa.me/${STORE_INFO.whatsappNumber}?text=`));
});

test('parseStoreHash and buildStoreHash route cleanly between Home and Products pages', () => {
  assert.deepEqual(parseStoreHash(''), { page: 'home', category: 'all' });
  assert.deepEqual(parseStoreHash('#/'), { page: 'home', category: 'all' });
  assert.deepEqual(parseStoreHash('#why-us'), {
    page: 'home',
    category: 'all',
    section: 'why-us',
  });
  assert.deepEqual(parseStoreHash('#/products'), {
    page: 'products',
    category: 'all',
  });
  assert.deepEqual(parseStoreHash('#/products?category=outdoor-ptz'), {
    page: 'products',
    category: 'outdoor-ptz',
  });
  assert.deepEqual(parseStoreHash('#/products?category=invalid'), {
    page: 'products',
    category: 'all',
  });
  assert.deepEqual(parseStoreHash('#/product/ezviz-h8c-pro-4k'), {
    page: 'product',
    category: 'all',
    productId: 'ezviz-h8c-pro-4k',
  });

  assert.equal(buildStoreHash({ page: 'home' }), '#/');
  assert.equal(
    buildStoreHash({ page: 'products', category: 'solar-battery' }),
    '#/products?category=solar-battery'
  );
  assert.equal(buildStoreHash({ page: 'products', category: 'all' }), '#/products');
  assert.equal(
    buildStoreHash({ page: 'product', productId: 'ezviz-h8c-pro-4k' }),
    '#/product/ezviz-h8c-pro-4k'
  );
});
