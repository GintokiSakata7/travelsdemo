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
} from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/business';
import { useAppState } from '../../context/AppContext';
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
          Start a quick fare calculation and booking walkthrough to preview your confirmation.
        </p>
        <Link
          to="/book"
          className="mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#138A64] px-6 text-sm font-bold text-white"
        >
          <span>Start Demo Booking</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const vehicle = vehicleCategories.find((v) => v.id === booking.vehicleCategoryId);
  const vehicleName = vehicle?.name || booking.vehicleCategoryId;
  const fleetUnit = fleetUnits.find((u) => u.id === booking.assignedFleetUnitId);
  const driver = drivers.find((d) => d.id === booking.assignedDriverId);
  const trip = trips.find((t) => t.id === booking.tripId);

  const whatsappMessage = [
    `Hello ${BUSINESS_CONFIG.brand.name},`,
    `Here are my demo booking details:`,
    `Ref: ${booking.reference}`,
    `Route: ${booking.pickup} to ${booking.destination} (${booking.journeyType})`,
    `Date: ${formatDisplayDate(booking.travelDate)} at ${formatDisplayTime(booking.pickupTime)}`,
    `Vehicle: ${vehicleName} (${booking.passengers} passengers)`,
    `Name: ${booking.customerName}`,
  ].join('\n');

  const whatsappHref = buildWhatsAppUrl(BUSINESS_CONFIG.contact.whatsappNumber, whatsappMessage);

  return (
    <div className="bg-[#FAFAF7] min-h-screen py-10 sm:py-16">
      <div className="safe-container max-w-4xl">
        {/* Confirmation Hero Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-2xl bg-[#101C35] text-white p-6 sm:p-10 shadow-xl"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#138A64]">
                <CheckCircle2 className="h-6 w-6 text-white" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#D6AC60]">
                  Demo Booking Recorded
                </span>
                <h1 className="mt-1 font-editorial text-3xl sm:text-4xl text-white">
                  Booking Reference: {booking.reference}
                </h1>
                <p className="mt-1.5 text-sm text-white/75">
                  Prepared for <strong>{booking.customerName}</strong> • Synced with Admin Dispatch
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
              <strong>Frontend Demonstration Notice:</strong> This booking and payment status (
              <em>{booking.paymentStatus}</em>) were simulated locally in your browser. No real
              transaction has occurred.
            </span>
          </div>
        </motion.div>

        {/* Journey & Payment Breakdown */}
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
                {booking.journeyType} • {booking.distanceKm.toLocaleString('en-IN')} km est.
              </p>
            </div>

            <div className="rounded-xl bg-[#FAFAF7] p-4 border border-[#101C35]/10">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-[#687386]">
                <Calendar className="h-3.5 w-3.5 text-[#138A64]" />
                Date & Pickup
              </span>
              <p className="mt-1.5 font-bold text-[#101C35]">
                {formatDisplayDate(booking.travelDate)}
              </p>
              <p className="text-xs text-[#687386] mt-0.5">
                {formatDisplayTime(booking.pickupTime)} • {booking.passengers} Passenger(s)
              </p>
            </div>

            <div className="rounded-xl bg-[#FAFAF7] p-4 border border-[#101C35]/10">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-[#687386]">
                <CarFront className="h-3.5 w-3.5 text-[#138A64]" />
                Selected Vehicle
              </span>
              <p className="mt-1.5 font-bold text-[#101C35]">{vehicleName}</p>
              <p className="text-xs text-[#687386] mt-0.5">
                {fleetUnit ? `Reserved Unit: ${fleetUnit.unitCode}` : `Rate: ₹${booking.ratePerKm}/km`}
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#101C35]/10 rounded-xl border border-[#101C35]/10 text-sm">
            <div className="flex justify-between px-4 py-3">
              <span className="text-[#687386]">Estimated Base Fare</span>
              <span className="font-bold text-[#101C35]">{formatINR(booking.estimatedFare)}</span>
            </div>
            <div className="flex justify-between px-4 py-3 bg-[#E9F5EF]/60">
              <span className="font-semibold text-[#0E6F50]">
                Advance Demonstration Status ({booking.paymentStatus})
              </span>
              <span className="font-bold text-[#0E6F50]">{formatINR(booking.advanceAmount)}</span>
            </div>
            <div className="flex justify-between px-4 py-3">
              <span className="text-[#687386]">
                Remaining Estimated Balance (Excludes tolls, parking & driver allowance)
              </span>
              <span className="font-bold text-[#101C35]">
                {formatINR(booking.remainingEstimate)}
              </span>
            </div>
          </div>

          {/* Document Downloads & Actions */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#687386] mb-3">
              Browser-Generated Documents & Next Actions
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <button
                type="button"
                onClick={() => setDocModalKind('confirmation')}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#101C35] px-4 text-xs font-bold text-white hover:bg-[#18294A] cursor-pointer"
              >
                <Download className="h-4 w-4 text-[#D6AC60]" />
                <span>Download Confirmation</span>
              </button>
              <button
                type="button"
                onClick={() => setDocModalKind('receipt')}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#101C35]/15 bg-white px-4 text-xs font-bold text-[#101C35] hover:bg-[#FAFAF7] cursor-pointer"
              >
                <Receipt className="h-4 w-4 text-[#138A64]" />
                <span>Download Receipt</span>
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
              to="/admin/bookings"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#138A64]/35 bg-[#E9F5EF] px-4 text-xs font-bold text-[#0E6F50] hover:bg-[#138A64] hover:text-white transition-colors"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>Verify This Booking Live in Admin Dashboard</span>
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
          fleetUnit={fleetUnit}
          driver={driver}
          trip={trip}
        />
      )}
    </div>
  );
};
