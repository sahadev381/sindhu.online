import { FormEvent, useState } from 'react';
import {
  BarChart3,
  Bike,
  CheckCircle2,
  CreditCard,
  LayoutDashboard,
  Package,
  PlusCircle,
  Trash2,
  Users,
} from 'lucide-react';
import { ActivityEntry, MarketplaceListing, OrderStatus } from '../types/sindu';

interface AdminDashboardViewProps {
  isAdmin: boolean;
  isSignedIn: boolean;
  activities: ActivityEntry[];
  customListings: MarketplaceListing[];
  onSignIn: () => void;
  onUpdateOrderStatus: (orderId: string, nextStatus: OrderStatus) => Promise<void>;
  onCreateListing: (payload: Omit<MarketplaceListing, 'id' | 'createdBy' | 'status'>) => Promise<void>;
  onDeleteListing: (listingId: string) => Promise<void>;
}

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Ordered',
  'Confirmed',
  'Dispatched',
  'In Transit',
  'Scheduled',
  'Assigned',
  'Completed',
  'Cancelled',
];

export function AdminDashboardView({
  isAdmin,
  isSignedIn,
  activities,
  customListings,
  onSignIn,
  onUpdateOrderStatus,
  onCreateListing,
  onDeleteListing,
}: AdminDashboardViewProps) {
  const [section, setSection] = useState<'dashboard' | 'orders' | 'rides' | 'listings'>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  // New listing form state
  const [mod, setMod] = useState<'market' | 'rent' | 'stay' | 'services'>('market');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [location, setLocation] = useState('Melamchi Bazar, Sindhupalchok');
  const [category, setCategory] = useState('fresh');
  const [priceNpr, setPriceNpr] = useState('');
  const [specs, setSpecs] = useState('');
  const [formMsg, setFormMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const sessionOrdersCount = activities.filter(
    (a) => a.module === 'market' || a.module === 'agri'
  ).length;
  const sessionRevenueNpr = activities
    .filter((a) => a.module !== 'topup' && a.module !== 'green')
    .reduce((sum, a) => sum + a.amountNpr, 0);

  const totalUsers = 24850;
  const totalOrders = 15420 + sessionOrdersCount;
  const revenueLakhs = (12.5 + sessionRevenueNpr / 100000).toFixed(2);

  const filteredRows = activities.filter((row) => {
    const matchesSection =
      section === 'dashboard' ||
      (section === 'orders' && (row.module === 'market' || row.module === 'agri')) ||
      (section === 'rides' && row.module === 'ride');
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      row.title.toLowerCase().includes(q) ||
      row.refCode.toLowerCase().includes(q) ||
      row.paymentLabel.toLowerCase().includes(q) ||
      String(row.status).toLowerCase().includes(q);
    return matchesSection && matchesSearch;
  });

  const handleSubmitListing = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !location.trim()) {
      setFormMsg('Title and location are required.');
      return;
    }
    const parsedPrice = Number(priceNpr);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setFormMsg('Enter a valid non-negative NPR price.');
      return;
    }

    setSubmitting(true);
    setFormMsg('');
    try {
      const priceLabel =
        mod === 'stay'
          ? `Rs. ${parsedPrice.toLocaleString()} / night`
          : mod === 'services'
            ? `Rs. ${parsedPrice.toLocaleString()} visit fee`
            : `Rs. ${parsedPrice.toLocaleString()}`;

      await onCreateListing({
        module: mod,
        title: title.trim().slice(0, 120),
        subtitle: subtitle.trim().slice(0, 160) || 'Verified Local Listing',
        location: location.trim().slice(0, 120),
        priceLabel,
        priceNpr: parsedPrice,
        category: category.trim().slice(0, 40) || 'general',
        specs: specs.trim().slice(0, 200) || 'Direct verified partner',
      });

      setTitle('');
      setSubtitle('');
      setPriceNpr('');
      setSpecs('');
      setFormMsg('Listing published live to the SINDU ONLINE catalog.');
    } catch (err) {
      setFormMsg(err instanceof Error ? err.message : 'Unable to save listing.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      {/* Sidebar */}
      <aside className="lg:col-span-3 bg-[#0F2744] text-white p-5 space-y-6">
        <div>
          <p className="text-xs text-blue-300 font-medium">SINDU Operations Console</p>
          <h3 className="font-display text-lg font-bold mt-0.5">Admin Dashboard</h3>
          <p className="text-[11px] text-blue-200 mt-1">
            {isAdmin
              ? 'Verified Admin · Full Write Access'
              : isSignedIn
                ? 'Viewer Mode · Read Own Orders'
                : 'Sign in for Cloud Sync'}
          </p>
        </div>

        <nav className="space-y-1">
          {(
            [
              { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'orders', label: 'Orders & Status', icon: Package },
              { id: 'rides', label: 'Rides & Dispatch', icon: Bike },
              { id: 'listings', label: 'Publish Listings', icon: PlusCircle },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`w-full min-h-[42px] px-3.5 py-2 rounded-xl flex items-center gap-3 text-xs font-semibold transition-colors ${
                  active ? 'bg-orange-500 text-white' : 'text-blue-100 hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {!isSignedIn && (
          <button
            type="button"
            onClick={onSignIn}
            className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white text-[#0F2744] text-xs font-bold hover:bg-orange-50"
          >
            Sign in with Google
          </button>
        )}

        <div className="pt-4 border-t border-white/10 text-xs text-blue-200 space-y-1">
          <p className="font-semibold text-white">Published Listings</p>
          <p className="font-mono tabular-nums">{customListings.length} active catalog items</p>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <div className="lg:col-span-9 p-6 space-y-6 bg-slate-50/50">
        {section === 'listings' ? (
          <div className="space-y-6">
            <form
              onSubmit={handleSubmitListing}
              className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
            >
              <div>
                <h4 className="text-base font-bold text-slate-900">Publish New Ecosystem Listing</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Add Market products, Rent properties, Stay lodges, or Doorstep services directly
                  to {isAdmin ? 'Firestore' : 'your local preview'}.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Module</label>
                  <select
                    value={mod}
                    onChange={(e) => {
                      const next = e.target.value as 'market' | 'rent' | 'stay' | 'services';
                      setMod(next);
                      setCategory(
                        next === 'market'
                          ? 'fresh'
                          : next === 'rent'
                            ? 'house'
                            : next === 'stay'
                              ? 'resort'
                              : 'electrician'
                      );
                    }}
                    className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="market">SINDU Market (Product)</option>
                    <option value="rent">SINDU Rent (Property / Vehicle)</option>
                    <option value="stay">SINDU Stay (Hotel / Homestay)</option>
                    <option value="services">SINDU Services (Technician)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
                  <input
                    type="text"
                    maxLength={40}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. fresh, electronics, house, land"
                    className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Listing Title</label>
                  <input
                    type="text"
                    maxLength={120}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Helambu Apple Cider Box"
                    className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Price (NPR)</label>
                  <input
                    type="number"
                    min={0}
                    value={priceNpr}
                    onChange={(e) => setPriceNpr(e.target.value)}
                    placeholder="e.g. 1250"
                    className="w-full min-h-[42px] px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Location</label>
                  <input
                    type="text"
                    maxLength={120}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Specs / Highlights</label>
                  <input
                    type="text"
                    maxLength={200}
                    value={specs}
                    onChange={(e) => setSpecs(e.target.value)}
                    placeholder="e.g. 2 Bedrooms · Solar Backup · Parking"
                    className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Short Subtitle</label>
                <input
                  type="text"
                  maxLength={160}
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Optional merchant note or summary"
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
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
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white text-xs font-bold transition-colors"
              >
                {submitting ? 'Publishing...' : 'Publish Listing Now'}
              </button>
            </form>

            {/* Manage Existing Custom Listings */}
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900">Custom Published Listings</h4>
                <span className="text-xs font-mono text-slate-500">{customListings.length} total</span>
              </div>
              {customListings.length === 0 ? (
                <p className="p-6 text-xs text-slate-500 text-center">
                  No custom listings published yet. Use the form above to add live items to Market,
                  Rent, Stay, or Services.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {customListings.map((item) => (
                    <div key={item.id} className="px-4 py-3 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{item.title}</p>
                        <p className="text-xs text-slate-500 truncate">
                          {item.module.toUpperCase()} · {item.location} · {item.priceLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void onDeleteListing(item.id)}
                        aria-label={`Remove ${item.title}`}
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* KPI Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Total Users</span>
                  <Users className="w-4 h-4 text-slate-400" />
                </div>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-2xl font-extrabold font-mono tabular-nums text-slate-900">
                    {totalUsers.toLocaleString()}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700">+12%</span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Total Orders</span>
                  <Package className="w-4 h-4 text-slate-400" />
                </div>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-2xl font-extrabold font-mono tabular-nums text-slate-900">
                    {totalOrders.toLocaleString()}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700">+8%</span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Platform Revenue</span>
                  <BarChart3 className="w-4 h-4 text-slate-400" />
                </div>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-2xl font-extrabold font-mono tabular-nums text-slate-900">
                    Rs. {revenueLakhs}L
                  </span>
                  <span className="text-xs font-semibold text-emerald-700">+15%</span>
                </div>
              </div>
            </div>

            {section === 'dashboard' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-7 rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-slate-900">Business Growth (6 Months)</h4>
                    <span className="text-xs text-slate-500">Orders vs Rides</span>
                  </div>
                  <svg viewBox="0 0 320 110" className="w-full h-32" role="img" aria-label="Business growth chart">
                    <line x1="20" y1="90" x2="305" y2="90" stroke="#E2E8F0" strokeWidth="1" />
                    <line x1="20" y1="55" x2="305" y2="55" stroke="#F1F5F9" strokeWidth="1" />
                    <line x1="20" y1="20" x2="305" y2="20" stroke="#F1F5F9" strokeWidth="1" />
                    <path d="M 25 78 L 80 68 L 135 58 L 190 50 L 245 34 L 300 18" fill="none" stroke="#F97316" strokeWidth="2.8" strokeLinecap="round" />
                    <path d="M 25 84 L 80 75 L 135 72 L 190 60 L 245 48 L 300 32" fill="none" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                </div>

                <div className="md:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                  <h4 className="text-sm font-bold text-slate-900">Service Overview</h4>
                  <div className="flex items-center gap-5">
                    <svg viewBox="0 0 100 100" className="w-24 h-24 shrink-0" aria-label="Service overview donut">
                      <circle cx="50" cy="50" r="34" fill="none" stroke="#E2E8F0" strokeWidth="14" />
                      <circle cx="50" cy="50" r="34" fill="none" stroke="#2563EB" strokeWidth="14" strokeDasharray="90 214" strokeDashoffset="0" />
                      <circle cx="50" cy="50" r="34" fill="none" stroke="#F97316" strokeWidth="14" strokeDasharray="65 214" strokeDashoffset="-90" />
                      <circle cx="50" cy="50" r="34" fill="none" stroke="#16A34A" strokeWidth="14" strokeDasharray="40 214" strokeDashoffset="-155" />
                    </svg>
                    <div className="space-y-1.5 text-xs text-slate-600">
                      <p>Market · 42%</p>
                      <p>Ride · 30%</p>
                      <p>Rent & Stay · 19%</p>
                      <p>Others · 9%</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Order & Ride Status Management Table */}
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-slate-500" />
                  <h4 className="text-sm font-bold text-slate-900">Orders & Booking Actions</h4>
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter ref, status, or rail..."
                  className="min-h-[36px] px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg sm:w-56"
                />
              </div>

              {filteredRows.length === 0 ? (
                <p className="p-6 text-xs text-slate-500 text-center">No matching transactions found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-2.5 font-medium">Reference</th>
                        <th className="px-4 py-2.5 font-medium">Activity</th>
                        <th className="px-4 py-2.5 font-medium">Rail</th>
                        <th className="px-4 py-2.5 font-medium">Status Action</th>
                        <th className="px-4 py-2.5 font-medium text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredRows.slice(0, 12).map((row) => (
                        <tr key={row.id} className="hover:bg-slate-50">
                          <td className="px-4 py-2.5 font-mono text-slate-600">{row.refCode}</td>
                          <td className="px-4 py-2.5 font-medium text-slate-900">{row.title}</td>
                          <td className="px-4 py-2.5 text-slate-600">{row.paymentLabel}</td>
                          <td className="px-4 py-2.5">
                            <select
                              aria-label={`Update status for ${row.refCode}`}
                              value={ORDER_STATUSES.includes(row.status as OrderStatus) ? row.status : 'Pending'}
                              onChange={(e) =>
                                void onUpdateOrderStatus(row.id, e.target.value as OrderStatus)
                              }
                              className="min-h-[32px] px-2.5 py-1 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-2.5 font-mono tabular-nums text-right font-semibold text-slate-900">
                            {row.amountNpr > 0 ? `Rs. ${row.amountNpr.toLocaleString()}` : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
