import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarRange,
  CarFront,
  FileSpreadsheet,
  MapPin,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAppState } from '../../context/AppContext';
import type { TripRecord, TripStatus } from '../../types';
import { formatDisplayDate, formatDisplayTime } from '../../utils/formatters';
import { DocumentPreviewModal } from '../../components/common/DocumentPreviewModal';

const STATUS_TABS: ('All' | TripStatus)[] = [
  'All',
  'Upcoming',
  'Ongoing',
  'Completed',
  'Cancelled (Demo)',
];

export const AdminTripsPage: React.FC = () => {
  const {
    trips,
    bookings,
    fleetUnits,
    drivers,
    vehicleCategories,
    assignTripResources,
    updateTripStatus,
    markTripSheetGenerated,
  } = useAppState();

  const [tab, setTab] = useState<'All' | TripStatus>('All');
  const [activeTripModal, setActiveTripModal] = useState<TripRecord | null>(null);
  const [selUnitId, setSelUnitId] = useState('');
  const [selDriverId, setSelDriverId] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [tripSheetTrip, setTripSheetTrip] = useState<TripRecord | null>(null);

  const visibleTrips = useMemo(() => {
    const filtered = tab === 'All' ? trips : trips.filter((t) => t.status === tab);
    return [...filtered].sort((a, b) => a.travelDate.localeCompare(b.travelDate));
  }, [trips, tab]);

  const activeTrip = activeTripModal
    ? trips.find((t) => t.id === activeTripModal.id) || null
    : null;

  const busyUnitIds = useMemo(() => {
    return new Set(
      trips
        .filter(
          (t) =>
            t.id !== activeTrip?.id &&
            (t.status === 'Upcoming' || t.status === 'Ongoing') &&
            t.fleetUnitId
        )
        .map((t) => t.fleetUnitId as string)
    );
  }, [trips, activeTrip]);

  const busyDriverIds = useMemo(() => {
    return new Set(
      trips
        .filter(
          (t) =>
            t.id !== activeTrip?.id &&
            (t.status === 'Upcoming' || t.status === 'Ongoing') &&
            t.driverId
        )
        .map((t) => t.driverId as string)
    );
  }, [trips, activeTrip]);

  const openManageTrip = (trip: TripRecord) => {
    setActiveTripModal(trip);
    setSelUnitId(trip.fleetUnitId || '');
    setSelDriverId(trip.driverId || '');
    setErrorMsg(null);
  };

  const handleSaveAssignment = () => {
    if (!activeTrip) return;
    const res = assignTripResources(activeTrip.id, selUnitId || null, selDriverId || null);
    if (!res.ok) {
      setErrorMsg(res.error || 'Conflict prevented assignment.');
      return;
    }
    setErrorMsg(null);
    setActiveTripModal(null);
  };

  const handleOpenTripSheet = (trip: TripRecord) => {
    markTripSheetGenerated(trip.id);
    setTripSheetTrip(trip);
  };

  const sheetBooking = tripSheetTrip
    ? bookings.find((b) => b.id === tripSheetTrip.bookingId) || bookings[0]
    : undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl text-[#101C35]">
            Trips & Dispatch Timeline
          </h1>
          <p className="text-xs text-[#687386]">
            Assign vehicles and drivers without conflicting double-bookings, update trip progress,
            and generate driver trip sheets.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F5EF] px-3 py-1 text-xs font-bold text-[#0E6F50] self-start">
          <CalendarRange className="h-3.5 w-3.5" />
          {visibleTrips.length} Trip(s)
        </span>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((t) => {
          const count = t === 'All' ? trips.length : trips.filter((x) => x.status === t).length;
          return (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`min-h-[40px] rounded-xl px-4 text-xs font-bold cursor-pointer transition-colors ${
                tab === t
                  ? 'bg-[#101C35] text-white'
                  : 'border border-[#101C35]/15 bg-white text-[#687386] hover:text-[#101C35]'
              }`}
            >
              {t} ({count})
            </button>
          );
        })}
      </div>

      {/* Timeline List */}
      {visibleTrips.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#101C35]/20 bg-white p-10 text-center">
          <p className="font-bold text-[#101C35]">No trips in {tab}</p>
          <p className="mt-1 text-xs text-[#687386]">Select another tab to view scheduled trips.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleTrips.map((trip) => {
            const unit = fleetUnits.find((u) => u.id === trip.fleetUnitId);
            const drv = drivers.find((d) => d.id === trip.driverId);
            const cat = vehicleCategories.find((v) => v.id === trip.vehicleCategoryId);

            return (
              <div
                key={trip.id}
                className="rounded-2xl border border-[#101C35]/12 bg-white p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 min-w-0">
                  {/* Date Pillar */}
                  <div className="hidden sm:flex flex-col items-center justify-center rounded-xl bg-[#FAFAF7] border border-[#101C35]/12 px-3.5 py-2.5 text-center shrink-0 min-w-[96px]">
                    <span className="text-[11px] font-bold uppercase text-[#138A64]">
                      {trip.id}
                    </span>
                    <span className="text-xs font-extrabold text-[#101C35] mt-0.5">
                      {formatDisplayDate(trip.travelDate)}
                    </span>
                    <span className="text-[11px] text-[#687386]">
                      {formatDisplayTime(trip.pickupTime)}
                    </span>
                  </div>

                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          trip.status === 'Ongoing'
                            ? 'bg-[#138A64] text-white'
                            : trip.status === 'Upcoming'
                            ? 'bg-[#E9F5EF] text-[#0E6F50]'
                            : trip.status === 'Cancelled (Demo)'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {trip.status}
                      </span>
                      <span className="text-xs font-mono font-semibold text-[#687386]">
                        Ref: {trip.bookingReference}
                      </span>
                      <span className="sm:hidden text-xs font-semibold text-[#101C35]">
                        • {formatDisplayDate(trip.travelDate)}
                      </span>
                    </div>

                    <h2 className="text-base font-bold text-[#101C35] flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-[#138A64] shrink-0" />
                      <span className="truncate">{trip.routeLabel}</span>
                    </h2>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#687386]">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        {trip.customerName} ({trip.passengers} guests)
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <CarFront className="h-3.5 w-3.5 text-[#101C35]" />
                        {unit ? `${unit.unitCode} (${cat?.shortName})` : `Needs ${cat?.shortName}`}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <UserCheck className="h-3.5 w-3.5 text-[#138A64]" />
                        {drv ? drv.name : 'Unassigned Driver'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    value={trip.status}
                    aria-label={`Trip status for ${trip.id}`}
                    onChange={(e) => updateTripStatus(trip.id, e.target.value as TripStatus)}
                    className="h-10 rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-xs font-bold text-[#101C35]"
                  >
                    <option value="Upcoming">Upcoming</option>
                    <option value="Ongoing">Ongoing</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled (Demo)">Cancelled (Demo)</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => openManageTrip(trip)}
                    className="min-h-[40px] rounded-xl bg-[#101C35] px-4 text-xs font-bold text-white hover:bg-[#18294A] cursor-pointer"
                  >
                    Assign Vehicle & Driver
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenTripSheet(trip)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#138A64]/35 bg-[#E9F5EF] px-3.5 text-xs font-bold text-[#0E6F50] hover:bg-[#138A64] hover:text-white transition-colors cursor-pointer"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5" />
                    <span>{trip.tripSheetGenerated ? 'Trip Sheet ✓' : 'Trip Sheet'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Assign Modal */}
      {activeTrip && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1224]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#101C35]/10 pb-3">
              <div>
                <span className="text-[11px] font-bold uppercase text-[#138A64]">
                  {activeTrip.id}
                </span>
                <h3 className="font-bold text-base text-[#101C35]">{activeTrip.routeLabel}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveTripModal(null)}
                className="h-9 w-9 flex items-center justify-center rounded-lg text-[#687386] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl bg-[#FAFAF7] p-3.5 text-xs space-y-1">
              <p>
                <strong>Guest:</strong> {activeTrip.customerName} ({activeTrip.customerPhone})
              </p>
              <p>
                <strong>Passengers:</strong> {activeTrip.passengers} •{' '}
                {formatDisplayDate(activeTrip.travelDate)}
              </p>
            </div>

            <div>
              <label className="text-xs font-bold text-[#687386] block mb-1">
                Select Fleet Unit (Conflict Protected)
              </label>
              <select
                value={selUnitId}
                onChange={(e) => setSelUnitId(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-xs font-medium"
              >
                <option value="">-- Unassigned --</option>
                {fleetUnits.map((u) => {
                  const conflict = busyUnitIds.has(u.id);
                  const unavail = u.availability === 'Unavailable';
                  return (
                    <option key={u.id} value={u.id} disabled={conflict || unavail}>
                      {u.label} ({u.unitCode}) —{' '}
                      {conflict
                        ? 'Conflict: Active on another trip'
                        : unavail
                        ? 'Unavailable'
                        : u.availability}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#687386] block mb-1">
                Select Driver (Demo Roster)
              </label>
              <select
                value={selDriverId}
                onChange={(e) => setSelDriverId(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-xs font-medium"
              >
                <option value="">-- Unassigned --</option>
                {drivers.map((d) => {
                  const conflict = busyDriverIds.has(d.id);
                  const off = d.availability === 'Off Duty';
                  return (
                    <option key={d.id} value={d.id} disabled={conflict || off}>
                      {d.name} ({d.availability}
                      {conflict ? ' — On another trip' : ''})
                    </option>
                  );
                })}
              </select>
            </div>

            {errorMsg && (
              <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveTripModal(null)}
                className="min-h-[42px] rounded-xl border border-[#101C35]/15 px-4 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveAssignment}
                className="min-h-[42px] rounded-xl bg-[#138A64] px-5 text-xs font-bold text-white cursor-pointer"
              >
                Confirm Dispatch
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Driver Trip Sheet Modal */}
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
          fleetUnit={fleetUnits.find((u) => u.id === tripSheetTrip.fleetUnitId)}
          driver={drivers.find((d) => d.id === tripSheetTrip.driverId)}
          trip={tripSheetTrip}
        />
      )}
    </div>
  );
};
