import { useState } from 'react';
import { CheckCircle2, Heart, MapPin, Star, X } from 'lucide-react';
import { Language, ListingDetailItem, ReviewEntry } from '../types/sindu';

interface ListingDetailModalProps {
  item: ListingDetailItem | null;
  lang: Language;
  isSaved: boolean;
  reviews: ReviewEntry[];
  onToggleWishlist: () => void;
  onClose: () => void;
}

export function ListingDetailModal({
  item,
  lang,
  isSaved,
  reviews,
  onToggleWishlist,
  onClose,
}: ListingDetailModalProps) {
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  if (!item) return null;

  const imgs = item.images.length > 0 ? item.images : [];
  const currentImg = imgs[Math.min(activeImgIdx, Math.max(0, imgs.length - 1))];
  const itemReviews = reviews.filter((r) => r.targetId === item.id);
  const outOfStock = item.stockQty !== undefined && item.stockQty <= 0;
  const lowStock =
    item.stockQty !== undefined &&
    !outOfStock &&
    item.stockQty <= (item.lowStockThreshold ?? 5);

  return (
    <div
      className="fixed inset-0 z-[78] bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center p-4 print:hidden"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-wide text-orange-600">
              {item.module}
            </span>
            <span className="text-slate-300">·</span>
            <h3 className="text-sm font-bold text-[#0F2744] truncate">{item.title}</h3>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleWishlist}
              aria-label="Toggle wishlist"
              className="w-9 h-9 rounded-full border border-slate-200 bg-white flex items-center justify-center hover:border-rose-300"
            >
              <Heart
                className={`w-4 h-4 ${isSaved ? 'fill-rose-500 text-rose-500' : 'text-slate-600'}`}
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close detail modal"
              className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-6 space-y-3">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
              {currentImg ? (
                <img
                  src={currentImg}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                  {lang === 'ne' ? 'तस्बिर उपलब्ध छैन' : 'Preview image'}
                </div>
              )}
            </div>
            {imgs.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {imgs.map((img, i) => (
                  <button
                    key={`${img}-${i}`}
                    type="button"
                    onClick={() => setActiveImgIdx(i)}
                    className={`aspect-square rounded-xl overflow-hidden border-2 transition-colors ${
                      activeImgIdx === i ? 'border-orange-500' : 'border-slate-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${item.title} view ${i + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="md:col-span-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {item.rating && (
                  <span className="inline-flex items-center gap-1 font-bold text-slate-900 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                    {item.rating}
                  </span>
                )}
                {item.stockQty !== undefined && (
                  <span
                    className={`font-bold px-2 py-0.5 rounded-md ${
                      outOfStock
                        ? 'bg-rose-50 text-rose-700'
                        : lowStock
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {outOfStock
                      ? lang === 'ne'
                        ? 'स्टक सकियो'
                        : 'Out of stock'
                      : `${item.stockQty} ${lang === 'ne' ? 'स्टकमा' : 'in stock'}`}
                  </span>
                )}
              </div>

              <div>
                <h2 className="font-display text-xl font-extrabold text-[#0F2744] leading-snug">
                  {item.title}
                </h2>
                <p className="text-sm text-slate-600 mt-1">{item.subtitle}</p>
                {item.location && (
                  <p className="text-xs text-slate-500 inline-flex items-center gap-1 mt-1.5">
                    <MapPin className="w-3.5 h-3.5 text-orange-500" />
                    {item.location}
                  </p>
                )}
              </div>

              <div className="flex items-baseline gap-2.5 pt-1">
                <span className="text-2xl font-extrabold font-mono tabular-nums text-[#0F2744]">
                  {item.priceLabel}
                </span>
                {item.originalPriceLabel && (
                  <span className="text-sm font-mono text-slate-400 line-through">
                    {item.originalPriceLabel}
                  </span>
                )}
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-700">
                  {lang === 'ne' ? 'विशेषता र विवरण' : 'Highlights & Specifications'}
                </p>
                <ul className="space-y-1.5">
                  {item.specs.map((spec) => (
                    <li key={spec} className="text-xs text-slate-600 flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {itemReviews.length > 0 && (
                <div className="space-y-2 pt-3 border-t border-slate-100">
                  <p className="text-xs font-bold text-slate-700">
                    {lang === 'ne'
                      ? `ग्राहक समीक्षा (${itemReviews.length})`
                      : `Customer Reviews (${itemReviews.length})`}
                  </p>
                  <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                    {itemReviews.slice(0, 3).map((r) => (
                      <div key={r.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                        <div className="flex justify-between font-semibold text-slate-800">
                          <span>{r.authorName}</span>
                          <span className="text-amber-600">★ {r.rating}</span>
                        </div>
                        <p className="text-slate-600 mt-0.5">{r.comment}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex gap-2.5">
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => {
                  item.onPrimaryAction?.();
                  onClose();
                }}
                className="flex-1 min-h-[46px] px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white text-sm font-bold transition-colors"
              >
                {outOfStock ? (lang === 'ne' ? 'स्टक सकियो' : 'Out of Stock') : item.ctaLabel}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700"
              >
                {lang === 'ne' ? 'बन्द' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
