import React from 'react';
import { X, Printer, Package, MapPin, Phone, CheckCircle2, Truck } from 'lucide-react';
import { ActivityEntry, Language } from '../types/sindu';
import { formatAdAndBs } from '../utils/bsDate';

interface PackingSlipModalProps {
  order: ActivityEntry | null;
  onClose: () => void;
  lang: Language;
  recipientName?: string;
  recipientPhone?: string;
}

export const PackingSlipModal: React.FC<PackingSlipModalProps> = ({
  order,
  onClose,
  lang,
  recipientName,
  recipientPhone,
}) => {
  if (!order) return null;
  const ne = lang === 'ne';

  const parsedDate = order.timestamp ? new Date(order.timestamp) : new Date();
  const formattedDate = formatAdAndBs(Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate, lang);
  const trackingCode = `SL-${(order.refCode || order.id).replace(/[^A-Za-z0-9]/g, '').slice(-8).toUpperCase()}`;

  const bars = Array.from({ length: 40 }, (_, i) => {
    const ch = trackingCode.charCodeAt(i % trackingCode.length);
    return (ch + i * 7) % 3 === 0 ? 3 : (ch + i) % 2 === 0 ? 2 : 1;
  });

  const payLower = (order.paymentLabel || '').toLowerCase();
  const isPaid =
    (!payLower.includes('cod') && !payLower.includes('cash') && !payLower.includes('pay on visit')) ||
    String(order.status).toLowerCase() === 'completed';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2744]/65 p-3 backdrop-blur-sm print:static print:bg-white print:p-0">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white shadow-2xl dark:bg-[#0D1A2B] print:max-h-none print:max-w-none print:rounded-none print:shadow-none">
        {/* Controls (hidden when printing) */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800 print:hidden">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F2744] dark:text-white">
            <Package className="h-4 w-4 text-[#F97316]" />
            {ne ? 'डेलिभरी लेबल र प्याकिङ स्लिप' : 'Delivery Label & Packing Slip'}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F97316] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-orange-600"
            >
              <Printer className="h-3.5 w-3.5" />
              {ne ? 'प्रिन्ट' : 'Print'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={ne ? 'बन्द गर्नुहोस्' : 'Close'}
              className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable Label Surface */}
        <div className="p-6 text-slate-900 dark:text-slate-100 print:p-4 print:text-black">
          <div className="rounded-2xl border-2 border-dashed border-[#0F2744] p-5 dark:border-slate-600 print:border-black">
            {/* Brand Header */}
            <div className="flex items-start justify-between gap-3 border-b-2 border-[#0F2744] pb-3 dark:border-slate-600 print:border-black">
              <div>
                <div className="text-lg font-black tracking-tight text-[#0F2744] dark:text-white print:text-black">
                  SINDU <span className="text-[#F97316]">ONLINE</span>
                </div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {ne ? 'सिन्धुपाल्चोक स्थानीय डिस्प्याच' : 'Sindhupalchok Local Dispatch'}
                </div>
              </div>
              <div className="text-right">
                <span
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold uppercase ${
                    isPaid
                      ? 'bg-emerald-100 text-emerald-800 print:border print:border-black print:bg-white print:text-black'
                      : 'bg-amber-100 text-amber-800 print:border print:border-black print:bg-white print:text-black'
                  }`}
                >
                  {isPaid ? <CheckCircle2 className="h-3 w-3" /> : <Truck className="h-3 w-3" />}
                  {isPaid
                    ? ne
                      ? 'भुक्तानी भइसक्यो'
                      : 'PREPAID'
                    : ne
                      ? `COD: रू ${order.amountNpr.toLocaleString()}`
                      : `COD: NPR ${order.amountNpr.toLocaleString()}`}
                </span>
                <div className="mt-1 font-mono text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  {order.refCode || order.id}
                </div>
              </div>
            </div>

            {/* Ship To / Hub */}
            <div className="grid grid-cols-2 gap-4 border-b border-slate-200 py-4 text-xs dark:border-slate-700 print:border-slate-400">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {ne ? 'पठाउने (भेन्डर / हब)' : 'FROM (DISPATCH HUB)'}
                </div>
                <div className="mt-1 font-bold">SINDU ONLINE Dispatch</div>
                <div className="text-slate-600 dark:text-slate-300">
                  Melamchi Bazaar Hub, Sindhupalchok
                </div>
                <div className="mt-0.5 text-slate-500">Module: {order.module.toUpperCase()}</div>
              </div>
              <div className="border-l border-slate-200 pl-4 dark:border-slate-700 print:border-slate-400">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {ne ? 'प्राप्तकर्ता (ग्राहक)' : 'SHIP TO (RECIPIENT)'}
                </div>
                <div className="mt-1 font-extrabold">
                  {recipientName || order.customerName || (ne ? 'स्थानीय ग्राहक' : 'Local Customer')}
                </div>
                <div className="mt-0.5 flex items-start gap-1 text-slate-600 dark:text-slate-300">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{order.detail || 'Sindhupalchok, Bagmati Province'}</span>
                </div>
                {recipientPhone && (
                  <div className="mt-0.5 flex items-center gap-1 text-slate-600 dark:text-slate-300">
                    <Phone className="h-3 w-3 shrink-0" />
                    <span>{recipientPhone}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Contents Table */}
            <div className="py-4">
              <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {ne ? 'प्याकिङ विवरण' : 'PACKING CONTENTS'}
              </div>
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-300 text-left text-[11px] font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300">
                    <th className="py-1.5">{ne ? 'विवरण' : 'Item / Service'}</th>
                    <th className="py-1.5 text-center">{ne ? 'भुक्तानी' : 'Rail'}</th>
                    <th className="py-1.5 text-right">{ne ? 'रकम' : 'Amount'}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2.5 font-semibold">{order.title}</td>
                    <td className="py-2.5 text-center text-slate-500">
                      {order.paymentLabel || 'Wallet'}
                    </td>
                    <td className="py-2.5 text-right font-mono font-bold">
                      NPR {Number(order.amountNpr || 0).toLocaleString()}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Date & Barcode */}
            <div className="border-t-2 border-[#0F2744] pt-3 text-center dark:border-slate-600 print:border-black">
              <div className="mb-2 text-[11px] text-slate-600 dark:text-slate-300">
                {formattedDate}
              </div>
              <svg
                viewBox="0 0 240 44"
                className="mx-auto h-11 w-60 text-[#0F2744] dark:text-white print:text-black"
                aria-label={`Barcode ${trackingCode}`}
              >
                {bars.map((w, idx) => {
                  const x = bars.slice(0, idx).reduce((acc, v) => acc + v + 2, 10);
                  if (x > 228) return null;
                  return (
                    <rect
                      key={idx}
                      x={x}
                      y={2}
                      width={w}
                      height={32}
                      fill="currentColor"
                    />
                  );
                })}
                <text
                  x="120"
                  y="42"
                  textAnchor="middle"
                  fontSize="9"
                  fontFamily="monospace"
                  fontWeight="700"
                  fill="currentColor"
                >
                  {trackingCode}
                </text>
              </svg>
              <div className="mt-2 flex justify-between text-[10px] font-semibold text-slate-500">
                <span>
                  {ne ? 'अर्डर अवस्था:' : 'Status:'} {String(order.status).toUpperCase()}
                </span>
                <span>{ne ? 'हस्ताक्षर: ____________' : 'Signature: ____________'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
