/**
 * Replaceable high-resolution studio showcase image URL for the About page Brand Story frame.
 */
export const ABOUT_SHOWCASE_IMAGE_URL = new URL(
  '../assets/images/about_ezviz_studio_showcase_1796381416792.jpg',
  import.meta.url
).pathname;

export interface TrustMetricItem {
  id: string;
  display: string;
  target: number;
  prefix?: string;
  suffix?: string;
  formatThousands?: boolean;
  label: string;
}

export const ABOUT_TRUST_METRICS: readonly TrustMetricItem[] = [
  {
    id: 'genuine',
    display: '100%',
    target: 100,
    suffix: '%',
    label: 'Genuine EZVIZ Products',
  },
  {
    id: 'protected',
    display: '2,500+',
    target: 2500,
    suffix: '+',
    formatThousands: true,
    label: 'Protected Homes & Businesses',
  },
  {
    id: 'warranty',
    display: '1 Year',
    target: 1,
    suffix: ' Year',
    label: 'Official Replacement Warranty',
  },
  {
    id: 'delivery',
    display: '24–48h',
    target: 48,
    prefix: '24–',
    suffix: 'h',
    label: 'Islandwide Delivery',
  },
] as const;

export interface WhyChooseFeature {
  id: 'authentic' | 'support' | 'shipping';
  title: string;
  description: string;
  detail: string;
}

export const ABOUT_WHY_CHOOSE_FEATURES: readonly WhyChooseFeature[] = [
  {
    id: 'authentic',
    title: 'Authentic Hardware & Warranty',
    description:
      'Zero counterfeit risk. Every EZVIZ camera arrives factory-sealed with verified serial registration and official local replacement warranty support.',
    detail: 'Verified Official Supply',
  },
  {
    id: 'support',
    title: 'Expert Technical Support',
    description:
      'Dedicated local specialists guide you from choosing the ideal lens and coverage angle through complete EZVIZ mobile app setup and playback configuration.',
    detail: 'Pre-Sale to App Setup',
  },
  {
    id: 'shipping',
    title: 'Fast Islandwide Shipping',
    description:
      'Protective shock-safe packaging and tracked courier dispatch across Colombo, suburbs, and every province in Sri Lanka within 24 to 48 hours.',
    detail: 'Tracked Doorstep Dispatch',
  },
] as const;

/**
 * Formats an animated trust metric value for a normalized progress [0, 1].
 */
export function formatAnimatedMetricValue(
  metric: TrustMetricItem,
  rawProgress: number
): string {
  const progress = Number.isFinite(rawProgress)
    ? Math.max(0, Math.min(1, rawProgress))
    : 1;

  if (progress >= 0.995) {
    return metric.display;
  }

  // Smooth cubic ease-out for organic count-up
  const eased = 1 - Math.pow(1 - progress, 3);

  if (metric.id === 'delivery') {
    const upper = Math.max(24, Math.round(24 + (metric.target - 24) * eased));
    return `${metric.prefix ?? ''}${upper}${metric.suffix ?? ''}`;
  }

  if (metric.id === 'warranty') {
    const val = Math.max(1, Math.round(metric.target * eased));
    return `${val}${metric.suffix ?? ''}`;
  }

  const current = Math.round(metric.target * eased);
  const formattedNumber = metric.formatThousands
    ? current.toLocaleString('en-US')
    : String(current);

  return `${metric.prefix ?? ''}${formattedNumber}${metric.suffix ?? ''}`;
}
