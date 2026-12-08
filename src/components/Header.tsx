import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BatteryCharging,
  Camera,
  ChevronDown,
  ExternalLink,
  Eye,
  HardDrive,
  Headphones,
  Home,
  KeyRound,
  LayoutGrid,
  Menu,
  Radio,
  Search,
  Server,
  ShoppingBag,
  Sparkles,
  User,
  Video,
  X,
} from 'lucide-react';
import { Product, ProductCategory } from '../data/products';
import { StorePage } from '../utils/storeLogic';
import { HEADER_CATEGORY_ITEMS } from '../utils/headerNavLogic';
import { mapProductCategoryToShopFilter } from '../utils/shopLogic';
import { resolveBrowserShopifyConfig } from '../shopify/shopifyUtils';
import { HeaderQuickSearchModal } from './HeaderQuickSearchModal';
import { ChristmasAnnouncementBar } from './ChristmasAnnouncementBar';
import {
  EASE_CINEMATIC,
  ScrollProgressBar,
  SPRING_SNAPPY,
} from './MotionPrimitives';

const CATEGORY_ICON_MAP: Record<string, typeof Camera> = {
  all: LayoutGrid,
  outdoor: Video,
  indoor: Camera,
  'dual-lens': Eye,
  'battery-4g': BatteryCharging,
  'smart-entry': KeyRound,
  'smart-cleaning': Sparkles,
  'smart-home': Home,
  sensors: Radio,
  'memory-cards': HardDrive,
  'nvr-accessories': Server,
};

interface HeaderProps {
  currentPage: StorePage;
  selectedCategory?: 'all' | ProductCategory;
  products?: Product[];
  cartCount: number;
  overDarkHero?: boolean;
  scrolledOnDark?: boolean;
  onNavigateHome: (section?: string) => void;
  onNavigateAbout?: () => void;
  onNavigateSupport?: () => void;
  onNavigateProducts: (category?: 'all' | ProductCategory) => void;
  onInspectProduct?: (product: Product) => void;
  onOpenContact?: () => void;
  onOpenCart: () => void;
}

export function Header({
  currentPage,
  selectedCategory = 'all',
  products = [],
  cartCount,
  overDarkHero = true,
  scrolledOnDark = false,
  onNavigateHome,
  onNavigateAbout,
  onNavigateSupport,
  onNavigateProducts,
  onInspectProduct,
  onOpenContact,
  onOpenCart,
}: HeaderProps) {
  const [accountOpen, setAccountOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCategoriesExpanded, setMobileCategoriesExpanded] = useState(true);

  const accountMenuRef = useRef<HTMLDivElement | null>(null);
  const categoriesMenuRef = useRef<HTMLDivElement | null>(null);

  const shopifyConfig = resolveBrowserShopifyConfig(
    import.meta.env as Record<string, string | undefined>
  );
  const shopifyAccountUrl = shopifyConfig.domain
    ? `https://${shopifyConfig.domain}/account`
    : null;

  const isProductsActive =
    currentPage === 'products' || currentPage === 'product';
  const activeShopFilterId = mapProductCategoryToShopFilter(selectedCategory);

  // Close popovers on outside click / Escape
  useEffect(() => {
    if (!accountOpen && !categoriesOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        accountOpen &&
        accountMenuRef.current &&
        !accountMenuRef.current.contains(target)
      ) {
        setAccountOpen(false);
      }
      if (
        categoriesOpen &&
        categoriesMenuRef.current &&
        !categoriesMenuRef.current.contains(target)
      ) {
        setCategoriesOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAccountOpen(false);
        setCategoriesOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [accountOpen, categoriesOpen]);

  // Global Cmd+K / Ctrl+K shortcut to open Quick Search & Escape to close mobile menu
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setAccountOpen(false);
        setCategoriesOpen(false);
        setMobileMenuOpen(false);
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [mobileMenuOpen]);

  // Lock body scroll while mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileMenuOpen]);

  const handleSelectCategory = (category: 'all' | ProductCategory) => {
    setCategoriesOpen(false);
    setMobileMenuOpen(false);
    onNavigateProducts(category);
  };

  const handleOpenSearch = () => {
    setAccountOpen(false);
    setCategoriesOpen(false);
    setMobileMenuOpen(false);
    setSearchOpen(true);
  };

  const navTextClass = overDarkHero
    ? 'text-slate-300/90 hover:text-white'
    : 'text-[#334155] hover:text-[#0F172A]';

  const activeNavClass = overDarkHero
    ? 'font-medium text-white'
    : 'font-semibold text-[#0F52BA]';

  const iconCircleClass = (isActiveState: boolean) =>
    `inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
      isActiveState
        ? 'border-cyan-300/60 bg-cyan-400/18 text-white shadow-[0_0_22px_rgba(34,211,238,0.34)]'
        : overDarkHero
          ? 'border-white/15 bg-white/[0.06] text-slate-200 hover:border-cyan-300/55 hover:bg-cyan-400/12 hover:text-white hover:shadow-[0_0_20px_rgba(34,211,238,0.28)]'
          : 'border-slate-300/80 bg-white/80 text-[#0F172A] hover:border-[#0F52BA]'
    }`;

  return (
    <>
      <motion.header
        data-testid="global-navbar"
        initial={{ y: -12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: EASE_CINEMATIC }}
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          overDarkHero
            ? scrolledOnDark
              ? 'border-b border-white/[0.1] bg-[#05080F]/86 text-white backdrop-blur-xl shadow-[0_12px_36px_-12px_rgba(0,0,0,0.75)]'
              : 'border-b border-white/[0.07] bg-black/68 text-white backdrop-blur-md'
            : 'glass-bar text-[#0F172A]'
        }`}
      >
        {/* Sticky High-Contrast Christmas Limited Time Sale Top Bar */}
        <ChristmasAnnouncementBar
          onShopDeals={() => onNavigateProducts('all')}
        />

        {/* Balanced 3-Column Desktop Grid (minmax(0,1fr) | auto | minmax(0,1fr)) keeps Logo dead-center */}
        <div className="mx-auto flex h-[64px] w-full max-w-[1600px] items-center justify-between gap-2 px-4 sm:h-[74px] sm:px-6 lg:grid lg:h-[80px] lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-6 lg:px-10 xl:px-14">
          {/* COL 1 (DESKTOP LEFT): Home, About, Support */}
          <nav
            aria-label="Primary navigation left"
            className="hidden min-w-0 items-center justify-start gap-6 text-[13px] tracking-[0.02em] lg:flex lg:gap-7 xl:gap-10 xl:text-[13.5px]"
          >
            <a
              href="#/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome();
              }}
              aria-current={currentPage === 'home' ? 'page' : undefined}
              className={`relative shrink-0 whitespace-nowrap py-1.5 transition-colors ${navTextClass} ${
                currentPage === 'home' ? activeNavClass : ''
              }`}
            >
              <span>Home</span>
              {currentPage === 'home' ? (
                <motion.span
                  layoutId="header-active-underline"
                  transition={SPRING_SNAPPY}
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] rounded-full ${
                    overDarkHero ? 'bg-cyan-300/95' : 'bg-[#0F52BA]'
                  }`}
                />
              ) : null}
            </a>

            <a
              href="#/about"
              onClick={(e) => {
                e.preventDefault();
                if (onNavigateAbout) {
                  onNavigateAbout();
                } else {
                  onNavigateHome('advantages');
                }
              }}
              aria-current={currentPage === 'about' ? 'page' : undefined}
              className={`relative shrink-0 whitespace-nowrap py-1.5 transition-colors ${navTextClass} ${
                currentPage === 'about' ? activeNavClass : ''
              }`}
            >
              <span>About</span>
              {currentPage === 'about' ? (
                <motion.span
                  layoutId="header-active-underline"
                  transition={SPRING_SNAPPY}
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] rounded-full ${
                    overDarkHero ? 'bg-cyan-300/95' : 'bg-[#0F52BA]'
                  }`}
                />
              ) : null}
            </a>

            <a
              href="#/contact?section=contact-faq"
              onClick={(e) => {
                e.preventDefault();
                if (onNavigateSupport) {
                  onNavigateSupport();
                } else {
                  onNavigateHome('features');
                }
              }}
              className={`shrink-0 whitespace-nowrap py-1.5 transition-colors ${navTextClass}`}
            >
              Support
            </a>
          </nav>

          {/* COL 2 (DEAD-CENTER BRAND LOGO ON DESKTOP, LEFT ON MOBILE) */}
          <motion.a
            href="#/"
            data-testid="navbar-brand-logo"
            onClick={(e) => {
              e.preventDefault();
              setMobileMenuOpen(false);
              onNavigateHome();
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={SPRING_SNAPPY}
            aria-label="EZVIZ WiFi Nugegoda Home"
            className="inline-flex shrink-0 items-center justify-center rounded-xl py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300 lg:justify-self-center"
          >
            <img
              src="/logo.png"
              alt="EZVIZ WiFi Nugegoda"
              className="h-9 w-auto select-none object-contain drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)] sm:h-11 lg:h-12 xl:h-[52px]"
            />
          </motion.a>

          {/* COL 3 (DESKTOP RIGHT): Shop, Categories Dropdown, Contact + Search, Account, Cart (+ Mobile Hamburger) */}
          <div className="flex min-w-0 items-center justify-end gap-2 sm:gap-2.5 lg:gap-5 xl:gap-8">
            <nav
              aria-label="Primary navigation right"
              className="hidden items-center gap-5 text-[13px] tracking-[0.02em] lg:flex lg:gap-6 xl:gap-9 xl:text-[13.5px]"
            >
              <a
                href="#/products"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateProducts('all');
                }}
                aria-current={isProductsActive ? 'page' : undefined}
                className={`relative shrink-0 whitespace-nowrap py-1.5 transition-colors ${navTextClass} ${
                  isProductsActive ? activeNavClass : ''
                }`}
              >
                <span>Shop</span>
                {isProductsActive ? (
                  <motion.span
                    layoutId="header-active-underline"
                    transition={SPRING_SNAPPY}
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] rounded-full ${
                      overDarkHero ? 'bg-cyan-300/95' : 'bg-[#0F52BA]'
                    }`}
                  />
                ) : null}
              </a>

              {/* Categories Dropdown Menu (Glassmorphic Dark Obsidian Panel with 1px Teal Border) */}
              <div ref={categoriesMenuRef} className="relative shrink-0">
                <button
                  type="button"
                  data-testid="header-categories-btn"
                  onClick={() => {
                    setAccountOpen(false);
                    setCategoriesOpen((prev) => !prev);
                  }}
                  aria-haspopup="menu"
                  aria-expanded={categoriesOpen}
                  className={`inline-flex items-center gap-1 whitespace-nowrap py-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300 ${
                    categoriesOpen ? 'text-white' : navTextClass
                  }`}
                >
                  <span>Categories</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      categoriesOpen
                        ? 'rotate-180 text-[#00d4ff]'
                        : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence>
                  {categoriesOpen ? (
                    <motion.div
                      role="menu"
                      aria-label="EZVIZ catalog categories"
                      data-testid="header-categories-dropdown"
                      initial={{ opacity: 0, y: 10, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.2, ease: EASE_CINEMATIC }}
                      className="absolute right-0 mt-3 w-[440px] overflow-hidden rounded-[22px] border border-[#13b5c4]/30 bg-[#050A12]/96 p-3 text-white shadow-[0_28px_72px_-16px_rgba(0,0,0,0.94),0_0_36px_-10px_rgba(0,212,255,0.22),inset_0_1px_0_rgba(165,243,252,0.14)] backdrop-blur-2xl"
                    >
                      {/* Subtle top cyan highlight hairline */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#00d4ff]/55 to-transparent"
                      />

                      <div className="mb-2 flex items-center justify-between border-b border-white/[0.07] px-2.5 pb-2">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#00d4ff]/90">
                          EZVIZ Catalog
                        </span>
                        <span className="text-[10px] text-slate-400 tabular-nums">
                          {HEADER_CATEGORY_ITEMS.length} Categories
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5">
                        {HEADER_CATEGORY_ITEMS.map((item) => {
                          const isSelected =
                            currentPage === 'products' &&
                            activeShopFilterId === item.id;
                          const CategoryIcon =
                            CATEGORY_ICON_MAP[item.id] ?? LayoutGrid;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              role="menuitem"
                              data-testid={`header-cat-${item.id}`}
                              onClick={() => handleSelectCategory(item.category)}
                              className={`group flex items-start gap-2.5 rounded-xl border px-3 py-2 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-cyan-300 ${
                                isSelected
                                  ? 'border-cyan-300/45 bg-cyan-400/14 text-white shadow-[0_0_18px_-6px_rgba(0,212,255,0.45)]'
                                  : 'border-transparent bg-white/[0.015] text-slate-200 hover:border-[#13b5c4]/35 hover:bg-cyan-400/[0.08] hover:text-white'
                              }`}
                            >
                              <CategoryIcon
                                className={`mt-0.5 h-3.5 w-3.5 shrink-0 transition-colors ${
                                  isSelected
                                    ? 'text-[#00d4ff]'
                                    : 'text-slate-400 group-hover:text-[#00d4ff]'
                                }`}
                                aria-hidden="true"
                              />
                              <span className="min-w-0 flex flex-col">
                                <span className="text-xs font-medium tracking-[0.01em]">
                                  {item.label}
                                </span>
                                <span className="mt-0.5 text-[10px] text-slate-400 group-hover:text-slate-300">
                                  {item.shortNote}
                                </span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>

              <a
                href="#/contact"
                onClick={(e) => {
                  e.preventDefault();
                  if (onOpenContact) {
                    onOpenContact();
                  } else {
                    onNavigateHome('why-us');
                  }
                }}
                aria-current={currentPage === 'contact' ? 'page' : undefined}
                className={`relative shrink-0 whitespace-nowrap py-1.5 transition-colors ${navTextClass} ${
                  currentPage === 'contact' ? activeNavClass : ''
                }`}
              >
                <span>Contact</span>
                {currentPage === 'contact' ? (
                  <motion.span
                    layoutId="header-active-underline"
                    transition={SPRING_SNAPPY}
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] rounded-full ${
                      overDarkHero ? 'bg-cyan-300/95' : 'bg-[#0F52BA]'
                    }`}
                  />
                ) : null}
              </a>
            </nav>

            {/* Right Action Cluster: Circular Search + Circular Account + Cart (+ Mobile Hamburger) */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {/* Sleek Circular Search Icon Button */}
              <motion.button
                type="button"
                data-testid="header-search-btn"
                onClick={handleOpenSearch}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.94 }}
                transition={SPRING_SNAPPY}
                aria-label="Quick search EZVIZ products"
                aria-haspopup="dialog"
                aria-expanded={searchOpen}
                className={iconCircleClass(searchOpen)}
              >
                <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              </motion.button>

              {/* Minimalist Frosted Glass User Account Icon Button */}
              <div ref={accountMenuRef} className="relative">
                <motion.button
                  type="button"
                  data-testid="header-account-btn"
                  onClick={() => {
                    setCategoriesOpen(false);
                    setAccountOpen((prev) => !prev);
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.94 }}
                  transition={SPRING_SNAPPY}
                  aria-label="Customer account"
                  aria-haspopup="menu"
                  aria-expanded={accountOpen}
                  className={iconCircleClass(accountOpen)}
                >
                  <User className="h-4 w-4 shrink-0" aria-hidden="true" />
                </motion.button>

                <AnimatePresence>
                  {accountOpen ? (
                    <motion.div
                      role="menu"
                      aria-label="Customer account menu"
                      data-testid="header-account-popover"
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.18, ease: EASE_CINEMATIC }}
                      className="absolute right-0 mt-2.5 w-60 overflow-hidden rounded-2xl border border-[#13b5c4]/25 bg-[#050A12]/96 p-2 text-white shadow-[0_24px_60px_-14px_rgba(0,0,0,0.92),0_0_24px_rgba(34,211,238,0.14)] backdrop-blur-2xl"
                    >
                      <div className="flex items-center gap-2.5 border-b border-white/[0.08] px-3 py-2.5">
                        <img
                          src="/favicon.png"
                          alt=""
                          aria-hidden="true"
                          className="h-5 w-5 shrink-0 rounded object-contain"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-white">
                            EZVIZ Customer Portal
                          </p>
                          <p className="truncate text-[11px] text-slate-400">
                            Orders, warranty &amp; support
                          </p>
                        </div>
                      </div>

                      <div className="mt-1.5 space-y-1">
                        {shopifyAccountUrl ? (
                          <a
                            role="menuitem"
                            href={shopifyAccountUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => setAccountOpen(false)}
                            className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs text-slate-200 transition-colors hover:bg-cyan-400/12 hover:text-white"
                          >
                            <span className="inline-flex items-center gap-2">
                              <User
                                className="h-3.5 w-3.5 text-cyan-300"
                                aria-hidden="true"
                              />
                              <span>My Orders &amp; Account</span>
                            </span>
                            <ExternalLink
                              className="h-3 w-3 text-slate-400"
                              aria-hidden="true"
                            />
                          </a>
                        ) : null}

                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setAccountOpen(false);
                            onOpenCart();
                          }}
                          className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs text-slate-200 transition-colors hover:bg-cyan-400/12 hover:text-white"
                        >
                          <span className="inline-flex items-center gap-2">
                            <ShoppingBag
                              className="h-3.5 w-3.5 text-cyan-300"
                              aria-hidden="true"
                            />
                            <span>View Shopping Cart</span>
                          </span>
                          <span className="font-mono text-[11px] text-cyan-200 tabular-nums">
                            {cartCount}
                          </span>
                        </button>

                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setAccountOpen(false);
                            if (onOpenContact) {
                              onOpenContact();
                            } else if (onNavigateSupport) {
                              onNavigateSupport();
                            }
                          }}
                          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs text-slate-200 transition-colors hover:bg-cyan-400/12 hover:text-white"
                        >
                          <Headphones
                            className="h-3.5 w-3.5 text-cyan-300"
                            aria-hidden="true"
                          />
                          <span>Warranty &amp; Order Support</span>
                        </button>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>

              {/* Minimal Cart Icon Button with Live Badge */}
              <motion.button
                type="button"
                data-testid="header-cart-btn"
                onClick={onOpenCart}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                transition={SPRING_SNAPPY}
                aria-label={`Open shopping cart with ${cartCount} items`}
                className={`inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-medium backdrop-blur-md transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 sm:h-10 sm:px-3.5 ${
                  overDarkHero
                    ? cartCount > 0
                      ? 'border border-cyan-300/45 bg-cyan-400/15 text-white shadow-[0_0_20px_rgba(34,211,238,0.25)] hover:border-cyan-200/70 hover:bg-cyan-400/22'
                      : 'border border-white/15 bg-white/[0.06] text-white hover:border-cyan-300/50 hover:bg-cyan-400/12 hover:shadow-[0_0_18px_rgba(34,211,238,0.22)]'
                    : 'glass-primary-btn text-white'
                }`}
              >
                <ShoppingBag
                  className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4"
                  aria-hidden="true"
                />
                <motion.span
                  key={cartCount}
                  data-testid="header-cart-count"
                  initial={{ scale: 1.35, opacity: 0.65 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={SPRING_SNAPPY}
                  className={`font-mono tabular-nums ${
                    overDarkHero && cartCount > 0 ? 'text-cyan-200' : ''
                  }`}
                >
                  {cartCount}
                </motion.span>
              </motion.button>

              {/* Mobile Hamburger Menu Button (< lg) */}
              <motion.button
                type="button"
                data-testid="header-mobile-menu-btn"
                onClick={() => {
                  setAccountOpen(false);
                  setCategoriesOpen(false);
                  setMobileMenuOpen((prev) => !prev);
                }}
                whileTap={{ scale: 0.94 }}
                transition={SPRING_SNAPPY}
                aria-label={
                  mobileMenuOpen
                    ? 'Close navigation menu'
                    : 'Open navigation menu'
                }
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation-drawer"
                className={`lg:hidden ${iconCircleClass(mobileMenuOpen)}`}
              >
                {mobileMenuOpen ? (
                  <X className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Menu className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
              </motion.button>
            </div>
          </div>
        </div>

        {overDarkHero ? (
          scrolledOnDark ? (
            <ScrollProgressBar darkSurface={true} />
          ) : null
        ) : (
          <ScrollProgressBar darkSurface={false} />
        )}
      </motion.header>

      {/* Mobile Glassmorphic Hamburger Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen ? (
          <motion.div
            key="header-mobile-drawer"
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            data-testid="header-mobile-drawer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 lg:hidden"
          >
            {/* Backdrop */}
            <div
              aria-hidden="true"
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-md"
            />

            {/* Slide-down Obsidian Glass Panel */}
            <motion.nav
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.26, ease: EASE_CINEMATIC }}
              className="relative z-10 mx-3 mt-3 max-h-[calc(100vh-24px)] overflow-y-auto rounded-[24px] border border-[#13b5c4]/30 bg-[#050A12]/97 p-4 text-white shadow-[0_32px_90px_-16px_rgba(0,0,0,0.95),0_0_40px_-12px_rgba(0,212,255,0.2)] backdrop-blur-2xl sm:mx-5"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <img
                  src="/logo.png"
                  alt="EZVIZ WiFi Nugegoda"
                  className="h-8 w-auto object-contain select-none"
                />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-slate-200 transition-colors hover:border-cyan-300/55 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Integrated Quick-Search Trigger inside Mobile Menu */}
              <button
                type="button"
                data-testid="mobile-menu-search-btn"
                onClick={handleOpenSearch}
                className="mt-3.5 flex w-full items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2.5 text-left text-xs text-slate-300 transition-colors hover:border-[#00d4ff]/50 hover:text-white"
              >
                <Search
                  className="h-4 w-4 shrink-0 text-[#00d4ff]"
                  aria-hidden="true"
                />
                <span>Search EZVIZ models (H8c Pro, H80x, HP7...)</span>
              </button>

              {/* Primary Navigation Links */}
              <div className="mt-4 grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigateHome();
                  }}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-colors ${
                    currentPage === 'home'
                      ? 'border-cyan-300/45 bg-cyan-400/14 text-white'
                      : 'border-white/[0.07] bg-white/[0.02] text-slate-200 hover:border-white/20 hover:text-white'
                  }`}
                >
                  <span>Home</span>
                  {currentPage === 'home' ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
                  ) : null}
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectCategory('all')}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-colors ${
                    isProductsActive
                      ? 'border-cyan-300/45 bg-cyan-400/14 text-white'
                      : 'border-white/[0.07] bg-white/[0.02] text-slate-200 hover:border-white/20 hover:text-white'
                  }`}
                >
                  <span>Shop</span>
                  {isProductsActive ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
                  ) : null}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    if (onNavigateAbout) onNavigateAbout();
                    else onNavigateHome('advantages');
                  }}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-colors ${
                    currentPage === 'about'
                      ? 'border-cyan-300/45 bg-cyan-400/14 text-white'
                      : 'border-white/[0.07] bg-white/[0.02] text-slate-200 hover:border-white/20 hover:text-white'
                  }`}
                >
                  <span>About</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    if (onNavigateSupport) onNavigateSupport();
                    else onNavigateHome('features');
                  }}
                  className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-white/20 hover:text-white"
                >
                  <span>Support</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    if (onOpenContact) onOpenContact();
                    else onNavigateHome('why-us');
                  }}
                  className={`col-span-2 flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-colors ${
                    currentPage === 'contact'
                      ? 'border-cyan-300/45 bg-cyan-400/14 text-white'
                      : 'border-white/[0.07] bg-white/[0.02] text-slate-200 hover:border-white/20 hover:text-white'
                  }`}
                >
                  <span>Contact &amp; Nugegoda Showroom</span>
                </button>
              </div>

              {/* Categories Accordion / Full 10-Category List */}
              <div className="mt-4 border-t border-white/[0.08] pt-3.5">
                <button
                  type="button"
                  onClick={() => setMobileCategoriesExpanded((prev) => !prev)}
                  aria-expanded={mobileCategoriesExpanded}
                  className="flex w-full items-center justify-between px-1 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#00d4ff]"
                >
                  <span>Categories</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-200 ${
                      mobileCategoriesExpanded ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {mobileCategoriesExpanded ? (
                  <div
                    data-testid="mobile-categories-list"
                    className="mt-2.5 grid grid-cols-2 gap-1.5"
                  >
                    {HEADER_CATEGORY_ITEMS.map((item) => {
                      const isSelected =
                        currentPage === 'products' &&
                        activeShopFilterId === item.id;
                      const CategoryIcon =
                        CATEGORY_ICON_MAP[item.id] ?? LayoutGrid;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          data-testid={`mobile-cat-${item.id}`}
                          onClick={() => handleSelectCategory(item.category)}
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors ${
                            isSelected
                              ? 'border-cyan-300/45 bg-cyan-400/14 text-white'
                              : 'border-white/[0.07] bg-white/[0.02] text-slate-200 hover:border-[#13b5c4]/40 hover:bg-cyan-400/10 hover:text-white'
                          }`}
                        >
                          <CategoryIcon
                            className={`h-3.5 w-3.5 shrink-0 ${
                              isSelected ? 'text-[#00d4ff]' : 'text-slate-400'
                            }`}
                            aria-hidden="true"
                          />
                          <span className="truncate">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            </motion.nav>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Glassmorphic Quick-Search Modal */}
      <HeaderQuickSearchModal
        open={searchOpen}
        products={products}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(product) => {
          if (onInspectProduct) {
            onInspectProduct(product);
          } else {
            onNavigateProducts('all');
          }
        }}
        onBrowseAll={() => onNavigateProducts('all')}
      />
    </>
  );
}
