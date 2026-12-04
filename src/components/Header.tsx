import { motion } from 'motion/react';
import { ShoppingBag } from 'lucide-react';
import { StorePage } from '../utils/storeLogic';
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
  onNavigateProducts: () => void;
  onNavigateCameras?: () => void;
  onOpenContact?: () => void;
  onOpenCart: () => void;
}

export function Header({
  currentPage,
  cartCount,
  overDarkHero = false,
  scrolledOnDark = false,
  onNavigateHome,
  onNavigateProducts,
  onNavigateCameras,
  onOpenContact,
  onOpenCart,
}: HeaderProps) {
  const isProductsActive =
    currentPage === 'products' || currentPage === 'product';

  const navTextClass = overDarkHero
    ? 'text-slate-300/90 hover:text-white'
    : 'text-[#334155] hover:text-[#0F172A]';

  const activeNavClass = overDarkHero
    ? 'font-medium text-white'
    : 'font-semibold text-[#0F52BA]';

  return (
    <motion.header
      initial={{ y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: EASE_CINEMATIC }}
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        overDarkHero
          ? scrolledOnDark
            ? 'border-b border-white/[0.08] bg-[#05080F]/80 text-white backdrop-blur-xl'
            : 'bg-gradient-to-b from-[#05080F]/75 via-[#05080F]/25 to-transparent text-white'
          : 'glass-bar text-[#0F172A]'
      }`}
    >
      <div className="mx-auto flex h-16 sm:h-[72px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-8">
        {/* LEFT LINKS: Home, About, Support */}
        <nav
          aria-label="Primary navigation left"
          className="hidden md:flex items-center gap-7 lg:gap-9 text-[13px] tracking-[0.02em]"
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
                  overDarkHero ? 'bg-sky-300/90' : 'bg-[#0F52BA]'
                }`}
              />
            ) : null}
          </a>

          <a
            href="#advantages"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome('advantages');
            }}
            className={`py-1.5 transition-colors whitespace-nowrap shrink-0 ${navTextClass}`}
          >
            About
          </a>

          <a
            href="#features"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome('features');
            }}
            className={`py-1.5 transition-colors whitespace-nowrap shrink-0 ${navTextClass}`}
          >
            Support
          </a>
        </nav>

        {/* CENTER BRAND LOGO: EZVIZ WiFi */}
        <motion.a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome();
          }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          transition={SPRING_SNAPPY}
          aria-label="EZVIZ WiFi Home"
          className="inline-flex items-center justify-center gap-2.5 rounded-xl py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400 whitespace-nowrap shrink-0 md:justify-self-center"
        >
          {/* Minimal geometric iris mark */}
          <svg
            viewBox="0 0 28 28"
            className="h-6 w-6 shrink-0"
            aria-hidden="true"
          >
            <circle
              cx="14"
              cy="14"
              r="11.5"
              fill="none"
              stroke={overDarkHero ? 'rgba(255,255,255,0.88)' : '#0F52BA'}
              strokeWidth="1.5"
            />
            <circle
              cx="14"
              cy="14"
              r="5.2"
              fill="none"
              stroke={overDarkHero ? '#38BDF8' : '#0F52BA'}
              strokeWidth="1.6"
            />
            <circle
              cx="14"
              cy="14"
              r="2"
              fill={overDarkHero ? '#E0F2FE' : '#0F52BA'}
            />
          </svg>
          <span
            className={`font-display text-base sm:text-[17px] font-semibold tracking-[0.06em] ${
              overDarkHero ? 'text-white' : 'text-[#0F172A]'
            }`}
          >
            EZVIZ{' '}
            <span
              className={
                overDarkHero
                  ? 'font-normal text-sky-300'
                  : 'font-medium text-[#0F52BA]'
              }
            >
              WiFi
            </span>
          </span>
        </motion.a>

        {/* RIGHT LINKS: Shop, Cameras, Contact + Subtle Cart Trigger */}
        <div className="flex items-center justify-end gap-2.5 md:gap-7 lg:gap-9 shrink-0">
          <nav
            aria-label="Primary navigation right"
            className="hidden md:flex items-center gap-7 lg:gap-9 text-[13px] tracking-[0.02em]"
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
                    overDarkHero ? 'bg-sky-300/90' : 'bg-[#0F52BA]'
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
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                if (onOpenContact) {
                  onOpenContact();
                } else {
                  onNavigateHome('why-us');
                }
              }}
              className={`py-1.5 transition-colors whitespace-nowrap shrink-0 ${navTextClass}`}
            >
              Contact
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
            className={`md:hidden inline-flex min-h-[38px] items-center rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
              overDarkHero
                ? 'text-slate-200 hover:bg-white/10'
                : 'text-[#0F52BA] hover:bg-white/75'
            }`}
          >
            {currentPage === 'products' ? 'Home' : 'Shop'}
          </button>

          {/* Minimal Cart Icon Button */}
          <motion.button
            type="button"
            onClick={onOpenCart}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            transition={SPRING_SNAPPY}
            aria-label={`Open shopping cart with ${cartCount} items`}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 whitespace-nowrap shrink-0 ${
              overDarkHero
                ? 'border border-white/15 bg-white/[0.06] text-white hover:border-white/30 hover:bg-white/[0.12]'
                : 'glass-primary-btn text-white'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <motion.span
              key={cartCount}
              initial={{ scale: 1.3, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={SPRING_SNAPPY}
              className="font-mono tabular-nums"
            >
              {cartCount}
            </motion.span>
          </motion.button>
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
