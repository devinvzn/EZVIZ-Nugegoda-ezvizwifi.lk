import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  ArrowRight,
  Clock,
  CreditCard,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck,
  Wrench,
} from 'lucide-react';
import {
  CATEGORY_SHOWCASES,
  COMPLETED_INSTALLATIONS,
  CUSTOMER_REVIEWS,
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
  formatLKR,
  generateOrderNumber,
  parseStoreHash,
  PlacedOrder,
  StorePage,
} from './utils/storeLogic';
import { Header } from './components/Header';
import { BrandLogo } from './components/BrandLogo';
import { LogoKitModal } from './components/LogoKitModal';
import { HeroSection } from './components/HeroSection';
import { ProductCard } from './components/ProductCard';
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
  EASE_CINEMATIC,
  ParallaxImageFrame,
  ScrollReveal,
  SpecularGlassCard,
  SPRING_SNAPPY,
  StaggerGroup,
  StaggerItem,
} from './components/MotionPrimitives';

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

export default function App() {
  const initialRoute =
    typeof window !== 'undefined'
      ? parseStoreHash(window.location.hash)
      : { page: 'home' as StorePage, category: 'all' as const };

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
  const [shopifyStatus, setShopifyStatus] = useState<ShopifyStoreStatus>({
    configured: false,
    connected: false,
  });

  useEffect(() => {
    let cancelled = false;
    fetchShopifyProducts().then((res) => {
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
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolledPastHero(window.scrollY > 560);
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
    setActiveProductId(product.id);
    setCurrentPage('product');
    const nextHash = buildStoreHash({ page: 'product', productId: product.id });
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
      catalogProducts.find((p) => p.id === activeProductId) ??
      catalogProducts[0]
    );
  }, [activeProductId, catalogProducts]);

  // Curated top 3 best-sellers for the Home page spotlight
  const featuredBestSellers = useMemo(
    () => catalogProducts.filter((p) => p.isBestSeller).slice(0, 3),
    [catalogProducts]
  );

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

  const overDarkHero = currentPage === 'home' && !scrolledPastHero;

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="relative min-h-screen text-[#0F172A]">
      {/* Subtle GPU-composited ambient light orbs behind glass surfaces */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="ambient-orb-primary absolute -left-24 top-[14%] h-[420px] w-[420px] rounded-full bg-sky-300/22 blur-3xl" />
        <div className="ambient-orb-secondary absolute -right-24 top-[48%] h-[460px] w-[460px] rounded-full bg-blue-300/20 blur-3xl" />
      </div>

      <Header
        currentPage={currentPage}
        cartCount={totals.itemCount}
        overDarkHero={overDarkHero}
        onNavigateHome={navigateHome}
        onNavigateProducts={() => navigateProducts('all')}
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
              onBackToProducts={(category) => navigateProducts(category ?? 'all')}
              onSelectProduct={navigateProduct}
              onAddToCart={addProductToCart}
              onBuyNow={handleBuyNow}
              onWhatsAppOrder={openWhatsAppPreview}
            />
          </motion.div>
        ) : currentPage === 'products' ? (
          <motion.div
            key="products-catalog"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: EASE_CINEMATIC }}
            className="pt-16"
          >
            <ProductsPage
              products={catalogProducts}
              selectedCategory={selectedCategory}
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
            {/* 1. FULL-BLEED CINEMATIC HERO SECTION */}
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

            <div className="mx-auto max-w-[1200px] space-y-16 px-4 py-12 sm:px-6 lg:space-y-24 lg:px-8 lg:py-16">

            {/* 2. PRODUCT CATEGORIES */}
            <section
              id="categories"
              aria-labelledby="categories-heading"
              className="scroll-mt-24"
            >
              <ScrollReveal className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <h2
                    id="categories-heading"
                    className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl"
                  >
                    Product Categories
                  </h2>
                  <p className="mt-1.5 text-sm text-[#475569]">
                    Choose an official EZVIZ camera lineup to open the dedicated
                    Products catalog filtered to your needs.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateProducts('all')}
                  className="group inline-flex items-center gap-1.5 self-start text-sm font-semibold text-[#0F52BA] hover:underline underline-offset-4 sm:self-auto whitespace-nowrap"
                >
                  <span>View all {catalogProducts.length} EZVIZ products</span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </ScrollReveal>

              <StaggerGroup
                stagger={0.07}
                className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5"
              >
                {CATEGORY_SHOWCASES.map((cat) => (
                  <StaggerItem key={cat.id} className="h-full">
                    <SpecularGlassCard
                      liftY={-5}
                      className="glass-card h-full overflow-hidden rounded-2xl transition-shadow duration-300 hover:bg-white/90 hover:shadow-[0_22px_44px_-22px_rgba(15,82,186,0.24)]"
                    >
                      <button
                        type="button"
                        onClick={() => navigateProducts(cat.id)}
                        aria-label={`Open Products page filtered to ${cat.name}`}
                        className="group flex h-full w-full flex-col text-left"
                      >
                        <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_38%,rgba(255,255,255,0.98)_0%,rgba(235,243,253,0.92)_62%,rgba(220,233,249,0.85)_100%)] p-4">
                          <img
                            src={cat.image}
                            alt={cat.name}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            className="h-full w-full object-contain drop-shadow-[0_10px_16px_rgba(15,23,42,0.14)] transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:scale-[1.08]"
                          />
                        </div>
                        <div className="relative z-20 flex flex-1 flex-col p-4">
                          <p className="font-mono text-[11px] font-medium text-[#0F52BA]">
                            {cat.modelCountLabel}
                          </p>
                          <h3 className="mt-1 text-sm font-bold text-[#0F172A] transition-colors group-hover:text-[#0F52BA]">
                            {cat.name}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                            {cat.description}
                          </p>
                          <p className="mt-auto pt-3 font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                            From {formatLKR(cat.startingPrice)}
                          </p>
                        </div>
                      </button>
                    </SpecularGlassCard>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </section>

            {/* 3. FEATURED / BEST-SELLING PRODUCTS */}
            <section
              id="featured"
              aria-labelledby="featured-heading"
              className="scroll-mt-24"
            >
              <ScrollReveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h2
                    id="featured-heading"
                    className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl"
                  >
                    Featured & Best-Selling Products
                  </h2>
                  <p className="mt-1.5 text-sm text-[#475569]">
                    Most-ordered EZVIZ models in Nugegoda and Colombo. Browse our
                    dedicated Products page for all {catalogProducts.length} models,
                    filters, and accessories.
                  </p>
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => navigateProducts('all')}
                  className="glass-primary-btn group inline-flex min-h-[42px] items-center justify-center gap-2 self-start rounded-xl px-5 py-2 text-xs font-semibold text-white transition-all sm:self-auto whitespace-nowrap"
                >
                  <span>Browse All {catalogProducts.length} Products</span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </motion.button>
              </ScrollReveal>

              <StaggerGroup
                testId="home-featured-grid"
                stagger={0.09}
                className="mt-7 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3"
              >
                {featuredBestSellers.map((product) => (
                  <StaggerItem key={product.id} className="h-full">
                    <ProductCard
                      product={product}
                      onInspect={navigateProduct}
                      onQuickAdd={handleQuickAdd}
                      onWhatsAppOrder={openWhatsAppPreview}
                    />
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </section>

            {/* 4. TRUST BADGES / WHY CHOOSE US */}
            <section
              id="why-us"
              aria-labelledby="why-us-heading"
              className="scroll-mt-24"
            >
              <div className="glass-panel rounded-3xl p-6 sm:p-8 lg:p-10">
                <ScrollReveal className="max-w-2xl">
                  <h2
                    id="why-us-heading"
                    className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl"
                  >
                    Why Choose EZVIZ Nugegoda
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    Every camera dispatched from {STORE_INFO.domain} is backed by
                    local Sri Lankan hardware warranty, verified serial
                    registration, and real walk-in technical support in Nugegoda.
                  </p>
                </ScrollReveal>

                <StaggerGroup
                  stagger={0.08}
                  className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
                >
                  <StaggerItem className="h-full">
                    <SpecularGlassCard
                      liftY={-4}
                      className="glass-card group h-full rounded-2xl p-5"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F52BA]/10 text-[#0F52BA] transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#0F52BA] group-hover:text-white">
                        <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <p className="mt-4 text-xs font-semibold text-[#0F52BA] tabular-nums">
                        01. Authentic Hardware
                      </p>
                      <h3 className="mt-1 text-base font-bold text-[#0F172A]">
                        2-Year Local Warranty
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                        100% original sealed EZVIZ stock with direct replacement
                        support at our Mirihana Road showroom.
                      </p>
                    </SpecularGlassCard>
                  </StaggerItem>

                  <StaggerItem className="h-full">
                    <SpecularGlassCard
                      liftY={-4}
                      className="glass-card group h-full rounded-2xl p-5"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F52BA]/10 text-[#0F52BA] transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#0F52BA] group-hover:text-white">
                        <Truck className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <p className="mt-4 text-xs font-semibold text-[#0F52BA] tabular-nums">
                        02. Fast Sri Lanka Delivery
                      </p>
                      <h3 className="mt-1 text-base font-bold text-[#0F172A]">
                        Same-Day Colombo Dispatch
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                        Free Colombo delivery on orders over{' '}
                        {formatLKR(STORE_INFO.freeDeliveryThreshold)} and tracked
                        1–3 day islandwide courier.
                      </p>
                    </SpecularGlassCard>
                  </StaggerItem>

                  <StaggerItem className="h-full">
                    <SpecularGlassCard
                      liftY={-4}
                      className="glass-card group h-full rounded-2xl p-5"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F52BA]/10 text-[#0F52BA] transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#0F52BA] group-hover:text-white">
                        <CreditCard className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <p className="mt-4 text-xs font-semibold text-[#0F52BA] tabular-nums">
                        03. Flexible Ordering
                      </p>
                      <h3 className="mt-1 text-base font-bold text-[#0F172A]">
                        COD, Bank &amp; WhatsApp
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                        Pay Cash on Delivery, transfer to Commercial Bank, or
                        inspect live camera feeds before pickup in Nugegoda.
                      </p>
                    </SpecularGlassCard>
                  </StaggerItem>

                  <StaggerItem className="h-full">
                    <SpecularGlassCard
                      liftY={-4}
                      className="glass-card group h-full rounded-2xl p-5"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F52BA]/10 text-[#0F52BA] transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#0F52BA] group-hover:text-white">
                        <Wrench className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <p className="mt-4 text-xs font-semibold text-[#0F52BA] tabular-nums">
                        04. Clean Setup
                      </p>
                      <h3 className="mt-1 text-base font-bold text-[#0F172A]">
                        Certified Installation
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                        Neat wall mounting, Wi-Fi signal checks, and complimentary
                        phone app pairing across Colombo.
                      </p>
                    </SpecularGlassCard>
                  </StaggerItem>
                </StaggerGroup>

                {/* Nugegoda Showroom & Walk-In Trust Strip */}
                <ScrollReveal
                  delay={0.14}
                  distance={16}
                  className="glass-subtle mt-7 grid grid-cols-1 items-center gap-6 rounded-2xl p-5 lg:grid-cols-12"
                >
                  <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3 lg:col-span-9">
                    <div className="flex items-start gap-2.5">
                      <MapPin
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0F52BA]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-semibold text-[#0F172A]">
                          {STORE_INFO.addressLine1}
                        </p>
                        <p className="text-xs text-[#475569]">
                          {STORE_INFO.addressLine2}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Clock
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0F52BA]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-semibold text-[#0F172A]">
                          {STORE_INFO.hoursWeekday}
                        </p>
                        <p className="text-xs text-[#475569]">
                          Walk-in demo wall &amp; stock pickup
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Phone
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0F52BA]"
                        aria-hidden="true"
                      />
                      <div>
                        <a
                          href={`tel:${STORE_INFO.displayPhone.replace(/\s+/g, '')}`}
                          className="block font-mono text-sm font-semibold text-[#0F172A] tabular-nums hover:text-[#0F52BA] transition-colors"
                        >
                          {STORE_INFO.displayPhone}
                        </a>
                        <a
                          href={`mailto:${STORE_INFO.email}`}
                          className="block text-xs text-[#475569] hover:text-[#0F52BA] transition-colors"
                        >
                          {STORE_INFO.email}
                        </a>
                      </div>
                    </div>
                  </div>

                  <div className="flex lg:col-span-3 lg:justify-end">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      transition={SPRING_SNAPPY}
                      onClick={() =>
                        openWhatsAppPreview(
                          'Book Nugegoda Store Visit or Installation',
                          `Hi ${STORE_INFO.brandName} (${STORE_INFO.domain}), I'd like to visit the Nugegoda shop or book a technician installation.`
                        )
                      }
                      className="glass-whatsapp-btn inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white transition-all lg:w-auto whitespace-nowrap"
                    >
                      <MessageCircle
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Message Shop Desk</span>
                    </motion.button>
                  </div>
                </ScrollReveal>
              </div>
            </section>

            {/* 5. CUSTOMER REVIEWS & COMPLETED INSTALLATIONS */}
            <section
              id="installations"
              aria-labelledby="installations-heading"
              className="scroll-mt-24"
            >
              <ScrollReveal className="max-w-2xl">
                <h2
                  id="installations-heading"
                  className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl"
                >
                  Completed Installations &amp; Customer Reviews
                </h2>
                <p className="mt-1.5 text-sm text-[#475569]">
                  Recent residential and retail EZVIZ Wi-Fi deployments completed
                  by our Nugegoda technicians across Colombo, paired with
                  verified customer feedback.
                </p>
              </ScrollReveal>

              {/* Completed Installations Visual Grid with Scroll-Linked Parallax */}
              <StaggerGroup
                stagger={0.09}
                className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-3"
              >
                {COMPLETED_INSTALLATIONS.map((project) => (
                  <StaggerItem key={project.id} className="h-full">
                    <SpecularGlassCard
                      as="article"
                      liftY={-4}
                      className="glass-card flex h-full flex-col overflow-hidden rounded-2xl"
                    >
                      <ParallaxImageFrame
                        src={project.image}
                        alt={`${project.projectTitle} in ${project.location}`}
                        intensity={14}
                        className="aspect-[4/3] w-full bg-[#E6EDF6]"
                      />
                      <div className="relative z-20 flex flex-1 flex-col p-5">
                        <p className="text-xs font-medium text-[#475569]">
                          <span>{project.propertyType}</span>
                          <span className="mx-1.5" aria-hidden="true">
                            ·
                          </span>
                          <span>{project.location}</span>
                        </p>
                        <h3 className="mt-1.5 text-base font-bold text-[#0F172A]">
                          {project.projectTitle}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                          {project.summary}
                        </p>
                        <p className="mt-auto border-t border-[#0F172A]/8 pt-3.5 font-mono text-[11px] font-semibold text-[#0F52BA]">
                          {project.modelsUsed}
                        </p>
                      </div>
                    </SpecularGlassCard>
                  </StaggerItem>
                ))}
              </StaggerGroup>

              {/* Customer Reviews Grid */}
              <StaggerGroup
                stagger={0.09}
                className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3"
              >
                {CUSTOMER_REVIEWS.map((review) => (
                  <StaggerItem key={review.id} className="h-full">
                    <SpecularGlassCard
                      liftY={-4}
                      className="glass-panel flex h-full flex-col justify-between rounded-2xl p-6"
                    >
                      <figure className="relative z-20 flex h-full flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-mono font-semibold text-[#0F52BA] tabular-nums">
                              Rating {review.rating}
                            </span>
                            <span className="text-[#475569]">
                              {review.productPurchased}
                            </span>
                          </div>
                          <blockquote className="mt-3.5 text-sm leading-relaxed text-[#0F172A]">
                            “{review.quote}”
                          </blockquote>
                        </div>

                        <figcaption className="mt-5 border-t border-[#0F172A]/8 pt-4">
                          <p className="text-sm font-bold text-[#0F172A]">
                            {review.customerName}
                          </p>
                          <p className="mt-0.5 text-xs text-[#475569]">
                            {review.roleLocation}
                          </p>
                        </figcaption>
                      </figure>
                    </SpecularGlassCard>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </section>
          </div>
          </motion.div>
        )}
        </AnimatePresence>
      </main>

      {/* QUIET FOOTER */}
      <footer
        className={`${
          currentPage === 'product' ? 'mt-0' : 'mt-12'
        } border-t border-white/60 bg-[#0F172A]/92 py-10 text-slate-300 backdrop-blur-xl`}
      >
        <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <BrandLogo variant="dark" className="h-9 sm:h-10 w-auto" />
            <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
              <span>{STORE_INFO.addressLine1}</span>
              <span aria-hidden="true">·</span>
              <a
                href={`tel:${STORE_INFO.displayPhone.replace(/\s+/g, '')}`}
                className="font-mono hover:text-white transition-colors"
              >
                {STORE_INFO.displayPhone}
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={`mailto:${STORE_INFO.email}`}
                className="hover:text-white transition-colors"
              >
                {STORE_INFO.email}
              </a>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
            <a
              href="#/"
              onClick={(e) => {
                e.preventDefault();
                navigateHome();
              }}
              className="hover:text-white transition-colors"
            >
              Home
            </a>
            <a
              href="#/products"
              onClick={(e) => {
                e.preventDefault();
                navigateProducts('all');
              }}
              className="hover:text-white transition-colors"
            >
              Products
            </a>
            <a
              href="#why-us"
              onClick={(e) => {
                e.preventDefault();
                navigateHome('why-us');
              }}
              className="hover:text-white transition-colors"
            >
              Why Choose Us
            </a>
            <a
              href="#installations"
              onClick={(e) => {
                e.preventDefault();
                navigateHome('installations');
              }}
              className="hover:text-white transition-colors"
            >
              Installations
            </a>
            <button
              type="button"
              onClick={() => setLogoKitOpen(true)}
              className="font-medium text-[#7DD3FC] hover:text-white hover:underline underline-offset-4 transition-colors"
            >
              Brand Logo Kit
            </button>
            <span>
              © {new Date().getFullYear()} {STORE_INFO.brandName}
            </span>
          </div>
        </div>
      </footer>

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
