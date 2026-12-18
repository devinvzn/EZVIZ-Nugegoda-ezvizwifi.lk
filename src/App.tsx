import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { motion, MotionConfig } from 'motion/react';
import { Loader2 } from 'lucide-react';
import {
  Product,
  ProductCategory,
  STORE_INFO,
} from './data/products';
import {
  buildStorePath,
  parseStoreLocation,
  scrollToTopInstant,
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
// Secondary informational routes stay lazy-loaded (code-split), while primary
// shopping routes (ProductsPage & ProductDetailPage) mount eagerly with zero Suspense delay.
const AboutPage = lazy(() =>
  import('./components/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./components/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const LegalPolicyPage = lazy(() =>
  import('./components/LegalPolicyPage').then((m) => ({
    default: m.LegalPolicyPage,
  }))
);
import { CartDrawer } from './components/CartDrawer';
import { ComparisonDockBar } from './components/ComparisonDockBar';
import { ProductComparisonModal } from './components/ProductComparisonModal';
import { WhatsAppPreviewModal } from './components/WhatsAppPreviewModal';
import { isLegalPolicyPage, LegalPolicyPageId } from './data/legalPolicies';
import { CartProvider, useCart } from './context/CartContext';
import { ComparisonProvider } from './context/ComparisonContext';
import {
  DEFAULT_SHOPIFY_STORE_DOMAIN,
  ShopifyStoreStatus,
} from './shopify/shopifyUtils';
import { fetchShopifyProducts } from './utils/shopifyClient';
import {
  findProductByHandleOrId,
  getProductHandle,
} from './utils/pdpLogic';
import { useSeoMetadata } from './utils/useSeoMetadata';
import { EASE_CINEMATIC } from './components/MotionPrimitives';
import {
  ENABLE_CHRISTMAS_SALE,
  ENABLE_CHRISTMAS_SNOW,
} from './config/seasonal';
import { SnowfallEffect } from './components/SnowfallEffect';
import { trackMetaPageView } from './utils/metaPixel';

function RouteLoadingFallback({ page }: { page?: StorePage }) {
  if (page === 'products') {
    return (
      <section
        data-testid="route-products-skeleton"
        aria-busy="true"
        aria-label="Loading products"
        className="relative min-h-screen w-full bg-[#05080F] px-4 pb-24 pt-28 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-[1240px]">
          <div className="luxury-glass-shimmer h-14 w-full rounded-[24px] border border-white/[0.08] bg-[#0A1120]/75" />
          <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={`route-card-skeleton-${idx}`}
                className="luxury-glass-shimmer h-[370px] rounded-[24px] border border-white/[0.08] bg-[#0A1120]/75"
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (page === 'product') {
    return (
      <section
        data-testid="route-pdp-skeleton"
        aria-busy="true"
        aria-label="Loading product details"
        className="relative min-h-screen w-full bg-[#05080F] px-4 pb-24 pt-28 sm:px-6 lg:px-8"
      >
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="luxury-glass-shimmer aspect-[4/3] rounded-[28px] border border-white/[0.08] bg-[#0A1120]/75 lg:col-span-7" />
          <div className="luxury-glass-shimmer min-h-[420px] rounded-[28px] border border-white/[0.08] bg-[#0A1120]/75 lg:col-span-5" />
        </div>
      </section>
    );
  }

  return (
    <div className="flex min-h-[70vh] w-full items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-cyan-300" aria-hidden="true" />
    </div>
  );
}

function resolveRouteFromLocation() {
  if (typeof window === 'undefined') {
    return { page: 'home' as StorePage, category: 'all' as const };
  }
  return parseStoreLocation(
    window.location.pathname,
    window.location.search,
    window.location.hash
  );
}

interface StorefrontShellProps {
  catalogProducts: Product[];
  isCatalogLoading: boolean;
  shopifyStatus: ShopifyStoreStatus;
  onEnsureCatalog: () => void;
  onRetrySync: () => void;
}

function StorefrontShell({
  catalogProducts,
  isCatalogLoading,
  shopifyStatus,
  onEnsureCatalog,
  onRetrySync,
}: StorefrontShellProps) {
  const initialRoute = resolveRouteFromLocation();
  const { totalQuantity, openCart, addItem } = useCart();

  const [currentPage, setCurrentPage] = useState<StorePage>(initialRoute.page);
  const [selectedCategory, setSelectedCategory] = useState<
    'all' | ProductCategory
  >(initialRoute.category);
  const [activeProductId, setActiveProductId] = useState<string | null>(
    initialRoute.productId ?? null
  );

  const [waPreview, setWaPreview] = useState<{
    open: boolean;
    title: string;
    message: string;
  }>({ open: false, title: '', message: '' });

  const [logoKitOpen, setLogoKitOpen] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolledPastHero((prev) => {
        const next = window.scrollY > 60;
        return prev === next ? prev : next;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Prevent browser scroll restoration from jumping routes mid-page
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  // Automatically upgrade any legacy #/... bookmarked URLs to clean URLs on load
  useEffect(() => {
    if (window.location.hash.startsWith('#/')) {
      const upgradedPath = buildStorePath(resolveRouteFromLocation());
      window.history.replaceState(null, '', upgradedPath);
    }
  }, []);

  useEffect(() => {
    const syncRouteFromBrowser = () => {
      const next = resolveRouteFromLocation();
      setCurrentPage(next.page);
      if (isLegalPolicyPage(next.page) || next.page === 'about') {
        scrollToTopInstant();
      } else if (next.page === 'contact') {
        if (next.section) {
          window.setTimeout(() => {
            document
              .getElementById(next.section!)
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 80);
        } else {
          scrollToTopInstant();
        }
      } else if (next.page === 'product') {
        setActiveProductId(next.productId ?? null);
        scrollToTopInstant();
      } else if (next.page === 'products') {
        setSelectedCategory(next.category);
        scrollToTopInstant();
      } else if (next.section) {
        window.setTimeout(() => {
          document
            .getElementById(next.section!)
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 40);
      } else {
        scrollToTopInstant();
      }
    };

    window.addEventListener('hashchange', syncRouteFromBrowser);
    window.addEventListener('popstate', syncRouteFromBrowser);
    return () => {
      window.removeEventListener('hashchange', syncRouteFromBrowser);
      window.removeEventListener('popstate', syncRouteFromBrowser);
    };
  }, []);

  // Always snap to the top synchronously before paint on page/category/product route transitions
  useLayoutEffect(() => {
    if (
      currentPage === 'products' ||
      currentPage === 'product' ||
      currentPage === 'about' ||
      isLegalPolicyPage(currentPage)
    ) {
      scrollToTopInstant();
    }
  }, [currentPage, selectedCategory, activeProductId]);

  const pushCleanRoute = useCallback((nextUrl: string) => {
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (currentUrl !== nextUrl) {
      window.history.pushState(null, '', nextUrl);
    }
  }, []);

  const navigateHome = useCallback(
    (section?: string) => {
      setCurrentPage('home');
      pushCleanRoute(buildStorePath({ page: 'home', section }));
      if (section) {
        window.setTimeout(() => {
          document
            .getElementById(section)
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 40);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [pushCleanRoute]
  );

  const navigateAbout = useCallback(() => {
    setCurrentPage('about');
    pushCleanRoute(buildStorePath({ page: 'about' }));
    scrollToTopInstant();
  }, [pushCleanRoute]);

  const navigateContact = useCallback(
    (section?: string) => {
      setCurrentPage('contact');
      pushCleanRoute(buildStorePath({ page: 'contact', section }));
      if (section) {
        window.setTimeout(() => {
          document
            .getElementById(section)
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 90);
      } else {
        scrollToTopInstant();
      }
    },
    [pushCleanRoute]
  );

  const navigatePolicy = useCallback(
    (policy: LegalPolicyPageId) => {
      setCurrentPage(policy);
      pushCleanRoute(buildStorePath({ page: policy }));
      scrollToTopInstant();
    },
    [pushCleanRoute]
  );

  const navigateProducts = useCallback(
    (category: 'all' | ProductCategory = 'all') => {
      setSelectedCategory(category);
      setCurrentPage('products');
      pushCleanRoute(buildStorePath({ page: 'products', category }));
      scrollToTopInstant();
    },
    [pushCleanRoute]
  );

  const navigateProduct = useCallback(
    (product: Product) => {
      const handle = getProductHandle(product);
      setActiveProductId(handle);
      setCurrentPage('product');
      pushCleanRoute(buildStorePath({ page: 'product', productId: handle }));
      scrollToTopInstant();
    },
    [pushCleanRoute]
  );

  const navigateProductByHandleOrId = useCallback(
    (handleOrId: string) => {
      const matched = findProductByHandleOrId(catalogProducts, handleOrId);
      if (matched) {
        navigateProduct(matched);
      } else {
        navigateProducts('all');
      }
    },
    [catalogProducts, navigateProduct, navigateProducts]
  );

  const handleProductsCategoryChange = useCallback(
    (category: 'all' | ProductCategory) => {
      setSelectedCategory(category);
      const nextUrl = buildStorePath({ page: 'products', category });
      const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (currentUrl !== nextUrl) {
        window.history.replaceState(null, '', nextUrl);
      }
    },
    []
  );

  const activeProduct = useMemo<Product | null>(() => {
    if (catalogProducts.length === 0) return null;
    if (!activeProductId) return catalogProducts[0] ?? null;
    return (
      findProductByHandleOrId(catalogProducts, activeProductId) ?? null
    );
  }, [activeProductId, catalogProducts]);

  const handleAddToCart = useCallback(
    (params: {
      product: Product;
      variantId: string;
      shopifyVariantId?: string;
      includeInstallation: boolean;
      quantity: number;
    }) => {
      void addItem({
        product: params.product,
        variantId: params.variantId,
        shopifyVariantId: params.shopifyVariantId,
        quantity: params.quantity,
        openDrawer: true,
      });
    },
    [addItem]
  );

  const handleQuickAdd = useCallback(
    (product: Product) => {
      const firstVariant =
        product.variants.find((v) => v.availableForSale !== false) ??
        product.variants[0];
      void addItem({
        product,
        variantId: firstVariant?.id,
        shopifyVariantId: firstVariant?.shopifyVariantId,
        quantity: 1,
        openDrawer: true,
      });
    },
    [addItem]
  );

  const handleBuyNow = useCallback(
    (params: {
      product: Product;
      variantId: string;
      shopifyVariantId?: string;
      includeInstallation: boolean;
      quantity: number;
    }) => {
      void addItem({
        product: params.product,
        variantId: params.variantId,
        shopifyVariantId: params.shopifyVariantId,
        quantity: params.quantity,
        openDrawer: true,
      });
    },
    [addItem]
  );

  const openWhatsAppPreview = (title: string, message: string) => {
    setWaPreview({ open: true, title, message });
  };

  useSeoMetadata({ page: currentPage }, currentPage !== 'product');

  // Fire Meta Pixel PageView on SPA route transitions (initial load already fired in index.html)
  const hasMountedRouteRef = useRef(false);
  useEffect(() => {
    if (!hasMountedRouteRef.current) {
      hasMountedRouteRef.current = true;
      return;
    }
    trackMetaPageView();
  }, [currentPage, selectedCategory, activeProductId]);

  const isDarkPage =
    currentPage === 'home' ||
    currentPage === 'about' ||
    currentPage === 'contact' ||
    currentPage === 'products' ||
    currentPage === 'product' ||
    isLegalPolicyPage(currentPage);

  return (
    <div
      id="top"
      className={`relative min-h-screen ${
        isDarkPage ? 'bg-[#05080F] text-white' : 'text-[#0F172A]'
      }`}
    >
      <Header
        currentPage={currentPage}
        selectedCategory={selectedCategory}
        products={catalogProducts}
        cartCount={totalQuantity}
        overDarkHero={isDarkPage}
        scrolledOnDark={isDarkPage && scrolledPastHero}
        onNavigateHome={navigateHome}
        onNavigateAbout={navigateAbout}
        onNavigateSupport={() => navigateContact('contact-faq')}
        onNavigateProducts={(cat) => navigateProducts(cat ?? 'all')}
        onInspectProduct={navigateProduct}
        onOpenContact={() => navigateContact()}
        onOpenCart={openCart}
      />

      <main
        className={`${
          ENABLE_CHRISTMAS_SALE ? 'pt-9 ' : ''
        }[overflow-anchor:none]`}
      >
        {/* Keep home-storefront mounted in the live document so third-party Shadow DOM widgets
            (Elfsight Google Reviews) never detach (styled-components Error #17) or lose CSSOM styles */}
        <div
          key="home-storefront"
          hidden={currentPage !== 'home'}
          aria-hidden={currentPage !== 'home'}
          className={currentPage === 'home' ? 'block' : 'hidden'}
        >
          {/* 1. FULL-BLEED LUXURY DARK HERO SECTION */}
          <HeroSection
            products={catalogProducts}
            isLoading={isCatalogLoading}
            isActive={currentPage === 'home'}
            onExploreProducts={() => navigateProducts('all')}
            onWhatsAppInquiry={() =>
              openWhatsAppPreview(
                'WhatsApp Sales Inquiry',
                `Hi ${STORE_INFO.brandName} (${STORE_INFO.domain}), I would like a recommendation for original EZVIZ cameras.`
              )
            }
            onInspectProduct={navigateProduct}
            onNavigateToHandle={navigateProductByHandleOrId}
            onQuickAdd={handleQuickAdd}
          />

          {/* 2. ADVANTAGES / FEATURE SHOWCASE CAROUSEL */}
          <AdvantagesCarouselSection
            products={catalogProducts}
            onInspectProduct={navigateProduct}
            onExploreProducts={(cat) => navigateProducts(cat ?? 'all')}
          />

          {/* 3. CUSTOMER REVIEWS SECTION ("Buyers On Our Products") */}
          <CustomerReviewsSection />

          {/* 4. FULL-WIDTH PRODUCT SPOTLIGHT BANNER */}
          <ProductSpotlightBanner
            products={catalogProducts}
            onInspectProduct={navigateProduct}
            onExploreProducts={(cat) => navigateProducts(cat ?? 'all')}
          />

          {/* 5. INTERACTIVE FEATURES SECTION */}
          <InteractiveFeaturesSection
            products={catalogProducts}
            onInspectProduct={navigateProduct}
            onExploreProducts={(cat) => navigateProducts(cat ?? 'all')}
          />
        </div>

        {currentPage === 'product' ? (
          <div key={`product-${activeProductId ?? activeProduct?.id ?? 'loading'}`}>
            <ProductDetailPage
              product={activeProduct}
              productHandle={activeProductId ?? undefined}
              isCatalogLoading={isCatalogLoading}
              allProducts={catalogProducts}
              shopifyStatus={shopifyStatus}
              onBackHome={() => navigateHome()}
              onBackToProducts={(category) =>
                navigateProducts(category ?? 'all')
              }
              onSelectProduct={navigateProduct}
              onAddToCart={handleAddToCart}
              onQuickAdd={handleQuickAdd}
              onBuyNow={handleBuyNow}
              onWhatsAppOrder={openWhatsAppPreview}
            />
          </div>
        ) : currentPage === 'products' ? (
          <div key="products-catalog">
            <ProductsPage
              products={catalogProducts}
              selectedCategory={selectedCategory}
              isLoading={isCatalogLoading}
              shopifyStatus={shopifyStatus}
              onEnsureCatalog={onEnsureCatalog}
              onRetrySync={onRetrySync}
              onSelectCategory={handleProductsCategoryChange}
              onBackHome={() => navigateHome()}
              onInspectProduct={navigateProduct}
              onQuickAdd={handleQuickAdd}
              onWhatsAppOrder={openWhatsAppPreview}
            />
          </div>
        ) : (
          <Suspense fallback={<RouteLoadingFallback page={currentPage} />}>
            {currentPage === 'contact' ? (
              <motion.div
                key="contact-page"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: EASE_CINEMATIC }}
              >
                <ContactPage onOpenWhatsApp={openWhatsAppPreview} />
              </motion.div>
            ) : currentPage === 'about' ? (
              <motion.div
                key="about-page"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: EASE_CINEMATIC }}
              >
                <AboutPage onExploreCameras={() => navigateProducts('all')} />
              </motion.div>
            ) : isLegalPolicyPage(currentPage) ? (
              <motion.div
                key={`policy-${currentPage}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: EASE_CINEMATIC }}
              >
                <LegalPolicyPage
                  policyId={currentPage}
                  onNavigatePolicy={navigatePolicy}
                  onNavigateHome={() => navigateHome()}
                  onOpenWhatsApp={openWhatsAppPreview}
                />
              </motion.div>
            ) : null}
          </Suspense>
        )}
      </main>

      {/* 6. LUXURY HORIZON FOOTER */}
      <LuxuryHorizonFooter
        onNavigateHome={navigateHome}
        onNavigateProducts={navigateProducts}
        onNavigatePolicy={navigatePolicy}
        onOpenContact={() =>
          openWhatsAppPreview(
            'Contact EZVIZWIFI Nugegoda Sales Desk',
            `Hi ${STORE_INFO.brandName} (${STORE_INFO.domain}), I would like help choosing an EZVIZ Wi-Fi security camera.`
          )
        }
        onOpenLogoKit={() => setLogoKitOpen(true)}
      />

      {/* Subtle Luxury Christmas Snowfall Overlay (toggle via ENABLE_CHRISTMAS_SNOW in src/config/seasonal.ts) */}
      {ENABLE_CHRISTMAS_SNOW ? (
        <SnowfallEffect enabled={ENABLE_CHRISTMAS_SNOW} />
      ) : null}

      {/* Brand Logo Kit Preview & Download Modal */}
      <LogoKitModal open={logoKitOpen} onClose={() => setLogoKitOpen(false)} />

      {/* Luxury Dark-Mode Slide-Over Shopify Cart Drawer */}
      <CartDrawer
        onNavigateToProduct={navigateProductByHandleOrId}
        onExploreCameras={() => navigateProducts('all')}
        onWhatsAppCheckout={(message) =>
          openWhatsAppPreview('Complete Cart Order on WhatsApp', message)
        }
      />

      {/* Floating EZVIZ Camera Comparison Dock & Side-by-Side Modal */}
      <ComparisonDockBar />
      <ProductComparisonModal
        onInspectProduct={navigateProduct}
        onQuickAdd={handleQuickAdd}
        onBrowseCameras={() => navigateProducts('all')}
      />

      {/* WhatsApp Order Preview Modal */}
      <WhatsAppPreviewModal
        open={waPreview.open}
        title={waPreview.title}
        message={waPreview.message}
        onClose={() => setWaPreview((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}

export default function App() {
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [isCatalogLoading, setIsCatalogLoading] = useState(true);
  const [shopifyStatus, setShopifyStatus] = useState<ShopifyStoreStatus>({
    configured: false,
    connected: false,
    storeDomain: DEFAULT_SHOPIFY_STORE_DOMAIN,
  });

  const inFlightCatalogRef = useRef(false);
  const catalogRequestIdRef = useRef(0);

  const loadShopifyCatalog = useCallback(() => {
    const requestId = ++catalogRequestIdRef.current;
    inFlightCatalogRef.current = true;
    setIsCatalogLoading(true);
    let cancelled = false;
    fetchShopifyProducts()
      .then((res) => {
        if (cancelled || requestId !== catalogRequestIdRef.current) return;
        if (res.connected) {
          setCatalogProducts(res.products);
          setShopifyStatus({
            configured: res.configured,
            connected: true,
            storeDomain: res.storeDomain ?? DEFAULT_SHOPIFY_STORE_DOMAIN,
            apiVersion: res.apiVersion,
            shopName: res.shopName,
            currencyCode: res.currencyCode ?? 'LKR',
            shopUrl: res.shopUrl,
            shopifyProductCount: res.products.length,
          });
        } else {
          setCatalogProducts([]);
          setShopifyStatus({
            configured: res.configured,
            connected: false,
            storeDomain: res.storeDomain ?? DEFAULT_SHOPIFY_STORE_DOMAIN,
            apiVersion: res.apiVersion,
            shopName: res.shopName,
            currencyCode: res.currencyCode,
            shopUrl: res.shopUrl,
            privateTokenRejected: res.privateTokenRejected,
            error: res.error,
          });
        }
      })
      .finally(() => {
        if (requestId === catalogRequestIdRef.current) {
          inFlightCatalogRef.current = false;
          if (!cancelled) {
            setIsCatalogLoading(false);
          }
        }
      });
    return () => {
      cancelled = true;
      if (requestId === catalogRequestIdRef.current) {
        inFlightCatalogRef.current = false;
      }
    };
  }, []);

  const ensureCatalogLoaded = useCallback(() => {
    if (inFlightCatalogRef.current) return;
    loadShopifyCatalog();
  }, [loadShopifyCatalog]);

  useEffect(() => {
    return loadShopifyCatalog();
  }, [loadShopifyCatalog]);

  // Automatically recover catalog sync if the browser comes back online after a transient drop
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (shopifyStatus.connected || isCatalogLoading) return;
    const handleOnline = () => {
      ensureCatalogLoaded();
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [shopifyStatus.connected, isCatalogLoading, ensureCatalogLoaded]);

  return (
    <MotionConfig reducedMotion="user">
      <CartProvider
        shopifyConnected={shopifyStatus.connected}
        shopifyStoreDomain={shopifyStatus.storeDomain}
      >
        <ComparisonProvider catalogProducts={catalogProducts}>
          <StorefrontShell
            catalogProducts={catalogProducts}
            isCatalogLoading={isCatalogLoading}
            shopifyStatus={shopifyStatus}
            onEnsureCatalog={ensureCatalogLoaded}
            onRetrySync={loadShopifyCatalog}
          />
        </ComparisonProvider>
      </CartProvider>
    </MotionConfig>
  );
}
