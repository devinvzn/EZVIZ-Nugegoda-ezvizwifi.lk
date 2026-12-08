import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Product } from '../data/products';
import {
  addCompareItemId,
  COMPARE_STORAGE_KEY,
  getCompareItemKey,
  isComparableCameraProduct,
  MAX_COMPARE_ITEMS,
  parseStoredCompareIds,
  removeCompareItemId,
  resolveComparedProducts,
  toggleCompareItemId,
} from '../utils/comparisonLogic';

interface ComparisonContextValue {
  selectedIds: string[];
  comparedProducts: Product[];
  comparableCatalog: Product[];
  maxItems: number;
  isModalOpen: boolean;
  limitNotice: string | null;
  isCompared: (productId: string) => boolean;
  toggleCompare: (product: Product) => void;
  addToCompare: (product: Product) => void;
  removeFromCompare: (productId: string) => void;
  clearCompare: () => void;
  openComparisonModal: () => void;
  closeComparisonModal: () => void;
  dismissLimitNotice: () => void;
}

const ComparisonContext = createContext<ComparisonContextValue | null>(null);

function readStoredCompareIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    return parseStoredCompareIds(window.localStorage.getItem(COMPARE_STORAGE_KEY));
  } catch {
    return [];
  }
}

function writeStoredCompareIds(ids: readonly string[]): void {
  if (typeof window === 'undefined') return;
  try {
    if (ids.length === 0) {
      window.localStorage.removeItem(COMPARE_STORAGE_KEY);
    } else {
      window.localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(ids));
    }
  } catch {
    // Ignore storage quota errors
  }
}

interface ComparisonProviderProps {
  catalogProducts: Product[];
  children: ReactNode;
}

export function ComparisonProvider({
  catalogProducts,
  children,
}: ComparisonProviderProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    readStoredCompareIds()
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [limitNotice, setLimitNotice] = useState<string | null>(null);
  const snapshotCacheRef = useRef<Map<string, Product>>(new Map());
  const noticeTimerRef = useRef<number | null>(null);

  const showLimitNotice = useCallback((message: string) => {
    setLimitNotice(message);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setLimitNotice(null);
    }, 3400);
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  // Persist selected IDs cleanly to localStorage
  useEffect(() => {
    writeStoredCompareIds(selectedIds);
  }, [selectedIds]);

  const comparableCatalog = useMemo(
    () => catalogProducts.filter((p) => isComparableCameraProduct(p)),
    [catalogProducts]
  );

  // Keep snapshot cache fresh with latest live Shopify catalog objects
  useEffect(() => {
    for (const product of comparableCatalog) {
      snapshotCacheRef.current.set(getCompareItemKey(product), product);
    }
  }, [comparableCatalog]);

  const comparedProducts = useMemo(
    () =>
      resolveComparedProducts(
        selectedIds,
        comparableCatalog,
        snapshotCacheRef.current
      ),
    [selectedIds, comparableCatalog]
  );

  const comparedIdSet = useMemo(
    () => new Set(selectedIds),
    [selectedIds]
  );

  const isCompared = useCallback(
    (productId: string) => comparedIdSet.has(productId),
    [comparedIdSet]
  );

  const toggleCompare = useCallback(
    (product: Product) => {
      if (!isComparableCameraProduct(product)) return;
      const key = getCompareItemKey(product);
      snapshotCacheRef.current.set(key, product);
      setSelectedIds((prev) => {
        const result = toggleCompareItemId(prev, key, MAX_COMPARE_ITEMS);
        if (result.maxReached) {
          showLimitNotice(
            `You can compare up to ${MAX_COMPARE_ITEMS} EZVIZ cameras at once. Remove one to add another.`
          );
        } else {
          setLimitNotice(null);
        }
        return result.nextIds;
      });
    },
    [showLimitNotice]
  );

  const addToCompare = useCallback(
    (product: Product) => {
      if (!isComparableCameraProduct(product)) return;
      const key = getCompareItemKey(product);
      snapshotCacheRef.current.set(key, product);
      setSelectedIds((prev) => {
        const result = addCompareItemId(prev, key, MAX_COMPARE_ITEMS);
        if (result.maxReached) {
          showLimitNotice(
            `You can compare up to ${MAX_COMPARE_ITEMS} EZVIZ cameras at once. Remove one to add another.`
          );
        } else {
          setLimitNotice(null);
        }
        return result.nextIds;
      });
    },
    [showLimitNotice]
  );

  const removeFromCompare = useCallback((productId: string) => {
    setLimitNotice(null);
    setSelectedIds((prev) => removeCompareItemId(prev, productId));
  }, []);

  const clearCompare = useCallback(() => {
    setLimitNotice(null);
    setSelectedIds([]);
  }, []);

  const openComparisonModal = useCallback(() => {
    setLimitNotice(null);
    setIsModalOpen(true);
  }, []);

  const closeComparisonModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const dismissLimitNotice = useCallback(() => {
    setLimitNotice(null);
  }, []);

  const value = useMemo<ComparisonContextValue>(
    () => ({
      selectedIds,
      comparedProducts,
      comparableCatalog,
      maxItems: MAX_COMPARE_ITEMS,
      isModalOpen,
      limitNotice,
      isCompared,
      toggleCompare,
      addToCompare,
      removeFromCompare,
      clearCompare,
      openComparisonModal,
      closeComparisonModal,
      dismissLimitNotice,
    }),
    [
      selectedIds,
      comparedProducts,
      comparableCatalog,
      isModalOpen,
      limitNotice,
      isCompared,
      toggleCompare,
      addToCompare,
      removeFromCompare,
      clearCompare,
      openComparisonModal,
      closeComparisonModal,
      dismissLimitNotice,
    ]
  );

  return (
    <ComparisonContext.Provider value={value}>
      {children}
    </ComparisonContext.Provider>
  );
}

export function useComparison(): ComparisonContextValue {
  const ctx = useContext(ComparisonContext);
  if (!ctx) {
    throw new Error('useComparison must be used within a ComparisonProvider');
  }
  return ctx;
}
