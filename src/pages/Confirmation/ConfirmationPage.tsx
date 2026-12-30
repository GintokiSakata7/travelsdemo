import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  CarFront,
  CheckCircle2,
  Download,
  FileText,
  LayoutDashboard,
  MapPin,
  MessageCircle,
  Receipt,
  ShieldAlert,
  Ticket,
} from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/business';
import { useAppState } from '../../hooks/useAppState';
import type { DocumentKind } from '../../utils/documentGenerator';
import {
  buildWhatsAppUrl,
  formatDisplayDate,
  formatDisplayTime,
  formatINR,
} from '../../utils/formatters';
import { DocumentPreviewModal } from '../../components/common/DocumentPreviewModal';

export const ConfirmationPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const refParam = searchParams.get('ref');

  const {
    bookings,
    departures,
    quotes,
    latestCompletedBookingId,
    vehicleCategories,
    fleetUnits,
    drivers,
    trips,
  } = useAppState();

  const [docModalKind, setDocModalKind] = useState<DocumentKind | null>(null);

  const booking = useMemo(() => {
    if (refParam) {
      const byRef = bookings.find((b) => b.reference === refParam);
      if (byRef) return byRef;
    }
    if (latestCompletedBookingId) {
      const byLatest = bookings.find((b) => b.id === latestCompletedBookingId);
      if (byLatest) return byLatest;
    }
    return bookings[0];
  }, [bookings, refParam, latestCompletedBookingId]);

  if (!booking) {
    return (
      <div className="safe-container py-20 text-center">
        <h1 className="font-editorial text-3xl text-[#101C35]">No Booking Reference Found</h1>
        <p className="mt-2 text-sm text-[#687386]">
          Choose shared seats, private vehicle hire, or a package option to submit a demo booking.
        </p>
        <Link
          to="/book"
          className="mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#138A64] px-6 text-sm font-bold text-white"
        >
          <span>Choose Booking Mode</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const isShared =
    booking.bookingType === 'shared-seat' || booking.packageBookingMode === 'shared-departure';
  const departure = booking.departureId
    ? departures.find((d) => d.id === booking.departureId)
    : undefined;
  const quote = booking.quotationId
    ? quotes.find((q) => q.id === booking.quotationId)
    : undefined;
  const vehicle = vehicleCategories.find((v) => v.id === booking.vehicleCategoryId);
  const vehicleName = vehicle?.name || 'Vehicle Category To Be Confirmed';
  const fleetUnit = fleetUnits.find((u) => u.id === booking.assignedFleetUnitId);
  const driver = drivers.find((d) => d.id === booking.assignedDriverId);
  const trip = trips.find((t) => t.id === booking.tripId);

  const headlineLabel =
    booking.bookingStatus === 'Seat Reserved (Demo)'
      ? 'Seat Reservation Submitted (Demo)'
      : booking.bookingStatus === 'Quote Requested'
      ? booking.bookingType === 'package'
        ? 'Package Enquiry Submitted (Demo)'
        : 'Private Trip Quotation Requested'
      : booking.bookingStatus === 'Confirmed (Demo)' || booking.bookingStatus === 'Assigned'
      ? 'Demo Booking Confirmed'
      : booking.bookingStatus;

  const whatsappMessage = [
    `Hello ${BUSINESS_CONFIG.brand.name},`,
    `Reference: ${booking.reference} (${booking.bookingStatus})`,
    `Route: ${booking.pickup} to ${booking.destination}`,
    `Date: ${formatDisplayDate(booking.travelDate)} at ${formatDisplayTime(booking.pickupTime)}`,
    isShared
      ? `Reserved Seats: ${booking.reservedSeats || booking.passengers} on ${departure?.code || 'Scheduled Coach'}`
      : `Vehicle Preference: ${vehicleName} (${booking.passengers} passengers)`,
    `Name: ${booking.customerName}`,
  ].join('\n');

  const whatsappHref = buildWhatsAppUrl(BUSINESS_CONFIG.contact.whatsappNumber, whatsappMessage);

  return (
    <div className="bg-[#FAFAF7] min-h-screen py-10 sm:py-16">
      <div className="safe-container max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="rounded-2xl bg-[#101C35] text-white p-6 sm:p-10 shadow-xl"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#138A64]">
                {isShared ? (
                  <Ticket className="h-6 w-6 text-white" />
                ) : (
                  <CheckCircle2 className="h-6 w-6 text-white" />
                )}
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#D6AC60]">
                  {headlineLabel}
                </span>
                <h1 className="mt-1 font-editorial text-3xl sm:text-4xl text-white">
                  Reference: {booking.reference}
                </h1>
                <p className="mt-1.5 text-sm text-white/75">
                  Recorded for <strong>{booking.customerName}</strong> • Synced live with Admin
                  Operations
                </p>
              </div>
            </div>

            <span className="rounded-full bg-[#E9F5EF] px-3.5 py-1.5 text-xs font-bold text-[#0E6F50]">
              {booking.bookingStatus}
            </span>
          </div>

          <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-white/15 bg-white/10 p-3.5 text-xs text-white/85">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-[#D6AC60]" />
            <span>
              <strong>Frontend Demonstration Notice:</strong> Payment simulation status:{' '}
              <em>{booking.paymentStatus}</em>. No real money transfer or external dispatch has
              occurred.
            </span>
          </div>
        </motion.div>

        <div className="mt-6 rounded-2xl border border-[#101C35]/12 bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-sm">
            <div className="rounded-xl bg-[#FAFAF7] p-4 border border-[#101C35]/10">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-[#687386]">
                <MapPin className="h-3.5 w-3.5 text-[#138A64]" />
                Journey Route
              </span>
              <p className="mt-1.5 font-bold text-[#101C35]">
                {booking.pickup} → {booking.destination}
              </p>
              <p className="text-xs text-[#687386] mt-0.5">
                {booking.bookingType === 'shared-seat'
                  ? 'Scheduled Shared Departure'
                  : booking.journeyType || booking.bookingType}
              </p>
            </div>

            <div className="rounded-xl bg-[#FAFAF7] p-4 border border-[#101C35]/10">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-[#687386]">
                <Calendar className="h-3.5 w-3.5 text-[#138A64]" />
                Date &amp; Pickup
              </span>
              <p className="mt-1.5 font-bold text-[#101C35]">
                {formatDisplayDate(booking.travelDate)}
              </p>
              <p className="text-xs text-[#687386] mt-0.5">
                {formatDisplayTime(booking.pickupTime)} •{' '}
                {isShared
                  ? `${booking.reservedSeats || booking.passengers} Seat(s)`
                  : `${booking.passengers} Passenger(s)`}
              </p>
            </div>

            <div className="rounded-xl bg-[#FAFAF7] p-4 border border-[#101C35]/10">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-[#687386]">
                <CarFront className="h-3.5 w-3.5 text-[#138A64]" />
                {isShared ? 'Scheduled Coach' : 'Vehicle & Dispatch'}
              </span>
              <p className="mt-1.5 font-bold text-[#101C35]">{vehicleName}</p>
              <p className="text-xs text-[#687386] mt-0.5">
                {isShared
                  ? `Departure ${departure?.code || booking.departureId} (Shared Seats)`
                  : fleetUnit
                  ? `Assigned Unit: ${fleetUnit.unitCode}${driver ? ` • ${driver.name}` : ''}`
                  : 'Vehicle assignment pending admin dispatch'}
              </p>
            </div>
          </div>

          {/* Mode-Aware Financial Summary */}
          <div className="divide-y divide-[#101C35]/10 rounded-xl border border-[#101C35]/10 text-sm">
            {isShared ? (
              <>
                <div className="flex justify-between px-4 py-3">
                  <span className="text-[#687386]">
                    Seat Fare ({booking.reservedSeats || booking.passengers} ×{' '}
                    {formatINR(booking.farePerSeat || 0)})
                  </span>
                  <span className="font-bold text-[#101C35]">
                    {formatINR(booking.bookingValue || 0)}
                  </span>
                </div>
                <div className="flex justify-between px-4 py-3 bg-[#E9F5EF]/60">
                  <span className="font-semibold text-[#0E6F50]">
                    Payment Simulation Status ({booking.paymentStatus})
                  </span>
                  <span className="font-bold text-[#0E6F50]">
                    {formatINR(booking.amountCollectedDemo)}
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-between px-4 py-3">
                  <span className="text-[#687386]">Quotation Value</span>
                  <span className="font-bold text-[#101C35]">
                    {booking.bookingValue !== null
                      ? `${formatINR(booking.bookingValue)}${
                          booking.isProvisionalValue ? ' (Provisional)' : ''
                        }`
                      : 'Awaiting Operator Quote'}
                  </span>
                </div>
                <div className="flex justify-between px-4 py-3 bg-[#E9F5EF]/60">
                  <span className="font-semibold text-[#0E6F50]">
                    Simulated Payment Status ({booking.paymentStatus})
                  </span>
                  <span className="font-bold text-[#0E6F50]">
                    {formatINR(booking.amountCollectedDemo)}
                  </span>
                </div>
              </>
            )}
          </div>

          {quote && (
            <div className="rounded-xl border border-[#138A64]/25 bg-[#E9F5EF]/60 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[#0E6F50]">
                <strong>Linked Quotation ({quote.quoteRef}):</strong> Status is currently{' '}
                <em>{quote.status}</em>. Open Admin → Quote Requests to customize line items, or
                view the customer quotation breakdown.
              </div>
              <Link
                to={`/book/quote/${quote.id}`}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#101C35] px-4 text-xs font-bold text-white"
              >
                <span>Open Quote View</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          {/* Browser-Generated Actions */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#687386] mb-3">
              Browser-Generated Documents &amp; Next Actions
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <button
                type="button"
                onClick={() => setDocModalKind(quote ? 'quote' : 'confirmation')}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#101C35] px-4 text-xs font-bold text-white hover:bg-[#18294A] cursor-pointer"
              >
                <Download className="h-4 w-4 text-[#D6AC60]" />
                <span>{quote ? 'View Quote PDF' : 'Confirmation PDF'}</span>
              </button>
              <button
                type="button"
                onClick={() => setDocModalKind('receipt')}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#101C35]/15 bg-white px-4 text-xs font-bold text-[#101C35] hover:bg-[#FAFAF7] cursor-pointer"
              >
                <Receipt className="h-4 w-4 text-[#138A64]" />
                <span>Receipt Preview</span>
              </button>
              <button
                type="button"
                onClick={() => setDocModalKind('itinerary')}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#101C35]/15 bg-white px-4 text-xs font-bold text-[#101C35] hover:bg-[#FAFAF7] cursor-pointer"
              >
                <FileText className="h-4 w-4 text-[#138A64]" />
                <span>View Itinerary</span>
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#138A64] px-4 text-xs font-bold text-white hover:bg-[#0E6F50]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Enquiry</span>
              </a>
            </div>
          </div>

          <div className="border-t border-[#101C35]/10 pt-5 flex flex-wrap items-center justify-between gap-3">
            <Link
              to={
                quote
                  ? '/admin/quotes'
                  : isShared
                  ? '/admin/departures'
                  : '/admin/bookings'
              }
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#138A64]/35 bg-[#E9F5EF] px-4 text-xs font-bold text-[#0E6F50] hover:bg-[#138A64] hover:text-white transition-colors"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>
                {quote
                  ? 'Open in Admin → Quote Requests'
                  : isShared
                  ? 'Verify Inventory in Admin → Departures'
                  : 'Verify Record in Admin → Bookings'}
              </span>
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-[#687386] hover:text-[#101C35]"
            >
              <span>Back to Homepage</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {docModalKind && (
        <DocumentPreviewModal
          open={true}
          onClose={() => setDocModalKind(null)}
          kind={docModalKind}
          booking={booking}
          vehicleName={vehicleName}
          departure={departure}
          quote={quote}
          fleetUnit={fleetUnit}
          driver={driver}
          trip={trip}
        />
      )}
    </div>
  );
};
