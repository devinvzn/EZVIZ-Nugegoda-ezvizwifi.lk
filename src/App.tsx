import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  Product,
  ProductCategory,
  PRODUCTS,
  STORE_INFO,
} from './data/products';
import {
  buildStoreHash,
  calculateCartTotals,
  CartItem,
  CheckoutFormValues,
  DeliveryZone,
  generateOrderNumber,
  parseStoreHash,
  PlacedOrder,
  StorePage,
} from './utils/storeLogic';
import { Header } from './components/Header';
import { LogoKitModal } from './components/LogoKitModal';
import { HeroSection } from './components/HeroSection';
import { AdvantagesCarouselSection } from './components/landing/AdvantagesCarouselSection';
import { CustomerReviewsSection } from './components/landing/CustomerReviewsSection';
import { ProductSpotlightBanner } from './components/landing/ProductSpotlightBanner';
import { InteractiveFeaturesSection } from './components/landing/InteractiveFeaturesSection';
import { LuxuryHorizonFooter } from './components/landing/LuxuryHorizonFooter';
import { ProductsPage } from './components/ProductsPage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { CartCheckoutDrawer, DrawerStep } from './components/CartCheckoutDrawer';
import { WhatsAppPreviewModal } from './components/WhatsAppPreviewModal';
import {
  mergeCatalogWithShopify,
  ShopifyStoreStatus,
} from './shopify/shopifyUtils';
import { fetchShopifyProducts } from './utils/shopifyClient';
import {
  findProductByHandleOrId,
  getProductHandle,
} from './utils/pdpLogic';
import { EASE_CINEMATIC, SPRING_SNAPPY } from './components/MotionPrimitives';

const CART_STORAGE_KEY = 'ezviz_nugegoda_cart_v1';
const ORDERS_STORAGE_KEY = 'ezviz_nugegoda_orders_v1';

function loadStoredJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function resolveInitialRoute() {
  if (typeof window === 'undefined') {
    return { page: 'home' as StorePage, category: 'all' as const };
  }
  if (window.location.hash) {
    return parseStoreHash(window.location.hash);
  }
  const path = window.location.pathname.replace(/\/+$/, '');
  const lowerPath = path.toLowerCase();
  if (
    lowerPath === '/products' ||
    lowerPath === '/shop' ||
    /^\/products?\/[^/]+$/i.test(path)
  ) {
    return parseStoreHash(`#${path}${window.location.search || ''}`);
  }
  return parseStoreHash('');
}

export default function App() {
  const initialRoute = resolveInitialRoute();

  const [currentPage, setCurrentPage] = useState<StorePage>(initialRoute.page);
  const [selectedCategory, setSelectedCategory] = useState<
    'all' | ProductCategory
  >(initialRoute.category);
  const [activeProductId, setActiveProductId] = useState<string | null>(
    initialRoute.productId ?? null
  );

  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    loadStoredJson<CartItem[]>(CART_STORAGE_KEY, [])
  );
  const [orderHistory, setOrderHistory] = useState<PlacedOrder[]>(() =>
    loadStoredJson<PlacedOrder[]>(ORDERS_STORAGE_KEY, [])
  );
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>('colombo');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerStep, setDrawerStep] = useState<DrawerStep>('cart');
  const [lastConfirmedOrder, setLastConfirmedOrder] =
    useState<PlacedOrder | null>(null);

  const [waPreview, setWaPreview] = useState<{
    open: boolean;
    title: string;
    message: string;
  }>({ open: false, title: '', message: '' });

  const [logoKitOpen, setLogoKitOpen] = useState(false);
  const [cartNotice, setCartNotice] = useState<string | null>(null);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [catalogProducts, setCatalogProducts] = useState<Product[]>(PRODUCTS);
  const [isCatalogLoading, setIsCatalogLoading] = useState(true);
  const [shopifyStatus, setShopifyStatus] = useState<ShopifyStoreStatus>({
    configured: false,
    connected: false,
  });

  useEffect(() => {
    let cancelled = false;
    fetchShopifyProducts()
      .then((res) => {
        if (cancelled) return;
        if (res.connected && res.products.length > 0) {
          const merged = mergeCatalogWithShopify(PRODUCTS, res.products);
          setCatalogProducts(merged.products);
          setShopifyStatus({
            configured: res.configured,
            connected: res.connected,
            storeDomain: res.storeDomain,
            shopName: res.shopName,
            currencyCode: res.currencyCode,
            shopUrl: res.shopUrl,
            matchedCount: merged.matchedCount,
            shopifyProductCount: res.products.length,
          });
        } else {
          setShopifyStatus({
            configured: res.configured,
            connected: res.connected,
            storeDomain: res.storeDomain,
            shopName: res.shopName,
            currencyCode: res.currencyCode,
            shopUrl: res.shopUrl,
            error: res.error,
          });
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsCatalogLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolledPastHero(window.scrollY > 60);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const next = parseStoreHash(window.location.hash);
      setCurrentPage(next.page);
      if (next.page === 'product') {
        setActiveProductId(next.productId ?? PRODUCTS[0].id);
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else if (next.page === 'products') {
        setSelectedCategory(next.category);
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else if (next.section) {
        window.setTimeout(() => {
          document
            .getElementById(next.section!)
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 40);
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        ORDERS_STORAGE_KEY,
        JSON.stringify(orderHistory)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [orderHistory]);

  const navigateHome = useCallback((section?: string) => {
    setCurrentPage('home');
    const nextHash = buildStoreHash({ page: 'home', section });
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    if (section) {
      window.setTimeout(() => {
        document
          .getElementById(section)
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const navigateProducts = useCallback(
    (category: 'all' | ProductCategory = 'all') => {
      setSelectedCategory(category);
      setCurrentPage('products');
      const nextHash = buildStoreHash({ page: 'products', category });
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    []
  );

  const navigateProduct = useCallback((product: Product) => {
    const handle = getProductHandle(product);
    setActiveProductId(handle);
    setCurrentPage('product');
    const nextHash = buildStoreHash({ page: 'product', productId: handle });
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleProductsCategoryChange = useCallback(
    (category: 'all' | ProductCategory) => {
      setSelectedCategory(category);
      const nextHash = buildStoreHash({ page: 'products', category });
      if (window.location.hash !== nextHash) {
        window.history.replaceState(null, '', nextHash);
      }
    },
    []
  );

  const activeProduct = useMemo(() => {
    if (!activeProductId) return catalogProducts[0];
    return (
      findProductByHandleOrId(catalogProducts, activeProductId) ??
      catalogProducts[0]
    );
  }, [activeProductId, catalogProducts]);

  const totals = useMemo(
    () => calculateCartTotals(cartItems, deliveryZone),
    [cartItems, deliveryZone]
  );

  const triggerCartNotice = (message: string) => {
    setCartNotice(message);
    window.setTimeout(() => {
      setCartNotice((current) => (current === message ? null : current));
    }, 3200);
  };

  const addProductToCart = (params: {
    product: Product;
    variantId: string;
    includeInstallation: boolean;
    quantity: number;
  }) => {
    if (!params.product.inStock || params.product.basePrice <= 0) {
      return;
    }
    const variant =
      params.product.variants.find((v) => v.id === params.variantId) ??
      params.product.variants[0];
    const installKey = params.includeInstallation
      ? 'with-install'
      : 'no-install';
    const itemKey = `${params.product.id}::${variant.id}::${installKey}`;

    setCartItems((prev) => {
      const existing = prev.find((i) => i.key === itemKey);
      if (existing) {
        return prev.map((i) =>
          i.key === itemKey
            ? { ...i, quantity: Math.min(20, i.quantity + params.quantity) }
            : i
        );
      }
      const nextItem: CartItem = {
        key: itemKey,
        productId: params.product.id,
        sku: params.product.sku,
        name: params.product.name,
        variantId: variant.id,
        variantLabel: variant.label,
        shopifyVariantId: variant.shopifyVariantId,
        unitBasePrice: params.product.basePrice,
        variantDelta: variant.priceDelta,
        includeInstallation: params.includeInstallation,
        installationFeePerUnit: STORE_INFO.standardInstallFeePerUnit,
        quantity: params.quantity,
        image: params.product.image,
      };
      return [...prev, nextItem];
    });

    triggerCartNotice(`Added ${params.product.name} (${variant.label}) to cart`);
  };

  const handleBuyNow = (params: {
    product: Product;
    variantId: string;
    includeInstallation: boolean;
    quantity: number;
  }) => {
    addProductToCart(params);
    setDrawerStep('checkout');
    setDrawerOpen(true);
  };

  const handleQuickAdd = (product: Product) => {
    addProductToCart({
      product,
      variantId: product.variants[0].id,
      includeInstallation: false,
      quantity: 1,
    });
  };

  const updateCartQuantity = (key: string, nextQty: number) => {
    if (nextQty <= 0) {
      setCartItems((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, quantity: Math.min(20, nextQty) } : item
      )
    );
  };

  const removeCartItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handlePlaceOrder = (form: CheckoutFormValues): PlacedOrder => {
    const orderTotals = calculateCartTotals(cartItems, form.deliveryZone);
    const orderNumber = generateOrderNumber(orderHistory.length);
    const placed: PlacedOrder = {
      orderNumber,
      createdAtIso: new Date().toISOString(),
      customer: { ...form },
      items: [...cartItems],
      totals: orderTotals,
    };
    setOrderHistory((prev) => [placed, ...prev]);
    setLastConfirmedOrder(placed);
    setCartItems([]);
    setDrawerStep('confirmed');
    return placed;
  };

  const openWhatsAppPreview = (title: string, message: string) => {
    setWaPreview({ open: true, title, message });
  };

  const isDarkPage =
    currentPage === 'home' ||
    currentPage === 'products' ||
    currentPage === 'product';

  return (
    <MotionConfig reducedMotion="user">
      <div
        id="top"
        className={`relative min-h-screen ${
          isDarkPage ? 'bg-[#05080F] text-white' : 'text-[#0F172A]'
        }`}
      >
      {/* Subtle GPU-composited ambient light orbs behind glass surfaces on light pages */}
      {!isDarkPage ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          <div className="ambient-orb-primary absolute -left-24 top-[14%] h-[420px] w-[420px] rounded-full bg-sky-300/22 blur-3xl" />
          <div className="ambient-orb-secondary absolute -right-24 top-[48%] h-[460px] w-[460px] rounded-full bg-blue-300/20 blur-3xl" />
        </div>
      ) : null}

      <Header
        currentPage={currentPage}
        cartCount={totals.itemCount}
        overDarkHero={isDarkPage}
        scrolledOnDark={isDarkPage && scrolledPastHero}
        onNavigateHome={navigateHome}
        onNavigateProducts={() => navigateProducts('all')}
        onNavigateCameras={() => navigateProducts('outdoor-ptz')}
        onOpenContact={() =>
          openWhatsAppPreview(
            'Contact EZVIZ Nugegoda Sales Desk',
            `Hi ${STORE_INFO.brandName} (${STORE_INFO.domain}), I would like help choosing an EZVIZ Wi-Fi security camera.`
          )
        }
        onOpenCart={() => {
          setDrawerStep('cart');
          setDrawerOpen(true);
        }}
      />

      {/* Animated Liquid Glass cart feedback toast */}
      <AnimatePresence>
        {cartNotice ? (
          <motion.div
            key={cartNotice}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={SPRING_SNAPPY}
            className="fixed bottom-5 right-5 z-40 flex items-center gap-4 rounded-2xl border border-white/25 bg-[#0F172A]/90 px-5 py-3.5 text-sm text-white shadow-2xl backdrop-blur-xl"
          >
            <span>{cartNotice}</span>
            <button
              type="button"
              onClick={() => {
                setCartNotice(null);
                setDrawerStep('cart');
                setDrawerOpen(true);
              }}
              className="font-semibold text-[#93C5FD] underline underline-offset-4 hover:text-white whitespace-nowrap"
            >
              View Cart
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <main>
        <AnimatePresence mode="wait">
        {currentPage === 'product' ? (
          <motion.div
            key={`product-${activeProduct.id}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: EASE_CINEMATIC }}
          >
            <ProductDetailPage
              product={activeProduct}
              allProducts={catalogProducts}
              shopifyStatus={shopifyStatus}
              onBackHome={() => navigateHome()}
              onBackToProducts={(category) => navigateProducts(category ?? 'all')}
              onSelectProduct={navigateProduct}
              onAddToCart={addProductToCart}
              onQuickAdd={handleQuickAdd}
              onBuyNow={handleBuyNow}
              onWhatsAppOrder={openWhatsAppPreview}
            />
          </motion.div>
        ) : currentPage === 'products' ? (
          <motion.div
            key="products-catalog"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: EASE_CINEMATIC }}
          >
            <ProductsPage
              products={catalogProducts}
              selectedCategory={selectedCategory}
              isLoading={isCatalogLoading}
              onSelectCategory={handleProductsCategoryChange}
              onBackHome={() => navigateHome()}
              onInspectProduct={navigateProduct}
              onQuickAdd={handleQuickAdd}
              onWhatsAppOrder={openWhatsAppPreview}
            />
          </motion.div>
        ) : (
          <motion.div
            key="home-storefront"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.26, ease: EASE_CINEMATIC }}
          >
            {/* 1. FULL-BLEED LUXURY DARK HERO SECTION */}
            <HeroSection
              onExploreProducts={() => navigateProducts('all')}
              onWhatsAppInquiry={() =>
                openWhatsAppPreview(
                  'WhatsApp Sales Inquiry',
                  `Hi ${STORE_INFO.brandName} (${STORE_INFO.domain}), I would like a recommendation for original EZVIZ cameras.`
                )
              }
              onInspectProduct={navigateProduct}
              onQuickAdd={handleQuickAdd}
            />

            {/* 2. ADVANTAGES / FEATURE SHOWCASE CAROUSEL */}
            <AdvantagesCarouselSection
              products={catalogProducts}
              onInspectProduct={navigateProduct}
            />

            {/* 3. CUSTOMER REVIEWS SECTION ("Buyers On Our Products") */}
            <CustomerReviewsSection />

            {/* 4. FULL-WIDTH PRODUCT SPOTLIGHT BANNER */}
            <ProductSpotlightBanner
              products={catalogProducts}
              onInspectProduct={navigateProduct}
            />

            {/* 5. INTERACTIVE FEATURES SECTION */}
            <InteractiveFeaturesSection
              products={catalogProducts}
              onInspectProduct={navigateProduct}
            />
          </motion.div>
        )}
        </AnimatePresence>
      </main>

      {/* 6. LUXURY HORIZON FOOTER */}
      <LuxuryHorizonFooter
        onNavigateHome={navigateHome}
        onNavigateProducts={navigateProducts}
        onOpenContact={() =>
          openWhatsAppPreview(
            'Contact EZVIZ Nugegoda Sales Desk',
            `Hi ${STORE_INFO.brandName} (${STORE_INFO.domain}), I would like help choosing an EZVIZ Wi-Fi security camera.`
          )
        }
        onOpenLogoKit={() => setLogoKitOpen(true)}
      />

      {/* Brand Logo Kit Preview & Download Modal */}
      <LogoKitModal open={logoKitOpen} onClose={() => setLogoKitOpen(false)} />

      {/* Slide-Over Cart & Full Checkout Drawer */}
      <CartCheckoutDrawer
        open={drawerOpen}
        step={drawerStep}
        onStepChange={setDrawerStep}
        onClose={() => setDrawerOpen(false)}
        items={cartItems}
        deliveryZone={deliveryZone}
        onDeliveryZoneChange={setDeliveryZone}
        onUpdateQty={updateCartQuantity}
        onRemoveItem={removeCartItem}
        onPlaceOrder={handlePlaceOrder}
        lastConfirmedOrder={lastConfirmedOrder}
        orderHistory={orderHistory}
        shopifyStatus={shopifyStatus}
        onQuickWhatsAppCart={(message) =>
          openWhatsAppPreview('Quick Order Full Cart on WhatsApp', message)
        }
      />

      {/* WhatsApp Order Preview Modal */}
      <WhatsAppPreviewModal
        open={waPreview.open}
        title={waPreview.title}
        message={waPreview.message}
        onClose={() => setWaPreview((prev) => ({ ...prev, open: false }))}
      />
      </div>
    </MotionConfig>
  );
}
