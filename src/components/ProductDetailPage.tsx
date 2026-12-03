import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Aperture,
  ArrowLeft,
  ArrowRight,
  BellRing,
  Check,
  ChevronDown,
  Cloud,
  CloudRain,
  Crosshair,
  Film,
  HardDrive,
  Mail,
  MapPin,
  MessageCircle,
  Mic,
  Minus,
  MoonStar,
  MoveHorizontal,
  Phone,
  Plus,
  Rotate3d,
  ScanEye,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sun,
  Wrench,
} from 'lucide-react';
import { Product, ProductCategory, STORE_INFO } from '../data/products';
import {
  DETAIL_STORY_IMAGES,
  FeatureIconKey,
  getProductDetailProfile,
} from '../data/productDetailProfile';
import {
  buildWhatsAppSingleProductMessage,
  formatLKR,
} from '../utils/storeLogic';
import {
  EASE_CINEMATIC,
  ParallaxImageFrame,
  ScrollReveal,
  SPRING_SNAPPY,
  StaggerGroup,
  StaggerItem,
} from './MotionPrimitives';

interface ProductDetailPageProps {
  product: Product;
  allProducts: Product[];
  onBackToProducts: (category?: 'all' | ProductCategory) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (params: {
    product: Product;
    variantId: string;
    includeInstallation: boolean;
    quantity: number;
  }) => void;
  onBuyNow: (params: {
    product: Product;
    variantId: string;
    includeInstallation: boolean;
    quantity: number;
  }) => void;
  onWhatsAppOrder: (title: string, message: string) => void;
}

type DetailTabId = 'detail' | 'specification' | 'support';
type NightVisionMode = 'split' | 'color' | 'ir';

function OverviewFeatureIcon({ icon }: { icon: FeatureIconKey }) {
  const cls = 'h-6 w-6 text-[#38BDF8]';
  switch (icon) {
    case 'resolution':
      return <Aperture className={cls} aria-hidden="true" />;
    case 'pan-tilt':
      return <Rotate3d className={cls} aria-hidden="true" />;
    case 'night-vision':
      return <MoonStar className={cls} aria-hidden="true" />;
    case 'ai-detection':
      return <ScanEye className={cls} aria-hidden="true" />;
    case 'tracking':
      return <Crosshair className={cls} aria-hidden="true" />;
    case 'presets':
      return <MapPin className={cls} aria-hidden="true" />;
  }
}

export function ProductDetailPage({
  product,
  allProducts,
  onBackToProducts,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
  onWhatsAppOrder,
}: ProductDetailPageProps) {
  const profile = useMemo(() => getProductDetailProfile(product), [product]);

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product.variants[0].id
  );
  const [includeInstallation, setIncludeInstallation] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<DetailTabId>('detail');
  const [activePresetId, setActivePresetId] = useState<string>(
    profile.presetsSection.points[0].id
  );
  const [nightVisionMode, setNightVisionMode] =
    useState<NightVisionMode>('split');
  const [splitPercent, setSplitPercent] = useState<number>(52);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [activeGalleryIdx, setActiveGalleryIdx] = useState<number>(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const compareStageRef = useRef<HTMLDivElement | null>(null);
  const draggingSplitRef = useRef(false);

  // Reset per-product interactive state whenever user switches camera models
  useEffect(() => {
    setSelectedVariantId(product.variants[0].id);
    setIncludeInstallation(false);
    setQuantity(1);
    setActiveTab('detail');
    setActivePresetId(profile.presetsSection.points[0].id);
    setNightVisionMode('split');
    setSplitPercent(52);
    setOpenFaqIdx(0);
    setActiveGalleryIdx(0);
    setHeroImgFailed(false);
  }, [product, profile]);

  // Highlight active sticky sub-nav tab as user scrolls through sections
  useEffect(() => {
    const sections: Array<{ id: string; tab: DetailTabId }> = [
      { id: 'section-detail', tab: 'detail' },
      { id: 'section-specification', tab: 'specification' },
      { id: 'section-support', tab: 'support' },
    ];

    const handleScroll = () => {
      const offset = window.scrollY + 210;
      let current: DetailTabId = 'detail';
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && el.offsetTop <= offset) {
          current = s.tab;
        }
      }
      setActiveTab(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [product.id]);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

  const isComingSoon = !product.inStock || product.basePrice <= 0;
  const activeGalleryItem =
    profile.galleryImages[activeGalleryIdx] ?? profile.galleryImages[0];

  const installFee =
    includeInstallation && product.installationEligible
      ? STORE_INFO.standardInstallFeePerUnit
      : 0;
  const unitPrice = isComingSoon
    ? 0
    : product.basePrice + selectedVariant.priceDelta + installFee;
  const totalPrice = unitPrice * quantity;

  const activePreset =
    profile.presetsSection.points.find((pt) => pt.id === activePresetId) ??
    profile.presetsSection.points[0];

  const relatedProducts = useMemo(() => {
    const sameCategory = allProducts.filter(
      (p) => p.id !== product.id && p.category === product.category
    );
    const others = allProducts.filter(
      (p) => p.id !== product.id && p.category !== product.category
    );
    return [...sameCategory, ...others].slice(0, 3);
  }, [allProducts, product.id, product.category]);

  const scrollToSection = (tab: DetailTabId) => {
    setActiveTab(tab);
    const el = document.getElementById(`section-${tab}`);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 116;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  };

  const handleAdd = () => {
    onAddToCart({
      product,
      variantId: selectedVariant.id,
      includeInstallation: includeInstallation && product.installationEligible,
      quantity,
    });
  };

  const handleBuyNow = () => {
    onBuyNow({
      product,
      variantId: selectedVariant.id,
      includeInstallation: includeInstallation && product.installationEligible,
      quantity,
    });
  };

  const handleWhatsAppProduct = () => {
    const message = buildWhatsAppSingleProductMessage({
      productName: product.name,
      sku: product.sku,
      variantLabel: selectedVariant.label,
      unitPrice,
      includeInstallation: includeInstallation && product.installationEligible,
    });
    onWhatsAppOrder(`Order ${profile.shortModelName} on WhatsApp`, message);
  };

  const updateSplitFromClientX = (clientX: number) => {
    const rect = compareStageRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(8, Math.min(92, Math.round(rawPct)));
    setSplitPercent(clamped);
  };

  return (
    <div
      data-testid="product-detail-page"
      data-product-id={product.id}
      className="pt-[108px] sm:pt-[112px] text-[#0F172A]"
    >
      {/* 1. STICKY SUB-NAVIGATION BAR (Fixed below 64px global header for 100% persistence) */}
      <div
        aria-label="Product section navigation"
        className="fixed inset-x-0 top-16 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-xl"
      >
        <div className="mx-auto flex h-11 sm:h-12 max-w-[1200px] items-center justify-between gap-2 sm:gap-4 px-3.5 sm:px-6 lg:px-8">
          {/* Left: Back + Model Name + Desktop Variant Switcher */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={() => onBackToProducts(product.category)}
              aria-label="Back to Products catalog"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#475569] hover:text-[#0F52BA] transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Products</span>
            </button>

            <span
              className="hidden sm:inline text-slate-300"
              aria-hidden="true"
            >
              /
            </span>

            <span className="truncate text-xs sm:text-sm font-bold tracking-tight text-[#0B1220]">
              {profile.shortModelName}
            </span>

            {/* Compact desktop package/variant tabs */}
            {product.variants.length > 1 ? (
              <div
                role="group"
                aria-label="Quick package selection"
                className="hidden lg:flex items-center gap-1 border-l border-slate-200 pl-4"
              >
                {product.variants.map((variant) => {
                  const active = variant.id === selectedVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      aria-pressed={active}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#0F52BA]/10 text-[#0F52BA]'
                          : 'text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]'
                      }`}
                    >
                      {variant.label}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          {/* Right: Smooth-scroll section tabs + Buy CTA */}
          <div className="flex items-center gap-2.5 sm:gap-5 shrink-0">
            <nav
              aria-label="Product sections"
              className="flex items-center gap-3 sm:gap-5 text-xs font-semibold"
            >
              {(
                [
                  { id: 'detail', label: 'Detail', mobileLabel: 'Detail' },
                  {
                    id: 'specification',
                    label: 'Specification',
                    mobileLabel: 'Specs',
                  },
                  { id: 'support', label: 'Support', mobileLabel: 'Support' },
                ] as Array<{
                  id: DetailTabId;
                  label: string;
                  mobileLabel: string;
                }>
              ).map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => scrollToSection(tab.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`relative py-3 transition-colors whitespace-nowrap ${
                      isActive
                        ? 'text-[#0F52BA]'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    <span className="sm:hidden">{tab.mobileLabel}</span>
                    <span className="hidden sm:inline">{tab.label}</span>
                    {isActive ? (
                      <motion.span
                        layoutId="pdp-subnav-underline"
                        transition={SPRING_SNAPPY}
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-0.5 bg-[#0F52BA]"
                      />
                    ) : null}
                  </button>
                );
              })}
            </nav>

            <span className="hidden xl:inline font-mono text-xs font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
              {isComingSoon ? 'Coming Soon' : formatLKR(totalPrice)}
            </span>

            {isComingSoon ? (
              <button
                type="button"
                onClick={handleWhatsAppProduct}
                className="glass-whatsapp-btn inline-flex h-8 items-center justify-center rounded-lg px-3 sm:px-3.5 text-xs font-semibold text-white transition-all whitespace-nowrap shrink-0"
              >
                Pre-Order
              </button>
            ) : (
              <button
                type="button"
                onClick={handleBuyNow}
                className="glass-primary-btn inline-flex h-8 items-center justify-center rounded-lg px-3 sm:px-3.5 text-xs font-semibold text-white transition-all whitespace-nowrap shrink-0"
              >
                Buy Now
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. FULL-WIDTH HERO BANNER */}
      <section
        id="section-detail"
        aria-labelledby="product-detail-title"
        className="relative overflow-hidden border-b border-slate-200/75 bg-[radial-gradient(ellipse_at_72%_40%,#ffffff_0%,#edf4fc_56%,#dde8f7_100%)]"
      >
        <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-12">
            {/* High-Resolution Official EZVIZ Product Gallery Showcase */}
            <div className="order-1 lg:order-2 lg:col-span-6">
              <div
                className={`relative flex aspect-[16/10] sm:aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-2xl sm:rounded-3xl border border-white/80 shadow-[0_24px_60px_-28px_rgba(15,23,42,0.22)] ${
                  activeGalleryItem.isCutout
                    ? 'bg-[radial-gradient(circle_at_50%_42%,rgba(255,255,255,0.98)_0%,rgba(236,244,254,0.86)_65%,rgba(219,233,250,0.68)_100%)] p-5 sm:p-10'
                    : 'bg-[#070B14]'
                }`}
              >
                <AnimatePresence mode="wait">
                  {!heroImgFailed ? (
                    <motion.img
                      key={activeGalleryItem.id}
                      src={activeGalleryItem.src}
                      alt={activeGalleryItem.alt}
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.02 }}
                      transition={{ duration: 0.34, ease: EASE_CINEMATIC }}
                      className={
                        activeGalleryItem.isCutout
                          ? 'max-h-[200px] sm:max-h-[340px] w-auto object-contain drop-shadow-[0_22px_26px_rgba(15,23,42,0.18)]'
                          : 'h-full w-full object-cover'
                      }
                    />
                  ) : (
                    <motion.div
                      key="fallback"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex flex-col items-center text-center text-[#475569]"
                    >
                      <ShieldCheck className="h-12 w-12 text-[#0F52BA]" />
                      <p className="mt-2 text-sm font-semibold text-[#0F172A]">
                        {product.name}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {activeGalleryItem.isCutout ? (
                  <p className="mt-3 text-[11px] font-medium text-[#64748B]">
                    Original Sealed EZVIZ Hardware · {STORE_INFO.addressLine1}
                  </p>
                ) : (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070B14]/85 via-[#070B14]/35 to-transparent px-4 pb-3 pt-8">
                    <p className="font-mono text-[11px] font-medium text-white/90">
                      {activeGalleryItem.label} · Official EZVIZ Visual
                    </p>
                  </div>
                )}
              </div>

              {/* Interactive Multi-View Official EZVIZ Thumbnail Strip */}
              {profile.galleryImages.length > 1 ? (
                <div
                  role="group"
                  aria-label="Product gallery views"
                  data-testid="detail-gallery-thumbs"
                  className="mt-3 grid grid-cols-4 sm:grid-cols-5 gap-2"
                >
                  {profile.galleryImages.map((item, idx) => {
                    const isSelected = idx === activeGalleryIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setHeroImgFailed(false);
                          setActiveGalleryIdx(idx);
                        }}
                        aria-pressed={isSelected}
                        aria-label={`View ${item.label}`}
                        className={`group relative flex flex-col overflow-hidden rounded-xl border transition-all ${
                          isSelected
                            ? 'border-[#0F52BA] ring-2 ring-[#0F52BA]/25 bg-white shadow-sm'
                            : 'border-slate-200/90 bg-white/75 hover:border-slate-300 hover:bg-white'
                        }`}
                      >
                        <div
                          className={`flex aspect-[16/10] w-full items-center justify-center overflow-hidden ${
                            item.isCutout
                              ? 'bg-[radial-gradient(circle_at_50%_40%,#ffffff_0%,#eaf2fc_100%)] p-1.5'
                              : 'bg-[#0B1220]'
                          }`}
                        >
                          <img
                            src={item.src}
                            alt=""
                            aria-hidden="true"
                            referrerPolicy="no-referrer"
                            className={
                              item.isCutout
                                ? 'h-full w-full object-contain'
                                : 'h-full w-full object-cover'
                            }
                          />
                        </div>
                        <span
                          className={`truncate px-1.5 py-1 text-[10px] font-semibold ${
                            isSelected ? 'text-[#0F52BA]' : 'text-[#475569]'
                          }`}
                        >
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {/* Model identity, Resolution Badge, Tagline & Purchase Controls */}
            <div className="order-2 lg:order-1 lg:col-span-6">
              <p className="text-xs font-medium text-[#475569]">
                <span>{product.categoryLabel}</span>
                <span className="mx-2 text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono text-[#0F52BA]">{product.sku}</span>
                <span className="mx-2 text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span>{product.warranty}</span>
              </p>

              {/* Official EZVIZ-style architectural resolution callout */}
              <div className="mt-3.5 inline-flex items-baseline gap-3 border-l-2 border-[#0F52BA] pl-3">
                <span
                  data-testid="detail-resolution-badge"
                  className="font-mono text-sm font-bold tracking-wide text-[#0F52BA] uppercase"
                >
                  {profile.resolutionBadge}
                </span>
                <span className="text-xs font-medium text-[#475569]">
                  {profile.resolutionDetail}
                </span>
              </div>

              <h1
                id="product-detail-title"
                className="mt-2.5 text-2xl font-bold tracking-tight text-[#0B1220] sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]"
              >
                {profile.heroHeadline}
              </h1>

              <p className="mt-2.5 text-sm leading-relaxed text-[#475569] sm:text-lg">
                {profile.heroSubheadline}
              </p>

              {/* Price & Availability Row */}
              <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-slate-900/10 pt-4">
                {isComingSoon ? (
                  <>
                    <span
                      data-testid="detail-live-price"
                      className="font-mono text-2xl sm:text-3xl font-bold tracking-tight text-[#B45309]"
                    >
                      Coming Soon
                    </span>
                    <span className="text-xs font-semibold text-[#475569]">
                      Pre-Order Open · Nugegoda Arrival Alerts
                    </span>
                  </>
                ) : (
                  <>
                    <span
                      data-testid="detail-live-price"
                      className="font-mono text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220] tabular-nums"
                    >
                      {formatLKR(totalPrice)}
                    </span>
                    {product.compareAtPrice &&
                    quantity === 1 &&
                    !includeInstallation &&
                    selectedVariant.priceDelta === 0 ? (
                      <span className="font-mono text-sm text-slate-400 line-through tabular-nums">
                        {formatLKR(product.compareAtPrice)}
                      </span>
                    ) : null}
                    <span className="text-xs font-semibold text-[#0F766E]">
                      In Stock · Nugegoda Dispatch
                    </span>
                  </>
                )}
              </div>

              {/* Storage / Package Variant Selector */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#0F172A]">
                    Select Package
                  </span>
                  <span className="text-[#64748B]">{selectedVariant.note}</span>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {product.variants.map((variant) => {
                    const isSelected = variant.id === selectedVariant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        aria-pressed={isSelected}
                        className={`flex flex-col items-start rounded-xl border px-2.5 sm:px-3.5 py-2 sm:py-2.5 text-left transition-all ${
                          isSelected
                            ? 'border-[#0F52BA] bg-[#0F52BA]/8 ring-1 ring-[#0F52BA]'
                            : 'border-slate-300/80 bg-white/80 hover:border-slate-400 hover:bg-white'
                        }`}
                      >
                        <span className="text-[11px] sm:text-xs font-bold text-[#0F172A] leading-snug">
                          {variant.label}
                        </span>
                        <span className="mt-0.5 font-mono text-[10px] sm:text-[11px] font-medium text-[#475569] tabular-nums">
                          {variant.priceDelta === 0
                            ? 'Base price'
                            : `+ ${formatLKR(variant.priceDelta)}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Nugegoda Technician Installation Toggle */}
              {product.installationEligible ? (
                <label className="mt-3.5 flex cursor-pointer items-start gap-3 rounded-xl border border-slate-300/80 bg-white/80 p-3 sm:p-3.5 transition-colors hover:bg-white">
                  <input
                    type="checkbox"
                    checked={includeInstallation}
                    onChange={(e) => setIncludeInstallation(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#0F52BA]"
                  />
                  <div className="flex-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A]">
                        <Wrench
                          className="h-3.5 w-3.5 shrink-0 text-[#0F52BA]"
                          aria-hidden="true"
                        />
                        Add Nugegoda Technician Installation
                      </span>
                      <span className="font-mono font-semibold text-[#0F52BA] tabular-nums whitespace-nowrap">
                        +{formatLKR(STORE_INFO.standardInstallFeePerUnit)}/unit
                      </span>
                    </div>
                    <p className="mt-0.5 text-[#475569]">
                      Neat wall mounting, power routing &amp; EZVIZ App phone
                      setup across Colombo &amp; suburbs.
                    </p>
                  </div>
                </label>
              ) : null}

              {/* Contiguous Action Row: Quantity + Add to Cart + Buy Now + WhatsApp */}
              {isComingSoon ? (
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleWhatsAppProduct}
                    aria-label={`Pre-order ${profile.shortModelName} via WhatsApp`}
                    className="glass-whatsapp-btn inline-flex h-11 flex-1 min-w-[200px] items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white transition-all whitespace-nowrap"
                  >
                    <MessageCircle
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>Pre-Order / Notify on WhatsApp</span>
                  </button>
                </div>
              ) : (
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <div
                    aria-label="Quantity selector"
                    className="inline-flex h-11 items-center rounded-xl border border-slate-300 bg-white"
                  >
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="flex h-full w-9 items-center justify-center text-[#0F172A] hover:bg-slate-100 rounded-l-xl"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span
                      data-testid="detail-qty"
                      className="w-8 text-center font-mono text-sm font-bold tabular-nums"
                    >
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                      aria-label="Increase quantity"
                      className="flex h-full w-9 items-center justify-center text-[#0F172A] hover:bg-slate-100 rounded-r-xl"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAdd}
                    className="glass-primary-btn inline-flex h-11 flex-1 min-w-[148px] items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white transition-all whitespace-nowrap"
                  >
                    <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Add to Cart</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="inline-flex h-11 items-center justify-center rounded-xl border border-[#0B1220] bg-[#0B1220] px-5 text-sm font-semibold text-white hover:bg-[#1E293B] transition-colors whitespace-nowrap"
                  >
                    Buy Now
                  </button>

                  <button
                    type="button"
                    onClick={handleWhatsAppProduct}
                    aria-label={`Order ${profile.shortModelName} via WhatsApp`}
                    className="glass-whatsapp-btn inline-flex h-11 items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-semibold text-white transition-all whitespace-nowrap"
                  >
                    <MessageCircle
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>WhatsApp</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. DARK OVERVIEW & FEATURE ICON GRID */}
      <section
        aria-labelledby="overview-heading"
        className="bg-[#070B14] py-16 text-white sm:py-24"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="mx-auto max-w-3xl text-center">
            <p className="font-mono text-xs font-semibold tracking-[0.2em] text-[#38BDF8] uppercase">
              {profile.shortModelName} Overview
            </p>
            <h2
              id="overview-heading"
              className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-4xl"
            >
              {profile.overviewHeading}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
              {profile.overviewSummary}
            </p>
          </ScrollReveal>

          {/* 6-Item Feature Icon Grid */}
          <StaggerGroup
            testId="overview-feature-grid"
            stagger={0.07}
            className="mt-14 grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-3 lg:gap-x-10"
          >
            {profile.overviewFeatures.map((feat) => (
              <StaggerItem key={feat.title}>
                <div className="group border-t border-white/12 pt-6 text-left transition-colors duration-300 hover:border-[#38BDF8]/50">
                  <div className="inline-flex transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-110">
                    <OverviewFeatureIcon icon={feat.icon} />
                  </div>
                  <h3 className="mt-4 text-sm sm:text-base font-bold text-white">
                    {feat.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-400">
                    {feat.subtitle}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 4A. VISUAL FEATURE STORYTELLING — 350° HORIZONTAL / 80° VERTICAL PAN & TILT */}
      <section
        aria-labelledby="coverage-heading"
        className="bg-white py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <ScrollReveal direction="right" distance={26} className="lg:col-span-5">
              <p className="font-mono text-xs font-semibold tracking-[0.16em] text-[#0F52BA] uppercase">
                {profile.coverage.eyebrow}
              </p>
              <h2
                id="coverage-heading"
                className="mt-3 text-2xl font-bold tracking-tight text-[#0B1220] sm:text-3xl"
              >
                {profile.coverage.heading}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#475569] sm:text-base">
                {profile.coverage.description}
              </p>

              {/* Coverage Angle Callouts */}
              <div className="mt-8 grid grid-cols-2 gap-6 border-t border-slate-200 pt-6">
                <div>
                  <p className="font-mono text-3xl sm:text-4xl font-bold tracking-tight text-[#0F52BA] tabular-nums">
                    {profile.coverage.horizontalAngle}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#0F172A]">
                    {profile.coverage.horizontalLabel}
                  </p>
                </div>
                <div className="border-l border-slate-200 pl-6">
                  <p className="font-mono text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1220] tabular-nums">
                    {profile.coverage.verticalAngle}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#0F172A]">
                    {profile.coverage.verticalLabel}
                  </p>
                </div>
              </div>

              <p className="mt-5 text-xs text-[#64748B]">
                {profile.coverage.highlightNote}
              </p>
            </ScrollReveal>

            <ScrollReveal direction="left" distance={26} className="lg:col-span-7">
              <ParallaxImageFrame
                src={DETAIL_STORY_IMAGES.panoramicYard}
                alt={`${profile.shortModelName} official 360-degree panoramic yard coverage`}
                intensity={18}
                className="aspect-[16/9] rounded-2xl border border-slate-200/80 bg-[#0F172A] shadow-xl"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#070B14]/75 to-transparent"
                />
                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between text-xs font-mono text-white">
                  <span className="rounded bg-[#070B14]/75 px-2.5 py-1 backdrop-blur-sm">
                    {profile.coverage.horizontalAngle}{' '}
                    {profile.coverage.horizontalLabel}
                  </span>
                  <span className="rounded bg-[#070B14]/75 px-2.5 py-1 backdrop-blur-sm">
                    {profile.coverage.verticalAngle}{' '}
                    {profile.coverage.verticalLabel}
                  </span>
                </div>
              </ParallaxImageFrame>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 4B. VISUAL FEATURE STORYTELLING — INTERACTIVE PRESET LOCATIONS */}
      <section
        aria-labelledby="presets-heading"
        className="bg-[#0B1120] py-16 text-white sm:py-24"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="mx-auto max-w-3xl text-center">
            <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#38BDF8] uppercase">
              {profile.presetsSection.maxPresetsLabel}
            </p>
            <h2
              id="presets-heading"
              className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-4xl"
            >
              {profile.presetsSection.heading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              {profile.presetsSection.description}
            </p>
          </ScrollReveal>

          {/* Interactive Zoomable Camera Viewfinder */}
          <ScrollReveal
            distance={24}
            className="mt-10 overflow-hidden rounded-2xl border border-white/12 bg-[#050810] shadow-2xl"
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden">
              <img
                src={DETAIL_STORY_IMAGES.aiTracking}
                alt={`Preset viewpoint: ${activePreset.label}`}
                referrerPolicy="no-referrer"
                loading="lazy"
                style={{
                  transformOrigin: `${activePreset.focalX}% ${activePreset.focalY}%`,
                  transform: `scale(${activePreset.zoomScale})`,
                }}
                className="h-full w-full object-cover transition-transform duration-700 ease-out"
              />
              {/* Subtle optical corner reticle */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-5 sm:inset-8"
              >
                <span className="absolute left-0 top-0 h-5 w-5 border-l-2 border-t-2 border-white/70" />
                <span className="absolute right-0 top-0 h-5 w-5 border-r-2 border-t-2 border-white/70" />
                <span className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-white/70" />
                <span className="absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 border-white/70" />
              </div>

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050810]/90 via-[#050810]/45 to-transparent px-5 pb-4 pt-12 sm:px-7">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={activePreset.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.24, ease: EASE_CINEMATIC }}
                    data-testid="active-preset-caption"
                    className="text-xs sm:text-sm font-medium text-white"
                  >
                    <span className="font-mono text-[#38BDF8] mr-2">
                      PRESET {activePreset.index}
                    </span>
                    <span className="font-bold">{activePreset.label}</span>
                    <span className="mx-2 text-white/40" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-slate-300">{activePreset.caption}</span>
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            {/* 4 Clickable Preset Viewpoint Selectors */}
            <div className="grid grid-cols-2 border-t border-white/10 lg:grid-cols-4">
              {profile.presetsSection.points.map((pt) => {
                const isSelected = pt.id === activePreset.id;
                return (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => setActivePresetId(pt.id)}
                    aria-pressed={isSelected}
                    className={`flex flex-col items-start border-b border-r border-white/10 px-4 py-4 text-left transition-colors last:border-r-0 lg:border-b-0 ${
                      isSelected
                        ? 'bg-[#0F52BA]/25 text-white'
                        : 'bg-transparent text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <span
                      className={`font-mono text-[11px] font-bold ${
                        isSelected ? 'text-[#38BDF8]' : 'text-slate-500'
                      }`}
                    >
                      {pt.index}
                    </span>
                    <span className="mt-1 text-xs sm:text-sm font-semibold">
                      {pt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 4C. VISUAL FEATURE STORYTELLING — COLOR VS. B&W NIGHT VISION COMPARISON */}
      <section
        aria-labelledby="night-vision-heading"
        className="bg-[#F4F7FB] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold tracking-[0.16em] text-[#0F52BA] uppercase">
                Night Vision Comparison · Color {profile.nightVision.colorRange}{' '}
                · IR {profile.nightVision.irRange}
              </p>
              <h2
                id="night-vision-heading"
                className="mt-2.5 text-2xl font-bold tracking-tight text-[#0B1220] sm:text-4xl"
              >
                {profile.nightVision.heading}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base">
                {profile.nightVision.description}
              </p>
            </div>

            {/* 3-Mode Night Vision Switcher */}
            <div
              role="group"
              aria-label="Night vision view mode"
              className="inline-flex self-start rounded-xl border border-slate-300 bg-white p-1 lg:self-auto"
            >
              {(
                [
                  { id: 'split', label: 'Split Compare' },
                  { id: 'color', label: 'Color Night' },
                  { id: 'ir', label: 'Infrared B&W' },
                ] as Array<{ id: NightVisionMode; label: string }>
              ).map((mode) => {
                const active = nightVisionMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setNightVisionMode(mode.id)}
                    aria-pressed={active}
                    className={`relative rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'text-white'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="nv-mode-indicator"
                        transition={SPRING_SNAPPY}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-lg bg-[#0B1220]"
                      />
                    ) : null}
                    <span className="relative z-10">{mode.label}</span>
                  </button>
                );
              })}
            </div>
          </ScrollReveal>

          {/* Interactive Split / Color / IR Stage */}
          <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-[#070B14] shadow-xl">
            <div
              ref={compareStageRef}
              onPointerDown={(e) => {
                if (nightVisionMode !== 'split') return;
                draggingSplitRef.current = true;
                updateSplitFromClientX(e.clientX);
              }}
              onPointerMove={(e) => {
                if (!draggingSplitRef.current || nightVisionMode !== 'split') {
                  return;
                }
                updateSplitFromClientX(e.clientX);
              }}
              onPointerUp={() => {
                draggingSplitRef.current = false;
              }}
              onPointerLeave={() => {
                draggingSplitRef.current = false;
              }}
              className={`relative aspect-[16/9] w-full select-none overflow-hidden ${
                nightVisionMode === 'split' ? 'cursor-ew-resize' : ''
              }`}
            >
              {nightVisionMode === 'ir' ? (
                <>
                  <img
                    src={DETAIL_STORY_IMAGES.nightVisionIr}
                    alt="Black-and-white infrared night vision view"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute bottom-4 left-4 rounded bg-[#070B14]/80 px-3 py-1.5 font-mono text-xs text-white backdrop-blur-sm">
                    Infrared B&amp;W Mode · Up to {profile.nightVision.irRange}
                  </div>
                </>
              ) : nightVisionMode === 'color' ? (
                <>
                  <img
                    src={DETAIL_STORY_IMAGES.nightVisionColor}
                    alt="Full-color spotlight night vision view"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute bottom-4 left-4 rounded bg-[#070B14]/80 px-3 py-1.5 font-mono text-xs text-white backdrop-blur-sm">
                    Full-Color Night Mode · Up to{' '}
                    {profile.nightVision.colorRange}
                  </div>
                </>
              ) : (
                <>
                  {/* Right Layer: Pixel-Aligned B&W Infrared View */}
                  <img
                    src={DETAIL_STORY_IMAGES.nightVisionColor}
                    alt="Black-and-white infrared night vision comparison side"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-full w-full object-cover grayscale contrast-125 brightness-95"
                  />

                  {/* Left Layer: Clipped Full-Color Night Vision View */}
                  <img
                    src={DETAIL_STORY_IMAGES.nightVisionColor}
                    alt="Full-color night vision comparison side"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    style={{
                      clipPath: `inset(0 ${100 - splitPercent}% 0 0)`,
                    }}
                    className="absolute inset-0 h-full w-full object-cover"
                  />

                  {/* Divider Line + Handle */}
                  <div
                    aria-hidden="true"
                    style={{ left: `${splitPercent}%` }}
                    className="pointer-events-none absolute inset-y-0 -translate-x-1/2"
                  >
                    <div className="h-full w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.65)]" />
                    <div className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/80 bg-[#0B1220]/90 text-white shadow-lg">
                      <MoveHorizontal className="h-4 w-4" />
                    </div>
                  </div>

                  {/* Corner Labels */}
                  <div className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-1.5 rounded bg-[#070B14]/80 px-3 py-1.5 font-mono text-xs text-white backdrop-blur-sm">
                    <Sun className="h-3.5 w-3.5 text-[#38BDF8]" />
                    <span>Color Night ({profile.nightVision.colorRange})</span>
                  </div>
                  <div className="pointer-events-none absolute bottom-4 right-4 flex items-center gap-1.5 rounded bg-[#070B14]/80 px-3 py-1.5 font-mono text-xs text-slate-200 backdrop-blur-sm">
                    <MoonStar className="h-3.5 w-3.5 text-slate-300" />
                    <span>B&amp;W Infrared ({profile.nightVision.irRange})</span>
                  </div>
                </>
              )}
            </div>

            {/* Accessible Keyboard & Touch Range Control for Split Comparison */}
            {nightVisionMode === 'split' ? (
              <div className="flex items-center justify-between gap-4 border-t border-white/10 bg-[#0B1120] px-5 py-3 text-xs text-slate-300">
                <span className="font-medium whitespace-nowrap">
                  Drag image or slider to compare
                </span>
                <input
                  type="range"
                  min={8}
                  max={92}
                  value={splitPercent}
                  onChange={(e) => setSplitPercent(Number(e.target.value))}
                  aria-label="Compare Color Night Vision and Black-and-White Infrared Night Vision"
                  className="h-1.5 w-full max-w-xs cursor-pointer accent-[#38BDF8]"
                />
                <span className="font-mono text-[#38BDF8] tabular-nums whitespace-nowrap">
                  {splitPercent}% Color
                </span>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* 4D. VISUAL FEATURE STORYTELLING — ACTIVE DEFENSE ALERTS */}
      <section
        aria-labelledby="active-defense-heading"
        className="relative overflow-hidden bg-[#060911] text-white"
      >
        <div className="relative mx-auto max-w-[1440px]">
          <ParallaxImageFrame
            src={DETAIL_STORY_IMAGES.activeDefense}
            alt="EZVIZ Active Defense spotlight and siren deterrence at night"
            intensity={20}
            className="h-[460px] sm:h-[520px] w-full"
            imgClassName="h-full w-full object-cover object-right opacity-85"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060911] via-[#060911]/85 to-[#060911]/25"
          />
          <div className="absolute inset-0 flex items-center">
            <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
              <ScrollReveal className="max-w-xl">
                <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#38BDF8] uppercase">
                  Active Defense Security
                </p>
                <h2
                  id="active-defense-heading"
                  className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-4xl"
                >
                  {profile.activeDefense.heading}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                  {profile.activeDefense.description}
                </p>

                <div className="mt-8 grid grid-cols-1 gap-4 border-t border-white/15 pt-6 sm:grid-cols-3">
                  <div className="flex items-center gap-2.5">
                    <ShieldAlert
                      className="h-5 w-5 shrink-0 text-[#38BDF8]"
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold text-white">
                      {profile.activeDefense.sirenMetric}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Sun
                      className="h-5 w-5 shrink-0 text-[#38BDF8]"
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold text-white">
                      {profile.activeDefense.spotlightMetric}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <BellRing
                      className="h-5 w-5 shrink-0 text-[#38BDF8]"
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold text-white">
                      {profile.activeDefense.alertMetric}
                    </span>
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* 5A. TECHNICAL HIGHLIGHTS — 3-COLUMN ROW (WEATHERPROOF, VOICE ASSISTANT, H.265) */}
      <section
        aria-labelledby="tech-highlights-heading"
        className="border-b border-slate-200/80 bg-white py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <h2 id="tech-highlights-heading" className="sr-only">
            Technical Highlights
          </h2>
          <StaggerGroup
            stagger={0.09}
            className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10"
          >
            {profile.techHighlights.map((item) => {
              const Icon =
                item.key === 'weather'
                  ? CloudRain
                  : item.key === 'voice'
                    ? Mic
                    : Film;
              return (
                <StaggerItem key={item.key}>
                  <div className="group border-t border-slate-200 pt-6 transition-colors hover:border-[#0F52BA]/40">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F52BA]/10 text-[#0F52BA] transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#0F52BA] group-hover:text-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <p className="mt-4 font-mono text-xs font-semibold text-[#0F52BA]">
                      {item.metric}
                    </p>
                    <h3 className="mt-1 text-lg font-bold text-[#0B1220]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                      {item.description}
                    </p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </section>

      {/* 5B. DUAL STORAGE OPTIONS (MICROSD / EMMC & EZVIZ CLOUDPLAY) */}
      <section
        aria-labelledby="storage-heading"
        className="border-b border-slate-200/80 bg-[#F8FAFC] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="max-w-2xl">
            <p className="font-mono text-xs font-semibold tracking-[0.16em] text-[#0F52BA] uppercase">
              Dual Storage Options
            </p>
            <h2
              id="storage-heading"
              className="mt-2 text-2xl font-bold tracking-tight text-[#0B1220] sm:text-3xl"
            >
              Safe, flexible recording you control.
            </h2>
            <p className="mt-2 text-sm text-[#475569]">
              Save footage locally with zero monthly subscription, or pair with
              EZVIZ CloudPlay for encrypted off-site backup.
            </p>
          </ScrollReveal>

          <StaggerGroup
            stagger={0.1}
            className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2"
          >
            {/* Local Storage */}
            <StaggerItem>
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ duration: 0.24, ease: EASE_CINEMATIC }}
                className="h-full rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-sm transition-shadow hover:shadow-lg"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F52BA]/10 text-[#0F52BA]">
                    <HardDrive className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#0F52BA]">
                    {profile.storageOptions.localCapacity}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-bold text-[#0B1220]">
                  {profile.storageOptions.localTitle}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                  {profile.storageOptions.localNote}
                </p>
              </motion.div>
            </StaggerItem>

            {/* CloudPlay */}
            <StaggerItem>
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ duration: 0.24, ease: EASE_CINEMATIC }}
                className="h-full rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-sm transition-shadow hover:shadow-lg"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F52BA]/10 text-[#0F52BA]">
                    <Cloud className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#0F766E]">
                    AES-128 &amp; TLS Encrypted
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-bold text-[#0B1220]">
                  {profile.storageOptions.cloudTitle}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                  {profile.storageOptions.cloudNote}
                </p>
              </motion.div>
            </StaggerItem>
          </StaggerGroup>
        </div>
      </section>

      {/* 5C. SPECIFICATIONS TABLE */}
      <section
        id="section-specification"
        aria-labelledby="specs-heading"
        className="border-b border-slate-200/80 bg-white py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="font-mono text-xs font-semibold tracking-[0.16em] text-[#0F52BA] uppercase">
                Technical Specifications
              </p>
              <h2
                id="specs-heading"
                className="mt-2 text-2xl font-bold tracking-tight text-[#0B1220] sm:text-3xl"
              >
                {profile.shortModelName} Datasheet
              </h2>

              <div className="mt-8 space-y-8">
                {profile.specGroups.map((group) => (
                  <div key={group.groupTitle}>
                    <h3 className="border-b-2 border-[#0B1220] pb-2 text-xs font-bold tracking-wider text-[#0B1220] uppercase">
                      {group.groupTitle}
                    </h3>
                    <dl className="divide-y divide-slate-200/80">
                      {group.rows.map((row) => (
                        <div
                          key={row.label}
                          className="grid grid-cols-1 gap-1 py-3.5 text-sm sm:grid-cols-12 sm:gap-4"
                        >
                          <dt className="font-medium text-[#64748B] sm:col-span-4">
                            {row.label}
                          </dt>
                          <dd className="font-semibold text-[#0F172A] tabular-nums sm:col-span-8">
                            {row.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Sidebar: What's in the Box */}
            <aside className="lg:col-span-4">
              <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6">
                <h3 className="text-base font-bold text-[#0B1220]">
                  What&apos;s in the Box
                </h3>
                <ul className="mt-4 space-y-3 text-sm text-[#334155]">
                  {profile.inTheBox.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0F52BA]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 border-t border-slate-200 pt-5">
                  <p className="text-xs font-semibold text-[#0B1220]">
                    {isComingSoon
                      ? `Interested in ${profile.shortModelName}?`
                      : `Ready to order ${profile.shortModelName}?`}
                  </p>
                  <p
                    className={`mt-1 font-mono text-lg font-bold tabular-nums ${
                      isComingSoon ? 'text-[#B45309]' : 'text-[#0F52BA]'
                    }`}
                  >
                    {isComingSoon ? 'Coming Soon' : formatLKR(totalPrice)}
                  </p>
                  {isComingSoon ? (
                    <button
                      type="button"
                      onClick={handleWhatsAppProduct}
                      className="glass-whatsapp-btn mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl px-4 text-xs font-semibold text-white"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0" />
                      <span>Pre-Order on WhatsApp</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleAdd}
                      className="glass-primary-btn mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl px-4 text-xs font-semibold text-white"
                    >
                      <ShoppingBag className="h-4 w-4 shrink-0" />
                      <span>Add Selected Package to Cart</span>
                    </button>
                  )}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* 5D. SUPPORT, WARRANTY & RELATED MODELS */}
      <section
        id="section-support"
        aria-labelledby="support-heading"
        className="bg-[#F8FAFC] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Local Support & Warranty Card */}
            <div className="lg:col-span-5">
              <p className="font-mono text-xs font-semibold tracking-[0.16em] text-[#0F52BA] uppercase">
                Support &amp; Warranty
              </p>
              <h2
                id="support-heading"
                className="mt-2 text-2xl font-bold tracking-tight text-[#0B1220] sm:text-3xl"
              >
                EZVIZ Nugegoda Care Desk
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                Every {profile.shortModelName} includes {product.warranty} with
                walk-in diagnostics, app setup guidance, and direct replacement
                handling in Nugegoda.
              </p>

              <div className="mt-6 space-y-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#0F52BA]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-[#0F172A]">
                      {STORE_INFO.addressLine1}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      {STORE_INFO.hoursWeekday}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone
                    className="h-4 w-4 shrink-0 text-[#0F52BA]"
                    aria-hidden="true"
                  />
                  <a
                    href={`tel:${STORE_INFO.displayPhone.replace(/\s+/g, '')}`}
                    className="font-mono font-semibold text-[#0F172A] hover:text-[#0F52BA] tabular-nums"
                  >
                    {STORE_INFO.displayPhone}
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Mail
                    className="h-4 w-4 shrink-0 text-[#0F52BA]"
                    aria-hidden="true"
                  />
                  <a
                    href={`mailto:${STORE_INFO.email}`}
                    className="font-medium text-[#0F172A] hover:text-[#0F52BA]"
                  >
                    {STORE_INFO.email}
                  </a>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onWhatsAppOrder(
                    `Technical Support — ${profile.shortModelName}`,
                    `Hi ${STORE_INFO.brandName} (${STORE_INFO.domain}), I have a question about installing or setting up the ${product.name} (${product.sku}).`
                  )
                }
                className="glass-whatsapp-btn mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white sm:w-auto"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span>Ask a Nugegoda Technician</span>
              </button>
            </div>

            {/* FAQ Accordion */}
            <div className="lg:col-span-7">
              <h3 className="text-base font-bold text-[#0B1220]">
                Frequently Asked Questions
              </h3>
              <div className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
                {profile.faqItems.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={faq.question}>
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#0B1220] hover:bg-slate-50 transition-colors"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#64748B] transition-transform ${
                            isOpen ? 'rotate-180 text-[#0F52BA]' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen ? (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.24, ease: EASE_CINEMATIC }}
                            className="overflow-hidden"
                          >
                            <div className="px-5 pb-4 text-sm leading-relaxed text-[#475569]">
                              {faq.answer}
                            </div>
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Related EZVIZ Models Row */}
          <div className="mt-16 border-t border-slate-200 pt-12">
            <ScrollReveal className="flex items-end justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold tracking-tight text-[#0B1220]">
                  Compare Other EZVIZ Models
                </h3>
                <p className="mt-1 text-sm text-[#475569]">
                  Inspect another official camera page with live pricing and
                  full specifications.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onBackToProducts('all')}
                className="group inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F52BA] hover:underline underline-offset-4 whitespace-nowrap"
              >
                <span>All {allProducts.length} Models</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>
            </ScrollReveal>

            <StaggerGroup
              stagger={0.08}
              className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3"
            >
              {relatedProducts.map((rel) => {
                const relComingSoon = !rel.inStock || rel.basePrice <= 0;
                return (
                  <StaggerItem key={rel.id} className="h-full">
                    <motion.button
                      type="button"
                      whileHover={{ y: -5 }}
                      whileTap={{ scale: 0.985 }}
                      transition={{ duration: 0.24, ease: EASE_CINEMATIC }}
                      onClick={() => onSelectProduct(rel)}
                      className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition-shadow hover:border-[#0F52BA]/40 hover:shadow-lg"
                    >
                      <div className="flex aspect-[4/3] w-full items-center justify-center bg-[radial-gradient(circle_at_50%_40%,#ffffff_0%,#edf4fc_100%)] p-5">
                        <img
                          src={rel.image}
                          alt={rel.name}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="h-full w-full object-contain drop-shadow-[0_12px_18px_rgba(15,23,42,0.14)] transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:scale-108"
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <p className="font-mono text-[11px] font-medium text-[#0F52BA]">
                          {rel.categoryLabel}
                        </p>
                        <h4 className="mt-1 text-base font-bold text-[#0B1220] group-hover:text-[#0F52BA] transition-colors">
                          {rel.name}
                        </h4>
                        <p className="mt-1 line-clamp-2 text-xs text-[#475569]">
                          {rel.shortSpec}
                        </p>
                        <p
                          className={`mt-auto pt-4 font-mono text-sm font-bold tabular-nums ${
                            relComingSoon ? 'text-[#B45309]' : 'text-[#0B1220]'
                          }`}
                        >
                          {relComingSoon ? 'Coming Soon' : formatLKR(rel.basePrice)}
                        </p>
                      </div>
                    </motion.button>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          </div>
        </div>
      </section>
    </div>
  );
}
