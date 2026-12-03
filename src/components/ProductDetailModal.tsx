import { useEffect, useState } from 'react';
import { MessageCircle, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { Product, STORE_INFO } from '../data/products';
import {
  buildWhatsAppSingleProductMessage,
  formatLKR,
} from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (params: {
    product: Product;
    variantId: string;
    includeInstallation: boolean;
    quantity: number;
  }) => void;
  onWhatsAppOrder: (title: string, message: string) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onWhatsAppOrder,
}: ProductDetailModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [includeInstallation, setIncludeInstallation] = useState(false);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants[0]?.id ?? '');
      setIncludeInstallation(false);
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];
  const installDelta =
    product.installationEligible && includeInstallation
      ? STORE_INFO.standardInstallFeePerUnit
      : 0;
  const unitPrice = product.basePrice + activeVariant.priceDelta + installDelta;
  const totalPrice = unitPrice * quantity;

  const handleAdd = () => {
    onAddToCart({
      product,
      variantId: activeVariant.id,
      includeInstallation: product.installationEligible && includeInstallation,
      quantity,
    });
    onClose();
  };

  const handleDirectWhatsApp = () => {
    const message = buildWhatsAppSingleProductMessage({
      productName: product.name,
      sku: product.sku,
      variantLabel: activeVariant.label,
      unitPrice,
      includeInstallation: product.installationEligible && includeInstallation,
    });
    onWhatsAppOrder(`WhatsApp Order — ${product.name}`, message);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="glass-modal relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/75 bg-white/72 px-6 py-4 backdrop-blur-xl">
          <p className="text-xs font-medium text-[#475569]">
            <span>{product.categoryLabel}</span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span className="font-mono">{product.sku}</span>
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#475569] transition-colors hover:bg-white/80 hover:text-[#0F172A] focus-visible:outline-2 focus-visible:outline-[#0F52BA]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-8 p-6 lg:grid-cols-12 lg:p-8">
          {/* Left column: Visual + Technical Specifications */}
          <div className="space-y-6 lg:col-span-6">
            <ProductVisual
              name={product.name}
              sku={product.sku}
              image={product.image}
              className="aspect-[4/3] w-full rounded-xl"
            />

            <div>
              <h3 className="text-sm font-semibold text-[#0F172A]">
                Hardware Specifications
              </h3>
              <dl className="mt-3 divide-y divide-[#0F172A]/8 border-y border-[#0F172A]/8 text-sm">
                {product.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="grid grid-cols-12 gap-3 py-2.5"
                  >
                    <dt className="col-span-5 text-[#475569]">{spec.label}</dt>
                    <dd className="col-span-7 font-mono text-xs font-medium text-[#0F172A] tabular-nums sm:text-[13px]">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Right column: Contiguous Purchase Module */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div className="space-y-6">
              <div>
                <p className="text-xs font-medium text-[#475569]">
                  {product.inStock ? 'In Stock at Nugegoda Showroom' : 'Pre-Order'}
                  <span className="mx-2" aria-hidden="true">
                    ·
                  </span>
                  {product.warranty}
                </p>
                <h2
                  id="pdp-title"
                  className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A]"
                >
                  {product.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  {product.description}
                </p>
              </div>

              {/* Price display */}
              <div className="flex items-baseline gap-3 border-y border-[#0F172A]/8 py-4">
                <span className="font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">
                  {formatLKR(unitPrice)}
                </span>
                {product.compareAtPrice && activeVariant.priceDelta === 0 && !includeInstallation ? (
                  <span className="font-mono text-sm text-[#64748B] line-through tabular-nums">
                    {formatLKR(product.compareAtPrice)}
                  </span>
                ) : null}
                <span className="text-xs text-[#475569]">per unit</span>
              </div>

              {/* Storage / Package Variant Selector */}
              <div>
                <p className="text-xs font-semibold text-[#0F172A]">
                  Select Package
                </p>
                <div
                  className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3"
                  role="radiogroup"
                  aria-label="Select storage package"
                >
                  {product.variants.map((variant) => {
                    const isSelected = variant.id === activeVariant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`flex flex-col items-start rounded-xl border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#0F52BA] ${
                          isSelected
                            ? 'border-[#0F52BA] bg-[#0F52BA]/8 text-[#0F172A]'
                            : 'border-white/80 bg-white/60 text-[#475569] hover:bg-white/85'
                        }`}
                      >
                        <span className="text-xs font-semibold text-[#0F172A] whitespace-nowrap">
                          {variant.label}
                        </span>
                        <span className="mt-0.5 font-mono text-[11px] text-[#475569] tabular-nums">
                          {variant.priceDelta === 0
                            ? variant.note
                            : `+ ${formatLKR(variant.priceDelta)}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional On-Site Installation Toggle */}
              {product.installationEligible ? (
                <label className="glass-subtle flex cursor-pointer items-start gap-3 rounded-xl p-4 transition-colors hover:bg-white/75">
                  <input
                    type="checkbox"
                    checked={includeInstallation}
                    onChange={(e) => setIncludeInstallation(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#0F52BA] focus:ring-[#0F52BA]"
                  />
                  <div className="flex-1 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#0F172A]">
                        Add Nugegoda / Colombo Installation
                      </span>
                      <span className="font-mono text-xs font-medium text-[#0F172A] tabular-nums whitespace-nowrap">
                        + {formatLKR(STORE_INFO.standardInstallFeePerUnit)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#475569]">
                      Wall mounting, Wi-Fi pairing, EZVIZ app configuration, and
                      motion zone tuning by our technician.
                    </p>
                  </div>
                </label>
              ) : null}

              {/* Quantity & Purchase Actions */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between gap-4">
                  <div className="glass-subtle inline-flex items-center rounded-xl">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="inline-flex h-11 w-11 items-center justify-center text-[#0F172A] hover:bg-white/70 disabled:opacity-40"
                      disabled={quantity <= 1}
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span
                      className="w-10 text-center font-mono text-sm font-semibold text-[#0F172A] tabular-nums"
                      aria-live="polite"
                    >
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                      aria-label="Increase quantity"
                      className="inline-flex h-11 w-11 items-center justify-center text-[#0F172A] hover:bg-white/70"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-[#475569]">Line Total</p>
                    <p className="font-mono text-base font-semibold text-[#0F172A] tabular-nums">
                      {formatLKR(totalPrice)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={handleAdd}
                    className="glass-primary-btn inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F52BA] whitespace-nowrap"
                  >
                    <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Add to Cart</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDirectWhatsApp}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#15803D]/55 bg-white/70 px-5 py-2.5 text-sm font-semibold text-[#15803D] backdrop-blur-md transition-colors hover:bg-[#15803D] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D] whitespace-nowrap"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Order on WhatsApp</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
