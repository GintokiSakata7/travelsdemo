import QRCode from 'qrcode';
import { BUSINESS_CONFIG } from '../config/business';

export function getBookingDestinationUrl(): string {
  const configured = BUSINESS_CONFIG.booking.deployedBaseOrigin.trim();
  if (configured) {
    return `${configured.replace(/\/$/, '')}/book`;
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}/book`;
  }
  return 'https://surannatravels-demo.local/book';
}

export function getDemoUpiPayload(reference: string, amount: number): string {
  const pa = encodeURIComponent(BUSINESS_CONFIG.booking.demoUpiId);
  const pn = encodeURIComponent(BUSINESS_CONFIG.booking.demoUpiPayeeName);
  const tn = encodeURIComponent(`Demo Booking ${reference}`);
  return `upi://pay?pa=${pa}&pn=${pn}&am=${Math.max(1, Math.round(amount))}&cu=INR&tn=${tn}`;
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
