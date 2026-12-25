import { FileText, Printer, X } from 'lucide-react';
import { UI_COPY } from '../data/translations';
import { InvoiceRecord, Language } from '../types/sindu';

interface InvoiceModalProps {
  invoice: InvoiceRecord | null;
  lang: Language;
  onClose: () => void;
}

export function InvoiceModal({ invoice, lang, onClose }: InvoiceModalProps) {
  if (!invoice) return null;
  const copy = UI_COPY[lang];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`VAT Invoice ${invoice.invoiceNumber}`}
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4 print:bg-white print:p-0"
    >
      <div className="max-w-lg w-full rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden print:border-0 print:shadow-none print:max-w-none">
        {/* Action Header (hidden when printing) */}
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 print:hidden">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-800">
            <FileText className="w-4 h-4 text-orange-500" />
            <span>{copy.viewInvoice}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[34px] px-3 py-1 rounded-lg bg-[#0F2744] hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{copy.printInvoice}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Tax Invoice Body */}
        <div className="p-6 space-y-5 text-xs text-slate-800">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <p className="font-display text-xl font-extrabold text-[#0F2744]">
                SINDU <span className="text-orange-500">ONLINE</span>
              </p>
              <p className="text-slate-500 mt-0.5">Melamchi Bazar, Sindhupalchok, Nepal</p>
              <p className="text-slate-500 font-mono">PAN / VAT: 609812431</p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-bold uppercase tracking-wider text-orange-600">
                Tax Invoice (13% VAT)
              </p>
              <p className="font-mono font-bold text-slate-900 mt-0.5">{invoice.invoiceNumber}</p>
              <p className="text-slate-500">{invoice.timestamp}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 bg-slate-50 rounded-xl p-3.5 border border-slate-100">
            <div>
              <p className="text-[10px] uppercase tracking-wide font-semibold text-slate-500">
                Billed To
              </p>
              <p className="font-bold text-slate-900 mt-0.5">{invoice.customerName}</p>
              <p className="text-slate-600">Order Ref: {invoice.orderRef}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-wide font-semibold text-slate-500">
                Payment
              </p>
              <p className="font-bold text-slate-900 mt-0.5">{invoice.paymentLabel}</p>
              <p className="text-emerald-700 font-semibold uppercase">{invoice.status}</p>
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-3.5 py-2 font-medium">Description</th>
                  <th className="px-3.5 py-2 font-medium">Vertical</th>
                  <th className="px-3.5 py-2 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="px-3.5 py-3">
                    <p className="font-bold text-slate-900">{invoice.itemTitle}</p>
                    <p className="text-[11px] text-slate-500">{invoice.detail}</p>
                  </td>
                  <td className="px-3.5 py-3 uppercase text-[11px] font-semibold text-slate-600">
                    {invoice.module}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono font-semibold">
                    Rs. {invoice.subtotalNpr.toLocaleString()}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="space-y-1.5 pt-2">
            <div className="flex justify-between text-slate-600">
              <span>Taxable Subtotal</span>
              <span className="font-mono tabular-nums">
                Rs. {invoice.subtotalNpr.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>VAT (13% Nepal Tax)</span>
              <span className="font-mono tabular-nums">Rs. {invoice.vatNpr.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-[#0F2744] pt-2 border-t border-slate-200">
              <span>Grand Total</span>
              <span className="font-mono tabular-nums">Rs. {invoice.totalNpr.toLocaleString()}</span>
            </div>
          </div>

          <div className="pt-3 border-t border-dashed border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
            <span>Computer-generated receipt · No signature required.</span>
            <span className="font-mono font-bold text-slate-700">{invoice.orderRef}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
