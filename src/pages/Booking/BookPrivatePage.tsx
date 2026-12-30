import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  Luggage,
  MapPin,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react';
import { type VehicleCategoryId } from '../../config/business';
import { BookingModeHeader } from '../../components/booking/BookingModeHeader';
import { ResponsiveImage } from '../../components/common/ResponsiveImage';
import { useAppState } from '../../hooks/useAppState';
import type { PrivateJourneyType } from '../../types';
import { formatDisplayDate, formatDisplayTime, formatINR, getTodayIsoDate } from '../../utils/formatters';
import { findApprovedIllustrativeQuote } from '../../utils/quoteHelpers';

export const BookPrivatePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const vehParam = searchParams.get('vehicle') as VehicleCategoryId | null;
  const navigate = useNavigate();

  const {
    vehicleCategories,
    privateHireDraft,
    updatePrivateHireDraft,
    submitPrivateQuoteRequest,
  } = useAppState();

  const [step, setStep] = useState<1 | 2>(1);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (vehParam === 'innova-crysta' || vehParam === 'traveller-17') {
      updatePrivateHireDraft({ vehicleCategoryId: vehParam });
    }
  }, [vehParam, updatePrivateHireDraft]);

  const selectedVehicle = useMemo(
    () =>
      vehicleCategories.find((v) => v.id === privateHireDraft.vehicleCategoryId) ||
      vehicleCategories[0],
    [vehicleCategories, privateHireDraft.vehicleCategoryId]
  );

  const approvedIllustrative = useMemo(
    () =>
      findApprovedIllustrativeQuote(
        privateHireDraft.pickup,
        privateHireDraft.destination,
        privateHireDraft.journeyType,
        privateHireDraft.vehicleCategoryId
      ),
    [
      privateHireDraft.pickup,
      privateHireDraft.destination,
      privateHireDraft.journeyType,
      privateHireDraft.vehicleCategoryId,
    ]
  );

  const needsReturnDate = privateHireDraft.journeyType !== 'One Way';

  const validateTripStep = (): boolean => {
    if (!privateHireDraft.pickup.trim() || !privateHireDraft.destination.trim()) {
      setError('Please enter pickup city and destination.');
      return false;
    }
    if (
      privateHireDraft.pickup.trim().toLowerCase() ===
      privateHireDraft.destination.trim().toLowerCase()
    ) {
      setError('Pickup and destination should be different.');
      return false;
    }
    if (!privateHireDraft.travelDate || !privateHireDraft.pickupTime) {
      setError('Please provide travel start date and pickup time.');
      return false;
    }
    if (needsReturnDate && privateHireDraft.returnDate < privateHireDraft.travelDate) {
      setError('Return date cannot be earlier than start date.');
      return false;
    }
    if (privateHireDraft.passengers < 1 || privateHireDraft.passengers > 17) {
      setError('Passengers must be between 1 and 17.');
      return false;
    }
    if (privateHireDraft.passengers > selectedVehicle.seats) {
      setError(
        `${selectedVehicle.name} fits up to ${selectedVehicle.seats} passengers. Switch to 17-Seater Traveller or reduce headcount.`
      );
      return false;
    }
    setError(null);
    return true;
  };

  const handleContinueContact = () => {
    if (!validateTripStep()) return;
    setStep(2);
  };

  const handleSubmitQuoteRequest = () => {
    if (!validateTripStep()) return;
    if (!privateHireDraft.customerName.trim() || privateHireDraft.customerName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (privateHireDraft.customerPhone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setError(null);
    const { booking, quote } = submitPrivateQuoteRequest();
    if (approvedIllustrative) {
      navigate(`/book/quote/${quote.id}`);
    } else {
      navigate(`/booking/confirmation?ref=${encodeURIComponent(booking.reference)}`);
    }
  };

  return (
    <div className="bg-[#FAFAF7] min-h-screen pb-24">
      <BookingModeHeader
        activeMode="private"
        title="Hire a Private Vehicle"
        subtitle="Book the full vehicle exclusively for your group and receive an itemized trip quotation."
      />

      <div className="safe-container mt-6 sm:mt-8 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
        <div className="lg:col-span-8 space-y-5 min-w-0">
          {/* Calm Step Pill */}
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
              1. Trip &amp; Vehicle
            </button>
            <span className="text-[#687386]">→</span>
            <span
              className={`rounded-full px-4 py-1.5 ${
                step === 2
                  ? 'bg-[#101C35] text-white'
                  : 'bg-white border border-[#101C35]/10 text-[#687386]'
              }`}
            >
              2. Contact &amp; Request Quote
            </span>
          </div>

          {step === 1 && (
            <div className="rounded-2xl border border-[#101C35]/10 bg-white p-5 sm:p-7 shadow-xs space-y-6">
              {/* Segmented Journey Type Strip */}
              <div>
                <span className="block text-xs font-semibold text-[#525D70] mb-2">
                  Trip type
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      'One Way',
                      'Round Trip',
                      'Multi-Day Journey',
                      'Custom Itinerary',
                    ] as PrivateJourneyType[]
                  ).map((jt) => {
                    const active = privateHireDraft.journeyType === jt;
                    return (
                      <button
                        key={jt}
                        type="button"
                        onClick={() => updatePrivateHireDraft({ journeyType: jt })}
                        className={`min-h-[42px] rounded-xl px-3 text-xs font-semibold cursor-pointer transition-all ${
                          active
                            ? 'bg-[#101C35] text-white shadow-xs'
                            : 'bg-[#F4F6F9] text-[#525D70] hover:text-[#101C35]'
                        }`}
                      >
                        {jt}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Grouped Route Input Row */}
              <div className="rounded-2xl border border-[#101C35]/12 divide-y sm:divide-y-0 sm:divide-x divide-[#101C35]/10 grid grid-cols-1 sm:grid-cols-2 overflow-hidden">
                <div className="px-4 py-3">
                  <label htmlFor="priv-pickup" className="block text-xs font-semibold text-[#525D70]">
                    Pickup city or area *
                  </label>
                  <div className="mt-1 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#138A64] shrink-0" />
                    <input
                      id="priv-pickup"
                      type="text"
                      value={privateHireDraft.pickup}
                      onChange={(e) => updatePrivateHireDraft({ pickup: e.target.value })}
                      placeholder="e.g. Hyderabad (Jubilee Hills)"
                      className="w-full text-sm font-medium text-[#101C35] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="px-4 py-3">
                  <label htmlFor="priv-dest" className="block text-xs font-semibold text-[#525D70]">
                    Destination *
                  </label>
                  <div className="mt-1 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#D6AC60] shrink-0" />
                    <input
                      id="priv-dest"
                      type="text"
                      value={privateHireDraft.destination}
                      onChange={(e) => updatePrivateHireDraft({ destination: e.target.value })}
                      placeholder="e.g. Tirupati, Goa, Araku Valley"
                      className="w-full text-sm font-medium text-[#101C35] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Grouped Schedule & Capacity Strip */}
              <div className="rounded-2xl border border-[#101C35]/12 divide-y sm:divide-y-0 sm:divide-x divide-[#101C35]/10 grid grid-cols-1 sm:grid-cols-3 overflow-hidden">
                <div className="px-4 py-3">
                  <label htmlFor="priv-date" className="flex items-center gap-1.5 text-xs font-semibold text-[#525D70]">
                    <Calendar className="h-3.5 w-3.5 text-[#138A64]" />
                    <span>Start date *</span>
                  </label>
                  <input
                    id="priv-date"
                    type="date"
                    min={getTodayIsoDate(0)}
                    value={privateHireDraft.travelDate}
                    onChange={(e) => updatePrivateHireDraft({ travelDate: e.target.value })}
                    className="mt-1 w-full text-sm font-medium text-[#101C35] focus:outline-none"
                  />
                </div>
                <div className="px-4 py-3">
                  <label htmlFor="priv-time" className="flex items-center gap-1.5 text-xs font-semibold text-[#525D70]">
                    <Clock className="h-3.5 w-3.5 text-[#138A64]" />
                    <span>Pickup time *</span>
                  </label>
                  <input
                    id="priv-time"
                    type="time"
                    value={privateHireDraft.pickupTime}
                    onChange={(e) => updatePrivateHireDraft({ pickupTime: e.target.value })}
                    className="mt-1 w-full text-sm font-medium text-[#101C35] focus:outline-none"
                  />
                </div>
                {needsReturnDate ? (
                  <div className="px-4 py-3">
                    <label htmlFor="priv-return" className="flex items-center gap-1.5 text-xs font-semibold text-[#525D70]">
                      <Calendar className="h-3.5 w-3.5 text-[#138A64]" />
                      <span>Return date *</span>
                    </label>
                    <input
                      id="priv-return"
                      type="date"
                      min={privateHireDraft.travelDate}
                      value={privateHireDraft.returnDate}
                      onChange={(e) => updatePrivateHireDraft({ returnDate: e.target.value })}
                      className="mt-1 w-full text-sm font-medium text-[#101C35] focus:outline-none"
                    />
                  </div>
                ) : (
                  <div className="px-4 py-3">
                    <label htmlFor="priv-pax" className="flex items-center gap-1.5 text-xs font-semibold text-[#525D70]">
                      <Users className="h-3.5 w-3.5 text-[#138A64]" />
                      <span>Passengers</span>
                    </label>
                    <input
                      id="priv-pax"
                      type="number"
                      min={1}
                      max={17}
                      value={privateHireDraft.passengers}
                      onChange={(e) =>
                        updatePrivateHireDraft({
                          passengers: Math.max(1, Math.min(17, Number(e.target.value) || 1)),
                        })
                      }
                      className="mt-1 w-full text-sm font-medium text-[#101C35] focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Group Size & Optional Stops Strip */}
              <div className="rounded-2xl border border-[#101C35]/12 divide-y sm:divide-y-0 sm:divide-x divide-[#101C35]/10 grid grid-cols-1 sm:grid-cols-3 overflow-hidden">
                {needsReturnDate && (
                  <div className="px-4 py-3">
                    <label htmlFor="priv-pax-rt" className="flex items-center gap-1.5 text-xs font-semibold text-[#525D70]">
                      <Users className="h-3.5 w-3.5 text-[#138A64]" />
                      <span>Passengers</span>
                    </label>
                    <input
                      id="priv-pax-rt"
                      type="number"
                      min={1}
                      max={17}
                      value={privateHireDraft.passengers}
                      onChange={(e) =>
                        updatePrivateHireDraft({
                          passengers: Math.max(1, Math.min(17, Number(e.target.value) || 1)),
                        })
                      }
                      className="mt-1 w-full text-sm font-medium text-[#101C35] focus:outline-none"
                    />
                  </div>
                )}
                <div className="px-4 py-3">
                  <label htmlFor="priv-bags" className="flex items-center gap-1.5 text-xs font-semibold text-[#525D70]">
                    <Luggage className="h-3.5 w-3.5 text-[#138A64]" />
                    <span>Luggage bags</span>
                  </label>
                  <input
                    id="priv-bags"
                    type="number"
                    min={0}
                    max={30}
                    value={privateHireDraft.luggageBags}
                    onChange={(e) =>
                      updatePrivateHireDraft({
                        luggageBags: Math.max(0, Math.min(30, Number(e.target.value) || 0)),
                      })
                    }
                    className="mt-1 w-full text-sm font-medium text-[#101C35] focus:outline-none"
                  />
                </div>
                <div className={`px-4 py-3 ${needsReturnDate ? '' : 'sm:col-span-2'}`}>
                  <label htmlFor="priv-stops" className="block text-xs font-semibold text-[#525D70]">
                    Planned halts / stops (optional)
                  </label>
                  <input
                    id="priv-stops"
                    type="text"
                    value={privateHireDraft.intermediateStops}
                    onChange={(e) => updatePrivateHireDraft({ intermediateStops: e.target.value })}
                    placeholder="e.g. Kurnool, Srisailam, Borra Caves"
                    className="mt-1 w-full text-sm text-[#101C35] focus:outline-none"
                  />
                </div>
              </div>

              {/* Clean Vehicle Category Selection */}
              <div>
                <span className="block text-xs font-semibold text-[#525D70] mb-2">
                  Choose exclusive vehicle
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {vehicleCategories.map((vc) => {
                    const active = privateHireDraft.vehicleCategoryId === vc.id;
                    const overCapacity = privateHireDraft.passengers > vc.seats;
                    return (
                      <button
                        key={vc.id}
                        type="button"
                        onClick={() => updatePrivateHireDraft({ vehicleCategoryId: vc.id })}
                        className={`rounded-2xl p-3.5 text-left transition-all cursor-pointer flex items-center gap-3.5 ${
                          active
                            ? 'ring-2 ring-[#138A64] bg-[#E9F5EF]/35 shadow-xs'
                            : 'border border-[#101C35]/12 bg-[#FAFAF7] hover:border-[#101C35]/30'
                        }`}
                      >
                        <div className="w-24 shrink-0 overflow-hidden rounded-xl">
                          <ResponsiveImage
                            src={vc.heroImage}
                            alt={vc.name}
                            aspectClassName="aspect-[4/3]"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-sm text-[#101C35] truncate">{vc.name}</p>
                          <p className="text-xs text-[#687386] mt-0.5">
                            {vc.seats} Seats • {vc.seatStyle}
                          </p>
                          <span
                            className={`mt-1.5 inline-block text-[11px] font-bold ${
                              overCapacity ? 'text-amber-700' : 'text-[#138A64]'
                            }`}
                          >
                            {overCapacity
                              ? `Fits max ${vc.seats} passengers`
                              : 'Full cabin reserved for you'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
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

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={handleContinueContact}
                  className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#138A64] px-7 text-sm font-bold text-white hover:bg-[#0E6F50] cursor-pointer shadow-sm"
                >
                  <span>Continue to Contact &amp; Quote</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="rounded-2xl border border-[#101C35]/10 bg-white p-5 sm:p-7 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F4F6F9] px-4 py-3">
                <div>
                  <span className="text-xs font-semibold text-[#138A64]">
                    {privateHireDraft.journeyType} • {selectedVehicle.shortName}
                  </span>
                  <p className="text-sm font-bold text-[#101C35]">
                    {privateHireDraft.pickup} → {privateHireDraft.destination} (
                    {formatDisplayDate(privateHireDraft.travelDate)})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-bold text-[#138A64] hover:underline cursor-pointer"
                >
                  Edit itinerary
                </button>
              </div>

              {approvedIllustrative ? (
                <div className="rounded-xl border border-[#138A64]/25 bg-[#E9F5EF]/70 p-4 flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-[#138A64] shrink-0 mt-0.5" />
                  <div className="text-xs text-[#0E6F50]">
                    <p className="font-bold">
                      Illustrative Benchmark Ready:{' '}
                      {formatINR(approvedIllustrative.indicativeBasePackageCharge)} Base Package
                    </p>
                    <p className="mt-1">{approvedIllustrative.note}</p>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-[#101C35]/10 bg-[#FAFAF7] p-4 flex items-start gap-3">
                  <Info className="h-5 w-5 text-[#138A64] shrink-0 mt-0.5" />
                  <div className="text-xs text-[#687386]">
                    <p className="font-bold text-[#101C35]">Tailored Operator Quotation</p>
                    <p className="mt-1">
                      Submit your trip details to receive an itemized quotation clarifying fuel,
                      tolls, parking, and driver allowances before confirming.
                    </p>
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-[#101C35]/12 divide-y sm:divide-y-0 sm:divide-x divide-[#101C35]/10 grid grid-cols-1 sm:grid-cols-2 overflow-hidden">
                <div className="px-4 py-3">
                  <label htmlFor="priv-name" className="block text-xs font-semibold text-[#525D70]">
                    Full name *
                  </label>
                  <div className="mt-1 flex items-center gap-2">
                    <User className="h-4 w-4 text-[#687386] shrink-0" />
                    <input
                      id="priv-name"
                      type="text"
                      value={privateHireDraft.customerName}
                      onChange={(e) => updatePrivateHireDraft({ customerName: e.target.value })}
                      placeholder="Full name"
                      className="w-full text-sm font-medium text-[#101C35] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="px-4 py-3">
                  <label htmlFor="priv-phone" className="block text-xs font-semibold text-[#525D70]">
                    Mobile number *
                  </label>
                  <input
                    id="priv-phone"
                    type="tel"
                    value={privateHireDraft.customerPhone}
                    onChange={(e) => updatePrivateHireDraft({ customerPhone: e.target.value })}
                    placeholder="10-digit mobile number"
                    className="mt-1 w-full text-sm font-medium text-[#101C35] focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-[#101C35]/12 divide-y sm:divide-y-0 sm:divide-x divide-[#101C35]/10 grid grid-cols-1 sm:grid-cols-2 overflow-hidden">
                <div className="px-4 py-3">
                  <label htmlFor="priv-email" className="block text-xs font-semibold text-[#525D70]">
                    Email address (optional)
                  </label>
                  <input
                    id="priv-email"
                    type="email"
                    value={privateHireDraft.customerEmail}
                    onChange={(e) => updatePrivateHireDraft({ customerEmail: e.target.value })}
                    placeholder="guest@example.com"
                    className="mt-1 w-full text-sm text-[#101C35] focus:outline-none"
                  />
                </div>
                <div className="px-4 py-3">
                  <label htmlFor="priv-reqs" className="block text-xs font-semibold text-[#525D70]">
                    Special requests (optional)
                  </label>
                  <input
                    id="priv-reqs"
                    type="text"
                    value={privateHireDraft.specialRequirements}
                    onChange={(e) =>
                      updatePrivateHireDraft({ specialRequirements: e.target.value })
                    }
                    placeholder="Senior halts, roof carrier, morning pickup"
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

              <div className="flex flex-col-reverse sm:flex-row justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="min-h-[46px] rounded-xl border border-[#101C35]/15 px-5 text-sm font-semibold text-[#101C35] cursor-pointer"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={handleSubmitQuoteRequest}
                  className="inline-flex min-h-[48px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl bg-[#138A64] px-7 text-sm font-bold text-white hover:bg-[#0E6F50] cursor-pointer shadow-sm"
                >
                  <ShieldCheck className="h-4.5 w-4.5" />
                  <span>
                    {approvedIllustrative
                      ? 'Review Sample Quote & Proceed'
                      : 'Submit Quotation Request'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Visual Charter Card */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-[#101C35]/12 bg-white overflow-hidden shadow-sm">
            <div className="relative">
              <ResponsiveImage
                src={selectedVehicle.heroImage}
                alt={selectedVehicle.name}
                aspectClassName="aspect-[16/9]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101C35]/85 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 text-white">
                <span className="text-[11px] font-semibold text-[#D6AC60] uppercase tracking-wider">
                  {privateHireDraft.journeyType} • {selectedVehicle.shortName}
                </span>
                <h3 className="font-editorial text-xl">
                  {privateHireDraft.pickup || 'Origin'} →{' '}
                  {privateHireDraft.destination || 'Destination'}
                </h3>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#687386]">Start date &amp; time</span>
                  <span className="font-semibold text-[#101C35]">
                    {formatDisplayDate(privateHireDraft.travelDate)} (
                    {formatDisplayTime(privateHireDraft.pickupTime)})
                  </span>
                </div>
                {needsReturnDate && (
                  <div className="flex justify-between">
                    <span className="text-[#687386]">Return date</span>
                    <span className="font-semibold text-[#101C35]">
                      {formatDisplayDate(privateHireDraft.returnDate)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#687386]">Group &amp; luggage</span>
                  <span className="font-semibold text-[#101C35]">
                    {privateHireDraft.passengers} Pax • {privateHireDraft.luggageBags} Bags
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-[#F4F6F9] p-3.5 text-xs">
                <p className="font-bold text-[#101C35]">
                  {approvedIllustrative
                    ? `Sample Quote: ${formatINR(
                        approvedIllustrative.indicativeBasePackageCharge
                      )} Base`
                    : 'Custom Operator Quote'}
                </p>
                <p className="mt-1 text-[#687386] leading-relaxed">
                  {approvedIllustrative
                    ? 'Tolls, parking & permits are itemized separately on your quote preview.'
                    : 'Your quote breaks down base hire, fuel inclusion, tolls, and allowances clearly.'}
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
