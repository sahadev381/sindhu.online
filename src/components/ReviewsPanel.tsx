import { FormEvent, useState } from 'react';
import { MessageSquarePlus, Star } from 'lucide-react';
import { UI_COPY } from '../data/translations';
import { Language, ReviewEntry } from '../types/sindu';

interface ReviewsPanelProps {
  lang: Language;
  module: ReviewEntry['module'];
  targets: { id: string; title: string }[];
  reviews: ReviewEntry[];
  onSubmitReview: (payload: {
    targetId: string;
    targetTitle: string;
    module: ReviewEntry['module'];
    rating: number;
    comment: string;
  }) => Promise<void>;
}

export function ReviewsPanel({
  lang,
  module,
  targets,
  reviews,
  onSubmitReview,
}: ReviewsPanelProps) {
  const copy = UI_COPY[lang];
  const [targetId, setTargetId] = useState(targets[0]?.id || '');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');

  const moduleReviews = reviews.filter((r) => r.module === module);
  const avgRating =
    moduleReviews.length > 0
      ? (moduleReviews.reduce((s, r) => s + r.rating, 0) / moduleReviews.length).toFixed(1)
      : '4.8';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const target = targets.find((t) => t.id === targetId) || targets[0];
    if (!target || !comment.trim()) return;
    setSubmitting(true);
    setNotice('');
    try {
      await onSubmitReview({
        targetId: target.id,
        targetTitle: target.title,
        module,
        rating,
        comment: comment.trim().slice(0, 300),
      });
      setComment('');
      setNotice(lang === 'ne' ? 'समीक्षा प्रकाशित भयो!' : 'Review posted. Thank you!');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to post review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <MessageSquarePlus className="w-4 h-4 text-orange-500" />
          <h4 className="text-sm font-bold text-slate-900">{copy.reviewsTitle}</h4>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-bold font-mono text-slate-900">
          <Star className="w-3.5 h-3.5 text-orange-500 fill-orange-500" />
          {avgRating} ({moduleReviews.length})
        </span>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-4">
          <label className="block text-[11px] font-medium text-slate-500 mb-1">
            {lang === 'ne' ? 'आइटम छान्नुहोस्' : 'Select Item'}
          </label>
          <select
            value={targetId}
            onChange={(e) => setTargetId(e.target.value)}
            className="w-full min-h-[40px] px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
          >
            {targets.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-[11px] font-medium text-slate-500 mb-1">
            {lang === 'ne' ? 'रेटिङ' : 'Rating'}
          </label>
          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="w-full min-h-[40px] px-3 py-1.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl"
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} ★
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-4">
          <label className="block text-[11px] font-medium text-slate-500 mb-1">
            {lang === 'ne' ? 'समीक्षा' : 'Comment'}
          </label>
          <input
            type="text"
            maxLength={300}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={copy.writeReview}
            className="w-full min-h-[40px] px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
          />
        </div>

        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={submitting || !comment.trim()}
            className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-[#0F2744] hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold"
          >
            {copy.submitReview}
          </button>
        </div>
      </form>

      {notice && <p className="text-xs font-semibold text-emerald-700">{notice}</p>}

      {moduleReviews.length === 0 ? (
        <p className="text-xs text-slate-500">
          {lang === 'ne'
            ? 'अहिलेसम्म समीक्षा छैन। पहिलो समीक्षा लेख्नुहोस्!'
            : 'Be the first to share feedback on this vertical.'}
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {moduleReviews.slice(0, 6).map((rev) => (
            <div key={rev.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-slate-900 truncate">{rev.authorName}</span>
                <span className="inline-flex items-center gap-0.5 text-orange-600 font-mono font-bold shrink-0">
                  <Star className="w-3 h-3 fill-orange-500 text-orange-500" />
                  {rev.rating}
                </span>
              </div>
              <p className="text-[11px] font-semibold text-slate-500 truncate">{rev.targetTitle}</p>
              <p className="text-xs text-slate-700">{rev.comment}</p>
              <p className="text-[10px] text-slate-400">{rev.timestamp}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
