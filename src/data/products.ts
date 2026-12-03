export type ProductCategory =
  | 'outdoor-ptz'
  | 'dual-bullet'
  | 'indoor'
  | 'solar-battery'
  | 'doorbell'
  | 'accessories';

export interface StorageVariant {
  id: string;
  label: string;
  priceDelta: number;
  note: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  categoryLabel: string;
  shortSpec: string;
  tagline: string;
  description: string;
  basePrice: number;
  compareAtPrice?: number;
  image: string;
  inStock: boolean;
  isBestSeller?: boolean;
  warranty: string;
  featuredRank: number;
  installationEligible: boolean;
  variants: StorageVariant[];
  specs: ProductSpec[];
}

export interface CategoryShowcase {
  id: ProductCategory;
  name: string;
  description: string;
  startingPrice: number;
  modelCountLabel: string;
  image: string;
}

export interface CompletedInstallation {
  id: string;
  projectTitle: string;
  location: string;
  propertyType: string;
  modelsUsed: string;
  summary: string;
  image: string;
}

export interface CustomerReview {
  id: string;
  customerName: string;
  roleLocation: string;
  productPurchased: string;
  rating: string;
  quote: string;
}

export const STORE_INFO = {
  brandName: 'EZVIZ Nugegoda',
  domain: 'ezvizwifi.lk',
  whatsappNumber: '94742854085',
  displayPhone: '074 285 4085',
  hotlinePhone: '074 285 4085',
  email: 'info@ezvizwifi.lk',
  addressLine1: '75A Mirihana Rd, Nugegoda 10250',
  addressLine2: 'Walk-in showroom & stock pickup',
  hoursWeekday: 'Mon – Sat: 9:30 AM – 7:00 PM',
  hoursSunday: 'Sunday: 10:30 AM – 4:00 PM (Pre-arranged pickup)',
  bankDetails: {
    bankName: 'Commercial Bank of Ceylon PLC',
    branch: 'Nugegoda Super Grade Branch',
    accountName: 'EZVIZ Nugegoda Smart Security (Pvt) Ltd',
    accountNumber: '1100 8492 3101',
  },
  freeDeliveryThreshold: 25000,
  colomboDeliveryFee: 450,
  islandwideDeliveryFee: 650,
  standardInstallFeePerUnit: 3500,
} as const;

export const HERO_IMAGE =
  '/src/assets/images/hero_ezviz_home_security_1796279224538.jpg';

export const CATEGORY_OPTIONS: Array<{
  id: 'all' | ProductCategory;
  label: string;
}> = [
  { id: 'all', label: 'All Products' },
  { id: 'outdoor-ptz', label: 'Outdoor Pan & Tilt' },
  { id: 'dual-bullet', label: 'Dual-Lens & Bullet' },
  { id: 'indoor', label: 'Indoor Wi-Fi' },
  { id: 'solar-battery', label: 'Battery & Solar' },
  { id: 'doorbell', label: 'Smart Doorbells' },
  { id: 'accessories', label: 'Storage & Accessories' },
];

export const CATEGORY_SHOWCASES: CategoryShowcase[] = [
  {
    id: 'outdoor-ptz',
    name: 'Outdoor Pan & Tilt',
    description: '360° motorized tracking with active spotlight & siren defense.',
    startingPrice: 17900,
    modelCountLabel: 'H8c 2K+ · H8c Pro 4K',
    image: '/src/assets/images/official/h8c.png',
  },
  {
    id: 'dual-bullet',
    name: 'Dual-Lens & Bullet',
    description: 'Simultaneous wide + zoom coverage and IP67 monsoon sealing.',
    startingPrice: 14800,
    modelCountLabel: 'H9c Dual · H3c 2K+',
    image: '/src/assets/images/official/h9c-dual-3k.png',
  },
  {
    id: 'indoor',
    name: 'Indoor 360° Wi-Fi',
    description: 'Compact room, nursery, and cashier counter monitors with talkback.',
    startingPrice: 8900,
    modelCountLabel: 'H6c Pro · C6N Series',
    image: '/src/assets/images/official/h6c-pro.png',
  },
  {
    id: 'solar-battery',
    name: 'Battery & Solar Kits',
    description: '100% wire-free perimeter cameras with continuous solar charging.',
    startingPrice: 28500,
    modelCountLabel: 'EB3 2K · HB8 Wire-Free',
    image: '/src/assets/images/official/eb3.png',
  },
  {
    id: 'doorbell',
    name: 'Smart Video Doorbells',
    description: 'Head-to-toe 176° porch framing with indoor Wi-Fi chime included.',
    startingPrice: 24900,
    modelCountLabel: 'DB2-B Pro + Chime',
    image: '/src/assets/images/official/db2-pro.png',
  },
];

const CAMERA_STORAGE_VARIANTS: StorageVariant[] = [
  { id: 'camera-only', label: 'Camera Only', priceDelta: 0, note: 'Sealed box' },
  {
    id: 'plus-64gb',
    label: '+ 64GB MicroSD',
    priceDelta: 2400,
    note: '~7 days loop',
  },
  {
    id: 'plus-128gb',
    label: '+ 128GB MicroSD',
    priceDelta: 4200,
    note: '~14 days loop',
  },
];

const MICROSD_CAPACITY_VARIANTS: StorageVariant[] = [
  { id: 'sd-64gb', label: '64GB Pro', priceDelta: 0, note: 'Up to 7 days 2K' },
  {
    id: 'sd-128gb',
    label: '128GB Pro',
    priceDelta: 1800,
    note: 'Up to 14 days 2K',
  },
  {
    id: 'sd-256gb',
    label: '256GB Pro',
    priceDelta: 5200,
    note: 'Up to 30 days 2K',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'ezviz-h8c-2k',
    sku: 'CS-H8c-R100-1K3WKFL',
    name: 'EZVIZ H8c 2K+ Outdoor Pan & Tilt',
    category: 'outdoor-ptz',
    categoryLabel: 'Outdoor Pan & Tilt',
    shortSpec: '2K+ 4MP · 360° Coverage · IP65',
    tagline:
      'Motorized 360-degree outdoor monitoring with AI human tracking and color night vision.',
    description:
      'Engineered for Sri Lankan gates, driveways, and garden perimeters. The H8c 2K+ eliminates blind spots with smooth 350° pan and 80° tilt motion, active strobe siren defense, and dual external antennas for steady Wi-Fi reach.',
    basePrice: 17900,
    compareAtPrice: 19500,
    image: '/src/assets/images/official/h8c.png',
    inStock: true,
    isBestSeller: true,
    warranty: '2-Year EZVIZ Nugegoda Warranty',
    featuredRank: 1,
    installationEligible: true,
    variants: CAMERA_STORAGE_VARIANTS,
    specs: [
      { label: 'Resolution', value: '2K+ (2560 × 1440)' },
      { label: 'Pan & Tilt Angle', value: '350° Horizontal · 80° Vertical' },
      { label: 'Night Vision', value: 'Color up to 20 m · IR up to 30 m' },
      { label: 'Weather Rating', value: 'IP65 Weatherproof' },
      { label: 'Audio', value: 'Two-Way Talk + Built-in Siren' },
      { label: 'Local Storage', value: 'MicroSD up to 512 GB' },
    ],
  },
  {
    id: 'ezviz-h9c-dual-lens',
    sku: 'CS-H9c-R100-8H33WKFL',
    name: 'EZVIZ H9c Dual-Lens 3K Outdoor PTZ',
    category: 'dual-bullet',
    categoryLabel: 'Dual-Lens & Bullet',
    shortSpec: 'Dual 3K Lenses · Co-Detection · Auto-Track',
    tagline:
      'Two synchronized lenses in one housing—watch the entire yard while auto-tracking visitors.',
    description:
      'EZVIZ flagship dual-lens security architecture. The upper fixed wide-angle lens continuously monitors your driveway while the lower motorized 360° lens automatically locks onto and tracks vehicles or people in sharp 3K clarity.',
    basePrice: 29900,
    compareAtPrice: 32500,
    image: '/src/assets/images/official/h9c-dual-3k.png',
    inStock: true,
    isBestSeller: true,
    warranty: '2-Year EZVIZ Nugegoda Warranty',
    featuredRank: 2,
    installationEligible: true,
    variants: CAMERA_STORAGE_VARIANTS,
    specs: [
      { label: 'Dual Optics', value: '2.8 mm Wide + 6 mm Telephoto PTZ' },
      { label: 'Resolution', value: 'Dual 3K (2880 × 1620) Sensors' },
      { label: 'Smart AI', value: 'Human & Vehicle Shape Co-Detection' },
      { label: 'Night Vision', value: 'Color Night Vision up to 40 m' },
      { label: 'Connectivity', value: 'Dual-Antenna Wi-Fi + RJ45 LAN' },
      { label: 'Local Storage', value: 'MicroSD up to 512 GB' },
    ],
  },
  {
    id: 'ezviz-h6c-pro-2k',
    sku: 'CS-H6c-R105-1J4WF',
    name: 'EZVIZ H6c Pro 2K+ Indoor 360°',
    category: 'indoor',
    categoryLabel: 'Indoor Wi-Fi',
    shortSpec: '2K+ 4MP · Auto-Tracking · Touch Call',
    tagline:
      'Compact 360-degree room monitor for living areas, nurseries, shops, and offices.',
    description:
      'Clean matte dome footprint with whisper-quiet motorized rotation, smart human-shape auto-tracking, loud-noise alerts, and a one-tap call button on the base so elders or children can ring your phone instantly.',
    basePrice: 10900,
    compareAtPrice: 12200,
    image: '/src/assets/images/official/h6c-pro.png',
    inStock: true,
    isBestSeller: true,
    warranty: '2-Year EZVIZ Nugegoda Warranty',
    featuredRank: 3,
    installationEligible: true,
    variants: CAMERA_STORAGE_VARIANTS,
    specs: [
      { label: 'Resolution', value: '2K+ (2560 × 1440)' },
      { label: 'Pan & Tilt Angle', value: '340° Horizontal · 55° Vertical' },
      { label: 'Night Vision', value: 'Smart Color / IR up to 10 m' },
      { label: 'Connectivity', value: '2.4 GHz / 5 GHz Dual-Band Wi-Fi + RJ45' },
      { label: 'Privacy Mode', value: 'One-Tap Physical Lens Sleep' },
      { label: 'Local Storage', value: 'MicroSD up to 512 GB' },
    ],
  },
  {
    id: 'ezviz-eb3-solar-kit',
    sku: 'CS-EB3-R200-2C3WFL-SOLAR',
    name: 'EZVIZ EB3 2K Wire-Free + Solar Kit',
    category: 'solar-battery',
    categoryLabel: 'Battery & Solar',
    shortSpec: '2K 3MP · 5200 mAh · Wire-Free Outdoor',
    tagline:
      'Zero cabling required. Built for boundary walls, holiday homes, and tropical sun.',
    description:
      'Ideal for properties and perimeter walls without nearby power outlets. The 5200 mAh internal battery delivers up to 120 days standalone runtime and pairs seamlessly with EZVIZ weatherproof solar charging.',
    basePrice: 28500,
    compareAtPrice: 31500,
    image: '/src/assets/images/official/eb3.png',
    inStock: true,
    isBestSeller: true,
    warranty: '2-Year Camera · 1-Year Solar Panel',
    featuredRank: 4,
    installationEligible: true,
    variants: CAMERA_STORAGE_VARIANTS,
    specs: [
      { label: 'Resolution', value: '2K (2304 × 1296)' },
      { label: 'Battery Capacity', value: '5200 mAh + Solar Charging Support' },
      { label: 'Detection', value: 'PIR + AI Human & Vehicle Sensor' },
      { label: 'Weather Rating', value: 'IP65 All-Weather Enclosure' },
      { label: 'Night Vision', value: 'Color & IR up to 15 m' },
      { label: 'Local Storage', value: 'MicroSD up to 256 GB' },
    ],
  },
  {
    id: 'ezviz-h8c-pro-4k',
    sku: 'CS-H8c-R200-8H8WKFL',
    name: 'EZVIZ H8c Pro 4K Ultra-HD Pan & Tilt',
    category: 'outdoor-ptz',
    categoryLabel: 'Outdoor Pan & Tilt',
    shortSpec: '4K 8MP · Auto-Zoom Tracking · 360° PTZ',
    tagline:
      'Crisp 4K license-plate detail with 360° auto-zoom tracking for wide commercial yards.',
    description:
      'Upgrade to true 4K Ultra-HD outdoor clarity. The H8c Pro 4K captures razor-sharp facial and vehicle details across wide entrances, featuring one-click return to preset points and active light-and-siren defense.',
    basePrice: 25900,
    compareAtPrice: 28500,
    image: '/src/assets/images/official/h8c-pro-4k.png',
    inStock: true,
    warranty: '2-Year EZVIZ Nugegoda Warranty',
    featuredRank: 5,
    installationEligible: true,
    variants: CAMERA_STORAGE_VARIANTS,
    specs: [
      { label: 'Resolution', value: '4K Ultra-HD (3840 × 2160)' },
      { label: 'Pan & Tilt Angle', value: '350° Horizontal · 80° Vertical' },
      { label: 'Smart Tracking', value: 'Auto-Zoom Human & Vehicle Lock' },
      { label: 'Night Vision', value: 'Color up to 20 m · IR up to 30 m' },
      { label: 'Weather Rating', value: 'Weatherproof Outdoor Housing' },
      { label: 'Local Storage', value: 'MicroSD up to 512 GB' },
    ],
  },
  {
    id: 'ezviz-h3c-2k-bullet',
    sku: 'CS-H3c-R100-1K3WKFL',
    name: 'EZVIZ H3c 2K+ IP67 Outdoor Bullet',
    category: 'dual-bullet',
    categoryLabel: 'Dual-Lens & Bullet',
    shortSpec: '2K+ 4MP · IP67 Monsoon-Proof · Dual Spotlights',
    tagline:
      'Fixed-angle weather-sealed outdoor bullet built for heavy Sri Lankan monsoon rain.',
    description:
      'When you want a rock-solid fixed perimeter view covering a gate, veranda, or commercial storefront, the H3c 2K+ delivers sharp low-light optics, IP67 sealed weather protection, and active spotlight deterrence.',
    basePrice: 14800,
    image: '/src/assets/images/official/h3c-2k.png',
    inStock: true,
    warranty: '2-Year EZVIZ Nugegoda Warranty',
    featuredRank: 6,
    installationEligible: true,
    variants: CAMERA_STORAGE_VARIANTS,
    specs: [
      { label: 'Resolution', value: '2K+ (2560 × 1440)' },
      { label: 'Weather Rating', value: 'IP67 Dust & Heavy Rain Sealed' },
      { label: 'Night Vision', value: 'Color Night Vision + 30 m IR' },
      { label: 'Audio', value: 'Noise-Canceling Mic + Two-Way Talk' },
      { label: 'Video Codec', value: 'H.265 High-Efficiency Compression' },
      { label: 'Local Storage', value: 'MicroSD up to 512 GB' },
    ],
  },
  {
    id: 'ezviz-db2-2k-doorbell',
    sku: 'CS-DB2-A0-2C3WPB',
    name: 'EZVIZ DB2-B Pro 2K Video Doorbell',
    category: 'doorbell',
    categoryLabel: 'Smart Doorbells',
    shortSpec: '2K Head-to-Toe 176° · Indoor Chime Included',
    tagline:
      'Answer couriers and guests from your phone with ultra-wide vertical framing and chime.',
    description:
      'Wire-free 5200 mAh smart video doorbell with 176-degree head-to-toe viewing angle so parcels on the doorstep are never cut off. Includes the indoor Wi-Fi chime unit with local MicroSD slot for tamper-safe storage.',
    basePrice: 24900,
    compareAtPrice: 27000,
    image: '/src/assets/images/official/db2-pro.png',
    inStock: true,
    warranty: '2-Year EZVIZ Nugegoda Warranty',
    featuredRank: 7,
    installationEligible: true,
    variants: CAMERA_STORAGE_VARIANTS,
    specs: [
      { label: 'Resolution', value: '2K (2000 × 1504) 4:3 Tall View' },
      { label: 'Field of View', value: '176° Ultra-Wide Diagonal' },
      { label: 'Power', value: '5200 mAh Rechargeable Battery' },
      { label: 'Chime Included', value: 'Yes · 20 Ringtones + SD Slot' },
      { label: 'Security', value: 'Anti-Dismantle Tamper Alarm' },
      { label: 'Local Storage', value: 'MicroSD up to 256 GB (in Chime)' },
    ],
  },
  {
    id: 'ezviz-hb8-wirefree',
    sku: 'CS-HB8-R100-2C4WDL',
    name: 'EZVIZ HB8 2K+ Battery Pan & Tilt',
    category: 'solar-battery',
    categoryLabel: 'Battery & Solar',
    shortSpec: '2K+ 4MP · 10400 mAh · 32GB eMMC Built-In',
    tagline:
      '360-degree wire-free motorized outdoor PTZ with massive 210-day battery and built-in storage.',
    description:
      'Full 360-degree motorized pan-and-tilt security without running a single power cable. Features an ultra-large 10,400 mAh battery, free built-in 32 GB eMMC storage, and compatibility with EZVIZ solar panels.',
    basePrice: 36900,
    compareAtPrice: 39500,
    image: '/src/assets/images/official/hb8.png',
    inStock: true,
    warranty: '2-Year EZVIZ Nugegoda Warranty',
    featuredRank: 8,
    installationEligible: true,
    variants: [
      {
        id: 'built-in-32gb',
        label: 'Built-in 32GB eMMC',
        priceDelta: 0,
        note: 'Ready out of box',
      },
      {
        id: 'plus-solar-panel',
        label: '+ EZVIZ Solar Panel',
        priceDelta: 6500,
        note: 'Non-stop sun charge',
      },
    ],
    specs: [
      { label: 'Resolution', value: '2K+ (2560 × 1440)' },
      { label: 'Battery Capacity', value: '10,400 mAh (Up to 210 Days)' },
      { label: 'Built-In Memory', value: '32 GB eMMC Local Storage Included' },
      { label: 'Pan & Tilt Angle', value: '340° Horizontal · 65° Vertical' },
      { label: 'Night Vision', value: 'Color Night Vision + Spotlights' },
      { label: 'Solar Support', value: 'Works with EZVIZ Solar Panel' },
    ],
  },
  {
    id: 'ezviz-c6n-1080p',
    sku: 'CS-C6N-A0-1C2WFR',
    name: 'EZVIZ C6N 1080p Smart Indoor 360°',
    category: 'indoor',
    categoryLabel: 'Indoor Wi-Fi',
    shortSpec: '1080p Full HD · Smart IR · 360° Motion Track',
    tagline:
      'Sri Lanka’s most trusted budget-friendly indoor Wi-Fi pan-and-tilt camera.',
    description:
      'Reliable everyday room security for apartments, small retail counters, and home offices. Delivers crisp Full HD video, Smart IR night vision without overexposure, two-way audio, and effortless EZVIZ App pairing.',
    basePrice: 8900,
    compareAtPrice: 9800,
    image: '/src/assets/images/official/c6n.png',
    inStock: true,
    warranty: '2-Year EZVIZ Nugegoda Warranty',
    featuredRank: 9,
    installationEligible: true,
    variants: CAMERA_STORAGE_VARIANTS,
    specs: [
      { label: 'Resolution', value: '1080p Full HD (1920 × 1080)' },
      { label: 'Pan & Tilt Angle', value: '340° Horizontal · 55° Vertical' },
      { label: 'Night Vision', value: 'Smart IR up to 10 m' },
      { label: 'Tracking', value: 'Auto Motion Tracking' },
      { label: 'Connectivity', value: '2.4 GHz Wi-Fi + RJ45 Ethernet' },
      { label: 'Local Storage', value: 'MicroSD up to 256 GB' },
    ],
  },
  {
    id: 'ezviz-h8-pro-3k',
    sku: 'CS-H8-R100-1J5WKFL',
    name: 'EZVIZ H8 Pro 3K Outdoor Pan & Tilt',
    category: 'outdoor-ptz',
    categoryLabel: 'Outdoor Pan & Tilt',
    shortSpec: '3K 5MP · Waving-Hand Call · 360° AI Track',
    tagline:
      'Ultra-sharp 3K outdoor pan-and-tilt with smart vehicle detection and waving-hand video calls.',
    description:
      'Step up to 3K clarity with on-device AI that distinguishes people and cars from swaying trees. Features one-click preset return, waving-hand call initiation for family members, and color night vision.',
    basePrice: 22500,
    compareAtPrice: 24800,
    image: '/src/assets/images/official/h8-pro-3k.png',
    inStock: true,
    warranty: '2-Year EZVIZ Nugegoda Warranty',
    featuredRank: 10,
    installationEligible: true,
    variants: CAMERA_STORAGE_VARIANTS,
    specs: [
      { label: 'Resolution', value: '3K (2880 × 1620) 5MP' },
      { label: 'Pan & Tilt Angle', value: '340° Horizontal · 80° Vertical' },
      { label: 'Smart AI', value: 'Human, Vehicle & Waving-Hand Detection' },
      { label: 'Night Vision', value: 'Color Night Vision up to 20 m' },
      { label: 'Active Defense', value: 'Built-in Siren + Dual Spotlights' },
      { label: 'Local Storage', value: 'MicroSD up to 512 GB' },
    ],
  },
  {
    id: 'ezviz-c3tn-1080p',
    sku: 'CS-C3TN-A0-1H2WF',
    name: 'EZVIZ C3TN 1080p Outdoor Bullet',
    category: 'dual-bullet',
    categoryLabel: 'Dual-Lens & Bullet',
    shortSpec: '1080p Full HD · IP67 Weatherproof · 30m IR',
    tagline:
      'Dependable, value-priced IP67 weatherproof outdoor bullet for gates and side passages.',
    description:
      'Designed for straightforward, reliable outdoor protection around side entrances, garages, and small business exteriors. Built with an IP67 rain-sealed housing, 30-meter infrared night vision, and built-in audio pickup.',
    basePrice: 11800,
    compareAtPrice: 13000,
    image: '/src/assets/images/official/c3tn.png',
    inStock: true,
    warranty: '2-Year EZVIZ Nugegoda Warranty',
    featuredRank: 11,
    installationEligible: true,
    variants: CAMERA_STORAGE_VARIANTS,
    specs: [
      { label: 'Resolution', value: '1080p Full HD (1920 × 1080)' },
      { label: 'Weather Rating', value: 'IP67 Dust & Rain Protected' },
      { label: 'Night Vision', value: 'IR Night Vision up to 30 m' },
      { label: 'Audio', value: 'Built-in Noise-Canceling Microphone' },
      { label: 'Video Codec', value: 'H.265 Efficient Storage' },
      { label: 'Local Storage', value: 'MicroSD up to 256 GB' },
    ],
  },
  {
    id: 'ezviz-microsd-pro',
    sku: 'CS-CMT-CARDT-PRO',
    name: 'EZVIZ Smart MicroSD Card Pro Series',
    category: 'accessories',
    categoryLabel: 'Storage & Accessories',
    shortSpec: 'V30 · U3 · 24/7 Continuous Surveillance Rated',
    tagline:
      'Official EZVIZ high-endurance memory card engineered for 24/7 loop recording.',
    description:
      'Standard phone SD cards wear out quickly in security cameras. Official EZVIZ Pro Series MicroSD cards are built for non-stop 2K/4K surveillance writing, tropical heat resistance, and in-app health monitoring.',
    basePrice: 2600,
    image: '/src/assets/images/official/microsd-pro.png',
    inStock: true,
    warranty: '1-Year Replacement Warranty',
    featuredRank: 12,
    installationEligible: false,
    variants: MICROSD_CAPACITY_VARIANTS,
    specs: [
      { label: 'Speed Class', value: 'Class 10 · UHS-I U3 · V30 · A2' },
      { label: 'Read / Write', value: 'Up to 90 MB/s Read · 50 MB/s Write' },
      { label: 'Endurance', value: 'Built for 24/7 Continuous Loop Video' },
      { label: 'Durability', value: 'Waterproof · Shockproof · Heat Resistant' },
      { label: 'Compatibility', value: 'All EZVIZ Cameras & Video Doorbells' },
      { label: 'Health Check', value: 'EZVIZ App Card Status Reporting' },
    ],
  },
];

export const COMPLETED_INSTALLATIONS: CompletedInstallation[] = [
  {
    id: 'inst-nawala-gate',
    projectTitle: 'Two-Story Residence Perimeter & Gate',
    location: 'Nawala Road, Nugegoda',
    propertyType: 'Residential Home',
    modelsUsed: '2 × EZVIZ H8c 2K+ · 1 × DB2-B Pro Doorbell',
    summary:
      'Concealed power conduit under the concrete soffit with 360° driveway coverage and multi-phone alerts configured in under 3 hours.',
    image: '/src/assets/images/install_nugegoda_residence_1796280138283.jpg',
  },
  {
    id: 'inst-colombo-retail',
    projectTitle: 'Boutique Showroom & Cashier Monitoring',
    location: 'Havelock Town, Colombo 05',
    propertyType: 'Retail Store',
    modelsUsed: '3 × EZVIZ H6c Pro 2K+ · 128GB Pro SD',
    summary:
      'Ceiling-mounted 360° indoor domes covering checkout counter and display aisles with remote owner live-view on iOS and Android.',
    image: '/src/assets/images/install_colombo_retail_shop_1796280136568.jpg',
  },
  {
    id: 'inst-pelawatte-veranda',
    projectTitle: 'Garden Veranda & Pool Deck Security',
    location: 'Pelawatte, Battaramulla',
    propertyType: 'Private Villa',
    modelsUsed: '2 × EZVIZ H9c Dual-Lens · 1 × EB3 Solar Kit',
    summary:
      'Discreet timber-eave mounting blending into architectural woodwork with active color night vision and solar coverage along the rear wall.',
    image: '/src/assets/images/hero_ezviz_home_security_1796279224538.jpg',
  },
];

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    customerName: 'Dinesh Jayawardena',
    roleLocation: 'Homeowner · Pagoda Road, Nugegoda',
    productPurchased: 'EZVIZ H8c 2K+ & DB2-B Pro',
    rating: '5.0 / 5',
    quote:
      'We used to miss courier deliveries whenever nobody was downstairs. Ordered via WhatsApp in the morning, and their Nugegoda technician mounted both units cleanly before 4 PM with live phone notifications working immediately.',
  },
  {
    id: 'rev-2',
    customerName: 'Shanika Wijesekara',
    roleLocation: 'Managing Partner · Ceylon Collections, Colombo 05',
    productPurchased: '3 × EZVIZ H6c Pro 2K+ Shop Setup',
    rating: '5.0 / 5',
    quote:
      'We needed clean counter monitoring without tearing up our new showroom ceiling for DVR cables. EZVIZ Nugegoda supplied sealed original boxes, paired all three cameras to my phone, and two-way audio is crystal clear.',
  },
  {
    id: 'rev-3',
    customerName: 'Ruwan Bandara',
    roleLocation: 'Property Owner · Thalawathugoda',
    productPurchased: 'EZVIZ EB3 2K + Solar Panel Kit',
    rating: '5.0 / 5',
    quote:
      'Our back boundary wall had no mains power and previous contractors quoted huge trenching costs. The EB3 solar kit from ezvizwifi.lk stayed at 98% battery even through cloudy monsoon weeks.',
  },
];
