import { useEffect, useMemo, useRef, useState } from 'react';
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  AlertTriangle,
  Bell,
  Bike,
  CheckCheck,
  Compass,
  Globe,
  Hotel,
  LayoutDashboard,
  LogIn,
  Megaphone,
  MessageSquare,
  Moon,
  Search,
  ShieldAlert,
  ShoppingBag,
  Store,
  Sun,
  Wallet,
  X,
} from 'lucide-react';
import { DEFAULT_BROADCASTS, DEFAULT_COMMUNITY_POSTS } from './data/localExtras';
import {
  AGRI_ITEMS,
  DOORSTEP_SERVICES,
  EXPLORE_DESTINATIONS,
  MARKET_PRODUCTS,
  RENT_LISTINGS,
  ROUTE_LOCATIONS,
  SINDU_ECOSYSTEM_TILES,
  STAY_PROPERTIES,
} from './data/sinduData';
import { UI_COPY } from './data/translations';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  testFirestoreConnection,
} from './firebase';
import {
  ActiveSinduRide,
  ActivityEntry,
  BroadcastNotice,
  ChatMessage,
  ChatThread,
  CommunityPost,
  InvoiceRecord,
  Language,
  ListingDetailItem,
  MarketCartItem,
  MarketProduct,
  MarketplaceListing,
  NotificationEntry,
  OrderStatus,
  PartnerApplication,
  PaymentRail,
  PayoutRequest,
  RentListing,
  ReviewEntry,
  SavedAddress,
  SinduModule,
  StayProperty,
  WishlistEntry,
} from './types/sindu';
import { MarketView } from './components/MarketView';
import { RideView } from './components/RideView';
import { RentView } from './components/RentView';
import { StayView } from './components/StayView';
import { AgriView, ExploreView, GreenView, ServicesView } from './components/CommunityModulesView';
import { WalletProfileView } from './components/WalletProfileView';
import { HomePageView } from './components/HomePageView';
import { VerticalPageShell } from './components/VerticalPageShell';
import { PlatformErpView } from './components/PlatformErpView';
import { PartnerPortalView } from './components/PartnerPortalView';
import { InvoiceModal } from './components/InvoiceModal';
import { OrderTrackingDrawer } from './components/OrderTrackingDrawer';
import { MessagingDrawer } from './components/MessagingDrawer';
import { QrCheckoutModal, QrProvider } from './components/QrCheckoutModal';
import { ListingDetailModal } from './components/ListingDetailModal';
import { EmergencyHubModal } from './components/EmergencyHubModal';
import { PackingSlipModal } from './components/PackingSlipModal';
import { CommunityHubView } from './components/CommunityHubView';
import { OfflineIndicator, PWAInstallButton } from './components/PwaControls';
import { SinduErrorBoundary } from './components/SinduErrorBoundary';

type AppPage = 'home' | SinduModule;

const VALID_PAGES: AppPage[] = [
  'home',
  'market',
  'ride',
  'rent',
  'stay',
  'green',
  'agri',
  'explore',
  'services',
  'community',
  'partners',
  'wallet',
  'admin',
];

function readPageFromHash(): AppPage {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (raw === 'erp') return 'admin';
  if (VALID_PAGES.includes(raw as AppPage)) return raw as AppPage;
  return 'home';
}

const SINDU_STORAGE_KEY = 'sindu_online_state_v2';

interface PersistedSinduState {
  walletBalance: number;
  activities: ActivityEntry[];
  activeRide: ActiveSinduRide | null;
  cart: MarketCartItem[];
  selectedRegion: string;
  lang: Language;
  profileName: string;
  profilePhone: string;
  notifications: NotificationEntry[];
  customListings: MarketplaceListing[];
  stockById: Record<string, number>;
  partnerApps: PartnerApplication[];
  invoices: InvoiceRecord[];
  reviews: ReviewEntry[];
  wishlist: WishlistEntry[];
  payoutRequests: PayoutRequest[];
  savedAddresses: SavedAddress[];
}

interface SearchHit {
  id: string;
  module: SinduModule;
  categoryLabel: string;
  title: string;
  subtitle: string;
}

const DEFAULT_ACTIVITIES: ActivityEntry[] = [
  {
    id: 's-act-1',
    module: 'ride',
    title: 'Melamchi Bazar → Kathmandu',
    detail: 'SINDU Ride (Bike) · Rajesh Thapa',
    amountNpr: 250,
    paymentLabel: 'SINDU Wallet',
    status: 'Completed',
    timestamp: 'Yesterday · 4:15 PM',
    refCode: 'SR-41082',
  },
  {
    id: 's-act-2',
    module: 'stay',
    title: 'Green Valley Resort (2 Nights)',
    detail: 'Sindhupalchok · ★ 4.8',
    amountNpr: 5000,
    paymentLabel: 'eSewa',
    status: 'Confirmed',
    timestamp: '2 days ago',
    refCode: 'SS-19340',
  },
];

const DEFAULT_NOTIFICATIONS: NotificationEntry[] = [
  {
    id: 'n-welcome-1',
    title: 'Green Valley Resort confirmed',
    message: 'Ref SS-19340 is confirmed for your Sindhupalchok stay.',
    module: 'stay',
    read: false,
    timestamp: '2 days ago',
  },
  {
    id: 'n-welcome-2',
    title: 'SINDU Ride completed',
    message: 'Melamchi Bazar → Kathmandu with Rajesh Thapa (SR-41082).',
    module: 'ride',
    read: true,
    timestamp: 'Yesterday',
  },
];

const DEFAULT_REVIEWS: ReviewEntry[] = [
  {
    id: 'rev-seed-1',
    ownerId: 'seed',
    targetId: 'stay-green-valley',
    targetTitle: 'Green Valley Resort',
    module: 'stay',
    authorName: 'Sita Gurung',
    rating: 5,
    comment: 'Clean sunrise mountain rooms and warm organic breakfast above Melamchi.',
    timestamp: '2 days ago',
  },
  {
    id: 'rev-seed-2',
    ownerId: 'seed',
    targetId: 'prod-fresh-basket',
    targetTitle: 'Melamchi Organic Produce Basket',
    module: 'market',
    authorName: 'Nabin Shrestha',
    rating: 5,
    comment: 'Fresh vegetables arrived same afternoon right to Chautara chowk.',
    timestamp: 'Yesterday',
  },
];

function buildInitialStockMap(): Record<string, number> {
  const map: Record<string, number> = {};
  MARKET_PRODUCTS.forEach((p) => {
    map[p.id] = p.stockQty ?? 15;
  });
  return map;
}

function loadInitialSinduState(): PersistedSinduState {
  try {
    const raw = localStorage.getItem(SINDU_STORAGE_KEY) || localStorage.getItem('sindu_online_state_v1');
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedSinduState>;
      return {
        walletBalance: typeof parsed.walletBalance === 'number' ? parsed.walletBalance : 2850,
        activities: Array.isArray(parsed.activities) ? parsed.activities : DEFAULT_ACTIVITIES,
        activeRide: parsed.activeRide ?? null,
        cart: Array.isArray(parsed.cart) ? parsed.cart : [],
        selectedRegion:
          typeof parsed.selectedRegion === 'string'
            ? parsed.selectedRegion
            : 'Sindhupalchok, Nepal',
        lang: parsed.lang === 'ne' ? 'ne' : 'en',
        profileName:
          typeof parsed.profileName === 'string' && parsed.profileName.trim()
            ? parsed.profileName
            : 'Dev Shrestha',
        profilePhone:
          typeof parsed.profilePhone === 'string' ? parsed.profilePhone : '+977 9841002211',
        notifications: Array.isArray(parsed.notifications)
          ? parsed.notifications
          : DEFAULT_NOTIFICATIONS,
        customListings: Array.isArray(parsed.customListings) ? parsed.customListings : [],
        stockById:
          parsed.stockById && typeof parsed.stockById === 'object'
            ? { ...buildInitialStockMap(), ...parsed.stockById }
            : buildInitialStockMap(),
        partnerApps: Array.isArray(parsed.partnerApps) ? parsed.partnerApps : [],
        invoices: Array.isArray(parsed.invoices) ? parsed.invoices : [],
        reviews: Array.isArray(parsed.reviews) ? parsed.reviews : DEFAULT_REVIEWS,
        wishlist: Array.isArray(parsed.wishlist) ? parsed.wishlist : [],
        payoutRequests: Array.isArray(parsed.payoutRequests) ? parsed.payoutRequests : [],
        savedAddresses: Array.isArray(parsed.savedAddresses) ? parsed.savedAddresses : [],
      };
    }
  } catch {
    // Ignore storage parse error
  }
  return {
    walletBalance: 2850,
    activities: DEFAULT_ACTIVITIES,
    activeRide: null,
    cart: [],
    selectedRegion: 'Sindhupalchok, Nepal',
    lang: 'en',
    profileName: 'Dev Shrestha',
    profilePhone: '+977 9841002211',
    notifications: DEFAULT_NOTIFICATIONS,
    customListings: [],
    stockById: buildInitialStockMap(),
    partnerApps: [],
    invoices: [],
    reviews: DEFAULT_REVIEWS,
    wishlist: [],
    payoutRequests: [],
    savedAddresses: [],
  };
}

function railLabel(rail: PaymentRail): string {
  if (rail === 'wallet') return 'SINDU Wallet';
  if (rail === 'esewa') return 'eSewa';
  if (rail === 'khalti') return 'Khalti';
  if (rail === 'fonepay') return 'FonePay';
  return 'Bank Card';
}

function formatFirestoreTime(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return 'Just now';
}

function SinduOnlineApp() {
  const initial = loadInitialSinduState();
  const [activePage, setActivePage] = useState<AppPage>(() => readPageFromHash());
  const [lang, setLang] = useState<Language>(initial.lang);
  const [walletBalance, setWalletBalance] = useState<number>(initial.walletBalance);
  const [activities, setActivities] = useState<ActivityEntry[]>(initial.activities);
  const [activeRide, setActiveRide] = useState<ActiveSinduRide | null>(initial.activeRide);
  const [cart, setCart] = useState<MarketCartItem[]>(initial.cart);
  const [selectedRegion, setSelectedRegion] = useState<string>(initial.selectedRegion);
  const [profileName, setProfileName] = useState<string>(initial.profileName);
  const [profilePhone, setProfilePhone] = useState<string>(initial.profilePhone);
  const [notifications, setNotifications] = useState<NotificationEntry[]>(initial.notifications);
  const [customListings, setCustomListings] = useState<MarketplaceListing[]>(
    initial.customListings
  );
  const [stockById, setStockById] = useState<Record<string, number>>(initial.stockById);
  const [partnerApps, setPartnerApps] = useState<PartnerApplication[]>(initial.partnerApps);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(initial.invoices);
  const [reviews, setReviews] = useState<ReviewEntry[]>(initial.reviews);
  const [wishlist, setWishlist] = useState<WishlistEntry[]>(initial.wishlist);
  const [payoutRequests, setPayoutRequests] = useState<PayoutRequest[]>(initial.payoutRequests);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>(initial.savedAddresses);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(() => {
    try {
      const saved = localStorage.getItem('sindu_community_posts_v1');
      if (saved) return JSON.parse(saved) as CommunityPost[];
    } catch {
      // ignore
    }
    return DEFAULT_COMMUNITY_POSTS;
  });
  const [broadcasts, setBroadcasts] = useState<BroadcastNotice[]>(() => {
    try {
      const saved = localStorage.getItem('sindu_broadcasts_v1');
      if (saved) return JSON.parse(saved) as BroadcastNotice[];
    } catch {
      // ignore
    }
    return DEFAULT_BROADCASTS;
  });
  const [followedShopIds, setFollowedShopIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('sindu_followed_shops_v1');
      if (saved) return JSON.parse(saved) as string[];
    } catch {
      // ignore
    }
    return [];
  });
  const [activeInvoice, setActiveInvoice] = useState<InvoiceRecord | null>(null);
  const [packingSlipOrder, setPackingSlipOrder] = useState<ActivityEntry | null>(null);
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [heroImgBroken, setHeroImgBroken] = useState(false);

  // Dark mode & Nepali font attribute sync
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sindu_theme') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('sindu_theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Loyalty points & referrals
  const [loyaltyPoints, setLoyaltyPoints] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem('sindu_loyalty_v1'));
      return Number.isFinite(saved) && saved >= 0 ? saved : 150;
    } catch {
      return 150;
    }
  });
  const [referralClaimed, setReferralClaimed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sindu_referral_claimed_v1') === 'true';
    } catch {
      return false;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('sindu_loyalty_v1', String(loyaltyPoints));
    } catch {
      // ignore
    }
  }, [loyaltyPoints]);

  // Tracking, Messaging, QR Checkout, and Listing Detail modals/drawers
  const [trackedOrder, setTrackedOrder] = useState<ActivityEntry | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatThreads, setChatThreads] = useState<ChatThread[]>([]);
  const [activeChatThreadId, setActiveChatThreadId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [detailItem, setDetailItem] = useState<ListingDetailItem | null>(null);
  const [pendingQrCheckout, setPendingQrCheckout] = useState<{
    provider: QrProvider;
    amountNpr: number;
    discountNpr: number;
    pointsUsed: number;
    promoCode?: string;
    summaryTitle: string;
    refCode: string;
  } | null>(null);

  // Firebase auth & status
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  // Cross-app overlays
  const [globalSearch, setGlobalSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  const searchWrapRef = useRef<HTMLDivElement>(null);
  const copy = UI_COPY[lang];

  const isAdmin = Boolean(
    firebaseUser?.emailVerified && firebaseUser.email === BOOTSTRAPPED_ADMIN_EMAIL
  );

  // Verify Firestore connectivity on mount
  useEffect(() => {
    void testFirestoreConnection();
  }, []);

  // Sync browser back/forward with hash routes
  useEffect(() => {
    const onHashChange = () => setActivePage(readPageFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Listen to Google Maps Demo Key quota exceeded event
  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  // Close search dropdown on outside click
  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(event.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  // Close modals/drawers on Escape
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
        setSearchFocused(false);
        setActiveInvoice(null);
        setPackingSlipOrder(null);
        setEmergencyOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Persist guest / local backup state
  useEffect(() => {
    try {
      const state: PersistedSinduState = {
        walletBalance,
        activities,
        activeRide,
        cart,
        selectedRegion,
        lang,
        profileName,
        profilePhone,
        notifications,
        customListings,
        stockById,
        partnerApps,
        invoices,
        reviews,
        wishlist,
        payoutRequests,
        savedAddresses,
      };
      localStorage.setItem(SINDU_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage error
    }
  }, [
    walletBalance,
    activities,
    activeRide,
    cart,
    selectedRegion,
    lang,
    profileName,
    profilePhone,
    notifications,
    customListings,
    stockById,
    partnerApps,
    invoices,
    reviews,
    wishlist,
    payoutRequests,
    savedAddresses,
  ]);

  // Firebase Auth listener & profile bootstrap
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      if (!user) return;

      void (async () => {
        const userRef = doc(db, 'users', user.uid);
        try {
          const snap = await getDoc(userRef);
          if (!snap.exists()) {
            const initialName = (user.displayName || user.email?.split('@')[0] || 'SINDU Member').slice(
              0,
              80
            );
            const email = (user.email || 'user@sindu.online').slice(0, 120);
            const initialRegion = selectedRegion.slice(0, 80) || 'Sindhupalchok, Nepal';
            await setDoc(userRef, {
              uid: user.uid,
              displayName: initialName,
              email,
              phone: profilePhone.slice(0, 24),
              region: initialRegion,
              walletBalance: 2850,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          console.warn('Unable to initialize user profile:', err);
        }
      })();
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync user-scoped Firestore collections
  useEffect(() => {
    if (!firebaseUser) return;
    const uid = firebaseUser.uid;
    const userIsAdmin =
      Boolean(firebaseUser.emailVerified) && firebaseUser.email === BOOTSTRAPPED_ADMIN_EMAIL;

    const unsubProfile = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        if (typeof data.displayName === 'string') setProfileName(data.displayName);
        if (typeof data.phone === 'string') setProfilePhone(data.phone);
        if (typeof data.region === 'string') setSelectedRegion(data.region);
        if (typeof data.walletBalance === 'number') setWalletBalance(data.walletBalance);
      },
      (err) => console.warn('Profile sync warning:', err)
    );

    const ordersQuery = userIsAdmin
      ? query(collection(db, 'orders'), limit(100))
      : query(collection(db, 'orders'), where('ownerId', '==', uid), limit(50));
    const unsubOrders = onSnapshot(
      ordersQuery,
      (snap) => {
        const rows: ActivityEntry[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: typeof data.ownerId === 'string' ? data.ownerId : undefined,
            customerName: typeof data.customerName === 'string' ? data.customerName : undefined,
            module: (data.module as ActivityEntry['module']) || 'market',
            title: String(data.title || ''),
            detail: String(data.detail || ''),
            amountNpr: Number(data.amountNpr || 0),
            paymentLabel: String(data.paymentLabel || ''),
            status: String(data.status || 'Pending'),
            timestamp: formatFirestoreTime(data.createdAt),
            refCode: String(data.refCode || d.id.slice(0, 8)),
          };
        });
        if (rows.length > 0 || userIsAdmin) setActivities(rows);
      },
      (err) => console.warn('Orders sync warning:', err)
    );

    const notifQuery = query(collection(db, 'users', uid, 'notifications'), limit(30));
    const unsubNotifs = onSnapshot(
      notifQuery,
      (snap) => {
        const rows: NotificationEntry[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || ''),
            message: String(data.message || ''),
            module: String(data.module || 'market'),
            read: Boolean(data.read),
            timestamp: formatFirestoreTime(data.createdAt),
          };
        });
        if (rows.length > 0) setNotifications(rows);
      },
      (err) => console.warn('Notifications sync warning:', err)
    );

    const wishQuery = query(collection(db, 'users', uid, 'wishlist'), limit(50));
    const unsubWish = onSnapshot(
      wishQuery,
      (snap) => {
        const rows: WishlistEntry[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            targetId: String(data.targetId || ''),
            module: (data.module as WishlistEntry['module']) || 'market',
            title: String(data.title || ''),
            subtitle: String(data.subtitle || ''),
            priceLabel: String(data.priceLabel || ''),
          };
        });
        if (rows.length > 0) setWishlist(rows);
      },
      (err) => console.warn('Wishlist sync warning:', err)
    );

    const appsQuery = userIsAdmin
      ? query(collection(db, 'partner_applications'), limit(100))
      : query(collection(db, 'partner_applications'), where('ownerId', '==', uid), limit(30));
    const unsubApps = onSnapshot(
      appsQuery,
      (snap) => {
        const rows: PartnerApplication[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || ''),
            businessName: String(data.businessName || ''),
            ownerName: String(data.ownerName || ''),
            phone: String(data.phone || ''),
            role: (data.role as PartnerApplication['role']) || 'vendor',
            region: String(data.region || ''),
            vehicleOrLicense: String(data.vehicleOrLicense || ''),
            note: String(data.note || ''),
            status: (data.status as PartnerApplication['status']) || 'pending',
            timestamp: formatFirestoreTime(data.createdAt),
          };
        });
        if (rows.length > 0 || userIsAdmin) setPartnerApps(rows);
      },
      (err) => console.warn('Partner apps sync warning:', err)
    );

    const invQuery = userIsAdmin
      ? query(collection(db, 'invoices'), limit(100))
      : query(collection(db, 'invoices'), where('ownerId', '==', uid), limit(50));
    const unsubInvoices = onSnapshot(
      invQuery,
      (snap) => {
        const rows: InvoiceRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || ''),
            invoiceNumber: String(data.invoiceNumber || ''),
            orderRef: String(data.orderRef || ''),
            module: String(data.module || ''),
            customerName: String(data.customerName || ''),
            itemTitle: String(data.itemTitle || ''),
            detail: String(data.detail || ''),
            paymentLabel: String(data.paymentLabel || ''),
            subtotalNpr: Number(data.subtotalNpr || 0),
            vatNpr: Number(data.vatNpr || 0),
            totalNpr: Number(data.totalNpr || 0),
            status: (data.status as InvoiceRecord['status']) || 'paid',
            timestamp: formatFirestoreTime(data.createdAt),
          };
        });
        if (rows.length > 0 || userIsAdmin) setInvoices(rows);
      },
      (err) => console.warn('Invoices sync warning:', err)
    );

    const payoutQuery = userIsAdmin
      ? query(collection(db, 'payout_requests'), limit(100))
      : query(collection(db, 'payout_requests'), where('ownerId', '==', uid), limit(50));
    const unsubPayouts = onSnapshot(
      payoutQuery,
      (snap) => {
        const rows: PayoutRequest[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || ''),
            partnerName: String(data.partnerName || 'Partner'),
            role: (data.role as PayoutRequest['role']) || 'vendor',
            amountNpr: Number(data.amountNpr || 0),
            method: (data.method as PayoutRequest['method']) || 'esewa',
            accountDetail: String(data.accountDetail || ''),
            status: (data.status as PayoutRequest['status']) || 'requested',
            referenceNote: String(data.referenceNote || ''),
            timestamp: formatFirestoreTime(data.createdAt),
          };
        });
        if (rows.length > 0 || userIsAdmin) setPayoutRequests(rows);
      },
      (err) => console.warn('Payouts sync warning:', err)
    );

    const addrQuery = query(collection(db, 'users', uid, 'addresses'), limit(30));
    const unsubAddrs = onSnapshot(
      addrQuery,
      (snap) => {
        const rows: SavedAddress[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            label: String(data.label || 'Home'),
            region: String(data.region || ''),
            streetLandmark: String(data.streetLandmark || ''),
            phone: String(data.phone || ''),
            isDefault: Boolean(data.isDefault),
          };
        });
        if (rows.length > 0) setSavedAddresses(rows);
      },
      (err) => console.warn('Addresses sync warning:', err)
    );

    const followsQuery = query(collection(db, 'users', uid, 'follows'), limit(100));
    const unsubFollows = onSnapshot(
      followsQuery,
      (snap) => {
        const ids = snap.docs.map((d) => String(d.data().shopId || d.id));
        if (ids.length > 0) setFollowedShopIds(ids);
      },
      (err) => console.warn('Follows sync warning:', err)
    );

    return () => {
      unsubProfile();
      unsubOrders();
      unsubNotifs();
      unsubWish();
      unsubApps();
      unsubInvoices();
      unsubPayouts();
      unsubAddrs();
      unsubFollows();
    };
  }, [firebaseUser]);

  // Sync public listings & reviews
  useEffect(() => {
    const listingsQuery = isAdmin
      ? query(collection(db, 'listings'), limit(100))
      : query(collection(db, 'listings'), where('status', '==', 'active'), limit(50));

    const unsubListings = onSnapshot(
      listingsQuery,
      (snap) => {
        const rows: MarketplaceListing[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            module: (data.module as MarketplaceListing['module']) || 'market',
            title: String(data.title || ''),
            subtitle: String(data.subtitle || ''),
            location: String(data.location || ''),
            priceLabel: String(data.priceLabel || ''),
            priceNpr: Number(data.priceNpr || 0),
            category: String(data.category || 'general'),
            specs: String(data.specs || ''),
            stockQty: typeof data.stockQty === 'number' ? data.stockQty : undefined,
            lowStockThreshold:
              typeof data.lowStockThreshold === 'number' ? data.lowStockThreshold : undefined,
            createdBy: String(data.createdBy || ''),
            status: data.status === 'paused' ? 'paused' : 'active',
          };
        });
        if (rows.length > 0) {
          setCustomListings(rows);
          setStockById((prev) => {
            const next = { ...prev };
            rows.forEach((r) => {
              if (typeof r.stockQty === 'number' && next[r.id] === undefined) {
                next[r.id] = r.stockQty;
              }
            });
            return next;
          });
        }
      },
      (err) => console.warn('Listings sync warning:', err)
    );

    const reviewsQuery = query(collection(db, 'reviews'), limit(100));
    const unsubReviews = onSnapshot(
      reviewsQuery,
      (snap) => {
        const rows: ReviewEntry[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || ''),
            targetId: String(data.targetId || ''),
            targetTitle: String(data.targetTitle || ''),
            module: (data.module as ReviewEntry['module']) || 'market',
            authorName: String(data.authorName || 'Verified User'),
            rating: Number(data.rating || 5),
            comment: String(data.comment || ''),
            timestamp: formatFirestoreTime(data.createdAt),
          };
        });
        if (rows.length > 0) setReviews(rows);
      },
      (err) => console.warn('Reviews sync warning:', err)
    );

    const communityQuery = query(collection(db, 'community_posts'), limit(100));
    const unsubCommunity = onSnapshot(
      communityQuery,
      (snap) => {
        const rows: CommunityPost[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || ''),
            type: (data.type as CommunityPost['type']) || 'ward_notice',
            title: String(data.title || ''),
            body: String(data.body || ''),
            location: String(data.location || 'Sindhupalchok'),
            contactName: String(data.contactName || ''),
            contactPhone: String(data.contactPhone || ''),
            bloodGroup: data.bloodGroup as CommunityPost['bloodGroup'],
            urgency: data.urgency as CommunityPost['urgency'],
            eventDate: typeof data.eventDate === 'string' ? data.eventDate : undefined,
            resolved: Boolean(data.resolved),
            timestamp: formatFirestoreTime(data.createdAt),
          };
        });
        if (rows.length > 0) setCommunityPosts(rows);
      },
      (err) => console.warn('Community sync warning:', err)
    );

    const bcastQuery = query(collection(db, 'broadcasts'), limit(20));
    const unsubBroadcasts = onSnapshot(
      bcastQuery,
      (snap) => {
        const rows: BroadcastNotice[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || ''),
            message: String(data.message || ''),
            severity: (data.severity as BroadcastNotice['severity']) || 'info',
            targetVertical: String(data.targetVertical || 'all'),
            authorName: String(data.authorName || 'SINDU Operations'),
            active: Boolean(data.active),
            timestamp: formatFirestoreTime(data.createdAt),
          };
        });
        if (rows.length > 0) setBroadcasts(rows);
      },
      (err) => console.warn('Broadcasts sync warning:', err)
    );

    return () => {
      unsubListings();
      unsubReviews();
      unsubCommunity();
      unsubBroadcasts();
    };
  }, [isAdmin]);

  useEffect(() => {
    try {
      localStorage.setItem('sindu_community_posts_v1', JSON.stringify(communityPosts));
    } catch {
      // ignore
    }
  }, [communityPosts]);

  useEffect(() => {
    try {
      localStorage.setItem('sindu_broadcasts_v1', JSON.stringify(broadcasts));
    } catch {
      // ignore
    }
  }, [broadcasts]);

  useEffect(() => {
    try {
      localStorage.setItem('sindu_followed_shops_v1', JSON.stringify(followedShopIds));
    } catch {
      // ignore
    }
  }, [followedShopIds]);

  const showToastNotice = (msg: string) => {
    setAuthNotice(msg);
    window.setTimeout(() => {
      setAuthNotice((curr) => (curr === msg ? null : curr));
    }, 4500);
  };

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToastNotice('Signed in. Orders, invoices, wishlist, and partner apps are synced.');
    } catch (err) {
      showToastNotice(err instanceof Error ? err.message : 'Unable to complete Google sign-in.');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      showToastNotice('Signed out. Switched back to guest session.');
    } catch (err) {
      showToastNotice(err instanceof Error ? err.message : 'Unable to sign out right now.');
    }
  };

  const navigateToPage = (target: AppPage) => {
    setActivePage(target);
    setSearchFocused(false);
    const nextHash = target === 'home' ? '#/' : target === 'admin' ? '#/erp' : `#/${target}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const pushNotification = async (title: string, message: string, module: string) => {
    const safeTitle = title.slice(0, 120);
    const safeMessage = message.slice(0, 240);
    const safeModule = module.slice(0, 32);

    const localItem: NotificationEntry = {
      id: `n-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      title: safeTitle,
      message: safeMessage,
      module: safeModule,
      read: false,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setNotifications((prev) => [localItem, ...prev.slice(0, 29)]);

    if (firebaseUser?.emailVerified) {
      try {
        await addDoc(collection(db, 'users', firebaseUser.uid, 'notifications'), {
          ownerId: firebaseUser.uid,
          title: safeTitle,
          message: safeMessage,
          module: safeModule,
          read: false,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Notification sync skipped:', err);
      }
    }
  };

  const persistWalletBalance = async (nextBalance: number) => {
    const clamped = Math.max(0, Math.min(10000000, nextBalance));
    setWalletBalance(clamped);

    if (firebaseUser?.emailVerified) {
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          walletBalance: clamped,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Wallet balance update warning:', err);
      }
    }
  };

  const addActivity = async (entry: Omit<ActivityEntry, 'id' | 'timestamp'>) => {
    const safeEntry = {
      ...entry,
      title: entry.title.slice(0, 140),
      detail: entry.detail.slice(0, 220),
      paymentLabel: entry.paymentLabel.slice(0, 60),
      refCode: entry.refCode.slice(0, 32),
      customerName: (profileName || 'SINDU Member').slice(0, 80),
    };

    const localEntry: ActivityEntry = {
      ...safeEntry,
      id: `s-${Date.now()}`,
      ownerId: firebaseUser?.uid,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setActivities((prev) => [localEntry, ...prev]);

    void pushNotification(
      safeEntry.title,
      `Status: ${safeEntry.status} · Ref ${safeEntry.refCode} · ${safeEntry.paymentLabel}`,
      safeEntry.module
    );

    if (firebaseUser?.emailVerified) {
      try {
        await addDoc(collection(db, 'orders'), {
          ownerId: firebaseUser.uid,
          customerName: safeEntry.customerName,
          module: safeEntry.module,
          title: safeEntry.title,
          detail: safeEntry.detail,
          amountNpr: safeEntry.amountNpr,
          paymentLabel: safeEntry.paymentLabel,
          status: safeEntry.status,
          refCode: safeEntry.refCode,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Order sync warning:', err);
      }
    }
  };

  const handleOpenInvoiceForOrder = (order: ActivityEntry) => {
    const existing = invoices.find((i) => i.orderRef === order.refCode);
    if (existing) {
      setActiveInvoice(existing);
      return;
    }

    const total = Math.max(0, Math.round(order.amountNpr));
    const subtotal = Math.round(total / 1.13);
    const vat = total - subtotal;
    const invoiceNumber = `SO-VAT-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`;

    const inv: InvoiceRecord = {
      id: `inv-${Date.now()}`,
      ownerId: firebaseUser?.uid || 'guest',
      invoiceNumber,
      orderRef: order.refCode,
      module: order.module,
      customerName: order.customerName || profileName,
      itemTitle: order.title,
      detail: order.detail,
      paymentLabel: order.paymentLabel,
      subtotalNpr: subtotal,
      vatNpr: vat,
      totalNpr: total,
      status: 'paid',
      timestamp: new Date().toLocaleDateString(),
    };

    setInvoices((prev) => [inv, ...prev]);
    setActiveInvoice(inv);

    if (firebaseUser?.emailVerified) {
      void addDoc(collection(db, 'invoices'), {
        ownerId: firebaseUser.uid,
        invoiceNumber: inv.invoiceNumber,
        orderRef: inv.orderRef,
        module: inv.module,
        customerName: inv.customerName,
        itemTitle: inv.itemTitle,
        detail: inv.detail,
        paymentLabel: inv.paymentLabel,
        subtotalNpr: inv.subtotalNpr,
        vatNpr: inv.vatNpr,
        totalNpr: inv.totalNpr,
        status: inv.status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch((err) => console.warn('Invoice sync warning:', err));
    }
  };

  const handleSaveProfile = async (name: string, phone: string, region: string) => {
    const safeName = (name.trim() || 'SINDU Member').slice(0, 80);
    const safePhone = phone.trim().slice(0, 24);
    const safeRegion = (region.trim() || 'Sindhupalchok, Nepal').slice(0, 80);
    setProfileName(safeName);
    setProfilePhone(safePhone);
    setSelectedRegion(safeRegion);

    if (firebaseUser?.emailVerified) {
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          displayName: safeName,
          phone: safePhone,
          region: safeRegion,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
      }
    }
  };

  const handleAdjustStock = (id: string, nextQty: number) => {
    const safe = Math.max(0, Math.round(nextQty));
    setStockById((prev) => ({ ...prev, [id]: safe }));
    if (isAdmin && customListings.some((l) => l.id === id && !id.startsWith('local-'))) {
      void updateDoc(doc(db, 'listings', id), {
        stockQty: safe,
        updatedAt: serverTimestamp(),
      }).catch((err) => console.warn('Stock sync warning:', err));
    }
  };

  const handleAddToCart = (product: MarketProduct) => {
    const available = stockById[product.id] ?? product.stockQty ?? 15;
    if (available <= 0) return;
    setCart((prev) => {
      const found = prev.find((c) => c.product.id === product.id);
      if (found) {
        if (found.quantity >= available) return prev;
        return prev.map((c) =>
          c.product.id === product.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleUpdateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => {
          if (c.product.id !== productId) return c;
          const cap = stockById[productId] ?? c.product.stockQty ?? 99;
          return { ...c, quantity: Math.min(cap, c.quantity + delta) };
        })
        .filter((c) => c.quantity > 0)
    );
  };

  const referralCode = useMemo(() => {
    const clean = (profileName || 'SINDU').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 5) || 'SINDU';
    return `SINDU-${clean}26`;
  }, [profileName]);

  const handleClaimReferralBonus = () => {
    if (referralClaimed) return;
    setReferralClaimed(true);
    setLoyaltyPoints((p) => p + 250);
    try {
      localStorage.setItem('sindu_referral_claimed_v1', 'true');
    } catch {
      // ignore
    }
    void pushNotification(
      'Referral Bonus Unlocked (+250 pts)',
      'Your SINDU referral code is copied and 250 bonus points were added.',
      'wallet'
    );
  };

  // Subscribe to Firestore chat threads for signed-in user
  useEffect(() => {
    if (!firebaseUser?.emailVerified) return;
    const q = isAdmin
      ? query(collection(db, 'chats'), limit(25))
      : query(collection(db, 'chats'), where('ownerId', '==', firebaseUser.uid), limit(25));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const docs: ChatThread[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || ''),
            orderRef: String(data.orderRef || ''),
            title: String(data.title || 'Order Chat'),
            partnerName: String(data.partnerName || 'Partner'),
            module: String(data.module || 'market'),
            updatedAt: data.updatedAt instanceof Timestamp
              ? data.updatedAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : 'Now',
          };
        });
        if (docs.length > 0) {
          setChatThreads(docs);
        }
      },
      () => undefined
    );
    return () => unsub();
  }, [firebaseUser, isAdmin]);

  // Subscribe to messages of active Firestore chat thread
  useEffect(() => {
    if (!chatOpen || !activeChatThreadId || !firebaseUser?.emailVerified) return;
    if (activeChatThreadId.startsWith('local-')) return;
    const q = query(collection(db, 'chats', activeChatThreadId, 'messages'), limit(80));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const msgs: ChatMessage[] = snap.docs
          .map((d) => {
            const data = d.data();
            const ts = data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now();
            return {
              id: d.id,
              threadId: activeChatThreadId,
              senderRole: (data.senderRole || 'customer') as ChatMessage['senderRole'],
              senderName: String(data.senderName || 'User'),
              text: String(data.text || ''),
              timestamp: data.createdAt instanceof Timestamp
                ? data.createdAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : 'Just now',
              _ts: ts,
            };
          })
          .sort((a, b) => a._ts - b._ts)
          .map(({ _ts: _, ...rest }) => rest);
        if (msgs.length > 0) {
          setChatMessages((prev) => [
            ...prev.filter((m) => m.threadId !== activeChatThreadId),
            ...msgs,
          ]);
        }
      },
      () => undefined
    );
    return () => unsub();
  }, [chatOpen, activeChatThreadId, firebaseUser]);

  const handleOpenChat = (refCode: string, title: string, partnerName: string, modName: string) => {
    const existing = chatThreads.find((t) => t.orderRef === refCode);
    if (existing) {
      setActiveChatThreadId(existing.id);
      setChatOpen(true);
      return;
    }

    const threadId = `chat-${refCode.replace(/[^a-zA-Z0-9_-]/g, '')}`;
    const newThread: ChatThread = {
      id: firebaseUser?.emailVerified ? threadId : `local-${threadId}`,
      ownerId: firebaseUser?.uid || 'guest',
      orderRef: refCode.slice(0, 32),
      title: title.slice(0, 140),
      partnerName: partnerName.slice(0, 80),
      module: modName.slice(0, 32),
      updatedAt: 'Now',
    };
    setChatThreads((prev) => [newThread, ...prev]);
    setActiveChatThreadId(newThread.id);
    setChatMessages((prev) => [
      ...prev,
      {
        id: `welcome-${Date.now()}`,
        threadId: newThread.id,
        senderRole: 'partner',
        senderName: partnerName,
        text:
          lang === 'ne'
            ? `नमस्ते! अर्डर ${refCode} को बारेमा यहाँ सन्देश पठाउनुहोस्।`
            : `Namaste! I'm assigned to ${refCode}. Feel free to send directions or questions here.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    setChatOpen(true);

    if (firebaseUser?.emailVerified) {
      void setDoc(
        doc(db, 'chats', threadId),
        {
          ownerId: firebaseUser.uid,
          orderRef: newThread.orderRef,
          title: newThread.title,
          partnerName: newThread.partnerName,
          module: newThread.module,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      ).catch(() => undefined);
    }
  };

  const handleSendChatMessage = async (threadId: string, text: string) => {
    const safeText = text.trim().slice(0, 400);
    if (!safeText) return;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const msg: ChatMessage = {
      id: `msg-${Date.now()}`,
      threadId,
      senderRole: 'customer',
      senderName: (profileName || 'SINDU Member').slice(0, 80),
      text: safeText,
      timestamp: nowTime,
    };
    setChatMessages((prev) => [...prev, msg]);

    if (firebaseUser?.emailVerified && !threadId.startsWith('local-')) {
      try {
        await addDoc(collection(db, 'chats', threadId, 'messages'), {
          senderId: firebaseUser.uid,
          senderRole: 'customer',
          senderName: msg.senderName,
          text: safeText,
          createdAt: serverTimestamp(),
        });
        await updateDoc(doc(db, 'chats', threadId), {
          updatedAt: serverTimestamp(),
        }).catch(() => undefined);
      } catch (err) {
        console.warn('Chat sync warning:', err);
      }
    }
  };

  const handleMarketCheckout = (payload: {
    totalNpr: number;
    discountNpr?: number;
    pointsUsed?: number;
    promoCode?: string;
    paymentRail: PaymentRail;
    summaryTitle: string;
    refCode?: string;
  }) => {
    if (payload.paymentRail === 'wallet') {
      void persistWalletBalance(walletBalance - payload.totalNpr);
    }

    const earnedPoints = Math.floor(payload.totalNpr / 100);
    const ptsUsed = payload.pointsUsed || 0;
    setLoyaltyPoints((p) => Math.max(0, p - ptsUsed + earnedPoints));

    // Live stock decrement on checkout
    setStockById((prev) => {
      const next = { ...prev };
      cart.forEach((item) => {
        const current = next[item.product.id] ?? item.product.stockQty ?? 15;
        next[item.product.id] = Math.max(0, current - item.quantity);
      });
      return next;
    });

    if (isAdmin) {
      cart.forEach((item) => {
        if (item.product.isCustom && !item.product.id.startsWith('local-')) {
          const current = stockById[item.product.id] ?? item.product.stockQty ?? 15;
          void updateDoc(doc(db, 'listings', item.product.id), {
            stockQty: Math.max(0, current - item.quantity),
            updatedAt: serverTimestamp(),
          }).catch(() => undefined);
        }
      });
    }

    const promoSuffix = payload.promoCode ? ` · ${payload.promoCode}` : '';
    const refCode = payload.refCode || `SM-${Math.floor(10000 + Math.random() * 90000)}`;
    void addActivity({
      module: 'market',
      title: payload.summaryTitle,
      detail: `SINDU Market · ${selectedRegion}${promoSuffix}`,
      amountNpr: payload.totalNpr,
      paymentLabel: railLabel(payload.paymentRail),
      status: 'Dispatched',
      refCode,
    });
    setCart([]);
  };

  const handleBookRide = (ride: ActiveSinduRide) => {
    if (ride.paymentRail === 'wallet') {
      void persistWalletBalance(walletBalance - ride.fareNpr);
    }
    setActiveRide(ride);
    void pushNotification(
      `Ride booked: ${ride.pickup.name} → ${ride.dropoff.name}`,
      `${ride.driverName} (${ride.driverPlate}) is arriving in ~${ride.etaMinutes} min.`,
      'ride'
    );
  };

  const handleCompleteRide = (ride: ActiveSinduRide) => {
    void addActivity({
      module: 'ride',
      title: `${ride.pickup.name} → ${ride.dropoff.name}`,
      detail: `SINDU Ride (${ride.vehicle.toUpperCase()}) · ${ride.driverName}`,
      amountNpr: ride.fareNpr,
      paymentLabel: railLabel(ride.paymentRail),
      status: 'Completed',
      refCode: ride.id,
    });
    setActiveRide(null);
  };

  const handleBookBusOrParcel = (payload: {
    title: string;
    detail: string;
    amountNpr: number;
    paymentRail: PaymentRail;
    refPrefix: 'BUS' | 'PCL';
  }) => {
    if (payload.paymentRail === 'wallet') {
      void persistWalletBalance(walletBalance - payload.amountNpr);
    }
    const refCode = `${payload.refPrefix}-${Math.floor(10000 + Math.random() * 90000)}`;
    void addActivity({
      module: 'ride',
      title: payload.title,
      detail: payload.detail,
      amountNpr: payload.amountNpr,
      paymentLabel: railLabel(payload.paymentRail),
      status: payload.refPrefix === 'BUS' ? 'Confirmed' : 'Scheduled',
      refCode,
    });
    showToastNotice(
      payload.refPrefix === 'BUS'
        ? `Bus/Jeep seat reserved! Ref ${refCode}`
        : `Parcel courier scheduled! Ref ${refCode}`
    );
  };

  const handleToggleFollowShop = (shopId: string) => {
    const isAlready = followedShopIds.includes(shopId);
    setFollowedShopIds((prev) =>
      isAlready ? prev.filter((id) => id !== shopId) : [...prev, shopId]
    );
    if (firebaseUser?.emailVerified) {
      const ref = doc(db, 'users', firebaseUser.uid, 'follows', shopId);
      if (isAlready) {
        void deleteDoc(ref).catch(() => undefined);
      } else {
        void setDoc(ref, {
          ownerId: firebaseUser.uid,
          shopId,
          createdAt: serverTimestamp(),
        }).catch(() => undefined);
      }
    }
  };

  const handleCreateCommunityPost = async (
    post: Omit<CommunityPost, 'id' | 'ownerId' | 'resolved' | 'timestamp'>
  ) => {
    const localId = `comm-${Date.now()}`;
    const localPost: CommunityPost = {
      ...post,
      id: localId,
      ownerId: firebaseUser?.uid || 'guest-local',
      resolved: false,
      timestamp: 'Just now',
    };
    setCommunityPosts((prev) => [localPost, ...prev]);
    void pushNotification(
      `Community: ${post.title}`,
      `${post.location} · ${post.contactName}`,
      'community'
    );

    if (firebaseUser?.emailVerified) {
      try {
        await addDoc(collection(db, 'community_posts'), {
          ownerId: firebaseUser.uid,
          type: post.type,
          title: post.title.slice(0, 140),
          body: post.body.slice(0, 500),
          location: post.location.slice(0, 120),
          contactName: post.contactName.slice(0, 80),
          contactPhone: post.contactPhone.slice(0, 24),
          ...(post.bloodGroup ? { bloodGroup: post.bloodGroup } : {}),
          ...(post.urgency ? { urgency: post.urgency } : {}),
          ...(post.eventDate ? { eventDate: post.eventDate.slice(0, 40) } : {}),
          resolved: false,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Community post sync warning:', err);
      }
    }
  };

  const handleDeleteCommunityPost = async (id: string) => {
    setCommunityPosts((prev) => prev.filter((p) => p.id !== id));
    if (firebaseUser?.emailVerified && !id.startsWith('comm-')) {
      try {
        await deleteDoc(doc(db, 'community_posts', id));
      } catch (err) {
        console.warn('Community delete warning:', err);
      }
    }
  };

  const handleToggleCommunityResolved = async (id: string, nextResolved: boolean) => {
    setCommunityPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, resolved: nextResolved } : p))
    );
    if (firebaseUser?.emailVerified && !id.startsWith('comm-')) {
      try {
        await updateDoc(doc(db, 'community_posts', id), { resolved: nextResolved });
      } catch (err) {
        console.warn('Community resolve warning:', err);
      }
    }
  };

  const handlePublishBroadcast = async (
    payload: Omit<BroadcastNotice, 'id' | 'authorName' | 'active' | 'timestamp'>
  ) => {
    const localId = `bcast-${Date.now()}`;
    const localItem: BroadcastNotice = {
      ...payload,
      id: localId,
      authorName: profileName || 'SINDU Admin',
      active: true,
      timestamp: 'Just now',
    };
    setBroadcasts((prev) => [localItem, ...prev]);
    void pushNotification(payload.title, payload.message, payload.targetVertical);

    if (isAdmin && firebaseUser?.emailVerified) {
      try {
        await addDoc(collection(db, 'broadcasts'), {
          title: payload.title,
          message: payload.message,
          severity: payload.severity,
          targetVertical: payload.targetVertical,
          authorName: localItem.authorName.slice(0, 80),
          active: true,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Broadcast sync warning:', err);
      }
    }
  };

  const handleDeleteBroadcast = async (id: string) => {
    setBroadcasts((prev) => prev.filter((b) => b.id !== id));
    if (isAdmin && !id.startsWith('bcast-')) {
      try {
        await deleteDoc(doc(db, 'broadcasts', id));
      } catch (err) {
        console.warn('Broadcast delete warning:', err);
      }
    }
  };

  const handleRentInquiry = (listing: RentListing, contactPhone: string) => {
    void addActivity({
      module: 'rent',
      title: `Inquiry: ${listing.title}`,
      detail: `${listing.location} · ${contactPhone}`,
      amountNpr: 0,
      paymentLabel: 'Verified Visit',
      status: 'Scheduled',
      refCode: `RN-${Math.floor(1000 + Math.random() * 9000)}`,
    });
  };

  const handleBookStay = (payload: {
    property: StayProperty;
    nights: number;
    totalNpr: number;
    paymentRail: PaymentRail;
  }) => {
    if (payload.paymentRail === 'wallet') {
      void persistWalletBalance(walletBalance - payload.totalNpr);
    }
    void addActivity({
      module: 'stay',
      title: `${payload.property.name} (${payload.nights}N)`,
      detail: payload.property.location,
      amountNpr: payload.totalNpr,
      paymentLabel: railLabel(payload.paymentRail),
      status: 'Confirmed',
      refCode: `SS-${Math.floor(10000 + Math.random() * 90000)}`,
    });
  };

  const handleTopUp = (
    amountNpr: number,
    rail: 'eSewa' | 'Khalti' | 'FonePay' | 'Bank Card'
  ) => {
    void persistWalletBalance(walletBalance + amountNpr);
    void addActivity({
      module: 'topup',
      title: `Wallet Top-Up (${rail})`,
      detail: 'Available Balance Credited',
      amountNpr,
      paymentLabel: rail,
      status: 'Credited',
      refCode: `WL-${Math.floor(10000 + Math.random() * 90000)}`,
    });
  };

  const handleUpdateOrderStatus = async (orderId: string, nextStatus: OrderStatus) => {
    const target = activities.find((a) => a.id === orderId);
    setActivities((prev) =>
      prev.map((row) => (row.id === orderId ? { ...row, status: nextStatus } : row))
    );

    if (target) {
      void pushNotification(
        `Status updated: ${target.refCode}`,
        `${target.title} is now marked "${nextStatus}".`,
        target.module
      );
    }

    const isLocalSample = orderId.startsWith('s-');
    if (firebaseUser?.emailVerified && !isLocalSample) {
      const ownerAllowedStatuses: OrderStatus[] = ['Completed', 'Cancelled', 'In Transit'];
      const canCloudUpdate =
        isAdmin ||
        (target?.ownerId === firebaseUser.uid &&
          target.status !== 'Completed' &&
          target.status !== 'Cancelled' &&
          ownerAllowedStatuses.includes(nextStatus));

      if (canCloudUpdate) {
        try {
          await updateDoc(doc(db, 'orders', orderId), {
            status: nextStatus,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          console.warn('Order status update warning:', err);
          showToastNotice('Updated locally. Admin role is required for this status change.');
        }
      }
    }
  };

  const handleCreateListing = async (
    payload: Omit<MarketplaceListing, 'id' | 'createdBy' | 'status'>
  ) => {
    if (isAdmin && firebaseUser) {
      try {
        const ref = await addDoc(collection(db, 'listings'), {
          ...payload,
          createdBy: firebaseUser.uid,
          status: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        if (typeof payload.stockQty === 'number') {
          setStockById((prev) => ({ ...prev, [ref.id]: payload.stockQty as number }));
        }
        void pushNotification(
          `Listing published: ${payload.title}`,
          `Added live to ${payload.module.toUpperCase()} · ${payload.priceLabel}`,
          payload.module
        );
        return;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'listings');
      }
    }

    const id = `local-${Date.now()}`;
    const localListing: MarketplaceListing = {
      ...payload,
      id,
      createdBy: firebaseUser?.uid || 'guest-preview',
      status: 'active',
    };
    setCustomListings((prev) => [localListing, ...prev]);
    if (typeof payload.stockQty === 'number') {
      setStockById((prev) => ({ ...prev, [id]: payload.stockQty as number }));
    }
  };

  const handleUpdateListing = async (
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
  ) => {
    setCustomListings((prev) =>
      prev.map((item) => (item.id === listingId ? { ...item, ...patch } : item))
    );
    if (typeof patch.stockQty === 'number') {
      setStockById((prev) => ({ ...prev, [listingId]: patch.stockQty as number }));
    }
    if (isAdmin && !listingId.startsWith('local-')) {
      try {
        await updateDoc(doc(db, 'listings', listingId), {
          ...patch,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Listing update warning:', err);
      }
    }
  };

  const handleDeleteListing = async (listingId: string) => {
    setCustomListings((prev) => prev.filter((item) => item.id !== listingId));
    if (isAdmin && !listingId.startsWith('local-')) {
      try {
        await deleteDoc(doc(db, 'listings', listingId));
      } catch (err) {
        console.warn('Listing delete warning:', err);
      }
    }
  };

  const handleSubmitPartnerApp = async (
    payload: Omit<PartnerApplication, 'id' | 'ownerId' | 'status' | 'timestamp'>
  ) => {
    const localApp: PartnerApplication = {
      ...payload,
      id: `app-${Date.now()}`,
      ownerId: firebaseUser?.uid || 'guest',
      status: 'pending',
      timestamp: new Date().toLocaleDateString(),
    };
    setPartnerApps((prev) => [localApp, ...prev]);

    void pushNotification(
      `Partner request submitted: ${payload.businessName}`,
      `Role: ${payload.role.replace('_', ' ')} · Awaiting ERP approval.`,
      'partners'
    );

    if (firebaseUser?.emailVerified) {
      try {
        await addDoc(collection(db, 'partner_applications'), {
          ownerId: firebaseUser.uid,
          businessName: payload.businessName,
          ownerName: payload.ownerName,
          phone: payload.phone,
          role: payload.role,
          region: payload.region,
          vehicleOrLicense: payload.vehicleOrLicense,
          note: payload.note,
          status: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Partner application sync warning:', err);
      }
    }
  };

  const handleReviewPartnerApp = async (
    appId: string,
    status: PartnerApplication['status'],
    note?: string
  ) => {
    setPartnerApps((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status, note: note ?? a.note } : a))
    );
    if (isAdmin && !appId.startsWith('app-')) {
      try {
        await updateDoc(doc(db, 'partner_applications', appId), {
          status,
          ...(note !== undefined ? { note } : {}),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Partner review sync warning:', err);
      }
    }
  };

  const handleRequestPayout = async (
    payload: Omit<PayoutRequest, 'id' | 'ownerId' | 'status' | 'referenceNote' | 'timestamp'>
  ) => {
    const localReq: PayoutRequest = {
      ...payload,
      id: `pay-${Date.now()}`,
      ownerId: firebaseUser?.uid || 'guest',
      status: 'requested',
      referenceNote: '',
      timestamp: new Date().toLocaleDateString(),
    };
    setPayoutRequests((prev) => [localReq, ...prev]);

    void pushNotification(
      `Payout requested: NPR ${payload.amountNpr.toLocaleString()}`,
      `${payload.method.toUpperCase()} · ${payload.accountDetail} · Awaiting ERP settlement.`,
      'partners'
    );

    if (firebaseUser?.emailVerified) {
      try {
        await addDoc(collection(db, 'payout_requests'), {
          ownerId: firebaseUser.uid,
          partnerName: payload.partnerName,
          role: payload.role,
          amountNpr: payload.amountNpr,
          method: payload.method,
          accountDetail: payload.accountDetail,
          status: 'requested',
          referenceNote: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Payout request sync warning:', err);
      }
    }
  };

  const handleUpdatePayoutStatus = async (
    reqId: string,
    status: PayoutRequest['status'],
    referenceNote: string
  ) => {
    const safeNote = referenceNote.trim().slice(0, 200);
    setPayoutRequests((prev) =>
      prev.map((p) => (p.id === reqId ? { ...p, status, referenceNote: safeNote } : p))
    );
    if (isAdmin && !reqId.startsWith('pay-')) {
      try {
        await updateDoc(doc(db, 'payout_requests', reqId), {
          status,
          referenceNote: safeNote,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Payout status update warning:', err);
        showToastNotice('Updated locally. Admin access is required to settle payouts in Firestore.');
      }
    }
    showToastNotice(`Payout marked as ${status.toUpperCase()}.`);
  };

  const handleAddAddress = async (addr: Omit<SavedAddress, 'id'>) => {
    const localId = `addr-${Date.now()}`;
    const entry: SavedAddress = { ...addr, id: localId };
    setSavedAddresses((prev) =>
      addr.isDefault ? [entry, ...prev.map((a) => ({ ...a, isDefault: false }))] : [entry, ...prev]
    );
    if (firebaseUser?.emailVerified) {
      try {
        await addDoc(collection(db, 'users', firebaseUser.uid, 'addresses'), {
          ownerId: firebaseUser.uid,
          label: addr.label.slice(0, 40),
          region: addr.region.slice(0, 80),
          streetLandmark: addr.streetLandmark.slice(0, 160),
          phone: addr.phone.slice(0, 24),
          isDefault: addr.isDefault,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Address sync warning:', err);
      }
    }
  };

  const handleDeleteAddress = (id: string) => {
    setSavedAddresses((prev) => prev.filter((a) => a.id !== id));
    if (firebaseUser?.emailVerified && !id.startsWith('addr-')) {
      void deleteDoc(doc(db, 'users', firebaseUser.uid, 'addresses', id)).catch(() => undefined);
    }
  };

  const handleSetDefaultAddress = (id: string) => {
    setSavedAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
    if (firebaseUser?.emailVerified && !id.startsWith('addr-')) {
      savedAddresses.forEach((a) => {
        if (!a.id.startsWith('addr-')) {
          void updateDoc(doc(db, 'users', firebaseUser.uid, 'addresses', a.id), {
            isDefault: a.id === id,
          }).catch(() => undefined);
        }
      });
    }
  };

  const handleReorderOrder = (order: ActivityEntry) => {
    const lowerTitle = order.title.toLowerCase();
    const matched = MARKET_PRODUCTS.find(
      (p) => lowerTitle.includes(p.name.toLowerCase()) || p.name.toLowerCase().includes(lowerTitle)
    );
    if (matched) {
      handleAddToCart(matched);
      showToastNotice(`Added "${matched.name}" back to your cart!`);
    } else if (order.module === 'agri') {
      navigateToPage('agri');
      showToastNotice(`Opened SINDU Agri to reorder "${order.title}".`);
      return;
    } else {
      const synthetic: MarketProduct = {
        id: `reorder-${order.refCode}`,
        name: order.title.slice(0, 80),
        vendor: 'SINDU Market Reorder',
        category: 'home',
        priceNpr: Math.max(100, order.amountNpr || 450),
        rating: '4.8',
        stockQty: 20,
      };
      handleAddToCart(synthetic);
      showToastNotice(`Added "${order.title}" back to your cart!`);
    }
    navigateToPage('market');
  };

  const handleToggleWishlist = (item: Omit<WishlistEntry, 'id'>) => {
    const existing = wishlist.find((w) => w.targetId === item.targetId);
    if (existing) {
      setWishlist((prev) => prev.filter((w) => w.id !== existing.id));
      if (firebaseUser?.emailVerified && !existing.id.startsWith('wish-')) {
        void deleteDoc(doc(db, 'users', firebaseUser.uid, 'wishlist', existing.id)).catch(
          () => undefined
        );
      }
      return;
    }

    const localEntry: WishlistEntry = { ...item, id: `wish-${Date.now()}` };
    setWishlist((prev) => [localEntry, ...prev]);

    if (firebaseUser?.emailVerified) {
      void addDoc(collection(db, 'users', firebaseUser.uid, 'wishlist'), {
        ownerId: firebaseUser.uid,
        targetId: item.targetId,
        module: item.module,
        title: item.title.slice(0, 120),
        subtitle: item.subtitle.slice(0, 160),
        priceLabel: item.priceLabel.slice(0, 60),
        createdAt: serverTimestamp(),
      }).catch((err) => console.warn('Wishlist sync warning:', err));
    }
  };

  const handleRemoveWishlist = (itemId: string) => {
    setWishlist((prev) => prev.filter((w) => w.id !== itemId));
    if (firebaseUser?.emailVerified && !itemId.startsWith('wish-')) {
      void deleteDoc(doc(db, 'users', firebaseUser.uid, 'wishlist', itemId)).catch(() => undefined);
    }
  };

  const handleSubmitReview = async (payload: {
    targetId: string;
    targetTitle: string;
    module: ReviewEntry['module'];
    rating: number;
    comment: string;
  }) => {
    const localRev: ReviewEntry = {
      id: `rev-${Date.now()}`,
      ownerId: firebaseUser?.uid || 'guest',
      targetId: payload.targetId,
      targetTitle: payload.targetTitle.slice(0, 120),
      module: payload.module,
      authorName: (profileName || 'SINDU Member').slice(0, 80),
      rating: Math.max(1, Math.min(5, payload.rating)),
      comment: payload.comment.slice(0, 300),
      timestamp: 'Just now',
    };
    setReviews((prev) => [localRev, ...prev]);

    if (firebaseUser?.emailVerified) {
      try {
        await addDoc(collection(db, 'reviews'), {
          ownerId: firebaseUser.uid,
          targetId: localRev.targetId,
          targetTitle: localRev.targetTitle,
          module: localRev.module,
          authorName: localRev.authorName,
          rating: localRev.rating,
          comment: localRev.comment,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Review sync warning:', err);
      }
    }
  };

  const handleMarkAllRead = async () => {
    const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

    if (firebaseUser?.emailVerified && unreadIds.length > 0) {
      try {
        const batch = writeBatch(db);
        unreadIds.forEach((id) => {
          if (!id.startsWith('n-')) {
            batch.update(doc(db, 'users', firebaseUser.uid, 'notifications', id), { read: true });
          }
        });
        await batch.commit();
      } catch (err) {
        console.warn('Mark notifications read warning:', err);
      }
    }
  };

  const searchHits = useMemo<SearchHit[]>(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return [];
    const results: SearchHit[] = [];

    SINDU_ECOSYSTEM_TILES.forEach((t) => {
      if (
        t.title.toLowerCase().includes(q) ||
        t.nepaliTitle.includes(q) ||
        t.subtitle.toLowerCase().includes(q)
      ) {
        results.push({
          id: `tile-${t.id}`,
          module: t.id,
          categoryLabel: 'Service',
          title: lang === 'ne' ? t.nepaliTitle : t.title,
          subtitle: lang === 'ne' ? t.nepaliSubtitle : t.subtitle,
        });
      }
    });

    if ('partner vendor driver'.includes(q) || q.includes('partner') || q.includes('vendor')) {
      results.push({
        id: 'hub-partners',
        module: 'partners',
        categoryLabel: 'Portals',
        title: copy.partnersTitle,
        subtitle: copy.partnersSubtitle,
      });
    }

    MARKET_PRODUCTS.forEach((p) => {
      if (p.name.toLowerCase().includes(q) || p.vendor.toLowerCase().includes(q)) {
        results.push({
          id: `prod-${p.id}`,
          module: 'market',
          categoryLabel: 'Market',
          title: p.name,
          subtitle: `${p.vendor} · Rs. ${p.priceNpr.toLocaleString()}`,
        });
      }
    });

    customListings
      .filter((l) => l.status === 'active')
      .forEach((l) => {
        if (
          l.title.toLowerCase().includes(q) ||
          l.location.toLowerCase().includes(q) ||
          l.category.toLowerCase().includes(q)
        ) {
          results.push({
            id: `cl-${l.id}`,
            module: l.module,
            categoryLabel: l.module.toUpperCase(),
            title: l.title,
            subtitle: `${l.location} · ${l.priceLabel}`,
          });
        }
      });

    ROUTE_LOCATIONS.forEach((loc) => {
      if (loc.name.toLowerCase().includes(q) || loc.nepaliName.includes(q)) {
        results.push({
          id: `loc-${loc.id}`,
          module: 'ride',
          categoryLabel: 'Ride Hub',
          title: lang === 'ne' ? loc.nepaliName : loc.name,
          subtitle: `${loc.region} Corridor`,
        });
      }
    });

    RENT_LISTINGS.forEach((r) => {
      if (r.title.toLowerCase().includes(q) || r.location.toLowerCase().includes(q)) {
        results.push({
          id: `rent-${r.id}`,
          module: 'rent',
          categoryLabel: 'Rent',
          title: r.title,
          subtitle: `${r.location} · ${r.priceLabel}`,
        });
      }
    });

    STAY_PROPERTIES.forEach((s) => {
      if (s.name.toLowerCase().includes(q) || s.location.toLowerCase().includes(q)) {
        results.push({
          id: `stay-${s.id}`,
          module: 'stay',
          categoryLabel: 'Stay',
          title: s.name,
          subtitle: `${s.location} · Rs. ${s.pricePerNightNpr.toLocaleString()}/night`,
        });
      }
    });

    AGRI_ITEMS.forEach((a) => {
      if (a.title.toLowerCase().includes(q) || a.type.toLowerCase().includes(q)) {
        results.push({
          id: `agri-${a.id}`,
          module: 'agri',
          categoryLabel: 'Agri',
          title: a.title,
          subtitle: `${a.type} · Rs. ${a.priceNpr.toLocaleString()}`,
        });
      }
    });

    EXPLORE_DESTINATIONS.forEach((e) => {
      if (e.name.toLowerCase().includes(q) || e.region.toLowerCase().includes(q)) {
        results.push({
          id: `exp-${e.id}`,
          module: 'explore',
          categoryLabel: 'Explore',
          title: e.name,
          subtitle: `${e.region} · ${e.duration}`,
        });
      }
    });

    DOORSTEP_SERVICES.forEach((srv) => {
      if (srv.name.toLowerCase().includes(q) || srv.tasks.toLowerCase().includes(q)) {
        results.push({
          id: `srv-${srv.id}`,
          module: 'services',
          categoryLabel: 'Services',
          title: srv.name,
          subtitle: srv.rateLabel,
        });
      }
    });

    return results.slice(0, 8);
  }, [globalSearch, customListings, lang, copy.partnersTitle, copy.partnersSubtitle]);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0b1424] text-slate-900 dark:text-slate-100 pb-20 md:pb-0">
      {/* Google Maps Demo Key Quota Banner (Case A) */}
      {mapsQuotaExceeded && (
        <div
          role="alert"
          className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-xs text-amber-950 print:hidden"
        >
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-medium">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              Google Maps Demo Key quota reached. Map previews may use the corridor schematic
              fallback.
            </span>
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noreferrer"
              className="font-semibold underline text-amber-900 hover:text-amber-700"
            >
              Learn how to switch to your own key
            </a>
          </div>
        </div>
      )}

      {/* Header — Minimal Pure White Matching firiri.app */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0b1424]/95 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 print:hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigateToPage('home')}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 group"
          >
            <svg viewBox="0 0 28 28" className="w-6 h-6 shrink-0" aria-hidden="true">
              <path d="M14 2 C9 9, 8 17, 14 26 C20 17, 19 9, 14 2 Z" fill="#1E8A3E" />
              <path d="M14 5 C11 10, 11 15, 14 20 C17 15, 17 10, 14 5 Z" fill="#F5A623" />
            </svg>
            <span className="font-display text-base font-bold tracking-[0.22em] text-[#1E8A3E]">
              SINDU
            </span>
          </button>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-700 dark:text-slate-200">
            <button
              type="button"
              onClick={() => {
                navigateToPage('home');
                setTimeout(() => {
                  document.getElementById('services-section')?.scrollIntoView({ behavior: 'smooth' });
                }, 60);
              }}
              className="hover:text-[#1E8A3E] transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'ne' ? 'सेवाहरू' : 'Services'}
            </button>
            <button
              type="button"
              onClick={() => {
                navigateToPage('home');
                setTimeout(() => {
                  document.getElementById('how-it-works-section')?.scrollIntoView({ behavior: 'smooth' });
                }, 60);
              }}
              className="hover:text-[#1E8A3E] transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'ne' ? 'कसरी काम गर्छ' : 'How It Works'}
            </button>
            <button
              type="button"
              onClick={() => {
                navigateToPage('home');
                setTimeout(() => {
                  document.getElementById('features-section')?.scrollIntoView({ behavior: 'smooth' });
                }, 60);
              }}
              className="hover:text-[#1E8A3E] transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'ne' ? 'विशेषता' : 'Features'}
            </button>
            <button
              type="button"
              onClick={() => navigateToPage('partners')}
              className={`hover:text-[#1E8A3E] transition-colors whitespace-nowrap shrink-0 ${
                activePage === 'partners' ? 'text-[#1E8A3E] font-semibold' : ''
              }`}
            >
              {copy.navPartners}
            </button>
            <button
              type="button"
              onClick={() => navigateToPage('admin')}
              className={`hover:text-[#1E8A3E] transition-colors whitespace-nowrap shrink-0 ${
                activePage === 'admin' ? 'text-[#1E8A3E] font-semibold' : ''
              }`}
            >
              {copy.navAdmin}
            </button>
          </nav>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label="Toggle dark mode"
              className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'en' ? 'ne' : 'en'))}
              aria-label="Toggle language between English and Nepali"
              className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <span>{lang === 'en' ? 'ने' : 'EN'}</span>
            </button>

            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              aria-label={copy.notificationsTitle}
              className="relative w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[14px] h-[14px] px-1 rounded-full bg-[#1E8A3E] text-white text-[9px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setChatOpen(true)}
              aria-label="Open partner and driver chat"
              className="hidden sm:flex relative w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 items-center justify-center text-slate-600 dark:text-slate-300 shrink-0"
            >
              <MessageSquare className="w-4 h-4" />
              {chatThreads.length > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[14px] h-[14px] px-1 rounded-full bg-[#F5A623] text-white text-[9px] font-bold flex items-center justify-center">
                  {chatThreads.length}
                </span>
              )}
            </button>

            {firebaseUser ? (
              <button
                type="button"
                onClick={() => navigateToPage('wallet')}
                className="hidden sm:inline-flex text-xs font-semibold font-mono tabular-nums text-[#1E8A3E] hover:underline px-2 py-1 whitespace-nowrap shrink-0"
              >
                Rs. {walletBalance.toLocaleString()}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleSignIn()}
                className="hidden sm:inline-flex text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-[#1E8A3E] px-2 py-1 whitespace-nowrap shrink-0"
              >
                {lang === 'ne' ? 'लगइन' : 'Login'}
              </button>
            )}

            <button
              type="button"
              onClick={() => navigateToPage('stay')}
              className="min-h-[38px] px-4 py-1.5 rounded-full bg-[#F5A623] hover:bg-[#E09518] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 shadow-sm"
            >
              <Hotel className="w-3.5 h-3.5 shrink-0" />
              <span>{lang === 'ne' ? 'सिन्धु होटल' : 'Go to SINDU Hotels'}</span>
            </button>
          </div>
        </div>
      </header>

      {authNotice && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-3 print:hidden">
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-800 flex items-center justify-between gap-3">
            <span>{authNotice}</span>
            <button
              type="button"
              onClick={() => setAuthNotice(null)}
              className="text-slate-400 hover:text-slate-700"
              aria-label="Dismiss notice"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <main id="top" className="flex-1 print:hidden">
        {/* Mobile Global Search */}
        {activePage !== 'home' && (
        <div className="md:hidden max-w-7xl mx-auto px-4 pt-4 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-7 top-7 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder={copy.searchPlaceholder}
            className="w-full min-h-[42px] pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
          />
          {globalSearch.trim().length > 0 && (
            <div className="mt-1.5 rounded-2xl border border-slate-200 bg-white shadow-lg overflow-hidden">
              {searchHits.length === 0 ? (
                <p className="p-3 text-xs text-slate-500">{copy.searchNoResults}</p>
              ) : (
                <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
                  {searchHits.map((hit) => (
                    <button
                      key={hit.id}
                      type="button"
                      onClick={() => {
                        navigateToPage(hit.module);
                        setGlobalSearch('');
                      }}
                      className="w-full px-4 py-2.5 text-left hover:bg-orange-50 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{hit.title}</p>
                        <p className="text-[11px] text-slate-500 truncate">{hit.subtitle}</p>
                      </div>
                      <span className="text-[10px] font-semibold text-orange-700 shrink-0">
                        {hit.categoryLabel}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        )}

        {activePage === 'home' ? (
          <HomePageView
            lang={lang}
            selectedRegion={selectedRegion}
            onChangeRegion={setSelectedRegion}
            walletBalance={walletBalance}
            cartItemCount={cartItemCount}
            activeRide={activeRide}
            ordersCount={activities.length}
            customListingsCount={customListings.length}
            heroImgBroken={heroImgBroken}
            onHeroImgError={() => setHeroImgBroken(true)}
            onNavigate={navigateToPage}
            onOpenEmergencyHub={() => setEmergencyOpen(true)}
            broadcasts={broadcasts}
          />
        ) : (
          <VerticalPageShell
            activeModule={activePage}
            lang={lang}
            onGoHome={() => navigateToPage('home')}
            onNavigate={navigateToPage}
            metricLabel={
              activePage === 'market'
                ? 'Cart Items'
                : activePage === 'ride'
                  ? 'Ride Status'
                  : activePage === 'partners'
                    ? 'Applications'
                    : activePage === 'wallet'
                      ? 'Available Balance'
                      : activePage === 'admin'
                        ? 'Tracked Ledger'
                        : 'Wallet Balance'
            }
            metricValue={
              activePage === 'market'
                ? `${cartItemCount}`
                : activePage === 'ride'
                  ? activeRide
                    ? `~${activeRide.etaMinutes} min`
                    : 'Ready'
                  : activePage === 'partners'
                    ? `${partnerApps.length}`
                    : activePage === 'admin'
                      ? `${activities.length} ops`
                      : `Rs. ${walletBalance.toLocaleString()}`
            }
          >
            {activePage === 'market' && (
              <MarketView
                lang={lang}
                walletBalance={walletBalance}
                loyaltyPoints={loyaltyPoints}
                cart={cart}
                customListings={customListings}
                stockById={stockById}
                wishlist={wishlist}
                reviews={reviews}
                followedShopIds={followedShopIds}
                onToggleFollowShop={handleToggleFollowShop}
                onToggleWishlist={handleToggleWishlist}
                onSubmitReview={handleSubmitReview}
                onAddToCart={handleAddToCart}
                onUpdateQty={handleUpdateCartQty}
                onOpenListingDetail={setDetailItem}
                onRequestQrCheckout={(p) =>
                  setPendingQrCheckout({
                    ...p,
                    refCode: `SM-${Math.floor(10000 + Math.random() * 90000)}`,
                  })
                }
                onCheckout={handleMarketCheckout}
              />
            )}

            {activePage === 'ride' && (
              <RideView
                lang={lang}
                walletBalance={walletBalance}
                activeRide={activeRide}
                onBookRide={handleBookRide}
                onUpdateRide={setActiveRide}
                onCompleteRide={handleCompleteRide}
                onBookBusOrParcel={handleBookBusOrParcel}
                onOpenRideChat={(ride) =>
                  handleOpenChat(
                    ride.id,
                    `${ride.pickup.name} → ${ride.dropoff.name}`,
                    ride.driverName,
                    'ride'
                  )
                }
              />
            )}

            {activePage === 'rent' && (
              <RentView
                lang={lang}
                customListings={customListings}
                wishlist={wishlist}
                reviews={reviews}
                onToggleWishlist={handleToggleWishlist}
                onSubmitReview={handleSubmitReview}
                onOpenListingDetail={setDetailItem}
                onBookInquiry={handleRentInquiry}
              />
            )}

            {activePage === 'stay' && (
              <StayView
                lang={lang}
                walletBalance={walletBalance}
                customListings={customListings}
                wishlist={wishlist}
                reviews={reviews}
                onToggleWishlist={handleToggleWishlist}
                onSubmitReview={handleSubmitReview}
                onOpenListingDetail={setDetailItem}
                onBookStay={handleBookStay}
              />
            )}

            {activePage === 'green' && (
              <GreenView
                lang={lang}
                onScheduleRecycle={(material, hub) => {
                  void persistWalletBalance(walletBalance + 50);
                  void addActivity({
                    module: 'green',
                    title: `Eco Pickup: ${material}`,
                    detail: hub,
                    amountNpr: 50,
                    paymentLabel: 'Green Credit',
                    status: 'Credited',
                    refCode: `SG-${Math.floor(1000 + Math.random() * 9000)}`,
                  });
                }}
              />
            )}

            {activePage === 'agri' && (
              <AgriView
                lang={lang}
                onOrderAgri={(title, priceNpr) => {
                  void addActivity({
                    module: 'agri',
                    title,
                    detail: `SINDU Agri · ${selectedRegion}`,
                    amountNpr: priceNpr,
                    paymentLabel: 'eSewa / COD',
                    status: 'Ordered',
                    refCode: `SA-${Math.floor(1000 + Math.random() * 9000)}`,
                  });
                }}
              />
            )}

            {activePage === 'explore' && (
              <ExploreView
                lang={lang}
                wishlist={wishlist}
                reviews={reviews}
                onToggleWishlist={handleToggleWishlist}
                onSubmitReview={handleSubmitReview}
                onOpenListingDetail={setDetailItem}
                onSaveTrip={(destinationName) => {
                  void addActivity({
                    module: 'explore',
                    title: `Trip Plan: ${destinationName}`,
                    detail: 'SINDU Explore Saved Itinerary',
                    amountNpr: 0,
                    paymentLabel: 'Saved Plan',
                    status: 'Saved',
                    refCode: `SE-${Math.floor(1000 + Math.random() * 9000)}`,
                  });
                }}
              />
            )}

            {activePage === 'services' && (
              <ServicesView
                lang={lang}
                customListings={customListings}
                reviews={reviews}
                onSubmitReview={handleSubmitReview}
                onBookService={(serviceName, slot, address) => {
                  void addActivity({
                    module: 'services',
                    title: `Service: ${serviceName}`,
                    detail: `${address} · ${slot}`,
                    amountNpr: 350,
                    paymentLabel: 'Pay on Visit',
                    status: 'Assigned',
                    refCode: `SV-${Math.floor(1000 + Math.random() * 9000)}`,
                  });
                }}
              />
            )}

            {activePage === 'community' && (
              <CommunityHubView
                lang={lang}
                posts={communityPosts}
                currentUserId={firebaseUser?.uid || 'guest-local'}
                currentUserName={profileName}
                isAdmin={isAdmin}
                onCreatePost={handleCreateCommunityPost}
                onDeletePost={handleDeleteCommunityPost}
                onToggleResolved={handleToggleCommunityResolved}
              />
            )}

            {activePage === 'partners' && (
              <PartnerPortalView
                lang={lang}
                isSignedIn={Boolean(firebaseUser)}
                profileName={profileName}
                profilePhone={profilePhone}
                profileRegion={selectedRegion}
                activeRide={activeRide}
                activities={activities}
                customListings={customListings}
                stockById={stockById}
                partnerApps={partnerApps}
                payoutRequests={payoutRequests}
                onSignIn={() => void handleSignIn()}
                onUpdateRide={setActiveRide}
                onCompleteRide={handleCompleteRide}
                onUpdateOrderStatus={handleUpdateOrderStatus}
                onSubmitApplication={handleSubmitPartnerApp}
                onRequestPayout={handleRequestPayout}
                onAdjustStock={handleAdjustStock}
                onOpenInvoiceForOrder={handleOpenInvoiceForOrder}
                onOpenPackingSlip={(ord) => setPackingSlipOrder(ord)}
                onCreateListing={handleCreateListing}
              />
            )}

            {activePage === 'wallet' && (
              <WalletProfileView
                lang={lang}
                firebaseUser={firebaseUser}
                profileName={profileName}
                profilePhone={profilePhone}
                profileRegion={selectedRegion}
                walletBalance={walletBalance}
                loyaltyPoints={loyaltyPoints}
                referralCode={referralCode}
                activities={activities}
                wishlist={wishlist}
                savedAddresses={savedAddresses}
                onSignIn={() => void handleSignIn()}
                onSignOut={() => void handleSignOut()}
                onSaveProfile={(name, phone, region) => void handleSaveProfile(name, phone, region)}
                onTopUp={handleTopUp}
                onClaimReferralBonus={handleClaimReferralBonus}
                onRemoveWishlist={handleRemoveWishlist}
                onAddAddress={handleAddAddress}
                onDeleteAddress={handleDeleteAddress}
                onSetDefaultAddress={handleSetDefaultAddress}
                onReorderOrder={handleReorderOrder}
                onNavigateModule={navigateToPage}
                onOpenInvoiceForOrder={handleOpenInvoiceForOrder}
                onOpenPackingSlip={(ord) => setPackingSlipOrder(ord)}
                onOpenTrackOrder={(ord) => setTrackedOrder(ord)}
                onOpenChatForOrder={(ord) =>
                  handleOpenChat(
                    ord.refCode,
                    ord.title,
                    ord.module === 'ride'
                      ? activeRide?.driverName || 'Rajesh Thapa (Captain)'
                      : 'Sindhu Partner Desk',
                    ord.module
                  )
                }
              />
            )}

            {activePage === 'admin' && (
              <PlatformErpView
                lang={lang}
                isAdmin={isAdmin}
                isSignedIn={Boolean(firebaseUser)}
                walletBalance={walletBalance}
                activeRide={activeRide}
                activities={activities}
                customListings={customListings}
                stockById={stockById}
                invoices={invoices}
                partnerApps={partnerApps}
                payoutRequests={payoutRequests}
                onSignIn={() => void handleSignIn()}
                onNavigateVertical={navigateToPage}
                onUpdateOrderStatus={handleUpdateOrderStatus}
                onCreateListing={handleCreateListing}
                onUpdateListing={handleUpdateListing}
                onAdjustStock={handleAdjustStock}
                onDeleteListing={handleDeleteListing}
                onReviewPartnerApp={handleReviewPartnerApp}
                onUpdatePayoutStatus={handleUpdatePayoutStatus}
                onOpenInvoiceForOrder={handleOpenInvoiceForOrder}
                onOpenPackingSlip={(ord) => setPackingSlipOrder(ord)}
                onOpenExistingInvoice={(inv) => setActiveInvoice(inv)}
                broadcasts={broadcasts}
                onPublishBroadcast={handlePublishBroadcast}
                onDeleteBroadcast={handleDeleteBroadcast}
              />
            )}
          </VerticalPageShell>
        )}
      </main>

      {/* Footer — Pure White with Himalayan Mountain Silhouette Matching firiri.app */}
      <footer className="bg-white dark:bg-[#0b1424] border-t border-slate-100 dark:border-slate-800 print:hidden overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-6 space-y-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-xs">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2">
                <svg viewBox="0 0 28 28" className="w-5 h-5 shrink-0" aria-hidden="true">
                  <path d="M14 2 C9 9, 8 17, 14 26 C20 17, 19 9, 14 2 Z" fill="#1E8A3E" />
                  <path d="M14 5 C11 10, 11 15, 14 20 C17 15, 17 10, 14 5 Z" fill="#F5A623" />
                </svg>
                <span className="font-display text-sm font-bold tracking-[0.22em] text-[#1E8A3E]">
                  SINDU
                </span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs">
                {lang === 'ne'
                  ? 'दैनिक सेवाका लागि तपाईंको भरपर्दो स्थानीय डिजिटल साथी।'
                  : 'Your complete daily companion for everyday local services across Sindhupalchok and Nepal.'}
              </p>
            </div>

            <div className="space-y-2.5">
              <p className="font-bold text-slate-900 dark:text-white">
                {lang === 'ne' ? 'नेभिगेसन' : 'Navigation'}
              </p>
              <div className="flex flex-col items-start gap-2 text-slate-500 dark:text-slate-400">
                <button type="button" onClick={() => navigateToPage('home')} className="hover:text-[#1E8A3E]">
                  Home
                </button>
                <button type="button" onClick={() => navigateToPage('market')} className="hover:text-[#1E8A3E]">
                  Services &amp; Market
                </button>
                <button type="button" onClick={() => navigateToPage('ride')} className="hover:text-[#1E8A3E]">
                  Ride, Bus &amp; Parcel
                </button>
                <button type="button" onClick={() => navigateToPage('stay')} className="hover:text-[#1E8A3E]">
                  Hotels &amp; Stays
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="font-bold text-slate-900 dark:text-white">
                {lang === 'ne' ? 'स्रोतहरू' : 'Resources'}
              </p>
              <div className="flex flex-col items-start gap-2 text-slate-500 dark:text-slate-400">
                <button type="button" onClick={() => navigateToPage('community')} className="hover:text-[#1E8A3E]">
                  Community &amp; Blood Board
                </button>
                <button type="button" onClick={() => navigateToPage('agri')} className="hover:text-[#1E8A3E]">
                  AI Agri Advisor
                </button>
                <button type="button" onClick={() => navigateToPage('partners')} className="hover:text-[#1E8A3E]">
                  Partner Portal
                </button>
                <button type="button" onClick={() => navigateToPage('admin')} className="hover:text-[#1E8A3E]">
                  Platform ERP
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="font-bold text-slate-900 dark:text-white">
                {lang === 'ne' ? 'सम्पर्क' : 'Contact'}
              </p>
              <div className="space-y-1.5 text-slate-500 dark:text-slate-400">
                <p>Melamchi &amp; Chautara, Sindhupalchok</p>
                <p>Kathmandu Valley, Nepal</p>
                <button
                  type="button"
                  onClick={() => setEmergencyOpen(true)}
                  className="text-[#1E8A3E] font-semibold hover:underline"
                >
                  Emergency &amp; Road Hotlines
                </button>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-slate-400 pt-2">
            eSewa · Khalti · FonePay · Cash on Delivery · Live Google Maps
          </p>

          {/* Subtle Full-Width Himalayan Mountain Line-Art matching firiri.app footer */}
          <div className="relative pt-2" aria-hidden="true">
            <svg
              viewBox="0 0 1200 72"
              fill="none"
              className="w-full h-14 text-slate-200 dark:text-slate-800"
              preserveAspectRatio="xMidYMax slice"
            >
              <path
                d="M0 70 L90 42 L145 58 L220 26 L290 54 L360 32 L430 56 L510 20 L600 50 L680 18 L760 54 L840 30 L920 56 L1010 26 L1095 54 L1200 36"
                stroke="currentColor"
                strokeWidth="1.2"
              />
              <path
                d="M220 26 L242 44 M510 20 L542 46 M680 18 L705 46 M1010 26 L1035 46"
                stroke="currentColor"
                strokeWidth="0.9"
                opacity="0.7"
              />
              <path d="M600 12 C597 18, 597 23, 600 28 C603 23, 603 18, 600 12 Z" fill="#1E8A3E" />
              <path d="M600 14 C598.5 17.5, 598.5 21, 600 24 C601.5 21, 601.5 17.5, 600 14 Z" fill="#F5A623" />
            </svg>
          </div>

          <p className="text-center text-xs text-slate-400">
            © {new Date().getFullYear()} <strong className="text-[#1E8A3E]">SINDU ONLINE</strong>. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Notifications Drawer */}
      {notifOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px] print:hidden">
          <button
            type="button"
            aria-label="Close notifications backdrop"
            className="flex-1 cursor-default"
            onClick={() => setNotifOpen(false)}
          />
          <aside
            role="dialog"
            aria-label={copy.notificationsTitle}
            className="w-full max-w-sm bg-white h-full border-l border-slate-200 shadow-2xl flex flex-col"
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">{copy.notificationsTitle}</h3>
                <p className="text-[11px] text-slate-500">
                  {unreadCount} unread update{unreadCount === 1 ? '' : 's'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => void handleMarkAllRead()}
                    className="min-h-[32px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-semibold text-slate-700 inline-flex items-center gap-1"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>{copy.markAllRead}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  aria-label="Close notifications"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
              {notifications.length === 0 ? (
                <p className="p-6 text-xs text-slate-500 text-center">{copy.noNotifications}</p>
              ) : (
                notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      if (VALID_PAGES.includes(n.module as AppPage)) {
                        navigateToPage(n.module as AppPage);
                      }
                      setNotifOpen(false);
                    }}
                    className={`w-full px-5 py-3.5 text-left transition-colors ${
                      n.read ? 'bg-white hover:bg-slate-50' : 'bg-orange-50/40 hover:bg-orange-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-bold text-slate-900">{n.title}</p>
                      {!n.read && (
                        <span className="w-2 h-2 rounded-full bg-orange-500 shrink-0 mt-1" />
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                    <p className="text-[11px] text-slate-400 mt-1">{n.timestamp}</p>
                  </button>
                ))
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Printable VAT Invoice Modal */}
      <InvoiceModal
        invoice={activeInvoice}
        lang={lang}
        onClose={() => setActiveInvoice(null)}
      />

      {/* Live Step-by-Step Order & Ride Tracking Drawer */}
      <OrderTrackingDrawer
        open={Boolean(trackedOrder)}
        lang={lang}
        order={trackedOrder}
        activeRide={activeRide}
        onClose={() => setTrackedOrder(null)}
        onOpenChat={(refCode, title, partnerName, modName) => {
          setTrackedOrder(null);
          handleOpenChat(refCode, title, partnerName, modName);
        }}
        onOpenInvoice={(ord) => {
          setTrackedOrder(null);
          handleOpenInvoiceForOrder(ord);
        }}
        onAdvanceStatus={(orderId, nextStatus) => {
          void handleUpdateOrderStatus(orderId, nextStatus);
          setTrackedOrder((prev) => (prev && prev.id === orderId ? { ...prev, status: nextStatus } : prev));
        }}
      />

      {/* Customer-to-Vendor & Driver Messaging Drawer */}
      <MessagingDrawer
        open={chatOpen}
        lang={lang}
        threads={chatThreads}
        activeThreadId={activeChatThreadId}
        messages={chatMessages}
        currentUserName={profileName || 'SINDU Member'}
        onSelectThread={(id) => setActiveChatThreadId(id)}
        onSendMessage={handleSendChatMessage}
        onClose={() => setChatOpen(false)}
      />

      {/* Nepal QR Checkout Preview Modal (eSewa / Khalti / FonePay) */}
      <QrCheckoutModal
        open={Boolean(pendingQrCheckout)}
        lang={lang}
        initialProvider={pendingQrCheckout?.provider || 'esewa'}
        amountNpr={pendingQrCheckout?.amountNpr || 0}
        discountNpr={pendingQrCheckout?.discountNpr || 0}
        orderTitle={pendingQrCheckout?.summaryTitle || 'SINDU Market Order'}
        refCode={pendingQrCheckout?.refCode || 'SM-00000'}
        onClose={() => setPendingQrCheckout(null)}
        onConfirmPaid={(provider) => {
          if (!pendingQrCheckout) return;
          handleMarketCheckout({
            totalNpr: pendingQrCheckout.amountNpr,
            discountNpr: pendingQrCheckout.discountNpr,
            pointsUsed: pendingQrCheckout.pointsUsed,
            promoCode: pendingQrCheckout.promoCode,
            paymentRail: provider,
            summaryTitle: pendingQrCheckout.summaryTitle,
            refCode: pendingQrCheckout.refCode,
          });
          setPendingQrCheckout(null);
        }}
      />

      {/* Rich Listing Detail Modal */}
      <ListingDetailModal
        item={detailItem}
        lang={lang}
        isSaved={Boolean(detailItem && wishlist.some((w) => w.targetId === detailItem.id))}
        reviews={reviews}
        onToggleWishlist={() => {
          if (!detailItem) return;
          handleToggleWishlist({
            targetId: detailItem.id,
            module: detailItem.module,
            title: detailItem.title,
            subtitle: detailItem.subtitle,
            priceLabel: detailItem.priceLabel,
          });
        }}
        onClose={() => setDetailItem(null)}
      />

      {/* Local Emergency, Hospital & Highway Alerts Hub */}
      <EmergencyHubModal
        open={emergencyOpen}
        lang={lang}
        onClose={() => setEmergencyOpen(false)}
      />

      {/* Printable Delivery Label & Packing Slip Modal */}
      <PackingSlipModal
        order={packingSlipOrder}
        lang={lang}
        recipientName={packingSlipOrder?.customerName || profileName}
        recipientPhone={profilePhone}
        onClose={() => setPackingSlipOrder(null)}
      />

      {/* Offline PWA Status Banner */}
      <OfflineIndicator lang={lang} />

      {/* Mobile Bottom Thumb Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-5 items-center print:hidden"
      >
        {(
          [
            { id: 'home', label: lang === 'ne' ? 'होम' : 'Home', icon: Compass },
            { id: 'market', label: copy.navMarket, icon: ShoppingBag },
            { id: 'ride', label: lang === 'ne' ? 'राइड+' : 'Ride+', icon: Bike },
            { id: 'community', label: lang === 'ne' ? 'समुदाय' : 'Board', icon: Megaphone },
            { id: 'wallet', label: lang === 'ne' ? 'वालेट' : 'Wallet', icon: Wallet },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateToPage(item.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
                active ? 'text-[#1E8A3E]' : 'text-slate-500'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <SinduErrorBoundary>
      <SinduOnlineApp />
    </SinduErrorBoundary>
  );
}
