import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, ExternalLink, MessageCircle, X } from 'lucide-react';
import { STORE_INFO } from '../data/products';
import { buildWhatsAppUrl } from '../utils/storeLogic';
import { SPRING_SNAPPY } from './MotionPrimitives';

interface WhatsAppPreviewModalProps {
  open: boolean;
  title: string;
  message: string;
  onClose: () => void;
}

export function WhatsAppPreviewModal({
  open,
  title,
  message,
  onClose,
}: WhatsAppPreviewModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCopied(false);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const waUrl = buildWhatsAppUrl(message);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="wa-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wa-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            key="wa-modal-card"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={SPRING_SNAPPY}
            className="glass-modal w-full max-w-lg rounded-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/75 px-6 py-4">
              <div>
                <h2
                  id="wa-modal-title"
                  className="text-base font-bold text-[#0F172A]"
                >
                  {title}
                </h2>
                <p className="mt-0.5 text-xs text-[#475569]">
                  Direct to {STORE_INFO.brandName} · {STORE_INFO.displayPhone}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close WhatsApp order preview"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#475569] hover:bg-white/80 hover:text-[#0F172A]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <p className="text-sm text-[#475569]">
                Review your pre-filled WhatsApp order message below, then tap{' '}
                <strong className="font-semibold text-[#0F172A]">
                  Open WhatsApp Chat
                </strong>{' '}
                to send it immediately to our Nugegoda sales desk.
              </p>

              <pre
                data-testid="whatsapp-message-preview"
                className="glass-subtle max-h-64 overflow-y-auto whitespace-pre-wrap rounded-xl p-4 font-mono text-xs leading-relaxed text-[#0F172A]"
              >
                {message}
              </pre>

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-whatsapp-btn inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-all whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Open WhatsApp Chat</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="glass-subtle inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-white/85 whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-[#475569]" aria-hidden="true" />
                      <span>Copy Message</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
