import React, { useMemo, useState } from 'react';
import { Calendar, CarFront, CheckCircle2, Plus, Wrench, X } from 'lucide-react';
import type { VehicleCategoryId } from '../../config/business';
import { useAppState } from '../../hooks/useAppState';
import type { FleetAvailabilityStatus } from '../../types';
import { getTodayIsoDate } from '../../utils/formatters';
import { getFleetUnitConflictsForRange } from '../../utils/quoteHelpers';

export const AdminFleetPage: React.FC = () => {
  const {
    fleetUnits,
    vehicleCategories,
    trips,
    departures,
    updateFleetUnit,
    addSampleFleetUnit,
    getCategoryUnitCounts,
  } = useAppState();

  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [checkStart, setCheckStart] = useState<string>(() => getTodayIsoDate(2));
  const [checkEnd, setCheckEnd] = useState<string>(() => getTodayIsoDate(3));
  const [addOpen, setAddOpen] = useState(false);
  const [newCategoryId, setNewCategoryId] = useState<VehicleCategoryId>('innova-crysta');
  const [newLabel, setNewLabel] = useState('');
  const [newNotes, setNewNotes] = useState('');

  const filteredUnits = useMemo(
    () =>
      fleetUnits.filter((u) => categoryFilter === 'ALL' || u.categoryId === categoryFilter),
    [fleetUnits, categoryFilter]
  );

  const handleAddUnit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    addSampleFleetUnit(newCategoryId, newLabel.trim(), newNotes.trim());
    setNewLabel('');
    setNewNotes('');
    setAddOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#101C35]/8 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#101C35]">
            <CarFront className="h-3.5 w-3.5 text-[#138A64]" />
            Date-Range Physical Fleet Roster
          </span>
          <h1 className="mt-2 font-editorial text-2xl sm:text-3xl text-[#101C35]">
            Fleet Units &amp; Category Availability
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#687386]">
            Availability is validated across actual dispatch date ranges and scheduled departure
            assignments — open customer enquiries never block future vehicle calendars.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#138A64] px-4 text-xs font-bold text-white hover:bg-[#0E6F50] cursor-pointer shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Add Sample Fleet Unit</span>
        </button>
      </div>

      {/* Vehicle Category Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {vehicleCategories.map((cat) => {
          const counts = getCategoryUnitCounts(cat.id);
          return (
            <div
              key={cat.id}
              className="rounded-xl border border-[#101C35]/12 bg-white p-5 flex items-center gap-4"
            >
              <img
                src={cat.heroImage}
                alt={cat.name}
                className="h-20 w-28 rounded-lg object-cover shrink-0"
              />
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#101C35]">{cat.name}</h2>
                <p className="text-xs text-[#687386]">
                  {cat.seats} seats · {cat.seatStyle} · {cat.groupSuitability}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-[#138A64]">
                  {counts.operational} of {counts.total} units operational ({counts.maintenance}{' '}
                  maintenance)
                </p>
                <p className="mt-1 text-[11px] text-[#687386]">{cat.referenceTariffNote}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Date-Range Availability Inspector + Category Filter */}
      <div className="rounded-xl border border-[#101C35]/10 bg-white p-4 grid gap-3 sm:grid-cols-3 items-end">
        <div>
          <label className="block text-xs font-semibold text-[#101C35] mb-1">
            Filter Category
          </label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-11 w-full rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-sm"
          >
            <option value="ALL">All Vehicle Categories</option>
            {vehicleCategories.map((vc) => (
              <option key={vc.id} value={vc.id}>
                {vc.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#101C35] mb-1">
            Check Schedule From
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
            Check Schedule Until
          </label>
          <input
            type="date"
            value={checkEnd}
            onChange={(e) => setCheckEnd(e.target.value)}
            className="h-11 w-full rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-sm"
          />
        </div>
      </div>

      {/* Physical Units List */}
      <div className="grid gap-4 lg:grid-cols-2">
        {filteredUnits.map((unit) => {
          const cat = vehicleCategories.find((v) => v.id === unit.categoryId);
          const dateStatus = getFleetUnitConflictsForRange(
            unit,
            checkStart,
            checkEnd,
            trips,
            departures
          );
          const assignedTrips = trips.filter(
            (t) =>
              t.fleetUnitId === unit.id &&
              (t.status === 'Upcoming' || t.status === 'Ongoing')
          );
          const assignedDeps = departures.filter(
            (d) =>
              d.assignedFleetUnitId === unit.id &&
              d.status !== 'Cancelled (Demo)' &&
              d.status !== 'Departed (Demo)'
          );

          return (
            <div
              key={unit.id}
              className="rounded-xl border border-[#101C35]/12 bg-white p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] font-bold text-[#687386]">
                    {unit.unitCode}
                  </span>
                  <h3 className="text-base font-bold text-[#101C35]">{unit.label}</h3>
                  <p className="text-xs text-[#687386]">
                    {cat?.name} ({unit.seats} seats)
                  </p>
                </div>
                <select
                  value={unit.status}
                  onChange={(e) =>
                    updateFleetUnit(unit.id, {
                      status: e.target.value as FleetAvailabilityStatus,
                    })
                  }
                  aria-label={`Operational status for ${unit.label}`}
                  className={`h-9 rounded-lg border px-2.5 text-xs font-bold ${
                    unit.status === 'Available'
                      ? 'border-[#138A64]/30 bg-[#E9F5EF] text-[#0E6F50]'
                      : 'border-amber-300 bg-amber-50 text-amber-800'
                  }`}
                >
                  <option value="Available">Operational / Available</option>
                  <option value="Maintenance / Unavailable">Maintenance / Unavailable</option>
                </select>
              </div>

              <p className="text-xs text-[#687386]">{unit.notes}</p>

              {/* Checked Date Window Result */}
              <div
                className={`rounded-lg p-3 text-xs flex items-center gap-2 ${
                  dateStatus.available
                    ? 'bg-[#E9F5EF]/70 text-[#0E6F50]'
                    : 'bg-amber-50 text-amber-900 border border-amber-200'
                }`}
              >
                {dateStatus.available ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <Wrench className="h-4 w-4 shrink-0" />
                )}
                <span>
                  Window ({checkStart} → {checkEnd}):{' '}
                  <strong>
                    {dateStatus.available
                      ? 'Free for Exclusive Dispatch or Departure'
                      : dateStatus.reason}
                  </strong>
                </span>
              </div>

              {/* Active Commitments */}
              <div className="border-t border-[#101C35]/10 pt-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#687386] flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Scheduled Commitments ({assignedTrips.length + assignedDeps.length})</span>
                </p>
                {assignedTrips.length === 0 && assignedDeps.length === 0 ? (
                  <p className="mt-1 text-xs text-[#687386]">
                    No exclusive trips or departures currently dispatched on this unit.
                  </p>
                ) : (
                  <ul className="mt-1.5 space-y-1 text-xs text-[#101C35]">
                    {assignedTrips.map((t) => (
                      <li key={t.id}>
                        <strong>{t.id}</strong> ({t.status}): {t.routeLabel} ({t.startDate} to{' '}
                        {t.endDate})
                      </li>
                    ))}
                    {assignedDeps.map((d) => (
                      <li key={d.id}>
                        <strong>{d.code}</strong> (Shared Coach): {d.origin} → {d.destination} (
                        {d.departureDate})
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Sample Fleet Unit Modal */}
      {addOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1224]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-[#101C35]/15 bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#101C35]/10 pb-3">
              <h3 className="text-base font-bold text-[#101C35]">Add Sample Fleet Unit</h3>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                aria-label="Close modal"
                className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-[#101C35]/15 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddUnit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#101C35] mb-1">
                  Vehicle Category
                </label>
                <select
                  value={newCategoryId}
                  onChange={(e) => setNewCategoryId(e.target.value as VehicleCategoryId)}
                  className="h-11 w-full rounded-lg border border-[#101C35]/15 px-3 text-sm bg-white"
                >
                  {vehicleCategories.map((vc) => (
                    <option key={vc.id} value={vc.id}>
                      {vc.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#101C35] mb-1">
                  Sample Unit Label (No real reg. plates)
                </label>
                <input
                  required
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="e.g., Innova Crysta — Demo Unit 03"
                  className="h-11 w-full rounded-lg border border-[#101C35]/15 px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#101C35] mb-1">
                  Notes
                </label>
                <input
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Added locally for demonstration"
                  className="h-11 w-full rounded-lg border border-[#101C35]/15 px-3 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="min-h-[40px] rounded-lg border border-[#101C35]/15 px-4 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] rounded-lg bg-[#138A64] px-4 text-xs font-bold text-white cursor-pointer"
                >
                  Add Demo Unit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
