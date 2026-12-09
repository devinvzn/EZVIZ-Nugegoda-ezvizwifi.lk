import { Product } from '../data/products';
import { isMemoryCardProduct } from './shopLogic';

export type MemoryCardCapacityGb = 32 | 64 | 128 | 256 | 512;

export const MEMORY_CARD_CAPACITIES: readonly MemoryCardCapacityGb[] = [
  32,
  64,
  128,
  256,
  512,
] as const;

export const DEFAULT_CARD_CAPACITY_GB: MemoryCardCapacityGb = 128;

/**
 * Usable storage ratio on microSD cards (90% of nominal card size) after
 * GiB/GB conversion, filesystem formatting, and EZVIZ recording index reserve.
 */
export const USABLE_CAPACITY_RATIO = 0.9;

/**
 * Smart Motion Detection typically extends retention by ~3x compared to
 * 24/7 continuous recording in typical home and office environments.
 */
export const MOTION_DETECTION_MULTIPLIER = 3;

export type RecordingMode = 'continuous' | 'motion';

export type CameraBitrateTierId =
  | '1080p-2mp'
  | '2k-3mp-4mp'
  | '3k-5mp-6mp'
  | '4k-8mp'
  | 'dual-lens';

export interface CameraStorageProfile {
  id: string;
  modelName: string;
  tierId: CameraBitrateTierId;
  resolutionLabel: string;
  detectedTierLabel: string;
  codecLabel: string;
  bitrateMbps: number;
  maxSupportedCapacityGb: MemoryCardCapacityGb;
  isDualLens: boolean;
  isAutoDetected: boolean;
  notes: string;
}

export interface StorageEstimateResult {
  capacityGb: MemoryCardCapacityGb;
  usableCapacityGb: number;
  recordingMode: RecordingMode;
  bitrateMbps: number;
  gbPerHour: number;
  gbPerDay: number;
  continuousGbPerDay: number;
  totalHours: number;
  totalDays: number;
  formattedDays: string;
  formattedDurationShort: string;
  exceedsMaxSupported: boolean;
  recommendedCapacityGb: MemoryCardCapacityGb;
}

interface BitrateTierSpec {
  tierId: CameraBitrateTierId;
  resolutionLabel: string;
  detectedTierLabel: string;
  codecLabel: string;
  bitrateMbps: number;
  isDualLens: boolean;
  notes: string;
}

/**
 * EZVIZ H.265 compression bitrate tiers:
 * - Dual-Lens:       5.5 Mbps (~59.4 GB/day 24/7)
 * - 4K / 8MP:        4.5 Mbps (~48.6 GB/day 24/7)
 * - 3K / 5MP / 6MP:  3.5 Mbps (~37.8 GB/day 24/7)
 * - 2K / 3MP / 4MP:  2.5 Mbps (~27.0 GB/day 24/7)
 * - 1080p / 2MP:     1.5 Mbps (~16.2 GB/day 24/7)
 */
export const BITRATE_TIER_SPECS: Record<CameraBitrateTierId, BitrateTierSpec> = {
  '1080p-2mp': {
    tierId: '1080p-2mp',
    resolutionLabel: '1080p Full HD (2MP)',
    detectedTierLabel: '1080p / 2MP H.265',
    codecLabel: 'H.265 Smart Compression',
    bitrateMbps: 1.5,
    isDualLens: false,
    notes: '1080p / 2MP Full HD continuous H.265 stream (~16 GB/day at 1.5 Mbps).',
  },
  '2k-3mp-4mp': {
    tierId: '2k-3mp-4mp',
    resolutionLabel: '2K / 2K+ (3MP / 4MP)',
    detectedTierLabel: '2K / 3MP H.265',
    codecLabel: 'H.265 Smart Compression',
    bitrateMbps: 2.5,
    isDualLens: false,
    notes: '2K / 2K+ (3MP–4MP QHD) continuous H.265 stream (~27 GB/day at 2.5 Mbps).',
  },
  '3k-5mp-6mp': {
    tierId: '3k-5mp-6mp',
    resolutionLabel: '3K (5MP / 6MP)',
    detectedTierLabel: '3K / 5MP H.265',
    codecLabel: 'H.265 Smart Compression',
    bitrateMbps: 3.5,
    isDualLens: false,
    notes: '3K (5MP–6MP) continuous H.265 stream (~38 GB/day at 3.5 Mbps).',
  },
  '4k-8mp': {
    tierId: '4k-8mp',
    resolutionLabel: '4K Ultra-HD (8MP)',
    detectedTierLabel: '4K / 8MP H.265',
    codecLabel: 'H.265 Smart Compression',
    bitrateMbps: 4.5,
    isDualLens: false,
    notes: '4K / 8MP Ultra-HD continuous H.265 stream (~48 GB/day at 4.5 Mbps).',
  },
  'dual-lens': {
    tierId: 'dual-lens',
    resolutionLabel: 'Dual-Lens Multi-Stream',
    detectedTierLabel: 'Dual-Lens H.265',
    codecLabel: 'Dual H.265 Synchronized Streams',
    bitrateMbps: 5.5,
    isDualLens: true,
    notes: 'Combined dual-lens continuous H.265 recording (~59 GB/day at 5.5 Mbps).',
  },
};

/**
 * Curated EZVIZ camera presets used when the calculator runs standalone
 * or when a user wants to compare against popular EZVIZ models.
 */
export const EZVIZ_CALCULATOR_PRESETS: readonly CameraStorageProfile[] = [
  {
    id: 'preset-ty1-pro-2mp',
    modelName: 'EZVIZ TY1 Pro / H1c (1080p 2MP)',
    ...BITRATE_TIER_SPECS['1080p-2mp'],
    maxSupportedCapacityGb: 512,
    isAutoDetected: false,
  },
  {
    id: 'preset-h6c-pro-3mp',
    modelName: 'EZVIZ H6c Pro / H8c Pro 3MP (2K)',
    ...BITRATE_TIER_SPECS['2k-3mp-4mp'],
    maxSupportedCapacityGb: 512,
    isAutoDetected: false,
  },
  {
    id: 'preset-h8c-pro-5mp',
    modelName: 'EZVIZ H8c Pro / H6c G1 5MP (3K)',
    ...BITRATE_TIER_SPECS['3k-5mp-6mp'],
    maxSupportedCapacityGb: 512,
    isAutoDetected: false,
  },
  {
    id: 'preset-h8c-pro-4k',
    modelName: 'EZVIZ H8c Pro 4K / H6c G1 4K (8MP)',
    ...BITRATE_TIER_SPECS['4k-8mp'],
    maxSupportedCapacityGb: 512,
    isAutoDetected: false,
  },
  {
    id: 'preset-h9c-dual',
    modelName: 'EZVIZ H9c Dual / H90 Dual / C3X (Dual-Lens)',
    ...BITRATE_TIER_SPECS['dual-lens'],
    detectedTierLabel: 'Dual-Lens / 3K H.265',
    maxSupportedCapacityGb: 512,
    isAutoDetected: false,
  },
] as const;

const NON_CAMERA_PRODUCT_CATEGORIES = new Set<Product['category']>([
  'memory-cards',
  'smart-locks',
  'smart-cleaning',
  'smart-home',
  'sensors',
  'nvr-storage',
]);

const NON_CAMERA_TITLE_PATTERN =
  /\b(memory[\s-]?card|micro[\s-]?sd|microsdxc|microsdhc|sd[\s-]?card|kingston|lexar|sandisk|canvas[\s-]?select|633x|smart[\s-]?lock|deadbolt|door[\s-]?lock|robot[\s-]?vacuum|vacuum|mop|scrubber|smart[\s-]?plug|gateway|hub|smoke[\s-]?detector|water[\s-]?leak|pir[\s-]?sensor|motion[\s-]?sensor|contact[\s-]?sensor|open[\s/-]?close|bracket|wall[\s-]?mount|pole[\s-]?mount|ceiling[\s-]?mount|junction[\s-]?box|power[\s-]?adapter|extension[\s-]?cable|poe[\s-]?injector|nvr|\bx5s\b|\bx5c\b|hard[\s-]?drive|\bhdd\b|chime|siren[\s-]?only|accessory|accessories)\b/i;

const NON_CAMERA_TYPE_OR_COLLECTION_PATTERN =
  /\b(memory[\s-]?cards?|micro[\s-]?sd|accessories|accessory|sensors?|smart[\s-]?locks?|smart[\s-]?cleaning|smart[\s-]?home|vacuums?|nvr|mounts?|brackets?|cables?|power[\s-]?adapters?|storage[\s-]?cards?)\b/i;

const STANDALONE_SOLAR_PANEL_PATTERN = /\bsolar[\s-]?panel\b/i;
const CAMERA_INDICATOR_PATTERN =
  /\b(camera|cam|ptz|turret|bullet|dome|doorbell|baby[\s-]?monitor|eb\d|cb\d|bc\d|hb\d|h1c|h3c|h6c|h7c|h8c|h80x|h9c|h90|c3|c6|c8|ty\d|lc\d|cp\d|cs-)\b/i;

/**
 * Determines whether a storefront product is a security camera (or video doorbell
 * with local microSD recording) that supports memory-card storage estimation.
 * Hides the calculator on memory cards, accessories, sensors, smart locks,
 * vacuums, NVRs, and other non-camera items.
 */
export function isCameraStorageCalculable(product: Product | null | undefined): boolean {
  if (!product) return false;
  if (isMemoryCardProduct(product)) return false;
  if (NON_CAMERA_PRODUCT_CATEGORIES.has(product.category)) return false;

  const title = product.name ?? '';
  if (NON_CAMERA_TITLE_PATTERN.test(title)) return false;

  // Exclude standalone solar panels, while keeping solar-bundled camera kits
  if (
    STANDALONE_SOLAR_PANEL_PATTERN.test(title) &&
    !CAMERA_INDICATOR_PATTERN.test(title)
  ) {
    return false;
  }

  const productType = (product.shopifyProductType ?? '').trim();
  const collectionText = (product.shopifyCollections ?? [])
    .map((c) => `${c.handle} ${c.title}`)
    .join(' ');
  const tagsText = (product.shopifyTags ?? []).join(' ');

  if (
    productType &&
    NON_CAMERA_TYPE_OR_COLLECTION_PATTERN.test(productType) &&
    !CAMERA_INDICATOR_PATTERN.test(productType)
  ) {
    return false;
  }

  if (
    collectionText &&
    NON_CAMERA_TYPE_OR_COLLECTION_PATTERN.test(collectionText) &&
    !CAMERA_INDICATOR_PATTERN.test(title)
  ) {
    return false;
  }

  if (
    /\b(accessory|accessories|sensor|sensors|memory[\s-]?card|microsd|smart[\s-]?lock|nvr)\b/i.test(
      tagsText
    ) &&
    !CAMERA_INDICATOR_PATTERN.test(title)
  ) {
    return false;
  }

  return true;
}

/**
 * Detects maximum supported microSD card capacity from product specs or copy.
 * Defaults to 512 GB for modern EZVIZ cameras unless explicitly capped lower.
 */
export function detectMaxSupportedCapacityGb(
  product: Pick<Product, 'name' | 'shortSpec' | 'description' | 'specs'>
): MemoryCardCapacityGb {
  const specText = (product.specs ?? [])
    .map((s) => `${s.label} ${s.value}`)
    .join(' ');
  const combined = `${specText} ${product.shortSpec ?? ''} ${product.description ?? ''}`;

  const explicitLimit = combined.match(
    /(?:micro\s*sd|sd\s*card|local\s*storage)[^.\n]{0,40}?\b(512|256|128|64|32)\s*gb\b/i
  );
  if (explicitLimit) {
    const parsed = Number.parseInt(explicitLimit[1], 10);
    if (
      parsed === 32 ||
      parsed === 64 ||
      parsed === 128 ||
      parsed === 256 ||
      parsed === 512
    ) {
      return parsed;
    }
  }

  return 512;
}

/**
 * Removes common non-lens "dual ..." marketing phrases (e.g. "dual-band Wi-Fi",
 * "dual spotlights", "dual antennas", "dual storage") so single-lens cameras
 * aren't misclassified as dual-lens cameras when scanning full descriptions.
 */
function stripNonLensDualPhrases(text: string): string {
  return text.replace(
    /\bdual[\s-]?(?:band|wi-?fi|antenna(?:s)?|spotlight(?:s)?|storage|mic(?:s|rophone(?:s)?)?|way|talk|audio|mode|light(?:s)?|alarm|defense|ir|night[\s-]?vision)\b/gi,
    ' '
  );
}

const DUAL_LENS_PRIMARY_PATTERN =
  /\bdual\b|dual[\s-]?(?:lens|cam|camera|sensor|view)|triple[\s-]?lens|two\s+lens(?:es)?|\b\d+mp\s*\+\s*\d+mp\b|\b(?:2k|3k|4k)\+?\s*\+\s*(?:2k|3k|4k)\+?\b|\bh9c\b|\bh90f?\b|\bc3x\b|\bh7c\b|\bhb90\b/i;

const DUAL_LENS_DESCRIPTION_PATTERN =
  /dual[\s-]?(?:lens|cam|camera|sensor|view|pt)|triple[\s-]?lens|two\s+lens(?:es)?|\b\d+mp\s*\+\s*\d+mp\b|\b(?:2k|3k|4k)\+?\s*\+\s*(?:2k|3k|4k)\+?\b|\bh9c\b|\bh90f?\b|\bc3x\b|\bh7c\b|\bhb90\b/i;

const TIER_4K_PATTERN = /\b4k\b|\b8mp\b|3840\s*[×x]\s*2160|ultra[\s-]?hd/i;
const TIER_3K_PATTERN = /\b3k\b|\b5mp\b|\b6mp\b|\bh80x\b|2880\s*[×x]\s*1620/i;
const TIER_2K_PATTERN =
  /\b2k\+(?![a-z0-9])|\b2k\b|\b3mp\b|\b4mp\b|\bqhd\b|2560\s*[×x]\s*1440|2304\s*[×x]\s*1296/i;
const TIER_1080P_PATTERN =
  /\b1080p\b|\b2mp\b|\bfhd\b|full[\s-]?hd|1920\s*[×x]\s*1080/i;

function matchSingleLensTier(surface: string): CameraBitrateTierId | null {
  if (TIER_4K_PATTERN.test(surface)) return '4k-8mp';
  if (TIER_3K_PATTERN.test(surface)) return '3k-5mp-6mp';
  if (TIER_2K_PATTERN.test(surface)) return '2k-3mp-4mp';
  if (TIER_1080P_PATTERN.test(surface)) return '1080p-2mp';
  return null;
}

function resolveDetectedTierLabel(
  tierId: CameraBitrateTierId,
  surface: string
): string {
  if (tierId === 'dual-lens') {
    if (TIER_4K_PATTERN.test(surface)) return 'Dual-Lens / 4K H.265';
    if (TIER_3K_PATTERN.test(surface)) return 'Dual-Lens / 3K H.265';
    if (TIER_2K_PATTERN.test(surface)) return 'Dual-Lens / 2K H.265';
    return 'Dual-Lens H.265';
  }
  if (tierId === '4k-8mp') {
    return '4K / 8MP H.265';
  }
  if (tierId === '3k-5mp-6mp') {
    if (/\b6mp\b/i.test(surface)) return '3K / 6MP H.265';
    return '3K / 5MP H.265';
  }
  if (tierId === '2k-3mp-4mp') {
    if (/\b2k\+(?![a-z0-9])|\b4mp\b/i.test(surface)) return '2K+ / 4MP H.265';
    if (/\bqhd\b/i.test(surface)) return '2K / QHD H.265';
    return '2K / 3MP H.265';
  }
  return '1080p / 2MP H.265';
}

function resolveResolutionLabel(
  tierId: CameraBitrateTierId,
  surface: string
): string {
  if (tierId === 'dual-lens') {
    if (TIER_4K_PATTERN.test(surface)) return 'Dual-Lens 4K (2× Streams)';
    if (TIER_3K_PATTERN.test(surface)) return 'Dual-Lens 3K (2× Streams)';
    if (TIER_2K_PATTERN.test(surface)) return 'Dual-Lens 2K (2× Streams)';
    return BITRATE_TIER_SPECS['dual-lens'].resolutionLabel;
  }
  if (tierId === '2k-3mp-4mp') {
    if (/\b2k\+(?![a-z0-9])|\b4mp\b/i.test(surface)) return '2K+ (4MP)';
    return '2K (3MP)';
  }
  return BITRATE_TIER_SPECS[tierId].resolutionLabel;
}

/**
 * Automatically detects the EZVIZ camera's resolution tier and continuous H.265
 * bitrate (Mbps) by scanning title, tags, description, SKU, and specs
 * (case-insensitive) in strict priority order:
 * 1. Dual-Lens (5.5 Mbps)
 * 2. 4K / 8MP (4.5 Mbps)
 * 3. 3K / 5MP / 6MP / H80x (3.5 Mbps)
 * 4. 2K / 2K+ / 3MP / 4MP / QHD (2.5 Mbps)
 * 5. 1080p / 2MP / Full HD or camera default fallback (1.5 Mbps)
 */
export function detectCameraStorageProfile(product: Product): CameraStorageProfile {
  const tagsText = (product.shopifyTags ?? []).join(' ');
  const specText = (product.specs ?? [])
    .map((s) => `${s.label}: ${s.value}`)
    .join(' ');

  const primarySurface = stripNonLensDualPhrases(
    `${product.name ?? ''} ${tagsText} ${product.sku ?? ''} ${product.shortSpec ?? ''}`.toLowerCase()
  );
  const secondarySurface = stripNonLensDualPhrases(
    `${product.description ?? ''} ${product.tagline ?? ''} ${specText}`.toLowerCase()
  );
  const fullSurface = `${primarySurface} ${secondarySurface}`;

  let tierId: CameraBitrateTierId;

  // 1. Dual-Lens takes top priority (sanitized against "dual-band Wi-Fi" etc.)
  if (
    DUAL_LENS_PRIMARY_PATTERN.test(primarySurface) ||
    DUAL_LENS_DESCRIPTION_PATTERN.test(secondarySurface)
  ) {
    tierId = 'dual-lens';
  } else {
    // 2. Scan primary metadata (title, tags, SKU, shortSpec) first so marketing
    // mentions in long descriptions don't override explicit model titles
    tierId =
      matchSingleLensTier(primarySurface) ??
      matchSingleLensTier(secondarySurface) ??
      '1080p-2mp';
  }

  const tier = BITRATE_TIER_SPECS[tierId];
  const maxSupportedCapacityGb = detectMaxSupportedCapacityGb(product);
  const labelSource =
    matchSingleLensTier(primarySurface) !== null ? primarySurface : fullSurface;

  return {
    id: product.id,
    modelName: product.name,
    ...tier,
    resolutionLabel: resolveResolutionLabel(tierId, labelSource),
    detectedTierLabel: resolveDetectedTierLabel(tierId, labelSource),
    maxSupportedCapacityGb,
    isAutoDetected: true,
  };
}

/**
 * Recommends the most practical microSD card size that delivers at least ~7 days
 * of recording in the selected mode without exceeding the camera's slot limit.
 */
export function recommendCardCapacityGb(
  bitrateMbps: number,
  maxSupportedCapacityGb: MemoryCardCapacityGb = 512,
  recordingMode: RecordingMode = 'continuous'
): MemoryCardCapacityGb {
  const safeBitrate = Math.max(0.5, bitrateMbps);
  const targetDays = 7;
  const modeMultiplier =
    recordingMode === 'motion' ? MOTION_DETECTION_MULTIPLIER : 1;
  const effectiveGbPerDay = (safeBitrate * 10.8) / modeMultiplier;
  const neededRawGb = (effectiveGbPerDay * targetDays) / USABLE_CAPACITY_RATIO;

  for (const cap of MEMORY_CARD_CAPACITIES) {
    if (cap > maxSupportedCapacityGb) break;
    if (cap >= neededRawGb) {
      return cap;
    }
  }
  return maxSupportedCapacityGb;
}

/**
 * Estimates recording duration for a given bitrate (Mbps), microSD card
 * capacity (GB), and recording mode ('continuous' 24/7 or 'motion' 3x Smart).
 *
 * Math:
 * - 1 Mbps = 1,000,000 bits/sec = 125,000 bytes/sec
 * - 1 hour = 450,000,000 bytes = 0.45 GB/hour per Mbps
 * - 1 day (24h) = 10,800,000,000 bytes = 10.8 GB/day per Mbps
 * - Usable storage = capacityGb * 0.90 (90% usable capacity)
 * - Motion Detection (Smart) multiplies estimated duration by 3x
 */
export function calculateContinuousRecordingEstimate(params: {
  bitrateMbps: number;
  capacityGb: MemoryCardCapacityGb;
  maxSupportedCapacityGb?: MemoryCardCapacityGb;
  recordingMode?: RecordingMode;
}): StorageEstimateResult {
  const safeBitrate =
    Number.isFinite(params.bitrateMbps) && params.bitrateMbps > 0
      ? params.bitrateMbps
      : 1.5;
  const maxSupported = params.maxSupportedCapacityGb ?? 512;
  const recordingMode: RecordingMode = params.recordingMode ?? 'continuous';
  const modeMultiplier =
    recordingMode === 'motion' ? MOTION_DETECTION_MULTIPLIER : 1;

  const usableCapacityGb = Number(
    (params.capacityGb * USABLE_CAPACITY_RATIO).toFixed(1)
  );
  const continuousGbPerHourRaw = safeBitrate * 0.45;
  const continuousGbPerDayRaw = safeBitrate * 10.8;

  const gbPerHour = Number((continuousGbPerHourRaw / modeMultiplier).toFixed(2));
  const gbPerDay = Number((continuousGbPerDayRaw / modeMultiplier).toFixed(1));
  const continuousGbPerDay = Number(continuousGbPerDayRaw.toFixed(1));

  const totalHoursRaw =
    (usableCapacityGb / continuousGbPerHourRaw) * modeMultiplier;
  const totalDaysRaw = totalHoursRaw / 24;

  const totalHours = Math.max(1, Math.round(totalHoursRaw));
  const totalDays = Number(totalDaysRaw.toFixed(1));

  const formattedDays =
    totalDays >= 30
      ? `${Math.round(totalDays)} days`
      : totalDays >= 1
      ? `${totalDays.toFixed(1)} days`
      : `${totalHours} hrs`;

  const wholeDays = Math.floor(totalDaysRaw);
  const remHours = Math.round((totalDaysRaw - wholeDays) * 24);
  const formattedDurationShort =
    wholeDays >= 1
      ? remHours > 0 && wholeDays < 14
        ? `${wholeDays}d ${remHours}h`
        : `${Math.round(totalDaysRaw)} ${Math.round(totalDaysRaw) === 1 ? 'day' : 'days'}`
      : `${totalHours} hours`;

  return {
    capacityGb: params.capacityGb,
    usableCapacityGb,
    recordingMode,
    bitrateMbps: Number(safeBitrate.toFixed(1)),
    gbPerHour,
    gbPerDay,
    continuousGbPerDay,
    totalHours,
    totalDays,
    formattedDays,
    formattedDurationShort,
    exceedsMaxSupported: params.capacityGb > maxSupported,
    recommendedCapacityGb: recommendCardCapacityGb(
      safeBitrate,
      maxSupported,
      recordingMode
    ),
  };
}

/**
 * Builds the selectable list of camera profiles for the calculator dropdown,
 * merging live catalog cameras (deduplicated) or falling back to curated EZVIZ presets.
 */
export function buildCalculatorCameraOptions(
  catalogProducts: readonly Product[],
  activeProduct?: Product | null
): CameraStorageProfile[] {
  const options: CameraStorageProfile[] = [];
  const seen = new Set<string>();

  if (activeProduct && isCameraStorageCalculable(activeProduct)) {
    const activeProfile = detectCameraStorageProfile(activeProduct);
    options.push(activeProfile);
    seen.add(activeProfile.id);
  }

  for (const product of catalogProducts) {
    if (!isCameraStorageCalculable(product)) continue;
    if (seen.has(product.id)) continue;
    seen.add(product.id);
    options.push(detectCameraStorageProfile(product));
  }

  if (options.length === 0) {
    return [...EZVIZ_CALCULATOR_PRESETS];
  }

  return options;
}
