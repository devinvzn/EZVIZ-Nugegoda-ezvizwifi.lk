import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, X } from 'lucide-react';
import { BRAND_ICON_SQUARE, BRAND_LOGO_HORIZONTAL } from './BrandLogo';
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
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
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/12 bg-[#080F1E]/95 p-6 text-white shadow-2xl backdrop-blur-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <p className="font-mono text-xs font-medium text-cyan-300">
                  ezvizwifi.lk · Official Brand Assets
                </p>
                <h2
                  id="logo-kit-title"
                  className="mt-1 font-serif-editorial text-2xl font-light text-white"
                >
                  EZVIZ WiFi Nugegoda Logo Kit
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close brand logo kit"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-slate-300 hover:border-cyan-300/40 hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 space-y-5">
              {/* Primary Horizontal Logo */}
              <div className="rounded-2xl border border-white/10 bg-[#05080F]/90 p-5">
                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="rounded-xl border border-white/10 bg-[#05080F] px-5 py-4">
                    <img
                      src={BRAND_LOGO_HORIZONTAL}
                      alt="EZVIZ WiFi Nugegoda primary horizontal logo"
                      className="h-11 w-auto object-contain mix-blend-lighten"
                    />
                  </div>
                  <a
                    href={BRAND_LOGO_HORIZONTAL}
                    download="ezviz-wifi-nugegoda-logo.png"
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-cyan-300/45 bg-cyan-400/15 px-4 py-2 text-xs font-semibold text-cyan-100 hover:border-cyan-200/75 hover:bg-cyan-400/25 hover:text-white whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Download Horizontal PNG</span>
                  </a>
                </div>
                <p className="mt-3 text-xs text-slate-400">
                  Primary horizontal lockup for dark websites, headers, banners, and showroom signage.
                </p>
              </div>

              {/* Standalone Square Icon */}
              <div className="rounded-2xl border border-white/10 bg-[#05080F]/90 p-5">
                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="rounded-xl border border-white/10 bg-[#05080F] p-3">
                    <img
                      src={BRAND_ICON_SQUARE}
                      alt="EZVIZ WiFi Nugegoda square standalone icon"
                      className="h-12 w-12 rounded-lg object-contain mix-blend-lighten"
                    />
                  </div>
                  <a
                    href={BRAND_ICON_SQUARE}
                    download="ezviz-wifi-nugegoda-icon.png"
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-300/50 hover:text-white whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Download Square Icon PNG</span>
                  </a>
                </div>
                <p className="mt-3 text-xs text-slate-400">
                  Standalone square emblem for favicons, mobile icons, social avatars, and compact headers.
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
