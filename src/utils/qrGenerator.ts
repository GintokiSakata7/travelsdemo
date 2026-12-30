import QRCode from 'qrcode';
import { BUSINESS_CONFIG } from '../config/business';

export function getWebsiteDestinationUrl(path = '/book'): string {
  const configured = BUSINESS_CONFIG.booking.deployedBaseOrigin.trim();
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  if (configured) {
    return `${configured.replace(/\/$/, '')}${cleanPath}`;
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${cleanPath}`;
  }
  return `https://surannatravels-demo.local${cleanPath}`;
}

export function getBookingDestinationUrl(): string {
  return getWebsiteDestinationUrl('/book');
}

export async function generateQrDataUrl(text: string, darkColor = '#101C35'): Promise<string> {
  return QRCode.toDataURL(text, {
    width: 320,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: darkColor,
      light: '#FFFFFF',
    },
  });
}
