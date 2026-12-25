import { FormEvent, useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  Bike,
  CalendarDays,
  CheckCircle2,
  FileText,
  Package,
  Power,
  Sparkles,
  Store,
  UserPlus,
} from 'lucide-react';
import { UI_COPY } from '../data/translations';
import {
  ActiveSinduRide,
  ActivityEntry,
  Language,
  ListingDraftResult,
  MarketplaceListing,
  OrderStatus,
  PartnerApplication,
  PartnerRoleType,
  PayoutMethod,
  PayoutRequest,
} from '../types/sindu';
import { formatAdAndBs } from '../utils/bsDate';

interface PartnerPortalViewProps {
  lang: Language;
  isSignedIn: boolean;
  profileName: string;
  profilePhone: string;
  profileRegion: string;
  activeRide: ActiveSinduRide | null;
  activities: ActivityEntry[];
  customListings: MarketplaceListing[];
  stockById: Record<string, number>;
  partnerApps: PartnerApplication[];
  payoutRequests: PayoutRequest[];
  onSignIn: () => void;
  onUpdateRide: (ride: ActiveSinduRide | null) => void;
  onCompleteRide: (ride: ActiveSinduRide) => void;
  onUpdateOrderStatus: (orderId: string, nextStatus: OrderStatus) => Promise<void>;
  onSubmitApplication: (
    payload: Omit<PartnerApplication, 'id' | 'ownerId' | 'status' | 'timestamp'>
  ) => Promise<void>;
  onRequestPayout: (
    payload: Omit<PayoutRequest, 'id' | 'ownerId' | 'status' | 'referenceNote' | 'timestamp'>
  ) => Promise<void>;
  onAdjustStock: (id: string, nextQty: number) => void;
  onOpenInvoiceForOrder: (order: ActivityEntry) => void;
  onOpenPackingSlip: (order: ActivityEntry) => void;
  onCreateListing?: (
    payload: Omit<MarketplaceListing, 'id' | 'createdBy' | 'status'>
  ) => Promise<void>;
}

export function PartnerPortalView({
  lang,
  isSignedIn,
  profileName,
  profilePhone,
  profileRegion,
  activeRide,
  activities,
  customListings,
  stockById,
  partnerApps,
  payoutRequests,
  onSignIn,
  onUpdateRide,
  onCompleteRide,
  onUpdateOrderStatus,
  onSubmitApplication,
  onRequestPayout,
  onAdjustStock,
  onOpenInvoiceForOrder,
  onOpenPackingSlip,
  onCreateListing,
}: PartnerPortalViewProps) {
  const copy = UI_COPY[lang];
  const [tab, setTab] = useState<'vendor' | 'driver' | 'payouts' | 'ai-writer' | 'apply'>('vendor');
  const [driverOnline, setDriverOnline] = useState(true);

  // AI Listing Writer state
  const [aiNotes, setAiNotes] = useState('');
  const [aiVertical, setAiVertical] = useState<'market' | 'rent' | 'stay' | 'services'>('market');
  const [aiCategory, setAiCategory] = useState('fresh');
  const [aiPriceHint, setAiPriceHint] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiDraft, setAiDraft] = useState<ListingDraftResult | null>(null);
  const [aiPublishMsg, setAiPublishMsg] = useState('');
  const [aiPublishing, setAiPublishing] = useState(false);

  // Payout request form state
  const [payoutRole, setPayoutRole] = useState<PayoutRequest['role']>('vendor');
  const [payoutMethod, setPayoutMethod] = useState<PayoutMethod>('esewa');
  const [payoutAmount, setPayoutAmount] = useState('500');
  const [payoutAccount, setPayoutAccount] = useState('');
  const [payoutSubmitting, setPayoutSubmitting] = useState(false);
  const [payoutMsg, setPayoutMsg] = useState('');

  // Onboarding application form state
  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState(profileName);
  const [phone, setPhone] = useState(profilePhone);
  const [role, setRole] = useState<PartnerRoleType>('vendor');
  const [region, setRegion] = useState(profileRegion);
  const [vehicleOrLicense, setVehicleOrLicense] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formMsg, setFormMsg] = useState('');

  const vendorOrders = activities.filter(
    (a) =>
      a.module === 'market' ||
      a.module === 'stay' ||
      a.module === 'rent' ||
      a.module === 'services' ||
      a.module === 'agri'
  );
  const driverTrips = activities.filter((a) => a.module === 'ride');
  const vendorGrossNpr = vendorOrders.reduce((s, r) => s + r.amountNpr, 0);
  const vendorNetNpr = Math.round(vendorGrossNpr * 0.92);
  const driverEarningsNpr = driverTrips.reduce((s, r) => s + Math.round(r.amountNpr * 0.88), 0);
  const totalEarnedNpr = vendorNetNpr + driverEarningsNpr;
  const reservedOrPaidNpr = payoutRequests
    .filter((p) => p.status !== 'rejected')
    .reduce((s, p) => s + p.amountNpr, 0);
  const paidOutNpr = payoutRequests
    .filter((p) => p.status === 'paid')
    .reduce((s, p) => s + p.amountNpr, 0);
  const availablePayoutNpr = Math.max(0, totalEarnedNpr - reservedOrPaidNpr);

  const handlePayoutSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const amt = Math.round(Number(payoutAmount) || 0);
    if (amt < 100) {
      setPayoutMsg(
        lang === 'ne'
          ? 'न्यूनतम Rs. १०० भुक्तानी अनुरोध गर्नुहोस्।'
          : 'Minimum payout request is NPR 100.'
      );
      return;
    }
    if (payoutAccount.trim().length < 4) {
      setPayoutMsg(
        lang === 'ne'
          ? 'बैंक खाता, eSewa वा Khalti नम्बर राख्नुहोस्।'
          : 'Enter your bank account or eSewa/Khalti ID (at least 4 characters).'
      );
      return;
    }
    setPayoutSubmitting(true);
    setPayoutMsg('');
    try {
      await onRequestPayout({
        partnerName: (profileName || 'SINDU Partner').slice(0, 100),
        role: payoutRole,
        amountNpr: amt,
        method: payoutMethod,
        accountDetail: payoutAccount.trim().slice(0, 140),
      });
      setPayoutAccount('');
      setPayoutMsg(
        lang === 'ne'
          ? 'भुक्तानी अनुरोध पठाइयो। ERP बाट प्रमाणित भएपछि जम्मा हुनेछ।'
          : 'Payout request submitted! Admins can now review and mark it paid in the Platform ERP.'
      );
    } catch (err) {
      setPayoutMsg(err instanceof Error ? err.message : 'Unable to submit payout request.');
    } finally {
      setPayoutSubmitting(false);
    }
  };

  const lowStockListings = customListings.filter((l) => {
    const qty = stockById[l.id] ?? l.stockQty ?? 15;
    const thresh = l.lowStockThreshold ?? 5;
    return qty <= thresh;
  });

  const handleApply = async (e: FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !ownerName.trim() || phone.replace(/\D/g, '').length < 6) {
      setFormMsg(
        lang === 'ne'
          ? 'व्यवसायको नाम, मालिकको नाम र मान्य फोन नम्बर राख्नुहोस्।'
          : 'Enter business name, owner name, and a valid phone number.'
      );
      return;
    }
    setSubmitting(true);
    setFormMsg('');
    try {
      await onSubmitApplication({
        businessName: businessName.trim().slice(0, 120),
        ownerName: ownerName.trim().slice(0, 80),
        phone: phone.trim().slice(0, 24),
        role,
        region,
        vehicleOrLicense: vehicleOrLicense.trim().slice(0, 120),
        note: note.trim().slice(0, 300),
      });
      setBusinessName('');
      setVehicleOrLicense('');
      setNote('');
      setFormMsg(
        lang === 'ne'
          ? 'तपाईंको पार्टनर आवेदन पठाइयो। ERP बाट छिट्टै प्रमाणित गरिनेछ।'
          : 'Application submitted! It is now queued for admin approval in the Platform ERP.'
      );
    } catch (err) {
      setFormMsg(err instanceof Error ? err.message : 'Unable to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Portal Switcher Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
          {(
            [
              {
                id: 'vendor',
                label: lang === 'ne' ? 'भेन्डर / व्यापारी पोर्टल' : 'Vendor Portal',
                icon: Store,
              },
              {
                id: 'driver',
                label: lang === 'ne' ? 'ड्राइभर / राइड पोर्टल' : 'Driver Portal',
                icon: Bike,
              },
              {
                id: 'payouts',
                label: lang === 'ne' ? 'भुक्तानी र लेजर' : 'Payouts & Ledger',
                icon: Banknote,
              },
              {
                id: 'ai-writer',
                label: lang === 'ne' ? 'AI लिस्टिङ राइटर' : 'AI Listing Writer',
                icon: Sparkles,
              },
              {
                id: 'apply',
                label: lang === 'ne' ? 'नयाँ पार्टनर आवेदन' : 'Partner Onboarding',
                icon: UserPlus,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                  active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 text-orange-500" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="hidden xl:inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
            <CalendarDays className="w-3.5 h-3.5 text-orange-500" />
            {formatAdAndBs(new Date(), lang)}
          </span>
          {!isSignedIn && (
            <button
              type="button"
              onClick={onSignIn}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0F2744] hover:bg-slate-800 text-white text-xs font-bold whitespace-nowrap shrink-0"
            >
              {lang === 'ne' ? 'क्लाउड सिंकको लागि साइन इन' : 'Sign in for Cloud Sync'}
            </button>
          )}
        </div>
      </div>

      {/* Vendor Portal */}
      {tab === 'vendor' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs text-slate-500">
                {lang === 'ne' ? 'भेन्डर अर्डरहरू' : 'Store Orders & Bookings'}
              </p>
              <p className="text-2xl font-extrabold font-mono text-[#0F2744] mt-1">
                {vendorOrders.length}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs text-slate-500">
                {lang === 'ne' ? 'अनुमानित भुक्तानी (९२%)' : 'Net Payout (92% Share)'}
              </p>
              <p className="text-2xl font-extrabold font-mono text-emerald-700 mt-1">
                Rs. {Math.round(vendorGrossNpr * 0.92).toLocaleString()}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs text-slate-500">
                {lang === 'ne' ? 'कम स्टक अलर्ट' : 'Low Stock Alerts'}
              </p>
              <p className="text-2xl font-extrabold font-mono text-amber-600 mt-1">
                {lowStockListings.length}
              </p>
            </div>
          </div>

          {lowStockListings.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-2">
              <p className="text-xs font-bold text-amber-900 inline-flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                {lang === 'ne'
                  ? 'निम्न आइटममा स्टक कम छ'
                  : 'Action Needed: Low-Stock Inventory'}
              </p>
              <div className="flex flex-wrap gap-2">
                {lowStockListings.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onAdjustStock(item.id, (stockById[item.id] ?? item.stockQty ?? 0) + 10)}
                    className="px-3 py-1.5 rounded-lg bg-white border border-amber-200 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                  >
                    {item.title} ({stockById[item.id] ?? item.stockQty ?? 0} left) · +10 Restock
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900">
                {lang === 'ne' ? 'प्राप्त अर्डर र बिल' : 'Incoming Orders & VAT Receipts'}
              </h4>
              <span className="text-xs text-slate-500">{vendorOrders.length} rows</span>
            </div>
            {vendorOrders.length === 0 ? (
              <p className="p-6 text-xs text-slate-500 text-center">No store orders yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">Ref</th>
                      <th className="px-4 py-2.5 font-medium">Order</th>
                      <th className="px-4 py-2.5 font-medium">Status</th>
                      <th className="px-4 py-2.5 font-medium text-right">Amount</th>
                      <th className="px-4 py-2.5 font-medium text-right">Invoice</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {vendorOrders.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-mono text-slate-600">{row.refCode}</td>
                        <td className="px-4 py-3">
                          <p className="font-bold text-slate-900">{row.title}</p>
                          <p className="text-[11px] text-slate-500">{row.detail}</p>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            aria-label={`Update status for ${row.refCode}`}
                            value={row.status}
                            onChange={(e) =>
                              void onUpdateOrderStatus(row.id, e.target.value as OrderStatus)
                            }
                            className="min-h-[32px] px-2 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Dispatched">Dispatched</option>
                            <option value="In Transit">In Transit</option>
                            <option value="Completed">Completed</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">
                          Rs. {row.amountNpr.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onOpenPackingSlip(row)}
                              title={lang === 'ne' ? 'प्याकिङ स्लिप' : 'Packing Slip'}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 hover:bg-[#0F2744] hover:text-white text-[11px] font-bold transition-colors"
                            >
                              <Package className="w-3 h-3" />
                              <span className="hidden sm:inline">{lang === 'ne' ? 'स्लिप' : 'Slip'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenInvoiceForOrder(row)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-orange-500 hover:text-white text-[11px] font-bold transition-colors"
                            >
                              <FileText className="w-3 h-3" />
                              <span>{copy.viewInvoice}</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Driver Portal */}
      {tab === 'driver' && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-[#0F2744] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-blue-200">
                {lang === 'ne' ? 'अरनिको र हेलम्बु कोरिडोर' : 'Araniko & Helambu Corridor Captain'}
              </p>
              <h3 className="font-display text-xl font-extrabold mt-0.5">{profileName}</h3>
              <p className="text-xs text-blue-100 mt-0.5">
                {driverTrips.length} completed trips · Net Earnings: Rs.{' '}
                {driverEarningsNpr.toLocaleString()} (88% driver share)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDriverOnline((v) => !v)}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-colors ${
                driverOnline
                  ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                  : 'bg-white/15 hover:bg-white/25 text-blue-100'
              }`}
            >
              <Power className="w-4 h-4" />
              <span>
                {driverOnline
                  ? lang === 'ne'
                    ? 'अनलाइन (राइड स्वीकार्दै)'
                    : 'Online · Accepting Rides'
                  : lang === 'ne'
                    ? 'अफलाइन'
                    : 'Offline'}
              </span>
            </button>
          </div>

          {activeRide ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-emerald-800">
                    {lang === 'ne' ? 'सक्रिय राइड डिस्प्याच' : 'Active Trip Assigned'} ·{' '}
                    {activeRide.id}
                  </p>
                  <h4 className="text-lg font-extrabold text-emerald-950 mt-0.5">
                    {activeRide.pickup.name} → {activeRide.dropoff.name}
                  </h4>
                  <p className="text-xs text-emerald-800">
                    {activeRide.distanceKm} km · Fare Rs. {activeRide.fareNpr} ·{' '}
                    {activeRide.vehicle.toUpperCase()}
                  </p>
                </div>
                <span className="text-xs font-bold uppercase px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-800">
                  {activeRide.status}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {activeRide.status === 'arriving' && (
                  <button
                    type="button"
                    onClick={() => onUpdateRide({ ...activeRide, status: 'in_trip' })}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0F2744] text-white text-xs font-bold"
                  >
                    Start Trip (In Transit)
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onCompleteRide(activeRide)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
                >
                  Complete Trip & Credit Earnings
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-1">
              <p className="text-sm font-bold text-slate-900">
                {driverOnline
                  ? lang === 'ne'
                    ? 'नयाँ यात्रु अनुरोधको प्रतीक्षामा...'
                    : 'Waiting for next ride request on your corridor.'
                  : lang === 'ne'
                    ? 'राइड पाउन अनलाइन जानुहोस्।'
                    : 'Toggle Online above to start accepting rides.'}
              </p>
              <p className="text-xs text-slate-500">
                Bookings placed on the SINDU Ride page appear here immediately.
              </p>
            </div>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200">
              <h4 className="text-sm font-bold text-slate-900">
                {lang === 'ne' ? 'यात्रा इतिहास र कमाई' : 'Completed Trip History'}
              </h4>
            </div>
            {driverTrips.length === 0 ? (
              <p className="p-6 text-xs text-slate-500 text-center">No completed trips logged yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {driverTrips.map((t) => (
                  <div key={t.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{t.title}</p>
                      <p className="text-slate-500">
                        {t.refCode} · {t.paymentLabel} · {t.timestamp}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono font-bold text-emerald-700">
                        +Rs. {Math.round(t.amountNpr * 0.88).toLocaleString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenInvoiceForOrder(t)}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-orange-500 hover:text-white text-[11px] font-bold"
                      >
                        {copy.viewInvoice}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Payouts & Settlement Ledger */}
      {tab === 'payouts' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs text-slate-500">
                {lang === 'ne' ? 'कुल खुद आम्दानी' : 'Total Net Earnings'}
              </p>
              <p className="text-2xl font-extrabold font-mono text-[#0F2744] mt-1">
                Rs. {totalEarnedNpr.toLocaleString()}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Vendor 92% · Driver 88%
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs text-slate-500">
                {lang === 'ne' ? 'भुक्तानी योग्य बाँकी' : 'Available to Withdraw'}
              </p>
              <p className="text-2xl font-extrabold font-mono text-emerald-700 mt-1">
                Rs. {availablePayoutNpr.toLocaleString()}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {lang === 'ne' ? 'बैंक, eSewa वा Khalti मार्फत' : 'Via Bank, eSewa, or Khalti'}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs text-slate-500">
                {lang === 'ne' ? 'भुक्तानी भइसकेको' : 'Total Settled / Paid'}
              </p>
              <p className="text-2xl font-extrabold font-mono text-orange-600 mt-1">
                Rs. {paidOutNpr.toLocaleString()}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {payoutRequests.length} {lang === 'ne' ? 'लेजर प्रविष्टि' : 'ledger entries'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handlePayoutSubmit}
              className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
            >
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  {lang === 'ne' ? 'नयाँ भुक्तानी अनुरोध' : 'Request Partner Payout'}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {formatAdAndBs(new Date(), lang)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    {lang === 'ne' ? 'भूमिका' : 'Role'}
                  </label>
                  <select
                    value={payoutRole}
                    onChange={(e) => setPayoutRole(e.target.value as PayoutRequest['role'])}
                    className="w-full min-h-[42px] px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="vendor">Vendor</option>
                    <option value="driver">Driver</option>
                    <option value="host">Stay Host</option>
                    <option value="technician">Technician</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    {lang === 'ne' ? 'रकम (NPR)' : 'Amount (NPR)'}
                  </label>
                  <input
                    type="number"
                    min={100}
                    max={5000000}
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {lang === 'ne' ? 'भुक्तानी माध्यम' : 'Settlement Method'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'esewa', label: 'eSewa' },
                      { id: 'khalti', label: 'Khalti' },
                      { id: 'bank', label: 'Bank' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPayoutMethod(m.id)}
                      className={`min-h-[38px] rounded-xl text-xs font-bold border transition-colors ${
                        payoutMethod === m.id
                          ? 'bg-[#0F2744] text-white border-[#0F2744]'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-orange-400'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {payoutMethod === 'bank'
                    ? lang === 'ne'
                      ? 'बैंक नाम र खाता नम्बर'
                      : 'Bank Name & Account Number'
                    : lang === 'ne'
                      ? `${payoutMethod.toUpperCase()} मोबाइल ID`
                      : `${payoutMethod.toUpperCase()} Mobile / Wallet ID`}
                </label>
                <input
                  type="text"
                  maxLength={140}
                  value={payoutAccount}
                  onChange={(e) => setPayoutAccount(e.target.value)}
                  placeholder={
                    payoutMethod === 'bank'
                      ? 'e.g. Global IME · 101010004821'
                      : 'e.g. 9841002211'
                  }
                  className="w-full min-h-[42px] px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              {payoutMsg && (
                <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{payoutMsg}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={payoutSubmitting}
                className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white text-xs font-bold"
              >
                {payoutSubmitting
                  ? lang === 'ne'
                    ? 'पठाउँदै...'
                    : 'Submitting...'
                  : lang === 'ne'
                    ? 'भुक्तानी अनुरोध पठाउनुहोस्'
                    : 'Submit Payout Request'}
              </button>
            </form>

            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900">
                  {lang === 'ne' ? 'भुक्तानी सेटलमेन्ट लेजर' : 'Payout Settlement Ledger'}
                </h4>
                <span className="text-xs text-slate-500">{payoutRequests.length} rows</span>
              </div>
              {payoutRequests.length === 0 ? (
                <p className="p-8 text-xs text-slate-500 text-center">
                  {lang === 'ne'
                    ? 'अहिलेसम्म कुनै भुक्तानी अनुरोध गरिएको छैन।'
                    : 'No payout requests yet. Submit your first withdrawal on the left.'}
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {payoutRequests.map((req) => (
                    <div
                      key={req.id}
                      className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900">
                          {req.method.toUpperCase()} · {req.accountDetail}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {req.role} · {req.timestamp}
                          {req.referenceNote ? ` · Ref: ${req.referenceNote}` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono font-extrabold text-slate-900">
                          Rs. {req.amountNpr.toLocaleString()}
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                            req.status === 'paid'
                              ? 'bg-emerald-100 text-emerald-800'
                              : req.status === 'processing'
                                ? 'bg-sky-100 text-sky-800'
                                : req.status === 'rejected'
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {req.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* AI Listing Writer for Vendors */}
      {tab === 'ai-writer' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!aiNotes.trim()) return;
              setAiLoading(true);
              setAiError('');
              setAiPublishMsg('');
              try {
                const res = await fetch('/api/ai/listing-writer', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    notes: aiNotes.trim(),
                    vertical: aiVertical,
                    category: aiCategory,
                    priceHintNpr: Number(aiPriceHint) || undefined,
                    location: profileRegion || 'Sindhupalchok',
                    lang,
                  }),
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data?.error || 'Could not generate draft.');
                setAiDraft(data as ListingDraftResult);
              } catch (err) {
                setAiError(err instanceof Error ? err.message : 'Unable to reach AI Listing Writer.');
              } finally {
                setAiLoading(false);
              }
            }}
            className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
          >
            <div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-orange-500" />
                {lang === 'ne' ? 'AI लिस्टिङ राइटर (नेपाली / अंग्रेजी)' : 'AI Vendor Listing Writer'}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                {lang === 'ne'
                  ? 'आफ्नो सामान वा सेवाको छोटो जानकारी लेख्नुहोस् — AI ले आकर्षक शीर्षक, विवरण र मूल्य तयार पार्नेछ।'
                  : 'Paste rough notes about your product, room, or service to generate a ready-to-publish catalog listing.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <select
                value={aiVertical}
                onChange={(e) => setAiVertical(e.target.value as 'market' | 'rent' | 'stay' | 'services')}
                className="h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
              >
                <option value="market">Market</option>
                <option value="rent">Rent</option>
                <option value="stay">Stay</option>
                <option value="services">Services</option>
              </select>
              <input
                type="text"
                value={aiCategory}
                onChange={(e) => setAiCategory(e.target.value)}
                placeholder="Category (e.g. fresh, electronics)"
                className="h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
              />
              <input
                type="number"
                value={aiPriceHint}
                onChange={(e) => setAiPriceHint(e.target.value)}
                placeholder={lang === 'ne' ? 'मूल्य संकेत (NPR)' : 'Price hint (NPR)'}
                className="h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono"
              />
            </div>

            <textarea
              rows={4}
              required
              value={aiNotes}
              onChange={(e) => setAiNotes(e.target.value)}
              placeholder={
                lang === 'ne'
                  ? 'उदाहरण: हेलम्बुमा फलेको ताजा अर्ग्यानिक स्याउ, ५ केजी बास्केट, विषादी रहित, मेलम्ची र काठमाडौं डेलिभरी...'
                  : 'Example: Fresh organic Helambu red apples, 5 kg basket, pesticide-free, picked this morning, delivery to Melamchi & Kathmandu...'
              }
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
            />

            {aiError && (
              <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                {aiError}
              </p>
            )}

            <button
              type="submit"
              disabled={aiLoading}
              className="w-full min-h-[42px] rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              {aiLoading
                ? lang === 'ne' ? 'ड्राफ्ट तयार हुँदै...' : 'Generating Listing Draft...'
                : lang === 'ne' ? 'लिस्टिङ ड्राफ्ट बनाउनुहोस्' : 'Generate Listing Draft'}
            </button>
          </form>

          <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              {lang === 'ne' ? 'तयार भएको लिस्टिङ पूर्वावलोकन' : 'Generated Draft Preview'}
            </h4>
            {!aiDraft ? (
              <p className="text-xs text-slate-500 py-10 text-center">
                {lang === 'ne'
                  ? 'बायाँपट्टि सामानको विवरण लेखेर ड्राफ्ट बनाउनुहोस्।'
                  : 'Your AI-crafted title, specs, NPR price suggestion, and tags will appear here.'}
              </p>
            ) : (
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h5 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {aiDraft.title}
                    </h5>
                    <span className="text-sm font-extrabold font-mono text-emerald-700 dark:text-emerald-400 shrink-0">
                      Rs. {Number(aiDraft.suggestedPriceNpr || 0).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{aiDraft.subtitle}</p>
                  <p className="text-[11px] text-slate-500 font-medium">{aiDraft.specs}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {aiDraft.seoTags?.map((tag, i) => (
                      <span
                        key={`${tag}-${i}`}
                        className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] font-semibold text-slate-600 dark:text-slate-300"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                {aiPublishMsg && (
                  <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    {aiPublishMsg}
                  </p>
                )}

                {onCreateListing && (
                  <button
                    type="button"
                    disabled={aiPublishing}
                    onClick={async () => {
                      setAiPublishing(true);
                      setAiPublishMsg('');
                      try {
                        const price = Math.max(0, Math.round(Number(aiDraft.suggestedPriceNpr) || 0));
                        await onCreateListing({
                          module: aiVertical,
                          title: aiDraft.title.slice(0, 120),
                          subtitle: aiDraft.subtitle.slice(0, 160),
                          location: profileRegion || 'Sindhupalchok',
                          priceLabel:
                            aiVertical === 'stay'
                              ? `Rs. ${price.toLocaleString()} / night`
                              : aiVertical === 'services'
                                ? `Rs. ${price.toLocaleString()} visit fee`
                                : `Rs. ${price.toLocaleString()}`,
                          priceNpr: price,
                          category: (aiDraft.category || aiCategory || 'general').slice(0, 40),
                          specs: (aiDraft.specs || 'Verified local listing').slice(0, 200),
                          stockQty: 15,
                          lowStockThreshold: 4,
                        });
                        setAiPublishMsg(
                          lang === 'ne'
                            ? 'लिस्टिङ सफलतापूर्वक प्रकाशित भयो!'
                            : 'Draft published live to your catalog!'
                        );
                      } catch (err) {
                        setAiError(err instanceof Error ? err.message : 'Unable to publish draft.');
                      } finally {
                        setAiPublishing(false);
                      }
                    }}
                    className="w-full min-h-[42px] rounded-xl bg-[#0F2744] hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold"
                  >
                    {aiPublishing
                      ? lang === 'ne' ? 'प्रकाशित हुँदै...' : 'Publishing...'
                      : lang === 'ne' ? 'क्याटलगमा प्रकाशित गर्नुहोस्' : 'Publish Draft to Catalog'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Partner Onboarding Form */}
      {tab === 'apply' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleApply}
            className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
          >
            <div>
              <h4 className="text-base font-bold text-slate-900">
                {lang === 'ne' ? 'साझेदारको रूपमा दर्ता हुनुहोस्' : 'Partner Onboarding Application'}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                {lang === 'ne'
                  ? 'आवेदन सिधै Firestore मा सेभ हुन्छ र एडमिनले ERP बाट स्वीकृत गर्छन्।'
                  : 'Applications are stored in Firestore and reviewed inside the Platform ERP.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {lang === 'ne' ? 'भूमिका छान्नुहोस्' : 'Partner Role'}
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as PartnerRoleType)}
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="vendor">SINDU Market Vendor</option>
                  <option value="driver">SINDU Ride Driver / Captain</option>
                  <option value="host">SINDU Stay Hotel / Homestay Host</option>
                  <option value="rent_owner">SINDU Rent Property / Vehicle Owner</option>
                  <option value="technician">SINDU Services Technician</option>
                  <option value="agri_supplier">SINDU Agri Supplier</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {lang === 'ne' ? 'क्षेत्र' : 'Service Region'}
                </label>
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option>Sindhupalchok, Nepal</option>
                  <option>Melamchi Bazar</option>
                  <option>Chautara Municipality</option>
                  <option>Tatopani & Bhotekoshi</option>
                  <option>Kathmandu Valley</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {lang === 'ne' ? 'व्यवसाय / फर्मको नाम' : 'Business / Fleet Name'}
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Melamchi Organic Store"
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {lang === 'ne' ? 'सम्पर्क व्यक्तिको नाम' : 'Full Name'}
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {lang === 'ne' ? 'मोबाइल नम्बर' : 'Phone Number'}
                </label>
                <input
                  type="tel"
                  maxLength={24}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {lang === 'ne' ? 'सवारी नम्बर / लाइसेन्स / PAN' : 'Vehicle Plate / License / PAN'}
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={vehicleOrLicense}
                  onChange={(e) => setVehicleOrLicense(e.target.value)}
                  placeholder="e.g. BA 02-011 PA 4421 or PAN 601234567"
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                {lang === 'ne' ? 'अतिरिक्त विवरण' : 'Short Business Note'}
              </label>
              <textarea
                rows={3}
                maxLength={300}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Share your inventory size, daily route, or service specialty..."
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            {formMsg && (
              <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{formMsg}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white text-xs font-bold"
            >
              {submitting
                ? lang === 'ne'
                  ? 'पठाउँदै...'
                  : 'Submitting...'
                : lang === 'ne'
                  ? 'आवेदन पेश गर्नुहोस्'
                  : 'Submit Partner Application'}
            </button>
          </form>

          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h4 className="text-sm font-bold text-slate-900">
              {lang === 'ne' ? 'तपाईंका आवेदन स्थिति' : 'Submitted Applications'}
            </h4>
            {partnerApps.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                No onboarding applications submitted yet.
              </p>
            ) : (
              <div className="space-y-3">
                {partnerApps.map((app) => (
                  <div
                    key={app.id}
                    className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {app.businessName}
                      </p>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                          app.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : app.status === 'rejected'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {app.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600">
                      {app.role.replace('_', ' ')} · {app.region} · {app.phone}
                    </p>
                    <p className="text-[10px] text-slate-400">{app.timestamp}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
