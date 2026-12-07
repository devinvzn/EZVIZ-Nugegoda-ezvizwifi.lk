import { useId } from 'react';
import { OFFICIAL_FACEBOOK_URL } from '../utils/metaPixel';

export const OFFICIAL_SOCIAL_LINKS = {
  instagram: 'https://www.instagram.com/ezvizglobal/',
  facebook: OFFICIAL_FACEBOOK_URL,
  youtube: 'https://www.youtube.com/@EZVIZGlobal',
} as const;

interface SocialIconProps {
  className?: string;
}

/**
 * Official full-color WhatsApp logo (#25D366 green speech bubble with crisp white handset).
 */
export function WhatsAppBrandIcon({ className = 'h-5 w-5' }: SocialIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12.04 2C6.54 2 2.08 6.46 2.08 11.96c0 1.76.46 3.47 1.33 4.98L2 22l5.2-1.36a9.92 9.92 0 0 0 4.84 1.24h.01c5.5 0 9.96-4.46 9.96-9.96C22.01 6.46 17.54 2 12.04 2Z"
        fill="#25D366"
      />
      <path
        d="M17.5 14.92c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

/**
 * Official full-color Instagram gradient glyph (multi-stop brand radial gradient with crisp white camera glyph).
 */
export function InstagramBrandIcon({ className = 'h-5 w-5' }: SocialIconProps) {
  const uniqueId = useId();
  const gradientId = `ig-brand-grad-${uniqueId.replace(/:/g, '')}`;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient
          id={gradientId}
          cx="30%"
          cy="107%"
          r="150%"
          fx="30%"
          fy="107%"
        >
          <stop offset="0%" stopColor="#FDF497" />
          <stop offset="5%" stopColor="#FDF497" />
          <stop offset="45%" stopColor="#FD5949" />
          <stop offset="60%" stopColor="#D6249F" />
          <stop offset="90%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="5.5"
        fill={`url(#${gradientId})`}
      />
      <rect
        x="5.6"
        y="5.6"
        width="12.8"
        height="12.8"
        rx="3.6"
        stroke="#FFFFFF"
        strokeWidth="1.65"
      />
      <circle
        cx="12"
        cy="12"
        r="3.1"
        stroke="#FFFFFF"
        strokeWidth="1.65"
      />
      <circle cx="15.8" cy="8.2" r="0.95" fill="#FFFFFF" />
    </svg>
  );
}

/**
 * Official full-color Facebook logo (#1877F2 brand blue circle with modern white 'f').
 */
export function FacebookBrandIcon({ className = 'h-5 w-5' }: SocialIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" fill="#1877F2" />
      <path
        d="M15.89 15.14l.44-2.89h-2.77V10.38c0-.79.39-1.56 1.63-1.56h1.26V6.36s-1.14-.2-2.24-.2c-2.28 0-3.77 1.38-3.77 3.89v2.2H7.9v2.89h2.54v6.73a10.1 10.1 0 0 0 3.12 0v-6.73h2.33Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

/**
 * Official full-color YouTube logo (#FF0000 brand red rounded play button with crisp white triangle).
 */
export function YouTubeBrandIcon({ className = 'h-5 w-5' }: SocialIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M21.58 7.19a2.51 2.51 0 0 0-1.77-1.78C18.25 5 12 5 12 5s-6.25 0-7.81.41A2.51 2.51 0 0 0 2.42 7.19C2 8.76 2 12 2 12s0 3.24.42 4.81a2.51 2.51 0 0 0 1.77 1.78C5.75 19 12 19 12 19s6.25 0 7.81-.41a2.51 2.51 0 0 0 1.77-1.78C22 15.24 22 12 22 12s0-3.24-.42-4.81Z"
        fill="#FF0000"
      />
      <path d="M10 15.02V8.98L15.24 12 10 15.02Z" fill="#FFFFFF" />
    </svg>
  );
}
