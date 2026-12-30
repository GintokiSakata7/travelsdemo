import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Info,
  ShieldCheck,
  User,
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
        `${selectedVehicle.name} fits up to ${selectedVehicle.seats} passengers. Switch to 17-Seater Traveller or adjust passengers.`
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
        title="Hire an Exclusive Private Vehicle"
        subtitle="Book the entire vehicle cabin for your group. Request a transparent operator quote without assumed km multipliers."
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
                  ? 'bg-[#101C35] text-white'
                  : 'bg-white border border-[#101C35]/15 text-[#101C35]'
              }`}
            >
              <span>1. Route &amp; Vehicle</span>
            </button>
            <span className="text-[#687386]">→</span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 ${
                step === 2
                  ? 'bg-[#101C35] text-white'
                  : 'bg-white border border-[#101C35]/10 text-[#687386]'
              }`}
            >
              <span>2. Contact &amp; Quote Request</span>
            </span>
          </div>

          {step === 1 && (
            <div className="rounded-2xl border border-[#101C35]/12 bg-white p-5 sm:p-7 shadow-xs space-y-6">
              {/* Segmented Journey Type Selector */}
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#687386] mb-2">
                  Journey Type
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
                        className={`min-h-[44px] rounded-xl border px-3 text-xs font-bold cursor-pointer transition-colors ${
                          active
                            ? 'border-[#138A64] bg-[#E9F5EF] text-[#0E6F50]'
                            : 'border-[#101C35]/12 bg-[#FAFAF7] text-[#101C35] hover:border-[#101C35]/30'
                        }`}
                      >
                        {jt}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Clean Route & Dates Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="priv-pickup"
                    className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                  >
                    Pickup City / Area *
                  </label>
                  <input
                    id="priv-pickup"
                    type="text"
                    value={privateHireDraft.pickup}
                    onChange={(e) => updatePrivateHireDraft({ pickup: e.target.value })}
                    placeholder="e.g. Hyderabad (Jubilee Hills)"
                    className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-4 text-sm focus:border-[#138A64] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="priv-dest"
                    className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                  >
                    Destination *
                  </label>
                  <input
                    id="priv-dest"
                    type="text"
                    value={privateHireDraft.destination}
                    onChange={(e) => updatePrivateHireDraft({ destination: e.target.value })}
                    placeholder="e.g. Tirupati, Goa, Araku Valley"
                    className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-4 text-sm focus:border-[#138A64] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="priv-date"
                    className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                  >
                    Start Date *
                  </label>
                  <input
                    id="priv-date"
                    type="date"
                    min={getTodayIsoDate(0)}
                    value={privateHireDraft.travelDate}
                    onChange={(e) => updatePrivateHireDraft({ travelDate: e.target.value })}
                    className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="priv-time"
                    className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                  >
                    Pickup Time *
                  </label>
                  <input
                    id="priv-time"
                    type="time"
                    value={privateHireDraft.pickupTime}
                    onChange={(e) => updatePrivateHireDraft({ pickupTime: e.target.value })}
                    className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-sm"
                  />
                </div>
                {needsReturnDate ? (
                  <div>
                    <label
                      htmlFor="priv-return"
                      className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                    >
                      Return Date *
                    </label>
                    <input
                      id="priv-return"
                      type="date"
                      min={privateHireDraft.travelDate}
                      value={privateHireDraft.returnDate}
                      onChange={(e) => updatePrivateHireDraft({ returnDate: e.target.value })}
                      className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-sm"
                    />
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor="priv-pax"
                      className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                    >
                      Passengers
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
                      className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-4 text-sm"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {needsReturnDate && (
                  <div>
                    <label
                      htmlFor="priv-pax-rt"
                      className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                    >
                      Passengers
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
                      className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-4 text-sm"
                    />
                  </div>
                )}
                <div>
                  <label
                    htmlFor="priv-bags"
                    className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                  >
                    Luggage Bags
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
                    className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-4 text-sm"
                  />
                </div>
                <div className={needsReturnDate ? '' : 'sm:col-span-2'}>
                  <label
                    htmlFor="priv-stops"
                    className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                  >
                    Stops (Optional)
                  </label>
                  <input
                    id="priv-stops"
                    type="text"
                    value={privateHireDraft.intermediateStops}
                    onChange={(e) => updatePrivateHireDraft({ intermediateStops: e.target.value })}
                    placeholder="e.g. Kurnool, Srisailam, Borra Caves"
                    className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-4 text-sm"
                  />
                </div>
              </div>

              {/* Integrated Vehicle Selection Cards */}
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#687386] mb-2">
                  Choose Exclusive Vehicle Category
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
                        className={`rounded-2xl border-2 p-3.5 text-left transition-all cursor-pointer flex items-center gap-3.5 ${
                          active
                            ? 'border-[#138A64] bg-[#E9F5EF]/50 shadow-xs'
                            : 'border-[#101C35]/12 bg-[#FAFAF7] hover:border-[#101C35]/30'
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
                              ? `Capacity limit (${vc.seats} seats)`
                              : 'Exclusive cabin'}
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
                  className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#138A64] px-7 text-sm font-bold text-white hover:bg-[#0E6F50] cursor-pointer"
                >
                  <span>Continue to Contact &amp; Quote</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: CONTACT INFO & SUBMIT */}
          {step === 2 && (
            <div className="rounded-2xl border border-[#101C35]/12 bg-white p-5 sm:p-7 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FAFAF7] border border-[#101C35]/10 px-4 py-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#138A64]">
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
                  ← Edit Route / Vehicle
                </button>
              </div>

              {approvedIllustrative ? (
                <div className="rounded-xl border border-[#138A64]/30 bg-[#E9F5EF] p-4 flex items-start gap-3">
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
                <div className="rounded-xl border border-[#101C35]/12 bg-[#FAFAF7] p-4 flex items-start gap-3">
                  <Info className="h-5 w-5 text-[#138A64] shrink-0 mt-0.5" />
                  <div className="text-xs text-[#687386]">
                    <p className="font-bold text-[#101C35]">
                      Operator Custom Quotation (Zero Hidden Formulas)
                    </p>
                    <p className="mt-1">
                      Submit your trip details to open an official request in Admin → Quote
                      Requests, where fuel, bata, tolls, and permits are confirmed transparently.
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="priv-name"
                    className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                  >
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="h-4 w-4 text-[#687386] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="priv-name"
                      type="text"
                      value={privateHireDraft.customerName}
                      onChange={(e) => updatePrivateHireDraft({ customerName: e.target.value })}
                      placeholder="Full name"
                      className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] pl-10 pr-4 text-sm focus:border-[#138A64] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="priv-phone"
                    className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                  >
                    Mobile Number *
                  </label>
                  <input
                    id="priv-phone"
                    type="tel"
                    value={privateHireDraft.customerPhone}
                    onChange={(e) => updatePrivateHireDraft({ customerPhone: e.target.value })}
                    placeholder="10-digit mobile number"
                    className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-4 text-sm focus:border-[#138A64] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="priv-email"
                    className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                  >
                    Email Address (Optional)
                  </label>
                  <input
                    id="priv-email"
                    type="email"
                    value={privateHireDraft.customerEmail}
                    onChange={(e) => updatePrivateHireDraft({ customerEmail: e.target.value })}
                    placeholder="guest@example.com"
                    className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-4 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="priv-reqs"
                    className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                  >
                    Special Requirements (Optional)
                  </label>
                  <input
                    id="priv-reqs"
                    type="text"
                    value={privateHireDraft.specialRequirements}
                    onChange={(e) =>
                      updatePrivateHireDraft({ specialRequirements: e.target.value })
                    }
                    placeholder="Senior halts, luggage rack, morning departure..."
                    className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-4 text-sm"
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
                  className="min-h-[46px] rounded-xl border border-[#101C35]/15 px-5 text-sm font-semibold cursor-pointer"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={handleSubmitQuoteRequest}
                  className="inline-flex min-h-[48px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl bg-[#138A64] px-7 text-sm font-bold text-white hover:bg-[#0E6F50] cursor-pointer"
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

        {/* Sticky Live Itinerary Summary Panel */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="rounded-2xl bg-[#101C35] text-white p-6 shadow-xl space-y-4">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D6AC60]">
              Private Charter Summary
            </span>
            <div>
              <h3 className="font-editorial text-2xl text-white">
                {privateHireDraft.pickup || 'Origin'} →{' '}
                {privateHireDraft.destination || 'Destination'}
              </h3>
              <p className="text-xs text-white/70 mt-1">{privateHireDraft.journeyType}</p>
            </div>

            <div className="rounded-xl bg-[#18294A] p-4 text-xs space-y-2 border border-white/10">
              <div className="flex justify-between">
                <span className="text-white/70">Start Date &amp; Time</span>
                <span className="font-bold">
                  {formatDisplayDate(privateHireDraft.travelDate)} (
                  {formatDisplayTime(privateHireDraft.pickupTime)})
                </span>
              </div>
              {needsReturnDate && (
                <div className="flex justify-between">
                  <span className="text-white/70">Return Date</span>
                  <span className="font-bold">{formatDisplayDate(privateHireDraft.returnDate)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-white/70">Vehicle</span>
                <span className="font-bold text-[#E9F5EF]">{selectedVehicle.shortName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/70">Group Size</span>
                <span className="font-bold">
                  {privateHireDraft.passengers} Pax • {privateHireDraft.luggageBags} Bags
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-white/15 bg-white/10 p-4 text-xs">
              <p className="font-bold text-[#D6AC60]">
                {approvedIllustrative
                  ? `Sample Quote: ${formatINR(
                      approvedIllustrative.indicativeBasePackageCharge
                    )} Base`
                  : 'Custom Operator Quote'}
              </p>
              <p className="mt-1 text-white/75 leading-relaxed">
                {approvedIllustrative
                  ? 'Tolls, parking & state permits remain confirmed separately in your quote.'
                  : 'No automated price is guessed. Operator reviews route & inclusions.'}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
