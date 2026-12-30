import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, MapPin, Search, Users, CarFront, AlertCircle } from 'lucide-react';
import { BUSINESS_CONFIG, type JourneyType, type VehicleCategoryId } from '../../config/business';
import { useAppState } from '../../context/AppContext';
import { findMatchingIllustrativeRoute } from '../../utils/fareCalculator';
import { getTodayIsoDate } from '../../utils/formatters';

const POPULAR_LOCATIONS = [
  'Hyderabad',
  'Tirupati',
  'Sabarimala (Pamba)',
  'Goa',
  'Araku Valley',
  'Vijayawada',
  'Visakhapatnam',
];

export const HeroBookingWidget: React.FC = () => {
  const { bookingDraft, updateBookingDraft, vehicleCategories } = useAppState();
  const navigate = useNavigate();

  const [pickup, setPickup] = useState(bookingDraft.pickup || 'Hyderabad');
  const [destination, setDestination] = useState(bookingDraft.destination || 'Tirupati');
  const [journeyType, setJourneyType] = useState<JourneyType>(bookingDraft.journeyType || 'Round Trip');
  const [travelDate, setTravelDate] = useState(bookingDraft.travelDate || getTodayIsoDate(2));
  const [pickupTime, setPickupTime] = useState(bookingDraft.pickupTime || '06:00');
  const [passengers, setPassengers] = useState<number>(bookingDraft.passengers || 5);
  const [vehicleCategoryId, setVehicleCategoryId] = useState<VehicleCategoryId>(
    bookingDraft.vehicleCategoryId || 'innova-crysta'
  );
  const [error, setError] = useState<string | null>(null);

  const handleVehicleChange = (nextId: VehicleCategoryId) => {
    setVehicleCategoryId(nextId);
    const maxSeats = BUSINESS_CONFIG.pricing.vehicles[nextId].seats;
    if (passengers > maxSeats) {
      setPassengers(maxSeats);
    }
  };

  const handlePassengersChange = (count: number) => {
    setPassengers(count);
    if (count > 7 && vehicleCategoryId === 'innova-crysta') {
      setVehicleCategoryId('traveller-17');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pickup.trim()) {
      setError('Please enter a pickup location.');
      return;
    }
    if (!destination.trim()) {
      setError('Please select or enter a destination.');
      return;
    }
    if (pickup.trim().toLowerCase() === destination.trim().toLowerCase()) {
      setError('Pickup location and destination should be different.');
      return;
    }
    if (!travelDate) {
      setError('Please choose your travel date.');
      return;
    }
    if (!pickupTime) {
      setError('Please choose a pickup time.');
      return;
    }
    if (passengers < 1 || passengers > 17) {
      setError('Passenger count must be between 1 and 17.');
      return;
    }

    setError(null);
    const matched = findMatchingIllustrativeRoute(pickup, destination);
    const defaultDistance = matched
      ? journeyType === 'One Way'
        ? matched.oneWayKm
        : matched.roundTripKm
      : journeyType === 'One Way'
      ? 450
      : 900;

    updateBookingDraft({
      pickup: pickup.trim(),
      destination: destination.trim(),
      journeyType,
      travelDate,
      pickupTime,
      passengers,
      vehicleCategoryId,
      distanceKm: defaultDistance,
      useIllustrativeQuote: false,
    });

    navigate('/book');
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Quick Ride Finder"
      className="rounded-2xl border border-[#101C35]/12 bg-white p-4 sm:p-6 shadow-xl"
    >
      {/* Journey Type Pill Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#101C35]/10 pb-4">
        <div
          className="inline-flex w-full sm:w-auto rounded-xl bg-[#FAFAF7] p-1 border border-[#101C35]/10"
          role="group"
          aria-label="Journey Type"
        >
          {BUSINESS_CONFIG.booking.journeyTypes.map((type) => {
            const active = journeyType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setJourneyType(type)}
                className={`flex-1 sm:flex-initial min-h-[40px] rounded-lg px-3.5 sm:px-4 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#101C35] text-white shadow-xs'
                    : 'text-[#687386] hover:text-[#101C35]'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>

        <p className="text-xs font-medium text-[#687386]">
          Instant indicative estimate • Advance from ₹
          {BUSINESS_CONFIG.booking.defaultAdvanceAmount.toLocaleString('en-IN')} (Demo)
        </p>
      </div>

      {/* Form Grid */}
      <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-12">
        {/* Pickup */}
        <div className="lg:col-span-3">
          <label
            htmlFor="hero-pickup"
            className="block text-[11px] font-bold uppercase tracking-wider text-[#687386] mb-1.5"
          >
            Pickup Location
          </label>
          <div className="relative">
            <MapPin className="h-4 w-4 text-[#138A64] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="hero-pickup"
              list="hero-locations-list"
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
              placeholder="e.g. Hyderabad"
              required
              className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] pl-9 pr-3 text-sm font-medium text-[#101C35] focus:border-[#138A64] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Destination */}
        <div className="lg:col-span-3">
          <label
            htmlFor="hero-destination"
            className="block text-[11px] font-bold uppercase tracking-wider text-[#687386] mb-1.5"
          >
            Destination
          </label>
          <div className="relative">
            <MapPin className="h-4 w-4 text-[#D6AC60] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="hero-destination"
              list="hero-locations-list"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="e.g. Tirupati, Goa, Araku"
              required
              className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] pl-9 pr-3 text-sm font-medium text-[#101C35] focus:border-[#138A64] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Travel Date */}
        <div className="lg:col-span-2">
          <label
            htmlFor="hero-date"
            className="block text-[11px] font-bold uppercase tracking-wider text-[#687386] mb-1.5"
          >
            Travel Date
          </label>
          <div className="relative">
            <Calendar className="h-4 w-4 text-[#687386] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="hero-date"
              type="date"
              min={getTodayIsoDate(0)}
              value={travelDate}
              onChange={(e) => setTravelDate(e.target.value)}
              required
              className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] pl-9 pr-2.5 text-sm font-medium text-[#101C35] focus:border-[#138A64] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Pickup Time */}
        <div className="lg:col-span-2">
          <label
            htmlFor="hero-time"
            className="block text-[11px] font-bold uppercase tracking-wider text-[#687386] mb-1.5"
          >
            Pickup Time
          </label>
          <div className="relative">
            <Clock className="h-4 w-4 text-[#687386] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="hero-time"
              type="time"
              value={pickupTime}
              onChange={(e) => setPickupTime(e.target.value)}
              required
              className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] pl-9 pr-2.5 text-sm font-medium text-[#101C35] focus:border-[#138A64] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Passengers */}
        <div className="lg:col-span-2">
          <label
            htmlFor="hero-passengers"
            className="block text-[11px] font-bold uppercase tracking-wider text-[#687386] mb-1.5"
          >
            Passengers
          </label>
          <div className="relative">
            <Users className="h-4 w-4 text-[#687386] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="hero-passengers"
              value={passengers}
              onChange={(e) => handlePassengersChange(Number(e.target.value))}
              className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] pl-9 pr-3 text-sm font-medium text-[#101C35] focus:border-[#138A64] focus:bg-white focus:outline-none cursor-pointer"
            >
              {Array.from({ length: 17 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Passenger' : 'Passengers'}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Bottom Row: Preferred Vehicle + Find My Ride */}
      <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex-1">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-[#687386] mb-1.5">
            Preferred Vehicle
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {vehicleCategories.map((veh) => {
              const selected = vehicleCategoryId === veh.id;
              const disabledForSeats = passengers > veh.seats;
              return (
                <button
                  key={veh.id}
                  type="button"
                  disabled={disabledForSeats}
                  onClick={() => handleVehicleChange(veh.id)}
                  className={`flex min-h-[48px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-left transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                    selected
                      ? 'border-[#138A64] bg-[#E9F5EF] text-[#101C35]'
                      : 'border-[#101C35]/15 bg-[#FAFAF7] text-[#18294A] hover:border-[#101C35]/30'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <CarFront
                      className={`h-4 w-4 shrink-0 ${
                        selected ? 'text-[#138A64]' : 'text-[#687386]'
                      }`}
                    />
                    <span className="truncate text-xs sm:text-sm font-bold">{veh.name}</span>
                  </span>
                  <span className="shrink-0 text-xs font-semibold text-[#138A64]">
                    {veh.seats} Seats • ₹{veh.ratePerKm}/km
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex min-h-[48px] lg:min-w-[210px] items-center justify-center gap-2 rounded-xl bg-[#138A64] px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-[#0E6F50] transition-colors cursor-pointer"
        >
          <Search className="h-4 w-4" />
          <span>Find My Ride</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-3 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <datalist id="hero-locations-list">
        {POPULAR_LOCATIONS.map((loc) => (
          <option key={loc} value={loc} />
        ))}
      </datalist>
    </form>
  );
};
