import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CarFront,
  CheckCircle2,
  Compass,
  MapPin,
  Ticket,
  User,
  Users,
} from 'lucide-react';
import { BookingModeHeader } from '../../components/booking/BookingModeHeader';
import { ResponsiveImage } from '../../components/common/ResponsiveImage';
import { useAppState } from '../../hooks/useAppState';
import { DESTINATION_HIGHLIGHTS, TOUR_PACKAGES } from '../../data/packages';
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
    if (destParam) {
      patch.destination = destParam;
      const key = destParam.toLowerCase().split(' ')[0];
      const match = departures.find(
        (d) =>
          d.status !== 'Cancelled (Demo)' &&
          d.status !== 'Departed (Demo)' &&
          d.destination.toLowerCase().includes(key)
      );
      if (match) patch.departureId = match.id;
    }
    if (modeParam === 'shared-departure' || modeParam === 'private-hire' || modeParam === 'enquiry-only') {
      patch.bookingMode = modeParam;
    }
    if (Object.keys(patch).length > 0) {
      updatePackageDraft(patch);
    }
  }, [pkgParam, destParam, modeParam, departures, updatePackageDraft]);

  const [error, setError] = useState<string | null>(null);

  const activePackage = useMemo(
    () => TOUR_PACKAGES.find((p) => p.id === packageDraft.packageId) || TOUR_PACKAGES[0],
    [packageDraft.packageId]
  );

  const activeDestinationHighlight = useMemo(
    () =>
      DESTINATION_HIGHLIGHTS.find(
        (d) => d.name.toLowerCase() === packageDraft.destination.toLowerCase()
      ) || DESTINATION_HIGHLIGHTS[0],
    [packageDraft.destination]
  );

  const matchingDepartures = useMemo(() => {
    const destKey = packageDraft.destination.toLowerCase().split(' ')[0];
    const open = departures.filter(
      (d) => d.status !== 'Cancelled (Demo)' && d.status !== 'Departed (Demo)'
    );
    const exactDest = open.filter((d) => d.destination.toLowerCase().includes(destKey));
    const pkgFallback = open.filter(
      (d) => !d.destination.toLowerCase().includes(destKey) && d.packageId === activePackage.id
    );
    return [...exactDest, ...pkgFallback];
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

  const handleSelectDestinationTile = (
    destName: string,
    pkgId: 'tirupati-sabarimala' | 'goa-araku'
  ) => {
    const targetPkg = TOUR_PACKAGES.find((p) => p.id === pkgId);
    const key = destName.toLowerCase().split(' ')[0];
    const match = departures.find(
      (d) =>
        d.status !== 'Cancelled (Demo)' &&
        d.status !== 'Departed (Demo)' &&
        d.destination.toLowerCase().includes(key)
    );
    updatePackageDraft({
      packageId: pkgId,
      destination: destName,
      vehicleCategoryId: targetPkg?.recommendedVehicleId || packageDraft.vehicleCategoryId,
      ...(match ? { departureId: match.id } : {}),
    });
  };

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
        setError('No scheduled departure is selected. Switch to Private Vehicle Quote or Enquiry.');
        return;
      }
      if (packageDraft.seats > selectedDepAvail.availableSeats) {
        setError(
          `Only ${selectedDepAvail.availableSeats} seat(s) remain on ${selectedDeparture.code}.`
        );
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
        title="Book a Destination Package"
        subtitle="Pick your destination directly, then choose scheduled coach seats or a private vehicle quote."
      />

      <div className="safe-container mt-6 sm:mt-8 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 rounded-2xl border border-[#101C35]/10 bg-white p-5 sm:p-8 shadow-xs space-y-6"
        >
          {/* 1. Direct Visual 4-Destination Selector */}
          <div>
            <span className="block text-xs font-semibold text-[#525D70] mb-2.5">
              1. Select destination
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DESTINATION_HIGHLIGHTS.map((dest) => {
                const pkg = TOUR_PACKAGES.find((p) => p.id === dest.packageId)!;
                const active =
                  packageDraft.destination.toLowerCase() === dest.name.toLowerCase();
                return (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => handleSelectDestinationTile(dest.name, dest.packageId)}
                    className={`rounded-2xl p-3 text-left flex items-center gap-3.5 transition-all cursor-pointer ${
                      active
                        ? 'ring-2 ring-[#138A64] bg-[#E9F5EF]/40 shadow-xs'
                        : 'border border-[#101C35]/10 bg-[#FAFAF7] hover:border-[#101C35]/25'
                    }`}
                  >
                    <div className="h-14 w-16 shrink-0 overflow-hidden rounded-xl">
                      <img
                        src={dest.image}
                        alt={dest.imageAlt}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="font-bold text-sm text-[#101C35] truncate">{dest.name}</p>
                        <span className="text-xs font-bold text-[#138A64] shrink-0">
                          From {formatINR(pkg.configuredAmount)}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#687386] truncate mt-0.5">{dest.region}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Travel Mode Selector */}
          <div>
            <span className="block text-xs font-semibold text-[#525D70] mb-2.5">
              2. How do you want to travel to {packageDraft.destination}?
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                {
                  id: 'shared-departure' as PackageBookingMode,
                  icon: Ticket,
                  title: 'Scheduled Group Seats',
                  sub: 'Join group coach per seat',
                },
                {
                  id: 'private-hire' as PackageBookingMode,
                  icon: CarFront,
                  title: 'Private Vehicle Quote',
                  sub: 'Exclusive Innova / Traveller',
                },
                {
                  id: 'enquiry-only' as PackageBookingMode,
                  icon: Compass,
                  title: 'Enquire Availability',
                  sub: 'Plan custom dates & stay',
                },
              ].map((m) => {
                const Icon = m.icon;
                const active = packageDraft.bookingMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => updatePackageDraft({ bookingMode: m.id })}
                    className={`rounded-2xl p-3.5 text-left cursor-pointer transition-all ${
                      active
                        ? 'bg-[#101C35] text-white shadow-xs'
                        : 'border border-[#101C35]/10 bg-[#FAFAF7] text-[#101C35] hover:border-[#101C35]/25'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 ${active ? 'text-[#D6AC60]' : 'text-[#138A64]'}`}
                    />
                    <p className="mt-2 text-xs font-bold">{m.title}</p>
                    <p
                      className={`mt-0.5 text-[11px] ${
                        active ? 'text-white/75' : 'text-[#687386]'
                      }`}
                    >
                      {m.sub}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3A. Shared Departure Picker */}
          {packageDraft.bookingMode === 'shared-departure' && (
            <div className="space-y-3">
              <span className="block text-xs font-semibold text-[#525D70]">
                3. Pick matching group departure
              </span>

              {matchingDepartures.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#101C35]/15 bg-[#FAFAF7] p-4 text-xs text-[#687386]">
                  <p>No scheduled coach departs directly for {packageDraft.destination} right now.</p>
                  <button
                    type="button"
                    onClick={() => updatePackageDraft({ bookingMode: 'enquiry-only' })}
                    className="mt-2 font-bold text-[#138A64] underline cursor-pointer"
                  >
                    Switch to Enquire Availability →
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    {matchingDepartures.map((dep) => {
                      const avail = getDepartureAvailability(dep.id);
                      const isSel = selectedDeparture?.id === dep.id;
                      return (
                        <button
                          key={dep.id}
                          type="button"
                          onClick={() => updatePackageDraft({ departureId: dep.id })}
                          className={`w-full rounded-xl p-3.5 text-left flex flex-wrap items-center justify-between gap-3 cursor-pointer transition-all ${
                            isSel
                              ? 'ring-2 ring-[#138A64] bg-[#E9F5EF]/30'
                              : 'border border-[#101C35]/10 bg-[#FAFAF7]'
                          }`}
                        >
                          <div>
                            <p className="text-xs font-bold text-[#101C35]">
                              {dep.origin} → {dep.destination} ({dep.code})
                            </p>
                            <p className="text-[11px] text-[#687386] mt-0.5">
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
                    <div className="rounded-xl border border-[#101C35]/12 px-4 py-3 flex items-center justify-between gap-3">
                      <label htmlFor="pkg-seats" className="text-xs font-semibold text-[#525D70]">
                        Seats to reserve ({selectedDepAvail.availableSeats} open)
                      </label>
                      <select
                        id="pkg-seats"
                        disabled={selectedDepAvail.availableSeats === 0}
                        value={Math.min(
                          Math.max(1, selectedDepAvail.availableSeats),
                          packageDraft.seats
                        )}
                        onChange={(e) => updatePackageDraft({ seats: Number(e.target.value) })}
                        className="text-sm font-bold text-[#101C35] bg-transparent focus:outline-none"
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

          {/* 3B. Private / Enquiry Clean Grouped Inputs */}
          {packageDraft.bookingMode !== 'shared-departure' && (
            <div className="space-y-3">
              <span className="block text-xs font-semibold text-[#525D70]">
                3. Travel details &amp; vehicle preference
              </span>

              <div className="rounded-2xl border border-[#101C35]/12 divide-y sm:divide-y-0 sm:divide-x divide-[#101C35]/10 grid grid-cols-1 sm:grid-cols-2 overflow-hidden">
                <div className="px-4 py-3">
                  <label htmlFor="pkg-pickup" className="block text-xs font-semibold text-[#525D70]">
                    Pickup city
                  </label>
                  <div className="mt-1 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#138A64] shrink-0" />
                    <input
                      id="pkg-pickup"
                      value={packageDraft.pickup}
                      onChange={(e) => updatePackageDraft({ pickup: e.target.value })}
                      className="w-full text-sm font-medium text-[#101C35] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="px-4 py-3">
                  <label htmlFor="pkg-veh" className="block text-xs font-semibold text-[#525D70]">
                    Preferred vehicle
                  </label>
                  <select
                    id="pkg-veh"
                    value={packageDraft.vehicleCategoryId}
                    onChange={(e) =>
                      updatePackageDraft({
                        vehicleCategoryId: e.target.value as 'innova-crysta' | 'traveller-17',
                      })
                    }
                    className="mt-1 w-full bg-transparent text-sm font-medium text-[#101C35] focus:outline-none"
                  >
                    {vehicleCategories.map((vc) => (
                      <option key={vc.id} value={vc.id}>
                        {vc.name} ({vc.seats} Seats)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="rounded-2xl border border-[#101C35]/12 divide-y sm:divide-y-0 sm:divide-x divide-[#101C35]/10 grid grid-cols-1 sm:grid-cols-3 overflow-hidden">
                <div className="px-4 py-3">
                  <label htmlFor="pkg-date" className="flex items-center gap-1.5 text-xs font-semibold text-[#525D70]">
                    <Calendar className="h-3.5 w-3.5 text-[#138A64]" />
                    <span>Start date</span>
                  </label>
                  <input
                    id="pkg-date"
                    type="date"
                    min={getTodayIsoDate(0)}
                    value={packageDraft.travelDate}
                    onChange={(e) => updatePackageDraft({ travelDate: e.target.value })}
                    className="mt-1 w-full text-sm font-medium text-[#101C35] focus:outline-none"
                  />
                </div>
                <div className="px-4 py-3">
                  <label htmlFor="pkg-ret" className="flex items-center gap-1.5 text-xs font-semibold text-[#525D70]">
                    <Calendar className="h-3.5 w-3.5 text-[#138A64]" />
                    <span>Return date</span>
                  </label>
                  <input
                    id="pkg-ret"
                    type="date"
                    min={packageDraft.travelDate}
                    value={packageDraft.returnDate}
                    onChange={(e) => updatePackageDraft({ returnDate: e.target.value })}
                    className="mt-1 w-full text-sm font-medium text-[#101C35] focus:outline-none"
                  />
                </div>
                <div className="px-4 py-3">
                  <label htmlFor="pkg-pax" className="flex items-center gap-1.5 text-xs font-semibold text-[#525D70]">
                    <Users className="h-3.5 w-3.5 text-[#138A64]" />
                    <span>Passengers</span>
                  </label>
                  <select
                    id="pkg-pax"
                    value={packageDraft.passengers}
                    onChange={(e) => updatePackageDraft({ passengers: Number(e.target.value) })}
                    className="mt-1 w-full bg-transparent text-sm font-medium text-[#101C35] focus:outline-none"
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

          {/* 4. Contact Fields */}
          <div className="space-y-3">
            <span className="block text-xs font-semibold text-[#525D70]">
              {packageDraft.bookingMode === 'shared-departure' ? '4.' : '4.'} Your contact details
            </span>

            <div className="rounded-2xl border border-[#101C35]/12 divide-y sm:divide-y-0 sm:divide-x divide-[#101C35]/10 grid grid-cols-1 sm:grid-cols-2 overflow-hidden">
              <div className="px-4 py-3">
                <label htmlFor="pkg-name" className="block text-xs font-semibold text-[#525D70]">
                  Full name *
                </label>
                <div className="mt-1 flex items-center gap-2">
                  <User className="h-4 w-4 text-[#687386] shrink-0" />
                  <input
                    id="pkg-name"
                    value={packageDraft.customerName}
                    onChange={(e) => updatePackageDraft({ customerName: e.target.value })}
                    placeholder="Full name"
                    className="w-full text-sm font-medium text-[#101C35] focus:outline-none"
                  />
                </div>
              </div>
              <div className="px-4 py-3">
                <label htmlFor="pkg-phone" className="block text-xs font-semibold text-[#525D70]">
                  Mobile number *
                </label>
                <input
                  id="pkg-phone"
                  type="tel"
                  value={packageDraft.customerPhone}
                  onChange={(e) => updatePackageDraft({ customerPhone: e.target.value })}
                  placeholder="10-digit mobile number"
                  className="mt-1 w-full text-sm font-medium text-[#101C35] focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#101C35]/12 px-4 py-3">
              <label htmlFor="pkg-notes" className="block text-xs font-semibold text-[#525D70]">
                Itinerary notes (optional)
              </label>
              <input
                id="pkg-notes"
                type="text"
                value={packageDraft.specialInstructions}
                onChange={(e) => updatePackageDraft({ specialInstructions: e.target.value })}
                placeholder="Preferred dates, pickup point, or darshan/sightseeing questions"
                className="mt-1 w-full text-sm text-[#101C35] focus:outline-none"
              />
            </div>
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
            className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#138A64] px-7 text-sm font-bold text-white hover:bg-[#0E6F50] cursor-pointer shadow-sm"
          >
            <CheckCircle2 className="h-4.5 w-4.5" />
            <span>
              {packageDraft.bookingMode === 'shared-departure'
                ? 'Confirm Group Seat Reservation (Demo)'
                : 'Submit Package Request'}
            </span>
          </button>
        </form>

        {/* Visual Editorial Destination Card */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-[#101C35]/12 bg-white overflow-hidden shadow-sm">
            <div className="relative">
              <ResponsiveImage
                src={activeDestinationHighlight.image}
                alt={activeDestinationHighlight.imageAlt}
                aspectClassName="aspect-[16/10]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101C35]/85 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 text-white">
                <span className="text-[11px] font-semibold text-[#D6AC60] uppercase tracking-wider">
                  {activeDestinationHighlight.region}
                </span>
                <h3 className="font-editorial text-2xl">{packageDraft.destination}</h3>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-xs text-[#687386] leading-relaxed">
                {activeDestinationHighlight.overview}
              </p>

              <div className="rounded-xl bg-[#F4F6F9] p-4 space-y-1">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-semibold text-[#525D70]">
                    {activePackage.pricingBasis}
                  </span>
                  <span className="text-2xl font-extrabold text-[#101C35]">
                    {formatINR(activePackage.configuredAmount)}
                  </span>
                </div>
                <p className="text-[11px] text-[#687386] leading-relaxed pt-1">
                  {activePackage.priceBasisNote}
                </p>
              </div>

              {packageDraft.bookingMode === 'shared-departure' && selectedDeparture && (
                <div className="rounded-xl border border-[#138A64]/25 bg-[#E9F5EF]/60 p-3.5 text-xs space-y-1">
                  <div className="flex items-baseline justify-between">
                    <span className="font-semibold text-[#0E6F50]">Selected group coach</span>
                    <span className="text-lg font-extrabold text-[#101C35]">
                      {formatINR(packageDraft.seats * selectedDeparture.farePerSeat)}
                    </span>
                  </div>
                  <p className="text-[#0E6F50]">
                    {packageDraft.seats} seat(s) × {formatINR(selectedDeparture.farePerSeat)} (
                    {selectedDeparture.code})
                  </p>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
