import {
  Bike,
  Building2,
  Bus,
  Car,
  CheckCircle2,
  Compass,
  Download,
  Gift,
  GraduationCap,
  Headphones,
  Hotel,
  LayoutGrid,
  Leaf,
  MapPin,
  Megaphone,
  Package,
  Route,
  ShieldCheck,
  ShoppingBasket,
  ShoppingCart,
  Sprout,
  Star,
  Store,
  Utensils,
  Wallet,
  Wrench,
} from 'lucide-react';
import { ActiveSinduRide, BroadcastNotice, Language, SinduModule } from '../types/sindu';
import { PWAInstallButton } from './PwaControls';

interface HomePageViewProps {
  lang: Language;
  selectedRegion: string;
  onChangeRegion: (region: string) => void;
  walletBalance: number;
  cartItemCount: number;
  activeRide: ActiveSinduRide | null;
  ordersCount: number;
  customListingsCount: number;
  heroImgBroken: boolean;
  onHeroImgError: () => void;
  onNavigate: (target: SinduModule) => void;
  onOpenEmergencyHub: () => void;
  broadcasts?: BroadcastNotice[];
}

export function HomePageView({
  lang,
  walletBalance,
  cartItemCount,
  activeRide,
  ordersCount,
  customListingsCount,
  onNavigate,
  onOpenEmergencyHub,
  broadcasts = [],
}: HomePageViewProps) {
  const activeBroadcast = broadcasts.find((b) => b.active);

  const services: {
    id: SinduModule;
    title: string;
    titleNe: string;
    desc: string;
    descNe: string;
    icon: typeof Bike;
  }[] = [
    {
      id: 'ride',
      title: 'Bike',
      titleNe: 'बाइक राइड',
      desc: 'Beat the traffic with a fast, affordable two-wheeler at your doorstep in minutes.',
      descNe: 'छिटो र किफायती बाइक राइड तुरुन्त तपाईंको घरदैलोमा।',
      icon: Bike,
    },
    {
      id: 'ride',
      title: 'Car & SUV',
      titleNe: 'कार र एसयूभी',
      desc: 'Taxi or comfort SUV; pick your ride for any occasion, day or night.',
      descNe: 'दिन होस् वा रात, आरामदायी कार र पहाडी एसयूभी यात्रा।',
      icon: Car,
    },
    {
      id: 'ride',
      title: 'Parcel',
      titleNe: 'पार्सल डेलिभरी',
      desc: 'Send packages across towns safely, quickly, and with live tracking.',
      descNe: 'सुरक्षित, छिटो र लाइभ ट्र्याकिङसहित पार्सल पठाउनुहोस्।',
      icon: Package,
    },
    {
      id: 'stay',
      title: 'Hotel & Stay',
      titleNe: 'होटल र होमस्टे',
      desc: 'Discover and reserve hotels effortlessly — from budget stays to mountain resorts.',
      descNe: 'बजेट लजदेखि पहाडी रिसोर्टसम्म सजिलै खोज्नुहोस् र बुक गर्नुहोस्।',
      icon: Hotel,
    },
    {
      id: 'market',
      title: 'Food Delivery',
      titleNe: 'खाना डेलिभरी',
      desc: 'Your favorite local kitchens, delivered hot and fresh — straight to your door.',
      descNe: 'मनपर्ने स्थानीय रेस्टुरेन्टको ताजा खाना सिधै घरदैलोमा।',
      icon: Utensils,
    },
    {
      id: 'market',
      title: 'Grocery Delivery',
      titleNe: 'किराना डेलिभरी',
      desc: 'Fresh daily essentials delivered in minutes. Never run out of the basics again.',
      descNe: 'ताजा तरकारी र दैनिक आवश्यक सामान छिटो डेलिभरी।',
      icon: ShoppingBasket,
    },
    {
      id: 'market',
      title: 'Marketplace',
      titleNe: 'मार्केटप्लेस',
      desc:
        cartItemCount > 0
          ? `${cartItemCount} item(s) in cart. Buy and sell locally at your trusted digital bazaar.`
          : 'Buy and sell products locally with ease, your city’s trusted digital bazaar.',
      descNe: 'स्थानीय पसल र विक्रेतासँग सुरक्षित डिजिटल किनमेल।',
      icon: ShoppingCart,
    },
    {
      id: 'rent',
      title: 'Jaggaghar',
      titleNe: 'जग्गाघर (भाडा)',
      desc: 'Buy, rent, or list houses and land with confidence. Real estate made simple.',
      descNe: 'घर, कोठा र जग्गा भाडा वा खरिद-बिक्री भरपर्दो माध्यमबाट।',
      icon: Building2,
    },
    {
      id: 'ride',
      title: 'City to City',
      titleNe: 'बस र जीप सिट',
      desc: 'Comfortable Araniko & Helambu intercity transport — book your seat in a few taps.',
      descNe: 'अरनिको र हेलम्बु रुटको बस तथा जीप सिट सजिलै बुक गर्नुहोस्।',
      icon: Bus,
    },
    {
      id: 'agri',
      title: 'Agri & Farm',
      titleNe: 'कृषि र सल्लाह',
      desc: 'Hill-adapted seeds, organic compost, and AI crop advice built for local farmers.',
      descNe: 'बीउ, जैविक मल र AI बाली सल्लाहकार किसानका लागि।',
      icon: Sprout,
    },
    {
      id: 'explore',
      title: 'Explore Nepal',
      titleNe: 'घुमघाम र यात्रा',
      desc: 'Discover Ama Yangri, Panch Pokhari, and curated mountain itineraries.',
      descNe: 'आमा याङ्ग्री, पाँच पोखरी र सुन्दर गन्तव्यहरूको यात्रा योजना।',
      icon: Compass,
    },
    {
      id: 'services',
      title: 'Doorstep Services',
      titleNe: 'घरदैलो सेवा',
      desc: 'Hire verified electricians, plumbers, solar technicians, and repair pros.',
      descNe: 'प्रमाणित इलेक्ट्रिसियन, प्लम्बर र सोलार प्राविधिक सेवा।',
      icon: Wrench,
    },
  ];

  const steps: {
    num: string;
    title: string;
    titleNe: string;
    desc: string;
    descNe: string;
    tag: string;
    icon: typeof Download;
    active?: boolean;
  }[] = [
    {
      num: '1',
      title: 'Open or Install App',
      titleNe: 'एप खोल्नुहोस् वा इन्स्टल गर्नुहोस्',
      desc: 'Use SINDU ONLINE directly on web or add to your home screen.',
      descNe: 'वेबमा चलाउनुहोस् वा फोनको होम स्क्रिनमा थप्नुहोस्।',
      tag: 'FREE',
      icon: Download,
    },
    {
      num: '2',
      title: 'Choose a Service',
      titleNe: 'सेवा छान्नुहोस्',
      desc: 'Pick from ride, food, parcel, hotel, rent, agri & more.',
      descNe: 'राइड, खाना, पार्सल, होटल, भाडा र अन्य सेवामध्ये छान्नुहोस्।',
      tag: '12+ SERVICES',
      icon: LayoutGrid,
    },
    {
      num: '3',
      title: 'Book or Order',
      titleNe: 'बुक वा अर्डर गर्नुहोस्',
      desc: 'Confirm your booking in just a few taps with clear NPR pricing.',
      descNe: 'स्पष्ट मूल्यसहित केही ट्यापमै अर्डर पक्का गर्नुहोस्।',
      tag: 'INSTANT',
      icon: CheckCircle2,
      active: true,
    },
    {
      num: '4',
      title: 'Track in Real Time',
      titleNe: 'लाइभ ट्र्याक गर्नुहोस्',
      desc: 'Follow your ride or delivery live on the interactive map.',
      descNe: 'नक्सामा आफ्नो राइड वा डेलिभरी लाइभ हेर्नुहोस्।',
      tag: 'LIVE',
      icon: MapPin,
    },
  ];

  const features: {
    title: string;
    titleNe: string;
    desc: string;
    descNe: string;
    icon: typeof Route;
    action: () => void;
  }[] = [
    {
      title: 'Real-Time Tracking',
      titleNe: 'रियल-टाइम ट्र्याकिङ',
      desc: 'Track your rides, bus routes, deliveries, and orders live on an interactive map.',
      descNe: 'नक्सामा राइड, पार्सल र अर्डरको अवस्था तुरुन्त हेर्नुहोस्।',
      icon: Route,
      action: () => onNavigate('ride'),
    },
    {
      title: 'Secure Payments',
      titleNe: 'सुरक्षित भुक्तानी',
      desc: 'Pay seamlessly via eSewa, Khalti, FonePay, Bank Card, or Cash on Delivery with VAT bills.',
      descNe: 'eSewa, Khalti, FonePay वा नगद भुक्तानी र १३% भ्याट बिल।',
      icon: ShieldCheck,
      action: () => onNavigate('wallet'),
    },
    {
      title: 'Multi-Service Wallet',
      titleNe: 'एकीकृत वालेट',
      desc: `Current balance: Rs. ${walletBalance.toLocaleString()} — top up once, use across every vertical.`,
      descNe: `हालको ब्यालेन्स: Rs. ${walletBalance.toLocaleString()} — सबै सेवामा प्रयोग गर्नुहोस्।`,
      icon: Wallet,
      action: () => onNavigate('wallet'),
    },
    {
      title: 'Offers & Rewards',
      titleNe: 'अफर र लोयल्टी पोइन्ट',
      desc: 'Use SINDU10 & LOCAL20 promos, earn loyalty points, and collect +Rs. 50 eco credits.',
      descNe: 'SINDU10 र LOCAL20 छुट, पोइन्ट र इको क्रेडिट कमाउनुहोस्।',
      icon: Gift,
      action: () => onNavigate('market'),
    },
    {
      title: '24/7 Support & Road Hub',
      titleNe: 'आपतकालीन र राजमार्ग हब',
      desc: 'Access Araniko/Helambu road alerts, hospitals, police hotlines, and blood donors.',
      descNe: 'राजमार्ग स्थिति, अस्पताल, आपतकालीन नम्बर र रक्तदाता निर्देशिका।',
      icon: Headphones,
      action: onOpenEmergencyHub,
    },
    {
      title: 'Verified Partners & ERP',
      titleNe: 'पार्टनर र प्लेटफर्म ERP',
      desc: `${ordersCount} tracked orders and ${customListingsCount} live listings managed in one unified ERP.`,
      descNe: `${ordersCount} अर्डर र ${customListingsCount} लिस्टिङ एउटै ERP बाट व्यवस्थापन।`,
      icon: Star,
      action: () => onNavigate('admin'),
    },
  ];

  return (
    <div className="relative bg-white dark:bg-[#0b1424] overflow-x-clip">
      {/* Subtle Nepal Decorative Line-Art Margin Motifs (Matching firiri.app) */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none hidden xl:block absolute inset-y-0 left-0 w-24 opacity-45 dark:opacity-15 z-0"
      >
        <svg viewBox="0 0 96 2400" fill="none" className="w-full h-full" preserveAspectRatio="none">
          <path
            d="M42 0 C20 260, 74 520, 38 780 C12 1020, 66 1300, 32 1620 C12 1840, 56 2120, 44 2400"
            stroke="#CBE6CE"
            strokeWidth="2.5"
          />
          <circle cx="38" cy="780" r="10" stroke="#1E8A3E" strokeWidth="2" fill="#FFFFFF" />
          <circle cx="38" cy="780" r="3.5" fill="#1E8A3E" />
          <circle cx="32" cy="1620" r="10" stroke="#1E8A3E" strokeWidth="2" fill="#FFFFFF" />
          <circle cx="32" cy="1620" r="3.5" fill="#1E8A3E" />
        </svg>
      </div>

      {/* Top-right faint mountain line-art */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none hidden lg:block absolute top-14 right-0 w-52 opacity-40 dark:opacity-15 z-0"
      >
        <svg viewBox="0 0 220 110" fill="none" className="w-full h-auto">
          <path d="M10 92 L62 34 L98 68 L138 22 L195 92" stroke="#9BD3AA" strokeWidth="1.5" />
          <path d="M36 63 L62 34 L82 54" stroke="#9BD3AA" strokeWidth="1" />
          <path d="M114 48 L138 22 L162 50" stroke="#9BD3AA" strokeWidth="1" />
          <path d="M25 94 C75 88, 145 88, 210 94" stroke="#9BD3AA" strokeWidth="1" />
        </svg>
      </div>

      {/* Mid-right faint Nepali Pagoda line-art */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none hidden lg:block absolute top-[1180px] right-0 w-40 opacity-35 dark:opacity-15 z-0"
      >
        <svg viewBox="0 0 160 180" fill="none" className="w-full h-auto">
          <path d="M80 18 L80 34" stroke="#9BD3AA" strokeWidth="1.5" />
          <path d="M52 54 L80 32 L108 54 Z" stroke="#9BD3AA" strokeWidth="1.5" />
          <path d="M40 86 L80 58 L120 86 Z" stroke="#9BD3AA" strokeWidth="1.5" />
          <path d="M26 122 L80 90 L134 122 Z" stroke="#9BD3AA" strokeWidth="1.5" />
          <rect x="44" y="122" width="72" height="44" stroke="#9BD3AA" strokeWidth="1.5" />
          <rect x="68" y="138" width="24" height="28" stroke="#9BD3AA" strokeWidth="1.5" />
        </svg>
      </div>

      {/* Lower-right faint Stupa line-art */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none hidden lg:block absolute top-[1920px] right-0 w-40 opacity-35 dark:opacity-15 z-0"
      >
        <svg viewBox="0 0 160 160" fill="none" className="w-full h-auto">
          <path d="M80 16 L72 64 L88 64 Z" stroke="#9BD3AA" strokeWidth="1.5" />
          <rect x="64" y="64" width="32" height="22" stroke="#9BD3AA" strokeWidth="1.5" />
          <path d="M36 126 C36 92, 124 92, 124 126" stroke="#9BD3AA" strokeWidth="1.5" />
          <line x1="20" y1="126" x2="140" y2="126" stroke="#9BD3AA" strokeWidth="1.5" />
        </svg>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20 sm:space-y-24 pb-20">
        {/* Optional Active Broadcast Notice */}
        {activeBroadcast && (
          <div className="pt-4">
            <div className="rounded-xl border border-[#DCECE0] dark:border-emerald-900 bg-[#F3FBF4] dark:bg-emerald-950/30 px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-200">
              <div className="flex items-center gap-2 min-w-0">
                <Megaphone className="w-3.5 h-3.5 text-[#1E8A3E] shrink-0" />
                <span className="truncate">
                  <strong className="text-[#14532D] dark:text-emerald-300 mr-1.5">
                    {activeBroadcast.title}
                  </strong>
                  {activeBroadcast.message}
                </span>
              </div>
              {activeBroadcast.targetVertical !== 'all' && (
                <button
                  type="button"
                  onClick={() => onNavigate(activeBroadcast.targetVertical as SinduModule)}
                  className="font-semibold text-[#1E8A3E] hover:underline shrink-0 self-start sm:self-center"
                >
                  {lang === 'ne' ? 'खोल्नुहोस्' : 'View'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* 1. HERO SECTION — Clean White Split Matching firiri.app */}
        <section className="pt-10 sm:pt-14 lg:pt-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 space-y-6">
              <span className="inline-block px-3.5 py-1.5 rounded-full bg-[#EDF7EF] dark:bg-emerald-950/60 text-[#1E8A3E] dark:text-emerald-300 text-[11px] font-bold tracking-wider uppercase">
                {lang === 'ne' ? 'तपाईंको दैनिक डिजिटल साथी' : 'YOUR COMPLETE DAILY COMPANION'}
              </span>

              <h1
                className="font-display font-extrabold tracking-tight leading-[1.06] text-[#111827] dark:text-white"
                style={{ fontSize: 'clamp(2.5rem, 4.8vw, 3.75rem)' }}
              >
                {lang === 'ne' ? (
                  <>
                    तपाईंलाई चाहिने
                    <br />
                    सबै सेवा।
                    <br />
                    <span className="text-[#1E8A3E]">SINDU - </span>
                    <span className="text-[#F5A623]">सुपर एप</span>
                  </>
                ) : (
                  <>
                    Everything You
                    <br />
                    Need.
                    <br />
                    <span className="text-[#1E8A3E]">SINDU - </span>
                    <span className="text-[#F5A623]">Super App</span>
                  </>
                )}
              </h1>

              <p className="text-base sm:text-lg text-[#64748B] dark:text-slate-300 max-w-md leading-relaxed">
                {lang === 'ne'
                  ? 'राइड। अर्डर। बुक। अध्ययन। यात्रा। सबै एउटै ठाउँमा।'
                  : 'Ride. Order. Book. Shop. Move. All in one place.'}
              </p>

              {/* CTA Pair Matching firiri.app Green Filled + White Outlined Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('ride')}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-[#1E8A3E] hover:bg-[#177232] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shadow-sm"
                >
                  <Bike className="w-4 h-4" />
                  <span>{lang === 'ne' ? 'राइड बुक गर्नुहोस्' : 'Book a Ride'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('market')}
                  className="min-h-[48px] px-6 py-3 rounded-xl border border-[#DCE6DE] dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-[#F4FAF5] text-[#14532D] dark:text-emerald-300 text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <ShoppingCart className="w-4 h-4 text-[#1E8A3E]" />
                  <span>{lang === 'ne' ? 'मार्केट खोल्नुहोस्' : 'Explore Market'}</span>
                </button>

                <PWAInstallButton lang={lang} />
              </div>

              {/* Subtle Inline Bullet Notes Matching firiri.app */}
              <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-medium text-[#64748B] dark:text-slate-400">
                <span className="inline-flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#1E8A3E]" />
                  {lang === 'ne' ? '१२+ स्थानीय सेवाहरू' : 'Multiple Services'}
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#1E8A3E]" />
                  {lang === 'ne' ? 'सिन्धुपाल्चोक र नेपालभरि' : 'Trusted by Users'}
                </span>
              </div>

              {activeRide && (
                <button
                  type="button"
                  onClick={() => onNavigate('ride')}
                  className="w-full max-w-md p-3.5 rounded-xl bg-[#EDF7EF] border border-[#CFE8D3] text-left flex items-center justify-between gap-3 text-xs text-[#14532D]"
                >
                  <span className="font-semibold truncate">
                    Active Ride: {activeRide.pickup.name} → {activeRide.dropoff.name} (~
                    {activeRide.etaMinutes} min)
                  </span>
                  <span className="font-bold text-[#1E8A3E] shrink-0">Track →</span>
                </button>
              )}
            </div>

            {/* Right Tilted Phone Studio Card Matching firiri.app */}
            <div className="lg:col-span-6 flex items-center justify-center">
              <div className="relative w-full max-w-[490px] aspect-[1.08/1] rounded-[32px] bg-[#F2F7F3] dark:bg-slate-900 border border-[#E5EFE7] dark:border-slate-800 flex items-center justify-center p-6 overflow-hidden">
                {/* Soft faint decorative circles inside showcase box */}
                <div
                  aria-hidden="true"
                  className="absolute -top-10 -right-10 w-44 h-44 rounded-full bg-[#E1F1E4] dark:bg-emerald-900/20"
                />
                <div
                  aria-hidden="true"
                  className="absolute -bottom-12 -left-10 w-40 h-40 rounded-full bg-[#FEF4DC] dark:bg-amber-900/15"
                />

                {/* Angled Interactive Smartphone Frame */}
                <div
                  className="relative z-10 w-[240px] sm:w-[262px] rounded-[34px] bg-[#1E293B] p-2 shadow-2xl transition-transform duration-300 hover:rotate-0"
                  style={{ transform: 'rotate(7deg)' }}
                >
                  <div className="rounded-[27px] bg-white dark:bg-slate-950 overflow-hidden p-3.5 space-y-3">
                    {/* Top notch & spaced brand mark */}
                    <div className="w-16 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 mx-auto" />
                    <div className="flex items-center justify-between pt-0.5">
                      <span className="text-[11px] font-bold tracking-[0.22em] text-[#1E8A3E]">
                        SINDU
                      </span>
                      <span className="text-[10px] font-mono font-semibold text-slate-600 dark:text-slate-300">
                        Rs. {walletBalance.toLocaleString()}
                      </span>
                    </div>

                    {/* Mini Live Route Card */}
                    <div className="rounded-xl bg-[#EDF7EF] dark:bg-emerald-950/50 p-2.5 space-y-1.5 border border-[#D8EDDC] dark:border-emerald-900">
                      <div className="flex items-center justify-between text-[10px] font-semibold text-[#14532D] dark:text-emerald-200">
                        <span>Live Map Ready</span>
                        <span className="text-[#F5A623]">●</span>
                      </div>
                      <svg viewBox="0 0 180 42" className="w-full h-9" aria-hidden="true">
                        <path
                          d="M8 34 Q55 6, 95 24 T172 10"
                          fill="none"
                          stroke="#1E8A3E"
                          strokeWidth="2.5"
                          strokeDasharray="4 3"
                        />
                        <circle cx="8" cy="34" r="4" fill="#F5A623" />
                        <circle cx="172" cy="10" r="4" fill="#1E8A3E" />
                      </svg>
                    </div>

                    {/* Clickable 3x2 Mini App Tiles */}
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'ride' as SinduModule, label: 'Ride', icon: Bike },
                        { id: 'market' as SinduModule, label: 'Food', icon: Utensils },
                        { id: 'stay' as SinduModule, label: 'Hotel', icon: Hotel },
                        { id: 'rent' as SinduModule, label: 'Rent', icon: Building2 },
                        { id: 'agri' as SinduModule, label: 'Agri', icon: Sprout },
                        { id: 'services' as SinduModule, label: 'Fix', icon: Wrench },
                      ].map((mini) => {
                        const MIcon = mini.icon;
                        return (
                          <button
                            key={mini.label}
                            type="button"
                            onClick={() => onNavigate(mini.id)}
                            className="rounded-xl bg-[#F4F8F5] dark:bg-slate-900 hover:bg-[#E5F4E8] p-2 flex flex-col items-center justify-center gap-1 transition-colors"
                          >
                            <MIcon className="w-4 h-4 text-[#1E8A3E]" />
                            <span className="text-[9px] font-semibold text-slate-700 dark:text-slate-300">
                              {mini.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Bottom Mini Buttons */}
                    <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                      <button
                        type="button"
                        onClick={() => onNavigate('partners')}
                        className="py-2 rounded-lg bg-[#1E8A3E] text-white text-[10px] font-bold flex items-center justify-center gap-1"
                      >
                        <Store className="w-3 h-3" />
                        <span>Partners</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('admin')}
                        className="py-2 rounded-lg bg-[#F5A623] text-white text-[10px] font-bold flex items-center justify-center gap-1"
                      >
                        <span>ERP</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. OUR SERVICES — Exact 4×3 Grid Matching firiri.app */}
        <section id="services-section" className="space-y-10 scroll-mt-20">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#EDF7EF] dark:bg-emerald-950/60 text-[#1E8A3E] dark:text-emerald-300 text-[11px] font-bold tracking-wider uppercase">
              {lang === 'ne' ? 'हाम्रा सेवाहरू' : 'OUR SERVICES'}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827] dark:text-white">
              <span className="text-[#F5A623]">
                {lang === 'ne' ? 'एउटै एप, ' : 'One App, '}
              </span>
              <span className="text-[#1E8A3E]">
                {lang === 'ne' ? 'अनन्त सम्भावनाहरू' : 'Endless Possibilities'}
              </span>
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-400">
              {lang === 'ne'
                ? 'दैनिक यात्रादेखि सप्ताहान्त घुमघामसम्म, तपाईंलाई चाहिने हरेक सेवा।'
                : 'From daily commutes to weekend getaways, SINDU ONLINE has every service you need.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {services.map((svc) => {
              const Icon = svc.icon;
              return (
                <button
                  key={svc.title}
                  type="button"
                  onClick={() => onNavigate(svc.id)}
                  className="group p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-[#EAF1EC] dark:border-slate-800 hover:border-[#B9DEC0] hover:shadow-md transition-all text-left flex flex-col gap-3.5"
                >
                  <span className="w-10 h-10 rounded-xl bg-[#EEF7F0] dark:bg-emerald-950/70 text-[#1E8A3E] dark:text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Icon className="w-5 h-5" strokeWidth={1.9} />
                  </span>
                  <div className="space-y-1.5">
                    <h3 className="text-sm font-bold text-[#111827] dark:text-white">
                      {lang === 'ne' ? svc.titleNe : svc.title}
                    </h3>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
                      {lang === 'ne' ? svc.descNe : svc.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. HOW IT WORKS — Exact 4 Easy Steps Row Matching firiri.app */}
        <section id="how-it-works-section" className="space-y-10 scroll-mt-20">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#EDF7EF] dark:bg-emerald-950/60 text-[#1E8A3E] dark:text-emerald-300 text-[11px] font-bold tracking-wider uppercase">
              {lang === 'ne' ? 'यसरी काम गर्छ' : 'HOW IT WORKS'}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827] dark:text-white">
              {lang === 'ne' ? (
                <>
                  सुरु गर्नुहोस् <span className="text-[#F5A623]">४ सरल </span>
                  <span className="text-[#1E8A3E]">चरणमा</span>
                </>
              ) : (
                <>
                  Get Started in <span className="text-[#F5A623]">4 Easy </span>
                  <span className="text-[#1E8A3E]">Steps</span>
                </>
              )}
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-400">
              {lang === 'ne'
                ? 'छान्नुहोस्, बुक गर्नुहोस् र ट्र्याक गर्नुहोस् — यति सरल।'
                : 'Open, choose, book, and track — it’s that simple.'}
            </p>
          </div>

          <div className="relative">
            {/* Subtle dashed connector line along top of desktop cards */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-0 left-12 right-12 border-t border-dashed border-[#BFE0C5] dark:border-emerald-900"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 pt-3">
              {steps.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.num}
                    className={`relative rounded-2xl p-6 text-center flex flex-col items-center justify-between gap-4 border transition-all ${
                      step.active
                        ? 'bg-white dark:bg-slate-900 border-[#C9E5CE] dark:border-emerald-700 shadow-lg'
                        : 'bg-white dark:bg-slate-900 border-[#EAF1EC] dark:border-slate-800'
                    }`}
                  >
                    {/* Top-right numbered green circle badge */}
                    <span className="absolute top-3.5 right-3.5 w-6 h-6 rounded-full bg-[#1E8A3E] text-white text-[11px] font-bold flex items-center justify-center">
                      {step.num}
                    </span>

                    <span
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                        step.active
                          ? 'bg-[#EAF5DC] text-[#1E8A3E]'
                          : 'bg-[#EEF7F0] dark:bg-emerald-950/70 text-[#1E8A3E]'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </span>

                    <div className="space-y-1.5">
                      <h3 className="text-sm font-bold text-[#111827] dark:text-white">
                        {lang === 'ne' ? step.titleNe : step.title}
                      </h3>
                      <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
                        {lang === 'ne' ? step.descNe : step.desc}
                      </p>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider ${
                        step.active
                          ? 'bg-[#FEF3DD] text-[#B45309]'
                          : 'bg-[#EDF7EF] dark:bg-emerald-950/70 text-[#1E8A3E] dark:text-emerald-300'
                      }`}
                    >
                      {step.tag}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. APP FEATURES — Exact 3×2 Grid Matching firiri.app */}
        <section id="features-section" className="space-y-10 scroll-mt-20">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#EDF7EF] dark:bg-emerald-950/60 text-[#1E8A3E] dark:text-emerald-300 text-[11px] font-bold tracking-wider uppercase">
              {lang === 'ne' ? 'एपका विशेषताहरू' : 'APP FEATURES'}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827] dark:text-white">
              {lang === 'ne' ? (
                <>
                  <span className="text-[#F5A623]">गति </span>र{' '}
                  <span className="text-[#1E8A3E]">विश्वास</span>का लागि निर्मित
                </>
              ) : (
                <>
                  Built for <span className="text-[#F5A623]">Speed </span>
                  <span className="text-[#1E8A3E]">&amp; Trust</span>
                </>
              )}
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-400">
              {lang === 'ne'
                ? 'हरेक सुविधा तपाईंको दैनिक जीवन सरल, छिटो र सुरक्षित बनाउन तयार गरिएको हो।'
                : 'Every feature in SINDU ONLINE is designed to make your life easier, faster, and more secure.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <button
                  key={feat.title}
                  type="button"
                  onClick={feat.action}
                  className="group p-6 rounded-2xl bg-white dark:bg-slate-900 border border-[#EAF1EC] dark:border-slate-800 hover:border-[#B9DEC0] hover:shadow-md transition-all text-left space-y-3.5"
                >
                  <span className="w-10 h-10 rounded-xl bg-[#EEF7F0] dark:bg-emerald-950/70 text-[#1E8A3E] dark:text-emerald-400 flex items-center justify-center">
                    <Icon className="w-5 h-5" strokeWidth={1.85} />
                  </span>
                  <div className="space-y-1.5">
                    <h3 className="text-sm font-bold text-[#111827] dark:text-white group-hover:text-[#1E8A3E] transition-colors">
                      {lang === 'ne' ? feat.titleNe : feat.title}
                    </h3>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
                      {lang === 'ne' ? feat.descNe : feat.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Quick Community & Eco Pill Links Row */}
        <section className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('community')}
            className="min-h-[42px] px-4 py-2 rounded-full border border-[#DCECE0] dark:border-slate-800 bg-[#F7FBF8] dark:bg-slate-900 hover:border-[#1E8A3E] text-xs font-semibold text-[#14532D] dark:text-emerald-300 inline-flex items-center gap-2 transition-colors"
          >
            <Megaphone className="w-3.5 h-3.5 text-[#1E8A3E]" />
            <span>{lang === 'ne' ? 'रक्तदाता र समुदाय बोर्ड' : 'Blood Donors & Community Board'}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('green')}
            className="min-h-[42px] px-4 py-2 rounded-full border border-[#DCECE0] dark:border-slate-800 bg-[#F7FBF8] dark:bg-slate-900 hover:border-[#1E8A3E] text-xs font-semibold text-[#14532D] dark:text-emerald-300 inline-flex items-center gap-2 transition-colors"
          >
            <Leaf className="w-3.5 h-3.5 text-[#1E8A3E]" />
            <span>{lang === 'ne' ? 'सिन्धु ग्रीन (+Rs. ५० क्रेडिट)' : 'Eco Recycle (+Rs. 50 Credit)'}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('agri')}
            className="min-h-[42px] px-4 py-2 rounded-full border border-[#DCECE0] dark:border-slate-800 bg-[#F7FBF8] dark:bg-slate-900 hover:border-[#1E8A3E] text-xs font-semibold text-[#14532D] dark:text-emerald-300 inline-flex items-center gap-2 transition-colors"
          >
            <GraduationCap className="w-3.5 h-3.5 text-[#1E8A3E]" />
            <span>{lang === 'ne' ? 'AI कृषि सल्लाहकार' : 'AI Agri & Crop Scanner'}</span>
          </button>
        </section>

        {/* 5. DEEP GREEN ROUNDED CTA BANNER — Matching firiri.app */}
        <section className="relative rounded-[28px] overflow-hidden bg-gradient-to-br from-[#2C7B2C] via-[#226B22] to-[#19531A] text-white px-6 py-12 sm:px-12 sm:py-16 text-center">
          {/* Translucent decorative circles matching firiri.app */}
          <div
            aria-hidden="true"
            className="absolute -top-16 -left-16 w-56 h-56 rounded-full bg-white/5"
          />
          <div
            aria-hidden="true"
            className="absolute top-6 right-1/4 w-12 h-12 rounded-full bg-[#F5A623]/25"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-20 -right-14 w-64 h-64 rounded-full bg-white/5"
          />

          <div className="relative z-10 max-w-2xl mx-auto space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 text-[11px] font-semibold text-emerald-100">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F5A623]" />
              {lang === 'ne' ? 'SINDU ONLINE परिवारमा जोडिनुहोस्' : 'Join the SINDU ONLINE family'}
            </span>

            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-tight">
              {lang === 'ne' ? (
                <>
                  अझ ठूलो अभियानको <span className="text-[#F5A623]">हिस्सा बन्नुहोस्</span>
                </>
              ) : (
                <>
                  Be Part of Something <span className="text-[#F5A623]">Bigger</span>
                </>
              )}
            </h2>

            <p className="text-sm sm:text-base text-emerald-50/90 leading-relaxed max-w-xl mx-auto">
              {lang === 'ne'
                ? 'राइड, खाना, पार्सल, होटल र अझ धेरै — एउटै प्लेटफर्ममा। स्थानीय साझेदार बन्नुहोस् वा ERP कन्सोलबाट व्यापार सञ्चालन गर्नुहोस्।'
                : 'Rides, food, parcels, hotels, and more — all in one place. Become a local partner or run every vertical from the unified Platform ERP.'}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('partners')}
                className="min-h-[46px] px-6 py-2.5 rounded-xl bg-white hover:bg-emerald-50 text-[#111827] text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap shadow-sm"
              >
                <Store className="w-4 h-4 text-[#1E8A3E]" />
                <span>{lang === 'ne' ? 'पार्टनर पोर्टल खोल्नुहोस्' : 'Join Partner Portal'}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="min-h-[46px] px-6 py-2.5 rounded-xl border border-white/30 bg-white/10 hover:bg-white/20 text-white text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <span>{lang === 'ne' ? 'प्लेटफर्म ERP खोल्नुहोस्' : 'Open Platform ERP'}</span>
              </button>
            </div>

            <p className="text-xs text-emerald-100/75 pt-1">
              {lang === 'ne'
                ? 'निःशुल्क प्रयोग · सिन्धुपाल्चोक र काठमाडौं · अफलाइन-रेडी वेब एप'
                : 'Free to use · Sindhupalchok & Kathmandu · Offline-ready Web App'}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
