import { useState } from 'react';
import { CheckCircle2, Heart, MapPin, Star } from 'lucide-react';
import { STAY_PROPERTIES } from '../data/sinduData';
import { UI_COPY } from '../data/translations';
import {
  Language,
  ListingDetailItem,
  MarketplaceListing,
  PaymentRail,
  ReviewEntry,
  StayProperty,
  WishlistEntry,
} from '../types/sindu';
import { SinduSchematicVisual } from './SinduVisuals';
import { ReviewsPanel } from './ReviewsPanel';

interface StayViewProps {
  lang: Language;
  walletBalance: number;
  customListings: MarketplaceListing[];
  wishlist: WishlistEntry[];
  reviews: ReviewEntry[];
  onToggleWishlist: (item: Omit<WishlistEntry, 'id'>) => void;
  onSubmitReview: (payload: {
    targetId: string;
    targetTitle: string;
    module: ReviewEntry['module'];
    rating: number;
    comment: string;
  }) => Promise<void>;
  onOpenListingDetail: (item: ListingDetailItem) => void;
  onBookStay: (payload: {
    property: StayProperty;
    nights: number;
    totalNpr: number;
    paymentRail: PaymentRail;
  }) => void;
}

export function StayView({
  lang,
  walletBalance,
  customListings,
  wishlist,
  reviews,
  onToggleWishlist,
  onSubmitReview,
  onOpenListingDetail,
  onBookStay,
}: StayViewProps) {
  const copy = UI_COPY[lang];
  const [selectedStay, setSelectedStay] = useState<StayProperty | null>(null);
  const [nights, setNights] = useState(2);
  const [paymentRail, setPaymentRail] = useState<PaymentRail>('esewa');
  const [errorMsg, setErrorMsg] = useState('');
  const [bookedIds, setBookedIds] = useState<Record<string, boolean>>({});
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const customStays: StayProperty[] = customListings
    .filter((l) => l.module === 'stay' && l.status === 'active')
    .map((l) => ({
      id: l.id,
      name: l.title,
      location: l.location,
      rating: '4.9',
      reviewsCount: 12,
      pricePerNightNpr: l.priceNpr,
      amenities: l.specs || l.subtitle,
      schematic: 'resort',
    }));

  const allStays = [...customStays, ...STAY_PROPERTIES];

  const handleConfirmStay = () => {
    if (!selectedStay) return;
    const totalNpr = selectedStay.pricePerNightNpr * nights;
    if (paymentRail === 'wallet' && walletBalance < totalNpr) {
      setErrorMsg(
        lang === 'ne'
          ? 'वालेट ब्यालेन्स अपुग छ। eSewa, Khalti, FonePay वा कार्ड रोज्नुहोस्।'
          : 'Insufficient SINDU Wallet balance. Choose eSewa, Khalti, FonePay, or Card.'
      );
      return;
    }
    setErrorMsg('');
    onBookStay({ property: selectedStay, nights, totalNpr, paymentRail });
    setBookedIds((prev) => ({ ...prev, [selectedStay.id]: true }));
    setSelectedStay(null);
  };

  return (
    <div className="space-y-6">
      {selectedStay && (
        <div className="rounded-2xl border border-orange-200 bg-orange-50/50 p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-orange-700">
                {lang === 'ne' ? 'तुरुन्त कोठा बुकिङ' : 'SINDU Stay Instant Reservation'}
              </p>
              <h4 className="text-base font-bold text-slate-900">{selectedStay.name}</h4>
              <p className="text-xs text-slate-600">{selectedStay.location}</p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedStay(null)}
              className="text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              {lang === 'ne' ? 'बन्द गर्नुहोस्' : 'Close'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                {copy.stayNightsLabel}
              </label>
              <select
                value={nights}
                onChange={(e) => setNights(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-xl"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} {lang === 'ne' ? 'रात' : n === 1 ? 'Night' : 'Nights'}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                {copy.marketPayLabel}
              </label>
              <select
                value={paymentRail}
                onChange={(e) => setPaymentRail(e.target.value as PaymentRail)}
                className="w-full min-h-[44px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
              >
                <option value="esewa">eSewa</option>
                <option value="khalti">Khalti</option>
                <option value="fonepay">FonePay</option>
                <option value="wallet">SINDU Wallet</option>
                <option value="card">Bank Card</option>
              </select>
            </div>
            <button
              type="button"
              onClick={handleConfirmStay}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold whitespace-nowrap shrink-0"
            >
              {copy.stayConfirmBtn} · Rs. {(selectedStay.pricePerNightNpr * nights).toLocaleString()}
            </button>
          </div>
          {errorMsg && <p className="text-xs font-medium text-rose-700">{errorMsg}</p>}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {allStays.map((stay) => {
          const showFallback = !stay.image || brokenImages[stay.id];
          const isBooked = bookedIds[stay.id];
          const isSaved = wishlist.some((w) => w.targetId === stay.id);
          return (
            <article
              key={stay.id}
              className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div
                  className="aspect-[4/3] w-full bg-slate-100 overflow-hidden relative cursor-pointer"
                  onClick={() =>
                    onOpenListingDetail({
                      id: stay.id,
                      module: 'stay',
                      title: stay.name,
                      subtitle: `${stay.reviewsCount} verified guest reviews`,
                      location: stay.location,
                      priceLabel: `Rs. ${stay.pricePerNightNpr.toLocaleString()} / night`,
                      rating: stay.rating,
                      images: stay.image ? [stay.image] : [],
                      specs: stay.amenities.split('·').map((s) => s.trim()).filter(Boolean),
                      ctaLabel: copy.stayBookNow,
                      onPrimaryAction: () => {
                        setSelectedStay(stay);
                        setErrorMsg('');
                      },
                    })
                  }
                >
                  {!showFallback && stay.image ? (
                    <img
                      src={stay.image}
                      alt={stay.name}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [stay.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <SinduSchematicVisual type={stay.schematic || 'resort'} />
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWishlist({
                        targetId: stay.id,
                        module: 'stay',
                        title: stay.name,
                        subtitle: stay.location,
                        priceLabel: `Rs. ${stay.pricePerNightNpr.toLocaleString()} / night`,
                      });
                    }}
                    aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
                    className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 border border-slate-200 shadow-sm flex items-center justify-center"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isSaved ? 'fill-rose-500 text-rose-500' : 'text-slate-600'
                      }`}
                    />
                  </button>
                </div>
                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                      <Star className="w-3.5 h-3.5 text-orange-500 fill-orange-500" />
                      {stay.rating} ({stay.reviewsCount} reviews)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenListingDetail({
                        id: stay.id,
                        module: 'stay',
                        title: stay.name,
                        subtitle: `${stay.reviewsCount} verified guest reviews`,
                        location: stay.location,
                        priceLabel: `Rs. ${stay.pricePerNightNpr.toLocaleString()} / night`,
                        rating: stay.rating,
                        images: stay.image ? [stay.image] : [],
                        specs: stay.amenities.split('·').map((s) => s.trim()).filter(Boolean),
                        ctaLabel: copy.stayBookNow,
                        onPrimaryAction: () => {
                          setSelectedStay(stay);
                          setErrorMsg('');
                        },
                      })
                    }
                    className="text-left text-base font-bold text-slate-900 hover:text-orange-600 transition-colors"
                  >
                    {stay.name}
                  </button>
                  <p className="text-xs text-slate-600 inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{stay.location}</span>
                  </p>
                  <p className="text-xs text-slate-500 pt-1">{stay.amenities}</p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <div>
                  <span className="text-base font-bold font-mono tabular-nums text-slate-900">
                    Rs. {stay.pricePerNightNpr.toLocaleString()}
                  </span>
                  <span className="text-xs text-slate-500"> / {lang === 'ne' ? 'रात' : 'night'}</span>
                </div>
                {isBooked ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    {copy.stayBooked}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedStay(stay);
                      setErrorMsg('');
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold whitespace-nowrap shrink-0"
                  >
                    {copy.stayBookNow}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <ReviewsPanel
        lang={lang}
        module="stay"
        targets={allStays.map((s) => ({ id: s.id, title: s.name }))}
        reviews={reviews}
        onSubmitReview={onSubmitReview}
      />
    </div>
  );
}
