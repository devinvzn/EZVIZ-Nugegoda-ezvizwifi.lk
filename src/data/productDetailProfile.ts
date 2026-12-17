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

export interface ProductGalleryItem {
  id: string;
  src: string;
  alt: string;
  label: string;
  isCutout?: boolean;
}

export interface ProductDetailProfile {
  shortModelName: string;
  resolutionBadge: string;
  resolutionDetail: string;
  heroHeadline: string;
  heroSubheadline: string;
  galleryImages: ProductGalleryItem[];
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
  panoramicYard: new URL(
    '../assets/images/official/features/panoramic-360.png',
    import.meta.url
  ).pathname,
  aiTracking: new URL(
    '../assets/images/official/features/ai-tracking.png',
    import.meta.url
  ).pathname,
  nightVisionColor: new URL(
    '../assets/images/official/features/night-vision-color.jpg',
    import.meta.url
  ).pathname,
  nightVisionIr: new URL(
    '../assets/images/official/features/night-vision-ir.jpg',
    import.meta.url
  ).pathname,
  activeDefense: new URL(
    '../assets/images/official/features/active-defense.jpg',
    import.meta.url
  ).pathname,
  outdoorMounted: new URL(
    '../assets/images/official/features/outdoor-mounted.jpg',
    import.meta.url
  ).pathname,
  twilightMounted: new URL(
    '../assets/images/official/features/twilight-mounted.jpg',
    import.meta.url
  ).pathname,
  h9cDualMounted: new URL(
    '../assets/images/official/features/h9c-dual-mounted.jpg',
    import.meta.url
  ).pathname,
  h9cDualNight: new URL(
    '../assets/images/official/features/h9c-dual-night.png',
    import.meta.url
  ).pathname,
  nightSpotlight: new URL(
    '../assets/images/official/features/night-spotlight.jpg',
    import.meta.url
  ).pathname,
  weatherproofRain: new URL(
    '../assets/images/official/features/weatherproof-rain.jpg',
    import.meta.url
  ).pathname,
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

function isMicroSdProduct(product: Product): boolean {
  if (product.category === 'memory-cards' || product.id === 'ezviz-microsd-pro') {
    return true;
  }
  const titleAndType = `${product.name} ${product.shopifyProductType ?? ''}`;
  const isCameraTitle =
    /\b(camera|cam|ptz|turret|bullet|dome|doorbell|video[\s-]?phone|baby[\s-]?monitor|h1c|h3c|h6c|h7c|h8c|h80x|h9c|h90|c3|c6|c8|ty\d|eb\d|cb\d|bc\d|hb\d)\b/i.test(
      titleAndType
    );
  if (isCameraTitle) return false;
  return /(memory[\s-]?card|micro[\s-]?sd(?:xc|hc)?|kingston|lexar|sandisk|canvas[\s-]?select|\b633x\b)/i.test(
    titleAndType
  );
}

/**
 * Matches Smart Lock Proximity Cards / IC Keycards / CPU Tags / Fobs
 * (e.g., "CARD CS-DL-IC-CPU-R200-GR"), excluding microSD memory cards,
 * full smart lock bodies, and cameras.
 */
export function isProximityCardProduct(product: Product): boolean {
  if (isMicroSdProduct(product)) return false;
  if (product.id === 'ezviz-dl-ic-card') return true;
  const titleAndSku = `${product.name} ${product.sku} ${product.shopifyProductType ?? ''}`;
  if (
    /\b(smart[\s-]?lock|door[\s-]?lock|deadbolt|dl0\d|dl20|dl50|l2s|lt70|camera|cam|doorbell|video[\s-]?phone)\b/i.test(
      titleAndSku
    )
  ) {
    return false;
  }
  return /\b(card|ic|cpu|proximity|tag|fob|keycard|rfid)\b|dl-ic/i.test(titleAndSku);
}

/**
 * NVR templates ONLY trigger when the product title, type, or tags explicitly
 * contain "nvr", "x5s", or "recorder" (never as a fallback for accessories).
 */
export function isNvrProduct(product: Product): boolean {
  if (isMicroSdProduct(product) || isProximityCardProduct(product)) return false;
  const explicitText = `${product.name} ${product.sku} ${product.shopifyProductType ?? ''} ${(product.shopifyTags ?? []).join(' ')}`;
  return /\b(nvr|x5s|recorder)\b/i.test(explicitText);
}

export function isSensorOrGatewayProduct(product: Product): boolean {
  if (isMicroSdProduct(product) || isProximityCardProduct(product) || isNvrProduct(product)) {
    return false;
  }
  if (
    product.category === 'sensors' ||
    product.category === 'smart-home' ||
    product.id === 'ezviz-t4c-smoke-sensor' ||
    product.id === 'ezviz-a3-gateway'
  ) {
    return true;
  }
  const primaryText = `${product.name} ${product.sku} ${product.shopifyProductType ?? ''} ${(product.shopifyTags ?? []).join(' ')}`;
  return /\b(sensor|smoke[\s-]?detector|water[\s-]?leak|pir|open[\s/-]?close|gateway|zigbee[\s-]?hub|smart[\s-]?plug|t1c|t2c|t3c|t4c|t10c|\ba3\b)\b/i.test(
    primaryText
  );
}

export function isSmartLockProduct(product: Product): boolean {
  if (
    isMicroSdProduct(product) ||
    isProximityCardProduct(product) ||
    isNvrProduct(product) ||
    isSensorOrGatewayProduct(product)
  ) {
    return false;
  }
  if (product.category === 'smart-locks') return true;
  const primaryText = `${product.name} ${product.sku} ${product.shopifyProductType ?? ''} ${(product.shopifyTags ?? []).join(' ')}`;
  return /\b(smart[\s-]?lock|door[\s-]?lock|deadbolt|dl0\d|dl20|dl50|l2s|lt70)\b/i.test(
    primaryText
  );
}

export function isSmartCleaningProduct(product: Product): boolean {
  if (product.category === 'smart-cleaning') return true;
  const primaryText = `${product.name} ${product.shopifyProductType ?? ''} ${(product.shopifyTags ?? []).join(' ')}`;
  return /\b(robot[\s-]?vacuum|vacuum|wet[\s-]?dry|mop|scrubber|re4|rs2|rc3|rh1|rh2)\b/i.test(
    primaryText
  );
}

/**
 * Matches standalone accessories (brackets, mounts, junction boxes, chimes,
 * power adapters, cables, standalone solar panels) or any non-NVR item placed
 * in the 'nvr-storage' bucket so it never falls back to NVR or camera specs.
 */
export function isAccessoryProduct(product: Product): boolean {
  if (
    isMicroSdProduct(product) ||
    isProximityCardProduct(product) ||
    isNvrProduct(product) ||
    isSmartLockProduct(product) ||
    isSensorOrGatewayProduct(product) ||
    isSmartCleaningProduct(product)
  ) {
    return false;
  }
  if (product.category === 'nvr-storage') return true;
  const primaryText = `${product.name} ${product.sku} ${product.shopifyProductType ?? ''} ${(product.shopifyTags ?? []).join(' ')}`;
  const hasCameraKeyword =
    /\b(camera|cam|ptz|turret|bullet|dome|doorbell|video[\s-]?phone|baby[\s-]?monitor|eb\d|cb\d|bc\d|hb\d|h1c|h3c|h6c|h7c|h8c|h80x|h9c|h90|c3|c6|c8|ty\d|hp\d)\b/i.test(
      primaryText
    );
  if (hasCameraKeyword) return false;
  return /\b(accessory|accessories|bracket|mount|junction[\s-]?box|solar[\s-]?panel|power[\s-]?adapter|extension[\s-]?cable|poe[\s-]?injector|chime|stand|housing)\b/i.test(
    primaryText
  );
}

function extractResolutionBadge(product: Product): {
  badge: string;
  detail: string;
} {
  const haystack = `${product.name} ${product.shortSpec}`;

  if (isMicroSdProduct(product)) {
    return { badge: 'V30 · U3 · A2', detail: '24/7 Surveillance Endurance' };
  }
  if (isProximityCardProduct(product)) {
    return {
      badge: 'Encrypted CPU Card',
      detail: 'Anti-Copy Proximity Keycard for EZVIZ Smart Locks',
    };
  }
  if (isNvrProduct(product)) {
    const chMatch = haystack.match(/(\d+)\s*-?\s*Ch/i);
    const ch = chMatch ? `${chMatch[1]}-Ch` : 'Multi-Ch';
    const has4g = /4G/i.test(haystack);
    return {
      badge: has4g ? `${ch} 4G NVR` : `${ch} Wi-Fi NVR`,
      detail: 'HDMI / VGA Output · Up to 8 TB SATA HDD',
    };
  }
  if (isSmartLockProduct(product)) {
    if (/Palm Vein|DL50FVS/i.test(haystack)) {
      return {
        badge: '3D Face + Palm Vein',
        detail: 'Built-In 4″ Peephole Video & Biometric Lock',
      };
    }
    if (/3D Face|DL20FVS/i.test(haystack)) {
      return {
        badge: '3D Face + Peephole',
        detail: 'Live Video Viewer & Multi-Way Keyless Lock',
      };
    }
    return {
      badge: 'Biometric Smart Lock',
      detail: 'Fingerprint · PIN · Proximity Card · EZVIZ App',
    };
  }
  if (isSensorOrGatewayProduct(product)) {
    if (/smoke|t4c/i.test(haystack)) {
      return { badge: '85 dB Smart Smoke', detail: 'Dual-Photoelectric Zigbee 3.0 Sensor' };
    }
    if (/gateway|hub|a3/i.test(haystack)) {
      return { badge: 'Zigbee 3.0 Hub', detail: 'Links up to 64 EZVIZ Smart Sensors' };
    }
    return {
      badge: 'Smart Home Sensor',
      detail: 'Low-Power EZVIZ Smart Safety Detection',
    };
  }
  if (isSmartCleaningProduct(product)) {
    return {
      badge: 'Smart Floor Care',
      detail: 'Automated Home Cleaning · EZVIZ App Control',
    };
  }
  if (isAccessoryProduct(product)) {
    return {
      badge: 'Official EZVIZ Accessory',
      detail: 'Precision-Matched Smart Security Hardware',
    };
  }

  const isDualLensModel = /Dual[- ]?Lens|Dual\s+[234]K|Dual\s+\d+MP|H9c|H90|H80x|H7c|EP3x/i.test(
    haystack
  );

  if (/Triple|H90f/i.test(haystack)) {
    return { badge: 'Triple-Lens 3K', detail: 'Three-Lens Panoramic & Telephoto Array' };
  }
  if (/4K|8MP/i.test(haystack)) {
    return {
      badge: isDualLensModel ? 'Dual 4K' : '4K Ultra HD',
      detail: '3840 × 2160 · 8MP CMOS Sensor',
    };
  }
  if (/6MP/i.test(haystack)) {
    return { badge: '3K+ 6MP', detail: 'Ultra-Sharp 6MP Color Night Optics' };
  }
  if (/3K|5MP/i.test(haystack)) {
    return {
      badge: isDualLensModel ? 'Dual 3K' : '3K 5MP',
      detail: '2880 × 1620 · High-Clarity CMOS',
    };
  }
  if (/2K\+(?!\d)|4MP/i.test(haystack)) {
    return {
      badge: isDualLensModel ? 'Dual 2K+' : '2K+ QHD',
      detail: '2560 × 1440 · 4MP Sensor',
    };
  }
  if (/2K|3MP/i.test(haystack)) {
    return {
      badge: isDualLensModel ? 'Dual 2K' : '2K Resolution',
      detail: isDualLensModel
        ? 'Dual 2304 × 1296 · 3MP + 3MP Sensors'
        : '2304 × 1296 · 3MP Sensor',
    };
  }
  if (/1080p|2MP/i.test(haystack)) {
    return { badge: '1080p Full HD', detail: '1920 × 1080 · 2MP Sensor' };
  }
  return { badge: 'Official EZVIZ', detail: 'Factory-Sealed Sri Lanka Hardware' };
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
  if (isMicroSdProduct(product)) {
    return { horizontal: '90 MB/s', vertical: '50 MB/s', isMotorized: false };
  }
  if (isProximityCardProduct(product)) {
    return { horizontal: '13.56 MHz', vertical: '< 0.5 s', isMotorized: false };
  }
  if (isNvrProduct(product)) {
    const chMatch = product.name.match(/(\d+)-Ch/i);
    return {
      horizontal: chMatch ? `${chMatch[1]} Ch` : '8 Ch',
      vertical: '8 TB',
      isMotorized: false,
    };
  }
  if (isSmartLockProduct(product)) {
    return { horizontal: '0.5 s', vertical: '6 Ways', isMotorized: false };
  }
  if (isSensorOrGatewayProduct(product) || isAccessoryProduct(product) || isSmartCleaningProduct(product)) {
    return { horizontal: '360°', vertical: '24/7', isMotorized: false };
  }

  const angleSpec = product.specs.find((s) => /Pan|Angle|View|Coverage/i.test(s.label));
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
  if (
    /Pan|Tilt|PT|360°|H8c|H9c|H90|H80x|H7c|H6c|TY1|HB8|HB9|CB60|S10/i.test(
      `${product.name} ${product.shortSpec}`
    )
  ) {
    return { horizontal: '350°', vertical: '80°', isMotorized: true };
  }
  if (/Fisheye|E4p/i.test(product.name)) {
    return { horizontal: '360°', vertical: '180°', isMotorized: false };
  }
  if (product.category === 'doorbell') {
    return { horizontal: '176°', vertical: '140°', isMotorized: false };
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
    /Color/i.test(`${nv} ${product.name} ${product.shortSpec}`) ||
    product.category === 'outdoor-ptz' ||
    product.category === 'poe-4g' ||
    product.category === 'solar-battery' ||
    /H9c|H90|H80x|EL3/i.test(product.name);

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
  const weatherSpec = product.specs.find((s) => /Weather|Durability|Design|Body/i.test(s.label));
  if (isMicroSdProduct(product)) {
    return {
      metric: 'Water & Heat Resistant',
      description:
        'Operates reliably from 0°C to 70°C inside outdoor sunlit cameras with X-ray, shock, and waterproof protection.',
    };
  }
  if (isProximityCardProduct(product)) {
    return {
      metric: 'Durable Everyday Build',
      description:
        'Scratch-resistant, moisture-sealed PVC/CPU card engineered for reliable daily wallet or keychain carry.',
    };
  }
  if (isNvrProduct(product)) {
    return {
      metric: '24/7 Commercial Chassis',
      description:
        'Low-noise ventilated metal recorder housing engineered for continuous multi-camera recording across Sri Lankan homes and shops.',
    };
  }
  if (isSmartLockProduct(product)) {
    return {
      metric: 'Reinforced Alloy Mortise',
      description:
        'Precision aluminum-alloy lock body with anti-tamper alarm, child-safety lock, and emergency USB-C jump-start port.',
    };
  }
  if (isSensorOrGatewayProduct(product)) {
    return {
      metric: 'Low-Power Smart Home Build',
      description:
        'Compact flame-retardant housing engineered for continuous 24/7 monitoring and instant EZVIZ App safety alerts.',
    };
  }
  if (isAccessoryProduct(product) || isSmartCleaningProduct(product)) {
    return {
      metric: 'Official EZVIZ Hardware',
      description:
        'Engineered to EZVIZ durability standards for dependable everyday home and business performance in Sri Lanka.',
    };
  }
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
    product.category === 'poe-4g' ||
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
      metric: 'Weather-Resistant Entry Build',
      description:
        'Weather-resistant outdoor front unit paired with anti-tamper alert protection and instant smartphone video calling.',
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
  if (product.id === 'ezviz-hb8-wirefree' || product.id === 'ezviz-ep3x-doorbell') {
    return {
      localTitle: '32 GB Free Built-In eMMC',
      localCapacity: '32 GB eMMC Integrated',
      localNote:
        'No external memory card required out of the box—store months of motion events securely on-device with zero recurring cost.',
    };
  }
  if (isMicroSdProduct(product)) {
    return {
      localTitle: 'Up to 256 GB Continuous Loop',
      localCapacity: '64 GB / 128 GB / 256 GB',
      localNote:
        'High-endurance NAND flash rated specifically for 24/7 H.265 surveillance camera rewriting and app health monitoring.',
    };
  }
  if (isProximityCardProduct(product)) {
    return {
      localTitle: 'Encrypted CPU Credential Chip',
      localCapacity: 'Anti-Copy IC Memory',
      localNote:
        'Each card uses an encrypted CPU chip paired directly to your EZVIZ smart lock so lost cards can be revoked immediately in the EZVIZ App.',
    };
  }
  if (isNvrProduct(product)) {
    return {
      localTitle: 'Internal SATA HDD (Up to 8 TB)',
      localCapacity: 'Supports Up to 8 TB HDD',
      localNote:
        'Install a 2 TB, 4 TB, or 8 TB surveillance hard drive inside the NVR to centralize weeks of continuous multi-camera footage safely.',
    };
  }
  if (isSmartLockProduct(product) || isSensorOrGatewayProduct(product) || isAccessoryProduct(product) || isSmartCleaningProduct(product)) {
    return {
      localTitle: 'Encrypted Local Access & Event Log',
      localCapacity: 'On-Device Security Storage',
      localNote:
        'Device settings, credentials, and event logs stay synced securely with real-time EZVIZ App notifications.',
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
        ? 'Store visitor clips locally on a MicroSD card inside the indoor monitor or chime so recordings remain safe even if the outdoor unit is disturbed.'
        : 'Record continuously 24/7 or on AI motion triggers directly to a high-endurance EZVIZ Pro MicroSD card with zero monthly fees.',
  };
}

/**
 * Generates an official EZVIZ-style rich product page profile dynamically populated
 * for every camera, smart lock, video doorphone, sensor, and NVR in the catalog.
 */
export function getProductDetailProfile(product: Product): ProductDetailProfile {
  const shortModelName = extractShortModelName(product);
  const res = extractResolutionBadge(product);
  const angles = getPanTiltAngles(product);
  const nv = getNightVisionDistances(product);
  const weather = getWeatherSpec(product);
  const storage = getStorageSummary(product);

  const isMicroSd = isMicroSdProduct(product);
  const isProximityCard = isProximityCardProduct(product);
  const isNvr = isNvrProduct(product);
  const isSmartLock = isSmartLockProduct(product);
  const isSensorOrGateway = isSensorOrGatewayProduct(product);
  const isSmartCleaning = isSmartCleaningProduct(product);
  const isAccessory = isAccessoryProduct(product);
  const isNonCameraProduct =
    isMicroSd ||
    isProximityCard ||
    isNvr ||
    isSmartLock ||
    isSensorOrGateway ||
    isSmartCleaning ||
    isAccessory;
  const isDualOrTriple = !isNonCameraProduct && /Dual|Triple|H9c|H90|H80x|H7c|EP3x/i.test(product.name);
  const is4g = /4G/i.test(`${product.name} ${product.shortSpec}`);
  const isPoe = /PoE/i.test(`${product.name} ${product.shortSpec}`);
  const isBattery =
    product.category === 'solar-battery' ||
    product.id === 'ezviz-db2-2k-doorbell' ||
    product.id === 'ezviz-ep3x-doorbell' ||
    product.id === 'ezviz-eb3-4g' ||
    product.id === 'ezviz-cb2-2k-4g';

  const overviewFeatures: OverviewFeatureItem[] = isMicroSd
    ? [
        {
          icon: 'resolution',
          title: 'V30 · U3 · A2 Rated',
          subtitle: 'Handles 4K & 2K+ streams smoothly',
        },
        {
          icon: 'pan-tilt',
          title: 'High-Speed Playback',
          subtitle: 'Fast timeline scrubbing in EZVIZ App',
        },
        {
          icon: 'night-vision',
          title: '24/7 Loop Endurance',
          subtitle: 'Built for non-stop CCTV rewriting',
        },
        {
          icon: 'ai-detection',
          title: 'Universal EZVIZ Fit',
          subtitle: 'Verified for EZVIZ cameras & chimes',
        },
        {
          icon: 'tracking',
          title: 'Tropical Heat Proof',
          subtitle: 'Stable operation up to 70°C outdoors',
        },
        {
          icon: 'presets',
          title: 'In-App Health Check',
          subtitle: 'Real-time storage status in EZVIZ App',
        },
      ]
    : isProximityCard
      ? [
          {
            icon: 'resolution',
            title: 'Encrypted CPU Security',
            subtitle: 'Anti-copy chip prevents unauthorized card cloning',
          },
          {
            icon: 'pan-tilt',
            title: 'Instant Tap-to-Unlock',
            subtitle: 'Fast contactless entry for family members & elders',
          },
          {
            icon: 'ai-detection',
            title: 'Easy EZVIZ App Management',
            subtitle: 'Add, rename, or deactivate lost cards in seconds',
          },
          {
            icon: 'night-vision',
            title: 'Durable Everyday Design',
            subtitle: 'Slim, water-resistant card built for daily carry',
          },
          {
            icon: 'tracking',
            title: 'Fits Compatible EZVIZ Smart Locks',
            subtitle: 'One proximity card design pairs with every compatible EZVIZ door lock model',
          },
          {
            icon: 'presets',
            title: 'No Battery, No Charging',
            subtitle: 'Passive IC chip draws power from the lock reader for zero-maintenance daily use',
          },
        ]
      : isNvr
        ? [
            {
              icon: 'resolution',
              title: res.badge,
              subtitle: 'Centralized multi-camera management',
            },
            {
              icon: 'pan-tilt',
              title: is4g ? 'Built-In 4G LTE + Wi-Fi' : 'High-Gain Dual Antennas',
              subtitle: is4g
                ? 'Remote viewing via Dialog / Mobitel SIM'
                : 'Stable long-range wireless camera link',
            },
            {
              icon: 'night-vision',
              title: 'Up to 8 TB SATA HDD',
              subtitle: 'Weeks of continuous 24/7 H.265 archive',
            },
            {
              icon: 'ai-detection',
              title: 'HDMI & VGA Live Output',
              subtitle: 'Connect directly to a TV or CCTV monitor',
            },
            {
              icon: 'tracking',
              title: 'ONVIF & EZVIZ Sync',
              subtitle: 'Pairs cleanly with EZVIZ Wi-Fi & IP cams',
            },
            {
              icon: 'presets',
              title: 'EZVIZ App Remote View',
              subtitle: 'Instant multi-channel playback on mobile',
            },
          ]
        : isSmartLock
          ? [
              {
                icon: 'resolution',
                title: res.badge,
                subtitle: res.detail,
              },
              {
                icon: 'pan-tilt',
                title: 'Instant Keyless Entry',
                subtitle: 'Fingerprint, PIN, IC Card & mechanical key',
              },
              {
                icon: 'night-vision',
                title: 'Anti-Peeping PIN Code',
                subtitle: 'Enter random digits to mask your passcode',
              },
              {
                icon: 'ai-detection',
                title: 'Remote App Unlock Logs',
                subtitle: 'Temporary visitor codes & live door alerts',
              },
              {
                icon: 'tracking',
                title: 'Anti-Tamper Siren',
                subtitle: 'Alerts phone immediately on forced attempts',
              },
              {
                icon: 'presets',
                title: 'USB-C Emergency Power',
                subtitle: 'Quick backup power port if batteries run low',
              },
            ]
          : isSensorOrGateway
            ? [
                {
                  icon: 'resolution',
                  title: res.badge,
                  subtitle: res.detail,
                },
                {
                  icon: 'pan-tilt',
                  title: 'Zigbee 3.0 Reliability',
                  subtitle: 'Ultra-low latency smart home linkage',
                },
                {
                  icon: 'night-vision',
                  title: '24/7 Instant Push Alerts',
                  subtitle: 'Real-time notifications in the EZVIZ App',
                },
                {
                  icon: 'ai-detection',
                  title: 'Camera Auto-Trigger',
                  subtitle: 'Links with EZVIZ cameras for live clip capture',
                },
                {
                  icon: 'tracking',
                  title: 'Long-Life Power Design',
                  subtitle: 'Engineered for hassle-free Sri Lankan homes',
                },
                {
                  icon: 'presets',
                  title: 'Tool-Free Quick Setup',
                  subtitle: 'Pairs via QR scan in under 2 minutes',
                },
              ]
            : isSmartCleaning
              ? [
                  {
                    icon: 'resolution',
                    title: 'Smart Floor Care',
                    subtitle: 'Deep suction & automated floor cleaning',
                  },
                  {
                    icon: 'pan-tilt',
                    title: 'Precision Navigation',
                    subtitle: 'Maps rooms cleanly around home furniture',
                  },
                  {
                    icon: 'ai-detection',
                    title: 'EZVIZ App Scheduling',
                    subtitle: 'Set daily cleaning routines from your phone',
                  },
                  {
                    icon: 'night-vision',
                    title: 'Low-Noise Operation',
                    subtitle: 'Quiet motor built for everyday family spaces',
                  },
                ]
              : isAccessory
                ? [
                    {
                      icon: 'resolution',
                      title: 'Official EZVIZ Fit',
                      subtitle: 'Genuine hardware matched to EZVIZ devices',
                    },
                    {
                      icon: 'pan-tilt',
                      title: 'Durable Everyday Build',
                      subtitle: 'Engineered for Sri Lankan home & business use',
                    },
                    {
                      icon: 'ai-detection',
                      title: 'Simple Installation',
                      subtitle: 'Clean setup with compatible EZVIZ products',
                    },
                    {
                      icon: 'night-vision',
                      title: 'Local Showroom Support',
                      subtitle: 'Backed by EZVIZWIFI Nugegoda direct service',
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
                title: nv.supportsColorNight
                  ? 'Color Night Vision'
                  : 'Smart IR Night Vision',
                subtitle: nv.supportsColorNight
                  ? `Color up to ${nv.colorRange} · IR ${nv.irRange}`
                  : `Clear monochrome IR up to ${nv.irRange}`,
              },
              {
                icon: 'ai-detection',
                title: isDualOrTriple
                  ? 'Multi-Lens Co-Detection'
                  : 'AI Human & Vehicle Alerts',
                subtitle: 'Filters out swaying trees and rain',
              },
              {
                icon: 'tracking',
                title: is4g
                  ? '4G LTE SIM Ready'
                  : isPoe
                    ? 'Single-Cable PoE Power'
                    : angles.isMotorized
                      ? 'Auto-Zoom Smart Tracking'
                      : isBattery
                        ? 'Wire-Free Smart Battery'
                        : 'Active Spotlight Defense',
                subtitle: is4g
                  ? 'Works with Dialog, Mobitel & Hutch SIMs'
                  : isPoe
                    ? 'Power + stable Ethernet data over Cat6'
                    : angles.isMotorized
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

  const specGroups: TechnicalSpecGroup[] = isMicroSd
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
    : isProximityCard
      ? [
          {
            groupTitle: 'Smart Lock Proximity Card Specs',
            rows: [
              { label: 'Model Name', value: product.name },
              { label: 'Official SKU', value: product.sku },
              { label: 'Card Technology', value: 'Encrypted CPU IC Proximity Chip (Anti-Copy)' },
              { label: 'Unlock Method', value: 'Instant Contactless Tap-to-Unlock' },
            ],
          },
          {
            groupTitle: 'Compatibility & Warranty',
            rows: [
              { label: 'Compatibility', value: 'Compatible EZVIZ Smart Door Locks' },
              { label: 'Management', value: 'Add / Revoke Cards via EZVIZ App' },
              { label: 'Build', value: 'Slim Durable Everyday Keycard' },
              { label: 'Local Warranty', value: product.warranty },
            ],
          },
        ]
      : isSmartLock
        ? [
            {
              groupTitle: 'Access & Biometrics',
              rows: [
                { label: 'Model Name', value: product.name },
                { label: 'Official SKU', value: product.sku },
                ...baseSpecRows.slice(0, 3),
              ],
            },
            {
              groupTitle: 'Door Security & Warranty',
              rows: [
                ...baseSpecRows.slice(3),
                { label: 'Emergency Unlock', value: 'Mechanical Key + USB-C Jump Port' },
                { label: 'Smart Control', value: 'EZVIZ Mobile App (iOS & Android)' },
                { label: 'Local Warranty', value: product.warranty },
              ],
            },
          ]
        : isNvr
          ? [
              {
                groupTitle: 'Recording & Video Output',
                rows: [
                  { label: 'Model Name', value: product.name },
                  { label: 'Official SKU', value: product.sku },
                  ...baseSpecRows.slice(0, 3),
                ],
              },
              {
                groupTitle: 'Network, Storage & Warranty',
                rows: [
                  ...baseSpecRows.slice(3),
                  { label: 'Video Compression', value: 'H.265 / H.264 Main Profile' },
                  { label: 'Compatibility', value: 'EZVIZ Wi-Fi / IP Cameras & ONVIF' },
                  { label: 'Local Warranty', value: product.warranty },
                ],
              },
            ]
          : isAccessory || isSmartCleaning
            ? [
                {
                  groupTitle: isSmartCleaning ? 'Cleaning & Smart Features' : 'Accessory Overview',
                  rows: [
                    { label: 'Model Name', value: product.name },
                    { label: 'Official SKU', value: product.sku },
                    ...baseSpecRows,
                  ],
                },
                {
                  groupTitle: 'Compatibility & Warranty',
                  rows: [
                    { label: 'Ecosystem', value: 'Official EZVIZ Smart Home Hardware' },
                    { label: 'Local Warranty', value: product.warranty },
                  ],
                },
              ]
            : [
                {
                  groupTitle: isSensorOrGateway ? 'Sensor & Hub Overview' : 'Camera & Optics',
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
                    ...(!isSensorOrGateway
                      ? [
                          {
                            label: 'Video Compression',
                            value: 'H.265 / H.264 Main Profile',
                          },
                          {
                            label: 'Smart Integration',
                            value: 'Google Assistant & Amazon Alexa',
                          },
                        ]
                      : [
                          {
                            label: 'App Ecosystem',
                            value: 'EZVIZ Smart Home App (iOS & Android)',
                          },
                        ]),
                    { label: 'Local Warranty', value: product.warranty },
                  ],
                },
              ];

  const inTheBox = isMicroSd
    ? [
        `${product.name} (Sealed Original Blister Pack)`,
        'Official EZVIZWIFI Nugegoda Warranty Invoice',
      ]
    : isProximityCard
      ? [
          `${product.name} (Encrypted Proximity Card)`,
          'Quick Pairing Instructions for EZVIZ Smart Locks',
          `Official ${product.warranty} Invoice (EZVIZWIFI Nugegoda)`,
        ]
      : isSmartLock
        ? [
            `${shortModelName} Front & Rear Lock Panels`,
            'Mortise Lock Body & Mounting Hardware Kit',
            '2 × Mechanical Emergency Keys & Proximity Cards',
            'Door Drilling Template & Quick Start Guide',
            `${product.warranty} Card (EZVIZWIFI Nugegoda)`,
          ]
        : isNvr
          ? [
              `${shortModelName} Network Video Recorder`,
              'Power Adapter & USB Optical Mouse',
              'SATA Hard Drive Screw & Data Cable Kit',
              'Quick Start Guide',
              `${product.warranty} Card (EZVIZWIFI Nugegoda)`,
            ]
          : isSensorOrGateway || isAccessory || isSmartCleaning
            ? [
                `${product.name} (Sealed Official Package)`,
                'Quick Start Guide & Included Hardware',
                `${product.warranty} Invoice (EZVIZWIFI Nugegoda)`,
              ]
          : product.category === 'doorbell'
            ? [
                `${shortModelName} Outdoor Unit`,
                'Indoor Touch Monitor or Wi-Fi Chime Unit',
                'Mounting Plate & Screw Kit',
                'Power / Charging Cable & Quick Start Guide',
                `${product.warranty} Card (EZVIZ Nugegoda)`,
              ]
            : product.category === 'indoor'
              ? [
                  `${shortModelName} Indoor Wi-Fi Camera`,
                  'Ceiling / Tabletop Mounting Base',
                  'Power Cable & Sri Lanka 3-Pin Adapter',
                  'Drill Template & Screw Kit',
                  `${product.warranty} Card (EZVIZ Nugegoda)`,
                ]
              : [
                  `${shortModelName} Camera Unit`,
                  'Weatherproof Mounting Bracket & Screw Kit',
                  isBattery
                    ? 'USB-C Charging Cable (Solar Kit included on /SP models)'
                    : isPoe
                      ? 'Waterproof RJ45 Ethernet Connector Kit'
                      : 'Weatherproof Power Adapter & Waterproof Cable Kit',
                  'Drill Template & Quick Start Guide',
                  `${product.warranty} Card (EZVIZ Nugegoda)`,
                ];

  const galleryImages: ProductGalleryItem[] = [
    {
      id: 'studio',
      src: product.image,
      alt: `${product.name} official studio view`,
      label: 'Official Product',
      isCutout: true,
    },
    ...(isDualOrTriple
      ? [
          {
            id: 'dual-mounted',
            src: DETAIL_STORY_IMAGES.h9cDualMounted,
            alt: `${shortModelName} dual-lens outdoor installation view`,
            label: 'Installed View',
          },
          {
            id: 'dual-night',
            src: DETAIL_STORY_IMAGES.h9cDualNight,
            alt: `${shortModelName} dual-lens night spotlight optics`,
            label: 'Night Optics',
          },
          {
            id: 'ai-tracking',
            src: DETAIL_STORY_IMAGES.aiTracking,
            alt: `${shortModelName} AI human and vehicle co-detection`,
            label: 'AI Detection',
          },
        ]
      : isNonCameraProduct
        ? [
            {
              id: 'ecosystem',
              src: DETAIL_STORY_IMAGES.outdoorMounted,
              alt: `${shortModelName} integrated EZVIZ smart home ecosystem`,
              label: 'EZVIZ Ecosystem',
            },
            {
              id: 'defense',
              src: DETAIL_STORY_IMAGES.activeDefense,
              alt: `${shortModelName} active security deterrence`,
              label: 'Active Defense',
            },
          ]
        : [
            {
              id: 'installed',
              src: DETAIL_STORY_IMAGES.outdoorMounted,
              alt: `${shortModelName} wall-mounted installation view`,
              label: 'Installed View',
            },
            {
              id: 'ai-tracking',
              src: DETAIL_STORY_IMAGES.aiTracking,
              alt: `${shortModelName} AI smart detection coverage`,
              label: 'AI Tracking',
            },
            {
              id: 'night-spotlight',
              src: DETAIL_STORY_IMAGES.nightSpotlight,
              alt: `${shortModelName} color night vision spotlight`,
              label: 'Color Night',
            },
            {
              id: 'weatherproof',
              src: DETAIL_STORY_IMAGES.weatherproofRain,
              alt: `${shortModelName} all-weather rain protection`,
              label: 'All-Weather',
            },
          ]),
  ];

  return {
    shortModelName,
    resolutionBadge: res.badge,
    resolutionDetail: res.detail,
    heroHeadline: product.name,
    heroSubheadline: product.tagline,
    galleryImages,
    overviewHeading: isMicroSd
      ? 'Engineered for non-stop 24/7 surveillance reliability.'
      : isProximityCard
        ? 'Encrypted tap-to-unlock access engineered for EZVIZ smart locks.'
        : isSmartLock
          ? 'Keyless architectural security built for modern Sri Lankan doorways.'
          : isNvr
            ? 'Centralized 24/7 multi-camera recording with seamless EZVIZ control.'
            : isSensorOrGateway
              ? 'Instant smart-home protection linked directly to your EZVIZ App.'
              : isSmartCleaning
                ? 'Effortless automated floor care built for modern Sri Lankan homes.'
                : isAccessory
                  ? 'Genuine EZVIZ accessory engineered for seamless hardware compatibility.'
                  : isDualOrTriple
                    ? 'Multi-lens intelligence that sees the big picture and the smallest detail.'
                    : angles.isMotorized
                      ? 'Smarter 360° protection built to guard every corner of your property.'
                      : 'Uncompromising clarity engineered for round-the-clock peace of mind.',
    overviewSummary: product.description,
    overviewFeatures,
    coverage: {
      eyebrow: isSmartLock
        ? 'Multi-Method Keyless Access'
        : isNvr
          ? 'Multi-Channel Centralized View'
          : angles.isMotorized
            ? '360° Panoramic Pan & Tilt'
            : 'Wide-Angle Precision Optics',
      heading: isSmartLock
        ? 'Unlock smoothly in half a second with full entry visibility.'
        : isNvr
          ? `Manage up to ${angles.horizontal} cameras simultaneously on one screen.`
          : angles.isMotorized
            ? `Monitor wider yards with ${angles.horizontal} pan and ${angles.vertical} tilt.`
            : `Sharp ${angles.horizontal} perimeter framing with zero distortion.`,
      description: isSmartLock
        ? 'Grant permanent family fingerprints or temporary visitor passcodes straight from the EZVIZ App, while tracking every entry timestamp from anywhere in Sri Lanka.'
        : isNvr
          ? 'Keep all your perimeter, gate, and indoor EZVIZ cameras recording continuously onto one centralized surveillance hard drive with HDMI TV output.'
          : angles.isMotorized
            ? `Motorized dual-axis rotation eliminates blind spots across driveways, gates, and gardens. Pan up to ${angles.horizontal} horizontally and tilt ${angles.vertical} vertically straight from the EZVIZ App.`
            : `Precision F1.6 optics keep gates, verandas, and storefronts in razor-sharp focus day and night without mechanical wear.`,
      horizontalLabel: isSmartLock
        ? 'Unlock Speed'
        : isNvr
          ? 'Channel Support'
          : angles.isMotorized
            ? 'Horizontal Pan'
            : 'Horizontal View',
      horizontalAngle: angles.horizontal,
      verticalLabel: isSmartLock
        ? 'Access Methods'
        : isNvr
          ? 'Max SATA Storage'
          : angles.isMotorized
            ? 'Vertical Tilt'
            : 'Vertical View',
      verticalAngle: angles.vertical,
      highlightNote: isSmartLock
        ? 'Compatible with standard Sri Lankan timber and aluminum entrance doors.'
        : isNvr
          ? 'Supports synchronized playback across all linked cameras on mobile or TV.'
          : isDualOrTriple
            ? 'Upper wide lens locks onto the driveway while lower PTZ tracks visitors.'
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
      heading: isSmartLock
        ? 'Instant anti-tamper protection right at your front door.'
        : 'A vigilant guard that actively deters intruders.',
      description: isSmartLock
        ? 'If anyone attempts forced entry or enters repeated wrong passcodes, the smart lock triggers a high-decibel anti-tamper alarm and pushes an urgent notification to your phone.'
        : 'Upon detecting unauthorized movement around your gate or driveway, the camera triggers a loud built-in siren and flashes twin bright spotlights on the spot while sending an instant snapshot alert to your phone.',
      sirenMetric: isSmartLock ? 'Anti-Tamper Door Siren' : 'Built-In Loud Siren',
      spotlightMetric: isSmartLock ? 'Auto-Locking Deadbolt' : 'Twin Strobe Spotlights',
      alertMetric: 'Instant Phone Push Alert',
    },
    techHighlights: [
      {
        key: 'weather',
        title: isSmartLock ? 'Heavy-Duty Door Hardware' : 'All-Weather Durability',
        metric: weather.metric,
        description: weather.description,
      },
      {
        key: 'voice',
        title: 'Hands-Free Smart Home',
        metric: is4g
          ? '4G LTE + EZVIZ App'
          : isSmartLock
            ? 'EZVIZ App Ecosystem'
            : 'Google Assistant & Alexa',
        description: is4g
          ? 'Insert any Sri Lankan 4G SIM (Dialog, Mobitel, or Hutch) to watch live feeds and receive alerts even where Wi-Fi is unavailable.'
          : 'Control and view your EZVIZ devices seamlessly from one unified app, Nest Hub, Chromecast, or Echo Show.',
      },
      {
        key: 'codec',
        title: isSmartLock ? 'Encrypted Access Security' : 'H.265 Video Technology',
        metric: isSmartLock ? 'AES-128 Local Protection' : 'Up to 50% Storage Saved',
        description: isSmartLock
          ? 'Stores biometric profiles locally in tamper-resistant hardware memory with encrypted cloud alerts.'
          : 'Advanced H.265 compression delivers smoother remote viewing on Sri Lankan mobile data while doubling recording days.',
      },
    ],
    storageOptions: {
      localTitle: storage.localTitle,
      localCapacity: storage.localCapacity,
      localNote: storage.localNote,
      cloudTitle: 'EZVIZ CloudPlay Storage',
      cloudNote:
        'Optional bank-grade AES-128 & TLS encrypted cloud backup keeps critical motion clips accessible even if the device is damaged or stolen.',
    },
    specGroups,
    inTheBox,
    faqItems: [
      {
        question: is4g
          ? 'Which Sri Lankan 4G SIM cards work with this model?'
          : 'Does it work on Sri Lankan 4G routers (Dialog / SLT Fibre)?',
        answer: is4g
          ? 'Yes. Insert an active Dialog, Mobitel, Airtel, or Hutch 4G Nano SIM card for instant remote viewing anywhere in Sri Lanka without fixed broadband.'
          : 'Yes. Every EZVIZ smart device pairs effortlessly with SLT Fibre, Dialog 4G/Home Broadband, and Mobitel routers using the free EZVIZ App on iOS and Android.',
      },
      {
        question: `How does the ${product.warranty} from EZVIZ Nugegoda work?`,
        answer:
          'Each sealed box includes an official warranty invoice linked to your serial number. Walk into our Mirihana Road, Nugegoda showroom or courier the unit to us for direct local replacement support.',
      },
      {
        question: 'Can your technicians install and pair it at my home or shop?',
        answer:
          'Yes! Select “Add Nugegoda Technician Installation” when adding to cart (LKR 3,500 per unit across Colombo & suburbs) for neat mounting, wiring, and full phone setup.',
      },
    ],
  };
}
