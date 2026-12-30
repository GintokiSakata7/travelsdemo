import React, { useMemo, useState } from 'react';
import { Phone, ShieldAlert, User, UserCheck, X } from 'lucide-react';
import { useAppState } from '../../context/AppContext';
import type { DriverProfile } from '../../types';

export const AdminDriversPage: React.FC = () => {
  const { drivers, fleetUnits, trips, assignTripResources, updateDriver } = useAppState();
  const [selectedDriver, setSelectedDriver] = useState<DriverProfile | null>(null);
  const [targetTripId, setTargetTripId] = useState('');
  const [assignMessage, setAssignMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const assignableTrips = useMemo(
    () => trips.filter((t) => t.status === 'Upcoming' || t.status === 'Ongoing'),
    [trips]
  );

  const handleAssignToTrip = () => {
    if (!selectedDriver || !targetTripId) return;
    const trip = trips.find((t) => t.id === targetTripId);
    const res = assignTripResources(
      targetTripId,
      trip?.fleetUnitId || selectedDriver.assignedFleetUnitId || null,
      selectedDriver.id
    );
    if (!res.ok) {
      setAssignMessage({ type: 'err', text: res.error || 'Assignment blocked.' });
    } else {
      setAssignMessage({
        type: 'ok',
        text: `Assigned ${selectedDriver.name} to ${targetTripId}.`,
      });
    }
  };

  const activeDriver = selectedDriver
    ? drivers.find((d) => d.id === selectedDriver.id) || null
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-2xl sm:text-3xl text-[#101C35]">
          Drivers Roster (Sample Demo Profiles)
        </h1>
        <p className="text-xs text-[#687386] mt-0.5">
          All driver records use placeholder demo contacts and non-sensitive sample information.
        </p>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-[#138A64]/20 bg-[#E9F5EF] px-4 py-3 text-xs text-[#0E6F50]">
        <ShieldAlert className="h-4 w-4 shrink-0" />
        <span>
          <strong>Privacy-Safe Demo Roster:</strong> No real driver photographs, license IDs, or
          personal contact numbers are used in this demonstration.
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {drivers.map((drv) => {
          const assignedUnit = fleetUnits.find((u) => u.id === drv.assignedFleetUnitId);
          const currentTrip = trips.find((t) => t.id === drv.currentTripId);

          return (
            <div
              key={drv.id}
              className="rounded-2xl border border-[#101C35]/12 bg-white p-5 flex flex-col justify-between gap-4 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#101C35] text-sm font-bold text-[#D6AC60]">
                      {drv.name
                        .split(' ')
                        .map((p) => p[0])
                        .join('')}
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-[#101C35]">{drv.name}</h2>
                      <span className="text-[11px] font-medium text-[#687386]">
                        {drv.demoLabel}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      drv.availability === 'Available'
                        ? 'bg-[#E9F5EF] text-[#0E6F50]'
                        : drv.availability === 'On Trip'
                        ? 'bg-[#101C35] text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {drv.availability}
                  </span>
                </div>

                <div className="mt-4 space-y-2 rounded-xl bg-[#FAFAF7] p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#687386]">Contact</span>
                    <span className="font-semibold text-[#101C35] inline-flex items-center gap-1">
                      <Phone className="h-3 w-3 text-[#138A64]" />
                      {drv.contactPlaceholder}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#687386]">Assigned Vehicle</span>
                    <span className="font-semibold text-[#101C35]">
                      {assignedUnit ? assignedUnit.unitCode : 'Unassigned'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#687386]">Current Trip</span>
                    <span className="font-semibold text-[#138A64]">
                      {currentTrip ? `${currentTrip.id} (${currentTrip.routeLabel})` : 'Standby'}
                    </span>
                  </div>
                </div>

                <p className="mt-3 text-xs text-[#687386]">{drv.notes}</p>
              </div>

              <div className="pt-3 border-t border-[#101C35]/10 flex items-center justify-between gap-2">
                <select
                  value={drv.availability}
                  aria-label={`Availability for ${drv.name}`}
                  onChange={(e) =>
                    updateDriver(drv.id, {
                      availability: e.target.value as DriverProfile['availability'],
                    })
                  }
                  className="h-9 rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] px-2.5 text-xs font-semibold text-[#101C35]"
                >
                  <option value="Available">Available</option>
                  <option value="On Trip">On Trip</option>
                  <option value="Off Duty">Off Duty</option>
                </select>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedDriver(drv);
                    setTargetTripId(assignableTrips[0]?.id || '');
                    setAssignMessage(null);
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#101C35] px-3 text-xs font-bold text-white hover:bg-[#138A64] transition-colors cursor-pointer"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>Profile & Assign</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Driver Profile & Trip Assignment Modal */}
      {activeDriver && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1224]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#101C35]/10 pb-3">
              <div className="flex items-center gap-2.5">
                <User className="h-5 w-5 text-[#138A64]" />
                <div>
                  <h3 className="font-bold text-base text-[#101C35]">{activeDriver.name}</h3>
                  <p className="text-xs text-[#687386]">{activeDriver.demoLabel}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDriver(null)}
                className="h-9 w-9 flex items-center justify-center rounded-lg text-[#687386] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl bg-[#FAFAF7] p-4 text-xs space-y-2">
              <p>
                <strong>Languages:</strong> {activeDriver.languages.join(', ')}
              </p>
              <p>
                <strong>Preferred Category:</strong> {activeDriver.preferredCategoryId}
              </p>
              <p>
                <strong>Notes:</strong> {activeDriver.notes}
              </p>
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#687386]">
                Assign Driver to Active / Upcoming Trip
              </label>
              <select
                value={targetTripId}
                onChange={(e) => setTargetTripId(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-xs font-medium"
              >
                {assignableTrips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.id} — {t.routeLabel} ({t.bookingReference})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAssignToTrip}
                className="min-h-[44px] w-full rounded-xl bg-[#138A64] text-xs font-bold text-white hover:bg-[#0E6F50] cursor-pointer"
              >
                Confirm Driver Assignment
              </button>
            </div>

            {assignMessage && (
              <p
                className={`rounded-lg p-3 text-xs font-semibold ${
                  assignMessage.type === 'ok'
                    ? 'bg-[#E9F5EF] text-[#0E6F50]'
                    : 'bg-red-50 text-red-700'
                }`}
              >
                {assignMessage.text}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
