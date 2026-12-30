import React, { useState } from 'react';
import { CarFront, Edit3, Plus, ShieldCheck, X } from 'lucide-react';
import type { VehicleCategoryId } from '../../config/business';
import { useAppState } from '../../context/AppContext';
import type { FleetAvailabilityStatus, FleetUnit } from '../../types';

export const AdminFleetPage: React.FC = () => {
  const {
    fleetUnits,
    vehicleCategories,
    getCategoryAvailabilityStats,
    updateFleetUnit,
    updateCategoryRate,
    addSampleFleetUnit,
  } = useAppState();

  const [categoryFilter, setCategoryFilter] = useState<'all' | VehicleCategoryId>('all');
  const [editingUnit, setEditingUnit] = useState<FleetUnit | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editRate, setEditRate] = useState<number>(18);
  const [editNotes, setEditNotes] = useState('');
  const [editAvail, setEditAvail] = useState<FleetAvailabilityStatus>('Available');

  const [showAddModal, setShowAddModal] = useState(false);
  const [newCategory, setNewCategory] = useState<VehicleCategoryId>('innova-crysta');
  const [newLabel, setNewLabel] = useState('');
  const [newNotes, setNewNotes] = useState('');

  const visibleUnits = fleetUnits.filter(
    (u) => categoryFilter === 'all' || u.categoryId === categoryFilter
  );

  const openEditModal = (u: FleetUnit) => {
    setEditingUnit(u);
    setEditLabel(u.label);
    setEditRate(u.ratePerKm);
    setEditNotes(u.notes);
    setEditAvail(u.availability);
  };

  const handleSaveUnit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUnit) return;
    updateFleetUnit(editingUnit.id, {
      label: editLabel.trim() || editingUnit.label,
      ratePerKm: Math.max(10, Number(editRate) || editingUnit.ratePerKm),
      availability: editAvail,
      notes: editNotes.trim(),
    });
    setEditingUnit(null);
  };

  const handleAddSample = (e: React.FormEvent) => {
    e.preventDefault();
    addSampleFleetUnit(newCategory, newLabel, newNotes);
    setNewLabel('');
    setNewNotes('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl text-[#101C35]">
            Fleet Management
          </h1>
          <p className="text-xs text-[#687386]">
            Demo unit identifiers are used instead of registration plates. Changing availability or
            category rates updates the customer website immediately.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#138A64] px-4 text-xs font-bold text-white hover:bg-[#0E6F50] cursor-pointer self-start"
        >
          <Plus className="h-4 w-4" />
          <span>Add Sample Vehicle</span>
        </button>
      </div>

      {/* Category Summary & Live Customer Rate Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {vehicleCategories.map((cat) => {
          const stats = getCategoryAvailabilityStats(cat.id);
          return (
            <div
              key={cat.id}
              className="rounded-2xl border border-[#101C35]/12 bg-white p-5 flex flex-col justify-between gap-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#101C35] text-[#D6AC60]">
                    <CarFront className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-bold text-base text-[#101C35]">{cat.name}</h2>
                    <p className="text-xs text-[#687386]">
                      {cat.seats} Seats • {cat.airConditioned ? 'Air Conditioned' : 'Standard'}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <label
                    htmlFor={`rate-${cat.id}`}
                    className="block text-[10px] font-bold uppercase text-[#687386]"
                  >
                    Live Base Rate (₹/km)
                  </label>
                  <div className="mt-1 inline-flex items-center gap-1">
                    <span className="text-xs font-bold text-[#101C35]">₹</span>
                    <input
                      id={`rate-${cat.id}`}
                      type="number"
                      min={10}
                      max={200}
                      value={cat.ratePerKm}
                      onChange={(e) => updateCategoryRate(cat.id, Number(e.target.value))}
                      className="h-9 w-20 rounded-lg border border-[#101C35]/20 bg-[#FAFAF7] px-2 text-sm font-extrabold text-[#138A64] focus:border-[#138A64] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-[#E9F5EF] p-2.5">
                  <span className="block font-extrabold text-lg text-[#0E6F50]">
                    {stats.available}
                  </span>
                  <span className="text-[11px] font-semibold text-[#0E6F50]">Available</span>
                </div>
                <div className="rounded-xl bg-[#101C35]/8 p-2.5">
                  <span className="block font-extrabold text-lg text-[#101C35]">
                    {stats.onTrip}
                  </span>
                  <span className="text-[11px] font-semibold text-[#101C35]">On Trip</span>
                </div>
                <div className="rounded-xl bg-amber-50 p-2.5">
                  <span className="block font-extrabold text-lg text-amber-800">
                    {stats.unavailable}
                  </span>
                  <span className="text-[11px] font-semibold text-amber-800">Unavailable</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: `All Units (${fleetUnits.length})` },
            { id: 'innova-crysta', label: 'Toyota Innova Crysta' },
            { id: 'traveller-17', label: '17-Seater Traveller' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setCategoryFilter(tab.id)}
            className={`min-h-[40px] rounded-xl px-4 text-xs font-bold cursor-pointer transition-colors ${
              categoryFilter === tab.id
                ? 'bg-[#101C35] text-white'
                : 'border border-[#101C35]/15 bg-white text-[#687386] hover:text-[#101C35]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Fleet Units Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {visibleUnits.map((unit) => (
          <div
            key={unit.id}
            className="rounded-2xl border border-[#101C35]/12 bg-white p-5 flex flex-col justify-between gap-4 shadow-xs"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono font-bold text-[#687386]">
                    {unit.unitCode}
                  </span>
                  <h3 className="text-sm font-bold text-[#101C35] mt-0.5">{unit.label}</h3>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    unit.availability === 'Available'
                      ? 'bg-[#E9F5EF] text-[#0E6F50]'
                      : unit.availability === 'On Trip'
                      ? 'bg-[#101C35] text-white'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {unit.availability}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2 text-xs text-[#687386]">
                <span>{unit.seats} Seats</span>
                <span>•</span>
                <span className="font-bold text-[#138A64]">₹{unit.ratePerKm}/km</span>
                {unit.assignedTripId && (
                  <>
                    <span>•</span>
                    <span className="font-semibold text-[#101C35]">
                      Trip: {unit.assignedTripId}
                    </span>
                  </>
                )}
              </div>

              <p className="mt-2.5 text-xs text-[#687386] leading-relaxed">{unit.notes}</p>
            </div>

            <div className="pt-3 border-t border-[#101C35]/10 flex items-center justify-between gap-2">
              <select
                value={unit.availability}
                aria-label={`Change availability for ${unit.unitCode}`}
                onChange={(e) =>
                  updateFleetUnit(unit.id, {
                    availability: e.target.value as FleetAvailabilityStatus,
                  })
                }
                className="h-9 rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] px-2.5 text-xs font-semibold text-[#101C35]"
              >
                <option value="Available">Available</option>
                <option value="On Trip">On Trip</option>
                <option value="Unavailable">Unavailable</option>
              </select>

              <button
                type="button"
                onClick={() => openEditModal(unit)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#101C35]/15 px-3 text-xs font-semibold text-[#101C35] hover:bg-[#FAFAF7] cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Unit Modal */}
      {editingUnit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1224]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveUnit}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#101C35]/10 pb-3">
              <h3 className="font-bold text-base text-[#101C35]">
                Edit {editingUnit.unitCode}
              </h3>
              <button
                type="button"
                onClick={() => setEditingUnit(null)}
                className="h-9 w-9 flex items-center justify-center rounded-lg text-[#687386] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="text-xs font-bold text-[#687386] block mb-1">Unit Name</label>
              <input
                value={editLabel}
                onChange={(e) => setEditLabel(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#101C35]/15 px-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-[#687386] block mb-1">
                  Rate (₹/km)
                </label>
                <input
                  type="number"
                  min={10}
                  value={editRate}
                  onChange={(e) => setEditRate(Number(e.target.value))}
                  className="h-11 w-full rounded-xl border border-[#101C35]/15 px-3 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#687386] block mb-1">
                  Availability
                </label>
                <select
                  value={editAvail}
                  onChange={(e) => setEditAvail(e.target.value as FleetAvailabilityStatus)}
                  className="h-11 w-full rounded-xl border border-[#101C35]/15 px-3 text-sm"
                >
                  <option value="Available">Available</option>
                  <option value="On Trip">On Trip</option>
                  <option value="Unavailable">Unavailable</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#687386] block mb-1">Notes</label>
              <textarea
                rows={2}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className="w-full rounded-xl border border-[#101C35]/15 p-3 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingUnit(null)}
                className="min-h-[42px] rounded-xl border border-[#101C35]/15 px-4 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[42px] rounded-xl bg-[#138A64] px-5 text-xs font-bold text-white cursor-pointer"
              >
                Save Unit
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Sample Vehicle Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1224]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleAddSample}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#101C35]/10 pb-3">
              <h3 className="font-bold text-base text-[#101C35] flex items-center gap-2">
                <ShieldCheck className="h-4.5 w-4.5 text-[#138A64]" />
                Add Sample Local Fleet Unit
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="h-9 w-9 flex items-center justify-center rounded-lg text-[#687386] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="text-xs font-bold text-[#687386] block mb-1">
                Vehicle Category
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as VehicleCategoryId)}
                className="h-11 w-full rounded-xl border border-[#101C35]/15 px-3 text-sm"
              >
                <option value="innova-crysta">Toyota Innova Crysta (7 Seats)</option>
                <option value="traveller-17">17-Seater Traveller (17 Seats)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#687386] block mb-1">
                Sample Unit Label
              </label>
              <input
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="e.g. Innova Crysta — Demo Backup Unit"
                className="h-11 w-full rounded-xl border border-[#101C35]/15 px-3 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#687386] block mb-1">Description</label>
              <input
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Ready for local demonstration"
                className="h-11 w-full rounded-xl border border-[#101C35]/15 px-3 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="min-h-[42px] rounded-xl border border-[#101C35]/15 px-4 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[42px] rounded-xl bg-[#138A64] px-5 text-xs font-bold text-white cursor-pointer"
              >
                Add to Fleet
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
