import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CarFront,
  CheckCircle2,
  Clock,
  Edit3,
  Plus,
  Search,
  Ticket,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { type VehicleCategoryId } from '../../config/business';
import { useAppState } from '../../hooks/useAppState';
import type { DepartureStatus, ScheduledDeparture } from '../../types';
import { formatDisplayDate, formatDisplayTime, formatINR, getTodayIsoDate } from '../../utils/formatters';
import {
  getDriverConflictsForRange,
  getFleetUnitConflictsForRange,
} from '../../utils/quoteHelpers';

const DEPARTURE_STATUS_OPTIONS: DepartureStatus[] = [
  'Scheduled (Demo)',
  'Filling Fast (Demo)',
  'Full (Demo)',
  'Departed (Demo)',
  'Cancelled (Demo)',
];

const STATUS_BADGE: Record<DepartureStatus, string> = {
  'Scheduled (Demo)': 'bg-[#E9F5EF] text-[#0E6F50]',
  'Filling Fast (Demo)': 'bg-[#FEF3D6] text-[#9A6712]',
  'Full (Demo)': 'bg-[#101C35]/10 text-[#101C35]',
  'Departed (Demo)': 'bg-slate-100 text-slate-600',
  'Cancelled (Demo)': 'bg-red-50 text-red-700',
};

export const AdminDeparturesPage: React.FC = () => {
  const {
    departures,
    bookings,
    vehicleCategories,
    fleetUnits,
    drivers,
    trips,
    getDepartureAvailability,
    addDeparture,
    updateDeparture,
    cancelDeparture,
    assignDepartureResources,
    updateBookingStatus,
  } = useAppState();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const [passengerModalDepId, setPassengerModalDepId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingDepId, setEditingDepId] = useState<string | null>(null);
  const [dispatchNotice, setDispatchNotice] = useState<string | null>(null);

  const [formState, setFormState] = useState<{
    code: string;
    origin: string;
    destination: string;
    departureDate: string;
    departureTime: string;
    vehicleCategoryId: VehicleCategoryId;
    capacity: number;
    farePerSeat: number;
    pickupPoint: string;
    dropPoint: string;
    packageId: '' | 'tirupati-sabarimala' | 'goa-araku';
    status: DepartureStatus;
    notes: string;
  }>({
    code: '',
    origin: 'Hyderabad',
    destination: 'Tirupati',
    departureDate: getTodayIsoDate(3),
    departureTime: '21:00',
    vehicleCategoryId: 'traveller-17',
    capacity: 17,
    farePerSeat: 2450,
    pickupPoint: 'Miyapur / Madhapur / LB Nagar Pickup Corridor',
    dropPoint: 'Tirupati RTC / Alipiri Point',
    packageId: '',
    status: 'Scheduled (Demo)',
    notes: 'Illustrative demo shared departure',
  });

  const filteredDepartures = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return departures.filter((dep) => {
      if (statusFilter !== 'ALL' && dep.status !== statusFilter) return false;
      if (categoryFilter !== 'ALL' && dep.vehicleCategoryId !== categoryFilter) return false;
      if (
        q &&
        !`${dep.code} ${dep.origin} ${dep.destination} ${dep.pickupPoint} ${dep.dropPoint}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [departures, searchQuery, statusFilter, categoryFilter]);

  const inventorySummary = useMemo(() => {
    let totalSeats = 0;
    let totalReserved = 0;
    let totalAvailable = 0;
    let activeRuns = 0;

    for (const dep of departures) {
      if (dep.status === 'Cancelled (Demo)' || dep.status === 'Departed (Demo)') continue;
      activeRuns += 1;
      const stats = getDepartureAvailability(dep.id);
      totalSeats += stats.capacity;
      totalReserved += stats.reservedSeats;
      totalAvailable += stats.availableSeats;
    }

    return { activeRuns, totalSeats, totalReserved, totalAvailable };
  }, [departures, getDepartureAvailability]);

  const selectedDepartureForPassengers = useMemo(
    () => departures.find((d) => d.id === passengerModalDepId) || null,
    [departures, passengerModalDepId]
  );

  const passengerBookingsForModal = useMemo(() => {
    if (!selectedDepartureForPassengers) return [];
    return bookings.filter((b) => b.departureId === selectedDepartureForPassengers.id);
  }, [bookings, selectedDepartureForPassengers]);

  const openCreateModal = () => {
    setEditingDepId(null);
    setFormState({
      code: `DEP-${Math.floor(100 + Math.random() * 899)}`,
      origin: 'Hyderabad',
      destination: 'Tirupati',
      departureDate: getTodayIsoDate(3),
      departureTime: '21:00',
      vehicleCategoryId: 'traveller-17',
      capacity: 17,
      farePerSeat: 2450,
      pickupPoint: 'Miyapur / Madhapur / LB Nagar Pickup Corridor',
      dropPoint: 'Tirupati Drop Point',
      packageId: '',
      status: 'Scheduled (Demo)',
      notes: 'Illustrative demo shared departure',
    });
    setEditorOpen(true);
  };

  const openEditModal = (dep: ScheduledDeparture) => {
    setEditingDepId(dep.id);
    setFormState({
      code: dep.code,
      origin: dep.origin,
      destination: dep.destination,
      departureDate: dep.departureDate,
      departureTime: dep.departureTime,
      vehicleCategoryId: dep.vehicleCategoryId,
      capacity: dep.capacity,
      farePerSeat: dep.farePerSeat,
      pickupPoint: dep.pickupPoint,
      dropPoint: dep.dropPoint,
      packageId: dep.packageId || '',
      status: dep.status,
      notes: dep.notes || '',
    });
    setEditorOpen(true);
  };

  const handleSaveDeparture = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCapacity = Math.max(1, Math.min(50, Number(formState.capacity) || 17));
    const cleanFare = Math.max(100, Number(formState.farePerSeat) || 999);

    if (editingDepId) {
      updateDeparture(editingDepId, {
        code: formState.code.trim() || 'DEP-DEMO',
        origin: formState.origin.trim(),
        destination: formState.destination.trim(),
        departureDate: formState.departureDate,
        departureTime: formState.departureTime,
        vehicleCategoryId: formState.vehicleCategoryId,
        capacity: cleanCapacity,
        farePerSeat: cleanFare,
        pickupPoint: formState.pickupPoint.trim(),
        dropPoint: formState.dropPoint.trim(),
        packageId: formState.packageId || undefined,
        status: formState.status,
        notes: formState.notes.trim(),
      });
    } else {
      addDeparture({
        code: formState.code.trim() || `DEP-${Math.floor(100 + Math.random() * 899)}`,
        origin: formState.origin.trim(),
        destination: formState.destination.trim(),
        departureDate: formState.departureDate,
        departureTime: formState.departureTime,
        vehicleCategoryId: formState.vehicleCategoryId,
        capacity: cleanCapacity,
        farePerSeat: cleanFare,
        pickupPoint: formState.pickupPoint.trim(),
        dropPoint: formState.dropPoint.trim(),
        packageId: formState.packageId || undefined,
        assignedFleetUnitId: null,
        assignedDriverId: null,
        status: formState.status,
        notes: formState.notes.trim(),
      });
    }
    setEditorOpen(false);
  };

  const handleAssignCoach = (depId: string, unitId: string, driverId: string) => {
    const res = assignDepartureResources(depId, unitId || null, driverId || null);
    if (!res.ok) {
      setDispatchNotice(res.error || 'Could not assign coach/driver.');
    } else {
      setDispatchNotice('Departure-level vehicle & driver assignment updated.');
    }
    setTimeout(() => setDispatchNotice(null), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F5EF] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0E6F50]">
            <Ticket className="h-3.5 w-3.5" />
            Illustrative Scheduled Seat Inventory
          </span>
          <h1 className="mt-2 font-editorial text-2xl sm:text-3xl text-[#101C35]">
            Departures &amp; Seat Management
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#687386]">
            Remaining seats are computed dynamically from active shared-seat and scheduled package
            bookings. Cancelling a seat booking automatically releases seats.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#138A64] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0E6F50] cursor-pointer shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Add Sample Departure</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#101C35]/10 bg-white p-4">
          <p className="text-xs font-semibold text-[#687386]">Active Demo Departures</p>
          <p className="mt-1 text-2xl font-extrabold text-[#101C35]">
            {inventorySummary.activeRuns}
          </p>
          <p className="text-[11px] text-[#687386] mt-0.5">Scheduled coach runs</p>
        </div>
        <div className="rounded-xl border border-[#101C35]/10 bg-white p-4">
          <p className="text-xs font-semibold text-[#687386]">Configured Seat Capacity</p>
          <p className="mt-1 text-2xl font-extrabold text-[#101C35]">
            {inventorySummary.totalSeats} Seats
          </p>
          <p className="text-[11px] text-[#687386] mt-0.5">Across active departures</p>
        </div>
        <div className="rounded-xl border border-[#101C35]/10 bg-white p-4">
          <p className="text-xs font-semibold text-[#687386]">Seats Currently Reserved</p>
          <p className="mt-1 text-2xl font-extrabold text-[#D6AC60]">
            {inventorySummary.totalReserved} Reserved
          </p>
          <p className="text-[11px] text-[#687386] mt-0.5">Derived from non-cancelled bookings</p>
        </div>
        <div className="rounded-xl border border-[#101C35]/10 bg-white p-4">
          <p className="text-xs font-semibold text-[#687386]">Seats Open for Booking</p>
          <p className="mt-1 text-2xl font-extrabold text-[#138A64]">
            {inventorySummary.totalAvailable} Left
          </p>
          <p className="text-[11px] text-[#687386] mt-0.5">Overselling blocked automatically</p>
        </div>
      </div>

      {dispatchNotice && (
        <div className="rounded-xl border border-[#138A64]/30 bg-[#E9F5EF] px-4 py-3 text-xs font-semibold text-[#0E6F50]">
          {dispatchNotice}
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 rounded-xl border border-[#101C35]/10 bg-white p-4">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#687386] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by code, origin, destination..."
            className="h-11 w-full rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] pl-9 pr-3 text-sm focus:border-[#138A64] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter departure status"
          className="h-11 rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-sm text-[#101C35] focus:border-[#138A64] focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          {DEPARTURE_STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter departure vehicle category"
          className="h-11 rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-sm text-[#101C35] focus:border-[#138A64] focus:outline-none"
        >
          <option value="ALL">All Vehicle Categories</option>
          {vehicleCategories.map((vc) => (
            <option key={vc.id} value={vc.id}>
              {vc.shortName}
            </option>
          ))}
        </select>
      </div>

      {/* Departures Grid */}
      {filteredDepartures.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#101C35]/20 bg-white p-10 text-center text-sm text-[#687386]">
          No scheduled departures match your current filter.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2 min-w-0">
          {filteredDepartures.map((dep) => {
            const stats = getDepartureAvailability(dep.id);
            const category = vehicleCategories.find((v) => v.id === dep.vehicleCategoryId);
            const fillPct =
              stats.capacity > 0 ? Math.min(100, Math.round((stats.reservedSeats / stats.capacity) * 100)) : 0;
            const eligibleUnits = fleetUnits.filter((u) => u.categoryId === dep.vehicleCategoryId);

            return (
              <div
                key={dep.id}
                className="flex flex-col justify-between min-w-0 rounded-xl border border-[#101C35]/12 bg-white p-4 sm:p-5 shadow-xs"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[11px] font-bold text-[#687386]">
                        {dep.code} · Illustrative Demo
                      </span>
                      <h2 className="mt-0.5 text-lg font-bold text-[#101C35]">
                        {dep.origin} → {dep.destination}
                      </h2>
                    </div>
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        STATUS_BADGE[dep.status]
                      }`}
                    >
                      {dep.status}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-[#687386]">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#138A64]" />
                      {formatDisplayDate(dep.departureDate)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#138A64]" />
                      {formatDisplayTime(dep.departureTime)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 col-span-2 sm:col-span-1">
                      <CarFront className="h-3.5 w-3.5 text-[#138A64]" />
                      {category?.shortName || dep.vehicleCategoryId}
                    </span>
                  </div>

                  <div className="mt-4 rounded-lg bg-[#FAFAF7] p-3 border border-[#101C35]/8">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#101C35]">
                        {stats.reservedSeats} / {stats.capacity} seats reserved
                      </span>
                      <span className="text-[#138A64] font-bold">
                        {stats.availableSeats} available · {formatINR(dep.farePerSeat)} / seat
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#101C35]/10">
                      <div
                        className={`h-full rounded-full transition-all ${
                          stats.availableSeats === 0
                            ? 'bg-[#101C35]'
                            : stats.availableSeats <= 4
                              ? 'bg-[#D6AC60]'
                              : 'bg-[#138A64]'
                        }`}
                        style={{ width: `${fillPct}%` }}
                      />
                    </div>
                    <p className="mt-2 text-[11px] text-[#687386]">
                      Pickup: {dep.pickupPoint} · Drop: {dep.dropPoint}
                    </p>
                  </div>

                  {/* Departure-level coach & driver dispatch */}
                  <div className="mt-4 border-t border-[#101C35]/10 pt-3 min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#687386]">
                      Departure-Level Vehicle &amp; Driver Allocation
                    </p>
                    <p className="text-[11px] text-[#687386] mt-0.5">
                      Shared passengers share this coach — allocating once prevents per-booking fleet conflicts.
                    </p>
                    <div className="mt-2 grid sm:grid-cols-2 gap-2 min-w-0">
                      <select
                        value={dep.assignedFleetUnitId || ''}
                        disabled={dep.status === 'Cancelled (Demo)'}
                        onChange={(e) =>
                          handleAssignCoach(dep.id, e.target.value, dep.assignedDriverId || '')
                        }
                        aria-label={`Assign coach for ${dep.code}`}
                        className="h-10 w-full min-w-0 max-w-full rounded-lg border border-[#101C35]/15 bg-white px-2.5 text-xs text-[#101C35] focus:border-[#138A64] focus:outline-none disabled:opacity-50"
                      >
                        <option value="">Unassigned Coach</option>
                        {eligibleUnits.map((unit) => {
                          const isCurrent = dep.assignedFleetUnitId === unit.id;
                          const conflict = getFleetUnitConflictsForRange(
                            unit,
                            dep.departureDate,
                            dep.departureDate,
                            trips,
                            departures.filter((other) => other.id !== dep.id)
                          );
                          return (
                            <option
                              key={unit.id}
                              value={unit.id}
                              disabled={!isCurrent && !conflict.available}
                            >
                              {unit.label} ({unit.unitCode})
                              {!isCurrent && !conflict.available ? ` — ${conflict.reason}` : ''}
                            </option>
                          );
                        })}
                      </select>

                      <select
                        value={dep.assignedDriverId || ''}
                        disabled={dep.status === 'Cancelled (Demo)'}
                        onChange={(e) =>
                          handleAssignCoach(dep.id, dep.assignedFleetUnitId || '', e.target.value)
                        }
                        aria-label={`Assign driver for ${dep.code}`}
                        className="h-10 w-full min-w-0 max-w-full rounded-lg border border-[#101C35]/15 bg-white px-2.5 text-xs text-[#101C35] focus:border-[#138A64] focus:outline-none disabled:opacity-50"
                      >
                        <option value="">Unassigned Driver</option>
                        {drivers.map((drv) => {
                          const isCurrent = dep.assignedDriverId === drv.id;
                          const conflict = getDriverConflictsForRange(
                            drv.id,
                            dep.departureDate,
                            dep.departureDate,
                            trips,
                            departures.filter((other) => other.id !== dep.id)
                          );
                          return (
                            <option
                              key={drv.id}
                              value={drv.id}
                              disabled={!isCurrent && (!conflict.available || drv.availability !== 'Available')}
                            >
                              {drv.name}
                              {drv.availability !== 'Available'
                                ? ' (Off Duty)'
                                : !isCurrent && !conflict.available
                                  ? ` — ${conflict.reason}`
                                  : ''}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#101C35]/10 pt-3">
                  <button
                    type="button"
                    onClick={() => setPassengerModalDepId(dep.id)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#101C35] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#18294A] cursor-pointer"
                  >
                    <Users className="h-3.5 w-3.5" />
                    <span>Passengers ({bookings.filter((b) => b.departureId === dep.id).length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(dep)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#101C35]/15 px-3 py-1.5 text-xs font-semibold text-[#101C35] hover:bg-[#FAFAF7] cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  {dep.status !== 'Cancelled (Demo)' && (
                    <button
                      type="button"
                      onClick={() => cancelDeparture(dep.id)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer ml-auto"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Cancel Departure</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Associated Passenger Bookings Modal */}
      {selectedDepartureForPassengers && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1224]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl rounded-xl border border-[#101C35]/15 bg-white shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
            <div className="flex items-center justify-between border-b border-[#101C35]/10 bg-[#FAFAF7] px-5 py-4">
              <div>
                <p className="font-mono text-xs font-bold text-[#138A64]">
                  {selectedDepartureForPassengers.code}
                </p>
                <h3 className="text-base font-bold text-[#101C35]">
                  Passengers: {selectedDepartureForPassengers.origin} →{' '}
                  {selectedDepartureForPassengers.destination}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPassengerModalDepId(null)}
                aria-label="Close passenger drawer"
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-[#101C35]/15 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {passengerBookingsForModal.length === 0 ? (
                <p className="text-sm text-[#687386] text-center py-6">
                  No reservations linked to this departure yet.
                </p>
              ) : (
                passengerBookingsForModal.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-lg border border-[#101C35]/12 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#101C35]">
                          {b.reference}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            b.bookingStatus === 'Cancelled (Demo)'
                              ? 'bg-red-50 text-red-700'
                              : b.bookingStatus === 'Follow-up Required'
                                ? 'bg-amber-50 text-amber-800'
                                : 'bg-[#E9F5EF] text-[#0E6F50]'
                          }`}
                        >
                          {b.bookingStatus}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-bold text-[#101C35]">
                        {b.customerName} ({b.customerPhone})
                      </p>
                      <p className="text-xs text-[#687386]">
                        {b.reservedSeats || b.passengers} seat(s) ·{' '}
                        {b.bookingValue !== null ? formatINR(b.bookingValue) : 'Quote Pending'}
                      </p>
                    </div>
                    {b.bookingStatus !== 'Cancelled (Demo)' ? (
                      <button
                        type="button"
                        onClick={() => updateBookingStatus(b.id, 'Cancelled (Demo)')}
                        className="min-h-[38px] rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer shrink-0"
                      >
                        Cancel &amp; Release Seats
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Seats Released
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Departure Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1224]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl rounded-xl border border-[#101C35]/15 bg-white shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            <div className="flex items-center justify-between border-b border-[#101C35]/10 bg-[#FAFAF7] px-5 py-4">
              <h3 className="text-base font-bold text-[#101C35]">
                {editingDepId ? 'Edit Sample Departure' : 'Add Scheduled Demo Departure'}
              </h3>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label="Close departure editor"
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-[#101C35]/15 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveDeparture} className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#101C35] mb-1">Code</label>
                  <input
                    required
                    value={formState.code}
                    onChange={(e) => setFormState((p) => ({ ...p, code: e.target.value }))}
                    className="h-11 w-full rounded-lg border border-[#101C35]/15 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#101C35] mb-1">Status</label>
                  <select
                    value={formState.status}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, status: e.target.value as DepartureStatus }))
                    }
                    className="h-11 w-full rounded-lg border border-[#101C35]/15 px-3 text-sm bg-white"
                  >
                    {DEPARTURE_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#101C35] mb-1">Origin</label>
                  <input
                    required
                    value={formState.origin}
                    onChange={(e) => setFormState((p) => ({ ...p, origin: e.target.value }))}
                    className="h-11 w-full rounded-lg border border-[#101C35]/15 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#101C35] mb-1">
                    Destination
                  </label>
                  <input
                    required
                    value={formState.destination}
                    onChange={(e) => setFormState((p) => ({ ...p, destination: e.target.value }))}
                    className="h-11 w-full rounded-lg border border-[#101C35]/15 px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#101C35] mb-1">
                    Departure Date
                  </label>
                  <input
                    required
                    type="date"
                    value={formState.departureDate}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, departureDate: e.target.value }))
                    }
                    className="h-11 w-full rounded-lg border border-[#101C35]/15 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#101C35] mb-1">
                    Departure Time
                  </label>
                  <input
                    required
                    type="time"
                    value={formState.departureTime}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, departureTime: e.target.value }))
                    }
                    className="h-11 w-full rounded-lg border border-[#101C35]/15 px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#101C35] mb-1">
                    Vehicle Category
                  </label>
                  <select
                    value={formState.vehicleCategoryId}
                    onChange={(e) => {
                      const catId = e.target.value as VehicleCategoryId;
                      const cat = vehicleCategories.find((v) => v.id === catId);
                      setFormState((p) => ({
                        ...p,
                        vehicleCategoryId: catId,
                        capacity: cat ? cat.seats : p.capacity,
                      }));
                    }}
                    className="h-11 w-full rounded-lg border border-[#101C35]/15 px-3 text-sm bg-white"
                  >
                    {vehicleCategories.map((vc) => (
                      <option key={vc.id} value={vc.id}>
                        {vc.shortName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#101C35] mb-1">
                    Total Seats
                  </label>
                  <input
                    required
                    type="number"
                    min={1}
                    max={50}
                    value={formState.capacity}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, capacity: Number(e.target.value) }))
                    }
                    className="h-11 w-full rounded-lg border border-[#101C35]/15 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#101C35] mb-1">
                    Fare / Seat (₹)
                  </label>
                  <input
                    required
                    type="number"
                    min={100}
                    value={formState.farePerSeat}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, farePerSeat: Number(e.target.value) }))
                    }
                    className="h-11 w-full rounded-lg border border-[#101C35]/15 px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#101C35] mb-1">
                    Pickup Corridor
                  </label>
                  <input
                    required
                    value={formState.pickupPoint}
                    onChange={(e) => setFormState((p) => ({ ...p, pickupPoint: e.target.value }))}
                    className="h-11 w-full rounded-lg border border-[#101C35]/15 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#101C35] mb-1">
                    Drop Point
                  </label>
                  <input
                    required
                    value={formState.dropPoint}
                    onChange={(e) => setFormState((p) => ({ ...p, dropPoint: e.target.value }))}
                    className="h-11 w-full rounded-lg border border-[#101C35]/15 px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#101C35] mb-1">
                  Associated Package (Optional)
                </label>
                <select
                  value={formState.packageId}
                  onChange={(e) =>
                    setFormState((p) => ({
                      ...p,
                      packageId: e.target.value as '' | 'tirupati-sabarimala' | 'goa-araku',
                    }))
                  }
                  className="h-11 w-full rounded-lg border border-[#101C35]/15 px-3 text-sm bg-white"
                >
                  <option value="">None (Standard Route Departure)</option>
                  <option value="tirupati-sabarimala">Tirupati / Sabarimala</option>
                  <option value="goa-araku">Goa / Araku Valley</option>
                </select>
              </div>

              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  Departures added here represent illustrative demo inventory for customer seat
                  reservations.
                </span>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="min-h-[42px] rounded-lg border border-[#101C35]/15 px-4 text-xs font-semibold text-[#101C35] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] rounded-lg bg-[#138A64] px-5 text-xs font-bold text-white hover:bg-[#0E6F50] cursor-pointer"
                >
                  {editingDepId ? 'Save Changes' : 'Create Departure'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
