import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CarFront,
  CheckCircle2,
  Compass,
  Info,
  MapPin,
  Ticket,
  User,
} from 'lucide-react';
import { BookingModeHeader } from '../../components/booking/BookingModeHeader';
import { useAppState } from '../../hooks/useAppState';
import { TOUR_PACKAGES } from '../../data/packages';
import type { PackageBookingMode } from '../../types';
import { formatDisplayDate, formatDisplayTime, formatINR, getTodayIsoDate } from '../../utils/formatters';

export const BookPackagePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const {
    departures,
    vehicleCategories,
    packageDraft,
    updatePackageDraft,
    getDepartureAvailability,
    submitPackageRequest,
  } = useAppState();

  const pkgParam = searchParams.get('package') as 'tirupati-sabarimala' | 'goa-araku' | null;
  const destParam = searchParams.get('dest');
  const modeParam = searchParams.get('mode') as PackageBookingMode | null;

  React.useEffect(() => {
    const patch: Partial<typeof packageDraft> = {};
    if (pkgParam === 'tirupati-sabarimala' || pkgParam === 'goa-araku') patch.packageId = pkgParam;
    if (destParam) patch.destination = destParam;
    if (modeParam === 'shared-departure' || modeParam === 'private-hire' || modeParam === 'enquiry-only') {
      patch.bookingMode = modeParam;
    }
    if (Object.keys(patch).length > 0) {
      updatePackageDraft(patch);
    }
  }, [pkgParam, destParam, modeParam, updatePackageDraft]);

  const [error, setError] = useState<string | null>(null);

  const activePackage = useMemo(
    () => TOUR_PACKAGES.find((p) => p.id === packageDraft.packageId) || TOUR_PACKAGES[0],
    [packageDraft.packageId]
  );

  const matchingDepartures = useMemo(() => {
    const destKey = packageDraft.destination.toLowerCase().split(' ')[0];
    return departures.filter(
      (d) =>
        d.status !== 'Cancelled (Demo)' &&
        d.status !== 'Departed (Demo)' &&
        (d.destination.toLowerCase().includes(destKey) || d.packageId === activePackage.id)
    );
  }, [departures, packageDraft.destination, activePackage.id]);

  const selectedDeparture = useMemo(
    () =>
      matchingDepartures.find((d) => d.id === packageDraft.departureId) ||
      matchingDepartures[0],
    [matchingDepartures, packageDraft.departureId]
  );

  const selectedDepAvail = selectedDeparture
    ? getDepartureAvailability(selectedDeparture.id)
    : { capacity: 0, reservedSeats: 0, availableSeats: 0 };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!packageDraft.customerName.trim() || packageDraft.customerName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (packageDraft.customerPhone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (packageDraft.bookingMode === 'shared-departure') {
      if (!selectedDeparture) {
        setError('No scheduled departure is selected. Switch to Private Hire or Enquiry mode.');
        return;
      }
      if (packageDraft.seats > selectedDepAvail.availableSeats) {
        setError(`Only ${selectedDepAvail.availableSeats} seat(s) remain on ${selectedDeparture.code}.`);
        return;
      }
    }

    setError(null);
    const res = submitPackageRequest({
      departureId:
        packageDraft.bookingMode === 'shared-departure' && selectedDeparture
          ? selectedDeparture.id
          : '',
    });
    if (!res.ok || !res.booking) {
      setError(res.error || 'Could not submit package request.');
      return;
    }
    navigate(`/booking/confirmation?ref=${encodeURIComponent(res.booking.reference)}`);
  };

  return (
    <div className="bg-[#FAFAF7] min-h-screen pb-24">
      <BookingModeHeader
        activeMode="package"
        title="Customize Your Package Journey"
        subtitle="Select an individual destination, then choose between scheduled group seats or an exclusive private vehicle quote."
      />

      <div className="safe-container mt-6 sm:mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 rounded-2xl border border-[#101C35]/12 bg-white p-6 sm:p-8 shadow-xs space-y-6"
        >
          {/* 1. Package & Specific Destination */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="pkg-select"
                className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
              >
                Package Category
              </label>
              <select
                id="pkg-select"
                value={packageDraft.packageId}
                onChange={(e) => {
                  const nextId = e.target.value as 'tirupati-sabarimala' | 'goa-araku';
                  const nextPkg = TOUR_PACKAGES.find((p) => p.id === nextId)!;
                  updatePackageDraft({
                    packageId: nextId,
                    destination: nextPkg.destinations[0],
                    vehicleCategoryId: nextPkg.recommendedVehicleId,
                  });
                }}
                className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-3.5 text-sm font-semibold"
              >
                {TOUR_PACKAGES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({formatINR(p.configuredAmount)} {p.pricingBasis})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5">
                Individual Destination
              </span>
              <div className="flex gap-2">
                {activePackage.destinations.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => updatePackageDraft({ destination: d })}
                    className={`flex-1 min-h-[48px] rounded-xl border text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                      packageDraft.destination === d
                        ? 'border-[#138A64] bg-[#138A64] text-white'
                        : 'border-[#101C35]/15 bg-[#FAFAF7] text-[#101C35]'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 2. Booking Mode */}
          <div>
            <span className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-2">
              How Do You Want to Travel to {packageDraft.destination}?
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  id: 'shared-departure' as PackageBookingMode,
                  icon: Ticket,
                  title: 'Scheduled Group Seats',
                  sub: 'Join listed group departure & pay per seat',
                },
                {
                  id: 'private-hire' as PackageBookingMode,
                  icon: CarFront,
                  title: 'Private Vehicle Quote',
                  sub: 'Exclusive Innova or Traveller quotation',
                },
                {
                  id: 'enquiry-only' as PackageBookingMode,
                  icon: Compass,
                  title: 'Enquire Availability',
                  sub: 'Confirm dates & pricing basis with desk',
                },
              ].map((m) => {
                const Icon = m.icon;
                const active = packageDraft.bookingMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => updatePackageDraft({ bookingMode: m.id })}
                    className={`rounded-xl border-2 p-4 text-left cursor-pointer transition-all ${
                      active
                        ? 'border-[#138A64] bg-[#E9F5EF]/60'
                        : 'border-[#101C35]/12 bg-[#FAFAF7] hover:border-[#101C35]/30'
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5 text-[#138A64]" />
                    <p className="mt-2 text-xs sm:text-sm font-bold text-[#101C35]">{m.title}</p>
                    <p className="mt-1 text-[11px] text-[#687386]">{m.sub}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3A. Mode: Scheduled Group Departure */}
          {packageDraft.bookingMode === 'shared-departure' && (
            <div className="rounded-xl border border-[#101C35]/12 bg-[#FAFAF7] p-4 sm:p-5 space-y-4">
              <h2 className="text-sm font-bold text-[#101C35]">
                Available Group Departures for {packageDraft.destination} (Demo)
              </h2>

              {matchingDepartures.length === 0 ? (
                <div className="text-xs text-[#687386] space-y-2">
                  <p>No scheduled group departures currently listed for {packageDraft.destination}.</p>
                  <button
                    type="button"
                    onClick={() => updatePackageDraft({ bookingMode: 'enquiry-only' })}
                    className="font-bold text-[#138A64] underline cursor-pointer"
                  >
                    Switch to Request Availability / Enquiry →
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-2.5">
                    {matchingDepartures.map((dep) => {
                      const avail = getDepartureAvailability(dep.id);
                      const isSel = selectedDeparture?.id === dep.id;
                      return (
                        <button
                          key={dep.id}
                          type="button"
                          onClick={() => updatePackageDraft({ departureId: dep.id })}
                          className={`w-full rounded-xl border p-3.5 text-left flex flex-wrap items-center justify-between gap-3 cursor-pointer ${
                            isSel
                              ? 'border-[#138A64] bg-white shadow-2xs'
                              : 'border-[#101C35]/12 bg-white/60'
                          }`}
                        >
                          <div>
                            <p className="text-xs font-bold text-[#101C35]">
                              {dep.origin} → {dep.destination} ({dep.code})
                            </p>
                            <p className="text-[11px] text-[#687386]">
                              {formatDisplayDate(dep.departureDate)} at{' '}
                              {formatDisplayTime(dep.departureTime)} • {avail.availableSeats} of{' '}
                              {dep.capacity} seats left
                            </p>
                          </div>
                          <span className="text-sm font-extrabold text-[#138A64]">
                            {formatINR(dep.farePerSeat)}/seat
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {selectedDeparture && (
                    <div>
                      <label
                        htmlFor="pkg-seats"
                        className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                      >
                        Number of Seats ({selectedDepAvail.availableSeats} Available)
                      </label>
                      <select
                        id="pkg-seats"
                        disabled={selectedDepAvail.availableSeats === 0}
                        value={Math.min(Math.max(1, selectedDepAvail.availableSeats), packageDraft.seats)}
                        onChange={(e) => updatePackageDraft({ seats: Number(e.target.value) })}
                        className="h-11 w-full sm:w-64 rounded-xl border border-[#101C35]/15 bg-white px-3 text-sm font-bold"
                      >
                        {Array.from(
                          { length: Math.max(1, selectedDepAvail.availableSeats) },
                          (_, i) => i + 1
                        ).map((n) => (
                          <option key={n} value={n}>
                            {n} Seat(s) — {formatINR(n * selectedDeparture.farePerSeat)}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* 3B. Mode: Private Hire or Enquiry */}
          {packageDraft.bookingMode !== 'shared-departure' && (
            <div className="rounded-xl border border-[#101C35]/12 bg-[#FAFAF7] p-4 sm:p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="pkg-pickup"
                    className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1"
                  >
                    Pickup City
                  </label>
                  <div className="relative">
                    <MapPin className="h-4 w-4 text-[#138A64] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="pkg-pickup"
                      value={packageDraft.pickup}
                      onChange={(e) => updatePackageDraft({ pickup: e.target.value })}
                      className="h-11 w-full rounded-xl border border-[#101C35]/15 bg-white pl-9 pr-3 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="pkg-veh"
                    className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1"
                  >
                    Preferred Vehicle Category
                  </label>
                  <select
                    id="pkg-veh"
                    value={packageDraft.vehicleCategoryId}
                    onChange={(e) =>
                      updatePackageDraft({
                        vehicleCategoryId: e.target.value as 'innova-crysta' | 'traveller-17',
                      })
                    }
                    className="h-11 w-full rounded-xl border border-[#101C35]/15 bg-white px-3 text-sm"
                  >
                    {vehicleCategories.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} ({v.seats} Seats)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="pkg-date"
                    className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1"
                  >
                    Preferred Date
                  </label>
                  <div className="relative">
                    <Calendar className="h-4 w-4 text-[#687386] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="pkg-date"
                      type="date"
                      min={getTodayIsoDate(0)}
                      value={packageDraft.travelDate}
                      onChange={(e) => updatePackageDraft({ travelDate: e.target.value })}
                      className="h-11 w-full rounded-xl border border-[#101C35]/15 bg-white pl-9 pr-3 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="pkg-return"
                    className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1"
                  >
                    Return Date
                  </label>
                  <input
                    id="pkg-return"
                    type="date"
                    min={packageDraft.travelDate || getTodayIsoDate(0)}
                    value={packageDraft.returnDate}
                    onChange={(e) => updatePackageDraft({ returnDate: e.target.value })}
                    className="h-11 w-full rounded-xl border border-[#101C35]/15 bg-white px-3 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pkg-pax"
                    className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1"
                  >
                    Passengers
                  </label>
                  <select
                    id="pkg-pax"
                    value={packageDraft.passengers}
                    onChange={(e) => updatePackageDraft({ passengers: Number(e.target.value) })}
                    className="h-11 w-full rounded-xl border border-[#101C35]/15 bg-white px-3 text-sm"
                  >
                    {Array.from({ length: 17 }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n} Passenger(s)
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* 4. Customer Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="pkg-name"
                className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
              >
                Full Name *
              </label>
              <div className="relative">
                <User className="h-4 w-4 text-[#687386] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="pkg-name"
                  value={packageDraft.customerName}
                  onChange={(e) => updatePackageDraft({ customerName: e.target.value })}
                  placeholder="Full name"
                  className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] pl-9 pr-3 text-sm"
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="pkg-phone"
                className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
              >
                Mobile Number *
              </label>
              <input
                id="pkg-phone"
                type="tel"
                value={packageDraft.customerPhone}
                onChange={(e) => updatePackageDraft({ customerPhone: e.target.value })}
                placeholder="10-digit mobile number"
                className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-3.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="pkg-notes"
              className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
            >
              Notes / Itinerary Requests (Optional)
            </label>
            <textarea
              id="pkg-notes"
              rows={2}
              value={packageDraft.specialInstructions}
              onChange={(e) => updatePackageDraft({ specialInstructions: e.target.value })}
              placeholder="Preferred dates, pickup location, or group requirements..."
              className="w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] p-3 text-sm"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#138A64] px-7 text-sm font-bold text-white hover:bg-[#0E6F50] cursor-pointer"
          >
            <CheckCircle2 className="h-4.5 w-4.5" />
            <span>
              {packageDraft.bookingMode === 'shared-departure'
                ? 'Confirm Group Seat Reservation (Demo)'
                : 'Submit Package Request'}
            </span>
          </button>
        </form>

        {/* Right Package Pricing Basis Panel */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="rounded-2xl bg-[#101C35] text-white p-6 shadow-xl space-y-4">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D6AC60]">
              Package Summary
            </span>
            <div>
              <h3 className="font-editorial text-2xl">{packageDraft.destination}</h3>
              <p className="text-xs text-white/70 mt-0.5">{activePackage.title} Category</p>
            </div>

            <div className="rounded-xl bg-[#18294A] p-4 border border-white/10">
              <span className="text-[11px] text-white/65 block">{activePackage.pricingBasis}</span>
              <span className="text-2xl font-extrabold text-[#E9F5EF]">
                {formatINR(activePackage.configuredAmount)}
              </span>
              <p className="mt-2 text-[11px] text-white/75 leading-relaxed">
                {activePackage.priceBasisNote}
              </p>
            </div>

            {packageDraft.bookingMode === 'shared-departure' && selectedDeparture && (
              <div className="rounded-xl bg-[#0A1224]/70 p-4 border border-white/10 text-xs space-y-1.5">
                <span className="text-white/65 block">Selected Group Departure Total</span>
                <span className="text-2xl font-extrabold text-white block">
                  {formatINR(packageDraft.seats * selectedDeparture.farePerSeat)}
                </span>
                <span className="text-[#E9F5EF] block">
                  {packageDraft.seats} seat(s) × {formatINR(selectedDeparture.farePerSeat)} (
                  {selectedDeparture.code})
                </span>
              </div>
            )}

            <p className="text-[11px] text-white/65 flex items-start gap-1.5">
              <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#D6AC60]" />
              <span>
                We never multiply unconfirmed package starting prices by passenger counts or assume
                hotel/meal inclusions.
              </span>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
