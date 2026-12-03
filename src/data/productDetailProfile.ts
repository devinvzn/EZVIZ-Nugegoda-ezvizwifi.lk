import { Product } from './products';

export type FeatureIconKey =
  | 'resolution'
  | 'pan-tilt'
  | 'night-vision'
  | 'ai-detection'
  | 'tracking'
  | 'presets';

export interface OverviewFeatureItem {
  icon: FeatureIconKey;
  title: string;
  subtitle: string;
}

export interface PresetPointView {
  id: string;
  index: string;
  label: string;
  caption: string;
  /** Pan/zoom focal point on the panoramic yard visual (percent X/Y) */
  focalX: number;
  focalY: number;
  zoomScale: number;
}

export interface TechnicalSpecGroup {
  groupTitle: string;
  rows: Array<{ label: string; value: string }>;
}

export interface ProductDetailProfile {
  shortModelName: string;
  resolutionBadge: string;
  resolutionDetail: string;
  heroHeadline: string;
  heroSubheadline: string;
  overviewHeading: string;
  overviewSummary: string;
  overviewFeatures: OverviewFeatureItem[];
  coverage: {
    eyebrow: string;
    heading: string;
    description: string;
    horizontalLabel: string;
    horizontalAngle: string;
    verticalLabel: string;
    verticalAngle: string;
    highlightNote: string;
  };
  presetsSection: {
    heading: string;
    description: string;
    maxPresetsLabel: string;
    points: PresetPointView[];
  };
  nightVision: {
    heading: string;
    description: string;
    colorRange: string;
    irRange: string;
    supportsColorNight: boolean;
  };
  activeDefense: {
    heading: string;
    description: string;
    sirenMetric: string;
    spotlightMetric: string;
    alertMetric: string;
  };
  techHighlights: Array<{
    key: 'weather' | 'voice' | 'codec';
    title: string;
    metric: string;
    description: string;
  }>;
  storageOptions: {
    localTitle: string;
    localCapacity: string;
    localNote: string;
    cloudTitle: string;
    cloudNote: string;
  };
  specGroups: TechnicalSpecGroup[];
  inTheBox: string[];
  faqItems: Array<{ question: string; answer: string }>;
}

export const DETAIL_STORY_IMAGES = {
  panoramicYard: '/src/assets/images/ezviz_panoramic_yard_1796295421467.jpg',
  nightVisionColor: '/src/assets/images/ezviz_night_vision_color_1796295417869.jpg',
  nightVisionIr: '/src/assets/images/ezviz_night_vision_ir_1796295417769.jpg',
  activeDefense: '/src/assets/images/ezviz_active_defense_1796295418622.jpg',
} as const;

const DEFAULT_PRESET_POINTS: PresetPointView[] = [
  {
    id: 'gate',
    index: '01',
    label: 'Main Driveway Gate',
    caption: 'Instant return to vehicle entry and courier arrival zone.',
    focalX: 28,
    focalY: 72,
    zoomScale: 1.55,
  },
  {
    id: 'porch',
    index: '02',
    label: 'Covered Car Porch',
    caption: 'Keep parked vehicles and side doors framed at full detail.',
    focalX: 46,
    focalY: 44,
    zoomScale: 1.65,
  },
  {
    id: 'veranda',
    index: '03',
    label: 'Front Veranda Entry',
    caption: 'Monitor front doorway greetings and parcel drop-offs.',
    focalX: 69,
    focalY: 42,
    zoomScale: 1.65,
  },
  {
    id: 'garden',
    index: '04',
    label: 'Garden Perimeter Path',
    caption: 'Check side walkway lighting and boundary walls with one tap.',
    focalX: 82,
    focalY: 66,
    zoomScale: 1.5,
  },
];

function extractResolutionBadge(product: Product): {
  badge: string;
  detail: string;
} {
  const haystack = `${product.name} ${product.shortSpec}`;
  if (/4K/i.test(haystack)) {
    return { badge: '4K Ultra HD', detail: '3840 × 2160 · 8MP Sensor' };
  }
  if (/Dual.*3K|3K/i.test(haystack)) {
    return {
      badge: /Dual/i.test(haystack) ? 'Dual 3K' : '3K 5MP',
      detail: '2880 × 1620 · High-Clarity CMOS',
    };
  }
  if (/2K\+/i.test(haystack)) {
    return { badge: '2K+ QHD', detail: '2560 × 1440 · 4MP Sensor' };
  }
  if (/2K/i.test(haystack)) {
    return { badge: '2K Resolution', detail: '2304 × 1296 · 3MP Sensor' };
  }
  if (/1080p/i.test(haystack)) {
    return { badge: '1080p Full HD', detail: '1920 × 1080 · 2MP Sensor' };
  }
  return { badge: 'V30 · U3 · A2', detail: '24/7 Surveillance Endurance' };
}

function extractShortModelName(product: Product): string {
  return product.name
    .replace(/^EZVIZ\s+/i, '')
    .replace(/\s+(Outdoor|Indoor|Smart|Wire-Free|Battery|Ultra-HD).*$/i, '')
    .trim();
}

function getPanTiltAngles(product: Product): {
  horizontal: string;
  vertical: string;
  isMotorized: boolean;
} {
  const angleSpec = product.specs.find((s) => /Pan|Angle|View/i.test(s.label));
  const val = angleSpec?.value ?? '';
  const hMatch = val.match(/(\d{2,3})°\s*(?:Horizontal|Pan)/i);
  const vMatch = val.match(/(\d{2,3})°\s*(?:Vertical|Tilt)/i);
  if (hMatch && vMatch) {
    return {
      horizontal: `${hMatch[1]}°`,
      vertical: `${vMatch[1]}°`,
      isMotorized: true,
    };
  }
  if (product.id === 'ezviz-h9c-dual-lens') {
    return { horizontal: '350°', vertical: '80°', isMotorized: true };
  }
  if (product.id === 'ezviz-db2-2k-doorbell') {
    return { horizontal: '176°', vertical: '140°', isMotorized: false };
  }
  if (product.category === 'accessories') {
    return { horizontal: '90 MB/s', vertical: '50 MB/s', isMotorized: false };
  }
  return { horizontal: '108°', vertical: '89°', isMotorized: false };
}

function getNightVisionDistances(product: Product): {
  colorRange: string;
  irRange: string;
  supportsColorNight: boolean;
} {
  const nv = product.specs.find((s) => /Night Vision/i.test(s.label))?.value ?? '';
  const colorMatch = nv.match(/Color[^0-9]*(\d+\s*m)/i);
  const irMatch = nv.match(/IR[^0-9]*(\d+\s*m)/i);
  const genericM = nv.match(/(\d+\s*m)/i);

  const supportsColorNight =
    /Color/i.test(nv) ||
    product.category === 'outdoor-ptz' ||
    product.id === 'ezviz-h9c-dual-lens' ||
    product.id === 'ezviz-h3c-2k-bullet' ||
    product.id === 'ezviz-eb3-solar-kit' ||
    product.id === 'ezviz-hb8-wirefree';

  return {
    colorRange: colorMatch?.[1] ?? (supportsColorNight ? genericM?.[1] ?? '20 m' : 'Smart IR'),
    irRange: irMatch?.[1] ?? genericM?.[1] ?? '30 m',
    supportsColorNight,
  };
}

function getWeatherSpec(product: Product): {
  metric: string;
  description: string;
} {
  const weatherSpec = product.specs.find((s) => /Weather|Durability/i.test(s.label));
  if (weatherSpec && /IP67/i.test(weatherSpec.value)) {
    return {
      metric: 'IP67 Monsoon Sealed',
      description:
        'Dust-tight and heavy tropical rain resistant enclosure built for exposed Sri Lankan gates and compound walls.',
    };
  }
  if (
    weatherSpec ||
    product.category === 'outdoor-ptz' ||
    product.category === 'dual-bullet' ||
    product.category === 'solar-battery'
  ) {
    return {
      metric: 'IP65 Weatherproof',
      description:
        'Engineered to withstand year-round tropical sun, humidity, and heavy Colombo monsoon showers outdoors.',
    };
  }
  if (product.category === 'doorbell') {
    return {
      metric: 'Anti-Tamper Porch Build',
      description:
        'Weather-resistant outdoor front shell paired with a loud anti-dismantle tamper alarm and indoor Wi-Fi chime.',
    };
  }
  if (product.category === 'accessories') {
    return {
      metric: 'Water & Heat Resistant',
      description:
        'Operates reliably from 0°C to 70°C inside outdoor sunlit cameras with X-ray, shock, and waterproof protection.',
    };
  }
  return {
    metric: 'Whisper-Quiet Indoor Chassis',
    description:
      'Refined compact dome profile with silent motorized rotation and one-tap physical privacy shutter sleep mode.',
  };
}

function getStorageSummary(product: Product): {
  localTitle: string;
  localCapacity: string;
  localNote: string;
} {
  if (product.id === 'ezviz-hb8-wirefree') {
    return {
      localTitle: '32 GB Free Built-In eMMC',
      localCapacity: '32 GB eMMC Integrated',
      localNote:
        'No external memory card required out of the box—store up to 6 months of motion events securely on-device.',
    };
  }
  if (product.category === 'accessories') {
    return {
      localTitle: 'Up to 256 GB Continuous Loop',
      localCapacity: '64 GB / 128 GB / 256 GB',
      localNote:
        'High-endurance NAND flash rated specifically for 24/7 H.265 surveillance camera rewriting and app health monitoring.',
    };
  }
  const sdSpec = product.specs.find((s) => /Storage|Memory/i.test(s.label))?.value ?? '';
  const capMatch = sdSpec.match(/(\d+\s*GB)/i);
  const cap = capMatch ? `Up to ${capMatch[1]}` : 'Up to 512 GB';
  return {
    localTitle: `MicroSD Card (${cap})`,
    localCapacity: `${cap} Local Storage`,
    localNote:
      product.category === 'doorbell'
        ? 'Insert a MicroSD card inside the indoor Wi-Fi chime so footage remains safe even if the outdoor bell is disturbed.'
        : 'Record continuously 24/7 or on AI motion triggers directly to a high-endurance EZVIZ Pro MicroSD card with zero monthly fees.',
  };
}

/**
 * Generates an official EZVIZ-style rich product page profile dynamically populated
 * for any of the 12 models in the catalog.
 */
export function getProductDetailProfile(product: Product): ProductDetailProfile {
  const shortModelName = extractShortModelName(product);
  const res = extractResolutionBadge(product);
  const angles = getPanTiltAngles(product);
  const nv = getNightVisionDistances(product);
  const weather = getWeatherSpec(product);
  const storage = getStorageSummary(product);

  const isAccessory = product.category === 'accessories';
  const isDualLens = product.id === 'ezviz-h9c-dual-lens';
  const isBattery =
    product.category === 'solar-battery' || product.category === 'doorbell';

  const overviewFeatures: OverviewFeatureItem[] = isAccessory
    ? [
        {
          icon: 'resolution',
          title: 'V30 · U3 · A2 Rated',
          subtitle: 'Handles 4K & 2K+ streams smoothly',
        },
        {
          icon: 'pan-tilt',
          title: '90 MB/s Read Speed',
          subtitle: 'Fast timeline scrubbing in EZVIZ App',
        },
        {
          icon: 'night-vision',
          title: '24/7 Loop Endurance',
          subtitle: 'Built for non-stop CCTV rewriting',
        },
        {
          icon: 'ai-detection',
          title: 'In-App Health Check',
          subtitle: 'Real-time wear alerts in EZVIZ App',
        },
        {
          icon: 'tracking',
          title: 'Tropical Heat Proof',
          subtitle: 'Stable operation up to 70°C outdoors',
        },
        {
          icon: 'presets',
          title: 'Universal EZVIZ Fit',
          subtitle: 'Verified for all EZVIZ cameras & chimes',
        },
      ]
    : [
        {
          icon: 'resolution',
          title: res.badge,
          subtitle: res.detail,
        },
        {
          icon: 'pan-tilt',
          title: angles.isMotorized
            ? '360° Panoramic Coverage'
            : `${angles.horizontal} Wide Coverage`,
          subtitle: angles.isMotorized
            ? `${angles.horizontal} Pan · ${angles.vertical} Tilt sweep`
            : 'Edge-to-edge fixed perimeter view',
        },
        {
          icon: 'night-vision',
          title: nv.supportsColorNight ? 'Color Night Vision' : 'Smart IR Night Vision',
          subtitle: nv.supportsColorNight
            ? `Color up to ${nv.colorRange} · IR ${nv.irRange}`
            : `Clear monochrome IR up to ${nv.irRange}`,
        },
        {
          icon: 'ai-detection',
          title: isDualLens
            ? 'Dual-Lens Co-Detection'
            : 'AI Human & Vehicle Alerts',
          subtitle: 'Filters out swaying trees and rain',
        },
        {
          icon: 'tracking',
          title: angles.isMotorized
            ? 'Auto-Zoom Smart Tracking'
            : isBattery
              ? 'Wire-Free Smart Battery'
              : 'Active Spotlight Defense',
          subtitle: angles.isMotorized
            ? 'Follows movement automatically'
            : isBattery
              ? 'Zero mains cabling needed'
              : 'Instant light & phone alerts',
        },
        {
          icon: 'presets',
          title: angles.isMotorized
            ? '12 Preset Locations'
            : 'Two-Way Clear Audio',
          subtitle: angles.isMotorized
            ? 'One-tap return to key viewpoints'
            : 'Speak live via EZVIZ mobile app',
        },
      ];

  const baseSpecRows = product.specs.map((s) => ({
    label: s.label,
    value: s.value,
  }));

  const specGroups: TechnicalSpecGroup[] = isAccessory
    ? [
        {
          groupTitle: 'Performance & Endurance',
          rows: baseSpecRows,
        },
        {
          groupTitle: 'Warranty & Compatibility',
          rows: [
            { label: 'Model SKU', value: product.sku },
            { label: 'Warranty', value: product.warranty },
            { label: 'Form Factor', value: 'MicroSDXC™ / MicroSDHC™' },
            { label: 'Operating Temp', value: '0°C to 70°C (Tropical Rated)' },
          ],
        },
      ]
    : [
        {
          groupTitle: 'Camera & Optics',
          rows: [
            { label: 'Model Name', value: product.name },
            { label: 'Official SKU', value: product.sku },
            ...baseSpecRows.slice(0, 3),
          ],
        },
        {
          groupTitle: 'Protection, Connectivity & Storage',
          rows: [
            ...baseSpecRows.slice(3),
            { label: 'Video Compression', value: 'H.265 / H.264 Main Profile' },
            { label: 'Smart Integration', value: 'Google Assistant & Amazon Alexa' },
            { label: 'Local Warranty', value: product.warranty },
          ],
        },
      ];

  const inTheBox = isAccessory
    ? [
        `${product.name} (Sealed Original Blister Pack)`,
        'Official EZVIZ Nugegoda 1-Year Replacement Invoice',
      ]
    : product.category === 'doorbell'
      ? [
          `${shortModelName} Video Doorbell`,
          'Indoor Wi-Fi Chime Unit (with MicroSD Slot)',
          'Mounting Plate & Angled Wedge Bracket',
          'USB-C Charging Cable & Screw Kit',
          '2-Year EZVIZ Nugegoda Warranty Card',
        ]
      : product.category === 'indoor'
        ? [
            `${shortModelName} Indoor Wi-Fi Camera`,
            'Ceiling / Tabletop Mounting Base',
            'Power Cable & Sri Lanka 3-Pin Adapter',
            'Drill Template & Screw Kit',
            '2-Year EZVIZ Nugegoda Warranty Card',
          ]
        : [
            `${shortModelName} Camera Unit`,
            'Weatherproof Mounting Bracket & Screw Kit',
            isBattery
              ? 'USB-C Charging Cable (Solar Panel Optional)'
              : 'Weatherproof Power Adapter & Waterproof Cable Kit',
            'Drill Template & Quick Start Guide',
            '2-Year EZVIZ Nugegoda Warranty Card',
          ];

  return {
    shortModelName,
    resolutionBadge: res.badge,
    resolutionDetail: res.detail,
    heroHeadline: product.name,
    heroSubheadline: product.tagline,
    overviewHeading: isAccessory
      ? 'Engineered for non-stop 24/7 surveillance reliability.'
      : isDualLens
        ? 'Dual-lens intelligence that sees the big picture and the smallest detail.'
        : angles.isMotorized
          ? 'Smarter 360° protection built to guard every corner of your property.'
          : 'Uncompromising clarity engineered for round-the-clock peace of mind.',
    overviewSummary: product.description,
    overviewFeatures,
    coverage: {
      eyebrow: angles.isMotorized
        ? '360° Panoramic Pan & Tilt'
        : 'Wide-Angle Precision Optics',
      heading: angles.isMotorized
        ? `Monitor wider yards with ${angles.horizontal} pan and ${angles.vertical} tilt.`
        : `Sharp ${angles.horizontal} perimeter framing with zero distortion.`,
      description: angles.isMotorized
        ? `Motorized dual-axis rotation eliminates blind spots across driveways, gates, and gardens. Pan up to ${angles.horizontal} horizontally and tilt ${angles.vertical} vertically straight from the EZVIZ App.`
        : `Precision F1.6 optics keep gates, verandas, and storefronts in razor-sharp focus day and night without mechanical wear.`,
      horizontalLabel: angles.isMotorized ? 'Horizontal Pan' : 'Horizontal View',
      horizontalAngle: angles.horizontal,
      verticalLabel: angles.isMotorized ? 'Vertical Tilt' : 'Vertical View',
      verticalAngle: angles.vertical,
      highlightNote: isDualLens
        ? 'Upper fixed lens locks onto the driveway while lower PTZ tracks visitors.'
        : 'Covers what previously required two or three fixed CCTV cameras.',
    },
    presetsSection: {
      heading: 'Pinpoint up to 12 favorite spots and return with one tap.',
      description:
        'No matter how far the camera tracks a visitor or vehicle, tap any saved preset inside the EZVIZ App to snap right back to your gate, car porch, or veranda entrance.',
      maxPresetsLabel: '12 Customizable Preset Points',
      points: DEFAULT_PRESET_POINTS,
    },
    nightVision: {
      heading: nv.supportsColorNight
        ? 'Vivid Color Night Vision vs. Long-Range Infrared Clarity.'
        : 'Balanced Smart IR Night Vision without overexposure.',
      description: nv.supportsColorNight
        ? `Switch seamlessly between full-color spotlight illumination (up to ${nv.colorRange}) and stealth black-and-white infrared vision (up to ${nv.irRange})—or let Smart Night Vision activate color automatically when a person approaches.`
        : `Adaptive Smart IR automatically regulates infrared intensity up to ${nv.irRange} so faces near the lens stay crisp instead of washing out in bright white glare.`,
      colorRange: nv.colorRange,
      irRange: nv.irRange,
      supportsColorNight: nv.supportsColorNight,
    },
    activeDefense: {
      heading: 'A vigilant guard that actively deters intruders.',
      description:
        'Upon detecting unauthorized movement around your gate or driveway, the camera triggers a loud built-in siren and flashes twin bright spotlights on the spot while sending an instant snapshot alert to your phone.',
      sirenMetric: 'Built-In Loud Siren',
      spotlightMetric: 'Twin Strobe Spotlights',
      alertMetric: 'Instant Phone Push Alert',
    },
    techHighlights: [
      {
        key: 'weather',
        title: 'All-Weather Durability',
        metric: weather.metric,
        description: weather.description,
      },
      {
        key: 'voice',
        title: 'Hands-Free Smart Home',
        metric: 'Google Assistant & Alexa',
        description:
          'Pull up your live camera stream on Nest Hub, Chromecast, or Echo Show simply by saying “Hey Google, show me the front gate.”',
      },
      {
        key: 'codec',
        title: 'H.265 Video Technology',
        metric: 'Up to 50% Storage Saved',
        description:
          'Advanced H.265 compression delivers smoother remote viewing on Sri Lankan mobile data while doubling MicroSD recording days.',
      },
    ],
    storageOptions: {
      localTitle: storage.localTitle,
      localCapacity: storage.localCapacity,
      localNote: storage.localNote,
      cloudTitle: 'EZVIZ CloudPlay Storage',
      cloudNote:
        'Optional bank-grade AES-128 & TLS encrypted cloud backup keeps critical motion clips accessible even if the camera is damaged or stolen.',
    },
    specGroups,
    inTheBox,
    faqItems: [
      {
        question: 'Does it work on Sri Lankan 4G routers (Dialog / SLT Fibre)?',
        answer:
          'Yes. Every EZVIZ Wi-Fi camera pairs effortlessly with SLT Fibre, Dialog 4G/Home Broadband, and Mobitel routers using the free EZVIZ App on iOS and Android.',
      },
      {
        question: 'How does the 2-Year EZVIZ Nugegoda local warranty work?',
        answer:
          'Each sealed box includes an official warranty invoice linked to your serial number. Walk into our Mirihana Road, Nugegoda showroom or courier the unit to us for direct local replacement support.',
      },
      {
        question: 'Can your technicians install and pair it at my home or shop?',
        answer:
          'Yes! Select “Add Nugegoda Technician Installation” when adding to cart (LKR 3,500 per unit across Colombo & suburbs) for neat mounting, power routing, and full phone setup.',
      },
    ],
  };
}
