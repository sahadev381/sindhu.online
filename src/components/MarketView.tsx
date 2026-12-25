import { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Eye,
  Heart,
  MapPin,
  Minus,
  Phone,
  Plus,
  Search,
  Store,
} from 'lucide-react';
import { LOCAL_SHOPS } from '../data/localExtras';
import {
  FRESH_MART_IMAGE,
  MARKET_DEALS_IMAGE,
  MARKET_PRODUCTS,
  MOMOS_IMAGE,
} from '../data/sinduData';
import { UI_COPY } from '../data/translations';
import {
  Language,
  ListingDetailItem,
  MarketCartItem,
  MarketCategory,
  MarketProduct,
  MarketplaceListing,
  PaymentRail,
  ReviewEntry,
  WishlistEntry,
} from '../types/sindu';
import { SinduProductVisual } from './SinduVisuals';
import { ReviewsPanel } from './ReviewsPanel';

interface MarketViewProps {
  lang: Language;
  walletBalance: number;
  loyaltyPoints: number;
  cart: MarketCartItem[];
  customListings: MarketplaceListing[];
  stockById: Record<string, number>;
  wishlist: WishlistEntry[];
  reviews: ReviewEntry[];
  followedShopIds?: string[];
  onToggleFollowShop?: (shopId: string) => void;
  onToggleWishlist: (item: Omit<WishlistEntry, 'id'>) => void;
  onSubmitReview: (payload: {
    targetId: string;
    targetTitle: string;
    module: ReviewEntry['module'];
    rating: number;
    comment: string;
  }) => Promise<void>;
  onAddToCart: (product: MarketProduct) => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onOpenListingDetail: (item: ListingDetailItem) => void;
  onRequestQrCheckout: (payload: {
    provider: 'esewa' | 'khalti' | 'fonepay';
    amountNpr: number;
    discountNpr: number;
    pointsUsed: number;
    promoCode?: string;
    summaryTitle: string;
  }) => void;
  onCheckout: (payload: {
    totalNpr: number;
    discountNpr?: number;
    pointsUsed?: number;
    promoCode?: string;
    paymentRail: PaymentRail;
    summaryTitle: string;
  }) => void;
}

const CATEGORIES: { id: MarketCategory; label: string; neLabel: string }[] = [
  { id: 'all', label: 'All Categories', neLabel: 'सबै' },
  { id: 'fresh', label: 'Local Fresh & Kitchens', neLabel: 'ताजा र खाना' },
  { id: 'electronics', label: 'Electronics', neLabel: 'इलेक्ट्रोनिक्स' },
  { id: 'fashion', label: 'Fashion', neLabel: 'फेसन' },
  { id: 'home', label: 'Home & Living', neLabel: 'घरेलु' },
  { id: 'sports', label: 'Sports', neLabel: 'खेलकुद' },
];

export function MarketView({
  lang,
  cart,
  customListings,
  stockById,
  wishlist,
  reviews,
  followedShopIds = [],
  onToggleFollowShop,
  onToggleWishlist,
  onSubmitReview,
  onAddToCart,
  onUpdateQty,
  onOpenListingDetail,
}: MarketViewProps) {
  const copy = UI_COPY[lang];
  const [category, setCategory] = useState<MarketCategory>('all');
  const [query, setQuery] = useState('');
  const [activeShopId, setActiveShopId] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const activeShop = activeShopId ? LOCAL_SHOPS.find((s) => s.id === activeShopId) || null : null;

  const customProducts: MarketProduct[] = customListings
    .filter((l) => l.module === 'market' && l.status === 'active')
    .map((l) => ({
      id: l.id,
      name: l.title,
      vendor: `${l.location} · Verified Seller`,
      category: (['electronics', 'fashion', 'home', 'beauty', 'sports', 'fresh'].includes(
        l.category
      )
        ? l.category
        : 'home') as Exclude<MarketCategory, 'all'>,
      priceNpr: l.priceNpr,
      rating: '5.0',
      stockQty: l.stockQty ?? 15,
      lowStockThreshold: l.lowStockThreshold ?? 5,
      svgIcon: 'backpack',
      isCustom: true,
    }));

  const allProducts = [...customProducts, ...MARKET_PRODUCTS];

  const filtered = allProducts.filter((p) => {
    if (activeShop && p.vendor !== activeShop.vendorName) return false;
    const matchCat = category === 'all' || p.category === category;
    const q = query.trim().toLowerCase();
    const matchQ =
      !q || p.name.toLowerCase().includes(q) || p.vendor.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const openDetailForProduct = (product: MarketProduct) => {
    const stock = stockById[product.id] ?? product.stockQty ?? 15;
    const gallery = product.image
      ? [product.image, MARKET_DEALS_IMAGE, FRESH_MART_IMAGE].filter(
          (v, idx, arr) => arr.indexOf(v) === idx
        )
      : [MARKET_DEALS_IMAGE, MOMOS_IMAGE];

    onOpenListingDetail({
      id: product.id,
      module: 'market',
      title: product.name,
      subtitle: product.vendor,
      priceLabel: `Rs. ${product.priceNpr.toLocaleString()}`,
      originalPriceLabel: product.originalPriceNpr
        ? `Rs. ${product.originalPriceNpr.toLocaleString()}`
        : undefined,
      rating: product.rating,
      stockQty: stock,
      lowStockThreshold: product.lowStockThreshold ?? 5,
      images: gallery,
      specs: [
        lang === 'ne' ? 'सिन्धुपाल्चोक प्रमाणित विक्रेता' : 'Verified local Sindhupalchok seller',
        lang === 'ne' ? 'सोही दिन वा अर्को दिन डेलिभरी' : 'Same-day local dispatch available',
        lang === 'ne' ? '१३% भ्याट बिल उपलब्ध' : 'Printable 13% VAT invoice issued on order',
        lang === 'ne'
          ? 'eSewa, Khalti, FonePay QR समर्थित'
          : 'Supports eSewa, Khalti, FonePay QR & SINDU Wallet',
      ],
      ctaLabel: copy.marketAddToCart,
      onPrimaryAction: () => {
        onAddToCart(product);
      },
    });
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:gap-6 items-start">
        <div className="space-y-4">
          {activeShop ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="p-4 sm:p-5 bg-gradient-to-r from-[#0F2744] to-slate-800 text-white space-y-2">
                <button
                  type="button"
                  onClick={() => setActiveShopId(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-100 hover:text-white"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  {lang === 'ne' ? 'सबै पसल र सामानमा फर्कनुहोस्' : 'Back to All Products & Shops'}
                </button>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg sm:text-xl font-extrabold">
                        {lang === 'ne' ? activeShop.nepaliName : activeShop.vendorName}
                      </h3>
                      {activeShop.verified && <BadgeCheck className="w-4 h-4 text-emerald-400" />}
                    </div>
                    <p className="text-xs text-blue-100 max-w-xl">{activeShop.tagline}</p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-blue-200 pt-1">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {activeShop.location}
                      </span>
                      <span>★ {activeShop.rating}</span>
                      <span>{activeShop.deliveryEta}</span>
                      <a href={`tel:${activeShop.phone}`} className="inline-flex items-center gap-1 underline">
                        <Phone className="w-3 h-3" /> {activeShop.phone}
                      </a>
                    </div>
                  </div>
                  <div className="flex flex-row sm:flex-col items-center sm:items-end gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleFollowShop?.(activeShop.id)}
                      className={`h-9 px-4 rounded-xl text-xs font-bold transition-colors ${
                        followedShopIds.includes(activeShop.id)
                          ? 'bg-emerald-500 text-white'
                          : 'bg-white text-[#0F2744] hover:bg-orange-50'
                      }`}
                    >
                      {followedShopIds.includes(activeShop.id)
                        ? lang === 'ne' ? 'फलो गरिएको' : 'Following ✓'
                        : lang === 'ne' ? '+ पसल फलो गर्नुहोस्' : '+ Follow Shop'}
                    </button>
                    <span className="text-[11px] text-blue-200 font-mono">
                      {(activeShop.baseFollowers + (followedShopIds.includes(activeShop.id) ? 1 : 0)).toLocaleString()}{' '}
                      {lang === 'ne' ? 'फलोअर' : 'followers'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Promotional Deal Banner */}
              <div className="rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12 bg-[#0F2744] text-white border border-slate-200">
                <div className="sm:col-span-7 p-4 sm:p-6 flex flex-col justify-center space-y-2">
                  <p className="text-xs font-semibold text-orange-300">
                    {lang === 'ne' ? 'सिन्धु मार्केट · स्थानीय पसल' : 'SINDU Market · Local Shops'}
                  </p>
                  <h3 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-balance">
                    {copy.marketDealsTitle}
                  </h3>
                  <p className="text-xs sm:text-sm text-blue-100">{copy.marketDealsDesc}</p>
                  <p className="text-[11px] text-orange-200 font-mono">
                    {lang === 'ne'
                      ? 'प्रोमो: SINDU10 (१०% छुट) · LOCAL20 (२०% छुट)'
                      : 'Codes: SINDU10 (10% off) · LOCAL20 (20% off) · MELAMCHI50'}
                  </p>
                </div>
                <div className="sm:col-span-5 relative min-h-[140px] sm:min-h-[160px] bg-slate-800">
                  <img
                    src={MARKET_DEALS_IMAGE}
                    alt="Wireless headphones, trail running sneakers, and mountain daypack showcase"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Local Shops Directory Strip */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Store className="w-3.5 h-3.5 text-orange-500" />
                    {lang === 'ne' ? 'प्रमाणित स्थानीय पसलहरू' : 'Verified Local Shop Storefronts'}
                  </h4>
                  <span className="text-[11px] text-slate-400">
                    {lang === 'ne' ? 'छानेर हेर्नुहोस्' : 'Tap to browse shop'}
                  </span>
                </div>
                <div className="flex gap-2.5 overflow-x-auto pb-1">
                  {LOCAL_SHOPS.map((shop) => {
                    const isFollowing = followedShopIds.includes(shop.id);
                    return (
                      <div
                        key={shop.id}
                        className="min-w-[205px] max-w-[220px] shrink-0 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 flex flex-col justify-between gap-2"
                      >
                        <button
                          type="button"
                          onClick={() => setActiveShopId(shop.id)}
                          className="text-left space-y-0.5"
                        >
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {lang === 'ne' ? shop.nepaliName : shop.vendorName}
                            </span>
                            {shop.verified && <BadgeCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                          </div>
                          <p className="text-[11px] text-slate-500 truncate">{shop.location}</p>
                        </button>
                        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-slate-800">
                          <span className="text-[11px] font-mono text-slate-500">★ {shop.rating}</span>
                          <button
                            type="button"
                            onClick={() => onToggleFollowShop?.(shop.id)}
                            className={`h-6 px-2 rounded-md text-[10px] font-bold transition-colors ${
                              isFollowing
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200 hover:bg-orange-100 hover:text-orange-700'
                            }`}
                          >
                            {isFollowing ? (lang === 'ne' ? 'फलो गरिएको' : 'Following') : lang === 'ne' ? '+ फलो' : '+ Follow'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3">
            <div className="flex overflow-x-auto sm:flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    category === cat.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lang === 'ne' ? cat.neLabel : cat.label}
                </button>
              ))}
            </div>

            <div className="relative sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === 'ne' ? 'सामान खोज्नुहोस्...' : 'Search products...'}
                className="w-full min-h-[40px] pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-2">
              <p className="text-sm font-medium text-slate-700">No items matched &quot;{query}&quot;.</p>
              <button
                type="button"
                onClick={() => {
                  setCategory('all');
                  setQuery('');
                }}
                className="text-xs font-semibold text-orange-600 hover:text-orange-700"
              >
                {lang === 'ne' ? 'सबै सामान देखाउनुहोस्' : 'Show All Products'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filtered.map((product) => {
                const inCart = cart.find((c) => c.product.id === product.id);
                const showFallback = !product.image || brokenImages[product.id];
                const stock = stockById[product.id] ?? product.stockQty ?? 15;
                const thresh = product.lowStockThreshold ?? 5;
                const outOfStock = stock <= 0;
                const lowStock = !outOfStock && stock <= thresh;
                const isSaved = wishlist.some((w) => w.targetId === product.id);

                return (
                  <article
                    key={product.id}
                    className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between group"
                  >
                    <div>
                      <div
                        className="aspect-[4/3] w-full bg-slate-100 overflow-hidden relative cursor-pointer"
                        onClick={() => openDetailForProduct(product)}
                      >
                        {!showFallback && product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setBrokenImages((prev) => ({ ...prev, [product.id]: true }))
                            }
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <SinduProductVisual type={product.svgIcon || 'headphones'} />
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleWishlist({
                              targetId: product.id,
                              module: 'market',
                              title: product.name,
                              subtitle: product.vendor,
                              priceLabel: `Rs. ${product.priceNpr.toLocaleString()}`,
                            });
                          }}
                          aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
                          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 border border-slate-200 shadow-sm flex items-center justify-center hover:scale-105 transition-transform"
                        >
                          <Heart
                            className={`w-4 h-4 ${
                              isSaved ? 'fill-rose-500 text-rose-500' : 'text-slate-600'
                            }`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openDetailForProduct(product);
                          }}
                          aria-label={`View details for ${product.name}`}
                          className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-950/70 text-white text-[11px] font-semibold backdrop-blur-sm opacity-90 hover:opacity-100"
                        >
                          <Eye className="w-3 h-3" />
                          {lang === 'ne' ? 'विवरण' : 'Details'}
                        </button>
                      </div>
                      <div className="p-3 sm:p-4 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const matched = LOCAL_SHOPS.find((s) => s.vendorName === product.vendor);
                              if (matched) setActiveShopId(matched.id);
                            }}
                            className="text-xs text-slate-500 hover:text-orange-600 truncate text-left"
                          >
                            {product.vendor} · ★ {product.rating}
                          </button>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0 ${
                              outOfStock
                                ? 'bg-rose-50 text-rose-700'
                                : lowStock
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {outOfStock
                              ? copy.marketOutOfStock
                              : lowStock
                                ? `${copy.marketLowStock}: ${stock}`
                                : `${stock} ${copy.marketInStock}`}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => openDetailForProduct(product)}
                          className="text-left text-sm font-bold text-slate-900 hover:text-orange-600 transition-colors"
                        >
                          {product.name}
                        </button>
                      </div>
                    </div>

                    <div className="px-4 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-2">
                        <span className="text-base font-bold font-mono tabular-nums text-slate-900">
                          Rs. {product.priceNpr.toLocaleString()}
                        </span>
                        {product.originalPriceNpr && (
                          <span className="text-xs font-mono tabular-nums text-slate-400 line-through">
                            Rs. {product.originalPriceNpr.toLocaleString()}
                          </span>
                        )}
                      </div>

                      {!inCart ? (
                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={() => onAddToCart(product)}
                          className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0F2744] hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                        >
                          {outOfStock ? copy.marketOutOfStock : copy.marketAddToCart}
                        </button>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 border border-slate-200 rounded-xl p-1 bg-slate-50">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, -1)}
                            aria-label={`Remove one ${product.name}`}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-700 hover:bg-white"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-mono font-bold tabular-nums px-1.5">
                            {inCart.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={inCart.quantity >= stock}
                            onClick={() => onUpdateQty(product.id, 1)}
                            aria-label={`Add one ${product.name}`}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-700 hover:bg-white disabled:opacity-40"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <ReviewsPanel
        lang={lang}
        module="market"
        targets={allProducts.map((p) => ({ id: p.id, title: p.name }))}
        reviews={reviews}
        onSubmitReview={onSubmitReview}
      />
    </div>
  );
}
