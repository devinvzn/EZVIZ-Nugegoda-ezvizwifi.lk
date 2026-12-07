import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAddToCartPayload,
  buildInitiateCheckoutPayload,
  buildViewContentPayload,
  META_PIXEL_ID,
  OFFICIAL_FACEBOOK_URL,
  trackMetaAddToCart,
  trackMetaInitiateCheckout,
  trackMetaPageView,
  trackMetaViewContent,
} from './metaPixel';

test('META_PIXEL_ID and OFFICIAL_FACEBOOK_URL match exact configured identifiers', () => {
  assert.equal(META_PIXEL_ID, '1644851066651351');
  assert.equal(OFFICIAL_FACEBOOK_URL, 'https://www.facebook.com/ezvizwifi.lk');
});

test('Meta Pixel e-commerce payload builders format standard LKR payloads accurately', () => {
  const viewPayload = buildViewContentPayload({
    id: 'CS-HP7-3MP',
    name: 'VIDEO PHONE HP7 (3MP)',
    category: 'Smart Entry',
    price: 44098,
  });
  assert.deepEqual(viewPayload, {
    content_ids: ['CS-HP7-3MP'],
    content_name: 'VIDEO PHONE HP7 (3MP)',
    content_type: 'product',
    content_category: 'Smart Entry',
    value: 44098,
    currency: 'LKR',
  });

  const addPayload = buildAddToCartPayload({
    id: 'CS-H8C-PRO',
    name: 'EZVIZ H8c Pro 3K',
    unitPrice: 24500,
    quantity: 2,
  });
  assert.deepEqual(addPayload, {
    content_ids: ['CS-H8C-PRO'],
    content_name: 'EZVIZ H8c Pro 3K',
    content_type: 'product',
    contents: [{ id: 'CS-H8C-PRO', quantity: 2, item_price: 24500 }],
    value: 49000,
    currency: 'LKR',
  });

  const checkoutPayload = buildInitiateCheckoutPayload({
    items: [
      { id: 'CS-HP7', quantity: 1, unitPrice: 44098 },
      { id: 'CS-H8C', quantity: 2, unitPrice: 18500 },
    ],
  });
  assert.deepEqual(checkoutPayload, {
    content_ids: ['CS-HP7', 'CS-H8C'],
    content_type: 'product',
    contents: [
      { id: 'CS-HP7', quantity: 1, item_price: 44098 },
      { id: 'CS-H8C', quantity: 2, item_price: 18500 },
    ],
    num_items: 3,
    value: 81098,
    currency: 'LKR',
  });
});

test('Meta Pixel dispatchers fail safely when window.fbq is unavailable (SSR / blocked)', () => {
  assert.equal(trackMetaPageView(), false);
  assert.equal(
    trackMetaViewContent({ id: 'SKU-1', name: 'Test Camera', price: 15000 }),
    false
  );
  assert.equal(
    trackMetaAddToCart({
      id: 'SKU-1',
      name: 'Test Camera',
      unitPrice: 15000,
      quantity: 1,
    }),
    false
  );
  assert.equal(
    trackMetaInitiateCheckout({
      items: [{ id: 'SKU-1', unitPrice: 15000, quantity: 1 }],
    }),
    false
  );
});
