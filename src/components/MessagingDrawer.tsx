import { FormEvent, useEffect, useRef, useState } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';
import { ChatMessage, ChatThread, Language } from '../types/sindu';

interface MessagingDrawerProps {
  open: boolean;
  lang: Language;
  threads: ChatThread[];
  activeThreadId: string | null;
  messages: ChatMessage[];
  currentUserName: string;
  onSelectThread: (threadId: string) => void;
  onSendMessage: (threadId: string, text: string) => Promise<void>;
  onClose: () => void;
}

const QUICK_REPLIES_EN = [
  'I am at the main gate.',
  'Please share ETA.',
  'Call when nearby.',
  'Thanks! Received.',
];

const QUICK_REPLIES_NE = [
  'म मुख्य गेटमा छु।',
  'कति समय लाग्छ?',
  'नजिक आएपछि फोन गर्नुहोस्।',
  'धन्यवाद! प्राप्त भयो।',
];

export function MessagingDrawer({
  open,
  lang,
  threads,
  activeThreadId,
  messages,
  currentUserName,
  onSelectThread,
  onSendMessage,
  onClose,
}: MessagingDrawerProps) {
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  const activeThread = threads.find((t) => t.id === activeThreadId) || threads[0] || null;
  const threadMessages = activeThread
    ? messages.filter((m) => m.threadId === activeThread.id)
    : [];

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open, threadMessages.length]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeThread || !draft.trim() || sending) return;
    setSending(true);
    try {
      await onSendMessage(activeThread.id, draft.trim());
      setDraft('');
    } finally {
      setSending(false);
    }
  };

  const quickReplies = lang === 'ne' ? QUICK_REPLIES_NE : QUICK_REPLIES_EN;

  return (
    <div
      className="fixed inset-0 z-[75] flex justify-end bg-slate-950/50 backdrop-blur-[2px] print:hidden"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-lg bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
        aria-label="Customer and partner messaging"
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <MessageSquare className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-[#0F2744] truncate">
                {lang === 'ne' ? 'ग्राहक–पार्टनर सन्देश' : 'Partner & Driver Chat'}
              </h3>
              <p className="text-xs text-slate-500 truncate">
                {activeThread
                  ? `${activeThread.partnerName} · ${activeThread.orderRef}`
                  : lang === 'ne'
                    ? 'अर्डर वा राइड छान्नुहोस्'
                    : 'Direct messaging for orders & rides'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close messaging drawer"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {threads.length > 0 && (
          <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50 flex gap-2 overflow-x-auto">
            {threads.map((t) => {
              const selected = activeThread?.id === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectThread(t.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                    selected
                      ? 'bg-[#0F2744] text-white border-[#0F2744]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-orange-400'
                  }`}
                >
                  {t.orderRef} · {t.partnerName.split(' ')[0]}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/70">
          {!activeThread ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-2 py-12">
              <MessageSquare className="w-8 h-8 text-slate-300" />
              <p className="text-sm font-medium text-slate-600">
                {lang === 'ne'
                  ? 'अहिलेसम्म कुनै सन्देश थ्रेड छैन।'
                  : 'No active chat threads yet.'}
              </p>
              <p className="text-xs text-slate-500 max-w-xs">
                {lang === 'ne'
                  ? 'कुनै अर्डर वा राइडबाट च्याट खोल्नुहोस्।'
                  : 'Open any order in Wallet & Orders or book a Ride to message your vendor or driver.'}
              </p>
            </div>
          ) : (
            <>
              <div className="text-center py-1">
                <span className="inline-block text-[11px] font-medium text-slate-500 bg-white border border-slate-200 rounded-lg px-3 py-1">
                  {activeThread.title}
                </span>
              </div>

              {threadMessages.map((msg) => {
                const mine = msg.senderRole === 'customer' && msg.senderName === currentUserName;
                const isCustomer = msg.senderRole === 'customer';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${mine || isCustomer ? 'items-end' : 'items-start'}`}
                  >
                    <p className="text-[10px] font-medium text-slate-500 mb-0.5 px-1">
                      {msg.senderName} · {msg.timestamp}
                    </p>
                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        isCustomer
                          ? 'bg-[#0F2744] text-white rounded-br-sm'
                          : 'bg-white border border-slate-200 text-slate-900 rounded-bl-sm'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })}
              <div ref={endRef} />
            </>
          )}
        </div>

        {activeThread && (
          <div className="p-3.5 border-t border-slate-200 bg-white space-y-2.5">
            <div className="flex gap-1.5 overflow-x-auto pb-0.5">
              {quickReplies.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void onSendMessage(activeThread.id, q)}
                  className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-orange-50 hover:text-orange-700 text-slate-700 whitespace-nowrap shrink-0 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                type="text"
                maxLength={400}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={
                  lang === 'ne' ? 'सन्देश लेख्नुहोस्...' : 'Type a message to partner or driver...'
                }
                className="flex-1 min-h-[42px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <button
                type="submit"
                disabled={!draft.trim() || sending}
                aria-label="Send message"
                className="w-11 h-11 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white flex items-center justify-center shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </aside>
    </div>
  );
}
