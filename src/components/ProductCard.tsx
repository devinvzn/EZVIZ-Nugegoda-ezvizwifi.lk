import { MessageCircle, ShoppingBag } from 'lucide-react';
import { Product } from '../data/products';
import {
  buildWhatsAppSingleProductMessage,
  formatLKR,
} from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';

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

  return (
    <article className="glass-card group flex flex-col overflow-hidden rounded-2xl transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-white/85">
      <button
        type="button"
        onClick={() => onInspect(product)}
        aria-label={`Inspect specifications for ${product.name}`}
        className="block w-full text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0F52BA]"
      >
        <ProductVisual
          name={product.name}
          sku={product.sku}
          image={product.image}
          className="aspect-[4/3] w-full"
        />
      </button>

      <div className="flex flex-1 flex-col p-5">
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
                  {formatLKR(product.basePrice)}
                </span>
                {product.compareAtPrice ? (
                  <span className="font-mono text-xs text-[#64748B] line-through tabular-nums">
                    {formatLKR(product.compareAtPrice)}
                  </span>
                ) : null}
              </>
            )}
          </div>

          <div className="mt-3.5 flex items-center gap-2">
            {isComingSoon ? (
              <button
                type="button"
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
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onQuickAdd(product)}
                aria-label={`Add ${product.name} to cart`}
                className="glass-primary-btn inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition-all whitespace-nowrap"
              >
                <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Add to Cart</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onInspect(product)}
              aria-label={`Options and specifications for ${product.name}`}
              className="glass-subtle inline-flex min-h-[40px] items-center justify-center rounded-xl px-3 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-white/90 whitespace-nowrap"
            >
              {isComingSoon ? 'Details' : 'Options'}
            </button>

            {!isComingSoon ? (
              <button
                type="button"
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
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
