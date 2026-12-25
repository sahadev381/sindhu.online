import { FormEvent, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  BarChart3,
  Bike,
  Boxes,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  Compass,
  CreditCard,
  Download,
  FileText,
  Hotel,
  Layers,
  LayoutDashboard,
  Leaf,
  Megaphone,
  Package,
  PauseCircle,
  Pencil,
  PlayCircle,
  PlusCircle,
  ShoppingBag,
  Sprout,
  Trash2,
  Users,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import {
  AGRI_ITEMS,
  DOORSTEP_SERVICES,
  EXPLORE_DESTINATIONS,
  MARKET_PRODUCTS,
  RENT_LISTINGS,
  ROUTE_LOCATIONS,
  SINDU_ECOSYSTEM_TILES,
  STAY_PROPERTIES,
} from '../data/sinduData';
import {
  ActiveSinduRide,
  ActivityEntry,
  BroadcastNotice,
  InvoiceRecord,
  Language,
  MarketplaceListing,
  OrderStatus,
  PartnerApplication,
  PayoutRequest,
  SinduModule,
} from '../types/sindu';
import { formatAdAndBs } from '../utils/bsDate';

interface PlatformErpViewProps {
  lang: Language;
  isAdmin: boolean;
  isSignedIn: boolean;
  walletBalance: number;
  activeRide: ActiveSinduRide | null;
  activities: ActivityEntry[];
  customListings: MarketplaceListing[];
  stockById: Record<string, number>;
  invoices: InvoiceRecord[];
  partnerApps: PartnerApplication[];
  payoutRequests: PayoutRequest[];
  onSignIn: () => void;
  onNavigateVertical: (mod: SinduModule) => void;
  onUpdateOrderStatus: (orderId: string, nextStatus: OrderStatus) => Promise<void>;
  onCreateListing: (
    payload: Omit<MarketplaceListing, 'id' | 'createdBy' | 'status'>
  ) => Promise<void>;
  onUpdateListing: (
    listingId: string,
    patch: Partial<
      Pick<
        MarketplaceListing,
        | 'title'
        | 'subtitle'
        | 'location'
        | 'priceLabel'
        | 'priceNpr'
        | 'category'
        | 'specs'
        | 'stockQty'
        | 'lowStockThreshold'
        | 'status'
      >
    >
  ) => Promise<void>;
  onAdjustStock: (id: string, nextQty: number) => void;
  onDeleteListing: (listingId: string) => Promise<void>;
  onReviewPartnerApp: (
    appId: string,
    status: PartnerApplication['status'],
    note?: string
  ) => Promise<void>;
  onUpdatePayoutStatus: (
    reqId: string,
    status: PayoutRequest['status'],
    referenceNote: string
  ) => Promise<void>;
  onOpenInvoiceForOrder: (order: ActivityEntry) => void;
  onOpenPackingSlip: (order: ActivityEntry) => void;
  onOpenExistingInvoice: (invoice: InvoiceRecord) => void;
  broadcasts?: BroadcastNotice[];
  onPublishBroadcast?: (
    payload: Omit<BroadcastNotice, 'id' | 'authorName' | 'active' | 'timestamp'>
  ) => Promise<void>;
  onDeleteBroadcast?: (id: string) => Promise<void>;
}

type ErpSection =
  | 'overview'
  | 'verticals'
  | 'orders'
  | 'inventory'
  | 'invoices'
  | 'finance'
  | 'workforce'
  | 'crm';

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

const VERTICAL_ICONS: Record<string, typeof ShoppingBag> = {
  market: ShoppingBag,
  ride: Bike,
  rent: Building2,
  stay: Hotel,
  green: Leaf,
  agri: Sprout,
  explore: Compass,
  services: Wrench,
};

const PLATFORM_PARTNERS = [
  {
    id: 'drv-1',
    name: 'Rajesh Thapa',
    role: 'Ride Captain (Bike / Car)',
    vertical: 'ride',
    hub: 'Melamchi ↔ Kathmandu',
    rating: '4.9',
    status: 'Online',
  },
  {
    id: 'drv-2',
    name: 'Bikram Tamang',
    role: '4WD Hill SUV Pilot',
    vertical: 'ride',
    hub: 'Chautara ↔ Tatopani',
    rating: '4.8',
    status: 'On Route',
  },
  {
    id: 'tech-1',
    name: 'Suresh Shrestha',
    role: 'Certified Electrician',
    vertical: 'services',
    hub: 'Melamchi Bazar',
    rating: '4.9',
    status: 'Available',
  },
  {
    id: 'host-1',
    name: 'Green Valley Resort Desk',
    role: 'Hospitality Partner',
    vertical: 'stay',
    hub: 'Sindhupalchok Ridge',
    rating: '4.8',
    status: 'Open',
  },
];

const BASE_VERTICAL_METRICS: Record<
  Exclude<SinduModule, 'wallet' | 'admin' | 'partners' | 'community'>,
  { baselineOrders: number; baselineRevenueNpr: number; activeUnits: number; unitLabel: string }
> = {
  market: { baselineOrders: 6420, baselineRevenueNpr: 485000, activeUnits: MARKET_PRODUCTS.length, unitLabel: 'SKUs' },
  ride: { baselineOrders: 4180, baselineRevenueNpr: 312000, activeUnits: ROUTE_LOCATIONS.length, unitLabel: 'Hubs' },
  rent: { baselineOrders: 640, baselineRevenueNpr: 125000, activeUnits: RENT_LISTINGS.length, unitLabel: 'Assets' },
  stay: { baselineOrders: 1290, baselineRevenueNpr: 215000, activeUnits: STAY_PROPERTIES.length, unitLabel: 'Lodges' },
  green: { baselineOrders: 510, baselineRevenueNpr: 25500, activeUnits: 4, unitLabel: 'Drop Hubs' },
  agri: { baselineOrders: 880, baselineRevenueNpr: 42000, activeUnits: AGRI_ITEMS.length, unitLabel: 'Inputs' },
  explore: { baselineOrders: 430, baselineRevenueNpr: 19500, activeUnits: EXPLORE_DESTINATIONS.length, unitLabel: 'Trails' },
  services: { baselineOrders: 1070, baselineRevenueNpr: 78000, activeUnits: DOORSTEP_SERVICES.length, unitLabel: 'Trades' },
};

export function PlatformErpView({
  lang,
  isAdmin,
  isSignedIn,
  walletBalance,
  activeRide,
  activities,
  customListings,
  stockById,
  invoices,
  partnerApps,
  payoutRequests,
  onSignIn,
  onNavigateVertical,
  onUpdateOrderStatus,
  onCreateListing,
  onUpdateListing,
  onAdjustStock,
  onDeleteListing,
  onReviewPartnerApp,
  onUpdatePayoutStatus,
  onOpenInvoiceForOrder,
  onOpenPackingSlip,
  onOpenExistingInvoice,
  broadcasts = [],
  onPublishBroadcast,
  onDeleteBroadcast,
}: PlatformErpViewProps) {
  const [section, setSection] = useState<ErpSection>('overview');
  const [crmSearch, setCrmSearch] = useState('');
  const [bcastTitle, setBcastTitle] = useState('');
  const [bcastMessage, setBcastMessage] = useState('');
  const [bcastSeverity, setBcastSeverity] = useState<BroadcastNotice['severity']>('info');
  const [bcastTarget, setBcastTarget] = useState('all');
  const [bcastMsg, setBcastMsg] = useState('');
  const [bcastSubmitting, setBcastSubmitting] = useState(false);
  const [orderSearch, setOrderSearch] = useState('');
  const [verticalFilter, setVerticalFilter] = useState<string>('all');
  const [railFilter, setRailFilter] = useState<string>('all');
  const [inventoryFilter, setInventoryFilter] = useState<string>('all');
  const [payoutRefs, setPayoutRefs] = useState<Record<string, string>>({});

  // Inline listing editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editStock, setEditStock] = useState('10');
  const [editThresh, setEditThresh] = useState('5');

  // New catalog listing form
  const [mod, setMod] = useState<'market' | 'rent' | 'stay' | 'services'>('market');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [location, setLocation] = useState('Melamchi Bazar, Sindhupalchok');
  const [category, setCategory] = useState('fresh');
  const [priceNpr, setPriceNpr] = useState('');
  const [stockQty, setStockQty] = useState('20');
  const [lowStockThreshold, setLowStockThreshold] = useState('5');
  const [specs, setSpecs] = useState('');
  const [formMsg, setFormMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const verticalSummary = useMemo(() => {
    return SINDU_ECOSYSTEM_TILES.map((tile) => {
      const modId = tile.id as Exclude<SinduModule, 'wallet' | 'admin' | 'partners' | 'community'>;
      const base = BASE_VERTICAL_METRICS[modId];
      const liveRows = activities.filter((a) => a.module === modId);
      const liveRev = liveRows.reduce((s, r) => s + r.amountNpr, 0);
      const activeCustomCount = customListings.filter(
        (l) => l.module === modId && l.status === 'active'
      ).length;
      const pendingCount = liveRows.filter((r) =>
        ['Pending', 'Ordered', 'Scheduled', 'Assigned', 'Dispatched', 'In Transit'].includes(
          String(r.status)
        )
      ).length;

      return {
        ...tile,
        totalOrders: base.baselineOrders + liveRows.length,
        pendingCount,
        revenueNpr: base.baselineRevenueNpr + liveRev,
        catalogUnits: base.activeUnits + activeCustomCount,
        unitLabel: base.unitLabel,
      };
    });
  }, [activities, customListings]);

  const totalPlatformOrders = verticalSummary.reduce((sum, v) => sum + v.totalOrders, 0);
  const totalPlatformRevenue = verticalSummary.reduce((sum, v) => sum + v.revenueNpr, 0);
  const totalPendingOps = verticalSummary.reduce((sum, v) => sum + v.pendingCount, 0);
  const pendingAppsCount = partnerApps.filter((p) => p.status === 'pending').length;

  const builtInInventory = useMemo(
    () => [
      ...MARKET_PRODUCTS.map((p) => ({
        id: p.id,
        module: 'market',
        title: p.name,
        location: p.vendor,
        category: p.category,
        priceNpr: p.priceNpr,
        priceLabel: `Rs. ${p.priceNpr.toLocaleString()}`,
        stock: stockById[p.id] ?? p.stockQty ?? 15,
        thresh: p.lowStockThreshold ?? 5,
        status: 'active' as const,
        isCustom: false,
      })),
      ...RENT_LISTINGS.map((r) => ({
        id: r.id,
        module: 'rent',
        title: r.title,
        location: r.location,
        category: r.category,
        priceNpr: 0,
        priceLabel: r.priceLabel,
        stock: stockById[r.id] ?? 1,
        thresh: 0,
        status: 'active' as const,
        isCustom: false,
      })),
      ...STAY_PROPERTIES.map((s) => ({
        id: s.id,
        module: 'stay',
        title: s.name,
        location: s.location,
        category: 'stay',
        priceNpr: s.pricePerNightNpr,
        priceLabel: `Rs. ${s.pricePerNightNpr.toLocaleString()} / night`,
        stock: stockById[s.id] ?? 6,
        thresh: 2,
        status: 'active' as const,
        isCustom: false,
      })),
      ...AGRI_ITEMS.map((a) => ({
        id: a.id,
        module: 'agri',
        title: a.title,
        location: 'Sindhupalchok Agro Hub',
        category: a.type.toLowerCase(),
        priceNpr: a.priceNpr,
        priceLabel: `Rs. ${a.priceNpr.toLocaleString()}`,
        stock: stockById[a.id] ?? 25,
        thresh: 5,
        status: 'active' as const,
        isCustom: false,
      })),
      ...DOORSTEP_SERVICES.map((d) => ({
        id: d.id,
        module: 'services',
        title: d.name,
        location: 'Doorstep Dispatch',
        category: 'service',
        priceNpr: 350,
        priceLabel: d.rateLabel,
        stock: stockById[d.id] ?? 8,
        thresh: 2,
        status: 'active' as const,
        isCustom: false,
      })),
    ],
    [stockById]
  );

  const allInventory = useMemo(() => {
    const customMapped = customListings.map((l) => ({
      id: l.id,
      module: l.module,
      title: l.title,
      location: l.location,
      category: l.category,
      priceNpr: l.priceNpr,
      priceLabel: l.priceLabel,
      stock: stockById[l.id] ?? l.stockQty ?? 15,
      thresh: l.lowStockThreshold ?? 5,
      status: l.status,
      isCustom: true,
    }));
    return [...customMapped, ...builtInInventory];
  }, [customListings, builtInInventory, stockById]);

  const lowStockCount = allInventory.filter((i) => i.thresh > 0 && i.stock <= i.thresh).length;

  const visibleInventory =
    inventoryFilter === 'all'
      ? allInventory
      : inventoryFilter === 'low'
        ? allInventory.filter((i) => i.thresh > 0 && i.stock <= i.thresh)
        : allInventory.filter((item) => item.module === inventoryFilter);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return activities.filter((row) => {
      const matchVert = verticalFilter === 'all' || row.module === verticalFilter;
      const matchRail =
        railFilter === 'all' || row.paymentLabel.toLowerCase().includes(railFilter.toLowerCase());
      const matchQ =
        !q ||
        row.title.toLowerCase().includes(q) ||
        row.refCode.toLowerCase().includes(q) ||
        (row.customerName || '').toLowerCase().includes(q) ||
        String(row.status).toLowerCase().includes(q);
      return matchVert && matchRail && matchQ;
    });
  }, [activities, orderSearch, verticalFilter, railFilter]);

  const paymentBreakdown = useMemo(() => {
    const buckets: Record<string, { label: string; count: number; totalNpr: number }> = {
      wallet: { label: 'SINDU Wallet', count: 0, totalNpr: 0 },
      esewa: { label: 'eSewa', count: 0, totalNpr: 0 },
      khalti: { label: 'Khalti', count: 0, totalNpr: 0 },
      fonepay: { label: 'FonePay', count: 0, totalNpr: 0 },
      other: { label: 'Card / COD / Other', count: 0, totalNpr: 0 },
    };

    activities.forEach((row) => {
      const label = row.paymentLabel.toLowerCase();
      if (label.includes('wallet')) {
        buckets.wallet.count += 1;
        buckets.wallet.totalNpr += row.amountNpr;
      } else if (label.includes('esewa')) {
        buckets.esewa.count += 1;
        buckets.esewa.totalNpr += row.amountNpr;
      } else if (label.includes('khalti')) {
        buckets.khalti.count += 1;
        buckets.khalti.totalNpr += row.amountNpr;
      } else if (label.includes('fonepay')) {
        buckets.fonepay.count += 1;
        buckets.fonepay.totalNpr += row.amountNpr;
      } else {
        buckets.other.count += 1;
        buckets.other.totalNpr += row.amountNpr;
      }
    });

    return Object.values(buckets);
  }, [activities]);

  const grossSessionVolume = activities
    .filter((a) => a.module !== 'topup' && a.module !== 'green')
    .reduce((sum, a) => sum + a.amountNpr, 0);
  const platformFeeNpr = Math.round(grossSessionVolume * 0.08);
  const netMerchantPayoutNpr = grossSessionVolume - platformFeeNpr;

  const startInlineEdit = (item: (typeof allInventory)[number]) => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditPrice(String(item.priceNpr));
    setEditLocation(item.location);
    setEditStock(String(item.stock));
    setEditThresh(String(item.thresh));
  };

  const saveInlineEdit = async (item: (typeof allInventory)[number]) => {
    const nextPrice = Math.max(0, Number(editPrice) || 0);
    const nextStock = Math.max(0, Math.round(Number(editStock) || 0));
    const nextThresh = Math.max(0, Math.round(Number(editThresh) || 0));

    onAdjustStock(item.id, nextStock);

    if (item.isCustom) {
      const priceLabel =
        item.module === 'stay'
          ? `Rs. ${nextPrice.toLocaleString()} / night`
          : item.module === 'services'
            ? `Rs. ${nextPrice.toLocaleString()} visit fee`
            : `Rs. ${nextPrice.toLocaleString()}`;
      await onUpdateListing(item.id, {
        title: editTitle.trim().slice(0, 120) || item.title,
        location: editLocation.trim().slice(0, 120) || item.location,
        priceNpr: nextPrice,
        priceLabel,
        stockQty: nextStock,
        lowStockThreshold: nextThresh,
      });
    }
    setEditingId(null);
  };

  const handleExportCsv = () => {
    const headers = ['RefCode', 'Module', 'Title', 'Customer', 'PaymentRail', 'Status', 'AmountNPR', 'Timestamp'];
    const lines = filteredOrders.map((row) =>
      [
        row.refCode,
        row.module,
        `"${row.title.replace(/"/g, '""')}"`,
        `"${(row.customerName || 'Guest').replace(/"/g, '""')}"`,
        `"${row.paymentLabel.replace(/"/g, '""')}"`,
        row.status,
        row.amountNpr,
        `"${row.timestamp.replace(/"/g, '""')}"`,
      ].join(',')
    );
    const csv = [headers.join(','), ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sindu-online-erp-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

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
        stockQty: Math.max(0, Number(stockQty) || 0),
        lowStockThreshold: Math.max(0, Number(lowStockThreshold) || 0),
      });

      setTitle('');
      setSubtitle('');
      setPriceNpr('');
      setSpecs('');
      setFormMsg(
        isAdmin
          ? 'Listing published live to Firestore with stock tracking.'
          : 'Listing added to local preview and visible on its vertical page.'
      );
    } catch (err) {
      setFormMsg(err instanceof Error ? err.message : 'Unable to save listing.');
    } finally {
      setSubmitting(false);
    }
  };

  const navItems: { id: ErpSection; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { id: 'overview', label: lang === 'ne' ? 'ERP सारांश' : 'Executive Overview', icon: LayoutDashboard },
    { id: 'verticals', label: lang === 'ne' ? 'सबै ८ भर्टिकल' : 'Verticals Hub (8)', icon: Layers },
    { id: 'orders', label: lang === 'ne' ? 'अर्डर र डिस्प्याच' : 'Orders & Dispatch', icon: Package },
    {
      id: 'inventory',
      label: lang === 'ne' ? 'स्टक र क्याटलग' : 'Inventory & Editor',
      icon: Boxes,
      badge: lowStockCount > 0 ? lowStockCount : undefined,
    },
    { id: 'invoices', label: lang === 'ne' ? 'भ्याट बिल र रसिद' : 'VAT Invoices', icon: FileText },
    { id: 'finance', label: lang === 'ne' ? 'फाइनान्स र लेजर' : 'Finance & Settlement', icon: CreditCard },
    {
      id: 'workforce',
      label: lang === 'ne' ? 'पार्टनर र स्वीकृति' : 'Partners & Approvals',
      icon: Users,
      badge: pendingAppsCount > 0 ? pendingAppsCount : undefined,
    },
    {
      id: 'crm',
      label: lang === 'ne' ? 'ग्राहक CRM र सूचना' : 'CRM & Broadcasts',
      icon: Megaphone,
      badge: broadcasts.length > 0 ? broadcasts.length : undefined,
    },
  ];

  const maxRev = Math.max(...verticalSummary.map((v) => v.revenueNpr), 1);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      {/* ERP Dark Navy Sidebar */}
      <aside className="lg:col-span-3 bg-[#0F2744] text-white p-5 space-y-6">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-orange-300 font-bold">
            SINDU ONLINE ERP
          </p>
          <h3 className="font-display text-lg font-extrabold mt-0.5">
            {lang === 'ne' ? 'प्लेटफर्म सञ्चालन प्रणाली' : 'Cross-Vertical ERP'}
          </h3>
          <p className="text-[11px] text-blue-200 mt-1">
            {isAdmin
              ? 'Verified Admin · Full Firestore Write'
              : isSignedIn
                ? 'Signed In · Own Orders + Preview ERP'
                : 'Guest Preview · Sign in for Cloud Sync'}
          </p>
          <p className="text-[10px] text-blue-200/80 inline-flex items-center gap-1 mt-1.5">
            <CalendarDays className="w-3 h-3 text-orange-300" />
            {formatAdAndBs(new Date(), lang)}
          </p>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`w-full min-h-[42px] px-3.5 py-2 rounded-xl flex items-center justify-between gap-2 text-xs font-semibold transition-colors ${
                  active ? 'bg-orange-500 text-white' : 'text-blue-100 hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-bold flex items-center justify-center ${
                      active ? 'bg-white text-orange-600' : 'bg-amber-400 text-[#0F2744]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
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

        <div className="pt-4 border-t border-white/10 space-y-2 text-xs">
          <div className="flex items-center justify-between text-blue-200">
            <span>Wallet Pool</span>
            <span className="font-mono font-bold text-white">
              Rs. {walletBalance.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between text-blue-200">
            <span>Low-Stock Alerts</span>
            <span className="font-mono font-bold text-amber-300">{lowStockCount}</span>
          </div>
          <div className="flex items-center justify-between text-blue-200">
            <span>Pending Partners</span>
            <span className="font-mono font-bold text-emerald-300">{pendingAppsCount}</span>
          </div>
        </div>
      </aside>

      {/* Main ERP Workspace */}
      <div className="lg:col-span-9 p-6 space-y-6 bg-slate-50/50">
        {section === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Platform GMV</span>
                  <BarChart3 className="w-4 h-4 text-orange-500" />
                </div>
                <p className="text-2xl font-extrabold font-mono tabular-nums text-[#0F2744] mt-2">
                  Rs. {(totalPlatformRevenue / 100000).toFixed(2)}L
                </p>
                <p className="text-[11px] font-semibold text-emerald-700 mt-0.5">
                  Across all 8 verticals
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Total Orders & Trips</span>
                  <Package className="w-4 h-4 text-sky-600" />
                </div>
                <p className="text-2xl font-extrabold font-mono tabular-nums text-[#0F2744] mt-2">
                  {totalPlatformOrders.toLocaleString()}
                </p>
                <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                  {totalPendingOps + (activeRide ? 1 : 0)} open workflows
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Low-Stock Alerts</span>
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                </div>
                <p className="text-2xl font-extrabold font-mono tabular-nums text-amber-600 mt-2">
                  {lowStockCount}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setInventoryFilter('low');
                    setSection('inventory');
                  }}
                  className="text-[11px] font-bold text-orange-600 hover:underline mt-0.5"
                >
                  Restock in Inventory →
                </button>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Partner Requests</span>
                  <Users className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-2xl font-extrabold font-mono tabular-nums text-[#0F2744] mt-2">
                  {pendingAppsCount}
                </p>
                <button
                  type="button"
                  onClick={() => setSection('workforce')}
                  className="text-[11px] font-bold text-orange-600 hover:underline mt-0.5"
                >
                  Review Queue →
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Revenue Contribution by Vertical
                  </h4>
                  <p className="text-xs text-slate-500">
                    Click any vertical bar to jump straight into that vertical&apos;s page
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateVertical('partners')}
                  className="text-xs font-bold text-orange-600 hover:underline inline-flex items-center gap-1"
                >
                  Open Partner Portals <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-3">
                {verticalSummary.map((v) => {
                  const pct = Math.max(4, Math.round((v.revenueNpr / maxRev) * 100));
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => onNavigateVertical(v.id)}
                      className="w-full text-left group"
                    >
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-semibold text-slate-800 group-hover:text-orange-600">
                          {lang === 'ne' ? v.nepaliTitle : v.title}
                        </span>
                        <span className="font-mono tabular-nums text-slate-600">
                          Rs. {v.revenueNpr.toLocaleString()} · {v.totalOrders.toLocaleString()}{' '}
                          ops
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#0F2744] group-hover:bg-orange-500 transition-colors"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {section === 'verticals' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {verticalSummary.map((v) => {
              const Icon = VERTICAL_ICONS[v.id] || ShoppingBag;
              return (
                <div
                  key={v.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-10 h-10 rounded-xl ${v.bgTint} flex items-center justify-center shrink-0`}
                      >
                        <Icon className={`w-5 h-5 ${v.accentColor}`} />
                      </span>
                      <div>
                        <h5 className="text-sm font-bold text-slate-900">
                          {lang === 'ne' ? v.nepaliTitle : v.title}
                        </h5>
                        <p className="text-xs text-slate-500">
                          {lang === 'ne' ? v.nepaliSubtitle : v.subtitle}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                      {v.statusText}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs bg-slate-50 rounded-xl p-3">
                    <div>
                      <p className="text-slate-500">Orders</p>
                      <p className="font-mono font-bold text-slate-900">
                        {v.totalOrders.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Revenue</p>
                      <p className="font-mono font-bold text-slate-900">
                        Rs. {Math.round(v.revenueNpr / 1000)}k
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">{v.unitLabel}</p>
                      <p className="font-mono font-bold text-slate-900">{v.catalogUnits}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigateVertical(v.id)}
                      className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-[#0F2744] hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                    >
                      <span>Open Vertical</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVerticalFilter(v.id);
                        setSection('orders');
                      }}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
                    >
                      Filter Orders
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {section === 'orders' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter by vertical"
                  value={verticalFilter}
                  onChange={(e) => setVerticalFilter(e.target.value)}
                  className="min-h-[36px] px-3 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option value="all">All Verticals</option>
                  <option value="market">Market</option>
                  <option value="ride">Ride</option>
                  <option value="rent">Rent</option>
                  <option value="stay">Stay</option>
                  <option value="green">Green</option>
                  <option value="agri">Agri</option>
                  <option value="explore">Explore</option>
                  <option value="services">Services</option>
                  <option value="topup">Wallet Top-Up</option>
                </select>

                <select
                  aria-label="Filter by payment rail"
                  value={railFilter}
                  onChange={(e) => setRailFilter(e.target.value)}
                  className="min-h-[36px] px-3 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option value="all">All Rails</option>
                  <option value="wallet">Wallet</option>
                  <option value="esewa">eSewa</option>
                  <option value="khalti">Khalti</option>
                  <option value="fonepay">FonePay</option>
                  <option value="card">Card</option>
                </select>

                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search ref, title..."
                  className="min-h-[36px] px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg sm:w-48"
                />
              </div>

              <button
                type="button"
                onClick={handleExportCsv}
                className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-[#0F2744] hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              {filteredOrders.length === 0 ? (
                <p className="p-8 text-xs text-slate-500 text-center">
                  No ERP orders match the selected filters.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-2.5 font-medium">Ref</th>
                        <th className="px-4 py-2.5 font-medium">Activity</th>
                        <th className="px-4 py-2.5 font-medium">Status</th>
                        <th className="px-4 py-2.5 font-medium text-right">Amount</th>
                        <th className="px-4 py-2.5 font-medium text-right">VAT Bill</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredOrders.map((row) => (
                        <tr key={row.id} className="hover:bg-slate-50">
                          <td className="px-4 py-2.5 font-mono text-slate-600">{row.refCode}</td>
                          <td className="px-4 py-2.5 font-medium text-slate-900">
                            <p>{row.title}</p>
                            <p className="text-[11px] text-slate-500 uppercase">
                              {row.module} · {row.paymentLabel}
                            </p>
                          </td>
                          <td className="px-4 py-2.5">
                            <select
                              aria-label={`Update status for ${row.refCode}`}
                              value={
                                ORDER_STATUSES.includes(row.status as OrderStatus)
                                  ? row.status
                                  : 'Pending'
                              }
                              onChange={(e) =>
                                void onUpdateOrderStatus(row.id, e.target.value as OrderStatus)
                              }
                              className="min-h-[32px] px-2 py-1 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg"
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
                          <td className="px-4 py-2.5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => onOpenPackingSlip(row)}
                                title={lang === 'ne' ? 'प्याकिङ स्लिप' : 'Packing Slip'}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 hover:bg-[#0F2744] hover:text-white text-[11px] font-bold transition-colors"
                              >
                                <Package className="w-3 h-3" />
                                <span>Slip</span>
                              </button>
                              {row.amountNpr > 0 && (
                                <button
                                  type="button"
                                  onClick={() => onOpenInvoiceForOrder(row)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-orange-500 hover:text-white text-[11px] font-bold transition-colors"
                                >
                                  <FileText className="w-3 h-3" />
                                  <span>Invoice</span>
                                </button>
                              )}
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

        {section === 'inventory' && (
          <div className="space-y-6">
            <form
              onSubmit={handleSubmitListing}
              className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
            >
              <div className="flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-orange-500" />
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Publish New Cross-Vertical Listing / SKU
                  </h4>
                  <p className="text-xs text-slate-500">
                    Includes live stock quantity and low-stock alert threshold.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Vertical</label>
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
                    className="w-full min-h-[40px] px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="market">SINDU Market</option>
                    <option value="rent">SINDU Rent</option>
                    <option value="stay">SINDU Stay</option>
                    <option value="services">SINDU Services</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Price (NPR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={priceNpr}
                    onChange={(e) => setPriceNpr(e.target.value)}
                    placeholder="1250"
                    className="w-full min-h-[40px] px-3 py-1.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Stock Qty
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={stockQty}
                    onChange={(e) => setStockQty(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-1.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Low-Stock Alert
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={lowStockThreshold}
                    onChange={(e) => setLowStockThreshold(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-1.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Listing Title
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Helambu Organic Apple Cider"
                    className="w-full min-h-[40px] px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
                  <input
                    type="text"
                    maxLength={40}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Location</label>
                  <input
                    type="text"
                    maxLength={120}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Specs / Highlights
                  </label>
                  <input
                    type="text"
                    maxLength={200}
                    value={specs}
                    onChange={(e) => setSpecs(e.target.value)}
                    placeholder="Specs, delivery notes, or warranty"
                    className="w-full min-h-[40px] px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1">Subtitle</label>
                  <input
                    type="text"
                    maxLength={160}
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="Optional merchant note"
                    className="w-full min-h-[40px] px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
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
                className="min-h-[42px] px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white text-xs font-bold"
              >
                {submitting ? 'Publishing...' : 'Publish to Inventory'}
              </button>
            </form>

            {/* Master Catalog with Inline Editor */}
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <h4 className="text-sm font-bold text-slate-900">
                  Master Catalog & Inline Editor ({visibleInventory.length})
                </h4>
                <select
                  aria-label="Filter inventory"
                  value={inventoryFilter}
                  onChange={(e) => setInventoryFilter(e.target.value)}
                  className="min-h-[34px] px-3 py-1 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option value="all">All Items</option>
                  <option value="low">Low Stock Only ({lowStockCount})</option>
                  <option value="market">Market</option>
                  <option value="rent">Rent</option>
                  <option value="stay">Stay</option>
                  <option value="agri">Agri</option>
                  <option value="services">Services</option>
                </select>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">Item / Location</th>
                      <th className="px-4 py-2.5 font-medium">Vertical</th>
                      <th className="px-4 py-2.5 font-medium">Price</th>
                      <th className="px-4 py-2.5 font-medium">Stock</th>
                      <th className="px-4 py-2.5 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {visibleInventory.map((item) => {
                      const isEditing = editingId === item.id;
                      const isLow = item.thresh > 0 && item.stock <= item.thresh;
                      return (
                        <tr key={item.id} className={isLow && !isEditing ? 'bg-amber-50/40' : 'hover:bg-slate-50'}>
                          <td className="px-4 py-2.5">
                            {isEditing ? (
                              <div className="space-y-1">
                                <input
                                  type="text"
                                  value={editTitle}
                                  onChange={(e) => setEditTitle(e.target.value)}
                                  className="w-full px-2 py-1 text-xs bg-white border border-slate-300 rounded-lg"
                                />
                                <input
                                  type="text"
                                  value={editLocation}
                                  onChange={(e) => setEditLocation(e.target.value)}
                                  className="w-full px-2 py-1 text-[11px] bg-white border border-slate-300 rounded-lg"
                                />
                              </div>
                            ) : (
                              <>
                                <p className="font-semibold text-slate-900">
                                  {item.title}
                                  {item.isCustom && (
                                    <span className="ml-1.5 text-[10px] font-bold text-orange-700 bg-orange-50 px-1.5 py-0.5 rounded">
                                      Custom
                                    </span>
                                  )}
                                </p>
                                <p className="text-[11px] text-slate-500">{item.location}</p>
                              </>
                            )}
                          </td>
                          <td className="px-4 py-2.5 uppercase text-[11px] font-semibold text-slate-600">
                            {item.module}
                          </td>
                          <td className="px-4 py-2.5 font-mono font-semibold text-slate-900">
                            {isEditing ? (
                              <input
                                type="number"
                                min={0}
                                value={editPrice}
                                onChange={(e) => setEditPrice(e.target.value)}
                                className="w-24 px-2 py-1 text-xs bg-white border border-slate-300 rounded-lg"
                              />
                            ) : (
                              item.priceLabel
                            )}
                          </td>
                          <td className="px-4 py-2.5">
                            {isEditing ? (
                              <div className="flex items-center gap-1">
                                <input
                                  type="number"
                                  min={0}
                                  value={editStock}
                                  onChange={(e) => setEditStock(e.target.value)}
                                  title="Stock Qty"
                                  className="w-16 px-2 py-1 text-xs font-mono bg-white border border-slate-300 rounded-lg"
                                />
                                <input
                                  type="number"
                                  min={0}
                                  value={editThresh}
                                  onChange={(e) => setEditThresh(e.target.value)}
                                  title="Low Stock Threshold"
                                  className="w-14 px-2 py-1 text-xs font-mono bg-white border border-slate-300 rounded-lg"
                                />
                              </div>
                            ) : (
                              <span
                                className={`text-[11px] font-bold font-mono px-2 py-0.5 rounded-md ${
                                  item.stock <= 0
                                    ? 'bg-rose-100 text-rose-700'
                                    : isLow
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-emerald-50 text-emerald-700'
                                }`}
                              >
                                {item.stock} {isLow ? '(Low)' : ''}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-right whitespace-nowrap">
                            {isEditing ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => void saveInlineEdit(item)}
                                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-emerald-600 text-white hover:bg-emerald-700"
                                  title="Save changes"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingId(null)}
                                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-slate-200 text-slate-700"
                                  title="Cancel"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => startInlineEdit(item)}
                                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                                  title="Inline edit listing & stock"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                {item.isCustom && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void onUpdateListing(item.id, {
                                          status: item.status === 'active' ? 'paused' : 'active',
                                        })
                                      }
                                      title={item.status === 'active' ? 'Pause' : 'Activate'}
                                      className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:bg-slate-100"
                                    >
                                      {item.status === 'active' ? (
                                        <PauseCircle className="w-4 h-4" />
                                      ) : (
                                        <PlayCircle className="w-4 h-4" />
                                      )}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => void onDeleteListing(item.id)}
                                      title="Delete listing"
                                      className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </>
                                )}
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {section === 'invoices' && (() => {
          const escCsv = (val: string | number) => {
            const s = String(val ?? '');
            const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
            return `"${safe.replace(/"/g, '""')}"`;
          };

          const downloadCsv = (filename: string, headers: string[], rows: (string | number)[][]) => {
            const csv = [
              headers.map(escCsv).join(','),
              ...rows.map((r) => r.map(escCsv).join(',')),
            ].join('\n');
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
          };

          const monthlyBuckets = Object.values(
            invoices.reduce<
              Record<
                string,
                { month: string; count: number; subtotalNpr: number; vatNpr: number; totalNpr: number }
              >
            >((acc, inv) => {
              const d = new Date(inv.timestamp);
              const monthKey = !Number.isNaN(d.getTime())
                ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
                : new Date().toISOString().slice(0, 7);
              if (!acc[monthKey]) {
                acc[monthKey] = { month: monthKey, count: 0, subtotalNpr: 0, vatNpr: 0, totalNpr: 0 };
              }
              acc[monthKey].count += 1;
              acc[monthKey].subtotalNpr += inv.subtotalNpr;
              acc[monthKey].vatNpr += inv.vatNpr;
              acc[monthKey].totalNpr += inv.totalNpr;
              return acc;
            }, {})
          ).sort((a, b) => b.month.localeCompare(a.month));

          const totals = monthlyBuckets.reduce(
            (s, m) => ({
              count: s.count + m.count,
              subtotal: s.subtotal + m.subtotalNpr,
              vat: s.vat + m.vatNpr,
              total: s.total + m.totalNpr,
            }),
            { count: 0, subtotal: 0, vat: 0, total: 0 }
          );

          const exportInvoicesCsv = () => {
            downloadCsv(
              `sindu-vat-invoices-${new Date().toISOString().slice(0, 10)}.csv`,
              ['Invoice Number', 'Order Ref', 'Date', 'Customer', 'Module', 'Item', 'Subtotal (NPR)', 'VAT 13% (NPR)', 'Total (NPR)', 'Payment', 'Status'],
              invoices.map((i) => [
                i.invoiceNumber,
                i.orderRef,
                i.timestamp,
                i.customerName,
                i.module,
                i.itemTitle,
                i.subtotalNpr,
                i.vatNpr,
                i.totalNpr,
                i.paymentLabel,
                i.status,
              ])
            );
          };

          const exportMonthlyTaxCsv = () => {
            downloadCsv(
              `sindu-monthly-vat-report-${new Date().toISOString().slice(0, 10)}.csv`,
              ['Tax Month', 'Invoice Count', 'Taxable Subtotal (NPR)', '13% VAT Collected (NPR)', 'Gross Total (NPR)'],
              monthlyBuckets.map((m) => [m.month, m.count, m.subtotalNpr, m.vatNpr, m.totalNpr])
            );
          };

          return (
            <div className="space-y-5">
              {/* Monthly 13% Nepal VAT Tax Report */}
              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      {lang === 'ne'
                        ? 'मासिक १३% भ्याट कर प्रतिवेदन (IRD)'
                        : 'Monthly 13% VAT Tax Report (IRD Summary)'}
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Aggregated taxable subtotal and VAT collected by month
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={exportMonthlyTaxCsv}
                      disabled={monthlyBuckets.length === 0}
                      className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white text-xs font-bold"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Tax Report CSV
                    </button>
                    <button
                      type="button"
                      onClick={exportInvoicesCsv}
                      disabled={invoices.length === 0}
                      className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 text-slate-800 text-xs font-bold"
                    >
                      <Download className="w-3.5 h-3.5" />
                      All Invoices CSV
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 border-b border-slate-100 bg-slate-50/70">
                  <div>
                    <p className="text-[11px] text-slate-500">Total Invoices</p>
                    <p className="text-lg font-extrabold font-mono text-slate-900">{totals.count}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Taxable Subtotal</p>
                    <p className="text-lg font-extrabold font-mono text-slate-900">
                      Rs. {totals.subtotal.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">13% VAT Collected</p>
                    <p className="text-lg font-extrabold font-mono text-orange-600">
                      Rs. {totals.vat.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Gross Billed</p>
                    <p className="text-lg font-extrabold font-mono text-emerald-700">
                      Rs. {totals.total.toLocaleString()}
                    </p>
                  </div>
                </div>

                {monthlyBuckets.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-2.5 font-medium">Month</th>
                          <th className="px-4 py-2.5 font-medium text-right">Invoices</th>
                          <th className="px-4 py-2.5 font-medium text-right">Taxable Subtotal</th>
                          <th className="px-4 py-2.5 font-medium text-right">13% VAT</th>
                          <th className="px-4 py-2.5 font-medium text-right">Gross Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {monthlyBuckets.map((m) => (
                          <tr key={m.month}>
                            <td className="px-4 py-2.5 font-mono font-bold text-slate-900">{m.month}</td>
                            <td className="px-4 py-2.5 font-mono text-right text-slate-600">{m.count}</td>
                            <td className="px-4 py-2.5 font-mono text-right text-slate-700">
                              Rs. {m.subtotalNpr.toLocaleString()}
                            </td>
                            <td className="px-4 py-2.5 font-mono text-right font-bold text-orange-600">
                              Rs. {m.vatNpr.toLocaleString()}
                            </td>
                            <td className="px-4 py-2.5 font-mono text-right font-bold text-slate-900">
                              Rs. {m.totalNpr.toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Issued VAT Invoices Register */}
              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-orange-500" />
                    <h4 className="text-sm font-bold text-slate-900">
                      Issued VAT Invoices ({invoices.length})
                    </h4>
                  </div>
                </div>
                {invoices.length === 0 ? (
                  <p className="p-8 text-xs text-slate-500 text-center">
                    Open any order under Orders & Dispatch and click Invoice to issue and store a
                    13% VAT invoice.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-2.5 font-medium">Invoice #</th>
                          <th className="px-4 py-2.5 font-medium">Order Ref</th>
                          <th className="px-4 py-2.5 font-medium">Customer</th>
                          <th className="px-4 py-2.5 font-medium text-right">Total (incl. VAT)</th>
                          <th className="px-4 py-2.5 font-medium text-right">Print</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {invoices.map((inv) => (
                          <tr key={inv.id} className="hover:bg-slate-50">
                            <td className="px-4 py-2.5 font-mono font-bold text-slate-900">
                              {inv.invoiceNumber}
                            </td>
                            <td className="px-4 py-2.5 font-mono text-slate-600">{inv.orderRef}</td>
                            <td className="px-4 py-2.5 text-slate-700">{inv.customerName}</td>
                            <td className="px-4 py-2.5 font-mono font-bold text-right text-slate-900">
                              Rs. {inv.totalNpr.toLocaleString()}
                            </td>
                            <td className="px-4 py-2.5 text-right">
                              <button
                                type="button"
                                onClick={() => onOpenExistingInvoice(inv)}
                                className="px-2.5 py-1 rounded-lg bg-[#0F2744] text-white text-[11px] font-bold hover:bg-slate-800"
                              >
                                View / Print
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {section === 'finance' && (() => {
          const pendingPayoutTotal = payoutRequests
            .filter((p) => p.status === 'requested' || p.status === 'processing')
            .reduce((s, p) => s + p.amountNpr, 0);
          const settledPayoutTotal = payoutRequests
            .filter((p) => p.status === 'paid')
            .reduce((s, p) => s + p.amountNpr, 0);

          const exportPayoutsCsv = () => {
            const headers = ['ID', 'Partner', 'Role', 'Method', 'AccountDetail', 'AmountNPR', 'Status', 'ReferenceNote', 'Date'];
            const lines = payoutRequests.map((p) =>
              [
                p.id,
                `"${p.partnerName.replace(/"/g, '""')}"`,
                p.role,
                p.method,
                `"${p.accountDetail.replace(/"/g, '""')}"`,
                p.amountNpr,
                p.status,
                `"${(p.referenceNote || '').replace(/"/g, '""')}"`,
                `"${p.timestamp.replace(/"/g, '""')}"`,
              ].join(',')
            );
            const blob = new Blob([[headers.join(','), ...lines].join('\n')], {
              type: 'text/csv;charset=utf-8;',
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `sindu-partner-payouts-${new Date().toISOString().slice(0, 10)}.csv`;
            a.click();
            URL.revokeObjectURL(url);
          };

          return (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Session Gross Volume</p>
                  <p className="text-2xl font-extrabold font-mono text-[#0F2744] mt-1">
                    Rs. {grossSessionVolume.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Platform Commission (8%)</p>
                  <p className="text-2xl font-extrabold font-mono text-orange-600 mt-1">
                    Rs. {platformFeeNpr.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Pending Payouts</p>
                  <p className="text-2xl font-extrabold font-mono text-amber-600 mt-1">
                    Rs. {pendingPayoutTotal.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Settled / Paid Out</p>
                  <p className="text-2xl font-extrabold font-mono text-emerald-700 mt-1">
                    Rs. {settledPayoutTotal.toLocaleString()}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Est. pool: Rs. {netMerchantPayoutNpr.toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Vendor & Driver Payout Settlement Queue */}
              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Banknote className="w-4 h-4 text-orange-500" />
                    <h4 className="text-sm font-bold text-slate-900">
                      {lang === 'ne'
                        ? 'भेन्डर र ड्राइभर भुक्तानी सेटलमेन्ट'
                        : `Partner Payout Settlement Queue (${payoutRequests.length})`}
                    </h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={exportPayoutsCsv}
                      disabled={payoutRequests.length === 0}
                      className="min-h-[32px] px-3 py-1 rounded-lg bg-[#0F2744] hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-bold inline-flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" /> Payouts CSV
                    </button>
                  </div>
                </div>
                {payoutRequests.length === 0 ? (
                  <p className="p-6 text-xs text-slate-500 text-center">
                    No payout requests yet. Vendors and drivers can request withdrawals from the
                    Partner Portals → Payouts &amp; Ledger tab.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {payoutRequests.map((req) => (
                      <div
                        key={req.id}
                        className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-bold text-slate-900">{req.partnerName}</p>
                            <span className="uppercase text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                              {req.role}
                            </span>
                            <span
                              className={`uppercase text-[10px] font-bold px-2 py-0.5 rounded ${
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
                          <p className="text-slate-600 mt-0.5">
                            {req.method.toUpperCase()} · <span className="font-mono">{req.accountDetail}</span> ·{' '}
                            <span className="font-mono font-extrabold text-slate-900">
                              Rs. {req.amountNpr.toLocaleString()}
                            </span>
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {req.timestamp}
                            {req.referenceNote ? ` · Ref: ${req.referenceNote}` : ''}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <input
                            type="text"
                            maxLength={120}
                            value={payoutRefs[req.id] ?? req.referenceNote ?? ''}
                            onChange={(e) =>
                              setPayoutRefs((prev) => ({ ...prev, [req.id]: e.target.value }))
                            }
                            placeholder="Txn ref note..."
                            className="min-h-[32px] w-36 px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              void onUpdatePayoutStatus(
                                req.id,
                                'processing',
                                payoutRefs[req.id] ?? req.referenceNote ?? ''
                              )
                            }
                            className="min-h-[32px] px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-[11px] font-bold"
                          >
                            Processing
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void onUpdatePayoutStatus(
                                req.id,
                                'paid',
                                payoutRefs[req.id] ?? req.referenceNote ?? 'Settled via ERP'
                              )
                            }
                            className="min-h-[32px] px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold"
                          >
                            Mark Paid
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void onUpdatePayoutStatus(
                                req.id,
                                'rejected',
                                payoutRefs[req.id] ?? req.referenceNote ?? ''
                              )
                            }
                            className="min-h-[32px] px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Wallet className="w-4 h-4 text-orange-500" />
                    <h4 className="text-sm font-bold text-slate-900">
                      Settlement Breakdown by Payment Rail
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="text-xs font-bold text-[#0F2744] hover:underline inline-flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" /> Export Ledger
                  </button>
                </div>
                <div className="divide-y divide-slate-100">
                  {paymentBreakdown.map((bucket) => (
                    <div
                      key={bucket.label}
                      className="px-4 py-3.5 flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-900">{bucket.label}</p>
                        <p className="text-slate-500">{bucket.count} transactions</p>
                      </div>
                      <p className="font-mono font-extrabold text-slate-900">
                        Rs. {bucket.totalNpr.toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}

        {section === 'workforce' && (
          <div className="space-y-6">
            {/* Partner Onboarding Approval Queue */}
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900">
                  Partner Onboarding Applications ({partnerApps.length})
                </h4>
                <button
                  type="button"
                  onClick={() => onNavigateVertical('partners')}
                  className="text-xs font-bold text-orange-600 hover:underline"
                >
                  Open Onboarding Form →
                </button>
              </div>
              {partnerApps.length === 0 ? (
                <p className="p-6 text-xs text-slate-500 text-center">
                  No applications submitted yet. Vendors and drivers can apply on the Partner
                  Portals page.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {partnerApps.map((app) => (
                    <div
                      key={app.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900">{app.businessName}</p>
                        <p className="text-xs text-slate-600">
                          {app.ownerName} · {app.role.replace('_', ' ')} · {app.region} ·{' '}
                          {app.phone}
                        </p>
                        {app.vehicleOrLicense && (
                          <p className="text-[11px] font-mono text-slate-500">
                            ID/Plate: {app.vehicleOrLicense}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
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
                        <button
                          type="button"
                          onClick={() => void onReviewPartnerApp(app.id, 'approved')}
                          className="min-h-[32px] px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => void onReviewPartnerApp(app.id, 'rejected')}
                          className="min-h-[32px] px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Active Corridor Roster */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PLATFORM_PARTNERS.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{p.name}</p>
                    <p className="text-xs text-slate-600">{p.role}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {p.hub} · ★ {p.rating}
                    </p>
                  </div>
                  <div className="text-right shrink-0 space-y-1.5">
                    <span className="inline-block text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                      {p.status}
                    </span>
                    <div>
                      <button
                        type="button"
                        onClick={() => onNavigateVertical(p.vertical as SinduModule)}
                        className="text-[11px] font-bold text-orange-600 hover:underline"
                      >
                        Open {p.vertical}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === 'crm' && (() => {
          const customerMap = new Map<
            string,
            {
              name: string;
              ordersCount: number;
              totalSpentNpr: number;
              verticals: Record<string, number>;
              lastSeen: string;
            }
          >();
          activities.forEach((a) => {
            const name = (a.customerName || 'Guest Customer').trim();
            const existing = customerMap.get(name) || {
              name,
              ordersCount: 0,
              totalSpentNpr: 0,
              verticals: {},
              lastSeen: a.timestamp,
            };
            existing.ordersCount += 1;
            existing.totalSpentNpr += a.amountNpr || 0;
            existing.verticals[a.module] = (existing.verticals[a.module] || 0) + 1;
            customerMap.set(name, existing);
          });
          const q = crmSearch.trim().toLowerCase();
          const crmRows = Array.from(customerMap.values())
            .filter((c) => !q || c.name.toLowerCase().includes(q))
            .sort((a, b) => b.totalSpentNpr - a.totalSpentNpr);

          const exportCrmCsv = () => {
            const headers = ['CustomerName', 'Orders', 'TotalSpentNPR', 'TopVertical', 'LastActivity'];
            const lines = crmRows.map((c) => {
              const topMod =
                Object.entries(c.verticals).sort((a, b) => b[1] - a[1])[0]?.[0] || 'market';
              return [
                `"${c.name.replace(/"/g, '""')}"`,
                c.ordersCount,
                c.totalSpentNpr,
                topMod,
                `"${c.lastSeen.replace(/"/g, '""')}"`,
              ].join(',');
            });
            const blob = new Blob([[headers.join(','), ...lines].join('\n')], {
              type: 'text/csv;charset=utf-8;',
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `sindu-crm-customers-${new Date().toISOString().slice(0, 10)}.csv`;
            a.click();
            URL.revokeObjectURL(url);
          };

          const handlePublishBcast = async (e: FormEvent) => {
            e.preventDefault();
            if (!bcastTitle.trim() || !bcastMessage.trim() || !onPublishBroadcast) return;
            setBcastSubmitting(true);
            setBcastMsg('');
            try {
              await onPublishBroadcast({
                title: bcastTitle.trim().slice(0, 120),
                message: bcastMessage.trim().slice(0, 300),
                severity: bcastSeverity,
                targetVertical: bcastTarget,
              });
              setBcastTitle('');
              setBcastMessage('');
              setBcastMsg(
                lang === 'ne'
                  ? 'ब्रोडकास्ट सूचना होम पेज र नोटिफिकेसनमा प्रकाशित भयो।'
                  : 'Broadcast published to Home banner & user notifications.'
              );
            } catch (err) {
              setBcastMsg(err instanceof Error ? err.message : 'Unable to publish broadcast.');
            } finally {
              setBcastSubmitting(false);
            }
          };

          return (
            <div className="space-y-5">
              {/* Broadcast Notices Composer */}
              <form
                onSubmit={handlePublishBcast}
                className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
              >
                <div className="flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-orange-500" />
                  <h4 className="text-sm font-bold text-slate-900">
                    {lang === 'ne' ? 'प्लेटफर्म ब्रोडकास्ट सूचना' : 'Broadcast Notice to All Users'}
                  </h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={bcastTitle}
                    onChange={(e) => setBcastTitle(e.target.value)}
                    placeholder="Headline (e.g. Weekend Delivery Deal)"
                    className="sm:col-span-2 h-9 px-3 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                  />
                  <select
                    value={bcastSeverity}
                    onChange={(e) => setBcastSeverity(e.target.value as BroadcastNotice['severity'])}
                    className="h-9 px-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                  >
                    <option value="info">Info Notice</option>
                    <option value="deal">Promo / Deal</option>
                    <option value="alert">Highway / Alert</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  required
                  maxLength={300}
                  value={bcastMessage}
                  onChange={(e) => setBcastMessage(e.target.value)}
                  placeholder="Write announcement shown on the Home page banner..."
                  className="w-full p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <select
                    value={bcastTarget}
                    onChange={(e) => setBcastTarget(e.target.value)}
                    className="h-8 px-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                  >
                    <option value="all">Target: All Users</option>
                    <option value="market">SINDU Market</option>
                    <option value="ride">SINDU Ride &amp; Bus</option>
                    <option value="community">Community Hub</option>
                    <option value="agri">SINDU Agri</option>
                  </select>
                  <button
                    type="submit"
                    disabled={bcastSubmitting}
                    className="h-8 px-4 rounded-lg bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white text-xs font-bold"
                  >
                    {bcastSubmitting ? 'Publishing...' : 'Publish Broadcast'}
                  </button>
                </div>
                {bcastMsg && (
                  <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                    {bcastMsg}
                  </p>
                )}
              </form>

              {/* Active Broadcasts */}
              {broadcasts.length > 0 && (
                <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
                  {broadcasts.map((b) => (
                    <div key={b.id} className="px-4 py-3 flex items-start justify-between gap-3 text-xs">
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              b.severity === 'alert'
                                ? 'bg-rose-100 text-rose-700'
                                : b.severity === 'deal'
                                  ? 'bg-orange-100 text-orange-700'
                                  : 'bg-sky-100 text-sky-700'
                            }`}
                          >
                            {b.severity}
                          </span>
                          <p className="font-bold text-slate-900">{b.title}</p>
                        </div>
                        <p className="text-slate-600">{b.message}</p>
                        <p className="text-[10px] text-slate-400">
                          {b.authorName} · {b.targetVertical} · {b.timestamp}
                        </p>
                      </div>
                      {onDeleteBroadcast && (
                        <button
                          type="button"
                          onClick={() => void onDeleteBroadcast(b.id)}
                          aria-label="Delete broadcast"
                          className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Customer CRM Table */}
              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      Customer CRM ({crmRows.length} unique)
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Aggregated automatically from orders, rides, and bookings
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={crmSearch}
                      onChange={(e) => setCrmSearch(e.target.value)}
                      placeholder="Search customer..."
                      className="h-8 px-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs w-40"
                    />
                    <button
                      type="button"
                      onClick={exportCrmCsv}
                      disabled={crmRows.length === 0}
                      className="h-8 px-3 rounded-lg bg-[#0F2744] hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-bold inline-flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" /> CSV
                    </button>
                  </div>
                </div>
                {crmRows.length === 0 ? (
                  <p className="p-6 text-xs text-slate-500 text-center">
                    No customer activity recorded yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-2.5 font-medium">Customer</th>
                          <th className="px-4 py-2.5 font-medium text-right">Orders</th>
                          <th className="px-4 py-2.5 font-medium">Top Vertical</th>
                          <th className="px-4 py-2.5 font-medium text-right">Total Spend</th>
                          <th className="px-4 py-2.5 font-medium text-right">Last Seen</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {crmRows.map((c) => {
                          const topMod =
                            Object.entries(c.verticals).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';
                          return (
                            <tr key={c.name} className="hover:bg-slate-50">
                              <td className="px-4 py-2.5 font-bold text-slate-900">{c.name}</td>
                              <td className="px-4 py-2.5 text-right font-mono">{c.ordersCount}</td>
                              <td className="px-4 py-2.5 uppercase text-[11px] font-semibold text-slate-600">
                                {topMod}
                              </td>
                              <td className="px-4 py-2.5 text-right font-mono font-bold text-emerald-700">
                                Rs. {c.totalSpentNpr.toLocaleString()}
                              </td>
                              <td className="px-4 py-2.5 text-right text-slate-500">{c.lastSeen}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
