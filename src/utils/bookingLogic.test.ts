import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOOKING_SERVICE_TYPES,
  BOOKING_WHATSAPP_NUMBER,
  buildCctvBookingWhatsAppMessage,
  buildCctvBookingWhatsAppUrl,
  INITIAL_CCTV_BOOKING_FORM,
  isSafeHttpUrl,
  validateCctvBookingForm,
} from './bookingLogic';

test('validateCctvBookingForm catches missing required fields and unsafe URLs', () => {
  const emptyErrors = validateCctvBookingForm(INITIAL_CCTV_BOOKING_FORM);
  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.phone);
  assert.ok(emptyErrors.address);
  assert.equal(emptyErrors.mapsLink, undefined);

  const unsafeLinkErrors = validateCctvBookingForm({
    name: 'Kasun Perera',
    phone: '077 123 4567',
    serviceType: 'Breakdown / Camera Repair',
    address: '42 High Level Rd, Nugegoda',
    mapsLink: 'javascript:alert(1)',
  });
  assert.ok(unsafeLinkErrors.mapsLink);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('https://maps.app.goo.gl/abc123'), true);
});

test('validateCctvBookingForm accepts valid bookings with or without optional Google Maps link', () => {
  const withoutMaps = validateCctvBookingForm({
    name: 'Nimali Silva',
    phone: '+94 74 285 4085',
    serviceType: 'New CCTV Installation / Quotation',
    address: '15 Nawala Rd, Rajagiriya',
    mapsLink: '',
  });
  assert.deepEqual(withoutMaps, {});

  const withMaps = validateCctvBookingForm({
    name: 'Dinesh Fernando',
    phone: '0712345678',
    serviceType: 'System Upgrade / Relocation',
    address: '88 Galle Rd, Dehiwala',
    mapsLink: 'https://maps.google.com/?q=6.8649,79.8997',
  });
  assert.deepEqual(withMaps, {});
});

test('buildCctvBookingWhatsAppUrl constructs https://wa.me/94742854085 link with all pre-filled fields', () => {
  assert.deepEqual(BOOKING_SERVICE_TYPES, [
    'New CCTV Installation / Quotation',
    'Breakdown / Camera Repair',
    'System Upgrade / Relocation',
  ]);

  const values = {
    name: 'Ruwan Jayasinghe',
    phone: '077 889 9001',
    serviceType: 'Breakdown / Camera Repair' as const,
    address: '120 Stanley Thilakaratne Mawatha, Nugegoda',
    mapsLink: 'https://maps.app.goo.gl/ezvizNugegoda',
  };

  const message = buildCctvBookingWhatsAppMessage(values);
  assert.match(message, /Ruwan Jayasinghe/);
  assert.match(message, /077 889 9001/);
  assert.match(message, /Breakdown \/ Camera Repair/);
  assert.match(message, /120 Stanley Thilakaratne Mawatha, Nugegoda/);
  assert.match(message, /https:\/\/maps\.app\.goo\.gl\/ezvizNugegoda/);

  const url = buildCctvBookingWhatsAppUrl(values);
  assert.ok(url.startsWith(`https://wa.me/${BOOKING_WHATSAPP_NUMBER}?text=`));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.equal(decoded, message);

  // Without optional Google Maps link, omits the location line cleanly
  const noMapMessage = buildCctvBookingWhatsAppMessage({
    ...values,
    mapsLink: '',
  });
  assert.doesNotMatch(noMapMessage, /Google Maps Location:/);
});
