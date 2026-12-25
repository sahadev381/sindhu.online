import {
  Bike,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  MessageSquare,
  Package,
  Truck,
  X,
} from 'lucide-react';
import { ActiveSinduRide, ActivityEntry, Language, OrderStatus } from '../types/sindu';

interface OrderTrackingDrawerProps {
  open: boolean;
  lang: Language;
  order: ActivityEntry | null;
  activeRide: ActiveSinduRide | null;
  onClose: () => void;
  onOpenChat: (refCode: string, title: string, partnerName: string, module: string) => void;
  onOpenInvoice: (order: ActivityEntry) => void;
  onAdvanceStatus?: (orderId: string, nextStatus: OrderStatus) => void;
}

const STEP_MAP: Record<string, number> = {
  Pending: 0,
  Saved: 0,
  Ordered: 1,
  Scheduled: 1,
  Confirmed: 1,
  Assigned: 2,
  Dispatched: 2,
  'In Transit': 3,
  Completed: 4,
  Credited: 4,
  Cancelled: -1,
};

const NEXT_STATUS_BY_INDEX: Record<number, OrderStatus> = {
  0: 'Confirmed',
  1: 'Dispatched',
  2: 'In Transit',
  3: 'Completed',
};

export function OrderTrackingDrawer({
  open,
  lang,
  order,
  activeRide,
  onClose,
  onOpenChat,
  onOpenInvoice,
  onAdvanceStatus,
}: OrderTrackingDrawerProps) {
  if (!open || !order) return null;

  const isRide = order.module === 'ride';
  const currentStep = STEP_MAP[String(order.status)] ?? 1;
  const isCancelled = currentStep === -1;

  const steps = isRide
    ? [
        {
          label: lang === 'ne' ? 'राइड अनुरोध गरियो' : 'Ride Requested',
          desc: lang === 'ne' ? 'पिकअप स्थान प्राप्त भयो' : 'Pickup coordinates locked',
          icon: MapPin,
        },
        {
          label: lang === 'ne' ? 'चालक तोकियो' : 'Captain Assigned',
          desc: activeRide?.driverName || 'Rajesh Thapa · BA 74 PA 3109',
          icon: Bike,
        },
        {
          label: lang === 'ne' ? 'चालक आउँदैछन्' : 'En Route to Pickup',
          desc: lang === 'ne' ? 'करिब २–५ मिनेट' : 'ETA approx. 2–5 min',
          icon: Clock,
        },
        {
          label: lang === 'ne' ? 'यात्रामा' : 'On Highway Trip',
          desc: lang === 'ne' ? 'लाइभ जीपीएस ट्र्याकिङ चालु' : 'Live GPS routing active',
          icon: Truck,
        },
        {
          label: lang === 'ne' ? 'सम्पन्न भयो' : 'Trip Completed',
          desc: lang === 'ne' ? 'सुरक्षित गन्तव्यमा पुगियो' : 'Arrived safely at destination',
          icon: CheckCircle2,
        },
      ]
    : [
        {
          label: lang === 'ne' ? 'अर्डर प्राप्त भयो' : 'Order Placed',
          desc: lang === 'ne' ? `सन्दर्भ नं: ${order.refCode}` : `Ref: ${order.refCode}`,
          icon: Package,
        },
        {
          label: lang === 'ne' ? 'पक्का भयो' : 'Confirmed by Partner',
          desc: lang === 'ne' ? 'सामान / सेवा तयार हुँदैछ' : 'Preparing items or slot',
          icon: Clock,
        },
        {
          label: lang === 'ne' ? 'पठाइयो' : 'Dispatched',
          desc: lang === 'ne' ? 'स्थानीय हबबाट निस्कियो' : 'Left Sindhupalchok hub',
          icon: Bike,
        },
        {
          label: lang === 'ne' ? 'बाटोमा छ' : 'In Transit',
          desc: lang === 'ne' ? 'तपाईंको ठेगाना नजिक' : 'Approaching delivery address',
          icon: Truck,
        },
        {
          label: lang === 'ne' ? 'सम्पन्न भयो' : 'Delivered / Completed',
          desc: lang === 'ne' ? 'धन्यवाद! भ्याट बिल उपलब्ध छ।' : 'Complete · VAT invoice ready',
          icon: CheckCircle2,
        },
      ];

  const partnerName = isRide
    ? activeRide?.driverName || 'Rajesh Thapa (Captain)'
    : order.module === 'stay'
      ? 'Property Host Desk'
      : order.module === 'services'
        ? 'Suresh Shrestha (Technician)'
        : 'Sindhu Partner Dispatch';

  const progressPct = isCancelled ? 0 : Math.min(100, Math.round((currentStep / 4) * 100));
  const nextStatus = !isCancelled && currentStep < 4 ? NEXT_STATUS_BY_INDEX[currentStep] : null;

  return (
    <div
      className="fixed inset-0 z-[70] flex justify-end bg-slate-950/50 backdrop-blur-[2px] print:hidden"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
        aria-label="Live order tracking"
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-orange-600 uppercase tracking-wide">
              {lang === 'ne' ? 'लाइभ ट्र्याकिङ' : 'Live Step-by-Step Tracking'}
            </p>
            <h3 className="text-base font-bold text-[#0F2744] truncate">{order.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tracking drawer"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          <div className="rounded-2xl bg-[#0F2744] text-white p-4 space-y-3">
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="font-mono text-blue-200">{order.refCode}</span>
              <span
                className={`font-bold px-2.5 py-0.5 rounded-md ${
                  isCancelled
                    ? 'bg-rose-500/30 text-rose-100'
                    : currentStep >= 4
                      ? 'bg-emerald-500/30 text-emerald-100'
                      : 'bg-orange-500 text-white'
                }`}
              >
                {order.status}
              </span>
            </div>
            <div>
              <p className="text-xs text-blue-200">{order.detail}</p>
              <p className="text-xl font-extrabold font-mono tabular-nums mt-1">
                {order.amountNpr > 0 ? `Rs. ${order.amountNpr.toLocaleString()}` : order.paymentLabel}
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-blue-200">
                <span>{lang === 'ne' ? 'प्रगति' : 'Fulfillment Progress'}</span>
                <span className="font-mono font-bold">{progressPct}%</span>
              </div>
              <div className="h-2 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-orange-400 rounded-full transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="space-y-0">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              const done = !isCancelled && idx < currentStep;
              const active = !isCancelled && idx === currentStep;
              return (
                <div key={step.label} className="flex gap-3.5">
                  <div className="flex flex-col items-center">
                    <span
                      className={`w-9 h-9 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                        done
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : active
                            ? 'bg-orange-500 border-orange-500 text-white ring-4 ring-orange-100'
                            : 'bg-slate-50 border-slate-200 text-slate-400'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    {idx < steps.length - 1 && (
                      <span
                        className={`w-0.5 flex-1 min-h-[28px] my-1 ${
                          done ? 'bg-emerald-500' : 'bg-slate-200'
                        }`}
                      />
                    )}
                  </div>
                  <div className="pb-5 pt-1">
                    <p
                      className={`text-sm font-bold ${
                        active ? 'text-orange-600' : done ? 'text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      {step.label}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-slate-500">
                {lang === 'ne' ? 'तोकिएको पार्टनर' : 'Assigned Partner'}
              </p>
              <p className="text-sm font-bold text-slate-900 truncate">{partnerName}</p>
            </div>
            <button
              type="button"
              onClick={() => onOpenChat(order.refCode, order.title, partnerName, order.module)}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold shrink-0"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              {lang === 'ne' ? 'च्याट' : 'Message'}
            </button>
          </div>
        </div>

        <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-2.5">
          {nextStatus && onAdvanceStatus && (
            <button
              type="button"
              onClick={() => onAdvanceStatus(order.id, nextStatus)}
              className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-[#0F2744] hover:bg-slate-800 text-white text-xs font-bold"
            >
              {lang === 'ne'
                ? `स्थिति अपडेट गर्नुहोस् → ${nextStatus}`
                : `Advance Status → ${nextStatus}`}
            </button>
          )}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onOpenChat(order.refCode, order.title, partnerName, order.module)}
              className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-800"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              {lang === 'ne' ? 'सन्देश पठाउनुहोस्' : 'Open Chat'}
            </button>
            <button
              type="button"
              onClick={() => onOpenInvoice(order)}
              className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-800"
            >
              <FileText className="w-3.5 h-3.5" />
              {lang === 'ne' ? 'भ्याट बिल' : 'VAT Invoice'}
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
