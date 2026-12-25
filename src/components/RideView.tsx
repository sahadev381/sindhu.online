import { useState } from 'react';
import {
  ArrowLeftRight,
  Bike,
  Bus,
  Car,
  CheckCircle2,
  Clock,
  MessageSquare,
  Package,
  Phone,
  ShieldAlert,
  Truck,
} from 'lucide-react';
import { BUS_SCHEDULES } from '../data/localExtras';
import { ROUTE_LOCATIONS, calculateSinduRideFare } from '../data/sinduData';
import {
  ActiveSinduRide,
  BusSchedule,
  Language,
  PaymentRail,
  RideVehicle,
  RouteLocation,
} from '../types/sindu';
import { SinduRouteMap } from './SinduVisuals';

interface RideViewProps {
  lang: Language;
  walletBalance: number;
  activeRide: ActiveSinduRide | null;
  onBookRide: (ride: ActiveSinduRide) => void;
  onUpdateRide: (ride: ActiveSinduRide | null) => void;
  onCompleteRide: (ride: ActiveSinduRide) => void;
  onOpenRideChat: (ride: ActiveSinduRide) => void;
  onBookBusOrParcel?: (payload: {
    title: string;
    detail: string;
    amountNpr: number;
    paymentRail: PaymentRail;
    refPrefix: 'BUS' | 'PCL';
  }) => void;
}

type RideTab = 'instant' | 'bus' | 'parcel';

const WEIGHT_TIERS = [
  { id: 'u2', label: 'Under 2 kg', neLabel: '२ केजी मुनि', fee: 120 },
  { id: '2to5', label: '2 – 5 kg', neLabel: '२ – ५ केजी', fee: 220 },
  { id: '5to15', label: '5 – 15 kg', neLabel: '५ – १५ केजी', fee: 380 },
  { id: '15p', label: '15+ kg Cargo', neLabel: '१५+ केजी कार्गो', fee: 650 },
] as const;

function buildSeatCodes(totalSeats: number): string[] {
  const rows = totalSeats === 16 ? ['A', 'B', 'C', 'D'] : ['A', 'B', 'C'];
  const cols = totalSeats === 16 ? [1, 2, 3, 4] : [1, 2, 3, 4];
  const seats: string[] = [];
  for (const r of rows) {
    for (const c of cols) {
      if (seats.length < totalSeats) seats.push(`${r}${c}`);
    }
  }
  return seats;
}

export function RideView({
  lang,
  walletBalance,
  activeRide,
  onBookRide,
  onUpdateRide,
  onCompleteRide,
  onOpenRideChat,
  onBookBusOrParcel,
}: RideViewProps) {
  const ne = lang === 'ne';
  const [activeTab, setActiveTab] = useState<RideTab>('instant');

  // Instant Ride state
  const [pickup, setPickup] = useState<RouteLocation>(ROUTE_LOCATIONS[0]);
  const [dropoff, setDropoff] = useState<RouteLocation>(ROUTE_LOCATIONS[6]);
  const [vehicle, setVehicle] = useState<RideVehicle>('bike');
  const [paymentRail, setPaymentRail] = useState<PaymentRail>('wallet');
  const [liveMetrics, setLiveMetrics] = useState<{ distanceKm: number; etaMinutes: number } | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [driverNote, setDriverNote] = useState('');

  // Bus & Jeep Seat state
  const [selectedSchedule, setSelectedSchedule] = useState<BusSchedule>(BUS_SCHEDULES[0]);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [extraBookedBySchedule, setExtraBookedBySchedule] = useState<Record<string, string[]>>({});
  const [passengerName, setPassengerName] = useState('');
  const [passengerPhone, setPassengerPhone] = useState('');
  const [busPaymentRail, setBusPaymentRail] = useState<PaymentRail>('esewa');
  const [busConfirmation, setBusConfirmation] = useState<string | null>(null);
  const [busError, setBusError] = useState('');

  // Parcel Courier state
  const [parcelFrom, setParcelFrom] = useState<RouteLocation>(ROUTE_LOCATIONS[0]);
  const [parcelTo, setParcelTo] = useState<RouteLocation>(ROUTE_LOCATIONS[6]);
  const [weightTier, setWeightTier] = useState<(typeof WEIGHT_TIERS)[number]['id']>('u2');
  const [isFragile, setIsFragile] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [parcelNote, setParcelNote] = useState('');
  const [parcelPaymentRail, setParcelPaymentRail] = useState<PaymentRail>('esewa');
  const [parcelConfirmation, setParcelConfirmation] = useState<string | null>(null);
  const [parcelError, setParcelError] = useState('');

  const { fareNpr, distanceKm, etaMinutes } = calculateSinduRideFare(
    pickup,
    dropoff,
    vehicle,
    liveMetrics?.distanceKm,
    liveMetrics?.etaMinutes
  );

  const handleBook = () => {
    if (pickup.id === dropoff.id) {
      setErrorMsg('Pickup and Drop locations must be different.');
      return;
    }
    if (paymentRail === 'wallet' && walletBalance < fareNpr) {
      setErrorMsg('Insufficient SINDU Wallet balance. Switch to eSewa, Khalti, FonePay, or Card.');
      return;
    }

    setErrorMsg('');
    setDriverNote('');
    onBookRide({
      id: `SR-${Math.floor(10000 + Math.random() * 90000)}`,
      pickup,
      dropoff,
      vehicle,
      fareNpr,
      distanceKm,
      etaMinutes,
      paymentRail,
      driverName: 'Rajesh Thapa',
      driverRating: '4.8',
      driverPlate: 'BA 74 PA 3109',
      status: 'arriving',
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
  };

  const occupiedSeats = [
    ...selectedSchedule.bookedSeats,
    ...(extraBookedBySchedule[selectedSchedule.id] || []),
  ];
  const allSeats = buildSeatCodes(selectedSchedule.totalSeats);
  const busTotalFare = selectedSeats.length * selectedSchedule.fareNpr;

  const toggleSeat = (code: string) => {
    if (occupiedSeats.includes(code)) return;
    setBusConfirmation(null);
    setBusError('');
    setSelectedSeats((prev) =>
      prev.includes(code) ? prev.filter((s) => s !== code) : [...prev, code]
    );
  };

  const handleConfirmBusBooking = () => {
    if (selectedSeats.length === 0) {
      setBusError(ne ? 'कम्तीमा १ सिट छान्नुहोस्।' : 'Please select at least 1 available seat.');
      return;
    }
    if (!passengerName.trim() || passengerPhone.trim().length < 7) {
      setBusError(ne ? 'यात्रुको नाम र फोन नम्बर भर्नुहोस्।' : 'Enter passenger name and valid phone number.');
      return;
    }
    if (busPaymentRail === 'wallet' && walletBalance < busTotalFare) {
      setBusError(ne ? 'वालेट ब्यालेन्स अपुग छ।' : 'Insufficient Wallet balance. Choose eSewa, Khalti, or FonePay.');
      return;
    }
    setBusError('');
    const seatsText = selectedSeats.join(', ');
    setExtraBookedBySchedule((prev) => ({
      ...prev,
      [selectedSchedule.id]: [...(prev[selectedSchedule.id] || []), ...selectedSeats],
    }));
    onBookBusOrParcel?.({
      title: `${selectedSchedule.operator} (${seatsText})`,
      detail: `${selectedSchedule.from} → ${selectedSchedule.to} · ${selectedSchedule.departureTime} · ${passengerName.trim()} (${passengerPhone.trim()})`,
      amountNpr: busTotalFare,
      paymentRail: busPaymentRail,
      refPrefix: 'BUS',
    });
    setBusConfirmation(
      ne
        ? `टिकट पक्का भयो: सिट ${seatsText} (${selectedSchedule.departureTime})`
        : `Confirmed! Seats ${seatsText} reserved for ${selectedSchedule.departureTime}.`
    );
    setSelectedSeats([]);
  };

  const weightObj = WEIGHT_TIERS.find((w) => w.id === weightTier) || WEIGHT_TIERS[0];
  const parcelDistanceKm = calculateSinduRideFare(parcelFrom, parcelTo, 'suv').distanceKm;
  const parcelDistanceFee = parcelFrom.id === parcelTo.id ? 0 : Math.round(parcelDistanceKm * 3);
  const fragileFee = isFragile ? 75 : 0;
  const parcelTotal = weightObj.fee + parcelDistanceFee + fragileFee;

  const handleDispatchParcel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !receiverName.trim() || !receiverPhone.trim()) {
      setParcelError(ne ? 'पठाउने र पाउनेको विवरण आवश्यक छ।' : 'Please enter sender and receiver details.');
      return;
    }
    if (parcelPaymentRail === 'wallet' && walletBalance < parcelTotal) {
      setParcelError(ne ? 'वालेट ब्यालेन्स अपुग छ।' : 'Insufficient Wallet balance.');
      return;
    }
    setParcelError('');
    onBookBusOrParcel?.({
      title: `Parcel: ${parcelFrom.name} → ${parcelTo.name}`,
      detail: `${weightObj.label}${isFragile ? ' (Fragile)' : ''} · From ${senderName.trim()} to ${receiverName.trim()} (${receiverPhone.trim()})${parcelNote.trim() ? ` · ${parcelNote.trim()}` : ''}`,
      amountNpr: parcelTotal,
      paymentRail: parcelPaymentRail,
      refPrefix: 'PCL',
    });
    setParcelConfirmation(
      ne
        ? `पार्सल बुकिङ पक्का भयो! जम्मा Rs. ${parcelTotal}`
        : `Parcel scheduled from ${parcelFrom.name} to ${parcelTo.name} · NPR ${parcelTotal}.`
    );
    setParcelNote('');
  };

  return (
    <div className="space-y-4">
      {/* 3-Tab Switcher: Instant Ride | Bus & Jeep Seats | Parcel Courier */}
      <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl max-w-xl">
        {[
          { id: 'instant' as RideTab, label: ne ? 'तत्काल राइड' : 'Instant Ride', icon: Bike },
          { id: 'bus' as RideTab, label: ne ? 'बस / जिप सिट' : 'Bus & Jeep', icon: Bus },
          { id: 'parcel' as RideTab, label: ne ? 'पार्सल कुरियर' : 'Parcel Courier', icon: Package },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[38px] px-2.5 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                active
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${active ? 'text-emerald-600' : ''}`} />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'instant' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 flex flex-col justify-between space-y-4">
            {!activeRide ? (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {ne ? 'सिन्धु राइड — यात्रा बुक गर्नुहोस्' : 'SINDU Ride — Book Your Ride'}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                    {ne
                      ? 'सिन्धुपाल्चोक र काठमाडौं उपत्यकामा छिटो र सुरक्षित राइड।'
                      : 'Fast, safe rides with live Google Maps routing across Sindhupalchok and Kathmandu.'}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      {ne ? 'पिकअप स्थान' : 'Pickup Location'}
                    </label>
                    <select
                      value={pickup.id}
                      onChange={(e) => {
                        const found = ROUTE_LOCATIONS.find((l) => l.id === e.target.value);
                        if (found) {
                          setPickup(found);
                          setLiveMetrics(null);
                        }
                      }}
                      className="w-full min-h-[42px] px-3 py-2 text-sm font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                    >
                      {ROUTE_LOCATIONS.map((loc) => (
                        <option key={loc.id} value={loc.id}>
                          {ne ? loc.nepaliName : loc.name} · {loc.region}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex justify-end -my-1">
                    <button
                      type="button"
                      onClick={() => {
                        setPickup(dropoff);
                        setDropoff(pickup);
                        setLiveMetrics(null);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 rounded-lg"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" />
                      {ne ? 'साटासाट' : 'Swap'}
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      {ne ? 'गन्तव्य स्थान' : 'Drop Location'}
                    </label>
                    <select
                      value={dropoff.id}
                      onChange={(e) => {
                        const found = ROUTE_LOCATIONS.find((l) => l.id === e.target.value);
                        if (found) {
                          setDropoff(found);
                          setLiveMetrics(null);
                        }
                      }}
                      className="w-full min-h-[42px] px-3 py-2 text-sm font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                    >
                      {ROUTE_LOCATIONS.map((loc) => (
                        <option key={loc.id} value={loc.id}>
                          {ne ? loc.nepaliName : loc.name} · {loc.region}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  {(
                    [
                      { id: 'bike' as const, label: ne ? 'बाइक' : 'Bike', sub: 'Quick hill & city commute', icon: Bike },
                      { id: 'car' as const, label: ne ? 'कार' : 'Car', sub: 'Comfortable 4-seat sedan', icon: Car },
                      { id: 'suv' as const, label: ne ? 'एसयूभी' : 'SUV', sub: 'High-clearance 4WD mountain road', icon: Truck },
                    ] as const
                  ).map((tier) => {
                    const Icon = tier.icon;
                    const price = calculateSinduRideFare(
                      pickup,
                      dropoff,
                      tier.id,
                      liveMetrics?.distanceKm,
                      liveMetrics?.etaMinutes
                    ).fareNpr;
                    const active = vehicle === tier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setVehicle(tier.id)}
                        className={`w-full min-h-[52px] px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 text-left transition-colors ${
                          active
                            ? 'border-orange-500 bg-orange-50/70 dark:bg-orange-500/10'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                              active ? 'bg-orange-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </span>
                          <div>
                            <p className="text-sm font-bold text-slate-900 dark:text-white">{tier.label}</p>
                            <p className="text-xs text-slate-500">{tier.sub}</p>
                          </div>
                        </div>
                        <span className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                          NPR {price}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-5 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                  {(
                    [
                      { id: 'wallet', label: 'Wallet' },
                      { id: 'esewa', label: 'eSewa' },
                      { id: 'khalti', label: 'Khalti' },
                      { id: 'fonepay', label: 'FonePay' },
                      { id: 'card', label: 'Card' },
                    ] as const
                  ).map((rail) => (
                    <button
                      key={rail.id}
                      type="button"
                      onClick={() => setPaymentRail(rail.id)}
                      className={`min-h-[34px] text-[11px] font-semibold rounded-lg transition-colors ${
                        paymentRail === rail.id
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                      }`}
                    >
                      {rail.label}
                    </button>
                  ))}
                </div>

                {errorMsg && (
                  <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleBook}
                  className="w-full min-h-[46px] px-5 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0"
                >
                  {ne ? `राइड बुक · NPR ${fareNpr}` : `Book Ride · NPR ${fareNpr}`}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold text-emerald-700">
                    {activeRide.status === 'arriving'
                      ? 'Live Tracking · Arriving in 2 min'
                      : 'On Highway Trip to Destination'}
                  </p>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                    {activeRide.pickup.name} → {activeRide.dropoff.name}
                  </h3>
                  <p className="text-xs font-mono tabular-nums text-slate-500 mt-1">
                    Ref {activeRide.id} · {activeRide.vehicle.toUpperCase()} · NPR {activeRide.fareNpr}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{activeRide.driverName}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      Rating {activeRide.driverRating} · {activeRide.driverPlate}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDriverNote(`Calling ${activeRide.driverName} (${activeRide.driverPlate})...`)}
                      aria-label="Call rider"
                      className="w-10 h-10 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:border-orange-500"
                    >
                      <Phone className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenRideChat(activeRide)}
                      aria-label="Message rider"
                      className="w-10 h-10 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:border-orange-500"
                    >
                      <MessageSquare className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {driverNote && (
                  <p className="text-xs font-medium text-sky-900 bg-sky-50 border border-sky-200 rounded-xl px-3.5 py-2.5">
                    {driverNote}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      setDriverNote('Safety Alert shared with Sindhupalchok Dispatch & Emergency 100.')
                    }
                    className="min-h-[44px] inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold"
                  >
                    <ShieldAlert className="w-4 h-4" />
                    Safety SOS
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (activeRide.status === 'arriving') {
                        onUpdateRide({ ...activeRide, status: 'in_trip' });
                      } else {
                        onCompleteRide({ ...activeRide, status: 'completed' });
                      }
                    }}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0F2744] hover:bg-slate-800 text-white text-xs font-semibold"
                  >
                    {activeRide.status === 'arriving' ? 'Start Trip' : 'Complete Ride'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onUpdateRide(null)}
                  className="w-full min-h-[38px] text-xs font-medium text-slate-500 hover:text-slate-900"
                >
                  Cancel Ride
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <SinduRouteMap
              pickup={activeRide ? activeRide.pickup : pickup}
              dropoff={activeRide ? activeRide.dropoff : dropoff}
              activeRide={activeRide}
              distanceKm={activeRide ? activeRide.distanceKm : distanceKm}
              etaMinutes={activeRide ? activeRide.etaMinutes : etaMinutes}
              lang={lang}
              onLiveMetrics={setLiveMetrics}
              onSelectLocation={(loc) => {
                if (!activeRide && loc.id !== pickup.id) {
                  setDropoff(loc);
                  setLiveMetrics(null);
                }
              }}
            />
          </div>
        </div>
      )}

      {activeTab === 'bus' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {ne ? 'अरनिको र हेलम्बु बस / जिप तालिका' : 'Araniko & Helambu Bus / Jeep Departures'}
              </h3>
              <span className="text-xs text-slate-500">{BUS_SCHEDULES.length} {ne ? 'रुट' : 'routes'}</span>
            </div>
            {BUS_SCHEDULES.map((sch) => {
              const active = selectedSchedule.id === sch.id;
              const takenCount =
                sch.bookedSeats.length + (extraBookedBySchedule[sch.id]?.length || 0);
              const leftCount = sch.totalSeats - takenCount;
              return (
                <button
                  key={sch.id}
                  type="button"
                  onClick={() => {
                    setSelectedSchedule(sch);
                    setSelectedSeats([]);
                    setBusConfirmation(null);
                    setBusError('');
                  }}
                  className={`w-full text-left rounded-xl border p-3.5 sm:p-4 transition-colors ${
                    active
                      ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                          sch.vehicleType === 'bus'
                            ? 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                        }`}
                      >
                        {sch.vehicleType === 'bus' ? 'Deluxe Bus' : 'Tata Sumo / Jeep'}
                      </span>
                      <span className="text-[11px] font-medium text-slate-500">{sch.highway}</span>
                    </div>
                    <span className="text-sm font-extrabold font-mono text-slate-900 dark:text-white">
                      Rs. {sch.fareNpr} / seat
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">
                    {ne ? sch.nepaliRouteTitle : sch.routeTitle}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{sch.operator}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                    <span className="inline-flex items-center gap-1 font-mono font-semibold text-slate-700 dark:text-slate-200">
                      <Clock className="w-3.5 h-3.5 text-emerald-600" />
                      {sch.departureTime} → {sch.arrivalTime}
                    </span>
                    <span className={`font-semibold ${leftCount <= 3 ? 'text-rose-600' : 'text-emerald-700 dark:text-emerald-400'}`}>
                      {leftCount} {ne ? 'सिट बाँकी' : 'seats left'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-600">
                {ne ? 'सिट छान्नुहोस्' : 'Interactive Seat Picker'}
              </p>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                {selectedSchedule.operator} · {selectedSchedule.departureTime}
              </h4>
            </div>

            <div className="flex items-center gap-3 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600" />
                {ne ? 'खाली' : 'Available'}
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-emerald-600" />
                {ne ? 'छानिएको' : 'Selected'}
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-slate-300 dark:bg-slate-700" />
                {ne ? 'बुक भयो' : 'Booked'}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <div className="col-span-4 text-right text-[10px] font-semibold uppercase tracking-wide text-slate-400 pb-1 border-b border-dashed border-slate-300 dark:border-slate-600">
                {ne ? 'चालक तर्फ →' : 'Front · Driver →'}
              </div>
              {allSeats.map((code) => {
                const isTaken = occupiedSeats.includes(code);
                const isPicked = selectedSeats.includes(code);
                return (
                  <button
                    key={code}
                    type="button"
                    disabled={isTaken}
                    onClick={() => toggleSeat(code)}
                    className={`h-10 rounded-lg text-xs font-mono font-bold border transition-colors ${
                      isTaken
                        ? 'bg-slate-200 dark:bg-slate-700 text-slate-400 border-slate-300 dark:border-slate-600 cursor-not-allowed'
                        : isPicked
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-500'
                    }`}
                  >
                    {code}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={passengerName}
                onChange={(e) => setPassengerName(e.target.value)}
                placeholder={ne ? 'यात्रुको नाम' : 'Passenger Name'}
                className="h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
              />
              <input
                type="tel"
                value={passengerPhone}
                onChange={(e) => setPassengerPhone(e.target.value)}
                placeholder={ne ? 'फोन नम्बर' : 'Phone (9841XXXXXX)'}
                className="h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
              />
            </div>

            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              {(['esewa', 'khalti', 'fonepay', 'wallet'] as PaymentRail[]).map((rail) => (
                <button
                  key={rail}
                  type="button"
                  onClick={() => setBusPaymentRail(rail)}
                  className={`min-h-[32px] text-[11px] font-semibold rounded-lg capitalize ${
                    busPaymentRail === rail
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500'
                  }`}
                >
                  {rail}
                </button>
              ))}
            </div>

            {busError && (
              <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                {busError}
              </p>
            )}
            {busConfirmation && (
              <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {busConfirmation}
              </p>
            )}

            <button
              type="button"
              onClick={handleConfirmBusBooking}
              className="w-full min-h-[44px] rounded-xl bg-[#0F2744] hover:bg-slate-800 text-white text-sm font-bold transition-colors"
            >
              {ne
                ? `सिट बुक गर्नुहोस् (${selectedSeats.length}) · Rs. ${busTotalFare}`
                : `Confirm ${selectedSeats.length} Seat${selectedSeats.length === 1 ? '' : 's'} · Rs. ${busTotalFare}`}
            </button>
          </div>
        </div>
      )}

      {activeTab === 'parcel' && (
        <form
          onSubmit={handleDispatchParcel}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 max-w-3xl space-y-4"
        >
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {ne ? 'स्थानीय पार्सल र कुरियर सेवा' : 'Point-to-Point Local Parcel Courier'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              {ne
                ? 'मेलम्ची, चौतारा, दोलालघाट, धुलिखेल र काठमाडौं बीच छिटो कागजपत्र र सामान पठाउनुहोस्।'
                : 'Same-day document, medicine & cargo dispatch along Araniko, Melamchi & Chautara hubs.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                {ne ? 'पठाउने हब' : 'Pickup Hub'}
              </label>
              <select
                value={parcelFrom.id}
                onChange={(e) => {
                  const found = ROUTE_LOCATIONS.find((l) => l.id === e.target.value);
                  if (found) setParcelFrom(found);
                }}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              >
                {ROUTE_LOCATIONS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {ne ? l.nepaliName : l.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                {ne ? 'पुर्याउने हब' : 'Dropoff Hub'}
              </label>
              <select
                value={parcelTo.id}
                onChange={(e) => {
                  const found = ROUTE_LOCATIONS.find((l) => l.id === e.target.value);
                  if (found) setParcelTo(found);
                }}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              >
                {ROUTE_LOCATIONS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {ne ? l.nepaliName : l.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {WEIGHT_TIERS.map((tier) => {
              const active = weightTier === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setWeightTier(tier.id)}
                  className={`p-2.5 rounded-xl border text-left transition-colors ${
                    active
                      ? 'border-orange-500 bg-orange-50 dark:bg-orange-500/10'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                  }`}
                >
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    {ne ? tier.neLabel : tier.label}
                  </p>
                  <p className="text-[11px] font-mono text-slate-500 mt-0.5">Base Rs. {tier.fee}</p>
                </button>
              );
            })}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={isFragile}
              onChange={(e) => setIsFragile(e.target.checked)}
              className="w-4 h-4 accent-orange-500"
            />
            {ne ? 'नाजुक सामान / विशेष सुरक्षा (+Rs. 75)' : 'Fragile / Electronics / Medicine priority handling (+Rs. 75)'}
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder={ne ? 'पठाउनेको नाम' : 'Sender Name'}
              className="h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
            />
            <input
              type="tel"
              value={senderPhone}
              onChange={(e) => setSenderPhone(e.target.value)}
              placeholder={ne ? 'पठाउनेको फोन' : 'Sender Phone'}
              className="h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
            />
            <input
              type="text"
              required
              value={receiverName}
              onChange={(e) => setReceiverName(e.target.value)}
              placeholder={ne ? 'पाउनेको नाम' : 'Receiver Name'}
              className="h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
            />
            <input
              type="tel"
              required
              value={receiverPhone}
              onChange={(e) => setReceiverPhone(e.target.value)}
              placeholder={ne ? 'पाउनेको फोन' : 'Receiver Phone'}
              className="h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
            />
          </div>

          <input
            type="text"
            value={parcelNote}
            onChange={(e) => setParcelNote(e.target.value)}
            placeholder={ne ? 'सामानको विवरण / ल्यान्डमार्क (ऐच्छिक)' : 'Item note or landmark (e.g. sealed envelope, leave at shop)'}
            className="w-full h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              {(['esewa', 'khalti', 'fonepay', 'wallet'] as PaymentRail[]).map((rail) => (
                <button
                  key={rail}
                  type="button"
                  onClick={() => setParcelPaymentRail(rail)}
                  className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-lg capitalize ${
                    parcelPaymentRail === rail
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500'
                  }`}
                >
                  {rail}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-[11px] text-slate-500">{parcelDistanceKm} km corridor</p>
                <p className="text-lg font-extrabold font-mono text-slate-900 dark:text-white">
                  Rs. {parcelTotal}
                </p>
              </div>
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold"
              >
                {ne ? 'पार्सल पठाउनुहोस्' : 'Dispatch Parcel'}
              </button>
            </div>
          </div>

          {parcelError && (
            <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
              {parcelError}
            </p>
          )}
          {parcelConfirmation && (
            <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {parcelConfirmation}
            </p>
          )}
        </form>
      )}
    </div>
  );
}

