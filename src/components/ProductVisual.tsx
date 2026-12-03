import { useState } from 'react';
import { Camera } from 'lucide-react';

interface ProductVisualProps {
  name: string;
  sku: string;
  image?: string;
  className?: string;
  paddingClass?: string;
}

export function ProductVisual({
  name,
  sku,
  image,
  className = '',
  paddingClass = 'p-5 sm:p-6',
}: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!image || imgFailed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 bg-white/55 p-6 text-center backdrop-blur-md ${className}`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/80 bg-white/80 text-[#475569]">
          <Camera className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <p className="text-sm font-semibold text-[#0F172A]">{name}</p>
          <p className="mt-0.5 font-mono text-xs text-[#64748B]">{sku}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_38%,rgba(255,255,255,0.98)_0%,rgba(235,243,253,0.92)_62%,rgba(220,233,249,0.85)_100%)] ${paddingClass} ${className}`}
    >
      <img
        src={image}
        alt={name}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgFailed(true)}
        className="h-full w-full object-contain drop-shadow-[0_12px_18px_rgba(15,23,42,0.14)] transition-transform duration-300 ease-out group-hover:scale-[1.05]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/60"
      />
    </div>
  );
}
