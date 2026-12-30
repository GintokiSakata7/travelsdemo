import React, { useMemo, useState } from 'react';
import { CreditCard, Receipt, Search, ShieldAlert } from 'lucide-react';
import { useAppState } from '../../context/AppContext';
import type { BookingRecord } from '../../types';
import { formatDisplayDate, formatINR } from '../../utils/formatters';
import { DocumentPreviewModal } from '../../components/common/DocumentPreviewModal';

export const AdminPaymentsPage: React.FC = () => {
  const { bookings, vehicleCategories, fleetUnits, drivers, trips } = useAppState();
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [receiptBooking, setReceiptBooking] = useState<BookingRecord | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'all' && b.paymentStatus !== statusFilter) return false;
      if (q) {
        const hay = `${b.reference} ${b.customerName} ${b.pickup} ${b.destination}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bookings, statusFilter, search]);

  const totalAdvanceSimulated = useMemo(
    () =>
      bookings
        .filter((b) => b.paymentStatus === 'Advance Simulated')
        .reduce((acc, b) => acc + b.advanceAmount, 0),
    [bookings]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl text-[#101C35]">
            Payments & Sample Receipts
          </h1>
          <p className="text-xs text-[#687386]">
            Tracks simulated ₹2,000 advance logs, estimated totals, and printable demo receipts.
          </p>
        </div>

        <div className="rounded-xl bg-[#101C35] text-white px-4 py-2.5 flex items-center gap-3 self-start">
          <CreditCard className="h-4.5 w-4.5 text-[#D6AC60]" />
          <div className="text-xs">
            <span className="text-white/70 block">Simulated Advance Pool</span>
            <span className="font-extrabold text-sm">{formatINR(totalAdvanceSimulated)}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-[#138A64]/20 bg-[#E9F5EF] px-4 py-3 text-xs text-[#0E6F50]">
        <ShieldAlert className="h-4 w-4 shrink-0" />
        <span>
          All amounts and UPI statuses are simulated frontend records for demonstration. No live
          payment gateway is connected.
        </span>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl border border-[#101C35]/12 bg-white p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="relative">
          <Search className="h-4 w-4 text-[#687386] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search booking ref or customer..."
            className="h-11 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] pl-9 pr-3 text-xs"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by demo payment status"
          className="h-11 rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-xs font-medium"
        >
          <option value="all">All Simulation Statuses</option>
          <option value="Advance Simulated">Advance Simulated</option>
          <option value="Pending Advance">Pending Advance</option>
          <option value="Refunded (Demo)">Refunded (Demo)</option>
        </select>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-2xl border border-[#101C35]/12 bg-white overflow-hidden shadow-xs">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#101C35]/10 bg-[#FAFAF7] text-[11px] uppercase tracking-wider text-[#687386]">
              <th className="py-3.5 px-4 font-bold">Booking ID</th>
              <th className="py-3.5 px-4 font-bold">Customer</th>
              <th className="py-3.5 px-4 font-bold">Est. Booking Amount</th>
              <th className="py-3.5 px-4 font-bold">Advance Amount</th>
              <th className="py-3.5 px-4 font-bold">Remaining Estimate</th>
              <th className="py-3.5 px-4 font-bold">Demo Payment Status</th>
              <th className="py-3.5 px-4 font-bold text-right">Receipt</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#101C35]/10">
            {filtered.map((b) => (
              <tr key={b.id} className="hover:bg-[#FAFAF7]/70">
                <td className="py-3.5 px-4 font-bold text-[#101C35]">
                  {b.reference}
                  <span className="block text-[11px] font-normal text-[#687386]">
                    {formatDisplayDate(b.travelDate)}
                  </span>
                </td>
                <td className="py-3.5 px-4 font-semibold text-[#101C35]">{b.customerName}</td>
                <td className="py-3.5 px-4 font-bold text-[#101C35]">
                  {formatINR(b.estimatedFare)}
                </td>
                <td className="py-3.5 px-4 font-bold text-[#138A64]">
                  {formatINR(b.advanceAmount)}
                </td>
                <td className="py-3.5 px-4 text-[#687386]">{formatINR(b.remainingEstimate)}</td>
                <td className="py-3.5 px-4">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      b.paymentStatus === 'Advance Simulated'
                        ? 'bg-[#E9F5EF] text-[#0E6F50]'
                        : b.paymentStatus === 'Refunded (Demo)'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {b.paymentStatus}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => setReceiptBooking(b)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#101C35] px-3 text-xs font-bold text-white hover:bg-[#138A64] cursor-pointer"
                  >
                    <Receipt className="h-3.5 w-3.5" />
                    <span>Sample Receipt</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Payment Cards */}
      <div className="md:hidden space-y-3">
        {filtered.map((b) => (
          <div
            key={b.id}
            className="rounded-2xl border border-[#101C35]/12 bg-white p-4 space-y-3 shadow-xs text-xs"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-extrabold text-sm text-[#101C35]">{b.reference}</p>
                <p className="font-semibold text-[#687386]">{b.customerName}</p>
              </div>
              <span className="rounded-full bg-[#E9F5EF] px-2.5 py-1 text-[11px] font-bold text-[#0E6F50]">
                {b.paymentStatus}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#FAFAF7] p-3">
              <div>
                <span className="text-[10px] text-[#687386] block">Total Est.</span>
                <span className="font-bold text-[#101C35]">{formatINR(b.estimatedFare)}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#687386] block">Advance</span>
                <span className="font-bold text-[#138A64]">{formatINR(b.advanceAmount)}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#687386] block">Remaining</span>
                <span className="font-bold text-[#101C35]">{formatINR(b.remainingEstimate)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setReceiptBooking(b)}
              className="w-full min-h-[42px] rounded-xl bg-[#101C35] text-xs font-bold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Receipt className="h-3.5 w-3.5" />
              <span>View / Download Sample Receipt</span>
            </button>
          </div>
        ))}
      </div>

      {receiptBooking && (
        <DocumentPreviewModal
          open={true}
          onClose={() => setReceiptBooking(null)}
          kind="receipt"
          booking={receiptBooking}
          vehicleName={
            vehicleCategories.find((v) => v.id === receiptBooking.vehicleCategoryId)?.name ||
            receiptBooking.vehicleCategoryId
          }
          fleetUnit={fleetUnits.find((u) => u.id === receiptBooking.assignedFleetUnitId)}
          driver={drivers.find((d) => d.id === receiptBooking.assignedDriverId)}
          trip={trips.find((t) => t.id === receiptBooking.tripId)}
        />
      )}
    </div>
  );
};
