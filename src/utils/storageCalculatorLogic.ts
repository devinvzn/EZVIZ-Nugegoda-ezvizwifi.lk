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
 * Real-world usable capacity ratio on microSD cards after GiB/GB conversion,
 * exFAT/FAT32 filesystem formatting, and EZVIZ recording index reservation.
 */
export const USABLE_CAPACITY_RATIO = 0.93;

export type CameraBitrateTierId =
  | '1080p-2mp'
  | '2k-3mp'
  | '2k-plus-4mp'
  | '3k-5mp'
  | '4k-8mp'
  | 'dual-2k'
  | 'dual-3k-4k';

export interface CameraStorageProfile {
  id: string;
  modelName: string;
  tierId: CameraBitrateTierId;
  resolutionLabel: string;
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
  bitrateMbps: number;
  gbPerHour: number;
  gbPerDay: number;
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
  codecLabel: string;
  bitrateMbps: number;
  isDualLens: boolean;
  notes: string;
}

export const BITRATE_TIER_SPECS: Record<CameraBitrateTierId, BitrateTierSpec> = {
  '1080p-2mp': {
    tierId: '1080p-2mp',
    resolutionLabel: '1080p Full HD (2MP)',
    codecLabel: 'H.265 Smart Compression',
    bitrateMbps: 1.5,
    isDualLens: false,
    notes: 'Standard 1080p continuous 24/7 stream at 1.5 Mbps average bitrate.',
  },
  '2k-3mp': {
    tierId: '2k-3mp',
    resolutionLabel: '2K (3MP)',
    codecLabel: 'H.265 Smart Compression',
    bitrateMbps: 2.2,
    isDualLens: false,
    notes: '2K 3MP continuous 24/7 stream at 2.2 Mbps average bitrate.',
  },
  '2k-plus-4mp': {
    tierId: '2k-plus-4mp',
    resolutionLabel: '2K+ (4MP)',
    codecLabel: 'H.265 Smart Compression',
    bitrateMbps: 2.8,
    isDualLens: false,
    notes: '2K+ 4MP continuous 24/7 stream at 2.8 Mbps average bitrate.',
  },
  '3k-5mp': {
    tierId: '3k-5mp',
    resolutionLabel: '3K (5MP / 6MP)',
    codecLabel: 'H.265 Smart Compression',
    bitrateMbps: 3.5,
    isDualLens: false,
    notes: '3K 5MP/6MP continuous 24/7 stream at 3.5 Mbps average bitrate.',
  },
  '4k-8mp': {
    tierId: '4k-8mp',
    resolutionLabel: '4K Ultra-HD (8MP)',
    codecLabel: 'H.265 Smart Compression',
    bitrateMbps: 5.0,
    isDualLens: false,
    notes: '4K 8MP Ultra-HD continuous 24/7 stream at 5.0 Mbps average bitrate.',
  },
  'dual-2k': {
    tierId: 'dual-2k',
    resolutionLabel: 'Dual-Lens 2K / 2K+ (2× Streams)',
    codecLabel: 'Dual H.265 Synchronized Streams',
    bitrateMbps: 4.2,
    isDualLens: true,
    notes: 'Combined dual-lens continuous recording across wide + PTZ sensors.',
  },
  'dual-3k-4k': {
    tierId: 'dual-3k-4k',
    resolutionLabel: 'Dual / Triple-Lens 3K–4K (Multi-Stream)',
    codecLabel: 'Multi-Stream H.265 Compression',
    bitrateMbps: 6.0,
    isDualLens: true,
    notes: 'Combined high-resolution dual or triple-lens 24/7 continuous recording.',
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
    ...BITRATE_TIER_SPECS['2k-3mp'],
    maxSupportedCapacityGb: 512,
    isAutoDetected: false,
  },
  {
    id: 'preset-h8c-pro-2k-plus',
    modelName: 'EZVIZ H8c Pro 2K+ / HB8 (4MP)',
    ...BITRATE_TIER_SPECS['2k-plus-4mp'],
    maxSupportedCapacityGb: 512,
    isAutoDetected: false,
  },
  {
    id: 'preset-h8c-pro-5mp',
    modelName: 'EZVIZ H8c Pro / H6c G1 5MP (3K)',
    ...BITRATE_TIER_SPECS['3k-5mp'],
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
    id: 'preset-h9c-dual-2k',
    modelName: 'EZVIZ H9c Dual 3MP / H7c Dual 4MP',
    ...BITRATE_TIER_SPECS['dual-2k'],
    maxSupportedCapacityGb: 512,
    isAutoDetected: false,
  },
  {
    id: 'preset-h90-dual-3k',
    modelName: 'EZVIZ H90 Dual 5MP / H80x Dual 4K / H90f',
    ...BITRATE_TIER_SPECS['dual-3k-4k'],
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
  /\b(memory[\s-]?card|micro[\s-]?sd|sd[\s-]?card|kingston|lexar|sandisk|smart[\s-]?lock|deadbolt|robot[\s-]?vacuum|vacuum|mop|scrubber|smart[\s-]?plug|gateway|smoke[\s-]?detector|water[\s-]?leak|pir[\s-]?sensor|open[\s/-]?close|solar[\s-]?panel|bracket|mount|junction[\s-]?box|power[\s-]?adapter|nvr|\bx5s\b|\bx5c\b|chime)\b/i;

/**
 * Determines whether a storefront product is an EZVIZ camera (or video doorbell
 * with local microSD recording) that supports memory-card storage estimation.
 */
export function isCameraStorageCalculable(product: Product | null | undefined): boolean {
  if (!product) return false;
  if (isMemoryCardProduct(product)) return false;
  if (NON_CAMERA_PRODUCT_CATEGORIES.has(product.category)) return false;
  if (NON_CAMERA_TITLE_PATTERN.test(product.name)) return false;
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
 * Automatically detects the EZVIZ camera's resolution tier and continuous H.265
 * bitrate (Mbps) from live Shopify or catalog product metadata.
 */
export function detectCameraStorageProfile(product: Product): CameraStorageProfile {
  const specText = (product.specs ?? [])
    .map((s) => `${s.label}: ${s.value}`)
    .join(' ');
  const surface = `${product.name} ${product.sku} ${product.shortSpec} ${specText} ${product.tagline}`.toLowerCase();

  const isDualOrTriple =
    /dual[\s-]?lens|triple[\s-]?lens|dual[\s-]?cam|multi[\s-]?lens|\b\d+mp\s*\+\s*\d+mp\b|\b2k\s*\+\s*2k\b|\b3k\s*\+\s*3k\b|\bh9c\b|\bh90f?\b|\bh7c\b|\bh80x\b|\bhb90?\b|\bc3x\b/.test(
      surface
    );

  const is4K = /\b4k\b|\b8mp\b|3840\s*[×x]\s*2160|ultra[\s-]?hd/.test(surface);
  const is3K =
    /\b3k\b|\b5mp\b|\b6mp\b|2880\s*[×x]\s*1620|\b5mp\s*\+\s*5mp\b/.test(surface);
  const is2KPlus =
    /\b2k\+\b|\b4mp\b|2560\s*[×x]\s*1440|\b4mp\s*\+\s*4mp\b/.test(surface);
  const is2K =
    /\b2k\b|\b3mp\b|2304\s*[×x]\s*1296|\b3mp\s*\+\s*3mp\b/.test(surface);
  const is1080p = /\b1080p\b|\b2mp\b|1920\s*[×x]\s*1080|full[\s-]?hd/.test(surface);

  let tierId: CameraBitrateTierId;
  if (isDualOrTriple) {
    tierId = is4K || is3K || /triple|h90f|h80x/.test(surface)
      ? 'dual-3k-4k'
      : 'dual-2k';
  } else if (is4K) {
    tierId = '4k-8mp';
  } else if (is3K) {
    tierId = '3k-5mp';
  } else if (is2KPlus) {
    tierId = '2k-plus-4mp';
  } else if (is2K) {
    tierId = '2k-3mp';
  } else if (is1080p) {
    tierId = '1080p-2mp';
  } else {
    // Default modern EZVIZ camera baseline
    tierId = '2k-3mp';
  }

  const tier = BITRATE_TIER_SPECS[tierId];
  const maxSupportedCapacityGb = detectMaxSupportedCapacityGb(product);

  return {
    id: product.id,
    modelName: product.name,
    ...tier,
    maxSupportedCapacityGb,
    isAutoDetected: true,
  };
}

/**
 * Recommends the most practical microSD card size that delivers at least ~5–7 days
 * of continuous 24/7 loop recording without exceeding the camera's slot limit.
 */
export function recommendCardCapacityGb(
  bitrateMbps: number,
  maxSupportedCapacityGb: MemoryCardCapacityGb = 512
): MemoryCardCapacityGb {
  const safeBitrate = Math.max(0.5, bitrateMbps);
  const targetDays = 7;
  const gbPerDay = safeBitrate * 10.8;
  const neededRawGb = (gbPerDay * targetDays) / USABLE_CAPACITY_RATIO;

  for (const cap of MEMORY_CARD_CAPACITIES) {
    if (cap > maxSupportedCapacityGb) break;
    if (cap >= neededRawGb) {
      return cap;
    }
  }
  return maxSupportedCapacityGb;
}

/**
 * Estimates continuous 24/7 recording duration for a given bitrate (Mbps) and
 * microSD card capacity (GB).
 *
 * Math:
 * - 1 Mbps = 1,000,000 bits/sec = 125,000 bytes/sec
 * - 1 hour = 450,000,000 bytes = 0.45 GB/hour per Mbps
 * - 1 day (24h) = 10,800,000,000 bytes = 10.8 GB/day per Mbps
 * - Usable storage = capacityGb * 0.93 (filesystem + decimal/binary overhead)
 */
export function calculateContinuousRecordingEstimate(params: {
  bitrateMbps: number;
  capacityGb: MemoryCardCapacityGb;
  maxSupportedCapacityGb?: MemoryCardCapacityGb;
}): StorageEstimateResult {
  const safeBitrate = Number.isFinite(params.bitrateMbps) && params.bitrateMbps > 0
    ? params.bitrateMbps
    : 2.2;
  const maxSupported = params.maxSupportedCapacityGb ?? 512;

  const usableCapacityGb = Number(
    (params.capacityGb * USABLE_CAPACITY_RATIO).toFixed(1)
  );
  const gbPerHour = Number((safeBitrate * 0.45).toFixed(2));
  const gbPerDay = Number((safeBitrate * 10.8).toFixed(1));
  const totalHoursRaw = usableCapacityGb / (safeBitrate * 0.45);
  const totalDaysRaw = totalHoursRaw / 24;

  const totalHours = Math.max(1, Math.round(totalHoursRaw));
  const totalDays = Number(totalDaysRaw.toFixed(1));

  const formattedDays =
    totalDays >= 10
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
    bitrateMbps: Number(safeBitrate.toFixed(1)),
    gbPerHour,
    gbPerDay,
    totalHours,
    totalDays,
    formattedDays,
    formattedDurationShort,
    exceedsMaxSupported: params.capacityGb > maxSupported,
    recommendedCapacityGb: recommendCardCapacityGb(safeBitrate, maxSupported),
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
