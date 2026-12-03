import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, X } from 'lucide-react';
import { BRAND_LOGO_DARK, BRAND_LOGO_LIGHT } from './BrandLogo';
import { SPRING_SNAPPY } from './MotionPrimitives';

interface LogoKitModalProps {
  open: boolean;
  onClose: () => void;
}

export function LogoKitModal({ open, onClose }: LogoKitModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="logo-kit-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="logo-kit-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            key="logo-kit-card"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={SPRING_SNAPPY}
            className="glass-modal relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-8"
          >
        <div className="flex items-start justify-between gap-4 border-b border-[#0F172A]/8 pb-4">
          <div>
            <p className="font-mono text-xs font-medium text-[#0F52BA]">
              ezvizwifi.lk · Official Brand Assets
            </p>
            <h2
              id="logo-kit-title"
              className="mt-1 font-display text-xl font-bold text-[#0F172A]"
            >
              EZVIZ WiFi LK Logo Files
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close brand logo kit"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#475569] hover:bg-white/80 hover:text-[#0F172A]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          {/* Light Surface Logo */}
          <div className="glass-card rounded-2xl p-5">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div className="rounded-xl border border-white/80 bg-white/95 px-5 py-4 shadow-sm">
                <img
                  src={BRAND_LOGO_LIGHT}
                  alt="EZVIZ WiFi LK logo for light backgrounds"
                  referrerPolicy="no-referrer"
                  className="h-11 w-auto object-contain"
                />
              </div>
              <a
                href={BRAND_LOGO_LIGHT}
                download="ezviz-wifi-lk-logo-light.png"
                className="glass-primary-btn inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Download Light PNG</span>
              </a>
            </div>
            <p className="mt-3 text-xs text-[#475569]">
              Official transparent PNG for white backgrounds, invoices, and
              documents.
            </p>
          </div>

          {/* Dark Surface Logo */}
          <div className="glass-card rounded-2xl p-5">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div className="rounded-xl bg-[#0F172A] px-5 py-4 shadow-sm">
                <img
                  src={BRAND_LOGO_DARK}
                  alt="EZVIZ WiFi LK logo for dark backgrounds"
                  referrerPolicy="no-referrer"
                  className="h-11 w-auto object-contain"
                />
              </div>
              <a
                href={BRAND_LOGO_DARK}
                download="ezviz-wifi-lk-logo-dark.png"
                className="glass-subtle inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-white/90 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Download Dark PNG</span>
              </a>
            </div>
            <p className="mt-3 text-xs text-[#475569]">
              Official transparent PNG for dark banners, footers, and signage.
            </p>
          </div>
        </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
