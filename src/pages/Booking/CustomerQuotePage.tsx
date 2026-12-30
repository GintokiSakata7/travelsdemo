import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CarFront,
  CheckCircle2,
  Download,
  MessageCircle,
  ShieldAlert,
} from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/business';
import { useAppState } from '../../hooks/useAppState';
import { buildWhatsAppUrl, formatDisplayDate, formatDisplayTime, formatINR } from '../../utils/formatters';
import { DocumentPreviewModal } from '../../components/common/DocumentPreviewModal';

export const CustomerQuotePage: React.FC = () => {
  const { quoteId } = useParams<{ quoteId: string }>();
  const navigate = useNavigate();

  const {
    quotes,
    bookings,
    vehicleCategories,
    fleetUnits,
    drivers,
    trips,
    acceptQuoteDemo,
  } = useAppState();

  const [simulateAdvance, setSimulateAdvance] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openPdf, setOpenPdf] = useState(false);

  const quote = quotes.find((q) => q.id === quoteId || q.quoteRef === quoteId);
  const booking = quote ? bookings.find((b) => b.id === quote.bookingId) : undefined;
  const vehicle = quote
    ? vehicleCategories.find((v) => v.id === quote.vehicleCategoryId)
    : undefined;

  if (!quote || !booking) {
    return (
      <div className="safe-container py-20 text-center">
        <h1 className="font-editorial text-3xl text-[#101C35]">Quotation Not Found</h1>
        <p className="mt-2 text-sm text-[#687386]">
          Check your booking confirmation or request a new private vehicle quotation.
        </p>
        <Link
          to="/book/private"
          className="mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#138A64] px-6 text-sm font-bold text-white"
        >
          <span>Request Private Quote</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const handleAcceptQuote = () => {
    const res = acceptQuoteDemo(quote.id, simulateAdvance);
    if (!res.ok || !res.booking) {
      setError(res.error || 'Quotation cannot be accepted yet.');
      return;
    }
    navigate(`/booking/confirmation?ref=${encodeURIComponent(res.booking.reference)}`);
  };

  const whatsappHref = buildWhatsAppUrl(
    BUSINESS_CONFIG.contact.whatsappNumber,
    `Hello ${BUSINESS_CONFIG.brand.name}, I am reviewing Quotation ${quote.quoteRef} for ${quote.pickup} to ${quote.destination} (${quote.journeyType}).`
  );

  const advancePreview =
    quote.grandTotal !== null
      ? Math.min(BUSINESS_CONFIG.booking.defaultAdvanceAmount, quote.grandTotal)
      : 0;

  return (
    <div className="bg-[#FAFAF7] min-h-screen py-10 sm:py-16">
      <div className="safe-container max-w-4xl space-y-6">
        <Link
          to="/book/private"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#687386] hover:text-[#101C35]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Private Vehicle Booking</span>
        </Link>

        {/* Header Banner */}
        <div className="rounded-2xl bg-[#101C35] text-white p-6 sm:p-8 shadow-xl">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#D6AC60]">
                Itemized Private Trip Quotation
              </span>
              <h1 className="mt-1 font-editorial text-3xl sm:text-4xl">
                {quote.quoteRef} — {quote.pickup} → {quote.destination}
              </h1>
              <p className="mt-1.5 text-sm text-white/75">
                Prepared for <strong>{quote.customerName}</strong> • {quote.journeyType} •{' '}
                {vehicle?.name}
              </p>
            </div>
            <span className="rounded-full bg-[#E9F5EF] px-3.5 py-1.5 text-xs font-bold text-[#0E6F50]">
              {quote.status}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs rounded-xl bg-[#18294A] p-4 border border-white/10">
            <div>
              <span className="text-white/60 block">Schedule</span>
              <span className="font-bold">
                {formatDisplayDate(quote.travelDate)} at {formatDisplayTime(quote.pickupTime)}
                {quote.returnDate && ` — ${formatDisplayDate(quote.returnDate)}`}
              </span>
            </div>
            <div>
              <span className="text-white/60 block">Group &amp; Luggage</span>
              <span className="font-bold">
                {quote.passengers} Passenger(s) • {quote.luggageBags} Bag(s)
              </span>
            </div>
            <div>
              <span className="text-white/60 block">Vehicle Allocation</span>
              <span className="font-bold inline-flex items-center gap-1">
                <CarFront className="h-3.5 w-3.5 text-[#D6AC60]" />
                {booking.assignedFleetUnitId
                  ? 'Assigned by Dispatch'
                  : 'Assigned upon acceptance & dispatch'}
              </span>
            </div>
          </div>
        </div>

        {/* Provisional Banner if unconfirmed charges exist */}
        {quote.isProvisional && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 flex items-start gap-2.5">
            <AlertTriangle className="h-4.5 w-4.5 shrink-0 text-amber-700 mt-0.5" />
            <div>
              <p className="font-bold">Provisional Quotation Notice</p>
              <p className="mt-0.5">
                One or more charges below are marked <em>Payable at Actuals</em> or{' '}
                <em>To Be Confirmed</em>. Do not treat the configured numeric subtotal as an
                all-inclusive final settlement without operator confirmation.
              </p>
            </div>
          </div>
        )}

        {/* Line Items Table */}
        <div className="rounded-2xl border border-[#101C35]/12 bg-white overflow-hidden shadow-xs">
          <div className="border-b border-[#101C35]/10 px-6 py-4 flex items-center justify-between">
            <h2 className="font-bold text-base text-[#101C35]">Quotation Breakdown</h2>
            <button
              type="button"
              onClick={() => setOpenPdf(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#101C35]/15 px-3 text-xs font-bold text-[#101C35] hover:bg-[#FAFAF7] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#138A64]" />
              <span>Preview / PDF</span>
            </button>
          </div>

          <div className="divide-y divide-[#101C35]/10">
            {quote.lineItems.map((item) => (
              <div
                key={item.id}
                className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
              >
                <div>
                  <p className="font-semibold text-[#101C35]">{item.name}</p>
                  {item.description && (
                    <p className="text-xs text-[#687386]">{item.description}</p>
                  )}
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold self-start sm:self-center ${
                    item.inclusionState === 'Included'
                      ? 'bg-[#E9F5EF] text-[#0E6F50]'
                      : item.inclusionState === 'Separately Charged'
                      ? 'bg-[#101C35] text-white'
                      : item.inclusionState === 'To Be Confirmed'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {item.inclusionState === 'Separately Charged' && item.amount !== null
                    ? formatINR(item.amount)
                    : item.inclusionState}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#101C35]/12 bg-[#FAFAF7] px-6 py-4 space-y-2 text-sm">
            {quote.discount > 0 && (
              <div className="flex justify-between text-[#0E6F50]">
                <span>Configured Discount</span>
                <span className="font-bold">- {formatINR(quote.discount)}</span>
              </div>
            )}
            {quote.taxAmount > 0 && (
              <div className="flex justify-between">
                <span className="text-[#687386]">{quote.taxLabel || 'Configured Tax'}</span>
                <span className="font-bold text-[#101C35]">{formatINR(quote.taxAmount)}</span>
              </div>
            )}
            <div className="flex justify-between items-baseline pt-2 border-t border-[#101C35]/10">
              <span className="font-bold text-[#101C35]">
                {quote.isProvisional
                  ? 'Configured Numeric Total (Provisional)'
                  : 'Configured Quotation Total'}
              </span>
              <span className="font-editorial text-3xl text-[#138A64]">
                {quote.grandTotal !== null ? formatINR(quote.grandTotal) : 'Awaiting Quote'}
              </span>
            </div>
          </div>
        </div>

        {/* Simulated Customer Acceptance */}
        {quote.status !== 'Accepted (Demo)' ? (
          <div className="rounded-2xl border-2 border-[#138A64]/35 bg-white p-6 space-y-4 shadow-sm">
            <div className="flex items-start gap-2.5 text-xs text-[#0E6F50] bg-[#E9F5EF] p-3.5 rounded-xl">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                <strong>Non-Payable Simulation:</strong> No live payment gateway or UPI transfer
                is requested. Accepting this quote records a simulated confirmation and queues your
                booking for vehicle &amp; driver dispatch.
              </span>
            </div>

            {quote.grandTotal !== null && (
              <label className="flex items-center gap-3 rounded-xl border border-[#101C35]/12 bg-[#FAFAF7] p-4 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={simulateAdvance}
                  onChange={(e) => setSimulateAdvance(e.target.checked)}
                  className="h-4 w-4 accent-[#138A64]"
                />
                <span>
                  Simulate booking advance of{' '}
                  <strong>{formatINR(advancePreview)}</strong> alongside acceptance
                </span>
              </label>
            )}

            {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                disabled={quote.grandTotal === null}
                onClick={handleAcceptQuote}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#138A64] px-6 text-sm font-bold text-white hover:bg-[#0E6F50] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="h-4.5 w-4.5" />
                <span>Accept Quotation (Demo)</span>
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-5 text-sm font-bold text-[#101C35]"
              >
                <MessageCircle className="h-4 w-4 text-[#138A64]" />
                <span>Discuss on WhatsApp</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#138A64]/30 bg-[#E9F5EF] p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-[#0E6F50] font-bold">
              ✓ Quotation Accepted (Demo) — Linked to Booking {booking.reference}
            </div>
            <Link
              to={`/booking/confirmation?ref=${encodeURIComponent(booking.reference)}`}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#101C35] px-4 text-xs font-bold text-white"
            >
              <span>View Booking Confirmation</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>

      {openPdf && (
        <DocumentPreviewModal
          open={true}
          onClose={() => setOpenPdf(false)}
          kind="quote"
          booking={booking}
          vehicleName={vehicle?.name || quote.vehicleCategoryId}
          quote={quote}
          fleetUnit={fleetUnits.find((u) => u.id === booking.assignedFleetUnitId)}
          driver={drivers.find((d) => d.id === booking.assignedDriverId)}
          trip={trips.find((t) => t.id === booking.tripId)}
        />
      )}
    </div>
  );
};
