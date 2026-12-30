import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Edit3,
  Eye,
  FilterX,
  Search,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import { useAppState } from '../../context/AppContext';
import type { BookingRecord, BookingStatus } from '../../types';
import { formatDisplayDate, formatDisplayTime, formatINR } from '../../utils/formatters';

export const AdminBookingsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get('q') || '';

  const {
    bookings,
    fleetUnits,
    drivers,
    trips,
    vehicleCategories,
    updateBookingStatus,
    updateBookingDetails,
    assignTripResources,
  } = useAppState();

  const [search, setSearch] = useState(initialQ);
  const [vehicleFilter, setVehicleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('');

  const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const [assignFleetId, setAssignFleetId] = useState<string>('');
  const [assignDriverId, setAssignDriverId] = useState<string>('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (vehicleFilter !== 'all' && b.vehicleCategoryId !== vehicleFilter) return false;
      if (statusFilter !== 'all' && b.bookingStatus !== statusFilter) return false;
      if (dateFilter && b.travelDate !== dateFilter) return false;
      if (q) {
        const hay = `${b.reference} ${b.customerName} ${b.pickup} ${b.destination} ${b.customerPhone}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bookings, search, vehicleFilter, statusFilter, dateFilter]);

  const openDetailModal = (b: BookingRecord, startEdit = false) => {
    setSelectedBooking(b);
    setEditMode(startEdit);
    setEditName(b.customerName);
    setEditPhone(b.customerPhone);
    setEditDate(b.travelDate);
    setEditNotes(b.specialInstructions || '');
    setAssignFleetId(b.assignedFleetUnitId || '');
    setAssignDriverId(b.assignedDriverId || '');
    setFeedback(null);
  };

  const activeBooking = selectedBooking
    ? bookings.find((b) => b.id === selectedBooking.id) || null
    : null;

  const busyUnitIds = useMemo(() => {
    const currentTripId = activeBooking?.tripId;
    return new Set(
      trips
        .filter(
          (t) =>
            t.id !== currentTripId &&
            (t.status === 'Upcoming' || t.status === 'Ongoing') &&
            t.fleetUnitId
        )
        .map((t) => t.fleetUnitId as string)
    );
  }, [trips, activeBooking]);

  const busyDriverIds = useMemo(() => {
    const currentTripId = activeBooking?.tripId;
    return new Set(
      trips
        .filter(
          (t) =>
            t.id !== currentTripId &&
            (t.status === 'Upcoming' || t.status === 'Ongoing') &&
            t.driverId
        )
        .map((t) => t.driverId as string)
    );
  }, [trips, activeBooking]);

  const handleSaveEdit = () => {
    if (!activeBooking) return;
    updateBookingDetails(activeBooking.id, {
      customerName: editName.trim() || activeBooking.customerName,
      customerPhone: editPhone.trim() || activeBooking.customerPhone,
      travelDate: editDate || activeBooking.travelDate,
      specialInstructions: editNotes.trim(),
    });
    setEditMode(false);
    setFeedback({ type: 'ok', text: 'Booking details updated across bookings & trips.' });
  };

  const handleAssignResources = () => {
    if (!activeBooking?.tripId) return;
    const res = assignTripResources(
      activeBooking.tripId,
      assignFleetId || null,
      assignDriverId || null
    );
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Could not assign resources.' });
    } else {
      setFeedback({
        type: 'ok',
        text: 'Vehicle & driver assigned. Fleet availability updated across platform.',
      });
    }
  };

  const getVehicleLabel = (id: string) =>
    vehicleCategories.find((v) => v.id === id)?.shortName || id;

  const clearFilters = () => {
    setSearch('');
    setVehicleFilter('all');
    setStatusFilter('all');
    setDateFilter('');
    setSearchParams({});
  };

  const statuses: BookingStatus[] = [
    'Pending Confirmation',
    'Confirmed (Demo)',
    'Assigned',
    'Completed (Demo)',
    'Cancelled (Demo)',
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl text-[#101C35]">
            Bookings Management
          </h1>
          <p className="text-xs text-[#687386]">
            Bookings created on the customer website appear here automatically with live status &
            dispatch controls.
          </p>
        </div>
        <span className="inline-flex items-center self-start rounded-full bg-[#E9F5EF] px-3 py-1 text-xs font-bold text-[#0E6F50]">
          {filteredBookings.length} of {bookings.length} Records
        </span>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-2xl border border-[#101C35]/12 bg-white p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-4 relative">
          <Search className="h-4 w-4 text-[#687386] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference, customer, route..."
            className="h-11 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] pl-9 pr-3 text-xs font-medium focus:border-[#138A64] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="lg:col-span-2">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter by travel date"
            className="h-11 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-xs font-medium focus:border-[#138A64] focus:outline-none"
          />
        </div>

        <div className="lg:col-span-3">
          <select
            value={vehicleFilter}
            onChange={(e) => setVehicleFilter(e.target.value)}
            aria-label="Filter by vehicle"
            className="h-11 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-xs font-medium focus:border-[#138A64] focus:outline-none"
          >
            <option value="all">All Vehicle Categories</option>
            {vehicleCategories.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-3 flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by booking status"
            className="h-11 flex-1 rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-xs font-medium focus:border-[#138A64] focus:outline-none"
          >
            <option value="all">All Statuses</option>
            {statuses.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
          {(search || vehicleFilter !== 'all' || statusFilter !== 'all' || dateFilter) && (
            <button
              type="button"
              onClick={clearFilters}
              title="Clear filters"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#101C35]/15 text-[#687386] hover:text-[#101C35] cursor-pointer"
            >
              <FilterX className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#101C35]/20 bg-white p-10 text-center">
          <p className="font-bold text-[#101C35]">No matching demo bookings found</p>
          <p className="mt-1 text-xs text-[#687386]">
            Try clearing your search or status filter criteria.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 inline-flex min-h-[40px] items-center rounded-lg bg-[#101C35] px-4 text-xs font-bold text-white cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block rounded-2xl border border-[#101C35]/12 bg-white overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#101C35]/10 bg-[#FAFAF7] text-[11px] uppercase tracking-wider text-[#687386]">
                    <th className="py-3.5 px-4 font-bold">Booking ID</th>
                    <th className="py-3.5 px-4 font-bold">Customer</th>
                    <th className="py-3.5 px-4 font-bold">Route</th>
                    <th className="py-3.5 px-4 font-bold">Date</th>
                    <th className="py-3.5 px-4 font-bold">Vehicle</th>
                    <th className="py-3.5 px-4 font-bold">Advance</th>
                    <th className="py-3.5 px-4 font-bold">Booking Status</th>
                    <th className="py-3.5 px-4 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#101C35]/10">
                  {filteredBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-[#FAFAF7]/70">
                      <td className="py-3.5 px-4 font-bold text-[#101C35]">
                        <span>{b.reference}</span>
                        {b.isLiveDemoSubmission && (
                          <span className="ml-1.5 inline-block rounded bg-[#138A64] px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                            New
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#101C35]">{b.customerName}</p>
                        <p className="text-[11px] text-[#687386]">{b.customerPhone}</p>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-[#101C35]">
                        {b.pickup} → {b.destination}
                        <span className="block text-[11px] text-[#687386]">{b.journeyType}</span>
                      </td>
                      <td className="py-3.5 px-4 text-[#101C35]">
                        {formatDisplayDate(b.travelDate)}
                        <span className="block text-[11px] text-[#687386]">
                          {formatDisplayTime(b.pickupTime)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-[#101C35]">
                          {getVehicleLabel(b.vehicleCategoryId)}
                        </span>
                        <span className="block text-[11px] text-[#687386]">
                          {b.passengers} Guests
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#138A64]">
                        {formatINR(b.advanceAmount)}
                        <span className="block text-[10px] font-normal text-[#687386]">
                          {b.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            b.bookingStatus === 'Cancelled (Demo)'
                              ? 'bg-red-100 text-red-700'
                              : b.bookingStatus === 'Pending Confirmation'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-[#E9F5EF] text-[#0E6F50]'
                          }`}
                        >
                          {b.bookingStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openDetailModal(b, false)}
                            title="View & Assign"
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#101C35]/15 bg-white px-2.5 font-semibold text-[#101C35] hover:bg-[#E9F5EF] cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Manage</span>
                          </button>
                          {b.bookingStatus !== 'Confirmed (Demo)' &&
                            b.bookingStatus !== 'Assigned' &&
                            b.bookingStatus !== 'Cancelled (Demo)' && (
                              <button
                                type="button"
                                onClick={() => updateBookingStatus(b.id, 'Confirmed (Demo)')}
                                title="Mark Confirmed"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#138A64] text-white hover:bg-[#0E6F50] cursor-pointer"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          {b.bookingStatus !== 'Cancelled (Demo)' && (
                            <button
                              type="button"
                              onClick={() => updateBookingStatus(b.id, 'Cancelled (Demo)')}
                              title="Cancel Demo Booking"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Responsive Booking Cards */}
          <div className="md:hidden space-y-3">
            {filteredBookings.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl border border-[#101C35]/12 bg-white p-4 space-y-3 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-[#101C35]">
                        {b.reference}
                      </span>
                      {b.isLiveDemoSubmission && (
                        <span className="rounded bg-[#138A64] px-1.5 py-0.5 text-[10px] font-bold text-white">
                          NEW
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-[#18294A] mt-0.5">
                      {b.customerName}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      b.bookingStatus === 'Cancelled (Demo)'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-[#E9F5EF] text-[#0E6F50]'
                    }`}
                  >
                    {b.bookingStatus}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#FAFAF7] p-3 text-xs">
                  <div>
                    <span className="text-[#687386] block text-[11px]">Route</span>
                    <span className="font-bold text-[#101C35]">
                      {b.pickup} → {b.destination}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#687386] block text-[11px]">Date</span>
                    <span className="font-semibold text-[#101C35]">
                      {formatDisplayDate(b.travelDate)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#687386] block text-[11px]">Vehicle</span>
                    <span className="font-semibold text-[#101C35]">
                      {getVehicleLabel(b.vehicleCategoryId)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#687386] block text-[11px]">Advance</span>
                    <span className="font-bold text-[#138A64]">{formatINR(b.advanceAmount)}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openDetailModal(b, false)}
                    className="flex-1 min-h-[42px] rounded-xl bg-[#101C35] text-xs font-bold text-white cursor-pointer"
                  >
                    Manage / Assign
                  </button>
                  {b.bookingStatus !== 'Cancelled (Demo)' && (
                    <button
                      type="button"
                      onClick={() => updateBookingStatus(b.id, 'Cancelled (Demo)')}
                      className="min-h-[42px] rounded-xl border border-red-200 px-3 text-xs font-bold text-red-600 cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Detail / Edit / Assign Drawer Modal */}
      {activeBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-end bg-[#0A1224]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="h-full w-full max-w-lg bg-white shadow-2xl overflow-y-auto p-5 sm:p-7 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-3 border-b border-[#101C35]/10 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#138A64]">
                    Booking Record
                  </span>
                  <h2 className="font-editorial text-2xl text-[#101C35]">
                    {activeBooking.reference}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditMode((v) => !v)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#101C35]/15 px-3 text-xs font-semibold text-[#101C35] cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>{editMode ? 'Cancel Edit' : 'Edit'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedBooking(null)}
                    aria-label="Close booking details"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#101C35]/10 text-[#687386] cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {feedback && (
                <div
                  className={`rounded-xl p-3 text-xs font-semibold ${
                    feedback.type === 'ok'
                      ? 'bg-[#E9F5EF] text-[#0E6F50]'
                      : 'bg-red-50 text-red-700'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              {editMode ? (
                <div className="space-y-3 rounded-xl border border-[#101C35]/12 bg-[#FAFAF7] p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#101C35]">
                    Edit Booking Details
                  </h3>
                  <div>
                    <label className="text-[11px] font-semibold text-[#687386] block mb-1">
                      Customer Name
                    </label>
                    <input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="h-10 w-full rounded-lg border border-[#101C35]/15 bg-white px-3 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-[#687386] block mb-1">
                        Phone
                      </label>
                      <input
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="h-10 w-full rounded-lg border border-[#101C35]/15 bg-white px-3 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-[#687386] block mb-1">
                        Travel Date
                      </label>
                      <input
                        type="date"
                        value={editDate}
                        onChange={(e) => setEditDate(e.target.value)}
                        className="h-10 w-full rounded-lg border border-[#101C35]/15 bg-white px-3 text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#687386] block mb-1">
                      Notes
                    </label>
                    <textarea
                      rows={2}
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      className="w-full rounded-lg border border-[#101C35]/15 bg-white p-2.5 text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveEdit}
                    className="min-h-[40px] w-full rounded-lg bg-[#138A64] text-xs font-bold text-white cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              ) : (
                <div className="rounded-xl bg-[#FAFAF7] p-4 border border-[#101C35]/10 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#687386]">Customer</span>
                    <span className="font-bold text-[#101C35]">{activeBooking.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#687386]">Mobile</span>
                    <span className="font-semibold text-[#101C35]">
                      {activeBooking.customerPhone}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#687386]">Route</span>
                    <span className="font-bold text-[#101C35]">
                      {activeBooking.pickup} → {activeBooking.destination}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#687386]">Schedule</span>
                    <span className="font-semibold text-[#101C35]">
                      {formatDisplayDate(activeBooking.travelDate)} •{' '}
                      {formatDisplayTime(activeBooking.pickupTime)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#687386]">Estimated Fare / Advance</span>
                    <span className="font-bold text-[#138A64]">
                      {formatINR(activeBooking.estimatedFare)} ({formatINR(activeBooking.advanceAmount)}{' '}
                      adv)
                    </span>
                  </div>
                </div>
              )}

              {/* Status Actions */}
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-2">
                  Update Booking Status
                </span>
                <div className="flex flex-wrap gap-2">
                  {statuses.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updateBookingStatus(activeBooking.id, st)}
                      className={`min-h-[36px] rounded-lg border px-3 text-xs font-semibold cursor-pointer ${
                        activeBooking.bookingStatus === st
                          ? 'border-[#138A64] bg-[#138A64] text-white'
                          : 'border-[#101C35]/15 bg-white text-[#101C35] hover:bg-[#FAFAF7]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Assign Fleet & Driver */}
              <div className="rounded-xl border border-[#101C35]/12 p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-[#138A64]" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#101C35]">
                    Assign Vehicle & Driver
                  </h3>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#687386] mb-1">
                    Fleet Unit
                  </label>
                  <select
                    value={assignFleetId}
                    onChange={(e) => setAssignFleetId(e.target.value)}
                    className="h-11 w-full rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-xs font-medium"
                  >
                    <option value="">-- Unassigned --</option>
                    {fleetUnits.map((u) => {
                      const conflict = busyUnitIds.has(u.id);
                      const unavail = u.availability === 'Unavailable';
                      return (
                        <option key={u.id} value={u.id} disabled={conflict || unavail}>
                          {u.label} ({u.unitCode}) —{' '}
                          {conflict
                            ? 'Busy on Active Trip'
                            : unavail
                            ? 'Unavailable'
                            : u.availability}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#687386] mb-1">
                    Driver (Demo Profile)
                  </label>
                  <select
                    value={assignDriverId}
                    onChange={(e) => setAssignDriverId(e.target.value)}
                    className="h-11 w-full rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-xs font-medium"
                  >
                    <option value="">-- Unassigned --</option>
                    {drivers.map((d) => {
                      const conflict = busyDriverIds.has(d.id);
                      const off = d.availability === 'Off Duty';
                      return (
                        <option key={d.id} value={d.id} disabled={conflict || off}>
                          {d.name} ({d.availability}
                          {conflict ? ' - Assigned Elsewhere' : ''})
                        </option>
                      );
                    })}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleAssignResources}
                  className="min-h-[44px] w-full rounded-xl bg-[#101C35] text-xs font-bold text-white hover:bg-[#138A64] transition-colors cursor-pointer"
                >
                  Save Dispatch Assignment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
