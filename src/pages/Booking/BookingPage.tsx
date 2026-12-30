import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calculator,
  Calendar,
  CarFront,
  Check,
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  QrCode,
  ShieldCheck,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import { BUSINESS_CONFIG, type JourneyType, type VehicleCategoryId } from '../../config/business';
import { useAppState } from '../../context/AppContext';
import { calculateIndicativeFare, findMatchingIllustrativeRoute } from '../../utils/fareCalculator';
import { formatDisplayDate, formatDisplayTime, formatINR, getTodayIsoDate } from '../../utils/formatters';
import { generateQrDataUrl, getDemoUpiPayload } from '../../utils/qrGenerator';
import { AnimatedCounter } from '../../components/common/AnimatedCounter';
import { ResponsiveImage } from '../../components/common/ResponsiveImage';

const STEPS = [
  { num: 1, title: 'Journey Details' },
  { num: 2, title: 'Fare & Vehicle' },
  { num: 3, title: 'Customer Info' },
  { num: 4, title: 'Review & Pay' },
];

export const BookingPage: React.FC = () => {
  const {
    bookingDraft,
    updateBookingDraft,
    vehicleCategories,
    getCategoryAvailabilityStats,
    submitDemoBooking,
  } = useAppState();
  const navigate = useNavigate();

  const [step, setStep] = useState<number>(1);
  const [error, setError] = useState<string | null>(null);
  const [upiQrUrl, setUpiQrUrl] = useState<string>('');
  const [processingPayment, setProcessingPayment] = useState(false);

  const selectedVehicle = useMemo(
    () =>
      vehicleCategories.find((v) => v.id === bookingDraft.vehicleCategoryId) ||
      vehicleCategories[0],
    [vehicleCategories, bookingDraft.vehicleCategoryId]
  );

  // Live fare estimate synced with active category rate & distance
  const fareSummary = useMemo(() => {
    const base = calculateIndicativeFare({
      pickup: bookingDraft.pickup,
      destination: bookingDraft.destination,
      journeyType: bookingDraft.journeyType,
      vehicleCategoryId: bookingDraft.vehicleCategoryId,
      distanceKm: bookingDraft.distanceKm,
      useIllustrativeQuote: bookingDraft.useIllustrativeQuote,
    });

    if (bookingDraft.useIllustrativeQuote) {
      return base;
    }

    const activeRate = selectedVehicle.ratePerKm;
    const total = base.distanceKm * activeRate;
    const advance = Math.min(BUSINESS_CONFIG.booking.defaultAdvanceAmount, total);

    return {
      ...base,
      ratePerKm: activeRate,
      estimatedBaseFare: total,
      advanceAmount: advance,
      remainingEstimatedBalance: Math.max(0, total - advance),
    };
  }, [bookingDraft, selectedVehicle.ratePerKm]);

  const [previewRef] = useState(
    () => `SRN-DEMO-${String(new Date().getMinutes()).padStart(2, '0')}9`
  );

  useEffect(() => {
    if (step !== 4) return;
    let active = true;
    const payload = getDemoUpiPayload(previewRef, fareSummary.advanceAmount);
    generateQrDataUrl(payload, '#101C35')
      .then((url) => {
        if (active) setUpiQrUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [step, previewRef, fareSummary.advanceAmount]);

  const applySampleRoute = (routeId: string) => {
    const route = BUSINESS_CONFIG.illustrativeRoutes.find((r) => r.id === routeId);
    if (!route) return;
    const km =
      bookingDraft.journeyType === 'One Way' ? route.oneWayKm : route.roundTripKm;
    updateBookingDraft({
      pickup: route.pickup,
      destination: route.destination,
      distanceKm: km,
      useIllustrativeQuote: false,
    });
    setError(null);
  };

  const applyIllustrativeHyderabadTirupatiQuote = () => {
    const q = BUSINESS_CONFIG.pricing.illustrativeQuote;
    updateBookingDraft({
      pickup: q.pickup,
      destination: q.destination,
      journeyType: q.journeyType,
      vehicleCategoryId: q.vehicleId,
      distanceKm: q.illustrativeDistanceKm,
      passengers: Math.min(bookingDraft.passengers, 7),
      useIllustrativeQuote: true,
    });
    setError(null);
  };

  const handleJourneyTypeSwitch = (nextType: JourneyType) => {
    const matched = findMatchingIllustrativeRoute(bookingDraft.pickup, bookingDraft.destination);
    const nextDist = matched
      ? nextType === 'One Way'
        ? matched.oneWayKm
        : matched.roundTripKm
      : bookingDraft.distanceKm;

    updateBookingDraft({
      journeyType: nextType,
      distanceKm: nextDist,
      useIllustrativeQuote: false,
    });
  };

  const handleVehicleSelect = (id: VehicleCategoryId) => {
    const maxSeats = BUSINESS_CONFIG.pricing.vehicles[id].seats;
    updateBookingDraft({
      vehicleCategoryId: id,
      passengers: Math.min(bookingDraft.passengers, maxSeats),
      useIllustrativeQuote: false,
    });
  };

  const validateStep = (targetStep: number): boolean => {
    if (targetStep >= 2) {
      if (!bookingDraft.pickup.trim() || !bookingDraft.destination.trim()) {
        setError('Please enter both pickup location and destination.');
        return false;
      }
      if (
        bookingDraft.pickup.trim().toLowerCase() ===
        bookingDraft.destination.trim().toLowerCase()
      ) {
        setError('Pickup and destination cannot be the same.');
        return false;
      }
      if (!bookingDraft.travelDate || !bookingDraft.pickupTime) {
        setError('Please specify travel date and pickup time.');
        return false;
      }
      if (bookingDraft.passengers < 1 || bookingDraft.passengers > 17) {
        setError('Passenger count must be between 1 and 17.');
        return false;
      }
    }
    if (targetStep >= 3) {
      if (bookingDraft.distanceKm < 10 || !Number.isFinite(bookingDraft.distanceKm)) {
        setError('Distance must be at least 10 km to calculate a valid fare estimate.');
        return false;
      }
      if (bookingDraft.passengers > selectedVehicle.seats) {
        setError(
          `${selectedVehicle.name} holds up to ${selectedVehicle.seats} passengers. Please select the 17-Seater Traveller.`
        );
        return false;
      }
    }
    if (targetStep >= 4) {
      if (!bookingDraft.customerName.trim() || bookingDraft.customerName.trim().length < 2) {
        setError('Please enter your full name.');
        return false;
      }
      const digitsOnly = bookingDraft.customerPhone.replace(/\D/g, '');
      if (digitsOnly.length < 10) {
        setError('Please enter a valid 10-digit mobile number.');
        return false;
      }
      if (
        bookingDraft.customerEmail.trim() &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(bookingDraft.customerEmail.trim())
      ) {
        setError('Please enter a valid email address or leave it blank.');
        return false;
      }
    }
    setError(null);
    return true;
  };

  const goToStep = (next: number) => {
    if (next > step && !validateStep(next)) return;
    setError(null);
    setStep(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmDemoPayment = () => {
    if (!validateStep(4)) return;
    setProcessingPayment(true);
    setTimeout(() => {
      const booking = submitDemoBooking();
      setProcessingPayment(false);
      navigate(`/booking/confirmation?ref=${encodeURIComponent(booking.reference)}`);
    }, 650);
  };

  return (
    <div className="bg-[#FAFAF7] min-h-screen pb-28 lg:pb-20">
      {/* Header */}
      <section className="bg-[#101C35] text-white py-10 sm:py-14">
        <div className="safe-container">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#D6AC60]">
            <Calculator className="h-3.5 w-3.5" />
            Fare Calculator & Demo Booking
          </span>
          <h1 className="mt-2 font-editorial text-3xl sm:text-5xl">
            Estimate Your Fare & Reserve Your Ride.
          </h1>
          <p className="mt-2 text-sm text-white/75 max-w-2xl">
            Calculate your indicative base fare locally, pick your vehicle, and walk through our
            simulated ₹{BUSINESS_CONFIG.booking.defaultAdvanceAmount.toLocaleString('en-IN')}{' '}
            advance booking workflow.
          </p>

          {/* Progress Indicator */}
          <nav aria-label="Booking Progress" className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {STEPS.map((s) => {
              const active = step === s.num;
              const completed = step > s.num;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => {
                    if (s.num <= step) goToStep(s.num);
                  }}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all ${
                    active
                      ? 'border-[#138A64] bg-[#138A64] text-white shadow-sm'
                      : completed
                      ? 'border-white/25 bg-white/15 text-white cursor-pointer'
                      : 'border-white/10 bg-[#18294A]/70 text-white/55'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      active
                        ? 'bg-white text-[#138A64]'
                        : completed
                        ? 'bg-[#D6AC60] text-[#101C35]'
                        : 'bg-white/10 text-white/75'
                    }`}
                  >
                    {completed ? <Check className="h-3.5 w-3.5" /> : s.num}
                  </span>
                  <span className="truncate text-xs font-bold">{s.title}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="safe-container mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Interactive Flow Column */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {/* STEP 1: JOURNEY DETAILS */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="rounded-2xl border border-[#101C35]/12 bg-white p-5 sm:p-8 shadow-xs space-y-6"
              >
                <div>
                  <h2 className="font-editorial text-2xl sm:text-3xl text-[#101C35]">
                    Step 1: Journey & Route Details
                  </h2>
                  <p className="mt-1 text-sm text-[#687386]">
                    Enter your itinerary or pick one of our illustrative route presets.
                  </p>
                </div>

                {/* Journey Type */}
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-2">
                    Journey Type
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {BUSINESS_CONFIG.booking.journeyTypes.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => handleJourneyTypeSwitch(type)}
                        className={`min-h-[44px] rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                          bookingDraft.journeyType === type
                            ? 'border-[#101C35] bg-[#101C35] text-white'
                            : 'border-[#101C35]/15 bg-[#FAFAF7] text-[#101C35] hover:bg-[#E9F5EF]'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quick Preset Corridors */}
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-2">
                    Illustrative Sample Routes (Click to Autofill)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {BUSINESS_CONFIG.illustrativeRoutes.map((route) => {
                      const active =
                        bookingDraft.pickup.toLowerCase() === route.pickup.toLowerCase() &&
                        bookingDraft.destination.toLowerCase() === route.destination.toLowerCase();
                      return (
                        <button
                          key={route.id}
                          type="button"
                          onClick={() => applySampleRoute(route.id)}
                          className={`min-h-[38px] rounded-lg border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'border-[#138A64] bg-[#E9F5EF] text-[#0E6F50]'
                              : 'border-[#101C35]/12 bg-[#FAFAF7] text-[#18294A] hover:border-[#138A64]/40'
                          }`}
                        >
                          {route.pickup} → {route.destination}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Pickup & Destination */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="book-pickup"
                      className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                    >
                      Pickup Location *
                    </label>
                    <div className="relative">
                      <MapPin className="h-4 w-4 text-[#138A64] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="book-pickup"
                        value={bookingDraft.pickup}
                        onChange={(e) =>
                          updateBookingDraft({ pickup: e.target.value, useIllustrativeQuote: false })
                        }
                        placeholder="City or pickup point"
                        className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] pl-9 pr-3 text-sm font-medium focus:border-[#138A64] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="book-destination"
                      className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                    >
                      Destination *
                    </label>
                    <div className="relative">
                      <MapPin className="h-4 w-4 text-[#D6AC60] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="book-destination"
                        value={bookingDraft.destination}
                        onChange={(e) =>
                          updateBookingDraft({
                            destination: e.target.value,
                            useIllustrativeQuote: false,
                          })
                        }
                        placeholder="Destination city / circuit"
                        className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] pl-9 pr-3 text-sm font-medium focus:border-[#138A64] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Date, Time, Passengers */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="book-date"
                      className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                    >
                      Travel Date *
                    </label>
                    <div className="relative">
                      <Calendar className="h-4 w-4 text-[#687386] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="book-date"
                        type="date"
                        min={getTodayIsoDate(0)}
                        value={bookingDraft.travelDate}
                        onChange={(e) => updateBookingDraft({ travelDate: e.target.value })}
                        className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] pl-9 pr-3 text-sm font-medium focus:border-[#138A64] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="book-time"
                      className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                    >
                      Pickup Time *
                    </label>
                    <div className="relative">
                      <Clock className="h-4 w-4 text-[#687386] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="book-time"
                        type="time"
                        value={bookingDraft.pickupTime}
                        onChange={(e) => updateBookingDraft({ pickupTime: e.target.value })}
                        className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] pl-9 pr-3 text-sm font-medium focus:border-[#138A64] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="book-passengers"
                      className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                    >
                      Passengers *
                    </label>
                    <div className="relative">
                      <Users className="h-4 w-4 text-[#687386] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <select
                        id="book-passengers"
                        value={bookingDraft.passengers}
                        onChange={(e) => {
                          const count = Number(e.target.value);
                          updateBookingDraft({
                            passengers: count,
                            ...(count > 7 ? { vehicleCategoryId: 'traveller-17' } : {}),
                          });
                        }}
                        className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] pl-9 pr-3 text-sm font-medium focus:border-[#138A64] focus:bg-white focus:outline-none"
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

                {error && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#138A64] px-7 text-sm font-bold text-white hover:bg-[#0E6F50] cursor-pointer"
                  >
                    <span>Continue to Vehicle & Fare Calculator</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 2: VEHICLE SELECTION & DISTANCE FARE CALCULATOR */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="rounded-2xl border border-[#101C35]/12 bg-white p-5 sm:p-8 shadow-xs space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-editorial text-2xl sm:text-3xl text-[#101C35]">
                      Step 2: Select Vehicle & Calculate Fare
                    </h2>
                    <p className="mt-1 text-sm text-[#687386]">
                      Adjust estimated trip distance or compare vehicle per-km rates live.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={applyIllustrativeHyderabadTirupatiQuote}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D6AC60]/50 bg-[#D6AC60]/15 px-3 text-xs font-bold text-[#101C35] hover:bg-[#D6AC60]/25 cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#138A64]" />
                    <span>Load Example: Hyd → Tirupati (₹14,200)</span>
                  </button>
                </div>

                {/* Vehicle Selector Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {vehicleCategories.map((veh) => {
                    const selected = bookingDraft.vehicleCategoryId === veh.id;
                    const stats = getCategoryAvailabilityStats(veh.id);
                    const seatsExceeded = bookingDraft.passengers > veh.seats;

                    return (
                      <button
                        key={veh.id}
                        type="button"
                        disabled={seatsExceeded}
                        onClick={() => handleVehicleSelect(veh.id)}
                        className={`flex flex-col overflow-hidden rounded-2xl border-2 text-left transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                          selected
                            ? 'border-[#138A64] bg-[#E9F5EF]/50 shadow-sm'
                            : 'border-[#101C35]/12 bg-[#FAFAF7] hover:border-[#101C35]/30'
                        }`}
                      >
                        <ResponsiveImage
                          src={veh.heroImage}
                          alt={veh.name}
                          aspectClassName="aspect-[16/9]"
                        />
                        <div className="p-4 w-full">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-base text-[#101C35]">{veh.name}</span>
                            <span className="rounded-md bg-[#101C35] px-2 py-0.5 text-xs font-bold text-white">
                              ₹{veh.ratePerKm}/km
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#687386]">
                            {veh.seats} Seats • Air Conditioned
                          </p>
                          <div className="mt-2.5 flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#0E6F50]">
                              {stats.available} Ready in Demo Fleet
                            </span>
                            {selected && (
                              <span className="inline-flex items-center gap-1 font-bold text-[#138A64]">
                                <CheckCircle2 className="h-4 w-4" />
                                Selected
                              </span>
                            )}
                          </div>
                          {seatsExceeded && (
                            <p className="mt-1.5 text-[11px] font-semibold text-amber-700">
                              Exceeds 7 seats for {bookingDraft.passengers} passengers
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Distance Input (Clearly marked illustrative / non-maps) */}
                <div className="rounded-xl border border-[#101C35]/12 bg-[#FAFAF7] p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="calc-distance"
                      className="text-xs font-bold uppercase tracking-wider text-[#101C35]"
                    >
                      Estimated Trip Distance (km)
                    </label>
                    <span className="text-xs font-semibold text-[#138A64]">
                      Base Rate: ₹{fareSummary.ratePerKm}/km
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <input
                      id="calc-distance-range"
                      type="range"
                      min={50}
                      max={3000}
                      step={10}
                      value={bookingDraft.distanceKm}
                      onChange={(e) =>
                        updateBookingDraft({
                          distanceKm: Number(e.target.value),
                          useIllustrativeQuote: false,
                        })
                      }
                      aria-label="Trip distance slider in kilometres"
                      className="flex-1 accent-[#138A64] cursor-pointer"
                    />
                    <div className="flex items-center gap-2">
                      <input
                        id="calc-distance"
                        type="number"
                        min={10}
                        max={10000}
                        value={bookingDraft.distanceKm}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value));
                          updateBookingDraft({
                            distanceKm: val,
                            useIllustrativeQuote: false,
                          });
                        }}
                        className="h-11 w-28 rounded-lg border border-[#101C35]/20 bg-white px-3 text-sm font-bold text-[#101C35] focus:border-[#138A64] focus:outline-none"
                      />
                      <span className="text-xs font-bold text-[#687386]">km</span>
                    </div>
                  </div>

                  <p className="text-[11px] text-[#687386] flex items-start gap-1.5">
                    <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#138A64]" />
                    <span>
                      Calculated locally using illustrative route distances or manual input (no live
                      maps API). Tolls, parking, interstate permits, and driver allowances are
                      confirmed separately.
                    </span>
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="flex flex-col-reverse sm:flex-row justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#101C35]/15 px-5 text-sm font-semibold text-[#101C35] cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#138A64] px-7 text-sm font-bold text-white hover:bg-[#0E6F50] cursor-pointer"
                  >
                    <span>Proceed to Guest Details</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 3: CUSTOMER INFORMATION */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="rounded-2xl border border-[#101C35]/12 bg-white p-5 sm:p-8 shadow-xs space-y-5"
              >
                <div>
                  <h2 className="font-editorial text-2xl sm:text-3xl text-[#101C35]">
                    Step 3: Guest Contact Information
                  </h2>
                  <p className="mt-1 text-sm text-[#687386]">
                    Used locally to generate your demo booking confirmation and populate the admin
                    dispatch record.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="guest-name"
                      className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                    >
                      Full Name *
                    </label>
                    <div className="relative">
                      <User className="h-4 w-4 text-[#687386] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="guest-name"
                        value={bookingDraft.customerName}
                        onChange={(e) => updateBookingDraft({ customerName: e.target.value })}
                        placeholder="e.g. Karthikeya Sharma"
                        required
                        className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] pl-9 pr-3 text-sm font-medium focus:border-[#138A64] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="guest-phone"
                      className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                    >
                      Mobile Number *
                    </label>
                    <input
                      id="guest-phone"
                      type="tel"
                      value={bookingDraft.customerPhone}
                      onChange={(e) => updateBookingDraft({ customerPhone: e.target.value })}
                      placeholder="10-digit mobile number"
                      required
                      className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-3.5 text-sm font-medium focus:border-[#138A64] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="guest-email"
                    className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                  >
                    Email Address (Optional)
                  </label>
                  <input
                    id="guest-email"
                    type="email"
                    value={bookingDraft.customerEmail}
                    onChange={(e) => updateBookingDraft({ customerEmail: e.target.value })}
                    placeholder="guest@example.com"
                    className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-3.5 text-sm font-medium focus:border-[#138A64] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="guest-notes"
                    className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                  >
                    Special Instructions (Optional)
                  </label>
                  <textarea
                    id="guest-notes"
                    rows={3}
                    value={bookingDraft.specialInstructions}
                    onChange={(e) => updateBookingDraft({ specialInstructions: e.target.value })}
                    placeholder="Pickup landmark, senior citizen seating preference, or luggage notes..."
                    className="w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] p-3.5 text-sm font-medium focus:border-[#138A64] focus:bg-white focus:outline-none"
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="flex flex-col-reverse sm:flex-row justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#101C35]/15 px-5 text-sm font-semibold text-[#101C35] cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(4)}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#138A64] px-7 text-sm font-bold text-white hover:bg-[#0E6F50] cursor-pointer"
                  >
                    <span>Review & Demo Payment</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 4: REVIEW & SIMULATED UPI PAYMENT */}
            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                {/* Booking Review Card */}
                <div className="rounded-2xl border border-[#101C35]/12 bg-white p-5 sm:p-8 shadow-xs space-y-4">
                  <h2 className="font-editorial text-2xl sm:text-3xl text-[#101C35]">
                    Step 4: Review & Simulated UPI Advance
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-[#FAFAF7] p-4 border border-[#101C35]/10 text-sm">
                    <div>
                      <span className="text-xs font-bold uppercase text-[#687386] block">
                        Customer
                      </span>
                      <p className="font-bold text-[#101C35] mt-0.5">{bookingDraft.customerName}</p>
                      <p className="text-xs text-[#687386]">{bookingDraft.customerPhone}</p>
                      {bookingDraft.customerEmail && (
                        <p className="text-xs text-[#687386]">{bookingDraft.customerEmail}</p>
                      )}
                    </div>
                    <div>
                      <span className="text-xs font-bold uppercase text-[#687386] block">
                        Journey & Vehicle
                      </span>
                      <p className="font-bold text-[#101C35] mt-0.5">
                        {bookingDraft.pickup} → {bookingDraft.destination}
                      </p>
                      <p className="text-xs text-[#687386]">
                        {formatDisplayDate(bookingDraft.travelDate)} •{' '}
                        {formatDisplayTime(bookingDraft.pickupTime)}
                      </p>
                      <p className="text-xs font-semibold text-[#138A64]">
                        {selectedVehicle.name} • {bookingDraft.passengers} Passengers
                      </p>
                    </div>
                  </div>
                </div>

                {/* Simulated UPI Payment Box */}
                <div className="rounded-2xl border-2 border-[#138A64]/35 bg-white p-5 sm:p-8 shadow-md">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#101C35]/10 pb-4">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F5EF] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0E6F50]">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Simulated Payment Demonstration
                      </span>
                      <h3 className="mt-2 text-lg font-bold text-[#101C35]">
                        UPI Advance Demonstration ({formatINR(fareSummary.advanceAmount)})
                      </h3>
                    </div>
                    <span className="text-xs font-mono font-semibold text-[#687386]">
                      Ref Preview: {previewRef}
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                    <div className="sm:col-span-5 flex flex-col items-center rounded-xl border border-[#101C35]/12 bg-[#FAFAF7] p-4">
                      {upiQrUrl ? (
                        <img
                          src={upiQrUrl}
                          alt="Simulated UPI QR demonstration code"
                          width={168}
                          height={168}
                          className="h-40 w-40 rounded-lg"
                        />
                      ) : (
                        <div className="h-40 w-40 flex items-center justify-center">
                          <QrCode className="h-12 w-12 text-[#101C35]/30" />
                        </div>
                      )}
                      <span className="mt-2 text-[11px] font-mono text-[#687386]">
                        {BUSINESS_CONFIG.booking.demoUpiId}
                      </span>
                    </div>

                    <div className="sm:col-span-7 space-y-3 text-sm">
                      <div className="rounded-xl bg-[#E9F5EF]/60 border border-[#138A64]/20 p-3.5">
                        <div className="flex justify-between">
                          <span className="text-[#0E6F50] font-semibold">Demo Advance Amount</span>
                          <span className="font-extrabold text-[#101C35]">
                            {formatINR(fareSummary.advanceAmount)}
                          </span>
                        </div>
                        <div className="flex justify-between mt-1 text-xs text-[#687386]">
                          <span>Remaining Estimated Balance</span>
                          <span className="font-semibold text-[#101C35]">
                            {formatINR(fareSummary.remainingEstimatedBalance)}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs leading-relaxed text-[#687386]">
                        <strong>Important Notice:</strong> This UPI screen is a frontend visual
                        simulation. Clicking below records the demo booking locally in your browser
                        and sends it immediately to the Admin Dashboard—no real money is charged.
                      </p>

                      <div className="flex flex-col sm:flex-row gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => goToStep(3)}
                          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#101C35]/15 px-5 text-sm font-semibold text-[#101C35] cursor-pointer"
                        >
                          <ArrowLeft className="h-4 w-4" />
                          <span>Back</span>
                        </button>
                        <button
                          type="button"
                          disabled={processingPayment}
                          onClick={handleConfirmDemoPayment}
                          className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#138A64] px-6 text-sm font-bold text-white shadow-md hover:bg-[#0E6F50] disabled:opacity-70 cursor-pointer"
                        >
                          <CheckCircle2 className="h-4.5 w-4.5" />
                          <span>
                            {processingPayment
                              ? 'Recording Demo Booking...'
                              : 'Confirm Demo Payment'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Live Fare Estimate Result Panel */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="rounded-2xl bg-[#101C35] text-white p-6 sm:p-7 shadow-xl border border-white/10">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D6AC60]">
                  Live Fare Result
                </span>
                <h3 className="text-lg font-bold text-white mt-0.5">
                  {fareSummary.pickup} → {fareSummary.destination}
                </h3>
              </div>
              <span className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold text-[#E9F5EF]">
                {fareSummary.journeyType}
              </span>
            </div>

            <div className="mt-5 flex items-center gap-3.5 rounded-xl bg-[#18294A] p-3.5 border border-white/10">
              <CarFront className="h-8 w-8 text-[#D6AC60] shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="font-bold text-sm truncate">{selectedVehicle.name}</p>
                <p className="text-xs text-white/70">
                  {fareSummary.distanceKm.toLocaleString('en-IN')} km • ₹{fareSummary.ratePerKm}/km
                </p>
              </div>
            </div>

            {/* Animated Fare Readout */}
            <div className="mt-6 text-center rounded-xl bg-[#0A1224]/60 border border-white/10 py-5 px-4">
              <span className="block text-xs font-semibold uppercase tracking-wider text-white/65">
                {fareSummary.isIllustrativeExampleQuote
                  ? 'Illustrative Example Quote'
                  : 'Estimated Base Fare'}
              </span>
              <div className="mt-1 font-editorial text-4xl sm:text-5xl text-white">
                <AnimatedCounter value={fareSummary.estimatedBaseFare} prefix="₹" />
              </div>
              <span className="mt-1.5 inline-block text-xs text-[#E9F5EF]">
                {fareSummary.isIllustrativeExampleQuote
                  ? 'Showcase Hyderabad → Tirupati reference quote'
                  : `${fareSummary.distanceKm.toLocaleString('en-IN')} km × ₹${fareSummary.ratePerKm}/km`}
              </span>
            </div>

            <div className="mt-5 space-y-2.5 text-sm">
              <div className="flex justify-between text-white/80">
                <span>Demo Booking Advance</span>
                <span className="font-bold text-[#E9F5EF]">
                  {formatINR(fareSummary.advanceAmount)}
                </span>
              </div>
              <div className="flex justify-between text-white/80 border-b border-white/10 pb-2.5">
                <span>Remaining Estimated Balance</span>
                <span className="font-bold text-white">
                  {formatINR(fareSummary.remainingEstimatedBalance)}
                </span>
              </div>
            </div>

            <ul className="mt-4 space-y-1.5 text-[11px] text-white/65">
              {fareSummary.disclaimers.map((d) => (
                <li key={d} className="flex items-start gap-1.5">
                  <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#D6AC60]" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>

            {step === 1 && (
              <button
                type="button"
                onClick={() => goToStep(2)}
                className="mt-5 w-full min-h-[46px] rounded-xl bg-[#138A64] text-sm font-bold text-white hover:bg-[#0E6F50] transition-colors cursor-pointer"
              >
                Proceed to Vehicle & Calculator →
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
