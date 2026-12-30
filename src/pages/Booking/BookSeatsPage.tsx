import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CarFront,
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  ShieldAlert,
  User,
} from 'lucide-react';
import { BookingModeHeader } from '../../components/booking/BookingModeHeader';
import { useAppState } from '../../hooks/useAppState';
import { formatDisplayDate, formatDisplayTime, formatINR } from '../../utils/formatters';

export const BookSeatsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const depParam = searchParams.get('departure');
  const navigate = useNavigate();

  const {
    departures,
    vehicleCategories,
    sharedSeatDraft,
    updateSharedSeatDraft,
    getDepartureAvailability,
    submitSharedSeatBooking,
  } = useAppState();

  const [originFilter, setOriginFilter] = useState<string>('all');
  const [destFilter, setDestFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [selectedDepartureId, setSelectedDepartureId] = useState<string>(
    depParam || sharedSeatDraft.departureId || departures[0]?.id || ''
  );
  const [seatCount, setSeatCount] = useState<number>(Math.max(1, sharedSeatDraft.seats || 2));
  const [step, setStep] = useState<1 | 2>(1);
  const [error, setError] = useState<string | null>(null);

  const uniqueOrigins = useMemo(
    () => Array.from(new Set(departures.map((d) => d.origin))),
    [departures]
  );
  const uniqueDestinations = useMemo(
    () => Array.from(new Set(departures.map((d) => d.destination))),
    [departures]
  );

  const filteredDepartures = useMemo(() => {
    return departures.filter((d) => {
      if (d.status === 'Cancelled (Demo)' || d.status === 'Departed (Demo)') return false;
      if (originFilter !== 'all' && d.origin !== originFilter) return false;
      if (destFilter !== 'all' && d.destination !== destFilter) return false;
      if (dateFilter && d.departureDate !== dateFilter) return false;
      return true;
    });
  }, [departures, originFilter, destFilter, dateFilter]);

  const activeDeparture = useMemo(
    () =>
      departures.find((d) => d.id === selectedDepartureId) ||
      filteredDepartures[0] ||
      departures[0],
    [departures, selectedDepartureId, filteredDepartures]
  );

  const activeAvail = activeDeparture
    ? getDepartureAvailability(activeDeparture.id)
    : { capacity: 0, reservedSeats: 0, availableSeats: 0 };

  const clampedSeats = Math.max(
    1,
    Math.min(Math.max(1, activeAvail.availableSeats), seatCount)
  );
  const seatTotal = activeDeparture ? clampedSeats * activeDeparture.farePerSeat : 0;

  const handleSelectDeparture = (depId: string) => {
    setSelectedDepartureId(depId);
    const avail = getDepartureAvailability(depId);
    if (seatCount > avail.availableSeats && avail.availableSeats > 0) {
      setSeatCount(avail.availableSeats);
    }
    setError(null);
  };

  const handleProceedPassengerStep = () => {
    if (!activeDeparture) {
      setError('Please select a scheduled departure.');
      return;
    }
    if (activeAvail.availableSeats <= 0) {
      setError('This departure currently has no open seats. Please choose another departure.');
      return;
    }
    if (clampedSeats > activeAvail.availableSeats) {
      setError(`Only ${activeAvail.availableSeats} seat(s) remain on this departure.`);
      return;
    }
    setError(null);
    setStep(2);
  };

  const handleSubmitSeatReservation = () => {
    if (!activeDeparture) return;
    if (!sharedSeatDraft.customerName.trim() || sharedSeatDraft.customerName.trim().length < 2) {
      setError('Please enter the primary passenger name.');
      return;
    }
    const digits = sharedSeatDraft.customerPhone.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (
      sharedSeatDraft.customerEmail.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sharedSeatDraft.customerEmail.trim())
    ) {
      setError('Please enter a valid email address or leave blank.');
      return;
    }

    const res = submitSharedSeatBooking({
      origin: activeDeparture.origin,
      destination: activeDeparture.destination,
      travelDate: activeDeparture.departureDate,
      departureId: activeDeparture.id,
      seats: clampedSeats,
    });
    if (!res.ok || !res.booking) {
      setError(res.error || 'Could not complete shared-seat reservation.');
      return;
    }
    navigate(`/booking/confirmation?ref=${encodeURIComponent(res.booking.reference)}`);
  };

  return (
    <div className="bg-[#FAFAF7] min-h-screen pb-24">
      <BookingModeHeader
        activeMode="seats"
        title="Book Shared Coach Seats"
        subtitle="Pick a scheduled departure and pay strictly per passenger seat. All schedules shown are editable demo inventory."
      />

      <div className="safe-container mt-6 sm:mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-8 space-y-5 min-w-0">
          {/* Calm 2-Step Inline Progress Indicator */}
          <div className="flex items-center gap-2 text-xs font-bold">
            <button
              type="button"
              onClick={() => setStep(1)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 cursor-pointer transition-colors ${
                step === 1
                  ? 'bg-[#138A64] text-white'
                  : 'bg-white border border-[#101C35]/15 text-[#101C35]'
              }`}
            >
              <span>1. Departure &amp; Seats</span>
            </button>
            <span className="text-[#687386]">→</span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 ${
                step === 2
                  ? 'bg-[#138A64] text-white'
                  : 'bg-white border border-[#101C35]/10 text-[#687386]'
              }`}
            >
              <span>2. Passenger Info &amp; Confirm</span>
            </span>
          </div>

          {step === 1 && (
            <>
              {/* Simple Single-Row Filter Strip */}
              <div className="rounded-2xl border border-[#101C35]/12 bg-white p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="seat-origin"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#687386] mb-1"
                  >
                    Origin
                  </label>
                  <select
                    id="seat-origin"
                    value={originFilter}
                    onChange={(e) => setOriginFilter(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-xs font-semibold text-[#101C35]"
                  >
                    <option value="all">All Origins</option>
                    {uniqueOrigins.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="seat-dest"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#687386] mb-1"
                  >
                    Destination
                  </label>
                  <select
                    id="seat-dest"
                    value={destFilter}
                    onChange={(e) => setDestFilter(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-xs font-semibold text-[#101C35]"
                  >
                    <option value="all">All Destinations</option>
                    {uniqueDestinations.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="seat-date"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#687386] mb-1"
                  >
                    Date (Optional)
                  </label>
                  <input
                    id="seat-date"
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-xs font-semibold text-[#101C35]"
                  />
                </div>
              </div>

              {/* Clean Departure Cards */}
              {filteredDepartures.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#101C35]/20 bg-white p-8 text-center">
                  <p className="font-bold text-[#101C35]">No sample departures match your filter</p>
                  <p className="mt-1 text-xs text-[#687386]">
                    Clear filters or book an exclusive private vehicle for custom dates.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setOriginFilter('all');
                        setDestFilter('all');
                        setDateFilter('');
                      }}
                      className="min-h-[42px] rounded-xl bg-[#101C35] px-4 text-xs font-bold text-white cursor-pointer"
                    >
                      Show All Departures
                    </button>
                    <Link
                      to="/book/private"
                      className="inline-flex min-h-[42px] items-center rounded-xl border border-[#138A64] px-4 text-xs font-bold text-[#0E6F50]"
                    >
                      Hire Private Vehicle
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredDepartures.map((dep) => {
                    const stats = getDepartureAvailability(dep.id);
                    const veh = vehicleCategories.find((v) => v.id === dep.vehicleCategoryId);
                    const selected = activeDeparture?.id === dep.id;

                    return (
                      <div
                        key={dep.id}
                        onClick={() => handleSelectDeparture(dep.id)}
                        className={`rounded-2xl border bg-white p-4 sm:p-5 transition-all cursor-pointer ${
                          selected
                            ? 'border-[#138A64] ring-2 ring-[#138A64]/15 shadow-sm'
                            : 'border-[#101C35]/12 hover:border-[#101C35]/30'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-mono font-bold text-[#687386]">{dep.code}</span>
                              <span className="text-[#687386]">•</span>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                  stats.availableSeats === 0
                                    ? 'bg-red-100 text-red-700'
                                    : stats.availableSeats <= 6
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-[#E9F5EF] text-[#0E6F50]'
                                }`}
                              >
                                {stats.availableSeats} of {dep.capacity} Seats Available
                              </span>
                            </div>
                            <h2 className="mt-1.5 font-editorial text-xl sm:text-2xl text-[#101C35]">
                              {dep.origin} → {dep.destination}
                            </h2>
                          </div>

                          <div className="text-left sm:text-right">
                            <span className="text-[11px] font-semibold text-[#687386] block">
                              Per Seat (Demo)
                            </span>
                            <span className="text-2xl font-extrabold text-[#138A64]">
                              {formatINR(dep.farePerSeat)}
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-[#687386]">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#101C35]">
                            <Calendar className="h-3.5 w-3.5 text-[#138A64]" />
                            {formatDisplayDate(dep.departureDate)} •{' '}
                            {formatDisplayTime(dep.departureTime)}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <CarFront className="h-3.5 w-3.5 text-[#101C35]" />
                            {veh?.shortName || veh?.name} ({stats.reservedSeats} reserved)
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-[#D6AC60]" />
                            {dep.pickupPoint}
                          </span>
                        </div>

                        {selected && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="mt-4 pt-4 border-t border-[#101C35]/10 flex flex-wrap items-center justify-between gap-4"
                          >
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="text-xs font-bold text-[#101C35]">Seats:</span>
                              <div className="inline-flex items-center rounded-xl border border-[#138A64]/40 bg-[#E9F5EF]/50 p-0.5">
                                <button
                                  type="button"
                                  aria-label="Decrease seats"
                                  disabled={clampedSeats <= 1 || stats.availableSeats === 0}
                                  onClick={() => setSeatCount((c) => Math.max(1, c - 1))}
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#0E6F50] hover:bg-white disabled:opacity-40 cursor-pointer"
                                >
                                  <Minus className="h-4 w-4" />
                                </button>
                                <select
                                  id={`seat-count-${dep.id}`}
                                  aria-label="Select number of seats"
                                  disabled={stats.availableSeats === 0}
                                  value={clampedSeats}
                                  onChange={(e) => setSeatCount(Number(e.target.value))}
                                  className="h-9 bg-transparent px-2 text-sm font-extrabold text-[#0E6F50] focus:outline-none"
                                >
                                  {stats.availableSeats === 0 ? (
                                    <option value={0}>0</option>
                                  ) : (
                                    Array.from({ length: stats.availableSeats }, (_, i) => i + 1).map(
                                      (n) => (
                                        <option key={n} value={n}>
                                          {n} {n === 1 ? 'Seat' : 'Seats'} ({formatINR(n * dep.farePerSeat)})
                                        </option>
                                      )
                                    )
                                  )}
                                </select>
                                <button
                                  type="button"
                                  aria-label="Increase seats"
                                  disabled={
                                    clampedSeats >= stats.availableSeats ||
                                    stats.availableSeats === 0
                                  }
                                  onClick={() =>
                                    setSeatCount((c) => Math.min(stats.availableSeats, c + 1))
                                  }
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#0E6F50] hover:bg-white disabled:opacity-40 cursor-pointer"
                                >
                                  <Plus className="h-4 w-4" />
                                </button>
                              </div>
                            </div>

                            <button
                              type="button"
                              disabled={stats.availableSeats === 0}
                              onClick={handleProceedPassengerStep}
                              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#138A64] px-6 text-sm font-bold text-white hover:bg-[#0E6F50] disabled:opacity-45 cursor-pointer"
                            >
                              <span>Continue with {clampedSeats} Seat(s)</span>
                              <ArrowRight className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </>
          )}

          {/* STEP 2: PASSENGER DETAILS & INSTANT CONFIRMATION */}
          {step === 2 && activeDeparture && (
            <div className="rounded-2xl border border-[#101C35]/12 bg-white p-5 sm:p-8 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FAFAF7] border border-[#101C35]/10 px-4 py-3">
                <div>
                  <span className="text-[11px] font-mono font-bold text-[#138A64]">
                    {activeDeparture.code} • {clampedSeats} Seat(s) Selected
                  </span>
                  <p className="text-sm font-bold text-[#101C35]">
                    {activeDeparture.origin} → {activeDeparture.destination} •{' '}
                    {formatDisplayDate(activeDeparture.departureDate)} (
                    {formatDisplayTime(activeDeparture.departureTime)})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-bold text-[#138A64] hover:underline cursor-pointer"
                >
                  ← Change Departure / Seats
                </button>
              </div>

              <div>
                <h2 className="font-editorial text-2xl text-[#101C35]">
                  Passenger Details &amp; Confirmation
                </h2>
                <p className="mt-1 text-xs text-[#687386]">
                  Reserving <strong>{clampedSeats} seat(s)</strong> for a total of{' '}
                  <strong>{formatINR(seatTotal)}</strong>.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="seat-name"
                    className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                  >
                    Primary Passenger Name *
                  </label>
                  <div className="relative">
                    <User className="h-4 w-4 text-[#687386] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="seat-name"
                      type="text"
                      value={sharedSeatDraft.customerName}
                      onChange={(e) => updateSharedSeatDraft({ customerName: e.target.value })}
                      placeholder="Full name"
                      className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] pl-10 pr-4 text-sm focus:border-[#138A64] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="seat-phone"
                    className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                  >
                    Mobile Number *
                  </label>
                  <input
                    id="seat-phone"
                    type="tel"
                    value={sharedSeatDraft.customerPhone}
                    onChange={(e) => updateSharedSeatDraft({ customerPhone: e.target.value })}
                    placeholder="10-digit mobile number"
                    className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-4 text-sm focus:border-[#138A64] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="seat-email"
                    className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                  >
                    Email Address (Optional)
                  </label>
                  <input
                    id="seat-email"
                    type="email"
                    value={sharedSeatDraft.customerEmail}
                    onChange={(e) => updateSharedSeatDraft({ customerEmail: e.target.value })}
                    placeholder="guest@example.com"
                    className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-4 text-sm focus:border-[#138A64] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="seat-notes"
                    className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                  >
                    Boarding Landmark / Notes (Optional)
                  </label>
                  <input
                    id="seat-notes"
                    type="text"
                    value={sharedSeatDraft.specialInstructions}
                    onChange={(e) =>
                      updateSharedSeatDraft({ specialInstructions: e.target.value })
                    }
                    placeholder="Preferred boarding point..."
                    className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-4 text-sm focus:border-[#138A64] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl border border-[#138A64]/25 bg-[#E9F5EF] p-3.5 text-xs text-[#0E6F50]">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Frontend Demo Reservation:</strong> No real payment runs here. Confirming
                  immediately reserves {clampedSeats} demo seat(s) on {activeDeparture.code} inside
                  Admin → Departures &amp; Seats.
                </span>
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

              <div className="flex flex-col-reverse sm:flex-row justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="min-h-[46px] rounded-xl border border-[#101C35]/15 px-5 text-sm font-semibold cursor-pointer"
                >
                  ← Change Seats
                </button>
                <button
                  type="button"
                  onClick={handleSubmitSeatReservation}
                  className="inline-flex min-h-[48px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl bg-[#138A64] px-7 text-sm font-bold text-white hover:bg-[#0E6F50] cursor-pointer"
                >
                  <CheckCircle2 className="h-4.5 w-4.5" />
                  <span>Confirm Demo Seat Reservation ({formatINR(seatTotal)})</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Live Shared-Seat Summary Panel */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="rounded-2xl bg-[#101C35] text-white p-6 shadow-xl space-y-4">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D6AC60]">
              Shared-Seat Summary
            </span>
            {activeDeparture ? (
              <>
                <div>
                  <h3 className="font-editorial text-2xl text-white">
                    {activeDeparture.origin} → {activeDeparture.destination}
                  </h3>
                  <p className="text-xs text-white/70 mt-1">
                    {activeDeparture.code} • {formatDisplayDate(activeDeparture.departureDate)} at{' '}
                    {formatDisplayTime(activeDeparture.departureTime)}
                  </p>
                </div>

                <div className="rounded-xl bg-[#18294A] p-4 text-xs space-y-2 border border-white/10">
                  <div className="flex justify-between">
                    <span className="text-white/70">Coach Capacity</span>
                    <span className="font-bold">{activeDeparture.capacity} Seats</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/70">Open Inventory</span>
                    <span className="font-bold text-[#E9F5EF]">
                      {activeAvail.availableSeats} Seats
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/70">Your Seats</span>
                    <span className="font-bold text-[#D6AC60]">{clampedSeats} Seat(s)</span>
                  </div>
                </div>

                <div className="rounded-xl border border-[#138A64]/40 bg-[#138A64]/15 p-4">
                  <span className="text-xs text-white/75 block">
                    {clampedSeats} seat(s) × {formatINR(activeDeparture.farePerSeat)}
                  </span>
                  <span className="mt-0.5 text-3xl font-extrabold text-white block">
                    {formatINR(seatTotal)}
                  </span>
                </div>

                <p className="text-[11px] text-white/65 leading-relaxed">
                  Shared seats share a scheduled departure coach without reserving an exclusive
                  private vehicle.
                </p>
              </>
            ) : (
              <p className="text-xs text-white/70">Select a scheduled departure to preview fare.</p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
