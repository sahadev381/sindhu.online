import { ReactNode } from 'react';
import {
  ArrowLeft,
  Bike,
  Building2,
  Compass,
  Hotel,
  LayoutDashboard,
  Leaf,
  Megaphone,
  ShoppingBag,
  Sprout,
  Store,
  Wallet,
  Wrench,
} from 'lucide-react';
import { SINDU_ECOSYSTEM_TILES } from '../data/sinduData';
import { Language, SinduModule } from '../types/sindu';

interface VerticalPageShellProps {
  activeModule: SinduModule;
  lang: Language;
  metricLabel?: string;
  metricValue?: string;
  subtitle?: string;
  onGoHome: () => void;
  onNavigate: (mod: SinduModule) => void;
  children: ReactNode;
}

const ICONS: Record<SinduModule, typeof ShoppingBag> = {
  market: ShoppingBag,
  ride: Bike,
  rent: Building2,
  stay: Hotel,
  green: Leaf,
  agri: Sprout,
  explore: Compass,
  services: Wrench,
  community: Megaphone,
  partners: Store,
  wallet: Wallet,
  admin: LayoutDashboard,
};

export function VerticalPageShell({
  activeModule,
  lang,
  metricLabel,
  metricValue,
  subtitle,
  onGoHome,
  onNavigate,
  children,
}: VerticalPageShellProps) {
  const tile = SINDU_ECOSYSTEM_TILES.find((t) => t.id === activeModule);
  const Icon = ICONS[activeModule];

  const heading = tile
    ? lang === 'ne'
      ? tile.nepaliTitle
      : tile.title
    : activeModule === 'partners'
      ? lang === 'ne'
        ? 'भेन्डर, ड्राइभर र पार्टनर पोर्टल'
        : 'Partner Portals'
      : activeModule === 'community'
        ? lang === 'ne'
          ? 'समुदाय सूचना र रक्तदाता हब'
          : 'Community Hub & Blood Board'
        : activeModule === 'wallet'
          ? lang === 'ne'
            ? 'प्रोफाइल र वालेट'
            : 'Wallet & Account'
          : lang === 'ne'
            ? 'प्लेटफर्म ERP र एडमिन'
            : 'Platform ERP & Operations';

  const desc =
    subtitle ||
    (tile
      ? lang === 'ne'
        ? tile.nepaliSubtitle
        : tile.subtitle
      : activeModule === 'partners'
        ? lang === 'ne'
          ? 'पसल स्टक व्यवस्थापन, ड्राइभर डिस्प्याच र नयाँ पार्टनर आवेदन।'
          : 'Dedicated Vendor & Driver workspaces plus verified partner onboarding.'
        : activeModule === 'community'
          ? lang === 'ne'
            ? 'आकस्मिक रक्तदाता निर्देशिका, वडा सूचना, स्थानीय कार्यक्रम र हराएको/भेटिएको बोर्ड।'
            : 'Urgent blood donor directory, ward notices, local events, and lost-and-found board.'
          : activeModule === 'wallet'
            ? lang === 'ne'
              ? 'ब्यालेन्स लोड, अर्डर इतिहास, इच्छा सूची र क्लाउड खाता सेटिङ।'
              : 'Manage wallet rails, VAT invoices, saved wishlist, and cloud account settings.'
            : lang === 'ne'
              ? 'सबै ८ भर्टिकलका अर्डर, इन्भेन्टरी, बिल, फाइनान्स र साझेदार व्यवस्थापन।'
              : 'Unified ERP across all 8 verticals: orders, stock editor, VAT invoices, and partner approvals.');

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6">
      {/* Breadcrumb & Quick Vertical Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <button
          type="button"
          onClick={onGoHome}
          className="self-start min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:border-orange-400 text-xs font-bold text-slate-800 inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-orange-500" />
          <span>{lang === 'ne' ? 'होममा फर्कनुहोस्' : 'All Verticals Home'}</span>
        </button>

        <div className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0">
          {SINDU_ECOSYSTEM_TILES.map((item) => {
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#0F2744] text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                {lang === 'ne'
                  ? item.nepaliTitle.replace('सिन्धु ', '')
                  : item.title.replace('SINDU ', '')}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => onNavigate('community')}
            className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              activeModule === 'community'
                ? 'bg-rose-600 text-white'
                : 'bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100'
            }`}
          >
            {lang === 'ne' ? 'समुदाय' : 'Community'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('partners')}
            className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              activeModule === 'partners'
                ? 'bg-[#0F2744] text-white'
                : 'bg-sky-50 border border-sky-200 text-sky-800 hover:bg-sky-100'
            }`}
          >
            {lang === 'ne' ? 'पार्टनर' : 'Partners'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              activeModule === 'admin'
                ? 'bg-orange-500 text-white'
                : 'bg-orange-50 border border-orange-200 text-orange-700 hover:bg-orange-100'
            }`}
          >
            ERP
          </button>
        </div>
      </div>

      {/* Dedicated Vertical Header Strip */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3.5 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-4">
          <span
            className={`w-12 h-12 rounded-2xl ${tile?.bgTint || 'bg-slate-100'} flex items-center justify-center shrink-0`}
          >
            <Icon className={`w-6 h-6 ${tile?.accentColor || 'text-[#0F2744]'}`} />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-orange-600">
              {lang === 'ne' ? 'डेडिकेटेड भर्टिकल पेज' : 'Dedicated Vertical Page'}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2744] leading-tight">
              {heading}
            </h1>
            <p className="text-xs text-slate-600 mt-0.5">{desc}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          {metricLabel && metricValue && (
            <div className="text-right pr-4 border-r border-slate-200">
              <p className="text-[11px] font-medium text-slate-500">{metricLabel}</p>
              <p className="text-lg font-extrabold font-mono tabular-nums text-[#0F2744]">
                {metricValue}
              </p>
            </div>
          )}
          {activeModule !== 'admin' && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-orange-500" />
              <span>{lang === 'ne' ? 'ERP मा हेर्नुहोस्' : 'View in ERP'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Full Vertical Content */}
      <div>{children}</div>
    </div>
  );
}
