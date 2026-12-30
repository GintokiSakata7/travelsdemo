import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarRange, CheckCircle2, FileText, Ticket } from 'lucide-react';
import { useAppState } from '../../hooks/useAppState';
import type { TripRecord, TripStatus } from '../../types';
import { DocumentPreviewModal } from '../../components/common/DocumentPreviewModal';
import { formatDisplayDate, formatDisplayTime } from '../../utils/formatters';
import {
  getDriverConflictsForRange,
  getFleetUnitConflictsForRange,
} from '../../utils/quoteHelpers';

const TRIP_STATUSES: TripStatus[] = ['Upcoming', 'Ongoing', 'Completed', 'Cancelled (Demo)'];

export const AdminTripsPage: React.FC = () => {
  const {
    trips,
    departures,
    bookings,
    fleetUnits,
    drivers,
    vehicleCategories,
    assignTripResources,
    updateTripStatus,
    markTripSheetGenerated,
  } = useAppState();

  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [tripSheetTrip, setTripSheetTrip] = useState<TripRecord | null>(null);

  const filteredTrips = useMemo(
    () => trips.filter((t) => statusFilter === 'ALL' || t.status === statusFilter),
    [trips, statusFilter]
  );

  const handleAssign = (tripId: string, unitId: string, driverId: string) => {
    const res = assignTripResources(tripId, unitId || null, driverId || null);
    if (!res.ok) {
      setFeedbackMsg({ type: 'err', text: res.error || 'Schedule conflict detected.' });
    } else {
      setFeedbackMsg({
        type: 'ok',
        text: `Updated exclusive dispatch for ${tripId}. Availability recalculated across date window.`,
      });
    }
    setTimeout(() => setFeedbackMsg(null), 5000);
  };

  const sheetBooking = useMemo(() => {
    if (!tripSheetTrip) return null;
    return bookings.find((b) => b.id === tripSheetTrip.bookingId) || null;
  }, [tripSheetTrip, bookings]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#101C35]/8 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#101C35]">
            <CalendarRange className="h-3.5 w-3.5 text-[#138A64]" />
            Exclusive Dispatch Schedule
          </span>
          <h1 className="mt-2 font-editorial text-2xl sm:text-3xl text-[#101C35]">
            Trips &amp; Exclusive Dispatch
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#687386]">
            Manage confirmed private vehicle hires and exclusive package dispatches with automatic
            date-overlap validation. Shared-seat departures are coordinated separately at departure
            level.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter trips by status"
          className="h-11 rounded-lg border border-[#101C35]/15 bg-white px-3 text-sm font-semibold text-[#101C35]"
        >
          <option value="ALL">All Exclusive Trips</option>
          {TRIP_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {feedbackMsg && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
            feedbackMsg.type === 'err'
              ? 'border-red-300 bg-red-50 text-red-800'
              : 'border-[#138A64]/30 bg-[#E9F5EF] text-[#0E6F50]'
          }`}
        >
          {feedbackMsg.text}
        </div>
      )}

      {filteredTrips.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#101C35]/20 bg-white p-10 text-center text-sm text-[#687386]">
          No exclusive trips match this status. Private quote requests appear here once accepted.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTrips.map((trip) => {
            const cat = vehicleCategories.find((v) => v.id === trip.vehicleCategoryId);
            const eligibleUnits = fleetUnits.filter((u) => u.categoryId === trip.vehicleCategoryId);
            const isClosed =
              trip.status === 'Completed' || trip.status === 'Cancelled (Demo)';

            return (
              <div
                key={trip.id}
                className="min-w-0 rounded-xl border border-[#101C35]/12 bg-white p-4 sm:p-5 space-y-4 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#138A64]">
                        {trip.id}
                      </span>
                      <span className="font-mono text-xs text-[#687386]">
                        Booking {trip.bookingReference}
                      </span>
                      <span className="rounded bg-[#101C35]/8 px-2 py-0.5 text-[10px] font-bold uppercase text-[#101C35]">
                        {trip.bookingType}
                      </span>
                    </div>
                    <h2 className="mt-1 text-lg font-bold text-[#101C35]">
                      {trip.routeLabel}
                    </h2>
                    <p className="text-xs text-[#687386]">
                      Guest: <strong>{trip.customerName}</strong> ({trip.customerPhone}) ·{' '}
                      {trip.passengers} pax · Category: <strong>{cat?.shortName}</strong>
                    </p>
                    <p className="text-xs font-semibold text-[#101C35] mt-1">
                      Window: {formatDisplayDate(trip.startDate)} →{' '}
                      {formatDisplayDate(trip.endDate)} · Pickup {formatDisplayTime(trip.pickupTime)}
                    </p>
                    {trip.intermediateStops && trip.intermediateStops.length > 0 && (
                      <p className="text-[11px] text-[#687386] mt-0.5">
                        Via: {trip.intermediateStops.join(' → ')}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={trip.status}
                      onChange={(e) => updateTripStatus(trip.id, e.target.value as TripStatus)}
                      aria-label={`Trip status for ${trip.id}`}
                      className="h-10 rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-xs font-bold text-[#101C35]"
                    >
                      {TRIP_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        markTripSheetGenerated(trip.id);
                        setTripSheetTrip(trip);
                      }}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#101C35] px-3.5 text-xs font-bold text-white hover:bg-[#18294A] cursor-pointer"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Driver Trip Sheet</span>
                    </button>
                  </div>
                </div>

                {/* Date-Conflict Checked Dispatch Controls */}
                <div className="grid sm:grid-cols-2 gap-3 rounded-xl bg-[#FAFAF7] p-4 border border-[#101C35]/10 min-w-0">
                  <div className="min-w-0">
                    <label
                      htmlFor={`unit-select-${trip.id}`}
                      className="block text-[11px] font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                    >
                      Assign Physical Vehicle ({cat?.shortName})
                    </label>
                    <select
                      id={`unit-select-${trip.id}`}
                      disabled={isClosed}
                      value={trip.fleetUnitId || ''}
                      onChange={(e) => handleAssign(trip.id, e.target.value, trip.driverId || '')}
                      className="h-11 w-full min-w-0 max-w-full rounded-lg border border-[#101C35]/15 bg-white px-3 text-xs font-semibold text-[#101C35] disabled:opacity-50"
                    >
                      <option value="">Unassigned Vehicle Unit</option>
                      {eligibleUnits.map((u) => {
                        const isCurrent = trip.fleetUnitId === u.id;
                        const conflict = getFleetUnitConflictsForRange(
                          u,
                          trip.startDate,
                          trip.endDate,
                          trips,
                          departures,
                          trip.id
                        );
                        return (
                          <option
                            key={u.id}
                            value={u.id}
                            disabled={!isCurrent && !conflict.available}
                          >
                            {u.label} ({u.unitCode})
                            {!isCurrent && !conflict.available ? ` — ${conflict.reason}` : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="min-w-0">
                    <label
                      htmlFor={`driver-select-${trip.id}`}
                      className="block text-[11px] font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                    >
                      Assign Driver (Overlap Checked)
                    </label>
                    <select
                      id={`driver-select-${trip.id}`}
                      disabled={isClosed}
                      value={trip.driverId || ''}
                      onChange={(e) => handleAssign(trip.id, trip.fleetUnitId || '', e.target.value)}
                      className="h-11 w-full min-w-0 max-w-full rounded-lg border border-[#101C35]/15 bg-white px-3 text-xs font-semibold text-[#101C35] disabled:opacity-50"
                    >
                      <option value="">Unassigned Driver</option>
                      {drivers.map((drv) => {
                        const isCurrent = trip.driverId === drv.id;
                        const conflict = getDriverConflictsForRange(
                          drv.id,
                          trip.startDate,
                          trip.endDate,
                          trips,
                          departures,
                          trip.id
                        );
                        return (
                          <option
                            key={drv.id}
                            value={drv.id}
                            disabled={
                              !isCurrent && (!conflict.available || drv.availability !== 'Available')
                            }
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

                {trip.tripSheetGenerated && (
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#138A64]">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Driver Trip Sheet Ready
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Departure-Level Shared Coaches Summary */}
      <div className="rounded-xl border border-[#101C35]/12 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-sm font-bold text-[#101C35] flex items-center gap-2">
            <Ticket className="h-4 w-4 text-[#138A64]" />
            <span>Scheduled Departure Coaches (Departure-Level Allocation)</span>
          </h2>
          <Link
            to="/admin/departures"
            className="text-xs font-bold text-[#138A64] hover:underline"
          >
            Edit Coaches in Departures &amp; Seats →
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
          {departures
            .filter((d) => d.status !== 'Cancelled (Demo)')
            .map((dep) => {
              const unit = fleetUnits.find((u) => u.id === dep.assignedFleetUnitId);
              const drv = drivers.find((d) => d.id === dep.assignedDriverId);
              return (
                <div
                  key={dep.id}
                  className="rounded-lg border border-[#101C35]/10 bg-[#FAFAF7] p-3"
                >
                  <p className="font-mono font-bold text-[#101C35]">
                    {dep.code} · {formatDisplayDate(dep.departureDate)}
                  </p>
                  <p className="font-semibold text-[#101C35] mt-0.5">
                    {dep.origin} → {dep.destination}
                  </p>
                  <p className="text-[#687386] mt-1">
                    Coach: {unit ? unit.label : 'Unassigned'} · Driver:{' '}
                    {drv ? drv.name : 'Unassigned'}
                  </p>
                </div>
              );
            })}
        </div>
      </div>

      {tripSheetTrip && sheetBooking && (
        <DocumentPreviewModal
          open={true}
          onClose={() => setTripSheetTrip(null)}
          kind="trip-sheet"
          booking={sheetBooking}
          vehicleName={
            vehicleCategories.find((v) => v.id === tripSheetTrip.vehicleCategoryId)?.name ||
            tripSheetTrip.vehicleCategoryId
          }
          trip={tripSheetTrip}
          fleetUnit={fleetUnits.find((u) => u.id === tripSheetTrip.fleetUnitId)}
          driver={drivers.find((d) => d.id === tripSheetTrip.driverId)}
        />
      )}
    </div>
  );
};
