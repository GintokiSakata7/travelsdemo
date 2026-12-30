import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Eye,
  FileText,
  Search,
  Ticket,
  X,
  XCircle,
} from 'lucide-react';
import { useAppState } from '../../hooks/useAppState';
import type { BookingRecord, BookingStatus, BookingType } from '../../types';
import { DocumentPreviewModal } from '../../components/common/DocumentPreviewModal';
import { formatDisplayDate, formatDisplayTime, formatINR } from '../../utils/formatters';

const TYPE_OPTIONS: { value: 'ALL' | BookingType; label: string }[] = [
  { value: 'ALL', label: 'All Booking Types' },
  { value: 'shared-seat', label: 'Shared-Seat Reservations' },
  { value: 'private-hire', label: 'Private Vehicle Hire' },
  { value: 'package', label: 'Tour Packages' },
  { value: 'custom-quote', label: 'Custom Itineraries' },
];

const STATUS_OPTIONS: BookingStatus[] = [
  'Seat Reserved (Demo)',
  'Quote Requested',
  'Quote Prepared',
  'Confirmed (Demo)',
  'Assigned',
  'Completed (Demo)',
  'Follow-up Required',
  'Cancelled (Demo)',
];

const TYPE_BADGE: Record<BookingType, string> = {
  'shared-seat': 'bg-[#E9F5EF] text-[#0E6F50]',
  'private-hire': 'bg-[#101C35]/10 text-[#101C35]',
  package: 'bg-[#FEF3D6] text-[#9A6712]',
  'custom-quote': 'bg-indigo-50 text-indigo-700',
};

export const AdminBookingsPage: React.FC = () => {
  const {
    bookings,
    departures,
    quotes,
    trips,
    fleetUnits,
    drivers,
    vehicleCategories,
    updateBookingStatus,
  } = useAppState();

  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [docModalState, setDocModalState] = useState<{
    open: boolean;
    booking: BookingRecord | null;
  }>({ open: false, booking: null });

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (typeFilter !== 'ALL' && b.bookingType !== typeFilter) return false;
      if (statusFilter !== 'ALL' && b.bookingStatus !== statusFilter) return false;
      if (dateFilter && b.travelDate !== dateFilter) return false;
      if (
        q &&
        !`${b.reference} ${b.customerName} ${b.customerPhone} ${b.pickup} ${b.destination}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [bookings, searchQuery, typeFilter, statusFilter, dateFilter]);

  const detailBooking = useMemo(
    () => bookings.find((b) => b.id === selectedBookingId) || null,
    [bookings, selectedBookingId]
  );

  const detailDeparture = useMemo(
    () => departures.find((d) => d.id === detailBooking?.departureId),
    [departures, detailBooking]
  );

  const detailQuote = useMemo(
    () => quotes.find((q) => q.id === detailBooking?.quotationId),
    [quotes, detailBooking]
  );

  const detailTrip = useMemo(
    () => trips.find((t) => t.id === detailBooking?.tripId),
    [trips, detailBooking]
  );

  const getVehicleLabel = (b: BookingRecord) => {
    if (b.vehicleCategoryId) {
      return vehicleCategories.find((v) => v.id === b.vehicleCategoryId)?.shortName || b.vehicleCategoryId;
    }
    const dep = departures.find((d) => d.id === b.departureId);
    if (dep) {
      return (
        vehicleCategories.find((v) => v.id === dep.vehicleCategoryId)?.shortName ||
        dep.vehicleCategoryId
      );
    }
    return 'Category TBD';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F5EF] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0E6F50]">
            <ClipboardList className="h-3.5 w-3.5" />
            Unified Customer Ledger
          </span>
          <h1 className="mt-2 font-editorial text-2xl sm:text-3xl text-[#101C35]">
            Bookings &amp; Enquiries
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#687386]">
            Shared-seat bookings adjust departure seat counts and never allocate exclusive coaches.
            Private vehicle enquiries route through Quote Builder and Trips Dispatch.
          </p>
        </div>
        <Link
          to="/book"
          className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#138A64] px-4 text-xs font-bold text-white hover:bg-[#0E6F50] shrink-0"
        >
          + Create Customer Demo Record
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 rounded-xl border border-[#101C35]/10 bg-white p-4">
        <div className="relative">
          <Search className="h-4 w-4 text-[#687386] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Ref, guest, mobile, route..."
            className="h-11 w-full rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          aria-label="Filter by booking type"
          className="h-11 rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-sm"
        >
          {TYPE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by booking status"
          className="h-11 rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-sm"
        >
          <option value="ALL">All Statuses</option>
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter by travel date"
            className="h-11 flex-1 rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-sm"
          />
          {(dateFilter || typeFilter !== 'ALL' || statusFilter !== 'ALL' || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setTypeFilter('ALL');
                setStatusFilter('ALL');
                setDateFilter('');
              }}
              className="h-11 rounded-lg border border-[#101C35]/15 px-3 text-xs font-semibold text-[#101C35] cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {filteredBookings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#101C35]/20 bg-white p-10 text-center text-sm text-[#687386]">
          No bookings match the active filters.
        </div>
      ) : (
        <>
          {/* Mobile Card Layout */}
          <div className="grid gap-3 lg:hidden">
            {filteredBookings.map((b) => (
              <div
                key={b.id}
                className="rounded-xl border border-[#101C35]/12 bg-white p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-[#101C35]">
                        {b.reference}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          TYPE_BADGE[b.bookingType]
                        }`}
                      >
                        {b.bookingType}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-[#101C35]">{b.customerName}</p>
                    <p className="text-xs text-[#687386]">{b.customerPhone}</p>
                  </div>
                  <span className="rounded-full bg-[#101C35]/8 px-2.5 py-1 text-[11px] font-bold text-[#101C35]">
                    {b.bookingStatus}
                  </span>
                </div>

                <div className="text-xs text-[#687386] space-y-0.5">
                  <p className="font-semibold text-[#101C35]">
                    {b.pickup} → {b.destination}
                  </p>
                  <p>
                    {formatDisplayDate(b.travelDate)} · {getVehicleLabel(b)} ·{' '}
                    {b.bookingType === 'shared-seat' || b.packageBookingMode === 'shared-departure'
                      ? `${b.reservedSeats || b.passengers} seat(s)`
                      : `${b.passengers} pax (Private)`}
                  </p>
                  <p className="font-bold text-[#101C35]">
                    Value:{' '}
                    {b.bookingValue !== null
                      ? `${formatINR(b.bookingValue)}${b.isProvisionalValue ? ' (Provisional)' : ''}`
                      : 'Quote Pending'}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedBookingId(b.id)}
                    className="min-h-[40px] flex-1 rounded-lg bg-[#101C35] px-3 text-xs font-semibold text-white cursor-pointer"
                  >
                    Manage / Inspect
                  </button>
                  {b.bookingStatus !== 'Cancelled (Demo)' && (
                    <button
                      type="button"
                      onClick={() => updateBookingStatus(b.id, 'Cancelled (Demo)')}
                      className="min-h-[40px] rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Responsive Table */}
          <div className="hidden lg:block overflow-x-auto rounded-xl border border-[#101C35]/12 bg-white">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#101C35]/10 bg-[#FAFAF7] text-[11px] font-bold uppercase tracking-wider text-[#687386]">
                  <th className="py-3 px-4">Reference &amp; Type</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Route &amp; Date</th>
                  <th className="py-3 px-4">Category / Scope</th>
                  <th className="py-3 px-4">Value / Advance</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101C35]/8 text-xs">
                {filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-[#FAFAF7]/70">
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold text-[#101C35] block">
                        {b.reference}
                      </span>
                      <span
                        className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          TYPE_BADGE[b.bookingType]
                        }`}
                      >
                        {b.bookingType}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-[#101C35]">{b.customerName}</p>
                      <p className="text-[#687386]">{b.customerPhone}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#101C35]">
                        {b.pickup} → {b.destination}
                      </p>
                      <p className="text-[#687386]">
                        {formatDisplayDate(b.travelDate)} · {formatDisplayTime(b.pickupTime)}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-[#101C35]">{getVehicleLabel(b)}</p>
                      <p className="text-[#687386]">
                        {b.bookingType === 'shared-seat' ||
                        b.packageBookingMode === 'shared-departure'
                          ? `${b.reservedSeats || b.passengers} shared seat(s)`
                          : `${b.passengers} pax · Exclusive`}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-[#101C35]">
                        {b.bookingValue !== null ? formatINR(b.bookingValue) : 'Quote Pending'}
                      </p>
                      <p className="text-[#687386]">
                        Adv (Demo): {formatINR(b.amountCollectedDemo)}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          b.bookingStatus === 'Cancelled (Demo)'
                            ? 'bg-red-50 text-red-700'
                            : b.bookingStatus === 'Follow-up Required'
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-[#E9F5EF] text-[#0E6F50]'
                        }`}
                      >
                        {b.bookingStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => setSelectedBookingId(b.id)}
                        aria-label={`View booking ${b.reference}`}
                        className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#101C35] px-3 text-xs font-semibold text-white hover:bg-[#18294A] cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Inspect</span>
                      </button>
                      {b.bookingStatus !== 'Cancelled (Demo)' && (
                        <button
                          type="button"
                          onClick={() => updateBookingStatus(b.id, 'Cancelled (Demo)')}
                          aria-label={`Cancel booking ${b.reference}`}
                          className="inline-flex h-9 items-center gap-1 rounded-lg border border-red-200 px-2.5 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>Cancel</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Detail & Status Drawer / Modal */}
      {detailBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1224]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`Booking Detail ${detailBooking.reference}`}
        >
          <div className="w-full max-w-2xl rounded-2xl border border-[#101C35]/15 bg-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-[#101C35]/10 bg-[#101C35] px-5 py-4 text-white">
              <div>
                <p className="font-mono text-xs text-[#D6AC60]">
                  {detailBooking.reference} · {detailBooking.bookingType}
                </p>
                <h2 className="text-base font-bold">{detailBooking.customerName}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBookingId(null)}
                aria-label="Close booking details"
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-white/15 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
              <div className="grid sm:grid-cols-2 gap-4 rounded-xl bg-[#FAFAF7] p-4 border border-[#101C35]/10">
                <div>
                  <span className="text-[#687386] block">Journey Route</span>
                  <span className="font-bold text-sm text-[#101C35]">
                    {detailBooking.pickup} → {detailBooking.destination}
                  </span>
                  {detailBooking.packageDestination && (
                    <span className="block text-[#138A64] font-semibold mt-0.5">
                      Package Destination: {detailBooking.packageDestination}
                    </span>
                  )}
                </div>
                <div>
                  <span className="text-[#687386] block">Schedule</span>
                  <span className="font-bold text-[#101C35]">
                    {formatDisplayDate(detailBooking.travelDate)} at{' '}
                    {formatDisplayTime(detailBooking.pickupTime)}
                  </span>
                  {detailBooking.returnDate && (
                    <span className="block text-[#687386]">
                      Return: {formatDisplayDate(detailBooking.returnDate)}
                    </span>
                  )}
                </div>
                <div>
                  <span className="text-[#687386] block">Customer Contact</span>
                  <span className="font-bold text-[#101C35]">{detailBooking.customerPhone}</span>
                  {detailBooking.customerEmail && (
                    <span className="block text-[#687386]">{detailBooking.customerEmail}</span>
                  )}
                </div>
                <div>
                  <span className="text-[#687386] block">Booking Value / Demo Payment</span>
                  <span className="font-bold text-[#101C35]">
                    {detailBooking.bookingValue !== null
                      ? formatINR(detailBooking.bookingValue)
                      : 'Pending Operator Quote'}
                  </span>
                  <span className="block text-[#687386]">
                    Advance: {formatINR(detailBooking.amountCollectedDemo)} (
                    {detailBooking.paymentStatus})
                  </span>
                </div>
              </div>

              {/* Operational Context by Booking Type */}
              {detailBooking.bookingType === 'shared-seat' ||
              detailBooking.packageBookingMode === 'shared-departure' ? (
                <div className="rounded-xl border border-[#138A64]/25 bg-[#E9F5EF]/50 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0E6F50] flex items-center gap-1.5">
                      <Ticket className="h-4 w-4" />
                      Shared-Seat Departure Allocation
                    </span>
                    <Link
                      to="/admin/departures"
                      className="font-bold text-[#138A64] hover:underline"
                    >
                      Manage Departure →
                    </Link>
                  </div>
                  <p className="text-[#101C35]">
                    Seats Reserved: <strong>{detailBooking.reservedSeats || detailBooking.passengers}</strong> ·
                    Departure: <strong>{detailDeparture?.code || detailBooking.departureId}</strong>
                  </p>
                  <p className="text-[11px] text-[#687386]">
                    Note: Shared-seat bookings do not reserve a whole vehicle in exclusive dispatch.
                    Cancelling this booking automatically releases reserved seats back to departure
                    inventory.
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-[#101C35]/15 bg-white p-4 space-y-2">
                  <p className="font-bold text-[#101C35]">
                    Quotation &amp; Exclusive Vehicle Dispatch Status
                  </p>
                  {detailQuote ? (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span>
                        Quote <strong>{detailQuote.quoteRef}</strong> · Status:{' '}
                        <strong>{detailQuote.status}</strong>
                      </span>
                      <Link
                        to="/admin/quotes"
                        className="inline-flex items-center gap-1 font-bold text-[#138A64] hover:underline"
                      >
                        <span>Open in Quote Builder</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  ) : (
                    <p className="text-[#687386]">No quotation linked yet.</p>
                  )}

                  {detailTrip ? (
                    <div className="mt-2 pt-2 border-t border-[#101C35]/10 flex flex-wrap items-center justify-between gap-2">
                      <span>
                        Dispatch <strong>{detailTrip.id}</strong> ({detailTrip.status}) · Coach:{' '}
                        <strong>
                          {fleetUnits.find((u) => u.id === detailTrip.fleetUnitId)?.label ||
                            'Unassigned'}
                        </strong>{' '}
                        · Driver:{' '}
                        <strong>
                          {drivers.find((d) => d.id === detailTrip.driverId)?.name || 'Unassigned'}
                        </strong>
                      </span>
                      <Link
                        to="/admin/trips"
                        className="font-bold text-[#138A64] hover:underline"
                      >
                        Assign in Trips &amp; Dispatch →
                      </Link>
                    </div>
                  ) : (
                    <p className="text-[11px] text-[#687386]">
                      No physical vehicle allocated yet. Exclusive dispatch starts once the quote is
                      accepted in Quote Requests / Trips.
                    </p>
                  )}
                </div>
              )}

              {/* Quick Status Update */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#101C35]/10">
                <div className="flex items-center gap-2">
                  <label htmlFor="detail-status-sel" className="font-bold text-[#101C35]">
                    Status:
                  </label>
                  <select
                    id="detail-status-sel"
                    value={detailBooking.bookingStatus}
                    onChange={(e) =>
                      updateBookingStatus(detailBooking.id, e.target.value as BookingStatus)
                    }
                    className="h-10 rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-xs font-semibold"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setDocModalState({ open: true, booking: detailBooking })
                    }
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#101C35]/15 px-3 text-xs font-semibold text-[#101C35] hover:bg-[#FAFAF7] cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>View Summary PDF</span>
                  </button>
                  {detailBooking.bookingStatus !== 'Confirmed (Demo)' &&
                    detailBooking.bookingStatus !== 'Cancelled (Demo)' && (
                      <button
                        type="button"
                        onClick={() =>
                          updateBookingStatus(detailBooking.id, 'Confirmed (Demo)')
                        }
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#138A64] px-3.5 text-xs font-bold text-white cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Mark Confirmed</span>
                      </button>
                    )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {docModalState.open && docModalState.booking && (
        <DocumentPreviewModal
          open={true}
          onClose={() => setDocModalState({ open: false, booking: null })}
          kind={
            docModalState.booking.bookingStatus === 'Quote Requested' && detailQuote
              ? 'quote'
              : 'confirmation'
          }
          booking={docModalState.booking}
          vehicleName={getVehicleLabel(docModalState.booking)}
          departure={detailDeparture}
          quote={detailQuote}
          trip={detailTrip}
          fleetUnit={fleetUnits.find((u) => u.id === docModalState.booking?.assignedFleetUnitId)}
          driver={drivers.find((d) => d.id === docModalState.booking?.assignedDriverId)}
        />
      )}
    </div>
  );
};
