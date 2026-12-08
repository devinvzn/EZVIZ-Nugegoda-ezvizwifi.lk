import { Product } from '../data/products';
import { getProductDetailProfile } from '../data/productDetailProfile';
import { buildPdpSpecTable, getProductHandle } from './pdpLogic';
import {
  formatShopRs,
  getShopCategoryTag,
  getShopEffectivePrice,
  isMemoryCardProduct,
  isProductAvailable,
} from './shopLogic';
import {
  calculateContinuousRecordingEstimate,
  detectCameraStorageProfile,
  isCameraStorageCalculable,
} from './storageCalculatorLogic';

export const MAX_COMPARE_ITEMS = 4;
export const COMPARE_STORAGE_KEY = 'ezviz_compare_models_v1';

export type CompareToggleResult = {
  nextIds: string[];
  action: 'added' | 'removed' | 'limit-reached';
  maxReached: boolean;
};

export interface ComparisonSpecRow {
  key: string;
  label: string;
  values: string[];
  hasDifference: boolean;
}

/**
 * Checks whether a product is eligible for the EZVIZ camera comparison modal.
 * Excludes memory cards and non-camera accessories so side-by-side spec tables
 * remain directly meaningful.
 */
export function isComparableCameraProduct(
  product: Product | null | undefined
): boolean {
  if (!product) return false;
  if (isMemoryCardProduct(product)) return false;
  return isCameraStorageCalculable(product);
}

/**
 * Canonical identifier for persisting a product in the comparison list.
 */
export function getCompareItemKey(product: Product): string {
  return product.id;
}

/**
 * Pure state transition for toggling a camera in or out of the comparison list.
 */
export function toggleCompareItemId(
  currentIds: readonly string[],
  targetId: string,
  maxItems: number = MAX_COMPARE_ITEMS
): CompareToggleResult {
  const normalized = targetId.trim();
  if (!normalized) {
    return {
      nextIds: [...currentIds],
      action: 'removed',
      maxReached: false,
    };
  }

  if (currentIds.includes(normalized)) {
    return {
      nextIds: currentIds.filter((id) => id !== normalized),
      action: 'removed',
      maxReached: false,
    };
  }

  if (currentIds.length >= maxItems) {
    return {
      nextIds: [...currentIds],
      action: 'limit-reached',
      maxReached: true,
    };
  }

  return {
    nextIds: [...currentIds, normalized],
    action: 'added',
    maxReached: false,
  };
}

export function addCompareItemId(
  currentIds: readonly string[],
  targetId: string,
  maxItems: number = MAX_COMPARE_ITEMS
): CompareToggleResult {
  const normalized = targetId.trim();
  if (!normalized) {
    return { nextIds: [...currentIds], action: 'limit-reached', maxReached: false };
  }
  if (currentIds.includes(normalized)) {
    return { nextIds: [...currentIds], action: 'added', maxReached: false };
  }
  if (currentIds.length >= maxItems) {
    return { nextIds: [...currentIds], action: 'limit-reached', maxReached: true };
  }
  return {
    nextIds: [...currentIds, normalized],
    action: 'added',
    maxReached: false,
  };
}

export function removeCompareItemId(
  currentIds: readonly string[],
  targetId: string
): string[] {
  return currentIds.filter((id) => id !== targetId);
}

/**
 * Resolves persisted comparison IDs/handles against the active catalog while
 * preserving the user's selection order and deduplicating entries.
 */
export function resolveComparedProducts(
  selectedIds: readonly string[],
  catalogProducts: readonly Product[],
  cachedSnapshots?: ReadonlyMap<string, Product>
): Product[] {
  const resolved: Product[] = [];
  const seen = new Set<string>();

  for (const id of selectedIds) {
    if (resolved.length >= MAX_COMPARE_ITEMS) break;
    const normalized = id.trim().toLowerCase();
    const fromCatalog =
      catalogProducts.find((p) => p.id.toLowerCase() === normalized) ??
      catalogProducts.find((p) => getProductHandle(p) === normalized);
    const product = fromCatalog ?? cachedSnapshots?.get(id);
    if (!product) continue;
    if (seen.has(product.id)) continue;
    seen.add(product.id);
    resolved.push(product);
  }

  return resolved;
}

/**
 * Safely parses stored comparison IDs from localStorage JSON.
 */
export function parseStoredCompareIds(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const unique: string[] = [];
    for (const item of parsed) {
      if (typeof item === 'string' && item.trim() && !unique.includes(item.trim())) {
        unique.push(item.trim());
      }
      if (unique.length >= MAX_COMPARE_ITEMS) break;
    }
    return unique;
  } catch {
    return [];
  }
}

/**
 * Builds the structured side-by-side specification comparison matrix for all
 * currently selected EZVIZ cameras, flagging rows where values differ.
 */
export function buildComparisonSpecRows(
  products: readonly Product[]
): ComparisonSpecRow[] {
  if (products.length === 0) return [];

  const perProductSpecs = products.map((product) => {
    const profile = getProductDetailProfile(product);
    const specTable = buildPdpSpecTable(product, profile);
    const storageProfile = detectCameraStorageProfile(product);
    const est128 = calculateContinuousRecordingEstimate({
      bitrateMbps: storageProfile.bitrateMbps,
      capacityGb: 128,
      maxSupportedCapacityGb: storageProfile.maxSupportedCapacityGb,
    });

    const map = new Map<string, string>();
    for (const row of specTable) {
      map.set(row.label.toLowerCase(), row.value);
    }

    const effectivePrice = getShopEffectivePrice(product);
    const available = isProductAvailable(product);

    const rawResolution = map.get('resolution') ?? '';
    const isCodecString = /\bh\.?26[45]\b|compression|main profile/i.test(
      rawResolution
    );
    const cleanResolution =
      rawResolution && !isCodecString
        ? rawResolution
        : storageProfile.resolutionLabel;

    return {
      price: effectivePrice > 0 ? formatShopRs(effectivePrice) : 'Contact for Price',
      availability: available ? 'In Stock' : 'Out of Stock',
      category: getShopCategoryTag(product),
      resolution: cleanResolution,
      bitrate: `${storageProfile.bitrateMbps.toFixed(1)} Mbps (H.265) · ~${est128.formattedDays} on 128GB`,
      nightVision: map.get('night vision') ?? 'Infrared & Smart Night Vision',
      weatherproof: map.get('weatherproof rating') ?? 'Standard Housing',
      panTilt: map.get('pan / tilt angle') ?? 'Fixed / Wide-Angle',
      storage: map.get('storage') ?? `MicroSD up to ${storageProfile.maxSupportedCapacityGb} GB`,
      audio: map.get('audio') ?? 'Two-Way Audio',
      connectivity: map.get('connectivity') ?? 'Wi-Fi & EZVIZ App',
      warranty: product.warranty || '2-Year Local Warranty',
      sku: product.sku,
    };
  });

  const rowDefinitions: ReadonlyArray<{
    key: keyof (typeof perProductSpecs)[number];
    label: string;
  }> = [
    { key: 'price', label: 'Price (LKR)' },
    { key: 'availability', label: 'Availability' },
    { key: 'category', label: 'Category' },
    { key: 'resolution', label: 'Resolution' },
    { key: 'bitrate', label: 'Est. Bitrate & 128GB Loop' },
    { key: 'nightVision', label: 'Night Vision' },
    { key: 'weatherproof', label: 'Weatherproof Rating' },
    { key: 'panTilt', label: 'Pan / Tilt Coverage' },
    { key: 'storage', label: 'Local Storage' },
    { key: 'audio', label: 'Audio & Siren' },
    { key: 'connectivity', label: 'Connectivity' },
    { key: 'warranty', label: 'Warranty' },
    { key: 'sku', label: 'Model SKU' },
  ];

  return rowDefinitions.map((def) => {
    const values = perProductSpecs.map((item) => item[def.key]);
    const normalizedSet = new Set(values.map((v) => v.trim().toLowerCase()));
    return {
      key: def.key,
      label: def.label,
      values,
      hasDifference: products.length > 1 && normalizedSet.size > 1,
    };
  });
}
