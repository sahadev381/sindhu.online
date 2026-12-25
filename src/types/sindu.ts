export type SinduModule =
  | 'market'
  | 'ride'
  | 'rent'
  | 'stay'
  | 'green'
  | 'agri'
  | 'explore'
  | 'services'
  | 'community'
  | 'partners'
  | 'wallet'
  | 'admin';

export type Language = 'en' | 'ne';

export type PaymentRail = 'wallet' | 'esewa' | 'khalti' | 'fonepay' | 'card';

export interface RouteLocation {
  id: string;
  name: string;
  nepaliName: string;
  region: 'Sindhupalchok' | 'Kavre' | 'Kathmandu';
  query: string;
  x: number;
  y: number;
}

export type RideVehicle = 'bike' | 'car' | 'suv';

export interface ActiveSinduRide {
  id: string;
  pickup: RouteLocation;
  dropoff: RouteLocation;
  vehicle: RideVehicle;
  fareNpr: number;
  etaMinutes: number;
  distanceKm: number;
  paymentRail: PaymentRail;
  driverName: string;
  driverRating: string;
  driverPlate: string;
  status: 'arriving' | 'in_trip' | 'completed';
  createdAt: string;
}

export type MarketCategory =
  | 'all'
  | 'electronics'
  | 'fashion'
  | 'home'
  | 'beauty'
  | 'sports'
  | 'fresh';

export interface MarketProduct {
  id: string;
  name: string;
  vendor: string;
  category: Exclude<MarketCategory, 'all'>;
  priceNpr: number;
  originalPriceNpr?: number;
  rating: string;
  stockQty?: number;
  lowStockThreshold?: number;
  image?: string;
  svgIcon?: 'headphones' | 'shoes' | 'backpack' | 'watch' | 'kettle' | 'jacket';
  isCustom?: boolean;
}

export interface MarketCartItem {
  product: MarketProduct;
  quantity: number;
}

export type RentCategory = 'all' | 'house' | 'land' | 'vehicle' | 'equipment';

export interface RentListing {
  id: string;
  title: string;
  category: Exclude<RentCategory, 'all'>;
  location: string;
  priceLabel: string;
  specs: string;
  image?: string;
  schematic?: 'house' | 'land' | 'vehicle' | 'equipment';
}

export interface StayProperty {
  id: string;
  name: string;
  location: string;
  rating: string;
  reviewsCount: number;
  pricePerNightNpr: number;
  amenities: string;
  image?: string;
  schematic?: 'resort' | 'homestay' | 'lodge';
}

export type OrderStatus =
  | 'Pending'
  | 'Dispatched'
  | 'In Transit'
  | 'Completed'
  | 'Confirmed'
  | 'Scheduled'
  | 'Assigned'
  | 'Credited'
  | 'Ordered'
  | 'Saved'
  | 'Cancelled';

export interface ActivityEntry {
  id: string;
  ownerId?: string;
  customerName?: string;
  module: Exclude<SinduModule, 'wallet' | 'admin' | 'partners'> | 'topup';
  title: string;
  detail: string;
  amountNpr: number;
  paymentLabel: string;
  status: OrderStatus | string;
  timestamp: string;
  refCode: string;
}

export interface NotificationEntry {
  id: string;
  title: string;
  message: string;
  module: string;
  read: boolean;
  timestamp: string;
}

export interface MarketplaceListing {
  id: string;
  module: 'market' | 'rent' | 'stay' | 'services';
  title: string;
  subtitle: string;
  location: string;
  priceLabel: string;
  priceNpr: number;
  category: string;
  specs: string;
  stockQty?: number;
  lowStockThreshold?: number;
  createdBy: string;
  status: 'active' | 'paused';
}

export type PartnerRoleType =
  | 'vendor'
  | 'driver'
  | 'host'
  | 'rent_owner'
  | 'technician'
  | 'agri_supplier';

export interface PartnerApplication {
  id: string;
  ownerId: string;
  businessName: string;
  ownerName: string;
  phone: string;
  role: PartnerRoleType;
  region: string;
  vehicleOrLicense: string;
  note: string;
  status: 'pending' | 'approved' | 'rejected' | 'paused';
  timestamp: string;
}

export interface InvoiceRecord {
  id: string;
  ownerId: string;
  invoiceNumber: string;
  orderRef: string;
  module: string;
  customerName: string;
  itemTitle: string;
  detail: string;
  paymentLabel: string;
  subtotalNpr: number;
  vatNpr: number;
  totalNpr: number;
  status: 'issued' | 'paid' | 'void';
  timestamp: string;
}

export interface ReviewEntry {
  id: string;
  ownerId: string;
  targetId: string;
  targetTitle: string;
  module: 'market' | 'rent' | 'stay' | 'explore' | 'services';
  authorName: string;
  rating: number;
  comment: string;
  timestamp: string;
}

export interface WishlistEntry {
  id: string;
  targetId: string;
  module: 'market' | 'rent' | 'stay' | 'explore';
  title: string;
  subtitle: string;
  priceLabel: string;
}

export interface ChatThread {
  id: string;
  ownerId: string;
  orderRef: string;
  title: string;
  partnerName: string;
  module: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  senderRole: 'customer' | 'partner' | 'admin';
  senderName: string;
  text: string;
  timestamp: string;
}

export interface PromoCode {
  code: string;
  label: string;
  neLabel: string;
  discountType: 'percent' | 'flat';
  value: number;
  minAmountNpr: number;
  maxDiscountNpr?: number;
}

export interface ListingDetailItem {
  id: string;
  module: 'market' | 'rent' | 'stay' | 'explore';
  title: string;
  subtitle: string;
  location?: string;
  priceLabel: string;
  originalPriceLabel?: string;
  rating?: string;
  specs: string[];
  images: string[];
  stockQty?: number;
  lowStockThreshold?: number;
  ctaLabel: string;
  onPrimaryAction?: () => void;
}

export interface AgriAdviceResult {
  summary: string;
  diagnosis: string;
  actionSteps: string[];
  organicTips: string[];
  recommendedSupplies: string[];
  warningNote: string;
}

export interface TripPlanResult {
  title: string;
  bestSeason: string;
  estimatedBudgetNpr: number;
  transportTip: string;
  daysPlan: {
    day: number;
    title: string;
    highlights: string[];
    stayTip: string;
  }[];
  packingList: string[];
}

export type PayoutMethod = 'bank' | 'esewa' | 'khalti';

export interface PayoutRequest {
  id: string;
  ownerId: string;
  partnerName: string;
  role: 'vendor' | 'driver' | 'host' | 'technician';
  amountNpr: number;
  method: PayoutMethod;
  accountDetail: string;
  status: 'requested' | 'processing' | 'paid' | 'rejected';
  referenceNote: string;
  timestamp: string;
}

export interface SavedAddress {
  id: string;
  label: string;
  region: string;
  streetLandmark: string;
  phone: string;
  isDefault: boolean;
}

export interface BusSchedule {
  id: string;
  operator: string;
  vehicleType: 'bus' | 'jeep';
  routeTitle: string;
  nepaliRouteTitle: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  fareNpr: number;
  totalSeats: number;
  bookedSeats: string[];
  highway: 'Araniko' | 'Melamchi–Helambu' | 'Chautara–Dolalghat';
  amenities: string[];
}

export type CommunityPostType =
  | 'blood_request'
  | 'donor'
  | 'ward_notice'
  | 'event'
  | 'lost_found';

export interface CommunityPost {
  id: string;
  ownerId: string;
  type: CommunityPostType;
  title: string;
  body: string;
  location: string;
  contactName: string;
  contactPhone: string;
  bloodGroup?: 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-';
  urgency?: 'normal' | 'urgent' | 'critical';
  eventDate?: string;
  resolved: boolean;
  timestamp: string;
}

export interface BroadcastNotice {
  id: string;
  title: string;
  message: string;
  severity: 'info' | 'deal' | 'alert';
  targetVertical: string;
  authorName: string;
  active: boolean;
  timestamp: string;
}

export interface ListingDraftResult {
  title: string;
  subtitle: string;
  category: string;
  specs: string;
  suggestedPriceNpr: number;
  seoTags: string[];
}

export interface LocalShopProfile {
  id: string;
  vendorName: string;
  nepaliName: string;
  tagline: string;
  location: string;
  phone: string;
  rating: string;
  verified: boolean;
  baseFollowers: number;
  deliveryEta: string;
  bannerImage?: string;
}
