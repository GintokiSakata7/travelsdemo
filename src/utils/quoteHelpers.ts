import { BUSINESS_CONFIG, type VehicleCategoryId } from '../config/business';
import type {
  BookingRecord,
  FleetUnit,
  PrivateJourneyType,
  QuoteLineItem,
  QuoteRecord,
  ScheduledDeparture,
  TripRecord,
} from '../types';

/**
 * Computes live reserved and available seats for a departure strictly from
 * non-cancelled reservations — never from a manually duplicated counter.
 */
export function getDepartureSeatStats(
  departure: ScheduledDeparture,
  bookings: BookingRecord[]
): { reservedSeats: number; availableSeats: number } {
  const reserved = bookings
    .filter(
      (b) =>
        b.departureId === departure.id &&
        b.bookingStatus !== 'Cancelled (Demo)' &&
        (b.bookingType === 'shared-seat' || b.bookingType === 'package')
    )
    .reduce((sum, b) => sum + Math.max(0, b.reservedSeats || 0), 0);

  const clampedReserved = Math.min(departure.capacity, reserved);
  return {
    reservedSeats: clampedReserved,
    availableSeats: Math.max(0, departure.capacity - clampedReserved),
  };
}

/**
 * Calculates quote subtotal, provisional status, and grand total strictly
 * from configured line items according to operator inclusion states:
 * - Only 'Separately Charged' items contribute numeric amounts to subtotal.
 * - 'Included' items are 0 additional charge (never double-counted).
 * - 'Payable at Actuals' and 'To Be Confirmed' mark the quote as provisional.
 */
export function computeQuoteFinancials(
  lineItems: QuoteLineItem[],
  discount = 0,
  taxAmount = 0
): {
  subtotal: number;
  grandTotal: number | null;
  isProvisional: boolean;
  hasConfirmedPricing: boolean;
  toBeConfirmedItems: string[];
  actualsItems: string[];
} {
  let subtotal = 0;
  let hasAnyNumericCharge = false;
  const toBeConfirmedItems: string[] = [];
  const actualsItems: string[] = [];

  for (const item of lineItems) {
    if (item.inclusionState === 'Separately Charged') {
      const amt = typeof item.amount === 'number' && Number.isFinite(item.amount) ? Math.max(0, item.amount) : null;
      if (amt !== null) {
        subtotal += amt;
        hasAnyNumericCharge = true;
      } else {
        toBeConfirmedItems.push(item.name);
      }
    } else if (item.inclusionState === 'To Be Confirmed') {
      toBeConfirmedItems.push(item.name);
    } else if (item.inclusionState === 'Payable at Actuals') {
      actualsItems.push(item.name);
    }
  }

  const safeDiscount = Math.max(0, Number.isFinite(discount) ? discount : 0);
  const safeTax = Math.max(0, Number.isFinite(taxAmount) ? taxAmount : 0);
  const grandTotal = hasAnyNumericCharge
    ? Math.max(0, subtotal - safeDiscount + safeTax)
    : null;

  const isProvisional = toBeConfirmedItems.length > 0 || actualsItems.length > 0 || !hasAnyNumericCharge;

  return {
    subtotal,
    grandTotal,
    isProvisional,
    hasConfirmedPricing: hasAnyNumericCharge,
    toBeConfirmedItems,
    actualsItems,
  };
}

/**
 * Generates initial structured operator line items for a private trip quote request.
 * Only populates an indicative base charge if an approved illustrative quote exists;
 * otherwise leaves pricing open for the Admin Quote Builder without fabricating totals.
 */
export function createInitialQuoteLineItems(params: {
  pickup: string;
  destination: string;
  journeyType: PrivateJourneyType;
  vehicleCategoryId: VehicleCategoryId;
}): { items: QuoteLineItem[]; approvedSampleNote?: string } {
  const approved = BUSINESS_CONFIG.pricing.approvedIllustrativeQuotes.find(
    (q) =>
      q.pickup.toLowerCase() === params.pickup.trim().toLowerCase() &&
      q.destination.toLowerCase() === params.destination.trim().toLowerCase() &&
      q.journeyType === params.journeyType &&
      q.vehicleCategoryId === params.vehicleCategoryId
  );

  const isMultiDay =
    params.journeyType === 'Multi-Day Journey' || params.journeyType === 'Custom Itinerary';

  const items: QuoteLineItem[] = BUSINESS_CONFIG.pricing.defaultQuoteLineTemplates.map(
    (tpl, idx) => {
      if (tpl.key === 'vehicle-hire' && approved) {
        return {
          id: `qli-${tpl.key}-${idx}`,
          name: tpl.name,
          description: 'Illustrative showcase base package quote',
          amount: approved.indicativeBasePackageCharge,
          inclusionState: 'Separately Charged',
          displayOrder: idx + 1,
        };
      }
      if (tpl.key === 'night-halt' && isMultiDay) {
        return {
          id: `qli-${tpl.key}-${idx}`,
          name: tpl.name,
          description: tpl.description,
          amount: null,
          inclusionState: 'To Be Confirmed',
          displayOrder: idx + 1,
        };
      }
      return {
        id: `qli-${tpl.key}-${idx}`,
        name: tpl.name,
        description: tpl.description,
        amount: null,
        inclusionState: tpl.defaultInclusion,
        displayOrder: idx + 1,
      };
    }
  );

  return {
    items,
    approvedSampleNote: approved?.note,
  };
}

export function findApprovedIllustrativeQuote(
  pickup: string,
  destination: string,
  journeyType: PrivateJourneyType,
  vehicleCategoryId: VehicleCategoryId
) {
  return BUSINESS_CONFIG.pricing.approvedIllustrativeQuotes.find(
    (q) =>
      q.pickup.toLowerCase() === pickup.trim().toLowerCase() &&
      q.destination.toLowerCase() === destination.trim().toLowerCase() &&
      q.journeyType === journeyType &&
      q.vehicleCategoryId === vehicleCategoryId
  );
}

/**
 * Date-range overlap helper (inclusive YYYY-MM-DD comparisons).
 */
export function doDateRangesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  const sA = startA || endA;
  const eA = endA && endA >= sA ? endA : sA;
  const sB = startB || endB;
  const eB = endB && endB >= sB ? endB : sB;
  return sA <= eB && sB <= eA;
}

/**
 * Checks whether a physical fleet unit is free during [startDate, endDate]
 * given active exclusive trips and scheduled departure assignments.
 */
export function getFleetUnitConflictsForRange(
  unit: FleetUnit,
  startDate: string,
  endDate: string,
  trips: TripRecord[],
  departures: ScheduledDeparture[],
  ignoreTripId?: string
): { available: boolean; reason?: string } {
  if (unit.status === 'Maintenance / Unavailable') {
    return { available: false, reason: 'Marked Maintenance / Unavailable' };
  }

  const tripConflict = trips.find(
    (t) =>
      t.id !== ignoreTripId &&
      t.fleetUnitId === unit.id &&
      (t.status === 'Upcoming' || t.status === 'Ongoing') &&
      doDateRangesOverlap(t.startDate, t.endDate, startDate, endDate)
  );
  if (tripConflict) {
    return {
      available: false,
      reason: `Assigned to ${tripConflict.id} (${tripConflict.startDate} to ${tripConflict.endDate})`,
    };
  }

  const depConflict = departures.find(
    (d) =>
      d.assignedFleetUnitId === unit.id &&
      d.status !== 'Cancelled (Demo)' &&
      d.status !== 'Departed (Demo)' &&
      doDateRangesOverlap(d.departureDate, d.departureDate, startDate, endDate)
  );
  if (depConflict) {
    return {
      available: false,
      reason: `Assigned to Departure ${depConflict.code} (${depConflict.departureDate})`,
    };
  }

  return { available: true };
}

export function getDriverConflictsForRange(
  driverId: string,
  startDate: string,
  endDate: string,
  trips: TripRecord[],
  departures: ScheduledDeparture[],
  ignoreTripId?: string
): { available: boolean; reason?: string } {
  const tripConflict = trips.find(
    (t) =>
      t.id !== ignoreTripId &&
      t.driverId === driverId &&
      (t.status === 'Upcoming' || t.status === 'Ongoing') &&
      doDateRangesOverlap(t.startDate, t.endDate, startDate, endDate)
  );
  if (tripConflict) {
    return {
      available: false,
      reason: `Assigned to ${tripConflict.id} (${tripConflict.startDate} to ${tripConflict.endDate})`,
    };
  }

  const depConflict = departures.find(
    (d) =>
      d.assignedDriverId === driverId &&
      d.status !== 'Cancelled (Demo)' &&
      d.status !== 'Departed (Demo)' &&
      doDateRangesOverlap(d.departureDate, d.departureDate, startDate, endDate)
  );
  if (depConflict) {
    return {
      available: false,
      reason: `Assigned to Departure ${depConflict.code} (${depConflict.departureDate})`,
    };
  }

  return { available: true };
}

export function buildQuoteSummaryLabel(quote: QuoteRecord): string {
  if (quote.grandTotal === null) {
    return 'Awaiting Operator Quote';
  }
  return quote.isProvisional
    ? `₹${quote.grandTotal.toLocaleString('en-IN')} (Provisional)`
    : `₹${quote.grandTotal.toLocaleString('en-IN')}`;
}
