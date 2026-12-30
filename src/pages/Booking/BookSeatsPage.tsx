import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CarFront,
  CheckCircle2,
  Clock,
  MapPin,
  Minus,
  Plus,
  Search,
  User,
} from 'lucide-react';
import { BookingModeHeader } from '../../components/booking/BookingModeHeader';
import { ResponsiveImage } from '../../components/common/ResponsiveImage';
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

  const activeCategory = activeDeparture
    ? vehicleCategories.find((v) => v.id === activeDeparture.vehicleCategoryId)
    : vehicleCategories[1];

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
      setError('Please select a departure first.');
      return;
    }
    if (activeAvail.availableSeats <= 0) {
      setError('No seats remain on this departure. Please choose another schedule.');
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
      setError(res.error || 'Could not complete seat reservation.');
      return;
    }
    navigate(`/booking/confirmation?ref=${encodeURIComponent(res.booking.reference)}`);
  };

  return (
    <div className="bg-[#FAFAF7] min-h-screen pb-24">
      <BookingModeHeader
        activeMode="seats"
        title="Book Shared Coach Seats"
        subtitle="Reserve individual seats on scheduled regional journeys at transparent per-seat fares."
      />

      <div className="safe-container mt-6 sm:mt-8 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
        <div className="lg:col-span-8 space-y-5 min-w-0">
          {/* Stepper Pill */}
          <div className="flex items-center gap-2 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setStep(1)}
              className={`rounded-full px-4 py-1.5 cursor-pointer transition-colors ${
                step === 1
                  ? 'bg-[#101C35] text-white'
                  : 'bg-white border border-[#101C35]/15 text-[#101C35]'
              }`}
            >
              1. Choose Departure &amp; Seats
            </button>
            <span className="text-[#687386]">→</span>
            <span
              className={`rounded-full px-4 py-1.5 ${
                step === 2
                  ? 'bg-[#101C35] text-white'
                  : 'bg-white border border-[#101C35]/10 text-[#687386]'
              }`}
            >
              2. Passenger Info &amp; Confirm
            </span>
          </div>

          {step === 1 && (
            <>
              {/* Unified Search Bar */}
              <div className="rounded-2xl border border-[#101C35]/12 bg-white shadow-xs divide-y sm:divide-y-0 sm:divide-x divide-[#101C35]/10 grid grid-cols-1 sm:grid-cols-3 overflow-hidden">
                <div className="px-4 py-3">
                  <label
                    htmlFor="seat-origin"
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#687386]"
                  >
                    <Search className="h-3.5 w-3.5 text-[#138A64]" />
                    <span>From city</span>
                  </label>
                  <select
                    id="seat-origin"
                    value={originFilter}
                    onChange={(e) => setOriginFilter(e.target.value)}
                    className="mt-1 w-full bg-transparent text-sm font-bold text-[#101C35] focus:outline-none"
                  >
                    <option value="all">All Origins</option>
                    {uniqueOrigins.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="px-4 py-3">
                  <label
                    htmlFor="seat-dest"
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#687386]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#138A64]" />
                    <span>Destination</span>
                  </label>
                  <select
                    id="seat-dest"
                    value={destFilter}
                    onChange={(e) => setDestFilter(e.target.value)}
                    className="mt-1 w-full bg-transparent text-sm font-bold text-[#101C35] focus:outline-none"
                  >
                    <option value="all">All Destinations</option>
                    {uniqueDestinations.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="px-4 py-3">
                  <label
                    htmlFor="seat-date"
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#687386]"
                  >
                    <Calendar className="h-3.5 w-3.5 text-[#138A64]" />
                    <span>Departure date</span>
                  </label>
                  <input
                    id="seat-date"
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="mt-1 w-full bg-transparent text-sm font-bold text-[#101C35] focus:outline-none"
                  />
                </div>
              </div>

              {/* Clean Boarding-Pass Departure Cards */}
              {filteredDepartures.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#101C35]/20 bg-white p-10 text-center">
                  <p className="font-bold text-[#101C35]">No matching departures on this filter</p>
                  <p className="mt-1 text-xs text-[#687386]">
                    Reset filters or request an exclusive vehicle for custom travel dates.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setOriginFilter('all');
                        setDestFilter('all');
                        setDateFilter('');
                      }}
                      className="min-h-[42px] rounded-xl bg-[#101C35] px-5 text-xs font-bold text-white cursor-pointer"
                    >
                      Show All Departures
                    </button>
                    <Link
                      to="/book/private"
                      className="inline-flex min-h-[42px] items-center rounded-xl border border-[#138A64] px-5 text-xs font-bold text-[#0E6F50]"
                    >
                      Hire Private Vehicle
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {filteredDepartures.map((dep) => {
                    const stats = getDepartureAvailability(dep.id);
                    const veh = vehicleCategories.find((v) => v.id === dep.vehicleCategoryId);
                    const selected = activeDeparture?.id === dep.id;

                    return (
                      <div
                        key={dep.id}
                        onClick={() => handleSelectDeparture(dep.id)}
                        className={`rounded-2xl bg-white p-5 transition-all cursor-pointer ${
                          selected
                            ? 'ring-2 ring-[#138A64] shadow-md'
                            : 'border border-[#101C35]/10 hover:border-[#101C35]/25'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                  stats.availableSeats === 0
                                    ? 'bg-red-50 text-red-700'
                                    : stats.availableSeats <= 6
                                    ? 'bg-amber-50 text-amber-800'
                                    : 'bg-[#E9F5EF] text-[#0E6F50]'
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    stats.availableSeats === 0
                                      ? 'bg-red-500'
                                      : stats.availableSeats <= 6
                                      ? 'bg-amber-500'
                                      : 'bg-[#138A64]'
                                  }`}
                                />
                                {stats.availableSeats} of {dep.capacity} Seats Available
                              </span>
                              <span className="text-[#687386] font-mono">{dep.code}</span>
                            </div>

                            <h2 className="mt-2 font-editorial text-xl sm:text-2xl text-[#101C35]">
                              {dep.origin} → {dep.destination}
                            </h2>
                          </div>

                          <div className="text-left sm:text-right">
                            <span className="text-xs text-[#687386] block">Per seat</span>
                            <span className="text-2xl font-extrabold text-[#101C35]">
                              {formatINR(dep.farePerSeat)}
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#687386]">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#101C35]">
                            <Clock className="h-3.5 w-3.5 text-[#138A64]" />
                            {formatDisplayDate(dep.departureDate)} at{' '}
                            {formatDisplayTime(dep.departureTime)}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <CarFront className="h-3.5 w-3.5 text-[#687386]" />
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
                            <div className="flex flex-wrap items-center gap-3">
                              <span className="text-xs font-semibold text-[#525D70]">
                                Number of seats
                              </span>
                              <div className="inline-flex items-center rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] p-0.5">
                                <button
                                  type="button"
                                  aria-label="Decrease seats"
                                  disabled={clampedSeats <= 1 || stats.availableSeats === 0}
                                  onClick={() => setSeatCount((c) => Math.max(1, c - 1))}
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#101C35] hover:bg-white disabled:opacity-35 cursor-pointer"
                                >
                                  <Minus className="h-4 w-4" />
                                </button>
                                <select
                                  id={`seat-count-${dep.id}`}
                                  aria-label="Select number of seats"
                                  disabled={stats.availableSeats === 0}
                                  value={clampedSeats}
                                  onChange={(e) => setSeatCount(Number(e.target.value))}
                                  className="h-9 bg-transparent px-2 text-sm font-bold text-[#101C35] focus:outline-none"
                                >
                                  {stats.availableSeats === 0 ? (
                                    <option value={0}>0</option>
                                  ) : (
                                    Array.from({ length: stats.availableSeats }, (_, i) => i + 1).map(
                                      (n) => (
                                        <option key={n} value={n}>
                                          {n} {n === 1 ? 'Seat' : 'Seats'} (
                                          {formatINR(n * dep.farePerSeat)})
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
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#101C35] hover:bg-white disabled:opacity-35 cursor-pointer"
                                >
                                  <Plus className="h-4 w-4" />
                                </button>
                              </div>
                            </div>

                            <button
                              type="button"
                              disabled={stats.availableSeats === 0}
                              onClick={handleProceedPassengerStep}
                              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#138A64] px-6 text-sm font-bold text-white hover:bg-[#0E6F50] disabled:opacity-45 cursor-pointer transition-colors"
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

          {step === 2 && activeDeparture && (
            <div className="rounded-2xl border border-[#101C35]/10 bg-white p-5 sm:p-8 shadow-xs space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F4F6F9] px-4 py-3">
                <div>
                  <span className="text-xs font-semibold text-[#138A64]">
                    {activeDeparture.code} • {clampedSeats} Seat(s) Selected
                  </span>
                  <p className="text-sm font-bold text-[#101C35]">
                    {activeDeparture.origin} → {activeDeparture.destination} •{' '}
                    {formatDisplayDate(activeDeparture.departureDate)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-bold text-[#138A64] hover:underline cursor-pointer"
                >
                  Change schedule
                </button>
              </div>

              <div>
                <h2 className="font-editorial text-2xl text-[#101C35]">Passenger Details</h2>
                <p className="mt-1 text-sm text-[#687386]">
                  Complete contact details for your {clampedSeats}-seat reservation (
                  {formatINR(seatTotal)}).
                </p>
              </div>

              <div className="rounded-2xl border border-[#101C35]/12 divide-y sm:divide-y-0 sm:divide-x divide-[#101C35]/10 grid grid-cols-1 sm:grid-cols-2 overflow-hidden">
                <div className="px-4 py-3">
                  <label htmlFor="seat-name" className="block text-xs font-semibold text-[#525D70]">
                    Full name *
                  </label>
                  <div className="mt-1 relative flex items-center">
                    <User className="h-4 w-4 text-[#687386] mr-2 shrink-0" />
                    <input
                      id="seat-name"
                      type="text"
                      value={sharedSeatDraft.customerName}
                      onChange={(e) => updateSharedSeatDraft({ customerName: e.target.value })}
                      placeholder="Full name"
                      className="w-full text-sm font-medium text-[#101C35] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="px-4 py-3">
                  <label htmlFor="seat-phone" className="block text-xs font-semibold text-[#525D70]">
                    Mobile number *
                  </label>
                  <input
                    id="seat-phone"
                    type="tel"
                    value={sharedSeatDraft.customerPhone}
                    onChange={(e) => updateSharedSeatDraft({ customerPhone: e.target.value })}
                    placeholder="10-digit mobile number"
                    className="mt-1 w-full text-sm font-medium text-[#101C35] focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-[#101C35]/12 divide-y sm:divide-y-0 sm:divide-x divide-[#101C35]/10 grid grid-cols-1 sm:grid-cols-2 overflow-hidden">
                <div className="px-4 py-3">
                  <label htmlFor="seat-email" className="block text-xs font-semibold text-[#525D70]">
                    Email address (optional)
                  </label>
                  <input
                    id="seat-email"
                    type="email"
                    value={sharedSeatDraft.customerEmail}
                    onChange={(e) => updateSharedSeatDraft({ customerEmail: e.target.value })}
                    placeholder="guest@example.com"
                    className="mt-1 w-full text-sm text-[#101C35] focus:outline-none"
                  />
                </div>
                <div className="px-4 py-3">
                  <label htmlFor="seat-notes" className="block text-xs font-semibold text-[#525D70]">
                    Boarding preference (optional)
                  </label>
                  <input
                    id="seat-notes"
                    type="text"
                    value={sharedSeatDraft.specialInstructions}
                    onChange={(e) =>
                      updateSharedSeatDraft({ specialInstructions: e.target.value })
                    }
                    placeholder="Landmark along pickup route"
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

              <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-full sm:w-auto min-h-[46px] rounded-xl border border-[#101C35]/15 px-5 text-sm font-semibold text-[#101C35] cursor-pointer"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={handleSubmitSeatReservation}
                  className="w-full sm:w-auto inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#138A64] px-7 text-sm font-bold text-white hover:bg-[#0E6F50] cursor-pointer shadow-sm"
                >
                  <CheckCircle2 className="h-4.5 w-4.5" />
                  <span>Confirm Demo Seat Reservation ({formatINR(seatTotal)})</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Visual Coach Pass Summary Sidebar */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-[#101C35]/12 bg-white overflow-hidden shadow-sm">
            {activeCategory && (
              <div className="relative">
                <ResponsiveImage
                  src={activeCategory.heroImage}
                  alt={activeCategory.name}
                  aspectClassName="aspect-[16/9]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101C35]/80 via-transparent to-transparent" />
                {activeDeparture && (
                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <span className="text-[11px] font-semibold text-[#E9F5EF] uppercase tracking-wider">
                      {activeDeparture.code} • Scheduled Coach
                    </span>
                    <h3 className="font-editorial text-xl">
                      {activeDeparture.origin} → {activeDeparture.destination}
                    </h3>
                  </div>
                )}
              </div>
            )}

            <div className="p-5 space-y-4">
              {activeDeparture ? (
                <>
                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#687386]">Departure</span>
                      <span className="font-semibold text-[#101C35]">
                        {formatDisplayDate(activeDeparture.departureDate)} •{' '}
                        {formatDisplayTime(activeDeparture.departureTime)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#687386]">Seats left</span>
                      <span className="font-semibold text-[#138A64]">
                        {activeAvail.availableSeats} of {activeDeparture.capacity}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#687386]">Fare breakdown</span>
                      <span className="font-semibold text-[#101C35]">
                        {clampedSeats} × {formatINR(activeDeparture.farePerSeat)}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-[#101C35]/10 pt-4 flex items-baseline justify-between">
                    <span className="text-xs font-semibold text-[#687386]">Total (Demo)</span>
                    <span className="text-2xl font-extrabold text-[#101C35]">
                      {formatINR(seatTotal)}
                    </span>
                  </div>

                  <p className="text-[11px] text-[#687386] leading-relaxed">
                    Instant demo reservation preview. Shared coach seats leave exclusive fleet
                    dispatches unaffected.
                  </p>
                </>
              ) : (
                <p className="text-xs text-[#687386]">Select a scheduled departure to preview.</p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
