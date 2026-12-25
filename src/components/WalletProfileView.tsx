import { useEffect, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Award,
  CalendarDays,
  Check,
  Copy,
  FileText,
  Gift,
  Heart,
  Home,
  LogIn,
  LogOut,
  MapPin,
  MessageSquare,
  Package,
  Plus,
  RotateCcw,
  Star,
  Trash2,
  User,
  Wallet,
} from 'lucide-react';
import { PROMO_CODES } from '../data/sinduData';
import { UI_COPY } from '../data/translations';
import { ActivityEntry, Language, SavedAddress, SinduModule, WishlistEntry } from '../types/sindu';
import { formatAdAndBs } from '../utils/bsDate';

interface WalletProfileViewProps {
  lang: Language;
  firebaseUser: FirebaseUser | null;
  profileName: string;
  profilePhone: string;
  profileRegion: string;
  walletBalance: number;
  loyaltyPoints: number;
  referralCode: string;
  activities: ActivityEntry[];
  wishlist: WishlistEntry[];
  savedAddresses: SavedAddress[];
  onSignIn: () => void;
  onSignOut: () => void;
  onSaveProfile: (name: string, phone: string, region: string) => void;
  onTopUp: (amountNpr: number, rail: 'eSewa' | 'Khalti' | 'FonePay' | 'Bank Card') => void;
  onClaimReferralBonus: () => void;
  onRemoveWishlist: (itemId: string) => void;
  onAddAddress: (addr: Omit<SavedAddress, 'id'>) => Promise<void>;
  onDeleteAddress: (id: string) => void;
  onSetDefaultAddress: (id: string) => void;
  onReorderOrder: (order: ActivityEntry) => void;
  onNavigateModule: (mod: SinduModule) => void;
  onOpenInvoiceForOrder: (order: ActivityEntry) => void;
  onOpenPackingSlip: (order: ActivityEntry) => void;
  onOpenTrackOrder: (order: ActivityEntry) => void;
  onOpenChatForOrder: (order: ActivityEntry) => void;
}

export function WalletProfileView({
  lang,
  firebaseUser,
  profileName,
  profilePhone,
  profileRegion,
  walletBalance,
  loyaltyPoints,
  referralCode,
  activities,
  wishlist,
  savedAddresses,
  onSignIn,
  onSignOut,
  onSaveProfile,
  onTopUp,
  onClaimReferralBonus,
  onRemoveWishlist,
  onAddAddress,
  onDeleteAddress,
  onSetDefaultAddress,
  onReorderOrder,
  onNavigateModule,
  onOpenInvoiceForOrder,
  onOpenPackingSlip,
  onOpenTrackOrder,
  onOpenChatForOrder,
}: WalletProfileViewProps) {
  const copy = UI_COPY[lang];
  const [selectedRail, setSelectedRail] = useState<'eSewa' | 'Khalti' | 'FonePay' | 'Bank Card'>('eSewa');
  const [profileTab, setProfileTab] = useState<
    'all' | 'orders' | 'bookings' | 'addresses' | 'wishlist' | 'rewards' | 'settings'
  >('all');
  const [topUpSuccess, setTopUpSuccess] = useState<string | null>(null);
  const [draftName, setDraftName] = useState(profileName);
  const [draftPhone, setDraftPhone] = useState(profilePhone);
  const [draftRegion, setDraftRegion] = useState(profileRegion);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrRegion, setAddrRegion] = useState(profileRegion || 'Melamchi Bazar');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrPhone, setAddrPhone] = useState(profilePhone);
  const [addrMsg, setAddrMsg] = useState('');

  useEffect(() => {
    setDraftName(profileName);
    setDraftPhone(profilePhone);
    setDraftRegion(profileRegion);
  }, [profileName, profilePhone, profileRegion]);

  const filteredActivities = activities.filter((act) => {
    if (profileTab === 'orders') return act.module === 'market' || act.module === 'agri';
    if (profileTab === 'bookings') {
      return (
        act.module === 'ride' ||
        act.module === 'rent' ||
        act.module === 'stay' ||
        act.module === 'services' ||
        act.module === 'explore'
      );
    }
    return true;
  });

  const tier =
    loyaltyPoints >= 1000
      ? lang === 'ne'
        ? 'हिमाल गोल्ड'
        : 'Himal Gold'
      : loyaltyPoints >= 350
        ? lang === 'ne'
          ? 'भ्याली सिल्भर'
          : 'Valley Silver'
        : lang === 'ne'
          ? 'सिन्धु ब्रोन्ज'
          : 'Sindhu Bronze';

  const copyText = (val: string, key: string) => {
    void navigator.clipboard?.writeText(val);
    setCopiedCode(key);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 space-y-5">
        <div className="rounded-2xl bg-[#0F2744] text-white p-6 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-blue-200">
                {lang === 'ne' ? 'वालेट र भुक्तानी' : 'Wallet & Payments'}
              </p>
              <p className="text-[11px] text-blue-200/80 inline-flex items-center gap-1 mt-1">
                <CalendarDays className="w-3 h-3 text-orange-300" />
                {formatAdAndBs(new Date(), lang)}
              </p>
              <p className="text-xs text-blue-300 mt-2">
                {lang === 'ne' ? 'उपलब्ध ब्यालेन्स' : 'Available Balance'}
              </p>
              <p className="text-3xl font-extrabold font-mono tabular-nums mt-0.5">
                Rs. {walletBalance.toLocaleString()}
              </p>
              <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 bg-white/10 px-2.5 py-1 rounded-lg">
                <Award className="w-3.5 h-3.5" />
                {loyaltyPoints} {lang === 'ne' ? 'पोइन्ट' : 'pts'} · {tier}
              </div>
            </div>
            <span className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <Wallet className="w-5 h-5 text-orange-400" />
            </span>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs text-blue-200">
              {lang === 'ne' ? 'टप-अप माध्यम छान्नुहोस्' : 'Select Payment Rail to Top Up'}
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {(['eSewa', 'Khalti', 'FonePay', 'Bank Card'] as const).map((rail) => (
                <button
                  key={rail}
                  type="button"
                  onClick={() => setSelectedRail(rail)}
                  className={`min-h-[38px] px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    selectedRail === rail
                      ? 'bg-orange-500 text-white'
                      : 'bg-white/10 text-blue-100 hover:bg-white/20'
                  }`}
                >
                  {rail}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[500, 1000, 2500].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => {
                  onTopUp(amt, selectedRail);
                  setTopUpSuccess(`Topped up Rs. ${amt.toLocaleString()} via ${selectedRail}`);
                }}
                className="min-h-[42px] px-3 py-2 rounded-xl bg-white text-[#0F2744] hover:bg-orange-50 text-xs font-bold font-mono tabular-nums transition-colors"
              >
                + Rs. {amt}
              </button>
            ))}
          </div>

          {topUpSuccess && (
            <p className="text-xs font-medium text-emerald-200 bg-emerald-950/60 border border-emerald-500/30 rounded-xl px-3.5 py-2.5">
              {topUpSuccess}
            </p>
          )}
        </div>

        {/* Cloud Auth Account Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center shrink-0 overflow-hidden">
              {firebaseUser?.photoURL ? (
                <img
                  src={firebaseUser.photoURL}
                  alt={profileName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-6 h-6" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-slate-500">
                {firebaseUser ? 'Synced with Cloud Account' : 'Guest Mode · Local Session'}
              </p>
              <h4 className="text-base font-bold text-slate-900 truncate">{profileName}</h4>
              <p className="text-xs font-mono text-slate-600 truncate">
                {firebaseUser?.email || profilePhone}
              </p>
            </div>
          </div>

          {firebaseUser ? (
            <button
              type="button"
              onClick={onSignOut}
              className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold"
            >
              <LogOut className="w-3.5 h-3.5" />
              {copy.signOut}
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold"
            >
              <LogIn className="w-4 h-4" />
              Sign in with Google to Sync Cloud Account
            </button>
          )}
        </div>
      </div>

      <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-bold text-slate-900">
            {lang === 'ne'
              ? 'खाता गतिविधि, रिवार्ड्स र सेटिङ'
              : 'Orders, Rewards, Wishlist & Settings'}
          </h3>
          <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-xl">
            {(
              [
                { id: 'all', label: lang === 'ne' ? 'सबै' : 'All' },
                { id: 'orders', label: lang === 'ne' ? 'अर्डर' : 'Orders' },
                { id: 'bookings', label: lang === 'ne' ? 'बुकिङ' : 'Bookings' },
                {
                  id: 'addresses',
                  label: `${lang === 'ne' ? 'ठेगाना' : 'Addresses'} (${savedAddresses.length})`,
                },
                {
                  id: 'wishlist',
                  label: `${lang === 'ne' ? 'सेभ' : 'Wishlist'} (${wishlist.length})`,
                },
                { id: 'rewards', label: lang === 'ne' ? 'रिवार्ड्स' : 'Rewards' },
                { id: 'settings', label: lang === 'ne' ? 'सेटिङ' : 'Settings' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setProfileTab(tab.id)}
                className={`min-h-[34px] px-2.5 text-xs font-medium rounded-lg transition-colors ${
                  profileTab === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {profileTab === 'rewards' ? (
          <div className="space-y-5">
            <div className="rounded-xl bg-gradient-to-r from-[#0F2744] to-sky-900 text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-amber-300 inline-flex items-center gap-1.5">
                  <Gift className="w-3.5 h-3.5" />
                  {lang === 'ne' ? 'साथीलाई आमन्त्रण गर्नुहोस्' : 'Invite Friends & Earn'}
                </p>
                <p className="text-sm font-bold">
                  {lang === 'ne'
                    ? 'हरेक रेफरलमा +२५० सिन्धु पोइन्ट (Rs. २५० बराबर)'
                    : 'Share your code & get +250 SINDU Points (= Rs. 250 credit)'}
                </p>
                <p className="text-xs font-mono text-blue-200">Code: {referralCode}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    copyText(referralCode, 'ref');
                    onClaimReferralBonus();
                  }}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold"
                >
                  {copiedCode === 'ref' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedCode === 'ref'
                    ? lang === 'ne'
                      ? 'कपी भयो!'
                      : 'Copied!'
                    : lang === 'ne'
                      ? 'सेयर / कपी'
                      : 'Copy & Claim'}
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                {lang === 'ne' ? 'उपलब्ध प्रोमो कोडहरू' : 'Active Promo Codes'}
              </h4>
              <div className="space-y-2">
                {PROMO_CODES.map((p) => (
                  <div
                    key={p.code}
                    className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-mono font-extrabold text-[#0F2744]">{p.code}</p>
                      <p className="text-xs text-slate-600">{lang === 'ne' ? p.neLabel : p.label}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(p.code, p.code)}
                      className="min-h-[34px] px-3 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-800 hover:border-orange-500 shrink-0"
                    >
                      {copiedCode === p.code
                        ? lang === 'ne'
                          ? 'कपी भयो'
                          : 'Copied'
                        : lang === 'ne'
                          ? 'कपी'
                          : 'Copy'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-xs text-slate-500">
              {lang === 'ne'
                ? 'हरेक Rs. १०० खर्चमा १ सिन्धु पोइन्ट जम्मा हुन्छ। १ पोइन्ट = Rs. १ छुट मार्केट चेकआउटमा।'
                : 'Earn 1 SINDU Point per Rs. 100 spent. Redeem points directly inside Market checkout (1 pt = Rs. 1 off).'}
            </p>
          </div>
        ) : profileTab === 'addresses' ? (
          <div className="space-y-5">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!addrStreet.trim() || addrPhone.replace(/\D/g, '').length < 6) {
                  setAddrMsg(
                    lang === 'ne'
                      ? 'कृपया टोल/ल्याण्डमार्क र मान्य फोन नम्बर राख्नुहोस्।'
                      : 'Please enter a street landmark and valid phone number.'
                  );
                  return;
                }
                await onAddAddress({
                  label: addrLabel.trim().slice(0, 40) || 'Home',
                  region: addrRegion.trim().slice(0, 80) || profileRegion,
                  streetLandmark: addrStreet.trim().slice(0, 160),
                  phone: addrPhone.trim().slice(0, 24),
                  isDefault: savedAddresses.length === 0,
                });
                setAddrStreet('');
                setAddrMsg(lang === 'ne' ? 'नयाँ ठेगाना सुरक्षित गरियो।' : 'Delivery address saved!');
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    {lang === 'ne' ? 'नाम (जस्तै: घर, पसल)' : 'Label'}
                  </label>
                  <select
                    value={addrLabel}
                    onChange={(e) => setAddrLabel(e.target.value)}
                    className="w-full min-h-[38px] px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                  >
                    <option value="Home">Home</option>
                    <option value="Shop">Shop</option>
                    <option value="Office">Office</option>
                    <option value="Farm / Hub">Farm / Hub</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    {lang === 'ne' ? 'क्षेत्र / नगरपालिका' : 'Region'}
                  </label>
                  <select
                    value={addrRegion}
                    onChange={(e) => setAddrRegion(e.target.value)}
                    className="w-full min-h-[38px] px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                  >
                    <option>Melamchi Bazar</option>
                    <option>Chautara Municipality</option>
                    <option>Tatopani & Bhotekoshi</option>
                    <option>Helambu / Chanaute</option>
                    <option>Kathmandu Valley</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    {lang === 'ne' ? 'टोल / नजिकको चिन्ह' : 'Street / Landmark'}
                  </label>
                  <input
                    type="text"
                    maxLength={160}
                    value={addrStreet}
                    onChange={(e) => setAddrStreet(e.target.value)}
                    placeholder="e.g. Ward 11, near Melamchi Bridge"
                    className="w-full min-h-[38px] px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    {lang === 'ne' ? 'सम्पर्क मोबाइल' : 'Phone'}
                  </label>
                  <input
                    type="tel"
                    maxLength={24}
                    value={addrPhone}
                    onChange={(e) => setAddrPhone(e.target.value)}
                    className="w-full min-h-[38px] px-3 py-1.5 text-xs font-mono bg-white border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              {addrMsg && <p className="text-[11px] font-semibold text-emerald-700">{addrMsg}</p>}
              <button
                type="submit"
                className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#0F2744] hover:bg-slate-800 text-white text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" />
                {lang === 'ne' ? 'ठेगाना थप्नुहोस्' : 'Save Delivery Address'}
              </button>
            </form>

            {savedAddresses.length === 0 ? (
              <div className="py-8 text-center space-y-1">
                <Home className="w-6 h-6 text-slate-300 mx-auto" />
                <p className="text-xs text-slate-500">
                  {lang === 'ne'
                    ? 'छिटो डेलिभरीको लागि आफ्नो ठेगाना सेभ गर्नुहोस्।'
                    : 'No saved addresses yet. Add Home or Shop above for faster checkout.'}
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {savedAddresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      addr.isDefault
                        ? 'border-orange-300 bg-orange-50/40'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">{addr.label}</span>
                        {addr.isDefault && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-orange-700 bg-orange-100 px-2 py-0.5 rounded-md">
                            <Star className="w-3 h-3 fill-orange-500 text-orange-500" />
                            {lang === 'ne' ? 'मुख्य' : 'Default'}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {addr.streetLandmark}, {addr.region}
                      </p>
                      <p className="text-[11px] font-mono text-slate-500">{addr.phone}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {!addr.isDefault && (
                        <button
                          type="button"
                          onClick={() => onSetDefaultAddress(addr.id)}
                          className="min-h-[32px] px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:border-orange-400 text-[11px] font-semibold text-slate-700"
                        >
                          {lang === 'ne' ? 'मुख्य बनाउनुहोस्' : 'Set Default'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteAddress(addr.id)}
                        aria-label={`Delete ${addr.label}`}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : profileTab === 'wishlist' ? (
          wishlist.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <Heart className="w-6 h-6 text-slate-300 mx-auto" />
              <p className="text-xs text-slate-500">
                {lang === 'ne'
                  ? 'अहिलेसम्म कुनै सामान वा स्थान सेभ गरिएको छैन।'
                  : 'Tap the heart icon on Market, Rent, Stay, or Explore items to save them here.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {wishlist.map((item) => (
                <div key={item.id} className="py-3.5 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => onNavigateModule(item.module)}
                    className="text-left min-w-0 flex-1"
                  >
                    <p className="text-sm font-semibold text-slate-900 truncate hover:text-orange-600">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {item.module.toUpperCase()} · {item.subtitle} · {item.priceLabel}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveWishlist(item.id)}
                    aria-label={`Remove ${item.title}`}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )
        ) : profileTab === 'settings' ? (
          <div className="space-y-4 pt-2">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Account Name</label>
              <input
                type="text"
                maxLength={80}
                value={draftName}
                onChange={(e) => {
                  setDraftName(e.target.value);
                  setSavedNotice(false);
                }}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Registered Mobile</label>
              <input
                type="text"
                maxLength={24}
                value={draftPhone}
                onChange={(e) => {
                  setDraftPhone(e.target.value);
                  setSavedNotice(false);
                }}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Primary Region</label>
              <select
                value={draftRegion}
                onChange={(e) => {
                  setDraftRegion(e.target.value);
                  setSavedNotice(false);
                }}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option>Sindhupalchok, Nepal</option>
                <option>Melamchi Bazar</option>
                <option>Chautara Municipality</option>
                <option>Tatopani & Bhotekoshi</option>
                <option>Kathmandu Valley</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() => {
                onSaveProfile(draftName.trim() || profileName, draftPhone.trim(), draftRegion);
                setSavedNotice(true);
              }}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0F2744] hover:bg-slate-800 text-white text-xs font-bold"
            >
              Save Profile Changes
            </button>
            {savedNotice && (
              <p className="text-xs font-medium text-emerald-700">
                Profile updated{firebaseUser ? ' in Firestore' : ' locally'}.
              </p>
            )}
          </div>
        ) : filteredActivities.length === 0 ? (
          <p className="text-sm text-slate-500 py-10 text-center">
            No transactions in this section yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredActivities.map((act) => {
              const isCredit = act.module === 'topup' || act.module === 'green';
              return (
                <div
                  key={act.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isCredit
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {isCredit ? (
                        <ArrowDownLeft className="w-4 h-4" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{act.title}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {act.detail} · {act.paymentLabel} · {act.refCode} · {act.timestamp}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-1.5 shrink-0">
                    <div className="text-right mr-1.5">
                      <p
                        className={`text-sm font-bold font-mono tabular-nums ${
                          isCredit ? 'text-emerald-700' : 'text-slate-900'
                        }`}
                      >
                        {act.amountNpr === 0
                          ? act.status
                          : `${isCredit ? '+' : '-'} Rs. ${act.amountNpr.toLocaleString()}`}
                      </p>
                      {act.amountNpr > 0 && (
                        <p className="text-[11px] text-slate-500">{act.status}</p>
                      )}
                    </div>
                    {!isCredit && (
                      <>
                        {(act.module === 'market' || act.module === 'agri') && (
                          <button
                            type="button"
                            onClick={() => onReorderOrder(act)}
                            title={lang === 'ne' ? 'फेरि अर्डर गर्नुहोस्' : 'One-Tap Reorder'}
                            className="w-8 h-8 rounded-lg bg-orange-50 hover:bg-orange-500 hover:text-white flex items-center justify-center text-orange-600 transition-colors"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onOpenTrackOrder(act)}
                          title={lang === 'ne' ? 'लाइभ ट्र्याकिङ' : 'Live Track'}
                          className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-[#0F2744] hover:text-white flex items-center justify-center text-slate-600 transition-colors"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenChatForOrder(act)}
                          title={lang === 'ne' ? 'पार्टनरसँग च्याट' : 'Message Partner'}
                          className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-sky-600 hover:text-white flex items-center justify-center text-slate-600 transition-colors"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenPackingSlip(act)}
                          title={lang === 'ne' ? 'प्याकिङ स्लिप' : 'Packing Slip'}
                          className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-emerald-700 hover:text-white flex items-center justify-center text-slate-600 transition-colors"
                        >
                          <Package className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                    {act.amountNpr > 0 && (
                      <button
                        type="button"
                        onClick={() => onOpenInvoiceForOrder(act)}
                        title={copy.viewInvoice}
                        className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-orange-500 hover:text-white flex items-center justify-center text-slate-600 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
