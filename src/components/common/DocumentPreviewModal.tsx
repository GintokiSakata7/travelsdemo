import React, { useState } from 'react';
import { Download, FileCheck2, Printer, ShieldAlert, X } from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/business';
import type {
  BookingRecord,
  DriverProfile,
  FleetUnit,
  QuoteRecord,
  ScheduledDeparture,
  TripRecord,
} from '../../types';
import { downloadBookingDocumentPdf, type DocumentKind } from '../../utils/documentGenerator';
import { formatDisplayDate, formatDisplayTime, formatINR } from '../../utils/formatters';
import { BrandMark } from './BrandMark';

interface DocumentPreviewModalProps {
  open: boolean;
  onClose: () => void;
  kind: DocumentKind;
  booking: BookingRecord;
  vehicleName: string;
  departure?: ScheduledDeparture;
  quote?: QuoteRecord;
  fleetUnit?: FleetUnit;
  driver?: DriverProfile;
  trip?: TripRecord;
}

const TITLE_MAP: Record<DocumentKind, string> = {
  confirmation: 'Booking Summary & Confirmation (Demo)',
  quote: 'Private Trip Quotation (Demo)',
  receipt: 'Simulated Payment Receipt',
  itinerary: 'Sample Journey Itinerary',
  'trip-sheet': 'Driver Dispatch Trip Sheet',
};

export const DocumentPreviewModal: React.FC<DocumentPreviewModalProps> = ({
  open,
  onClose,
  kind,
  booking,
  vehicleName,
  departure,
  quote,
  fleetUnit,
  driver,
  trip,
}) => {
  const [downloading, setDownloading] = useState(false);

  if (!open) return null;

  const isShared =
    booking.bookingType === 'shared-seat' || booking.packageBookingMode === 'shared-departure';

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      await downloadBookingDocumentPdf({
        kind,
        booking,
        vehicleName,
        departure,
        quote,
        fleetUnit,
        driver,
        trip,
      });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1224]/70 p-3 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={TITLE_MAP[kind]}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#101C35]/15 bg-white shadow-2xl">
        <div className="no-print flex items-center justify-between gap-3 border-b border-[#101C35]/10 bg-[#FAFAF7] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileCheck2 className="h-5 w-5 shrink-0 text-[#138A64]" />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#101C35]">{TITLE_MAP[kind]}</p>
              <p className="text-xs text-[#687386]">
                {quote && kind === 'quote' ? quote.quoteRef : booking.reference}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#101C35]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#101C35] hover:bg-[#FAFAF7] cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              <span className="hidden sm:inline">Print</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloading}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#138A64] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0E6F50] disabled:opacity-60 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>{downloading ? 'Preparing PDF...' : 'Download PDF'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close document preview"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#101C35]/10 text-[#687386] hover:bg-white hover:text-[#101C35] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-4 sm:p-8 bg-white">
          <div className="rounded-lg border border-[#101C35]/12 overflow-hidden">
            <div className="bg-[#101C35] px-5 py-6 text-white sm:px-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <BrandMark variant="light" compact />
                  <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#D6AC60]">
                    {TITLE_MAP[kind]}
                  </p>
                </div>
                <div className="rounded-lg bg-[#138A64] px-3.5 py-2 text-left sm:text-right">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-white/80">
                    {quote && kind === 'quote' ? 'Quote Ref (Demo)' : 'Booking Ref (Demo)'}
                  </span>
                  <span className="text-base font-bold tracking-wide text-white">
                    {quote && kind === 'quote' ? quote.quoteRef : booking.reference}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 border-b border-[#138A64]/20 bg-[#E9F5EF] px-5 py-3 text-xs text-[#0E6F50] sm:px-7">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                <strong>Client Demo Document:</strong> Generated locally in your browser. All
                schedules, quotations, and simulated receipts are for demonstration only.
              </span>
            </div>

            <div className="space-y-6 px-5 py-6 sm:px-7">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#687386]">
                    Guest & Contact
                  </p>
                  <p className="mt-1 font-bold text-[#101C35]">{booking.customerName}</p>
                  <p className="text-[#687386]">{booking.customerPhone}</p>
                  {booking.customerEmail && (
                    <p className="text-[#687386] text-xs">{booking.customerEmail}</p>
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#687386]">
                    Journey Schedule
                  </p>
                  <p className="mt-1 font-bold text-[#101C35]">
                    {booking.pickup} → {booking.destination}
                  </p>
                  <p className="text-[#687386]">
                    {formatDisplayDate(booking.travelDate)} •{' '}
                    {formatDisplayTime(booking.pickupTime)}
                    {booking.returnDate && ` — Return ${formatDisplayDate(booking.returnDate)}`}
                  </p>
                  <p className="text-xs text-[#687386]">
                    Model: {booking.bookingType} • Status: {booking.bookingStatus}
                  </p>
                </div>
              </div>

              {/* Shared-Seat Summary */}
              {isShared && (
                <div className="rounded-lg border border-[#101C35]/10 bg-[#FAFAF7] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  <div>
                    <span className="text-xs text-[#687386] block">Departure</span>
                    <span className="font-bold text-[#101C35]">
                      {departure?.code || booking.departureId || 'Scheduled (Demo)'}
                    </span>
                    <span className="block text-xs text-[#687386]">{vehicleName}</span>
                  </div>
                  <div>
                    <span className="text-xs text-[#687386] block">Reserved Seats</span>
                    <span className="font-bold text-[#138A64]">
                      {booking.reservedSeats || booking.passengers} Seat(s)
                    </span>
                    {booking.farePerSeat && (
                      <span className="block text-xs text-[#687386]">
                        {formatINR(booking.farePerSeat)} / seat
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="text-xs text-[#687386] block">Total Seat Fare</span>
                    <span className="font-bold text-[#101C35]">
                      {booking.bookingValue !== null ? formatINR(booking.bookingValue) : '—'}
                    </span>
                  </div>
                </div>
              )}

              {/* Quotation Breakdown */}
              {quote && (kind === 'quote' || kind === 'confirmation') && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#687386] mb-2.5">
                    Itemized Quotation ({quote.quoteRef}) — {quote.status}
                  </h4>
                  <div className="divide-y divide-[#101C35]/10 rounded-lg border border-[#101C35]/10 text-xs sm:text-sm">
                    {quote.lineItems.map((item) => (
                      <div key={item.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                        <div>
                          <p className="font-semibold text-[#101C35]">{item.name}</p>
                          {item.description && (
                            <p className="text-[11px] text-[#687386]">{item.description}</p>
                          )}
                        </div>
                        <span className="shrink-0 font-bold text-[#101C35]">
                          {item.inclusionState === 'Separately Charged' && item.amount !== null
                            ? formatINR(item.amount)
                            : item.inclusionState}
                        </span>
                      </div>
                    ))}
                    {quote.discount > 0 && (
                      <div className="flex justify-between px-4 py-2.5 text-[#0E6F50]">
                        <span>Discount</span>
                        <span className="font-bold">- {formatINR(quote.discount)}</span>
                      </div>
                    )}
                    {quote.taxAmount > 0 && (
                      <div className="flex justify-between px-4 py-2.5">
                        <span>{quote.taxLabel || 'Applicable Tax'}</span>
                        <span className="font-bold">{formatINR(quote.taxAmount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between px-4 py-3 bg-[#101C35] text-white">
                      <span className="font-bold">
                        {quote.isProvisional ? 'Provisional Configured Total' : 'Total Quotation'}
                      </span>
                      <span className="font-extrabold">
                        {quote.grandTotal !== null ? formatINR(quote.grandTotal) : 'Pending Operator Pricing'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Receipt Summary */}
              {kind === 'receipt' && (
                <div className="divide-y divide-[#101C35]/10 rounded-lg border border-[#101C35]/10 text-sm">
                  <div className="flex justify-between px-4 py-2.5">
                    <span className="text-[#687386]">Booking Value</span>
                    <span className="font-bold text-[#101C35]">
                      {booking.bookingValue !== null
                        ? `${formatINR(booking.bookingValue)}${
                            booking.isProvisionalValue ? ' (Provisional)' : ''
                          }`
                        : 'Awaiting Quote'}
                    </span>
                  </div>
                  <div className="flex justify-between px-4 py-2.5 bg-[#E9F5EF]/50">
                    <span className="text-[#0E6F50] font-medium">
                      Simulated Collected ({booking.paymentStatus})
                    </span>
                    <span className="font-bold text-[#0E6F50]">
                      {formatINR(booking.amountCollectedDemo)}
                    </span>
                  </div>
                  {booking.bookingValue !== null && (
                    <div className="flex justify-between px-4 py-2.5">
                      <span className="text-[#687386]">Remaining Balance Estimate</span>
                      <span className="font-bold text-[#101C35]">
                        {formatINR(Math.max(0, booking.bookingValue - booking.amountCollectedDemo))}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Itinerary View */}
              {kind === 'itinerary' && (
                <ol className="space-y-2.5 text-sm">
                  <li className="rounded-lg border border-[#101C35]/10 p-3">
                    <span className="font-semibold text-[#101C35]">1. Pickup in {booking.pickup}</span>
                    <p className="text-xs text-[#687386] mt-0.5">
                      {formatDisplayDate(booking.travelDate)} at{' '}
                      {formatDisplayTime(booking.pickupTime)}
                      {departure ? ` — ${departure.pickupPoint}` : ''}
                    </p>
                  </li>
                  {booking.intermediateStops && booking.intermediateStops.length > 0 && (
                    <li className="rounded-lg border border-[#101C35]/10 p-3">
                      <span className="font-semibold text-[#101C35]">2. Planned Stops</span>
                      <p className="text-xs text-[#687386] mt-0.5">
                        {booking.intermediateStops.join(', ')}
                      </p>
                    </li>
                  )}
                  <li className="rounded-lg border border-[#101C35]/10 p-3">
                    <span className="font-semibold text-[#101C35]">Destination: {booking.destination}</span>
                    <p className="text-xs text-[#687386] mt-0.5">
                      {booking.specialInstructions || 'Schedule details finalized with travel coordinator.'}
                    </p>
                  </li>
                </ol>
              )}

              {/* Vehicle & Driver Dispatch — ONLY displayed when actually assigned */}
              {(kind === 'trip-sheet' || (!isShared && (fleetUnit || driver))) && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-lg border border-[#101C35]/10 p-4 text-sm">
                  <div>
                    <span className="text-xs text-[#687386] block">Assigned Fleet Unit</span>
                    <span className="font-semibold text-[#101C35]">
                      {fleetUnit ? `${fleetUnit.label} (${fleetUnit.unitCode})` : 'Not Yet Assigned'}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-[#687386] block">Assigned Driver</span>
                    <span className="font-semibold text-[#101C35]">
                      {driver ? `${driver.name} — ${driver.contactPlaceholder}` : 'Not Yet Assigned'}
                    </span>
                  </div>
                </div>
              )}

              <div className="border-t border-[#101C35]/10 pt-4 text-xs text-[#687386] flex flex-wrap justify-between gap-2">
                <span>{BUSINESS_CONFIG.brand.name}</span>
                <span>{BUSINESS_CONFIG.contact.phoneDisplay}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
