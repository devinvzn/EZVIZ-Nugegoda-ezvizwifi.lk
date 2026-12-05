export const BRAND_LOGO_HORIZONTAL = '/logo.png';
export const BRAND_ICON_SQUARE = '/favicon.png';
export const BRAND_LOGO_LIGHT = '/logo.png';
export const BRAND_LOGO_DARK = '/logo.png';

interface BrandLogoProps {
  variant?: 'horizontal' | 'icon' | 'light' | 'dark';
  className?: string;
}

export function BrandLogo({
  variant = 'horizontal',
  className = 'h-8 md:h-10 w-auto',
}: BrandLogoProps) {
  const src = variant === 'icon' ? BRAND_ICON_SQUARE : BRAND_LOGO_HORIZONTAL;

  return (
    <img
      src={src}
      alt="EZVIZ WiFi Nugegoda"
      className={`block object-contain select-none mix-blend-lighten ${className}`}
    />
  );
}
