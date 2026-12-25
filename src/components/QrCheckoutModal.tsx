import { useMemo, useState } from 'react';
import { Check, CheckCircle2, Copy, QrCode, X } from 'lucide-react';
import { Language } from '../types/sindu';

export type QrProvider = 'esewa' | 'khalti' | 'fonepay';

interface QrCheckoutModalProps {
  open: boolean;
  lang: Language;
  initialProvider: QrProvider;
  amountNpr: number;
  discountNpr?: number;
  orderTitle: string;
  refCode: string;
  onConfirmPaid: (provider: QrProvider) => void;
  onClose: () => void;
}

const PROVIDER_META: Record<
  QrProvider,
  { name: string; color: string; bg: string; merchantId: string; note: string; neNote: string }
> = {
  esewa: {
    name: 'eSewa',
    color: '#4CA935',
    bg: 'bg-[#4CA935]',
    merchantId: '9851200044 · SINDU ONLINE',
    note: 'Open eSewa App → Scan & Pay this merchant QR code.',
    neNote: 'eSewa एप खोल्नुहोस् र यो QR कोड स्क्यान गरी भुक्तानी गर्नुहोस्।',
  },
  khalti: {
    name: 'Khalti',
    color: '#5C2D91',
    bg: 'bg-[#5C2D91]',
    merchantId: 'khalti.sindu@merchant',
    note: 'Open Khalti App → Tap Scan → Verify amount & confirm.',
    neNote: 'Khalti एप खोल्नुहोस् → Scan मा थिची रकम पुष्टि गर्नुहोस्।',
  },
  fonepay: {
    name: 'FonePay',
    color: '#E11D48',
    bg: 'bg-[#E11D48]',
    merchantId: 'FP-SNDP-2026-0881',
    note: 'Scan with any Nepal Mobile Banking App supporting FonePay QR.',
    neNote: 'कुनै पनि बैंकको मोबाइल बैंकिङ एपबाट FonePay QR स्क्यान गर्नुहोस्।',
  },
};

function generateQrCells(seedText: string): boolean[] {
  const size = 21;
  const cells = new Array<boolean>(size * size).fill(false);

  const drawFinder = (ox: number, oy: number) => {
    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 7; x++) {
        const isBorder = x === 0 || x === 6 || y === 0 || y === 6;
        const isCenter = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        cells[(oy + y) * size + (ox + x)] = isBorder || isCenter;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(size - 7, 0);
  drawFinder(0, size - 7);

  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inTL = x < 8 && y < 8;
      const inTR = x >= size - 8 && y < 8;
      const inBL = x < 8 && y >= size - 8;
      if (inTL || inTR || inBL) continue;
      hash ^= (x + 1) * 37 + (y + 1) * 101;
      hash = Math.imul(hash, 16777619);
      cells[y * size + x] = (hash >>> 0) % 100 < 52;
    }
  }
  return cells;
}

export function QrCheckoutModal({
  open,
  lang,
  initialProvider,
  amountNpr,
  discountNpr = 0,
  orderTitle,
  refCode,
  onConfirmPaid,
  onClose,
}: QrCheckoutModalProps) {
  const [provider, setProvider] = useState<QrProvider>(initialProvider);
  const [copied, setCopied] = useState(false);

  const meta = PROVIDER_META[provider];
  const cells = useMemo(
    () => generateQrCells(`${provider}-${refCode}-${amountNpr}`),
    [provider, refCode, amountNpr]
  );

  if (!open) return null;

  const handleCopy = () => {
    void navigator.clipboard?.writeText(refCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center p-4 print:hidden"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`${meta.bg} text-white px-5 py-4 flex items-center justify-between gap-3`}>
          <div className="flex items-center gap-2.5">
            <QrCode className="w-5 h-5" />
            <div>
              <h3 className="text-base font-extrabold">
                {meta.name} {lang === 'ne' ? 'क्यूआर भुक्तानी' : 'QR Checkout'}
              </h3>
              <p className="text-xs text-white/85">{meta.merchantId}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR modal"
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
            {(['esewa', 'khalti', 'fonepay'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setProvider(p)}
                className={`min-h-[36px] text-xs font-bold rounded-lg transition-colors ${
                  provider === p
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {PROVIDER_META[p].name}
              </button>
            ))}
          </div>

          <div className="flex flex-col items-center gap-3 py-2">
            <div className="p-3 rounded-2xl bg-white border-2 border-slate-200 shadow-sm">
              <svg
                viewBox="0 0 21 21"
                className="w-44 h-44"
                role="img"
                aria-label={`${meta.name} payment QR code preview`}
              >
                <rect width="21" height="21" fill="#ffffff" />
                {cells.map((filled, idx) =>
                  filled ? (
                    <rect
                      key={idx}
                      x={idx % 21}
                      y={Math.floor(idx / 21)}
                      width="1"
                      height="1"
                      fill={meta.color}
                    />
                  ) : null
                )}
              </svg>
            </div>
            <p className="text-xs text-slate-500 text-center max-w-xs">
              {lang === 'ne' ? meta.neNote : meta.note}
            </p>
            <p className="text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1">
              {lang === 'ne'
                ? 'डेमो क्यूआर प्रिभ्यू — पुष्टि गर्न तल क्लिक गर्नुहोस्'
                : 'Preview QR Code — click below after scanning to confirm order'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1.5 text-xs">
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">{lang === 'ne' ? 'अर्डर' : 'Order'}</span>
              <span className="font-semibold text-slate-900 truncate max-w-[200px]">
                {orderTitle}
              </span>
            </div>
            {discountNpr > 0 && (
              <div className="flex justify-between gap-3 text-emerald-700">
                <span>{lang === 'ne' ? 'छुट / पोइन्ट' : 'Promo & Points Saved'}</span>
                <span className="font-mono font-bold">- Rs. {discountNpr.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between gap-3 text-sm pt-1 border-t border-slate-200">
              <span className="font-bold text-slate-900">
                {lang === 'ne' ? 'तिर्नुपर्ने रकम' : 'Amount Due'}
              </span>
              <span className="font-mono font-extrabold text-[#0F2744]">
                Rs. {amountNpr.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="font-mono text-[11px] text-slate-500">Ref: {refCode}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-orange-600 hover:text-orange-700"
              >
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copied ? (lang === 'ne' ? 'कपी भयो' : 'Copied') : lang === 'ne' ? 'कपी' : 'Copy Ref'}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onConfirmPaid(provider)}
            className={`w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl ${meta.bg} hover:opacity-95 text-white text-sm font-bold transition-opacity`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {lang === 'ne'
              ? `भुक्तानी पक्का गर्नुहोस् · Rs. ${amountNpr.toLocaleString()}`
              : `I've Paid via ${meta.name} · Confirm`}
          </button>
        </div>
      </div>
    </div>
  );
}
