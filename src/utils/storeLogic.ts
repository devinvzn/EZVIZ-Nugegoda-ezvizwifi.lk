import { CATEGORY_OPTIONS, Product, ProductCategory, STORE_INFO } from '../data/products';

export type StorePage =
  | 'home'
  | 'products'
  | 'product'
  | 'about'
  | 'contact'
  | 'refund-policy'
  | 'privacy-policy'
  | 'terms';

export interface StoreRoute {
  page: StorePage;
  category: 'all' | ProductCategory;
  productId?: string;
  section?: string;
}

const VALID_CATEGORIES = new Set<string>(CATEGORY_OPTIONS.map((c) => c.id));

export function parseStoreHash(rawHash: string): StoreRoute {
  const cleaned = rawHash.replace(/^#/, '').trim();
  if (!cleaned || cleaned === '/' || cleaned === 'top') {
    return { page: 'home', category: 'all' };
  }

  const [pathOnly] = cleaned.split('?');
  const normalizedPath = pathOnly.replace(/^\/+|\/+$/g, '').toLowerCase();

  if (
    normalizedPath === 'refund-policy' ||
    normalizedPath === 'return-policy' ||
    normalizedPath === 'returns-policy' ||
    normalizedPath === 'warranty-policy'
  ) {
    return { page: 'refund-policy', category: 'all' };
  }

  if (normalizedPath === 'privacy-policy' || normalizedPath === 'privacy') {
    return { page: 'privacy-policy', category: 'all' };
  }

  if (
    normalizedPath === 'terms' ||
    normalizedPath === 'terms-and-conditions' ||
    normalizedPath === 'terms-of-service'
  ) {
    return { page: 'terms', category: 'all' };
  }

  if (
    cleaned === '/about' ||
    cleaned === 'about' ||
    cleaned.startsWith('/about?') ||
    cleaned.startsWith('about?')
  ) {
    return { page: 'about', category: 'all' };
  }

  if (
    cleaned === '/contact' ||
    cleaned === 'contact' ||
    cleaned.startsWith('/contact?') ||
    cleaned.startsWith('contact?') ||
    cleaned === '/support' ||
    cleaned === 'support'
  ) {
    const [, queryString = ''] = cleaned.split('?');
    const params = new URLSearchParams(queryString);
    const section =
      params.get('section') ||
      (cleaned === '/support' || cleaned === 'support' ? 'contact-faq' : undefined);
    return { page: 'contact', category: 'all', section };
  }

  // Dedicated product detail page: #/products/<handle> or #/product/<id>
  const productMatch = cleaned.match(/^\/?products?\/([^/?#]+)/i);
  if (productMatch && productMatch[1]) {
    let decoded = productMatch[1];
    try {
      decoded = decodeURIComponent(productMatch[1]);
    } catch {
      decoded = productMatch[1];
    }
    return {
      page: 'product',
      category: 'all',
      productId: decoded,
    };
  }

  if (
    cleaned === '/products' ||
    cleaned === 'products' ||
    cleaned.startsWith('/products?') ||
    cleaned.startsWith('products?') ||
    cleaned === '/shop' ||
    cleaned === 'shop' ||
    cleaned.startsWith('/shop?') ||
    cleaned.startsWith('shop?')
  ) {
    const [, queryString = ''] = cleaned.split('?');
    const params = new URLSearchParams(queryString);
    const catParam = params.get('category') ?? 'all';
    const category = VALID_CATEGORIES.has(catParam)
      ? (catParam as 'all' | ProductCategory)
      : 'all';
    return { page: 'products', category };
  }

  // Home page section anchor (e.g. #why-us, #installations, #categories)
  const section = cleaned.replace(/^\//, '');
  return { page: 'home', category: 'all', section };
}

export function buildStorePath(route: {
  page: StorePage;
  category?: 'all' | ProductCategory;
  productId?: string;
  section?: string;
}): string {
  if (route.page === 'refund-policy') {
    return '/refund-policy';
  }
  if (route.page === 'privacy-policy') {
    return '/privacy-policy';
  }
  if (route.page === 'terms') {
    return '/terms';
  }
  if (route.page === 'about') {
    return '/about';
  }
  if (route.page === 'contact') {
    if (route.section) {
      return `/contact?section=${encodeURIComponent(route.section)}`;
    }
    return '/contact';
  }
  if (route.page === 'product' && route.productId) {
    return `/products/${encodeURIComponent(route.productId)}`;
  }
  if (route.page === 'products') {
    if (route.category && route.category !== 'all') {
      return `/products?category=${encodeURIComponent(route.category)}`;
    }
    return '/products';
  }
  if (route.section) {
    return `/#${route.section}`;
  }
  return '/';
}

export function parseStoreLocation(
  pathname: string,
  search = '',
  hash = ''
): StoreRoute {
  const cleanHash = (hash || '').trim();
  // Backward-compatible redirect support for legacy hash URLs (e.g. #/products, #/about)
  if (cleanHash.startsWith('#/')) {
    return parseStoreHash(cleanHash);
  }

  const normalizedPath = (pathname || '/').replace(/\/+$/, '') || '/';
  if (normalizedPath !== '/') {
    return parseStoreHash(`${normalizedPath}${search || ''}`);
  }

  if (cleanHash && cleanHash !== '#') {
    return parseStoreHash(cleanHash);
  }

  return { page: 'home', category: 'all' };
}

export function buildStoreHash(route: {
  page: StorePage;
  category?: 'all' | ProductCategory;
  productId?: string;
  section?: string;
}): string {
  const path = buildStorePath(route);
  if (path.startsWith('/#')) {
    return path.slice(1);
  }
  return `#${path}`;
}

export type SortOption = 'featured' | 'price-asc' | 'price-desc';
export type DeliveryZone = 'pickup' | 'colombo' | 'islandwide';
export type PaymentMethod = 'bank-transfer' | 'store-pickup' | 'shopify';

export interface CartItem {
  key: string;
  productId: string;
  sku: string;
  name: string;
  variantId: string;
  variantLabel: string;
  shopifyVariantId?: string;
  unitBasePrice: number;
  variantDelta: number;
  includeInstallation: boolean;
  installationFeePerUnit: number;
  quantity: number;
  image?: string;
}

export interface CartTotals {
  itemCount: number;
  hardwareSubtotal: number;
  installationSubtotal: number;
  subtotal: number;
  deliveryFee: number;
  freeDeliveryQualified: boolean;
  amountToFreeDelivery: number;
  grandTotal: number;
}

export interface CheckoutFormValues {
  fullName: string;
  phone: string;
  paymentMethod: PaymentMethod;
  deliveryZone: DeliveryZone;
  district: string;
  address: string;
  notes: string;
}

export interface CheckoutValidationErrors {
  fullName?: string;
  phone?: string;
  district?: string;
  address?: string;
}

export interface PlacedOrder {
  orderNumber: string;
  createdAtIso: string;
  customer: CheckoutFormValues;
  items: CartItem[];
  totals: CartTotals;
}

export function formatLKR(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  return `LKR ${safe.toLocaleString('en-LK')}`;
}

export function getCartItemUnitPrice(item: CartItem): number {
  const install = item.includeInstallation ? item.installationFeePerUnit : 0;
  return item.unitBasePrice + item.variantDelta + install;
}

export function calculateCartTotals(
  items: CartItem[],
  deliveryZone: DeliveryZone
): CartTotals {
  let itemCount = 0;
  let hardwareSubtotal = 0;
  let installationSubtotal = 0;

  for (const item of items) {
    const qty = Math.max(0, item.quantity);
    itemCount += qty;
    hardwareSubtotal += (item.unitBasePrice + item.variantDelta) * qty;
    if (item.includeInstallation) {
      installationSubtotal += item.installationFeePerUnit * qty;
    }
  }

  const subtotal = hardwareSubtotal + installationSubtotal;
  const freeDeliveryQualified =
    deliveryZone === 'pickup' ||
    (deliveryZone === 'colombo' && subtotal >= STORE_INFO.freeDeliveryThreshold);

  let deliveryFee = 0;
  if (items.length > 0) {
    if (deliveryZone === 'pickup') {
      deliveryFee = 0;
    } else if (deliveryZone === 'colombo') {
      deliveryFee = freeDeliveryQualified ? 0 : STORE_INFO.colomboDeliveryFee;
    } else {
      deliveryFee = STORE_INFO.islandwideDeliveryFee;
    }
  }

  const amountToFreeDelivery =
    deliveryZone === 'colombo' && subtotal < STORE_INFO.freeDeliveryThreshold
      ? STORE_INFO.freeDeliveryThreshold - subtotal
      : 0;

  return {
    itemCount,
    hardwareSubtotal,
    installationSubtotal,
    subtotal,
    deliveryFee,
    freeDeliveryQualified,
    amountToFreeDelivery,
    grandTotal: subtotal + deliveryFee,
  };
}

export function filterAndSortProducts(
  products: Product[],
  options: {
    category: 'all' | ProductCategory;
    query: string;
    sort: SortOption;
  }
): Product[] {
  const normalizedQuery = options.query.trim().toLowerCase();

  const filtered = products.filter((product) => {
    const matchesCategory =
      options.category === 'all' || product.category === options.category;
    if (!matchesCategory) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const searchable = [
      product.name,
      product.sku,
      product.categoryLabel,
      product.shortSpec,
      product.tagline,
    ]
      .join(' ')
      .toLowerCase();
    return searchable.includes(normalizedQuery);
  });

  const sorted = [...filtered];
  if (options.sort === 'price-asc') {
    sorted.sort((a, b) => {
      const aPrice = a.basePrice > 0 ? a.basePrice : Number.MAX_SAFE_INTEGER;
      const bPrice = b.basePrice > 0 ? b.basePrice : Number.MAX_SAFE_INTEGER;
      return aPrice - bPrice;
    });
  } else if (options.sort === 'price-desc') {
    sorted.sort((a, b) => b.basePrice - a.basePrice);
  } else {
    sorted.sort((a, b) => a.featuredRank - b.featuredRank);
  }

  return sorted;
}

export function normalizeSriLankanPhone(raw: string): string {
  return raw.replace(/[\s\-()]/g, '');
}

export function isValidSriLankanPhone(raw: string): boolean {
  const normalized = normalizeSriLankanPhone(raw);
  // Matches 07XXXXXXXX, 011XXXXXXX (10 digits starting with 0), or +947XXXXXXXX / 947XXXXXXXX
  return /^(?:0\d{9}|(?:\+?94)\d{9})$/.test(normalized);
}

export function validateCheckoutForm(
  form: CheckoutFormValues
): CheckoutValidationErrors {
  const errors: CheckoutValidationErrors = {};

  if (form.fullName.trim().length < 2) {
    errors.fullName = 'Enter customer full name (at least 2 characters).';
  }

  if (!isValidSriLankanPhone(form.phone)) {
    errors.phone = 'Enter a valid Sri Lankan phone number (e.g. 074 285 4085).';
  }

  if (form.deliveryZone !== 'pickup') {
    if (form.district.trim().length < 2) {
      errors.district = 'Select or enter your city / district.';
    }
    if (form.address.trim().length < 6) {
      errors.address = 'Enter full delivery street address.';
    }
  }

  return errors;
}

export function generateOrderNumber(existingOrderCount: number, now = new Date()): string {
  const dayCode = String(now.getDate()).padStart(2, '0');
  const seq = String(1041 + existingOrderCount).padStart(4, '0');
  return `EZ-${dayCode}${seq}`;
}

export function getPaymentMethodLabel(method: PaymentMethod): string {
  switch (method) {
    case 'bank-transfer':
      return 'Bank Transfer (Commercial Bank)';
    case 'store-pickup':
      return 'Pay at Nugegoda Store Pickup';
    case 'shopify':
      return 'Shopify Online Checkout';
  }
}

export function getDeliveryZoneLabel(zone: DeliveryZone): string {
  switch (zone) {
    case 'pickup':
      return 'Nugegoda Store Pickup (Free)';
    case 'colombo':
      return 'Colombo & Suburbs Same-Day / Next-Day';
    case 'islandwide':
      return 'Islandwide Courier (1–3 Working Days)';
  }
}

export function buildWhatsAppCartMessage(params: {
  items: CartItem[];
  totals: CartTotals;
  deliveryZone: DeliveryZone;
  orderNumber?: string;
  customer?: CheckoutFormValues;
}): string {
  const lines: string[] = [];

  if (params.orderNumber) {
    lines.push(`*New Order #${params.orderNumber} — ${STORE_INFO.brandName} (${STORE_INFO.domain})*`);
  } else {
    lines.push(`*WhatsApp Quick Order — ${STORE_INFO.brandName} (${STORE_INFO.domain})*`);
  }

  lines.push('');
  lines.push('*Items:*');
  params.items.forEach((item, index) => {
    const unitPrice = getCartItemUnitPrice(item);
    const lineTotal = unitPrice * item.quantity;
    const installSuffix = item.includeInstallation ? ' + Nugegoda Installation' : '';
    lines.push(
      `${index + 1}. ${item.name} [${item.variantLabel}${installSuffix}] × ${item.quantity} — ${formatLKR(lineTotal)}`
    );
  });

  lines.push('');
  lines.push(`Subtotal: ${formatLKR(params.totals.subtotal)}`);
  lines.push(
    `Delivery (${getDeliveryZoneLabel(params.deliveryZone)}): ${
      params.totals.deliveryFee === 0 ? 'FREE' : formatLKR(params.totals.deliveryFee)
    }`
  );
  lines.push(`*Total Payable: ${formatLKR(params.totals.grandTotal)}*`);

  if (params.customer) {
    lines.push('');
    lines.push('*Customer Details:*');
    lines.push(`Name: ${params.customer.fullName.trim()}`);
    lines.push(`Phone: ${params.customer.phone.trim()}`);
    lines.push(`Payment: ${getPaymentMethodLabel(params.customer.paymentMethod)}`);
    if (params.customer.deliveryZone === 'pickup') {
      lines.push(`Pickup: ${STORE_INFO.addressLine1}`);
    } else {
      lines.push(`Area: ${params.customer.district.trim()}`);
      lines.push(`Address: ${params.customer.address.trim()}`);
    }
    if (params.customer.notes.trim()) {
      lines.push(`Notes: ${params.customer.notes.trim()}`);
    }
  } else {
    lines.push('');
    lines.push('Please confirm stock availability and delivery time.');
  }

  return lines.join('\n');
}

export function buildWhatsAppSingleProductMessage(params: {
  productName: string;
  sku: string;
  variantLabel: string;
  unitPrice: number;
  includeInstallation: boolean;
}): string {
  const isComingSoon = params.unitPrice <= 0;
  const installNote = params.includeInstallation
    ? 'Yes (with Nugegoda on-site installation)'
    : 'No (hardware only)';

  return [
    `*${isComingSoon ? 'Pre-Order / Arrival Inquiry' : 'Quick Product Inquiry'} — ${STORE_INFO.brandName} (${STORE_INFO.domain})*`,
    '',
    `Model: ${params.productName}`,
    `SKU: ${params.sku}`,
    `Package: ${params.variantLabel}`,
    `Installation: ${installNote}`,
    `Price: ${isComingSoon ? 'Coming Soon (Please notify when stock arrives)' : formatLKR(params.unitPrice)}`,
    '',
    isComingSoon
      ? 'Hi team, please notify me on WhatsApp when this model arrives in Nugegoda with final pricing.'
      : 'Hi team, is this available for Nugegoda pickup or delivery?',
  ].join('\n');
}

export function buildWhatsAppUrl(message: string, phone: string = STORE_INFO.whatsappNumber): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

/**
 * Scrolls the viewport immediately to the top of the page on route transitions,
 * using `behavior: 'instant'` so CSS smooth-scrolling never delays landing at y=0.
 */
export function scrollToTopInstant(
  win: { scrollTo?: (options: ScrollToOptions) => void } | null =
    typeof window !== 'undefined' ? window : null
): void {
  if (!win || typeof win.scrollTo !== 'function') return;
  win.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
}
