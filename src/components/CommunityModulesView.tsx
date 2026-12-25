import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Compass,
  Heart,
  ImageUp,
  Leaf,
  Loader2,
  Sparkles,
  Sprout,
  Wrench,
  X,
} from 'lucide-react';
import {
  AGRI_FARMING_IMAGE,
  AGRI_ITEMS,
  DOORSTEP_SERVICES,
  DOORSTEP_SERVICE_IMAGE,
  EXPLORE_DESTINATIONS,
  GREEN_ECO_IMAGE,
  HERO_BANNER_IMAGE,
} from '../data/sinduData';
import { UI_COPY } from '../data/translations';
import {
  AgriAdviceResult,
  Language,
  ListingDetailItem,
  MarketplaceListing,
  ReviewEntry,
  TripPlanResult,
  WishlistEntry,
} from '../types/sindu';
import { ReviewsPanel } from './ReviewsPanel';

interface GreenViewProps {
  lang: Language;
  onScheduleRecycle: (material: string, hub: string) => void;
}

export function GreenView({ lang, onScheduleRecycle }: GreenViewProps) {
  const copy = UI_COPY[lang];
  const [material, setMaterial] = useState('Plastic & PET Bottles');
  const [hub, setHub] = useState('Melamchi Bazar Collection Point');
  const [confirmed, setConfirmed] = useState(false);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-6 relative rounded-2xl overflow-hidden min-h-[300px] border border-slate-200 bg-emerald-900">
        <img
          src={GREEN_ECO_IMAGE}
          alt="Clean community recycling park in Sindhupalchok Nepal"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover lg:absolute lg:inset-0"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-emerald-950/90 via-emerald-900/40 to-transparent"
          aria-hidden="true"
        />
        <div className="relative z-10 h-full p-7 sm:p-8 flex flex-col justify-end text-white space-y-3">
          <p className="text-xs font-semibold text-emerald-200">
            {lang === 'ne' ? 'सिन्धु ग्रीन · पर्यावरण सेवा' : 'SINDU Green · Eco Solutions'}
          </p>
          <h3 className="font-display text-3xl font-extrabold tracking-tight">
            {copy.greenHeroTitle}
          </h3>
          <p className="text-sm text-emerald-100 max-w-md">{copy.greenHeroDesc}</p>
          <div className="grid grid-cols-3 gap-2.5 text-xs font-semibold pt-2">
            <div className="p-2.5 rounded-xl bg-white/15 backdrop-blur-sm">
              01. {lang === 'ne' ? 'पुनःप्रयोग' : 'Recycle'}
            </div>
            <div className="p-2.5 rounded-xl bg-white/15 backdrop-blur-sm">
              02. {lang === 'ne' ? 'दोहोरो प्रयोग' : 'Reuse'}
            </div>
            <div className="p-2.5 rounded-xl bg-white/15 backdrop-blur-sm">
              03. {lang === 'ne' ? 'न्यूनिकरण' : 'Reduce'}
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 space-y-5 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Leaf className="w-5 h-5 text-emerald-600" />
            <h4 className="text-base font-bold text-slate-900">{copy.greenScheduleTitle}</h4>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                {lang === 'ne' ? 'सामग्रीको प्रकार' : 'Material Category'}
              </label>
              <select
                value={material}
                onChange={(e) => {
                  setMaterial(e.target.value);
                  setConfirmed(false);
                }}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option>Plastic & PET Bottles</option>
                <option>Paper, Cardboard & Books</option>
                <option>Household E-Waste & Batteries</option>
                <option>Glass & Metal Scrap</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                {lang === 'ne' ? 'वार्ड / संकलन केन्द्र' : 'Ward / Hub Location'}
              </label>
              <select
                value={hub}
                onChange={(e) => {
                  setHub(e.target.value);
                  setConfirmed(false);
                }}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option>Melamchi Bazar Collection Point</option>
                <option>Chautara Main Chowk</option>
                <option>Jalbiray Eco Hub</option>
                <option>Bhotekoshi Riverside Center</option>
              </select>
            </div>
          </div>

          {confirmed && (
            <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
              {lang === 'ne'
                ? `${hub} मा पिकअप तालिका तय भयो। Rs. ५० ग्रीन क्रेडिट वालेटमा थपियो।`
                : `Eco pickup scheduled at ${hub}. Rs. 50 Green Credit added to your SINDU Wallet.`}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            onScheduleRecycle(material, hub);
            setConfirmed(true);
          }}
          className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold transition-colors"
        >
          {copy.greenConfirmBtn}
        </button>
      </div>
    </div>
  );
}

interface AgriViewProps {
  lang: Language;
  onOrderAgri: (title: string, priceNpr: number) => void;
}

export function AgriView({ lang, onOrderAgri }: AgriViewProps) {
  const copy = UI_COPY[lang];
  const [filter, setFilter] = useState('All');
  const [orderedId, setOrderedId] = useState<string | null>(null);

  // AI Agri Advisor & Crop Photo Scanner state
  const [crop, setCrop] = useState('Tomato & Cauliflower');
  const [region, setRegion] = useState('Melamchi Mid-Hills (1,100m)');
  const [season, setSeason] = useState('Monsoon / Moist Loam');
  const [issue, setIssue] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [advice, setAdvice] = useState<AgriAdviceResult | null>(null);
  const [scanPreview, setScanPreview] = useState<string | null>(null);
  const [scanBase64, setScanBase64] = useState<string | null>(null);
  const [scanMime, setScanMime] = useState<string>('image/jpeg');
  const [scanLoading, setScanLoading] = useState(false);

  const visible = AGRI_ITEMS.filter((a) => filter === 'All' || a.type === filter);

  const compressImageToBase64 = (file: File): Promise<{ base64: string; dataUrl: string; mime: string }> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read the selected image file.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image file. Please select a JPG, PNG, or WebP photo.'));
        img.onload = () => {
          const maxDim = 1024;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width >= height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Browser image encoder unavailable.'));
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
          const base64 = dataUrl.split(',')[1] || '';
          resolve({ base64, dataUrl, mime: 'image/jpeg' });
        };
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    });

  const handleSelectCropPhoto = async (file?: File | null) => {
    if (!file) return;
    setAiError('');
    try {
      const result = await compressImageToBase64(file);
      setScanPreview(result.dataUrl);
      setScanBase64(result.base64);
      setScanMime(result.mime);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to load photo.');
    }
  };

  const handleScanCropPhoto = async () => {
    if (!scanBase64) return;
    setScanLoading(true);
    setAiError('');
    try {
      const res = await fetch('/api/ai/crop-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: scanBase64,
          mimeType: scanMime,
          cropHint: crop,
          region,
          lang,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Unable to analyze crop photo.');
      }
      setAdvice(data as AgriAdviceResult);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI Crop Scanner.');
    } finally {
      setScanLoading(false);
    }
  };

  const handleAskAdvisor = async (e: FormEvent) => {
    e.preventDefault();
    setAiLoading(true);
    setAiError('');
    try {
      const res = await fetch('/api/ai/agri-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          crop,
          region,
          season,
          issue:
            issue.trim() ||
            'How can I prevent blight, improve terrace soil moisture, and boost yield organically?',
          lang,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Unable to fetch farming guidance.');
      }
      setAdvice(data as AgriAdviceResult);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI Agri Advisor.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="relative rounded-2xl overflow-hidden border border-slate-200 min-h-[200px] bg-emerald-950">
        <img
          src={AGRI_FARMING_IMAGE}
          alt="Lush terraced organic farms in the Himalayan foothills of Sindhupalchok"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover absolute inset-0"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-emerald-950/90 via-emerald-950/60 to-transparent"
          aria-hidden="true"
        />
        <div className="relative z-10 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
          <div className="space-y-1.5 max-w-lg">
            <p className="text-xs font-semibold text-lime-200">
              {lang === 'ne' ? 'सिन्धु एग्री · कृषक सहायता' : 'SINDU Agri · For Farmers'}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold">
              {copy.agriHeroTitle}
            </h3>
            <p className="text-sm text-emerald-100">{copy.agriHeroDesc}</p>
          </div>
          <div className="flex flex-wrap gap-1 p-1 bg-black/30 backdrop-blur-sm rounded-xl">
            {['All', 'Seeds', 'Fertilizer', 'Tools', 'Advisory'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`min-h-[36px] px-3 text-xs font-semibold rounded-lg transition-colors ${
                  filter === tab ? 'bg-white text-emerald-950' : 'text-white/90 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* AI Agri Advisor Card */}
      <div className="rounded-2xl border border-emerald-200 bg-white overflow-hidden">
        <div className="px-5 py-4 bg-emerald-50 border-b border-emerald-100 flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </span>
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              {lang === 'ne'
                ? 'स्मार्ट कृषि सल्लाहकार (AI)'
                : 'AI Agri Advisor · Sindhupalchok Terrace Guide'}
            </h4>
            <p className="text-xs text-slate-600">
              {lang === 'ne'
                ? 'बाली, उचाइ र मौसम अनुसार रोग रोकथाम तथा जैविक मलको सल्लाह पाउनुहोस्।'
                : 'Get crop disease checks, organic soil tips, and action plans tailored to your altitude.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleAskAdvisor} className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                {lang === 'ne' ? 'बालीको नाम' : 'Crop'}
              </label>
              <input
                type="text"
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                {lang === 'ne' ? 'स्थान / उचाइ' : 'Location / Altitude'}
              </label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option>Melamchi Mid-Hills (1,100m)</option>
                <option>Chautara Ridge (1,450m)</option>
                <option>Helambu High-Hills (2,200m+)</option>
                <option>Bhotekoshi River Valley (850m)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                {lang === 'ne' ? 'मौसम / माटो' : 'Season / Soil'}
              </label>
              <input
                type="text"
                value={season}
                onChange={(e) => setSeason(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={issue}
              onChange={(e) => setIssue(e.target.value)}
              placeholder={
                lang === 'ne'
                  ? 'जस्तै: गोलभेडाको पात पहेँलो भयो वा डढुवा रोग लाग्यो...'
                  : 'Ask a farming question (e.g., yellow leaves on tomatoes, frost care, pest control)...'
              }
              className="flex-1 min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            />
            <button
              type="submit"
              disabled={aiLoading || scanLoading}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-bold shrink-0"
            >
              {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {lang === 'ne' ? 'सल्लाह लिनुहोस्' : 'Get AI Advice'}
            </button>
          </div>

          {/* Crop Photo Scanner */}
          <div className="rounded-xl border border-dashed border-emerald-300 bg-emerald-50/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              {scanPreview ? (
                <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-emerald-200 shrink-0 bg-white">
                  <img
                    src={scanPreview}
                    alt="Selected crop leaf preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    aria-label="Remove photo"
                    onClick={() => {
                      setScanPreview(null);
                      setScanBase64(null);
                    }}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-slate-900/75 text-white flex items-center justify-center"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <span className="w-12 h-12 rounded-xl bg-white border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                  <Camera className="w-5 h-5" />
                </span>
              )}
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900">
                  {lang === 'ne' ? 'बाली / पात फोटो स्क्यानर (AI)' : 'AI Crop Leaf Photo Scanner'}
                </p>
                <p className="text-[11px] text-slate-600">
                  {lang === 'ne'
                    ? 'पातको फोटो खिचेर वा अपलोड गरी रोग पहिचान र जैविक उपचार तुरुन्त पाउनुहोस्।'
                    : 'Upload or snap a leaf photo to detect blight, pests, or nutrient deficiency.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <label className="min-h-[40px] cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-300 bg-white hover:bg-emerald-50 text-emerald-800 text-xs font-bold">
                <ImageUp className="w-4 h-4" />
                <span>{scanPreview ? (lang === 'ne' ? 'फोटो बदल्नुहोस्' : 'Change Photo') : (lang === 'ne' ? 'फोटो अपलोड' : 'Upload Photo')}</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="sr-only"
                  onChange={(e) => {
                    void handleSelectCropPhoto(e.target.files?.[0]);
                    e.currentTarget.value = '';
                  }}
                />
              </label>

              {scanBase64 && (
                <button
                  type="button"
                  disabled={scanLoading || aiLoading}
                  onClick={() => void handleScanCropPhoto()}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F2744] hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold"
                >
                  {scanLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Camera className="w-4 h-4 text-orange-400" />
                  )}
                  <span>
                    {scanLoading
                      ? lang === 'ne'
                        ? 'स्क्यान हुँदै...'
                        : 'Scanning...'
                      : lang === 'ne'
                        ? 'पात स्क्यान गर्नुहोस् (AI)'
                        : 'Scan Leaf Photo (AI)'}
                  </span>
                </button>
              )}
            </div>
          </div>

          {aiError && (
            <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {aiError}
            </p>
          )}

          {advice && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-3 text-xs">
              <div>
                <p className="font-bold text-sm text-slate-900">{advice.summary}</p>
                <p className="text-slate-600 mt-1">{advice.diagnosis}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1.5">
                  <p className="font-bold text-emerald-800">
                    {lang === 'ne' ? 'गर्नुपर्ने कामहरू' : 'Action Steps'}
                  </p>
                  <ul className="space-y-1 text-slate-700 list-disc pl-4">
                    {advice.actionSteps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1.5">
                  <p className="font-bold text-emerald-800">
                    {lang === 'ne' ? 'जैविक उपायहरू' : 'Organic Tips'}
                  </p>
                  <ul className="space-y-1 text-slate-700 list-disc pl-4">
                    {advice.organicTips.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1.5">
                  <p className="font-bold text-emerald-800">
                    {lang === 'ne' ? 'उपयोगी सामग्री' : 'Suggested Supplies'}
                  </p>
                  <ul className="space-y-1 text-slate-700 list-disc pl-4">
                    {advice.recommendedSupplies.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              </div>
              {advice.warningNote && (
                <p className="text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 font-medium">
                  {advice.warningNote}
                </p>
              )}
            </div>
          )}
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {visible.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-emerald-700 font-semibold">
                <span className="inline-flex items-center gap-1.5">
                  <Sprout className="w-3.5 h-3.5" />
                  {item.type}
                </span>
              </div>
              <h4 className="text-sm font-bold text-slate-900">{item.title}</h4>
              <p className="text-xs text-slate-600">{item.note}</p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-sm font-bold font-mono tabular-nums text-slate-900">
                Rs. {item.priceNpr.toLocaleString()}
              </span>
              <button
                type="button"
                onClick={() => {
                  onOrderAgri(item.title, item.priceNpr);
                  setOrderedId(item.id);
                }}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
              >
                {orderedId === item.id ? copy.agriOrderedBtn : copy.agriOrderBtn}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface ExploreViewProps {
  lang: Language;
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
  onSaveTrip: (destinationName: string) => void;
}

export function ExploreView({
  lang,
  wishlist,
  reviews,
  onToggleWishlist,
  onSubmitReview,
  onOpenListingDetail,
  onSaveTrip,
}: ExploreViewProps) {
  const copy = UI_COPY[lang];
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  // AI Nepal Trip Planner state
  const [destination, setDestination] = useState('Ama Yangri & Helambu, Sindhupalchok');
  const [days, setDays] = useState(2);
  const [travelers, setTravelers] = useState(2);
  const [budgetNpr, setBudgetNpr] = useState(9000);
  const [interests, setInterests] = useState('Sunrise views, local homestays, mountain photography');
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState('');
  const [tripPlan, setTripPlan] = useState<TripPlanResult | null>(null);
  const [planSaved, setPlanSaved] = useState(false);

  const handlePlanTrip = async (e: FormEvent) => {
    e.preventDefault();
    setPlanLoading(true);
    setPlanError('');
    setPlanSaved(false);
    try {
      const res = await fetch('/api/ai/trip-planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination,
          days,
          travelers,
          budgetNpr,
          interests,
          lang,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Unable to generate itinerary.');
      }
      setTripPlan(data as TripPlanResult);
    } catch (err) {
      setPlanError(err instanceof Error ? err.message : 'Unable to reach AI Trip Planner.');
    } finally {
      setPlanLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="relative rounded-2xl overflow-hidden border border-slate-200 min-h-[190px] bg-[#0F2744]">
        <img
          src={HERO_BANNER_IMAGE}
          alt="Sindhupalchok pagoda and snow-capped Himalayan mountain vista"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover absolute inset-0"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0F2744]/90 via-[#0F2744]/55 to-transparent"
          aria-hidden="true"
        />
        <div className="relative z-10 p-6 sm:p-8 text-white max-w-xl space-y-1.5">
          <p className="text-xs font-semibold text-orange-300">
            {lang === 'ne' ? 'सिन्धु एक्सप्लोर · नेपाल दर्शन' : 'SINDU Explore · Discover Nepal'}
          </p>
          <h3 className="font-display text-2xl sm:text-3xl font-extrabold">
            {copy.exploreHeroTitle}
          </h3>
          <p className="text-sm text-blue-100">{copy.exploreHeroDesc}</p>
        </div>
      </div>

      {/* AI Nepal Trip Planner Card */}
      <div className="rounded-2xl border border-sky-200 bg-white overflow-hidden">
        <div className="px-5 py-4 bg-sky-50 border-b border-sky-100 flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-[#0F2744] text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-orange-400" />
          </span>
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              {lang === 'ne'
                ? 'स्मार्ट नेपाल यात्रा योजनाकार (AI)'
                : 'AI Nepal & Sindhupalchok Trip Planner'}
            </h4>
            <p className="text-xs text-slate-600">
              {lang === 'ne'
                ? 'दिन, बजेट र रुचि अनुसार तुरुन्त यात्रा तालिका र अनुमानित खर्च तयार गर्नुहोस्।'
                : 'Generate a personalized day-by-day itinerary, packing list, and NPR budget estimate.'}
            </p>
          </div>
        </div>

        <form onSubmit={handlePlanTrip} className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="sm:col-span-2 lg:col-span-1">
              <label className="block text-xs font-medium text-slate-500 mb-1">
                {lang === 'ne' ? 'गन्तव्य' : 'Destination'}
              </label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                {lang === 'ne' ? 'दिन संख्या' : 'Days'}
              </label>
              <select
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              >
                {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                  <option key={d} value={d}>
                    {d} {lang === 'ne' ? 'दिन' : d === 1 ? 'Day' : 'Days'}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                {lang === 'ne' ? 'यात्रु संख्या' : 'Travelers'}
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={travelers}
                onChange={(e) => setTravelers(Number(e.target.value) || 1)}
                className="w-full min-h-[42px] px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                {lang === 'ne' ? 'बजेट (NPR)' : 'Budget (NPR)'}
              </label>
              <input
                type="number"
                min={1000}
                step={500}
                value={budgetNpr}
                onChange={(e) => setBudgetNpr(Number(e.target.value) || 5000)}
                className="w-full min-h-[42px] px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              placeholder={
                lang === 'ne'
                  ? 'रुचि: सूर्योदय, होमस्टे, पदयात्रा, तातोपानी...'
                  : 'Interests (e.g., hot springs, rafting, sunrise trek, Sherpa culture)...'
              }
              className="flex-1 min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            />
            <button
              type="submit"
              disabled={planLoading}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F2744] hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold shrink-0"
            >
              {planLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4 text-orange-400" />
              )}
              {lang === 'ne' ? 'योजना बनाउनुहोस्' : 'Generate Trip Plan'}
            </button>
          </div>

          {planError && (
            <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {planError}
            </p>
          )}

          {tripPlan && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h5 className="text-base font-extrabold text-[#0F2744]">{tripPlan.title}</h5>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {lang === 'ne' ? 'उत्तम मौसम' : 'Best Season'}: {tripPlan.bestSeason} ·{' '}
                    {lang === 'ne' ? 'अनुमानित खर्च' : 'Est. Budget'}:{' '}
                    <span className="font-mono font-bold">
                      Rs. {tripPlan.estimatedBudgetNpr.toLocaleString()}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!planSaved) {
                      onSaveTrip(tripPlan.title);
                      setPlanSaved(true);
                    }
                  }}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-bold ${
                    planSaved
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-orange-500 hover:bg-orange-600 text-white'
                  }`}
                >
                  {planSaved ? copy.exploreSavedBtn : lang === 'ne' ? 'योजना सेभ गर्नुहोस्' : 'Save AI Itinerary'}
                </button>
              </div>

              <p className="text-xs text-slate-700 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5">
                <strong>{lang === 'ne' ? 'यातायात सुझाव' : 'Transport Tip'}:</strong>{' '}
                {tripPlan.transportTip}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {tripPlan.daysPlan.map((dp) => (
                  <div
                    key={dp.day}
                    className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2 text-xs"
                  >
                    <p className="font-bold text-orange-600">
                      {lang === 'ne' ? `दिन ${dp.day}` : `Day ${dp.day}`} · {dp.title}
                    </p>
                    <ul className="space-y-1 text-slate-700 list-disc pl-4">
                      {dp.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                    <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                      {dp.stayTip}
                    </p>
                  </div>
                ))}
              </div>

              <div className="text-xs text-slate-600">
                <strong>{lang === 'ne' ? 'आवश्यक सामग्री' : 'Packing List'}:</strong>{' '}
                {tripPlan.packingList.join(' · ')}
              </div>
            </div>
          )}
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {EXPLORE_DESTINATIONS.map((dest) => {
          const isSaved = savedIds[dest.id];
          const isWished = wishlist.some((w) => w.targetId === dest.id);
          return (
            <article
              key={dest.id}
              className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div
                  className="aspect-[16/10] w-full bg-slate-100 overflow-hidden relative cursor-pointer"
                  onClick={() =>
                    onOpenListingDetail({
                      id: dest.id,
                      module: 'explore',
                      title: dest.name,
                      subtitle: dest.region,
                      location: dest.region,
                      priceLabel: dest.duration,
                      images: [dest.image, HERO_BANNER_IMAGE].filter(
                        (v, i, a) => a.indexOf(v) === i
                      ),
                      specs: [
                        dest.highlight,
                        lang === 'ne' ? 'स्थानीय गाइड उपलब्ध' : 'Local certified trail guide optional',
                        lang === 'ne' ? 'सिन्धु स्टे होमस्टे जोडिएको' : 'Paired with SINDU Stay homestays',
                      ],
                      ctaLabel: isSaved ? copy.exploreSavedBtn : copy.exploreSaveBtn,
                      onPrimaryAction: () => {
                        if (!isSaved) {
                          onSaveTrip(dest.name);
                          setSavedIds((prev) => ({ ...prev, [dest.id]: true }));
                        }
                      },
                    })
                  }
                >
                  <img
                    src={dest.image}
                    alt={dest.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWishlist({
                        targetId: dest.id,
                        module: 'explore',
                        title: dest.name,
                        subtitle: dest.region,
                        priceLabel: dest.duration,
                      });
                    }}
                    aria-label={isWished ? 'Remove from wishlist' : 'Save to wishlist'}
                    className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 border border-slate-200 shadow-sm flex items-center justify-center"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isWished ? 'fill-rose-500 text-rose-500' : 'text-slate-600'
                      }`}
                    />
                  </button>
                </div>
                <div className="p-5 space-y-2">
                  <p className="text-xs font-medium text-sky-700 inline-flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5" />
                    <span>{dest.duration}</span>
                  </p>
                  <h4 className="text-base font-bold text-slate-900">{dest.name}</h4>
                  <p className="text-xs text-slate-500">{dest.region}</p>
                  <p className="text-sm text-slate-600 pt-1">{dest.highlight}</p>
                </div>
              </div>

              <div className="px-5 pb-5">
                <button
                  type="button"
                  onClick={() => {
                    if (!isSaved) {
                      onSaveTrip(dest.name);
                      setSavedIds((prev) => ({ ...prev, [dest.id]: true }));
                    }
                  }}
                  className={`w-full min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                    isSaved
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-[#0F2744] hover:bg-slate-800 text-white'
                  }`}
                >
                  {isSaved ? copy.exploreSavedBtn : copy.exploreSaveBtn}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <ReviewsPanel
        lang={lang}
        module="explore"
        targets={EXPLORE_DESTINATIONS.map((d) => ({ id: d.id, title: d.name }))}
        reviews={reviews}
        onSubmitReview={onSubmitReview}
      />
    </div>
  );
}

interface ServicesViewProps {
  lang: Language;
  customListings: MarketplaceListing[];
  reviews: ReviewEntry[];
  onSubmitReview: (payload: {
    targetId: string;
    targetTitle: string;
    module: ReviewEntry['module'];
    rating: number;
    comment: string;
  }) => Promise<void>;
  onBookService: (serviceName: string, slot: string, address: string) => void;
}

export function ServicesView({
  lang,
  customListings,
  reviews,
  onSubmitReview,
  onBookService,
}: ServicesViewProps) {
  const copy = UI_COPY[lang];
  const customServices = customListings
    .filter((l) => l.module === 'services' && l.status === 'active')
    .map((l) => ({
      id: l.id,
      name: l.title,
      rateLabel: l.priceLabel,
      eta: lang === 'ne' ? 'सोही दिन' : 'Same-day dispatch',
      tasks: l.specs || l.subtitle,
    }));

  const allServices = [...customServices, ...DOORSTEP_SERVICES];

  const [selectedId, setSelectedId] = useState(allServices[0].id);
  const [slot, setSlot] = useState('Today · 2:00 PM');
  const [address, setAddress] = useState('Melamchi Bazar, Ward 11');
  const [confirmedName, setConfirmedName] = useState<string | null>(null);

  const selectedService = allServices.find((s) => s.id === selectedId) || allServices[0];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12 border border-slate-200 bg-white">
            <div className="sm:col-span-5 relative min-h-[160px] bg-slate-100">
              <img
                src={DOORSTEP_SERVICE_IMAGE}
                alt="Certified Nepali home maintenance technician inspecting an electrical panel"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="sm:col-span-7 p-5 flex flex-col justify-center space-y-1.5">
              <p className="text-xs font-semibold text-orange-600">
                {lang === 'ne' ? 'घरदैलो प्राविधिक सेवा' : 'Professional Services at Your Doorstep'}
              </p>
              <h3 className="font-display text-xl font-bold text-[#0F2744]">
                {copy.servicesHeroTitle}
              </h3>
              <p className="text-xs text-slate-600">{copy.servicesHeroDesc}</p>
            </div>
          </div>

          <div className="space-y-3">
            {allServices.map((srv) => {
              const active = srv.id === selectedId;
              return (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(srv.id);
                    setConfirmedName(null);
                  }}
                  className={`w-full p-5 rounded-2xl border text-left transition-colors flex items-start justify-between gap-4 ${
                    active
                      ? 'border-orange-500 bg-orange-50/50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Wrench className="w-4 h-4 text-orange-600" />
                      <h4 className="text-base font-bold text-slate-900">{srv.name}</h4>
                    </div>
                    <p className="text-xs text-slate-600">{srv.tasks}</p>
                    <p className="text-xs text-slate-500 pt-1">
                      {lang === 'ne' ? 'आगमन समय' : 'Arrival'}: {srv.eta}
                    </p>
                  </div>
                  <span className="text-xs font-bold font-mono tabular-nums text-slate-900 whitespace-nowrap shrink-0">
                    {srv.rateLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-4 lg:sticky lg:top-24">
          <div>
            <p className="text-xs font-semibold text-orange-600">
              {lang === 'ne' ? 'तुरुन्त प्राविधिक अनुरोध' : 'Instant Dispatch Request'}
            </p>
            <h4 className="text-base font-bold text-slate-900 mt-1">
              {copy.servicesBookBtn}: {selectedService.name}
            </h4>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                {lang === 'ne' ? 'सेवा ठेगाना' : 'Service Location'}
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                {lang === 'ne' ? 'समय तालिका' : 'Arrival Time'}
              </label>
              <select
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option>Today · 2:00 PM</option>
                <option>Today · 4:30 PM</option>
                <option>Tomorrow · 9:30 AM</option>
              </select>
            </div>
          </div>

          {confirmedName && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {confirmedName} {lang === 'ne' ? 'प्राविधिक खटाइयो' : 'technician assigned for'}{' '}
                {slot}.
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              onBookService(selectedService.name, slot, address);
              setConfirmedName(selectedService.name);
            }}
            className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold transition-colors"
          >
            {copy.servicesBookBtn}
          </button>
        </div>
      </div>

      <ReviewsPanel
        lang={lang}
        module="services"
        targets={allServices.map((s) => ({ id: s.id, title: s.name }))}
        reviews={reviews}
        onSubmitReview={onSubmitReview}
      />
    </div>
  );
}
