export const BRAND_LOGO_LIGHT = '/assets/aistudio/logo_2ddd2abd.png';
export const BRAND_LOGO_DARK = '/assets/aistudio/logo-on-dark_33976536.png';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  className?: string;
}

export function BrandLogo({
  variant = 'light',
  className = 'h-8 sm:h-9 md:h-10 w-auto',
}: BrandLogoProps) {
  const src = variant === 'dark' ? BRAND_LOGO_DARK : BRAND_LOGO_LIGHT;

  return (
    <img
      src={src}
      alt="EZVIZ WiFi LK — Smart Home Security"
      referrerPolicy="no-referrer"
      className={`block object-contain select-none ${className}`}
    />
  );
}
