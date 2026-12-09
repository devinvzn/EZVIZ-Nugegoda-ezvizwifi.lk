import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  isLegalPolicyPage,
  LEGAL_POLICIES,
  LEGAL_POLICY_LINKS,
  OFFICIAL_BUSINESS_INFO,
} from './legalPolicies';

describe('legalPolicies PayHere compliance dataset', () => {
  it('exposes exact Google Business Profile and PayHere merchant details', () => {
    assert.equal(OFFICIAL_BUSINESS_INFO.businessName, 'EZVIZWIFI Nugegoda');
    assert.equal(OFFICIAL_BUSINESS_INFO.websiteDisplay, 'www.ezvizwifi.lk');
    assert.equal(
      OFFICIAL_BUSINESS_INFO.addressFull,
      '75A Mirihana Rd, Nugegoda 10250, Sri Lanka'
    );
    assert.equal(OFFICIAL_BUSINESS_INFO.phoneLocal, '074 285 4085');
    assert.equal(OFFICIAL_BUSINESS_INFO.phoneInternational, '+94 74 285 4085');
    assert.equal(OFFICIAL_BUSINESS_INFO.email, 'info@ezvizwifi.lk');
    assert.match(OFFICIAL_BUSINESS_INFO.storeHours, /daily until 8:00 PM/i);
  });

  it('defines all three required policy routes and type guard cleanly', () => {
    assert.deepEqual(
      LEGAL_POLICY_LINKS.map((l) => l.path),
      ['/refund-policy', '/privacy-policy', '/terms']
    );
    assert.equal(isLegalPolicyPage('refund-policy'), true);
    assert.equal(isLegalPolicyPage('privacy-policy'), true);
    assert.equal(isLegalPolicyPage('terms'), true);
    assert.equal(isLegalPolicyPage('home'), false);
  });

  it('includes mandatory PayHere clauses across Return/Refund, Privacy, and Terms documents', () => {
    const flattenDoc = (id: keyof typeof LEGAL_POLICIES) => {
      const doc = LEGAL_POLICIES[id];
      return [
        doc.title,
        doc.subtitle,
        ...doc.highlights.map((h) => `${h.label} ${h.value}`),
        ...doc.sections.flatMap((s) => [
          s.heading,
          ...s.paragraphs,
          ...(s.bullets ?? []),
        ]),
      ].join(' ');
    };

    const refundText = flattenDoc('refund-policy');
    assert.match(refundText, /7.*days?/i);
    assert.match(refundText, /DOA|Dead on Arrival/i);
    assert.match(refundText, /2-Year/i);
    assert.match(refundText, /5[–-]10 business days/i);
    assert.match(refundText, /PayHere/i);
    assert.match(refundText, /bank transfer/i);
    assert.match(refundText, /No Cash on Delivery|does not offer Cash on Delivery/i);
    assert.match(refundText, /Sri Lanka/i);
    assert.doesNotMatch(refundText, /lanka[\s_-]?qr/i);

    const privacyText = flattenDoc('privacy-policy');
    assert.match(privacyText, /EZVIZWIFI Nugegoda/);
    assert.match(privacyText, /75A Mirihana Rd, Nugegoda 10250, Sri Lanka/);
    assert.match(privacyText, /info@ezvizwifi\.lk/);
    assert.match(privacyText, /PayHere/i);
    assert.doesNotMatch(privacyText, /lanka[\s_-]?qr/i);
    assert.match(privacyText, /PCI-DSS/i);

    const termsText = flattenDoc('terms');
    assert.match(termsText, /EZVIZWIFI Nugegoda/);
    assert.match(termsText, /www\.ezvizwifi\.lk/);
    assert.match(termsText, /Visa/i);
    assert.match(termsText, /Mastercard/i);
    assert.doesNotMatch(termsText, /lanka[\s_-]?qr/i);
    assert.match(termsText, /Bank Transfer/i);
    assert.match(termsText, /No Cash on Delivery/i);
    assert.match(termsText, /Sri Lanka/i);
  });
});
