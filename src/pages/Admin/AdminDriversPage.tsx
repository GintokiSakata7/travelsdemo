import React, { useState } from 'react';
import { Calendar, CheckCircle2, Clock, ShieldCheck, UserCheck } from 'lucide-react';
import { useAppState } from '../../hooks/useAppState';
import { getTodayIsoDate } from '../../utils/formatters';
import { getDriverConflictsForRange } from '../../utils/quoteHelpers';

export const AdminDriversPage: React.FC = () => {
  const { drivers, trips, departures, vehicleCategories, updateDriver } = useAppState();
  const [checkStart, setCheckStart] = useState<string>(() => getTodayIsoDate(2));
  const [checkEnd, setCheckEnd] = useState<string>(() => getTodayIsoDate(3));

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F5EF] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0E6F50]">
          <UserCheck className="h-3.5 w-3.5" />
          Sample Driver Roster (Illustrative Demo Profiles)
        </span>
        <h1 className="mt-2 font-editorial text-2xl sm:text-3xl text-[#101C35]">
          Driver Duty &amp; Date Commitments
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#687386]">
          Drivers become occupied only during active trip or departure dispatch dates, preventing
          overlapping assignments without hiding future availability.
        </p>
      </div>

      {/* Date Window Checker */}
      <div className="rounded-xl border border-[#101C35]/10 bg-white p-4 grid sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-[#101C35] mb-1">
            Check Driver Availability From
          </label>
          <input
            type="date"
            value={checkStart}
            onChange={(e) => setCheckStart(e.target.value)}
            className="h-11 w-full rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#101C35] mb-1">
            Check Driver Availability Until
          </label>
          <input
            type="date"
            value={checkEnd}
            onChange={(e) => setCheckEnd(e.target.value)}
            className="h-11 w-full rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {drivers.map((drv) => {
          const prefCategory = vehicleCategories.find((v) => v.id === drv.preferredCategoryId);
          const conflict =
            drv.availability !== 'Available'
              ? { available: false, reason: 'Driver set to Off Duty' }
              : getDriverConflictsForRange(drv.id, checkStart, checkEnd, trips, departures);

          const activeTrips = trips.filter(
            (t) =>
              t.driverId === drv.id && (t.status === 'Upcoming' || t.status === 'Ongoing')
          );
          const activeDeps = departures.filter(
            (d) =>
              d.assignedDriverId === drv.id &&
              d.status !== 'Cancelled (Demo)' &&
              d.status !== 'Departed (Demo)'
          );
          const completedTrips = trips.filter(
            (t) => t.driverId === drv.id && t.status === 'Completed'
          );

          return (
            <div
              key={drv.id}
              className="rounded-xl border border-[#101C35]/12 bg-white p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#687386]">
                    <ShieldCheck className="h-3 w-3 text-[#138A64]" />
                    {drv.demoLabel}
                  </span>
                  <h2 className="mt-0.5 text-lg font-bold text-[#101C35]">{drv.name}</h2>
                  <p className="text-xs text-[#687386]">
                    {drv.contactPlaceholder} · Preferred: {prefCategory?.shortName}
                  </p>
                  <p className="text-[11px] text-[#687386] mt-0.5">
                    Languages: {drv.languages.join(', ')}
                  </p>
                </div>

                <select
                  value={drv.availability}
                  onChange={(e) =>
                    updateDriver(drv.id, {
                      availability: e.target.value as 'Available' | 'Off Duty',
                    })
                  }
                  aria-label={`Duty status for ${drv.name}`}
                  className={`h-9 rounded-lg border px-2.5 text-xs font-bold ${
                    drv.availability === 'Available'
                      ? 'border-[#138A64]/30 bg-[#E9F5EF] text-[#0E6F50]'
                      : 'border-slate-300 bg-slate-100 text-slate-700'
                  }`}
                >
                  <option value="Available">On Duty / Available</option>
                  <option value="Off Duty">Off Duty</option>
                </select>
              </div>

              <p className="text-xs text-[#687386]">{drv.notes}</p>

              <div
                className={`rounded-lg p-3 text-xs flex items-center gap-2 ${
                  conflict.available
                    ? 'bg-[#E9F5EF]/70 text-[#0E6F50]'
                    : 'bg-amber-50 text-amber-900 border border-amber-200'
                }`}
              >
                {conflict.available ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <Clock className="h-4 w-4 shrink-0" />
                )}
                <span>
                  {checkStart} → {checkEnd}:{' '}
                  <strong>
                    {conflict.available ? 'Available for Dispatch' : conflict.reason}
                  </strong>
                </span>
              </div>

              <div className="border-t border-[#101C35]/10 pt-3 grid sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="font-bold text-[#101C35] flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-[#138A64]" />
                    <span>Active Assignments ({activeTrips.length + activeDeps.length})</span>
                  </p>
                  {activeTrips.length === 0 && activeDeps.length === 0 ? (
                    <p className="text-[#687386] mt-1">No current dispatch assigned.</p>
                  ) : (
                    <ul className="mt-1 space-y-1 text-[#687386]">
                      {activeTrips.map((t) => (
                        <li key={t.id}>
                          {t.id}: {t.routeLabel} ({t.startDate} to {t.endDate})
                        </li>
                      ))}
                      {activeDeps.map((d) => (
                        <li key={d.id}>
                          {d.code}: {d.origin} → {d.destination} ({d.departureDate})
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div>
                  <p className="font-bold text-[#101C35]">
                    Completed Demo Trips ({completedTrips.length})
                  </p>
                  {completedTrips.length === 0 ? (
                    <p className="text-[#687386] mt-1">No completed trips in current demo session.</p>
                  ) : (
                    <ul className="mt-1 space-y-1 text-[#687386]">
                      {completedTrips.map((t) => (
                        <li key={t.id}>
                          {t.id}: {t.routeLabel} ({t.startDate})
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
