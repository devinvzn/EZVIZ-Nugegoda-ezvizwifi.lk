import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildContactInquirySummary,
  CONTACT_ADDRESS_SHORT,
  CONTACT_BUSINESS_HOURS,
  CONTACT_BUSINESS_NAME,
  CONTACT_EMAIL,
  CONTACT_FAQ_ITEMS,
  CONTACT_HOTLINE_DISPLAY,
  INQUIRY_TYPE_OPTIONS,
  INITIAL_CONTACT_FORM,
  validateContactForm,
} from './contactLogic';

describe('contactLogic validation and datasets', () => {
  it('matches official Google Business Profile details for EZVIZWIFI Nugegoda', () => {
    assert.equal(CONTACT_BUSINESS_NAME, 'EZVIZWIFI Nugegoda');
    assert.equal(CONTACT_ADDRESS_SHORT, '75A Mirihana Rd, Nugegoda 10250');
    assert.equal(CONTACT_HOTLINE_DISPLAY, '074 285 4085');
    assert.equal(CONTACT_EMAIL, 'info@ezvizwifi.lk');
    assert.equal(CONTACT_BUSINESS_HOURS, 'Open daily until 8:00 PM');
  });

  it('provides all 5 required inquiry types and core FAQ questions', () => {
    assert.deepEqual(INQUIRY_TYPE_OPTIONS, [
      'Product Recommendation',
      'Order Status',
      'Technical / App Setup Support',
      'Warranty Claim',
      'Bulk / Dealer Inquiry',
    ]);

    assert.ok(CONTACT_FAQ_ITEMS.length >= 5);
    const questions = CONTACT_FAQ_ITEMS.map((item) => item.question);
    assert.ok(
      questions.includes('What payment and delivery methods do you accept?')
    );
    assert.ok(
      questions.includes('Are all EZVIZ cameras 100% genuine with warranty?')
    );
    assert.ok(questions.includes('How long does islandwide delivery take?'));
    assert.ok(
      questions.includes('Do I need an NVR or can I use a MicroSD card?')
    );
    assert.ok(
      questions.includes('Do you provide guidance for EZVIZ mobile app setup?')
    );
  });

  it('catches invalid fields and accepts valid Sri Lankan/international contact submissions', () => {
    const emptyErrors = validateContactForm(INITIAL_CONTACT_FORM);
    assert.ok(emptyErrors.fullName);
    assert.ok(emptyErrors.phone);
    assert.ok(emptyErrors.email);
    assert.ok(emptyErrors.message);

    const validSubmission = {
      fullName: 'Dinithi Fernando',
      phone: '+94 77 450 8820',
      email: 'dinithi@example.lk',
      inquiryType: 'Technical / App Setup Support' as const,
      message: 'Need help pairing my new EZVIZ H9c Dual-Lens camera on Wi-Fi.',
    };
    assert.deepEqual(validateContactForm(validSubmission), {});

    const summary = buildContactInquirySummary(validSubmission);
    assert.match(summary, /Dinithi Fernando/);
    assert.match(summary, /Technical \/ App Setup Support/);
    assert.match(summary, /EZVIZ H9c Dual-Lens/);
  });
});
