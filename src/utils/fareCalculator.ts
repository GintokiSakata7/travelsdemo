import { BUSINESS_CONFIG, type JourneyType, type VehicleCategoryId } from '../config/business';

export interface FareEstimateInput {
  pickup: string;
  destination: string;
  journeyType: JourneyType;
  vehicleCategoryId: VehicleCategoryId;
  distanceKm: number;
  useIllustrativeQuote?: boolean;
}

export interface FareEstimateResult {
  pickup: string;
  destination: string;
  journeyType: JourneyType;
  vehicleCategoryId: VehicleCategoryId;
  distanceKm: number;
  ratePerKm: number;
  estimatedBaseFare: number;
  advanceAmount: number;
  remainingEstimatedBalance: number;
  isIllustrativeExampleQuote: boolean;
  disclaimers: string[];
}

export function findMatchingIllustrativeRoute(pickup: string, destination: string) {
  const p = pickup.trim().toLowerCase();
  const d = destination.trim().toLowerCase();
  if (!p || !d) return undefined;
  return BUSINESS_CONFIG.illustrativeRoutes.find(
    (route) =>
      (route.pickup.toLowerCase().includes(p) || p.includes(route.pickup.toLowerCase())) &&
      (route.destination.toLowerCase().includes(d) || d.includes(route.destination.toLowerCase()))
  );
}

export function calculateIndicativeFare(input: FareEstimateInput): FareEstimateResult {
  const vehiclePricing = BUSINESS_CONFIG.pricing.vehicles[input.vehicleCategoryId];
  const ratePerKm = vehiclePricing.ratePerKm;

  if (input.useIllustrativeQuote) {
    const q = BUSINESS_CONFIG.pricing.illustrativeQuote;
    const advanceAmount = Math.min(BUSINESS_CONFIG.booking.defaultAdvanceAmount, q.illustrativeTotal);
    return {
      pickup: q.pickup,
      destination: q.destination,
      journeyType: q.journeyType,
      vehicleCategoryId: q.vehicleId,
      distanceKm: q.illustrativeDistanceKm,
      ratePerKm: BUSINESS_CONFIG.pricing.vehicles[q.vehicleId].ratePerKm,
      estimatedBaseFare: q.illustrativeTotal,
      advanceAmount,
      remainingEstimatedBalance: Math.max(0, q.illustrativeTotal - advanceAmount),
      isIllustrativeExampleQuote: true,
      disclaimers: [
        q.note,
        'Tolls, state border permits, parking fees, and driver allowance (bata) are unconfirmed and excluded.',
      ],
    };
  }

  const sanitizedDistance = Math.max(10, Math.min(10000, Math.round(input.distanceKm || 0)));
  const estimatedBaseFare = sanitizedDistance * ratePerKm;
  const advanceAmount = Math.min(BUSINESS_CONFIG.booking.defaultAdvanceAmount, estimatedBaseFare);

  return {
    pickup: input.pickup.trim() || 'Origin City',
    destination: input.destination.trim() || 'Destination',
    journeyType: input.journeyType,
    vehicleCategoryId: input.vehicleCategoryId,
    distanceKm: sanitizedDistance,
    ratePerKm,
    estimatedBaseFare,
    advanceAmount,
    remainingEstimatedBalance: Math.max(0, estimatedBaseFare - advanceAmount),
    isIllustrativeExampleQuote: false,
    disclaimers: [
      'Indicative distance-based estimate calculated locally from configured ₹/km rates (not from a live maps API).',
      'Highway tolls, interstate permits, parking, night charges, and driver allowance must be confirmed separately.',
    ],
  };
}
