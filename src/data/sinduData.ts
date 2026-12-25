import {
  MarketProduct,
  RentListing,
  RouteLocation,
  SinduModule,
  StayProperty,
} from '../types/sindu';

export const HERO_BANNER_IMAGE = '/src/assets/images/sindu_hero_banner_1798115968144.jpg';
export const GREEN_VALLEY_RESORT_IMAGE = '/src/assets/images/sindu_green_valley_resort_1798115967090.jpg';
export const MARKET_DEALS_IMAGE = '/src/assets/images/sindu_market_deals_1798115967071.jpg';
export const GREEN_ECO_IMAGE = '/src/assets/images/sindu_green_eco_1798115968188.jpg';
export const AGRI_FARMING_IMAGE = '/src/assets/images/sindu_agri_farming_1798115969256.jpg';
export const DOORSTEP_SERVICE_IMAGE = '/src/assets/images/sindu_doorstep_service_1798115967562.jpg';

export const FRESH_MART_IMAGE = '/src/assets/images/grocery_fresh_mart_1796747046316.jpg';
export const MOMOS_IMAGE = '/src/assets/images/food_momos_platter_1796747047766.jpg';
export const THAKALI_IMAGE = '/src/assets/images/food_thakali_set_1796747046608.jpg';
export const HOME_INTERIOR_IMAGE = '/src/assets/images/property_kathmandu_home_1796747047649.jpg';

export const SINDU_ECOSYSTEM_TILES: {
  id: SinduModule;
  title: string;
  nepaliTitle: string;
  subtitle: string;
  nepaliSubtitle: string;
  statusText: string;
  accentColor: string;
  bgTint: string;
}[] = [
  {
    id: 'market',
    title: 'SINDU Market',
    nepaliTitle: 'सिन्धु मार्केट',
    subtitle: 'Online Shopping & Local Shops',
    nepaliSubtitle: 'अनलाइन किनमेल र पसल',
    statusText: 'Live',
    accentColor: 'text-orange-600',
    bgTint: 'bg-orange-50',
  },
  {
    id: 'ride',
    title: 'SINDU Ride',
    nepaliTitle: 'सिन्धु राइड',
    subtitle: 'Fast & Safe Ride',
    nepaliSubtitle: 'छिटो र सुरक्षित यात्रा',
    statusText: 'Live',
    accentColor: 'text-emerald-600',
    bgTint: 'bg-emerald-50',
  },
  {
    id: 'rent',
    title: 'SINDU Rent',
    nepaliTitle: 'सिन्धु रेन्ट',
    subtitle: 'House, Land & More',
    nepaliSubtitle: 'घर, जग्गा र भाडा',
    statusText: 'Live',
    accentColor: 'text-sky-600',
    bgTint: 'bg-sky-50',
  },
  {
    id: 'stay',
    title: 'SINDU Stay',
    nepaliTitle: 'सिन्धु स्टे',
    subtitle: 'Hotels & Homestays',
    nepaliSubtitle: 'होटल र होमस्टे',
    statusText: 'Live',
    accentColor: 'text-indigo-600',
    bgTint: 'bg-indigo-50',
  },
  {
    id: 'green',
    title: 'SINDU Green',
    nepaliTitle: 'सिन्धु ग्रीन',
    subtitle: 'Go Green Together',
    nepaliSubtitle: 'स्वच्छ र हरियाली अभियान',
    statusText: 'Eco',
    accentColor: 'text-emerald-700',
    bgTint: 'bg-emerald-50',
  },
  {
    id: 'agri',
    title: 'SINDU Agri',
    nepaliTitle: 'सिन्धु एग्री',
    subtitle: 'For Better Farming',
    nepaliSubtitle: 'आधुनिक कृषि सहायता',
    statusText: 'Farm',
    accentColor: 'text-lime-700',
    bgTint: 'bg-lime-50',
  },
  {
    id: 'explore',
    title: 'SINDU Explore',
    nepaliTitle: 'सिन्धु एक्सप्लोर',
    subtitle: 'Discover Our Nepal',
    nepaliSubtitle: 'हाम्रो नेपाल घुमौं',
    statusText: 'Travel',
    accentColor: 'text-blue-600',
    bgTint: 'bg-blue-50',
  },
  {
    id: 'services',
    title: 'SINDU Services',
    nepaliTitle: 'सिन्धु सर्भिसेस',
    subtitle: 'Get It Done',
    nepaliSubtitle: 'घरदैलो प्राविधिक सेवा',
    statusText: 'Live',
    accentColor: 'text-violet-600',
    bgTint: 'bg-violet-50',
  },
];

export const ROUTE_LOCATIONS: RouteLocation[] = [
  {
    id: 'melamchi',
    name: 'Melamchi Bazar',
    nepaliName: 'मेलम्ची बजार',
    region: 'Sindhupalchok',
    query: 'Melamchi Bazar, Sindhupalchok, Nepal',
    x: 52,
    y: 22,
  },
  {
    id: 'chautara',
    name: 'Chautara',
    nepaliName: 'चौतारा',
    region: 'Sindhupalchok',
    query: 'Chautara, Sindhupalchok, Nepal',
    x: 74,
    y: 26,
  },
  {
    id: 'tatopani',
    name: 'Tatopani Border',
    nepaliName: 'तातोपानी नाका',
    region: 'Sindhupalchok',
    query: 'Tatopani, Sindhupalchok, Nepal',
    x: 86,
    y: 14,
  },
  {
    id: 'dolalghat',
    name: 'Dolalghat',
    nepaliName: 'दोलालघाट',
    region: 'Kavre',
    query: 'Dolalghat, Kavrepalanchok, Nepal',
    x: 64,
    y: 46,
  },
  {
    id: 'dhulikhel',
    name: 'Dhulikhel',
    nepaliName: 'धुलिखेल',
    region: 'Kavre',
    query: 'Dhulikhel, Kavrepalanchok, Nepal',
    x: 46,
    y: 58,
  },
  {
    id: 'banepa',
    name: 'Banepa',
    nepaliName: 'बनेपा',
    region: 'Kavre',
    query: 'Banepa, Kavrepalanchok, Nepal',
    x: 36,
    y: 63,
  },
  {
    id: 'kathmandu',
    name: 'Kathmandu',
    nepaliName: 'काठमाडौं',
    region: 'Kathmandu',
    query: 'Kathmandu, Nepal',
    x: 18,
    y: 74,
  },
];

export function calculateSinduRideFare(
  a: RouteLocation,
  b: RouteLocation,
  vehicle: 'bike' | 'car' | 'suv',
  liveDistanceKm?: number,
  liveEtaMinutes?: number
): { fareNpr: number; distanceKm: number; etaMinutes: number } {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const fallbackDistance = Math.max(
    4.5,
    Math.round(Math.sqrt(dx * dx + dy * dy) * 0.85 * 10) / 10
  );
  const distanceKm = liveDistanceKm && liveDistanceKm > 0 ? liveDistanceKm : fallbackDistance;
  const scale = distanceKm / 53;
  const baseMap = { bike: 250, car: 450, suv: 700 };
  const fareNpr = Math.max(85, Math.round((baseMap[vehicle] * Math.max(0.35, scale)) / 5) * 5);
  const etaMinutes =
    liveEtaMinutes && liveEtaMinutes > 0
      ? liveEtaMinutes
      : Math.max(8, Math.round(distanceKm * (vehicle === 'bike' ? 1.5 : 1.9)));
  return { fareNpr, distanceKm, etaMinutes };
}

export const MARKET_PRODUCTS: MarketProduct[] = [
  {
    id: 'prod-fresh-basket',
    name: 'Melamchi Organic Produce Basket',
    vendor: 'Sindhupalchok Agro Mart',
    category: 'fresh',
    priceNpr: 690,
    originalPriceNpr: 850,
    rating: '4.9',
    stockQty: 18,
    lowStockThreshold: 5,
    image: FRESH_MART_IMAGE,
  },
  {
    id: 'prod-momo-box',
    name: 'Steaming Jhol Momo Family Pack',
    vendor: 'Chautara Kitchen Hub',
    category: 'fresh',
    priceNpr: 340,
    originalPriceNpr: 420,
    rating: '4.9',
    stockQty: 24,
    lowStockThreshold: 6,
    image: MOMOS_IMAGE,
  },
  {
    id: 'prod-thakali',
    name: 'Authentic Himalayan Thakali Set',
    vendor: 'Bhotekoshi Dining',
    category: 'fresh',
    priceNpr: 520,
    rating: '4.8',
    stockQty: 4,
    lowStockThreshold: 5,
    image: THAKALI_IMAGE,
  },
  {
    id: 'prod-headphones',
    name: 'Studio Wireless ANC Headphones',
    vendor: 'Melamchi Tech Store',
    category: 'electronics',
    priceNpr: 2850,
    originalPriceNpr: 4500,
    rating: '4.8',
    stockQty: 3,
    lowStockThreshold: 5,
    image: MARKET_DEALS_IMAGE,
    svgIcon: 'headphones',
  },
  {
    id: 'prod-shoes',
    name: 'Trail Runner Trekking Sneakers',
    vendor: 'Himalayan Gear House',
    category: 'sports',
    priceNpr: 3200,
    originalPriceNpr: 4200,
    rating: '4.7',
    stockQty: 12,
    lowStockThreshold: 4,
    svgIcon: 'shoes',
  },
  {
    id: 'prod-backpack',
    name: '35L Waterproof Mountain Daypack',
    vendor: 'Sindhu Outdoor Supply',
    category: 'fashion',
    priceNpr: 2150,
    originalPriceNpr: 3100,
    rating: '4.9',
    stockQty: 14,
    lowStockThreshold: 4,
    svgIcon: 'backpack',
  },
  {
    id: 'prod-watch',
    name: 'Solar Field Chronograph Watch',
    vendor: 'Kathmandu Timepieces',
    category: 'fashion',
    priceNpr: 1950,
    originalPriceNpr: 2600,
    rating: '4.7',
    stockQty: 2,
    lowStockThreshold: 4,
    svgIcon: 'watch',
  },
  {
    id: 'prod-kettle',
    name: 'Stainless Electric Tea Kettle (1.8L)',
    vendor: 'Sindhu Home Appliances',
    category: 'home',
    priceNpr: 1450,
    originalPriceNpr: 1850,
    rating: '4.8',
    stockQty: 9,
    lowStockThreshold: 3,
    svgIcon: 'kettle',
  },
];

export const RENT_LISTINGS: RentListing[] = [
  {
    id: 'rent-house-1',
    title: '2 BHK Sunlit House with Terrace',
    category: 'house',
    location: 'Chautara, Sindhupalchok',
    priceLabel: 'Rs. 15,00,000',
    specs: '2 Bedrooms · Modern Kitchen · Road Access',
    image: HOME_INTERIOR_IMAGE,
  },
  {
    id: 'rent-land-1',
    title: 'Agricultural & Residential Land for Sale',
    category: 'land',
    location: 'Melamchi Valley, Ward 11',
    priceLabel: 'Rs. 8,00,000',
    specs: '6 Aana · Irrigation Canal · 16 ft Road',
    image: AGRI_FARMING_IMAGE,
    schematic: 'land',
  },
  {
    id: 'rent-vehicle-1',
    title: '4WD Hill Pickup / Bolero Charter',
    category: 'vehicle',
    location: 'Melamchi ↔ Kathmandu',
    priceLabel: 'Rs. 4,500 / day',
    specs: 'With Verified Driver · Hill Permit Included',
    schematic: 'vehicle',
  },
  {
    id: 'rent-equip-1',
    title: 'Mini Power Tiller & Rotavator',
    category: 'equipment',
    location: 'Jalbiray Agro Hub',
    priceLabel: 'Rs. 2,200 / day',
    specs: '7 HP Diesel · Fuel Efficient · Operator Optional',
    schematic: 'equipment',
  },
];

export const STAY_PROPERTIES: StayProperty[] = [
  {
    id: 'stay-green-valley',
    name: 'Green Valley Resort',
    location: 'Sindhupalchok · Mountain View Ridge',
    rating: '4.8',
    reviewsCount: 124,
    pricePerNightNpr: 2500,
    amenities: 'Mountain Balcony · Organic Breakfast · Hot Shower · Wi-Fi',
    image: GREEN_VALLEY_RESORT_IMAGE,
  },
  {
    id: 'stay-helambu-eco',
    name: 'Helambu Sherpa Heritage Homestay',
    location: 'Tarkeghyang, Helambu',
    rating: '4.9',
    reviewsCount: 89,
    pricePerNightNpr: 1650,
    amenities: 'Local Thakali & Sherpa Meals · Fireplace · Trail Guide',
    image: HOME_INTERIOR_IMAGE,
    schematic: 'homestay',
  },
  {
    id: 'stay-bhotekoshi',
    name: 'Bhotekoshi Riverside Adventure Lodge',
    location: 'Sukute, Sindhupalchok',
    rating: '4.7',
    reviewsCount: 156,
    pricePerNightNpr: 3200,
    amenities: 'Riverside Deck · Rafting Access · Bonfire Lounge',
    schematic: 'lodge',
  },
];

export const AGRI_ITEMS = [
  {
    id: 'agri-seeds',
    type: 'Seeds',
    title: 'High-Yield Vegetable Seed Kit (8 Varieties)',
    priceNpr: 420,
    note: 'Cauliflower, tomato, rayo saag, beans adapted for 800m–2200m hills.',
  },
  {
    id: 'agri-fert',
    type: 'Fertilizer',
    title: 'Organic Vermicompost & Bio-Nutrient (25 kg)',
    priceNpr: 680,
    note: 'Locally produced in Sindhupalchok for soil moisture retention.',
  },
  {
    id: 'agri-tools',
    type: 'Tools',
    title: 'Manual Knapsack Sprayer (16 Liter)',
    priceNpr: 2450,
    note: 'Brass nozzle with dual-strap comfort harness.',
  },
  {
    id: 'agri-advisory',
    type: 'Advisory',
    title: '1-on-1 Agronomist Soil & Crop Check',
    priceNpr: 250,
    note: 'Same-day phone & field guidance for blight, frost, and irrigation.',
  },
];

export const EXPLORE_DESTINATIONS = [
  {
    id: 'exp-amayangri',
    name: 'Ama Yangri Peak (3,771m)',
    region: 'Helambu, Sindhupalchok',
    duration: '2 Days · Moderate Trek',
    highlight: '360° Langtang & Jugal Himal sunrise panorama above Tarkeghyang.',
    image: HERO_BANNER_IMAGE,
  },
  {
    id: 'exp-panchpokhari',
    name: 'Panch Pokhari Sacred Lakes',
    region: 'Jugal Rural Municipality',
    duration: '4 Days · Alpine Trail',
    highlight: 'Five high-altitude glacial lakes at 4,100m surrounded by alpine meadows.',
    image: GREEN_VALLEY_RESORT_IMAGE,
  },
  {
    id: 'exp-bhotekoshi',
    name: 'Bhotekoshi River & Last Resort Gorge',
    region: 'Araniko Highway, Tatopani Route',
    duration: '1 Day · Adventure & Hot Springs',
    highlight: 'White-water rafting, canyon bridge views, and natural Tatopani thermal baths.',
    image: GREEN_ECO_IMAGE,
  },
];

export const DOORSTEP_SERVICES = [
  {
    id: 'srv-electrician',
    name: 'Certified Electrician',
    rateLabel: 'Rs. 350 visit fee',
    eta: 'Within 45 min',
    tasks: 'Inverter wiring, MCB trips, solar battery check, ceiling fans',
  },
  {
    id: 'srv-plumber',
    name: 'Master Plumber',
    rateLabel: 'Rs. 350 visit fee',
    eta: 'Within 45 min',
    tasks: 'Water tank motor, solar geyser piping, leak seal, bathroom fittings',
  },
  {
    id: 'srv-repair',
    name: 'Appliance & Mobile Repair',
    rateLabel: 'Rs. 400 inspection',
    eta: 'Same-day pickup',
    tasks: 'Washing machine, fridge, induction cooker, laptop & phone screens',
  },
];

export const PROMO_CODES = [
  {
    code: 'SINDU10',
    label: '10% off local orders (min Rs. 500, up to Rs. 300)',
    neLabel: '१०% छुट (न्यूनतम Rs. ५००, अधिकतम Rs. ३००)',
    discountType: 'percent' as const,
    value: 10,
    minAmountNpr: 500,
    maxDiscountNpr: 300,
  },
  {
    code: 'LOCAL20',
    label: '20% off big baskets (min Rs. 1,500, up to Rs. 600)',
    neLabel: '२०% छुट (न्यूनतम Rs. १,५००, अधिकतम Rs. ६००)',
    discountType: 'percent' as const,
    value: 20,
    minAmountNpr: 1500,
    maxDiscountNpr: 600,
  },
  {
    code: 'MELAMCHI50',
    label: 'Flat Rs. 50 off delivery fee on any order',
    neLabel: 'कुनै पनि अर्डरमा सीधा Rs. ५० छुट',
    discountType: 'flat' as const,
    value: 50,
    minAmountNpr: 200,
  },
];

