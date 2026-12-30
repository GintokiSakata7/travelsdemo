import React, { useMemo, useState } from 'react';
import { CreditCard, FileText, ShieldAlert } from 'lucide-react';
import { useAppState } from '../../hooks/useAppState';
import type { BookingRecord, PaymentDemoStatus } from '../../types';
import { DocumentPreviewModal } from '../../components/common/DocumentPreviewModal';
import { formatDisplayDate, formatINR } from '../../utils/formatters';

export const AdminPaymentsPage: React.FC = () => {
  const {
    bookings,
    quotes,
    departures,
    vehicleCategories,
    updateBookingDetails,
  } = useAppState();

  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [receiptBooking, setReceiptBooking] = useState<BookingRecord | null>(null);

  const summary = useMemo(() => {
    let collectedDemo = 0;
    let pendingAdvanceCount = 0;
    let remainingEstBalance = 0;
    let refundedDemo = 0;
    let openQuotesPipeline = 0;

    for (const b of bookings) {
      if (b.paymentStatus === 'Refunded (Demo)') {
        refundedDemo += b.amountCollectedDemo;
      } else {
        collectedDemo += b.amountCollectedDemo;
      }

      if (b.paymentStatus === 'Pending Advance' && b.bookingStatus !== 'Cancelled (Demo)') {
        pendingAdvanceCount += 1;
      }

      if (b.bookingValue !== null && b.bookingStatus !== 'Cancelled (Demo)') {
        remainingEstBalance += Math.max(0, b.bookingValue - b.amountCollectedDemo);
      }
    }

    for (const q of quotes) {
      if (q.status !== 'Accepted (Demo)' && q.status !== 'Declined' && q.status !== 'Expired') {
        if (q.grandTotal !== null) openQuotesPipeline += q.grandTotal;
      }
    }

    return {
      collectedDemo,
      pendingAdvanceCount,
      remainingEstBalance,
      refundedDemo,
      openQuotesPipeline,
    };
  }, [bookings, quotes]);

  const filteredRecords = useMemo(
    () =>
      bookings.filter(
        (b) => statusFilter === 'ALL' || b.paymentStatus === statusFilter
      ),
    [bookings, statusFilter]
  );

  const getVehicleLabel = (b: BookingRecord) => {
    if (b.vehicleCategoryId) {
      return vehicleCategories.find((v) => v.id === b.vehicleCategoryId)?.name || b.vehicleCategoryId;
    }
    const dep = departures.find((d) => d.id === b.departureId);
    return (
      vehicleCategories.find((v) => v.id === dep?.vehicleCategoryId)?.name || 'Scheduled Coach'
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F5EF] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0E6F50]">
          <CreditCard className="h-3.5 w-3.5" />
          Simulated Payment Ledger (No Real Transactions)
        </span>
        <h1 className="mt-2 font-editorial text-2xl sm:text-3xl text-[#101C35]">
          Payments &amp; Sample Receipts
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#687386]">
          Tracks simulated demo advances, pending advances, estimated balances, and refunded demo
          records. Unaccepted quotations are excluded from collected demo revenue.
        </p>
      </div>

      {/* Explicit Non-Transaction Disclaimer */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950 flex items-start gap-2.5">
        <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
        <span>
          <strong>Demonstration Mode:</strong> No real UPI gateway, bank account, or payment
          verification runs in this browser demo. Sample QR codes on the website strictly link to
          the booking page URL, never to a payment VPA.
        </span>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-[#101C35]/12 bg-white p-4">
          <p className="text-[11px] font-semibold text-[#687386]">Simulated Advances Collected</p>
          <p className="mt-1 text-xl font-extrabold text-[#138A64]">
            {formatINR(summary.collectedDemo)}
          </p>
        </div>
        <div className="rounded-xl border border-[#101C35]/12 bg-white p-4">
          <p className="text-[11px] font-semibold text-[#687386]">Pending Advance Action</p>
          <p className="mt-1 text-xl font-extrabold text-[#101C35]">
            {summary.pendingAdvanceCount} Records
          </p>
        </div>
        <div className="rounded-xl border border-[#101C35]/12 bg-white p-4">
          <p className="text-[11px] font-semibold text-[#687386]">Est. Remaining Balance</p>
          <p className="mt-1 text-xl font-extrabold text-[#101C35]">
            {formatINR(summary.remainingEstBalance)}
          </p>
        </div>
        <div className="rounded-xl border border-[#101C35]/12 bg-white p-4">
          <p className="text-[11px] font-semibold text-[#687386]">Refunded (Demo)</p>
          <p className="mt-1 text-xl font-extrabold text-red-700">
            {formatINR(summary.refundedDemo)}
          </p>
        </div>
        <div className="rounded-xl border border-[#D6AC60]/40 bg-[#FFF8EB] p-4">
          <p className="text-[11px] font-semibold text-[#7A5413]">
            Open Quote Value (Uncollected)
          </p>
          <p className="mt-1 text-xl font-extrabold text-[#7A5413]">
            {formatINR(summary.openQuotesPipeline)}
          </p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#101C35]/10 bg-white p-4">
        <span className="text-xs font-bold text-[#101C35]">
          Showing {filteredRecords.length} payment ledger record(s)
        </span>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by payment status"
          className="h-10 rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-xs font-semibold"
        >
          <option value="ALL">All Simulation States</option>
          <option value="Advance Simulated">Advance Simulated</option>
          <option value="Pending Advance">Pending Advance</option>
          <option value="Not Applicable (Enquiry)">Not Applicable (Enquiry)</option>
          <option value="Refunded (Demo)">Refunded (Demo)</option>
        </select>
      </div>

      <div className="space-y-3">
        {filteredRecords.map((b) => {
          const remaining =
            b.bookingValue !== null ? Math.max(0, b.bookingValue - b.amountCollectedDemo) : null;
          return (
            <div
              key={b.id}
              className="rounded-xl border border-[#101C35]/12 bg-white p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#101C35]">
                    {b.reference}
                  </span>
                  <span className="rounded bg-[#101C35]/8 px-2 py-0.5 text-[10px] font-bold uppercase text-[#101C35]">
                    {b.bookingType}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      b.paymentStatus === 'Advance Simulated'
                        ? 'bg-[#E9F5EF] text-[#0E6F50]'
                        : b.paymentStatus === 'Refunded (Demo)'
                          ? 'bg-red-50 text-red-700'
                          : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {b.paymentStatus}
                  </span>
                </div>
                <p className="text-sm font-bold text-[#101C35]">
                  {b.customerName} · {b.pickup} → {b.destination}
                </p>
                <p className="text-xs text-[#687386]">
                  Travel Date: {formatDisplayDate(b.travelDate)} · Status: {b.bookingStatus}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 text-xs lg:text-right">
                <div>
                  <span className="text-[#687386] block">Booking Value</span>
                  <span className="font-bold text-[#101C35]">
                    {b.bookingValue !== null ? formatINR(b.bookingValue) : 'Open Quote'}
                  </span>
                </div>
                <div>
                  <span className="text-[#687386] block">Advance (Demo)</span>
                  <span className="font-bold text-[#138A64]">
                    {formatINR(b.amountCollectedDemo)}
                  </span>
                </div>
                <div>
                  <span className="text-[#687386] block">Est. Balance</span>
                  <span className="font-bold text-[#101C35]">
                    {remaining !== null ? formatINR(remaining) : 'TBD'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  value={b.paymentStatus}
                  onChange={(e) => {
                    const nextStatus = e.target.value as PaymentDemoStatus;
                    updateBookingDetails(b.id, {
                      paymentStatus: nextStatus,
                      amountCollectedDemo:
                        nextStatus === 'Advance Simulated' && b.amountCollectedDemo === 0
                          ? b.advanceAmount || 5000
                          : b.amountCollectedDemo,
                    });
                  }}
                  aria-label={`Simulation status for ${b.reference}`}
                  className="h-9 rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] px-2.5 text-xs font-semibold"
                >
                  <option value="Advance Simulated">Advance Simulated</option>
                  <option value="Pending Advance">Pending Advance</option>
                  <option value="Not Applicable (Enquiry)">Not Applicable (Enquiry)</option>
                  <option value="Refunded (Demo)">Refunded (Demo)</option>
                </select>
                <button
                  type="button"
                  onClick={() => setReceiptBooking(b)}
                  className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#101C35] px-3 text-xs font-semibold text-white cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Receipt PDF</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {receiptBooking && (
        <DocumentPreviewModal
          open={true}
          onClose={() => setReceiptBooking(null)}
          kind="receipt"
          booking={receiptBooking}
          vehicleName={getVehicleLabel(receiptBooking)}
          departure={departures.find((d) => d.id === receiptBooking.departureId)}
          quote={quotes.find((q) => q.id === receiptBooking.quotationId)}
        />
      )}
    </div>
  );
};
