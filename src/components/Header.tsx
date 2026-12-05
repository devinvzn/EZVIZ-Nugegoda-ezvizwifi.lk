import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ExternalLink,
  Headphones,
  ShoppingBag,
  User,
} from 'lucide-react';
import { StorePage } from '../utils/storeLogic';
import { resolveBrowserShopifyConfig } from '../shopify/shopifyUtils';
import {
  EASE_CINEMATIC,
  ScrollProgressBar,
  SPRING_SNAPPY,
} from './MotionPrimitives';

interface HeaderProps {
  currentPage: StorePage;
  cartCount: number;
  overDarkHero?: boolean;
  scrolledOnDark?: boolean;
  onNavigateHome: (section?: string) => void;
  onNavigateAbout?: () => void;
  onNavigateSupport?: () => void;
  onNavigateProducts: () => void;
  onNavigateCameras?: () => void;
  onOpenContact?: () => void;
  onOpenCart: () => void;
}

export function Header({
  currentPage,
  cartCount,
  overDarkHero = true,
  scrolledOnDark = false,
  onNavigateHome,
  onNavigateAbout,
  onNavigateSupport,
  onNavigateProducts,
  onNavigateCameras,
  onOpenContact,
  onOpenCart,
}: HeaderProps) {
  const [accountOpen, setAccountOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);

  const shopifyConfig = resolveBrowserShopifyConfig(
    import.meta.env as Record<string, string | undefined>
  );
  const shopifyAccountUrl = shopifyConfig.domain
    ? `https://${shopifyConfig.domain}/account`
    : null;

  const isProductsActive =
    currentPage === 'products' || currentPage === 'product';

  useEffect(() => {
    if (!accountOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(e.target as Node)
      ) {
        setAccountOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [accountOpen]);

  const navTextClass = overDarkHero
    ? 'text-slate-300/90 hover:text-white'
    : 'text-[#334155] hover:text-[#0F172A]';

  const activeNavClass = overDarkHero
    ? 'font-medium text-white'
    : 'font-semibold text-[#0F52BA]';

  return (
    <motion.header
      data-testid="global-navbar"
      initial={{ y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: EASE_CINEMATIC }}
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        overDarkHero
          ? scrolledOnDark
            ? 'border-b border-white/[0.1] bg-[#05080F]/82 text-white backdrop-blur-xl shadow-[0_12px_36px_-12px_rgba(0,0,0,0.7)]'
            : 'border-b border-white/[0.07] bg-black/60 text-white backdrop-blur-md'
          : 'glass-bar text-[#0F172A]'
      }`}
    >
      <div className="mx-auto flex h-[72px] sm:h-[78px] lg:h-[84px] w-full max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-4 lg:gap-8 lg:px-10 xl:px-14">
        {/* LEFT NAVIGATION GROUP: Home, About, Support */}
        <nav
          aria-label="Primary navigation left"
          className="hidden md:flex items-center justify-start gap-4 lg:gap-8 xl:gap-11 text-[12.5px] lg:text-[13.5px] tracking-[0.02em]"
        >
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            aria-current={currentPage === 'home' ? 'page' : undefined}
            className={`relative py-1.5 transition-colors whitespace-nowrap shrink-0 ${navTextClass} ${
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
            className={`relative py-1.5 transition-colors whitespace-nowrap shrink-0 ${navTextClass} ${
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
            className={`py-1.5 transition-colors whitespace-nowrap shrink-0 ${navTextClass}`}
          >
            Support
          </a>
        </nav>

        {/* CENTER PRIMARY BRAND LOGO: Scaled up for crisp NUGEGODA legibility */}
        <motion.a
          href="#/"
          data-testid="navbar-brand-logo"
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome();
          }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          transition={SPRING_SNAPPY}
          aria-label="EZVIZ WiFi Nugegoda Home"
          className="inline-flex items-center justify-center rounded-xl py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300 shrink-0 md:justify-self-center"
        >
          <img
            src="/logo.png"
            alt="EZVIZ WiFi Nugegoda"
            className="h-10 sm:h-11 md:h-10 lg:h-12 xl:h-[54px] w-auto object-contain select-none drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]"
          />
        </motion.a>

        {/* RIGHT NAVIGATION GROUP: Shop, Cameras, Contact + Account Icon + Cart Badge */}
        <div className="flex items-center justify-end gap-2 md:gap-4 lg:gap-7 xl:gap-10 shrink-0">
          <nav
            aria-label="Primary navigation right"
            className="hidden md:flex items-center gap-4 lg:gap-8 xl:gap-11 text-[12.5px] lg:text-[13.5px] tracking-[0.02em]"
          >
            <a
              href="#/products"
              onClick={(e) => {
                e.preventDefault();
                onNavigateProducts();
              }}
              aria-current={isProductsActive ? 'page' : undefined}
              className={`relative py-1.5 transition-colors whitespace-nowrap shrink-0 ${navTextClass} ${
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

            <a
              href="#categories"
              onClick={(e) => {
                e.preventDefault();
                if (onNavigateCameras) {
                  onNavigateCameras();
                } else {
                  onNavigateHome('categories');
                }
              }}
              className={`py-1.5 transition-colors whitespace-nowrap shrink-0 ${navTextClass}`}
            >
              Cameras
            </a>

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
              className={`relative py-1.5 transition-colors whitespace-nowrap shrink-0 ${navTextClass} ${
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

          {/* Mobile Shop toggle */}
          <button
            type="button"
            onClick={
              currentPage === 'products'
                ? () => onNavigateHome()
                : onNavigateProducts
            }
            className={`md:hidden inline-flex min-h-[38px] items-center rounded-lg px-2 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
              overDarkHero
                ? 'text-slate-200 hover:bg-white/10 hover:text-white'
                : 'text-[#0F52BA] hover:bg-white/75'
            }`}
          >
            {currentPage === 'products' ? 'Home' : 'Shop'}
          </button>

          {/* Right Action Cluster: Account Icon + Cart Icon */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Minimalist Frosted Glass User Account Icon Button */}
            <div ref={accountMenuRef} className="relative">
              <motion.button
                type="button"
                data-testid="header-account-btn"
                onClick={() => setAccountOpen((prev) => !prev)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.94 }}
                transition={SPRING_SNAPPY}
                aria-label="Customer account"
                aria-haspopup="menu"
                aria-expanded={accountOpen}
                className={`inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
                  accountOpen
                    ? 'border-cyan-300/60 bg-cyan-400/18 text-white shadow-[0_0_22px_rgba(34,211,238,0.34)]'
                    : overDarkHero
                      ? 'border-white/15 bg-white/[0.06] text-slate-200 hover:border-cyan-300/55 hover:bg-cyan-400/12 hover:text-white hover:shadow-[0_0_20px_rgba(34,211,238,0.28)]'
                      : 'border-slate-300/80 bg-white/80 text-[#0F172A] hover:border-[#0F52BA]'
                }`}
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
                    className="absolute right-0 mt-2.5 w-60 overflow-hidden rounded-2xl border border-white/[0.12] bg-[#080F1E]/95 p-2 text-white shadow-[0_24px_60px_-14px_rgba(0,0,0,0.9),0_0_24px_rgba(34,211,238,0.14)] backdrop-blur-2xl"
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
              className={`inline-flex h-9 sm:h-10 items-center gap-1.5 rounded-full px-3 sm:px-3.5 text-xs font-medium backdrop-blur-md transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap shrink-0 ${
                overDarkHero
                  ? cartCount > 0
                    ? 'border border-cyan-300/45 bg-cyan-400/15 text-white shadow-[0_0_20px_rgba(34,211,238,0.25)] hover:border-cyan-200/70 hover:bg-cyan-400/22'
                    : 'border border-white/15 bg-white/[0.06] text-white hover:border-cyan-300/50 hover:bg-cyan-400/12 hover:shadow-[0_0_18px_rgba(34,211,238,0.22)]'
                  : 'glass-primary-btn text-white'
              }`}
            >
              <ShoppingBag
                className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0"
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
  );
}
