import { useState } from 'react';
import { Calendar, CheckCircle2, Heart, MapPin, Search } from 'lucide-react';
import { RENT_LISTINGS } from '../data/sinduData';
import { UI_COPY } from '../data/translations';
import {
  Language,
  ListingDetailItem,
  MarketplaceListing,
  RentCategory,
  RentListing,
  ReviewEntry,
  WishlistEntry,
} from '../types/sindu';
import { SinduSchematicVisual } from './SinduVisuals';
import { ReviewsPanel } from './ReviewsPanel';

interface RentViewProps {
  lang: Language;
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
  onBookInquiry: (listing: RentListing, contactPhone: string) => void;
}

export function RentView({
  lang,
  customListings,
  wishlist,
  reviews,
  onToggleWishlist,
  onSubmitReview,
  onOpenListingDetail,
  onBookInquiry,
}: RentViewProps) {
  const copy = UI_COPY[lang];
  const [category, setCategory] = useState<RentCategory>('all');
  const [query, setQuery] = useState('');
  const [activeListing, setActiveListing] = useState<RentListing | null>(null);
  const [phone, setPhone] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [bookedIds, setBookedIds] = useState<Record<string, boolean>>({});
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const customRent: RentListing[] = customListings
    .filter((l) => l.module === 'rent' && l.status === 'active')
    .map((l) => ({
      id: l.id,
      title: l.title,
      category:
        (['house', 'land', 'vehicle', 'equipment'].includes(l.category)
          ? l.category
          : 'house') as Exclude<RentCategory, 'all'>,
      location: l.location,
      priceLabel: l.priceLabel,
      specs: l.specs || l.subtitle,
      schematic:
        (['house', 'land', 'vehicle', 'equipment'].includes(l.category)
          ? l.category
          : 'house') as 'house' | 'land' | 'vehicle' | 'equipment',
    }));

  const allListings = [...customRent, ...RENT_LISTINGS];

  const filtered = allListings.filter((item) => {
    const matchCat = category === 'all' || item.category === category;
    const q = query.trim().toLowerCase();
    const matchQ =
      !q || item.title.toLowerCase().includes(q) || item.location.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const handleConfirm = () => {
    if (!activeListing) return;
    if (phone.replace(/\D/g, '').length < 10) {
      setErrorMsg(
        lang === 'ne' ? 'मान्य १० अंकको फोन नम्बर राख्नुहोस्।' : 'Enter a valid 10-digit phone number.'
      );
      return;
    }
    setErrorMsg('');
    onBookInquiry(activeListing, phone.trim());
    setBookedIds((prev) => ({ ...prev, [activeListing.id]: true }));
    setActiveListing(null);
    setPhone('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl">
          {(
            [
              { id: 'all', label: copy.rentAllListings },
              { id: 'house', label: lang === 'ne' ? 'घर' : 'House' },
              { id: 'land', label: lang === 'ne' ? 'जग्गा' : 'Land' },
              { id: 'vehicle', label: lang === 'ne' ? 'गाडी' : 'Vehicle' },
              { id: 'equipment', label: lang === 'ne' ? 'उपकरण' : 'Equipment' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`min-h-[36px] px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                category === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.rentSearchPlaceholder}
            className="w-full min-h-[40px] pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
      </div>

      {activeListing && (
        <div className="rounded-2xl border border-orange-200 bg-orange-50/50 p-5 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-orange-700">
                {lang === 'ne' ? 'सिन्धु रेन्ट सोधपुछ' : 'SINDU Rent Inquiry'}
              </p>
              <h4 className="text-base font-bold text-slate-900">{activeListing.title}</h4>
              <p className="text-xs text-slate-600">
                {activeListing.location} · {activeListing.priceLabel}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveListing(null);
                setErrorMsg('');
              }}
              className="text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              {lang === 'ne' ? 'बन्द गर्नुहोस्' : 'Close'}
            </button>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Your Mobile (+977-98XXXXXXXX)"
              className="flex-1 min-h-[44px] px-3.5 py-2 text-sm font-mono bg-white border border-slate-200 rounded-xl"
            />
            <button
              type="button"
              onClick={handleConfirm}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold whitespace-nowrap shrink-0"
            >
              {lang === 'ne' ? 'भेट / बुकिङ पक्का गर्नुहोस्' : 'Confirm Visit / Booking'}
            </button>
          </div>
          {errorMsg && <p className="text-xs font-medium text-rose-700">{errorMsg}</p>}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {filtered.map((item) => {
          const showFallback = !item.image || brokenImages[item.id];
          const isBooked = bookedIds[item.id];
          const isSaved = wishlist.some((w) => w.targetId === item.id);
          return (
            <article
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div
                  className="aspect-[4/3] w-full bg-slate-100 overflow-hidden relative cursor-pointer"
                  onClick={() =>
                    onOpenListingDetail({
                      id: item.id,
                      module: 'rent',
                      title: item.title,
                      subtitle: item.category.toUpperCase(),
                      location: item.location,
                      priceLabel: item.priceLabel,
                      images: item.image ? [item.image] : [],
                      specs: item.specs.split('·').map((s) => s.trim()).filter(Boolean),
                      ctaLabel: copy.rentInquireBtn,
                      onPrimaryAction: () => setActiveListing(item),
                    })
                  }
                >
                  {!showFallback && item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <SinduSchematicVisual type={item.schematic || 'house'} />
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWishlist({
                        targetId: item.id,
                        module: 'rent',
                        title: item.title,
                        subtitle: item.location,
                        priceLabel: item.priceLabel,
                      });
                    }}
                    aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 border border-slate-200 shadow-sm flex items-center justify-center"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isSaved ? 'fill-rose-500 text-rose-500' : 'text-slate-600'
                      }`}
                    />
                  </button>
                </div>
                <div className="p-4 space-y-1.5">
                  <p className="text-xs text-slate-500 capitalize">{item.category}</p>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenListingDetail({
                        id: item.id,
                        module: 'rent',
                        title: item.title,
                        subtitle: item.category.toUpperCase(),
                        location: item.location,
                        priceLabel: item.priceLabel,
                        images: item.image ? [item.image] : [],
                        specs: item.specs.split('·').map((s) => s.trim()).filter(Boolean),
                        ctaLabel: copy.rentInquireBtn,
                        onPrimaryAction: () => setActiveListing(item),
                      })
                    }
                    className="text-left text-sm font-bold text-slate-900 hover:text-orange-600 transition-colors"
                  >
                    {item.title}
                  </button>
                  <p className="text-xs text-slate-600 inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{item.location}</span>
                  </p>
                  <p className="text-xs text-slate-500 pt-1">{item.specs}</p>
                </div>
              </div>

              <div className="px-4 pb-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-sm font-bold font-mono tabular-nums text-slate-900">
                  {item.priceLabel}
                </span>
                {isBooked ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {copy.rentRequested}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveListing(item)}
                    className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F2744] hover:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    {copy.rentInquireBtn}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <ReviewsPanel
        lang={lang}
        module="rent"
        targets={allListings.map((r) => ({ id: r.id, title: r.title }))}
        reviews={reviews}
        onSubmitReview={onSubmitReview}
      />
    </div>
  );
}
