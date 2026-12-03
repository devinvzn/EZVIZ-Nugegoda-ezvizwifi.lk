import { motion } from 'motion/react';
import { ShoppingBag } from 'lucide-react';
import { StorePage } from '../utils/storeLogic';
import { BrandLogo } from './BrandLogo';
import {
  EASE_CINEMATIC,
  ScrollProgressBar,
  SPRING_SNAPPY,
} from './MotionPrimitives';

interface HeaderProps {
  currentPage: StorePage;
  cartCount: number;
  overDarkHero?: boolean;
  onNavigateHome: (section?: string) => void;
  onNavigateProducts: () => void;
  onOpenCart: () => void;
}

export function Header({
  currentPage,
  cartCount,
  overDarkHero = false,
  onNavigateHome,
  onNavigateProducts,
  onOpenCart,
}: HeaderProps) {
  const isProductsActive =
    currentPage === 'products' || currentPage === 'product';

  return (
    <motion.header
      initial={{ y: -14, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: EASE_CINEMATIC }}
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        overDarkHero
          ? 'border-b border-white/10 bg-[#060911]/68 text-white backdrop-blur-xl'
          : 'glass-bar text-[#0F172A]'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-2 sm:gap-8 px-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Official EZVIZ WiFi LK Logo (adapts to dark cinematic hero vs light glass) */}
        <motion.a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome();
          }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          transition={SPRING_SNAPPY}
          aria-label="EZVIZ WiFi LK Home"
          className="inline-flex items-center rounded-xl py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F52BA] shrink-0"
        >
          <BrandLogo
            variant={overDarkHero ? 'dark' : 'light'}
            className="h-8 sm:h-9 md:h-10 w-auto"
          />
        </motion.a>

        {/* Zone 2: 4 concise single-line nav links with gliding active indicator */}
        <nav
          aria-label="Primary navigation"
          className={`hidden md:flex items-center gap-7 text-sm font-medium ${
            overDarkHero ? 'text-slate-300' : 'text-[#334155]'
          }`}
        >
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            aria-current={currentPage === 'home' ? 'page' : undefined}
            className={`relative py-1.5 transition-colors whitespace-nowrap shrink-0 ${
              overDarkHero ? 'hover:text-white' : 'hover:text-[#0F172A]'
            } ${
              currentPage === 'home'
                ? overDarkHero
                  ? 'font-semibold text-white'
                  : 'font-semibold text-[#0F52BA]'
                : ''
            }`}
          >
            <span>Home</span>
            {currentPage === 'home' ? (
              <motion.span
                layoutId="header-active-underline"
                transition={SPRING_SNAPPY}
                aria-hidden="true"
                className={`absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full ${
                  overDarkHero ? 'bg-[#38BDF8]' : 'bg-[#0F52BA]'
                }`}
              />
            ) : null}
          </a>
          <a
            href="#/products"
            onClick={(e) => {
              e.preventDefault();
              onNavigateProducts();
            }}
            aria-current={isProductsActive ? 'page' : undefined}
            className={`relative py-1.5 transition-colors whitespace-nowrap shrink-0 ${
              overDarkHero ? 'hover:text-white' : 'hover:text-[#0F172A]'
            } ${isProductsActive ? 'font-semibold text-[#0F52BA]' : ''}`}
          >
            <span>Products</span>
            {isProductsActive ? (
              <motion.span
                layoutId="header-active-underline"
                transition={SPRING_SNAPPY}
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#0F52BA]"
              />
            ) : null}
          </a>
          <a
            href="#why-us"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome('why-us');
            }}
            className={`py-1.5 transition-colors hover:underline underline-offset-4 whitespace-nowrap shrink-0 ${
              overDarkHero ? 'hover:text-white' : 'hover:text-[#0F172A]'
            }`}
          >
            Why Us
          </a>
          <a
            href="#installations"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome('installations');
            }}
            className={`py-1.5 transition-colors hover:underline underline-offset-4 whitespace-nowrap shrink-0 ${
              overDarkHero ? 'hover:text-white' : 'hover:text-[#0F172A]'
            }`}
          >
            Installations
          </a>
        </nav>

        {/* Zone 3: Mobile page toggle + primary Cart action */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={
              currentPage === 'products'
                ? () => onNavigateHome()
                : onNavigateProducts
            }
            className={`md:hidden inline-flex min-h-[38px] items-center rounded-xl px-2 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
              overDarkHero
                ? 'text-slate-200 hover:bg-white/10'
                : 'text-[#0F52BA] hover:bg-white/75'
            }`}
          >
            {currentPage === 'products' ? 'Home' : 'Products'}
          </button>

          <motion.button
            type="button"
            onClick={onOpenCart}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            transition={SPRING_SNAPPY}
            aria-label={`Open shopping cart with ${cartCount} items`}
            className={`inline-flex min-h-[38px] sm:min-h-[40px] items-center gap-1.5 sm:gap-2 rounded-full px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F52BA] whitespace-nowrap shrink-0 ${
              overDarkHero
                ? 'bg-white text-[#070B14] shadow-[0_8px_24px_-8px_rgba(255,255,255,0.45)] hover:bg-slate-100'
                : 'glass-primary-btn text-white'
            }`}
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Cart</span>
            <motion.span
              key={cartCount}
              initial={{ scale: 1.35, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={SPRING_SNAPPY}
              className="font-mono tabular-nums"
            >
              ({cartCount})
            </motion.span>
          </motion.button>
        </div>
      </div>

      <ScrollProgressBar darkSurface={overDarkHero} />
    </motion.header>
  );
}
