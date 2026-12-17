import { useState } from 'react';
import { motion } from 'motion/react';
import { Check, MessageCircle, ShoppingBag } from 'lucide-react';
import { Product } from '../data/products';
import {
  buildWhatsAppSingleProductMessage,
  formatLKR,
} from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';
import {
  CHRISTMAS_SALE_CONFIG,
  ENABLE_CHRISTMAS_SALE,
} from '../config/seasonal';
import { resolveProductChristmasDeal } from '../utils/christmasSaleLogic';
import { KokoInstallmentLine } from './KokoInstallmentLine';
import { SpecularGlassCard, SPRING_SNAPPY } from './MotionPrimitives';

interface ProductCardProps {
  product: Product;
  onInspect: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onWhatsAppOrder: (title: string, message: string) => void;
}

export function ProductCard({
  product,
  onInspect,
  onQuickAdd,
  onWhatsAppOrder,
}: ProductCardProps) {
  const isComingSoon = !product.inStock || product.basePrice <= 0;
  const deal = resolveProductChristmasDeal(product);
  const showChristmasDeal = ENABLE_CHRISTMAS_SALE && deal.isDiscounted && !isComingSoon;
  const [justAdded, setJustAdded] = useState(false);

  const handleQuickAddClick = () => {
    onQuickAdd(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <SpecularGlassCard
      as="article"
      liftY={-5}
      className="glass-card group flex h-full flex-col overflow-hidden rounded-2xl transition-shadow duration-300 hover:bg-white/90 hover:shadow-[0_24px_48px_-24px_rgba(15,82,186,0.24)]"
    >
      <button
        type="button"
        onClick={() => onInspect(product)}
        aria-label={`Inspect specifications for ${product.name}`}
        className="relative block w-full text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0F52BA]"
      >
        {showChristmasDeal ? (
          <span className="absolute left-3 top-3 z-20 inline-flex items-center gap-1 rounded-full bg-[#8F1222] px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
            {CHRISTMAS_SALE_CONFIG.dealBadgeLabel}
            {deal.savingsPercent ? ` −${deal.savingsPercent}%` : ''}
          </span>
        ) : null}
        <ProductVisual
          name={product.name}
          sku={product.sku}
          image={product.image}
          className="aspect-[4/3] w-full"
        />
      </button>

      <div className="relative z-20 flex flex-1 flex-col p-5">
        <p className="text-xs font-medium text-[#475569]">
          <span>{product.categoryLabel}</span>
          <span className="mx-1.5" aria-hidden="true">
            ·
          </span>
          <span className={isComingSoon ? 'font-semibold text-[#B45309]' : ''}>
            {isComingSoon
              ? 'Coming Soon'
              : product.isBestSeller
                ? 'Best Seller'
                : 'In Stock'}
          </span>
        </p>

        <h3 className="mt-1.5 text-base font-semibold leading-snug text-[#0F172A]">
          <button
            type="button"
            onClick={() => onInspect(product)}
            className="text-left transition-colors hover:text-[#0F52BA]"
          >
            {product.name}
          </button>
        </h3>

        <p className="mt-1 font-mono text-xs text-[#475569]">
          {product.shortSpec}
        </p>

        <div className="mt-auto pt-5">
          <div className="flex items-baseline gap-2.5 border-t border-[#0F172A]/8 pt-4">
            {isComingSoon ? (
              <span className="font-mono text-sm font-semibold text-[#B45309]">
                Coming Soon
              </span>
            ) : (
              <>
                <span className="font-mono text-base font-semibold text-[#0F172A] tabular-nums">
                  {formatLKR(deal.salePrice)}
                </span>
                {deal.isDiscounted && deal.originalPrice ? (
                  <span className="font-mono text-xs text-[#64748B] line-through tabular-nums">
                    {formatLKR(deal.originalPrice)}
                  </span>
                ) : null}
              </>
            )}
          </div>

          {!isComingSoon && deal.salePrice > 0 ? (
            <KokoInstallmentLine
              price={deal.salePrice}
              size="card"
              theme="light"
              testId="card-koko-installment"
              className="mt-1.5"
            />
          ) : null}

          <div className="mt-3.5 flex items-center gap-2">
            {isComingSoon ? (
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                transition={SPRING_SNAPPY}
                onClick={() => {
                  const msg = buildWhatsAppSingleProductMessage({
                    productName: product.name,
                    sku: product.sku,
                    variantLabel: product.variants[0].label,
                    unitPrice: 0,
                    includeInstallation: false,
                  });
                  onWhatsAppOrder(`Pre-Order Inquiry — ${product.name}`, msg);
                }}
                aria-label={`Notify on WhatsApp for ${product.name}`}
                className="glass-whatsapp-btn inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition-all whitespace-nowrap"
              >
                <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Notify on WhatsApp</span>
              </motion.button>
            ) : (
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                transition={SPRING_SNAPPY}
                onClick={handleQuickAddClick}
                aria-label={`Add ${product.name} to cart`}
                className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition-all whitespace-nowrap ${
                  justAdded ? 'glass-whatsapp-btn' : 'glass-primary-btn'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Added</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Add to Cart</span>
                  </>
                )}
              </motion.button>
            )}

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
              onClick={() => onInspect(product)}
              aria-label={`Options and specifications for ${product.name}`}
              className="glass-subtle inline-flex min-h-[40px] items-center justify-center rounded-xl px-3 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-white/95 whitespace-nowrap"
            >
              {isComingSoon ? 'Details' : 'Options'}
            </motion.button>

            {!isComingSoon ? (
              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.94 }}
                transition={SPRING_SNAPPY}
                onClick={() => {
                  const msg = buildWhatsAppSingleProductMessage({
                    productName: product.name,
                    sku: product.sku,
                    variantLabel: product.variants[0].label,
                    unitPrice: product.basePrice,
                    includeInstallation: false,
                  });
                  onWhatsAppOrder(`WhatsApp Order — ${product.name}`, msg);
                }}
                aria-label={`Order ${product.name} on WhatsApp`}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#15803D]/40 bg-white/70 text-[#15803D] transition-colors hover:bg-[#15803D] hover:text-white"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
              </motion.button>
            ) : null}
          </div>
        </div>
      </div>
    </SpecularGlassCard>
  );
}
