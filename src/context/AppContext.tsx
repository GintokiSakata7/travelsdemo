import React, { useCallback, useEffect, useState } from 'react';
import { BUSINESS_CONFIG, type VehicleCategoryId } from '../config/business';
import {
  INITIAL_ACTIVITIES,
  INITIAL_BOOKINGS,
  INITIAL_DEPARTURES,
  INITIAL_DRIVERS,
  INITIAL_FLEET_UNITS,
  INITIAL_QUOTES,
  INITIAL_TRIPS,
} from '../data/mockData';
import { VEHICLE_CATEGORIES } from '../data/vehicles';
import type {
  ActivityEvent,
  BookingRecord,
  BookingStatus,
  DriverProfile,
  FleetUnit,
  PackageDraft,
  PrivateHireDraft,
  QuoteLineItem,
  QuoteRecord,
  QuoteStatus,
  ScheduledDeparture,
  SharedSeatDraft,
  TripRecord,
  TripStatus,
} from '../types';
import { getTodayIsoDate } from '../utils/formatters';
import {
  computeQuoteFinancials,
  createInitialQuoteLineItems,
  getDepartureSeatStats,
  getDriverConflictsForRange,
  getFleetUnitConflictsForRange,
} from '../utils/quoteHelpers';
import { AppContext } from './appContextInstance';

const STORAGE_KEY_V3 = 'suranna_travels_demo_state_v3';
const STORAGE_KEY_V2 = 'suranna_travels_demo_state_v2';
const STORAGE_KEY_V1 = 'suranna_travels_demo_state_v1';

interface PersistedStateV2 {
  version: 2 | 3;
  bookings: BookingRecord[];
  departures: ScheduledDeparture[];
  quotes: QuoteRecord[];
  fleetUnits: FleetUnit[];
  drivers: DriverProfile[];
  trips: TripRecord[];
  activities: ActivityEvent[];
  sharedSeatDraft: SharedSeatDraft;
  privateHireDraft: PrivateHireDraft;
  packageDraft: PackageDraft;
  latestCompletedBookingId: string | null;
  adminEnteredDemo: boolean;
  migratedFromV1?: boolean;
}

const DEFAULT_SHARED_DRAFT: SharedSeatDraft = {
  origin: 'Hyderabad',
  destination: 'Tirupati',
  travelDate: '',
  departureId: INITIAL_DEPARTURES[0].id,
  seats: 2,
  customerName: '',
  customerPhone: '',
  customerEmail: '',
  specialInstructions: '',
};

const DEFAULT_PRIVATE_DRAFT: PrivateHireDraft = {
  journeyType: 'Round Trip',
  pickup: 'Hyderabad',
  destination: 'Tirupati',
  intermediateStops: '',
  travelDate: getTodayIsoDate(3),
  pickupTime: '06:00',
  returnDate: getTodayIsoDate(4),
  passengers: 5,
  luggageBags: 4,
  vehicleCategoryId: 'innova-crysta',
  specialRequirements: '',
  customerName: '',
  customerPhone: '',
  customerEmail: '',
};

const DEFAULT_PACKAGE_DRAFT: PackageDraft = {
  packageId: 'tirupati-sabarimala',
  destination: 'Tirupati',
  bookingMode: 'shared-departure',
  departureId: INITIAL_DEPARTURES[0].id,
  seats: 2,
  vehicleCategoryId: 'innova-crysta',
  pickup: 'Hyderabad',
  travelDate: getTodayIsoDate(3),
  pickupTime: '06:00',
  returnDate: getTodayIsoDate(4),
  passengers: 5,
  luggageBags: 4,
  customerName: '',
  customerPhone: '',
  customerEmail: '',
  specialInstructions: '',
};

function createFreshSeedState(adminEnteredDemo = false): PersistedStateV2 {
  return {
    version: 3,
    bookings: INITIAL_BOOKINGS,
    departures: INITIAL_DEPARTURES,
    quotes: INITIAL_QUOTES,
    fleetUnits: INITIAL_FLEET_UNITS,
    drivers: INITIAL_DRIVERS,
    trips: INITIAL_TRIPS,
    activities: INITIAL_ACTIVITIES,
    sharedSeatDraft: DEFAULT_SHARED_DRAFT,
    privateHireDraft: DEFAULT_PRIVATE_DRAFT,
    packageDraft: DEFAULT_PACKAGE_DRAFT,
    latestCompletedBookingId: INITIAL_BOOKINGS[0].id,
    adminEnteredDemo,
  };
}

/**
 * Loads v2 state from LocalStorage or executes a safe one-time migration from v1.
 * Any live v1 bookings are converted to Quote Requests with null bookingValue so
 * legacy distance * rate totals never silently become approved quotations.
 */
function getInitialPersistedState(): { state: PersistedStateV2; notice: string | null } {
  if (typeof window === 'undefined') {
    return { state: createFreshSeedState(), notice: null };
  }

  try {
    const rawV3 = window.localStorage.getItem(STORAGE_KEY_V3);
    if (rawV3) {
      const parsed = JSON.parse(rawV3) as Partial<PersistedStateV2>;
      if (
        parsed.version === 3 &&
        Array.isArray(parsed.bookings) &&
        Array.isArray(parsed.departures) &&
        Array.isArray(parsed.quotes) &&
        Array.isArray(parsed.fleetUnits) &&
        Array.isArray(parsed.drivers) &&
        Array.isArray(parsed.trips)
      ) {
        return {
          state: {
            version: 3,
            bookings: parsed.bookings,
            departures: parsed.departures,
            quotes: parsed.quotes,
            fleetUnits: parsed.fleetUnits,
            drivers: parsed.drivers,
            trips: parsed.trips,
            activities: Array.isArray(parsed.activities) ? parsed.activities : INITIAL_ACTIVITIES,
            sharedSeatDraft: { ...DEFAULT_SHARED_DRAFT, ...(parsed.sharedSeatDraft || {}) },
            privateHireDraft: { ...DEFAULT_PRIVATE_DRAFT, ...(parsed.privateHireDraft || {}) },
            packageDraft: { ...DEFAULT_PACKAGE_DRAFT, ...(parsed.packageDraft || {}) },
            latestCompletedBookingId: parsed.latestCompletedBookingId ?? INITIAL_BOOKINGS[0].id,
            adminEnteredDemo: Boolean(parsed.adminEnteredDemo),
            migratedFromV1: parsed.migratedFromV1,
          },
          notice: null,
        };
      }
    }

    const rawV2 = window.localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      const parsedV2 = JSON.parse(rawV2) as Partial<PersistedStateV2>;
      const seed = createFreshSeedState(Boolean(parsedV2.adminEnteredDemo));
      const liveBookings = (parsedV2.bookings || []).filter((b) => b.isLiveDemoSubmission);
      const liveQuoteIds = new Set(liveBookings.map((b) => b.quotationId).filter(Boolean));
      const liveQuotes = (parsedV2.quotes || []).filter((q) => liveQuoteIds.has(q.id));
      const liveTripIds = new Set(liveBookings.map((b) => b.tripId).filter(Boolean));
      const liveTrips = (parsedV2.trips || []).filter((t) => liveTripIds.has(t.id));

      seed.bookings = [...liveBookings, ...seed.bookings];
      seed.quotes = [...liveQuotes, ...seed.quotes];
      seed.trips = [...liveTrips, ...seed.trips];
      window.localStorage.removeItem(STORAGE_KEY_V2);
      return {
        state: seed,
        notice:
          'Updated seeded demo fares & tour quotes to current market benchmarks while retaining your live demo entries.',
      };
    }

    const rawV1 = window.localStorage.getItem(STORAGE_KEY_V1);
    if (rawV1) {
      const seed = createFreshSeedState();
      try {
        const parsedV1 = JSON.parse(rawV1) as {
          bookings?: Array<{
            id?: string;
            reference?: string;
            isLiveDemoSubmission?: boolean;
            customerName?: string;
            customerPhone?: string;
            customerEmail?: string;
            specialInstructions?: string;
            pickup?: string;
            destination?: string;
            travelDate?: string;
            pickupTime?: string;
            passengers?: number;
            vehicleCategoryId?: VehicleCategoryId;
          }>;
          adminEnteredDemo?: boolean;
        };

        const liveLegacyBookings = (parsedV1.bookings || []).filter(
          (b) => b && b.isLiveDemoSubmission && b.customerName && b.pickup && b.destination
        );

        const migratedBookings: BookingRecord[] = [];
        const migratedQuotes: QuoteRecord[] = [];

        liveLegacyBookings.forEach((oldB, i) => {
          const vehicleId: VehicleCategoryId =
            oldB.vehicleCategoryId === 'traveller-17' ? 'traveller-17' : 'innova-crysta';
          const quoteId = `qt-mig-${Date.now()}-${i}`;
          const bId = oldB.id || `bkg-mig-${Date.now()}-${i}`;
          const ref = oldB.reference || `SRN-MIG-${100 + i}`;
          const { items } = createInitialQuoteLineItems({
            pickup: oldB.pickup || 'Hyderabad',
            destination: oldB.destination || 'Tirupati',
            journeyType: 'Round Trip',
            vehicleCategoryId: vehicleId,
          });
          // Never turn old distance * rate totals into approved quotes
          const sanitizedItems = items.map((it) => ({
            ...it,
            amount: null,
            inclusionState: it.inclusionState === 'Separately Charged' ? ('To Be Confirmed' as const) : it.inclusionState,
          }));

          migratedQuotes.push({
            id: quoteId,
            quoteRef: `QT-MIG-${100 + i}`,
            bookingId: bId,
            bookingReference: ref,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            customerName: oldB.customerName || 'Migrated Guest (Demo)',
            customerPhone: oldB.customerPhone || '+91 90000 00000',
            customerEmail: oldB.customerEmail,
            pickup: oldB.pickup || 'Hyderabad',
            destination: oldB.destination || 'Tirupati',
            intermediateStops: [],
            journeyType: 'Round Trip',
            travelDate: oldB.travelDate || getTodayIsoDate(2),
            pickupTime: oldB.pickupTime || '06:00',
            passengers: oldB.passengers || 4,
            luggageBags: 3,
            vehicleCategoryId: vehicleId,
            specialRequirements: oldB.specialInstructions,
            lineItems: sanitizedItems,
            discount: 0,
            taxAmount: 0,
            subtotal: 0,
            grandTotal: null,
            isProvisional: true,
            status: 'New Request',
            operatorNotes:
              'Migrated from legacy v1 submission. Re-priced cleanly under v2 quotation rules.',
          });

          migratedBookings.push({
            id: bId,
            reference: ref,
            bookingType: 'custom-quote',
            createdAt: new Date().toISOString(),
            isLiveDemoSubmission: true,
            customerName: oldB.customerName || 'Migrated Guest (Demo)',
            customerPhone: oldB.customerPhone || '+91 90000 00000',
            customerEmail: oldB.customerEmail,
            specialInstructions: oldB.specialInstructions,
            pickup: oldB.pickup || 'Hyderabad',
            destination: oldB.destination || 'Tirupati',
            journeyType: 'Round Trip',
            travelDate: oldB.travelDate || getTodayIsoDate(2),
            pickupTime: oldB.pickupTime || '06:00',
            passengers: oldB.passengers || 4,
            vehicleCategoryId: vehicleId,
            quotationId: quoteId,
            bookingValue: null,
            isProvisionalValue: true,
            advanceAmount: 0,
            amountCollectedDemo: 0,
            bookingStatus: 'Quote Requested',
            paymentStatus: 'Not Applicable (Enquiry)',
            assignedFleetUnitId: null,
            assignedDriverId: null,
            tripId: null,
          });
        });

        seed.bookings = [...migratedBookings, ...seed.bookings];
        seed.quotes = [...migratedQuotes, ...seed.quotes];
        seed.adminEnteredDemo = Boolean(parsedV1.adminEnteredDemo);
        seed.migratedFromV1 = true;

        window.localStorage.removeItem(STORAGE_KEY_V1);

        return {
          state: seed,
          notice:
            migratedBookings.length > 0
              ? `Upgraded local demo data to v2 schema: ${migratedBookings.length} legacy submission(s) converted to Quote Requests without carrying over legacy per-km totals.`
              : 'Upgraded local demo storage to v2 multi-mode travel schema.',
        };
      } catch {
        window.localStorage.removeItem(STORAGE_KEY_V1);
        return {
          state: createFreshSeedState(),
          notice: 'Restored clean v2 demo dataset after clearing legacy v1 storage.',
        };
      }
    }
  } catch {
    // Fallback to clean seed
  }

  return { state: createFreshSeedState(), notice: null };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [initBundle] = useState(() => getInitialPersistedState());
  const [state, setState] = useState<PersistedStateV2>(initBundle.state);
  const [migratedNotice, setMigratedNotice] = useState<string | null>(initBundle.notice);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_V3, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const dismissMigratedNotice = useCallback(() => setMigratedNotice(null), []);

  const setAdminEnteredDemo = useCallback((entered: boolean) => {
    setState((prev) => ({ ...prev, adminEnteredDemo: entered }));
  }, []);

  const updateSharedSeatDraft = useCallback((patch: Partial<SharedSeatDraft>) => {
    setState((prev) => ({ ...prev, sharedSeatDraft: { ...prev.sharedSeatDraft, ...patch } }));
  }, []);

  const updatePrivateHireDraft = useCallback((patch: Partial<PrivateHireDraft>) => {
    setState((prev) => ({ ...prev, privateHireDraft: { ...prev.privateHireDraft, ...patch } }));
  }, []);

  const updatePackageDraft = useCallback((patch: Partial<PackageDraft>) => {
    setState((prev) => ({ ...prev, packageDraft: { ...prev.packageDraft, ...patch } }));
  }, []);

  const getDepartureAvailability = useCallback(
    (departureId: string) => {
      const dep = state.departures.find((d) => d.id === departureId);
      if (!dep) return { capacity: 0, reservedSeats: 0, availableSeats: 0 };
      const stats = getDepartureSeatStats(dep, state.bookings);
      return { capacity: dep.capacity, ...stats };
    },
    [state.departures, state.bookings]
  );

  const getCategoryUnitCounts = useCallback(
    (categoryId: VehicleCategoryId) => {
      const units = state.fleetUnits.filter((u) => u.categoryId === categoryId);
      return {
        total: units.length,
        operational: units.filter((u) => u.status === 'Available').length,
        maintenance: units.filter((u) => u.status === 'Maintenance / Unavailable').length,
      };
    },
    [state.fleetUnits]
  );

  // ------------------ SHARED SEAT BOOKING ------------------
  const submitSharedSeatBooking = useCallback(
    (
      override?: Partial<SharedSeatDraft>
    ): { ok: boolean; booking?: BookingRecord; error?: string } => {
      const draft: SharedSeatDraft = { ...state.sharedSeatDraft, ...(override || {}) };
      const dep = state.departures.find((d) => d.id === draft.departureId);
      if (!dep) {
        return { ok: false, error: 'Selected scheduled departure could not be found.' };
      }
      if (dep.status === 'Cancelled (Demo)' || dep.status === 'Departed (Demo)') {
        return { ok: false, error: 'This scheduled departure is no longer open for booking.' };
      }

      const { availableSeats } = getDepartureSeatStats(dep, state.bookings);
      const seatsRequested = Math.max(1, Math.round(draft.seats || 1));

      if (seatsRequested > availableSeats) {
        return {
          ok: false,
          error:
            availableSeats === 0
              ? 'No seats remain on this departure.'
              : `Only ${availableSeats} seat(s) remain available on ${dep.code}.`,
        };
      }

      const bookingId = `bkg-sh-${Date.now()}`;
      const reference = `SRN-S${26110 + state.bookings.length}`;
      const totalFare = seatsRequested * dep.farePerSeat;
      const remainingAfter = availableSeats - seatsRequested;

      const newBooking: BookingRecord = {
        id: bookingId,
        reference,
        bookingType: 'shared-seat',
        createdAt: new Date().toISOString(),
        isLiveDemoSubmission: true,
        customerName: draft.customerName.trim() || 'Shared Seat Guest (Demo)',
        customerPhone: draft.customerPhone.trim() || '+91 90000 00000',
        customerEmail: draft.customerEmail.trim() || undefined,
        specialInstructions: draft.specialInstructions.trim() || undefined,
        pickup: dep.origin,
        destination: dep.destination,
        travelDate: dep.departureDate,
        pickupTime: dep.departureTime,
        passengers: seatsRequested,
        departureId: dep.id,
        reservedSeats: seatsRequested,
        farePerSeat: dep.farePerSeat,
        vehicleCategoryId: dep.vehicleCategoryId,
        packageId: dep.packageId,
        bookingValue: totalFare,
        advanceAmount: totalFare,
        amountCollectedDemo: totalFare,
        bookingStatus: 'Seat Reserved (Demo)',
        paymentStatus: 'Advance Simulated',
        assignedFleetUnitId: null, // NEVER reserve a whole vehicle for shared seats
        assignedDriverId: null,
        tripId: null,
      };

      setState((prev) => {
        const nextDepartures = prev.departures.map((d) => {
          if (d.id !== dep.id) return d;
          return {
            ...d,
            status:
              remainingAfter === 0
                ? ('Full (Demo)' as const)
                : remainingAfter <= 6
                ? ('Filling Fast (Demo)' as const)
                : d.status,
          };
        });

        const act: ActivityEvent = {
          id: `act-${Date.now()}`,
          timestamp: new Date().toISOString(),
          title: `Shared Seat Reservation — ${reference}`,
          detail: `${newBooking.customerName} reserved ${seatsRequested} seat(s) on ${dep.code} (${dep.origin} → ${dep.destination}). ${remainingAfter} seat(s) left.`,
          type: 'booking',
        };

        return {
          ...prev,
          bookings: [newBooking, ...prev.bookings],
          departures: nextDepartures,
          activities: [act, ...prev.activities].slice(0, 40),
          latestCompletedBookingId: bookingId,
          sharedSeatDraft: draft,
        };
      });

      return { ok: true, booking: newBooking };
    },
    [state]
  );

  // ------------------ DEPARTURE ADMIN ACTIONS ------------------
  const addDeparture = useCallback(
    (input: Omit<ScheduledDeparture, 'id' | 'isIllustrativeDemo'>): ScheduledDeparture => {
      const created: ScheduledDeparture = {
        ...input,
        id: `dep-${Date.now()}`,
        isIllustrativeDemo: true,
      };
      setState((prev) => ({
        ...prev,
        departures: [created, ...prev.departures],
        activities: [
          {
            id: `act-${Date.now()}`,
            timestamp: new Date().toISOString(),
            title: `Scheduled Departure Added — ${created.code}`,
            detail: `${created.origin} → ${created.destination} on ${created.departureDate} (₹${created.farePerSeat}/seat).`,
            type: 'departure' as const,
          },
          ...prev.activities,
        ].slice(0, 40),
      }));
      return created;
    },
    []
  );

  const updateDeparture = useCallback(
    (
      departureId: string,
      patch: Partial<Omit<ScheduledDeparture, 'id' | 'isIllustrativeDemo'>>
    ) => {
      setState((prev) => ({
        ...prev,
        departures: prev.departures.map((d) => (d.id === departureId ? { ...d, ...patch } : d)),
      }));
    },
    []
  );

  const cancelDeparture = useCallback((departureId: string) => {
    setState((prev) => {
      const target = prev.departures.find((d) => d.id === departureId);
      if (!target) return prev;

      const affectedCount = prev.bookings.filter(
        (b) => b.departureId === departureId && b.bookingStatus !== 'Cancelled (Demo)'
      ).length;

      return {
        ...prev,
        departures: prev.departures.map((d) =>
          d.id === departureId
            ? {
                ...d,
                status: 'Cancelled (Demo)' as const,
                assignedFleetUnitId: null,
                assignedDriverId: null,
              }
            : d
        ),
        bookings: prev.bookings.map((b) =>
          b.departureId === departureId && b.bookingStatus !== 'Cancelled (Demo)'
            ? { ...b, bookingStatus: 'Follow-up Required' as BookingStatus }
            : b
        ),
        activities: [
          {
            id: `act-${Date.now()}`,
            timestamp: new Date().toISOString(),
            title: `Departure Cancelled — ${target.code}`,
            detail:
              affectedCount > 0
                ? `${affectedCount} associated reservation(s) flagged Follow-up Required.`
                : `Sample departure marked cancelled.`,
            type: 'departure' as const,
          },
          ...prev.activities,
        ].slice(0, 40),
      };
    });
  }, []);

  const assignDepartureResources = useCallback(
    (
      departureId: string,
      fleetUnitId: string | null,
      driverId: string | null
    ): { ok: boolean; error?: string } => {
      const dep = state.departures.find((d) => d.id === departureId);
      if (!dep) {
        return { ok: false, error: 'Departure not found.' };
      }
      if (fleetUnitId) {
        const unit = state.fleetUnits.find((u) => u.id === fleetUnitId);
        if (!unit) {
          return { ok: false, error: 'Vehicle unit not found.' };
        }
        const check = getFleetUnitConflictsForRange(
          unit,
          dep.departureDate,
          dep.departureDate,
          state.trips,
          state.departures.filter((other) => other.id !== departureId)
        );
        if (!check.available) {
          return { ok: false, error: `${unit.unitCode}: ${check.reason}` };
        }
      }
      if (driverId) {
        const drv = state.drivers.find((d) => d.id === driverId);
        if (drv?.availability === 'Off Duty') {
          return { ok: false, error: `${drv.name} is currently Off Duty.` };
        }
        const dCheck = getDriverConflictsForRange(
          driverId,
          dep.departureDate,
          dep.departureDate,
          state.trips,
          state.departures.filter((other) => other.id !== departureId)
        );
        if (!dCheck.available) {
          return { ok: false, error: `${drv?.name || driverId}: ${dCheck.reason}` };
        }
      }

      setState((prev) => ({
        ...prev,
        departures: prev.departures.map((d) =>
          d.id === departureId
            ? { ...d, assignedFleetUnitId: fleetUnitId, assignedDriverId: driverId }
            : d
        ),
      }));
      return { ok: true };
    },
    [state]
  );

  // ------------------ PRIVATE HIRE & QUOTE REQUESTS ------------------
  const submitPrivateQuoteRequest = useCallback(
    (
      override?: Partial<PrivateHireDraft>
    ): { ok: boolean; booking: BookingRecord; quote: QuoteRecord } => {
      const draft: PrivateHireDraft = { ...state.privateHireDraft, ...(override || {}) };
      const bookingId = `bkg-pr-${Date.now()}`;
      const reference = `SRN-P${26110 + state.bookings.length}`;
      const quoteId = `qt-${Date.now()}`;
      const quoteRef = `QT-${26110 + state.quotes.length}`;

      const stops = draft.intermediateStops
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const { items, approvedSampleNote } = createInitialQuoteLineItems({
        pickup: draft.pickup,
        destination: draft.destination,
        journeyType: draft.journeyType,
        vehicleCategoryId: draft.vehicleCategoryId,
      });

      const fin = computeQuoteFinancials(items, 0, 0);

      const createdQuote: QuoteRecord = {
        id: quoteId,
        quoteRef,
        bookingId,
        bookingReference: reference,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        validUntil: getTodayIsoDate(5),
        customerName: draft.customerName.trim() || 'Private Charter Guest (Demo)',
        customerPhone: draft.customerPhone.trim() || '+91 90000 00000',
        customerEmail: draft.customerEmail.trim() || undefined,
        pickup: draft.pickup.trim() || 'Hyderabad',
        destination: draft.destination.trim() || 'Tirupati',
        intermediateStops: stops,
        journeyType: draft.journeyType,
        travelDate: draft.travelDate || getTodayIsoDate(2),
        pickupTime: draft.pickupTime || '06:00',
        returnDate: draft.journeyType === 'One Way' ? undefined : draft.returnDate || draft.travelDate,
        passengers: Math.max(1, draft.passengers || 1),
        luggageBags: Math.max(0, draft.luggageBags || 0),
        vehicleCategoryId: draft.vehicleCategoryId,
        specialRequirements: draft.specialRequirements.trim() || undefined,
        lineItems: items,
        discount: 0,
        taxAmount: 0,
        subtotal: fin.subtotal,
        grandTotal: fin.grandTotal,
        isProvisional: fin.isProvisional,
        status: fin.hasConfirmedPricing ? 'Quote Prepared' : 'New Request',
        operatorNotes: approvedSampleNote || 'Submitted via Private Vehicle Hire request form.',
      };

      const createdBooking: BookingRecord = {
        id: bookingId,
        reference,
        bookingType: fin.hasConfirmedPricing ? 'private-hire' : 'custom-quote',
        createdAt: new Date().toISOString(),
        isLiveDemoSubmission: true,
        customerName: createdQuote.customerName,
        customerPhone: createdQuote.customerPhone,
        customerEmail: createdQuote.customerEmail,
        specialInstructions: createdQuote.specialRequirements,
        pickup: createdQuote.pickup,
        destination: createdQuote.destination,
        intermediateStops: stops,
        journeyType: createdQuote.journeyType,
        travelDate: createdQuote.travelDate,
        pickupTime: createdQuote.pickupTime,
        returnDate: createdQuote.returnDate,
        passengers: createdQuote.passengers,
        luggageBags: createdQuote.luggageBags,
        vehicleCategoryId: createdQuote.vehicleCategoryId,
        quotationId: quoteId,
        bookingValue: fin.grandTotal,
        isProvisionalValue: fin.isProvisional,
        advanceAmount: 0,
        amountCollectedDemo: 0,
        bookingStatus: fin.hasConfirmedPricing ? 'Quote Prepared' : 'Quote Requested',
        paymentStatus: 'Not Applicable (Enquiry)',
        assignedFleetUnitId: null, // NEVER assign a physical vehicle until confirmed & dispatched
        assignedDriverId: null,
        tripId: null,
      };

      const act: ActivityEvent = {
        id: `act-${Date.now()}`,
        timestamp: new Date().toISOString(),
        title: `Private Quote Requested — ${quoteRef}`,
        detail: `${createdBooking.customerName} requested ${createdBooking.pickup} → ${createdBooking.destination} (${createdBooking.journeyType}).`,
        type: 'quote',
      };

      setState((prev) => ({
        ...prev,
        bookings: [createdBooking, ...prev.bookings],
        quotes: [createdQuote, ...prev.quotes],
        activities: [act, ...prev.activities].slice(0, 40),
        latestCompletedBookingId: bookingId,
        privateHireDraft: draft,
      }));

      return { ok: true, booking: createdBooking, quote: createdQuote };
    },
    [state]
  );

  const updateQuote = useCallback(
    (
      quoteId: string,
      patch: Partial<{
        lineItems: QuoteLineItem[];
        discount: number;
        taxAmount: number;
        taxLabel: string;
        status: QuoteStatus;
        operatorNotes: string;
        validUntil: string;
      }>
    ) => {
      setState((prev) => {
        const existing = prev.quotes.find((q) => q.id === quoteId);
        if (!existing) return prev;

        const nextItems = patch.lineItems ?? existing.lineItems;
        const nextDiscount = patch.discount ?? existing.discount;
        const nextTax = patch.taxAmount ?? existing.taxAmount;
        const fin = computeQuoteFinancials(nextItems, nextDiscount, nextTax);
        const nextStatus = patch.status ?? existing.status;

        const updatedQuote: QuoteRecord = {
          ...existing,
          ...patch,
          lineItems: nextItems,
          discount: nextDiscount,
          taxAmount: nextTax,
          subtotal: fin.subtotal,
          grandTotal: fin.grandTotal,
          isProvisional: fin.isProvisional,
          status: nextStatus,
          updatedAt: new Date().toISOString(),
        };

        const mappedBookingStatus: BookingStatus | undefined =
          nextStatus === 'Quote Prepared' || nextStatus === 'Shared with Customer (Demo)'
            ? 'Quote Prepared'
            : nextStatus === 'Accepted (Demo)'
            ? 'Confirmed (Demo)'
            : nextStatus === 'Declined' || nextStatus === 'Expired'
            ? 'Cancelled (Demo)'
            : undefined;

        const nextBookings = prev.bookings.map((b) =>
          b.id === existing.bookingId
            ? {
                ...b,
                bookingValue: fin.grandTotal,
                isProvisionalValue: fin.isProvisional,
                bookingStatus: mappedBookingStatus ?? b.bookingStatus,
              }
            : b
        );

        const act: ActivityEvent = {
          id: `act-${Date.now()}`,
          timestamp: new Date().toISOString(),
          title: `Quotation Updated — ${existing.quoteRef}`,
          detail: `Status: ${nextStatus}${
            fin.grandTotal !== null
              ? ` • Total: ₹${fin.grandTotal.toLocaleString('en-IN')}${
                  fin.isProvisional ? ' (Provisional)' : ''
                }`
              : ''
          }`,
          type: 'quote',
        };

        return {
          ...prev,
          quotes: prev.quotes.map((q) => (q.id === quoteId ? updatedQuote : q)),
          bookings: nextBookings,
          activities: [act, ...prev.activities].slice(0, 40),
        };
      });
    },
    []
  );

  const acceptQuoteDemo = useCallback(
    (
      quoteId: string,
      simulateAdvance: boolean,
      snapshotPatch?: Partial<{
        lineItems: QuoteLineItem[];
        discount: number;
        taxAmount: number;
        taxLabel: string;
        operatorNotes: string;
        validUntil: string;
      }>
    ): { ok: boolean; booking?: BookingRecord; error?: string } => {
      const existingQuote = state.quotes.find((q) => q.id === quoteId);
      if (!existingQuote) {
        return { ok: false, error: 'Quotation not found.' };
      }

      const nextItems = snapshotPatch?.lineItems ?? existingQuote.lineItems;
      const nextDiscount = snapshotPatch?.discount ?? existingQuote.discount;
      const nextTax = snapshotPatch?.taxAmount ?? existingQuote.taxAmount;
      const fin = computeQuoteFinancials(nextItems, nextDiscount, nextTax);

      const quote: QuoteRecord = snapshotPatch
        ? {
            ...existingQuote,
            ...snapshotPatch,
            lineItems: nextItems,
            discount: nextDiscount,
            taxAmount: nextTax,
            subtotal: fin.subtotal,
            grandTotal: fin.grandTotal,
            isProvisional: fin.isProvisional,
            updatedAt: new Date().toISOString(),
          }
        : existingQuote;

      if (quote.grandTotal === null) {
        return {
          ok: false,
          error: 'Cannot accept a quotation until at least one numeric charge is configured.',
        };
      }

      const booking = state.bookings.find((b) => b.id === quote.bookingId);
      if (!booking) {
        return { ok: false, error: 'Associated booking not found.' };
      }

      const advance = simulateAdvance
        ? Math.min(BUSINESS_CONFIG.booking.defaultAdvanceAmount, quote.grandTotal)
        : 0;

      const existingTrip = booking.tripId
        ? state.trips.find((t) => t.id === booking.tripId)
        : undefined;
      const tripId = existingTrip?.id || `TRIP-${300 + state.trips.length}`;

      const updatedBooking: BookingRecord = {
        ...booking,
        bookingValue: quote.grandTotal,
        isProvisionalValue: quote.isProvisional,
        advanceAmount: advance,
        amountCollectedDemo: advance,
        bookingStatus: 'Confirmed (Demo)',
        paymentStatus: simulateAdvance ? 'Advance Simulated' : 'Pending Advance',
        tripId,
      };

      setState((prev) => {
        const nextTrips = prev.trips.some((t) => t.id === tripId)
          ? prev.trips
          : [
              {
                id: tripId,
                bookingId: booking.id,
                bookingReference: booking.reference,
                bookingType: (booking.bookingType === 'shared-seat'
                  ? 'private-hire'
                  : booking.bookingType) as Exclude<BookingRecord['bookingType'], 'shared-seat'>,
                customerName: booking.customerName,
                customerPhone: booking.customerPhone,
                routeLabel: `${booking.pickup} → ${booking.destination}`,
                pickup: booking.pickup,
                destination: booking.destination,
                intermediateStops: booking.intermediateStops,
                startDate: booking.travelDate,
                endDate: booking.returnDate || booking.travelDate,
                pickupTime: booking.pickupTime,
                passengers: booking.passengers,
                vehicleCategoryId: booking.vehicleCategoryId || 'innova-crysta',
                fleetUnitId: null,
                driverId: null,
                status: 'Upcoming' as TripStatus,
                tripSheetGenerated: false,
              },
              ...prev.trips,
            ];

        return {
          ...prev,
          quotes: prev.quotes.map((q) =>
            q.id === quoteId
              ? { ...quote, status: 'Accepted (Demo)' as QuoteStatus, updatedAt: new Date().toISOString() }
              : q
          ),
          bookings: prev.bookings.map((b) => (b.id === booking.id ? updatedBooking : b)),
          trips: nextTrips,
          latestCompletedBookingId: booking.id,
          activities: [
            {
              id: `act-${Date.now()}`,
              timestamp: new Date().toISOString(),
              title: `Quotation Accepted — ${quote.quoteRef}`,
              detail: `${booking.customerName} accepted quote (${
                simulateAdvance ? `₹${advance.toLocaleString('en-IN')} demo advance` : 'advance pending'
              }). Queued for dispatch.`,
              type: 'quote' as const,
            },
            ...prev.activities,
          ].slice(0, 40),
        };
      });

      return { ok: true, booking: updatedBooking };
    },
    [state]
  );

  // ------------------ PACKAGE BOOKING / ENQUIRY ------------------
  const submitPackageRequest = useCallback(
    (
      override?: Partial<PackageDraft>
    ): { ok: boolean; booking?: BookingRecord; quote?: QuoteRecord; error?: string } => {
      const draft: PackageDraft = { ...state.packageDraft, ...(override || {}) };
      const pkgConfig = BUSINESS_CONFIG.pricing.packages[draft.packageId];

      if (draft.bookingMode === 'shared-departure' && draft.departureId) {
        const dep = state.departures.find((d) => d.id === draft.departureId);
        if (!dep) {
          return { ok: false, error: 'Selected package departure was not found.' };
        }
        const { availableSeats } = getDepartureSeatStats(dep, state.bookings);
        const seatsRequested = Math.max(1, Math.round(draft.seats || 1));
        if (seatsRequested > availableSeats) {
          return {
            ok: false,
            error: `Only ${availableSeats} seat(s) remain on departure ${dep.code}.`,
          };
        }

        const bookingId = `bkg-pk-${Date.now()}`;
        const reference = `SRN-K${26110 + state.bookings.length}`;
        const totalFare = seatsRequested * dep.farePerSeat;
        const remainingAfter = availableSeats - seatsRequested;

        const newBooking: BookingRecord = {
          id: bookingId,
          reference,
          bookingType: 'package',
          createdAt: new Date().toISOString(),
          isLiveDemoSubmission: true,
          customerName: draft.customerName.trim() || 'Package Guest (Demo)',
          customerPhone: draft.customerPhone.trim() || '+91 90000 00000',
          customerEmail: draft.customerEmail.trim() || undefined,
          specialInstructions: draft.specialInstructions.trim() || undefined,
          pickup: dep.origin,
          destination: dep.destination,
          travelDate: dep.departureDate,
          pickupTime: dep.departureTime,
          passengers: seatsRequested,
          departureId: dep.id,
          reservedSeats: seatsRequested,
          farePerSeat: dep.farePerSeat,
          vehicleCategoryId: dep.vehicleCategoryId,
          packageId: draft.packageId,
          packageDestination: draft.destination,
          packageBookingMode: 'shared-departure',
          packagePricingBasis: pkgConfig.pricingBasis,
          bookingValue: totalFare,
          advanceAmount: totalFare,
          amountCollectedDemo: totalFare,
          bookingStatus: 'Seat Reserved (Demo)',
          paymentStatus: 'Advance Simulated',
          assignedFleetUnitId: null,
          assignedDriverId: null,
          tripId: null,
        };

        setState((prev) => ({
          ...prev,
          bookings: [newBooking, ...prev.bookings],
          departures: prev.departures.map((d) =>
            d.id === dep.id
              ? {
                  ...d,
                  status:
                    remainingAfter === 0
                      ? ('Full (Demo)' as const)
                      : remainingAfter <= 6
                      ? ('Filling Fast (Demo)' as const)
                      : d.status,
                }
              : d
          ),
          latestCompletedBookingId: bookingId,
          packageDraft: draft,
          activities: [
            {
              id: `act-${Date.now()}`,
              timestamp: new Date().toISOString(),
              title: `Package Shared Seat Reserved — ${reference}`,
              detail: `${draft.destination} package • ${seatsRequested} seat(s) on ${dep.code}.`,
              type: 'booking' as const,
            },
            ...prev.activities,
          ].slice(0, 40),
        }));

        return { ok: true, booking: newBooking };
      }

      const bookingId = `bkg-pk-${Date.now()}`;
      const reference = `SRN-K${26110 + state.bookings.length}`;
      const quoteId = `qt-pk-${Date.now()}`;
      const quoteRef = `QT-K${26110 + state.quotes.length}`;

      const { items } = createInitialQuoteLineItems({
        pickup: draft.pickup,
        destination: draft.destination,
        journeyType: 'Multi-Day Journey',
        vehicleCategoryId: draft.vehicleCategoryId,
      });
      const sanitizedItems = items.map((it) => ({
        ...it,
        amount: null,
        inclusionState:
          it.inclusionState === 'Separately Charged' ? ('To Be Confirmed' as const) : it.inclusionState,
      }));

      const newQuote: QuoteRecord = {
        id: quoteId,
        quoteRef,
        bookingId,
        bookingReference: reference,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        validUntil: getTodayIsoDate(5),
        customerName: draft.customerName.trim() || 'Package Enquiry Guest (Demo)',
        customerPhone: draft.customerPhone.trim() || '+91 90000 00000',
        customerEmail: draft.customerEmail.trim() || undefined,
        pickup: draft.pickup.trim() || 'Hyderabad',
        destination: draft.destination,
        intermediateStops: [],
        journeyType: 'Multi-Day Journey',
        travelDate: draft.travelDate || getTodayIsoDate(3),
        pickupTime: draft.pickupTime || '06:00',
        returnDate: draft.returnDate || draft.travelDate || getTodayIsoDate(5),
        passengers: Math.max(1, draft.passengers || 1),
        luggageBags: Math.max(0, draft.luggageBags || 0),
        vehicleCategoryId: draft.vehicleCategoryId,
        packageId: draft.packageId,
        packageDestination: draft.destination,
        specialRequirements: draft.specialInstructions.trim() || undefined,
        lineItems: sanitizedItems,
        discount: 0,
        taxAmount: 0,
        subtotal: 0,
        grandTotal: null,
        isProvisional: true,
        status: 'New Request',
        operatorNotes: `Package enquiry (${draft.bookingMode}) — Starting reference ${BUSINESS_CONFIG.booking.currencySymbol}${pkgConfig.configuredAmount.toLocaleString(
          'en-IN'
        )} (${pkgConfig.pricingBasis}).`,
      };

      const newBooking: BookingRecord = {
        id: bookingId,
        reference,
        bookingType: 'package',
        createdAt: new Date().toISOString(),
        isLiveDemoSubmission: true,
        customerName: newQuote.customerName,
        customerPhone: newQuote.customerPhone,
        customerEmail: newQuote.customerEmail,
        specialInstructions: newQuote.specialRequirements,
        pickup: newQuote.pickup,
        destination: draft.destination,
        journeyType: 'Multi-Day Journey',
        travelDate: newQuote.travelDate,
        pickupTime: newQuote.pickupTime,
        returnDate: newQuote.returnDate,
        passengers: newQuote.passengers,
        luggageBags: newQuote.luggageBags,
        vehicleCategoryId: draft.vehicleCategoryId,
        packageId: draft.packageId,
        packageDestination: draft.destination,
        packageBookingMode: draft.bookingMode,
        packagePricingBasis: pkgConfig.pricingBasis,
        quotationId: quoteId,
        bookingValue: null,
        isProvisionalValue: true,
        advanceAmount: 0,
        amountCollectedDemo: 0,
        bookingStatus: 'Quote Requested',
        paymentStatus: 'Not Applicable (Enquiry)',
        assignedFleetUnitId: null,
        assignedDriverId: null,
        tripId: null,
      };

      setState((prev) => ({
        ...prev,
        bookings: [newBooking, ...prev.bookings],
        quotes: [newQuote, ...prev.quotes],
        latestCompletedBookingId: bookingId,
        packageDraft: draft,
        activities: [
          {
            id: `act-${Date.now()}`,
            timestamp: new Date().toISOString(),
            title: `Package Enquiry Submitted — ${reference}`,
            detail: `${draft.destination} (${
              draft.bookingMode === 'private-hire' ? 'Private Vehicle' : 'Availability Enquiry'
            }) • ${newBooking.passengers} guests.`,
            type: 'quote' as const,
          },
          ...prev.activities,
        ].slice(0, 40),
      }));

      return { ok: true, booking: newBooking, quote: newQuote };
    },
    [state]
  );

  // ------------------ BOOKING STATUS & DETAILS ------------------
  const updateBookingStatus = useCallback((bookingId: string, status: BookingStatus) => {
    setState((prev) => {
      const target = prev.bookings.find((b) => b.id === bookingId);
      if (!target) return prev;

      const isSharedReservation =
        Boolean(target.departureId) &&
        (target.bookingType === 'shared-seat' || target.packageBookingMode === 'shared-departure');

      const shouldReleaseTripResources =
        !isSharedReservation &&
        (status === 'Cancelled (Demo)' || status === 'Completed (Demo)');

      const nextBookings = prev.bookings.map((b) => {
        if (b.id !== bookingId) return b;
        return {
          ...b,
          bookingStatus: status,
          paymentStatus:
            status === 'Cancelled (Demo)' && b.paymentStatus === 'Advance Simulated'
              ? ('Refunded (Demo)' as const)
              : b.paymentStatus,
          amountCollectedDemo:
            status === 'Cancelled (Demo)' && b.paymentStatus === 'Advance Simulated'
              ? 0
              : b.amountCollectedDemo,
          ...(shouldReleaseTripResources
            ? { assignedFleetUnitId: null, assignedDriverId: null }
            : {}),
        };
      });

      // Recompute departure status cleanly when shared seats are cancelled/restored
      const nextDepartures = isSharedReservation
        ? prev.departures.map((d) => {
            if (d.id !== target.departureId) return d;
            if (d.status === 'Cancelled (Demo)' || d.status === 'Departed (Demo)') return d;
            const { availableSeats } = getDepartureSeatStats(d, nextBookings);
            return {
              ...d,
              status:
                availableSeats === 0
                  ? ('Full (Demo)' as const)
                  : availableSeats <= 6
                  ? ('Filling Fast (Demo)' as const)
                  : ('Scheduled (Demo)' as const),
            };
          })
        : prev.departures;

      // Ensure confirmed private booking creates a TripRecord if missing
      let nextTrips = prev.trips.map((t) => {
        if (t.bookingId !== bookingId) return t;
        const mappedStatus: TripStatus =
          status === 'Cancelled (Demo)'
            ? 'Cancelled (Demo)'
            : status === 'Completed (Demo)'
            ? 'Completed'
            : status === 'Assigned'
            ? 'Ongoing'
            : 'Upcoming';
        return {
          ...t,
          status: mappedStatus,
          ...(shouldReleaseTripResources ? { fleetUnitId: null, driverId: null } : {}),
        };
      });

      if (
        !isSharedReservation &&
        status === 'Confirmed (Demo)' &&
        !target.tripId &&
        !nextTrips.some((t) => t.bookingId === target.id)
      ) {
        const newTripId = `TRIP-${300 + nextTrips.length}`;
        nextTrips = [
          {
            id: newTripId,
            bookingId: target.id,
            bookingReference: target.reference,
            bookingType: (target.bookingType === 'shared-seat'
              ? 'private-hire'
              : target.bookingType) as Exclude<BookingRecord['bookingType'], 'shared-seat'>,
            customerName: target.customerName,
            customerPhone: target.customerPhone,
            routeLabel: `${target.pickup} → ${target.destination}`,
            pickup: target.pickup,
            destination: target.destination,
            intermediateStops: target.intermediateStops,
            startDate: target.travelDate,
            endDate: target.returnDate || target.travelDate,
            pickupTime: target.pickupTime,
            passengers: target.passengers,
            vehicleCategoryId: target.vehicleCategoryId || 'innova-crysta',
            fleetUnitId: null,
            driverId: null,
            status: 'Upcoming',
            tripSheetGenerated: false,
          },
          ...nextTrips,
        ];
        nextBookings.forEach((b, idx) => {
          if (b.id === target.id) {
            nextBookings[idx] = { ...b, tripId: newTripId };
          }
        });
      }

      const act: ActivityEvent = {
        id: `act-${Date.now()}`,
        timestamp: new Date().toISOString(),
        title: `Booking ${target.reference} → ${status}`,
        detail: isSharedReservation
          ? status === 'Cancelled (Demo)'
            ? `Released ${target.reservedSeats || 0} shared seat(s) back to departure inventory.`
            : `Shared-seat reservation updated.`
          : `Booking status updated in operations dashboard.`,
        type: 'booking',
      };

      return {
        ...prev,
        bookings: nextBookings,
        departures: nextDepartures,
        trips: nextTrips,
        activities: [act, ...prev.activities].slice(0, 40),
      };
    });
  }, []);

  const updateBookingDetails = useCallback(
    (bookingId: string, patch: Partial<BookingRecord>) => {
      setState((prev) => {
        const nextBookings = prev.bookings.map((b) =>
          b.id === bookingId ? { ...b, ...patch } : b
        );
        const updated = nextBookings.find((b) => b.id === bookingId);
        const nextTrips = updated
          ? prev.trips.map((t) =>
              t.bookingId === bookingId
                ? {
                    ...t,
                    customerName: updated.customerName,
                    customerPhone: updated.customerPhone,
                    pickup: updated.pickup,
                    destination: updated.destination,
                    routeLabel: `${updated.pickup} → ${updated.destination}`,
                    startDate: updated.travelDate,
                    endDate: updated.returnDate || updated.travelDate,
                    pickupTime: updated.pickupTime,
                    passengers: updated.passengers,
                    vehicleCategoryId: updated.vehicleCategoryId || t.vehicleCategoryId,
                  }
                : t
            )
          : prev.trips;

        return { ...prev, bookings: nextBookings, trips: nextTrips };
      });
    },
    []
  );

  // ------------------ EXCLUSIVE PRIVATE TRIP DISPATCH ------------------
  const assignTripResources = useCallback(
    (
      tripId: string,
      fleetUnitId: string | null,
      driverId: string | null
    ): { ok: boolean; error?: string } => {
      const trip = state.trips.find((t) => t.id === tripId);
      if (!trip) {
        return { ok: false, error: 'Trip record not found.' };
      }

      if (fleetUnitId) {
        const unit = state.fleetUnits.find((u) => u.id === fleetUnitId);
        if (!unit) {
          return { ok: false, error: 'Fleet unit not found.' };
        }
        const check = getFleetUnitConflictsForRange(
          unit,
          trip.startDate,
          trip.endDate,
          state.trips,
          state.departures,
          trip.id
        );
        if (!check.available) {
          return { ok: false, error: `${unit.unitCode}: ${check.reason}` };
        }
      }

      if (driverId) {
        const drv = state.drivers.find((d) => d.id === driverId);
        if (drv?.availability === 'Off Duty') {
          return { ok: false, error: `${drv.name} is currently marked Off Duty.` };
        }
        const dCheck = getDriverConflictsForRange(
          driverId,
          trip.startDate,
          trip.endDate,
          state.trips,
          state.departures,
          trip.id
        );
        if (!dCheck.available) {
          return { ok: false, error: `${drv?.name || driverId}: ${dCheck.reason}` };
        }
      }

      const unitCode = state.fleetUnits.find((u) => u.id === fleetUnitId)?.unitCode || 'Unassigned';
      const drvName = state.drivers.find((d) => d.id === driverId)?.name || 'Unassigned';

      setState((prev) => {
        const isAssigned = Boolean(fleetUnitId || driverId);
        const nextTrips = prev.trips.map((t) =>
          t.id === tripId ? { ...t, fleetUnitId, driverId } : t
        );

        const nextBookings = prev.bookings.map((b) =>
          b.id === trip.bookingId
            ? {
                ...b,
                assignedFleetUnitId: fleetUnitId,
                assignedDriverId: driverId,
                bookingStatus: isAssigned ? ('Assigned' as BookingStatus) : b.bookingStatus,
              }
            : b
        );

        return {
          ...prev,
          trips: nextTrips,
          bookings: nextBookings,
          activities: [
            {
              id: `act-${Date.now()}`,
              timestamp: new Date().toISOString(),
              title: `Dispatch Updated — ${trip.bookingReference}`,
              detail: `Assigned ${unitCode} & ${drvName} for ${trip.startDate} to ${trip.endDate}.`,
              type: 'dispatch' as const,
            },
            ...prev.activities,
          ].slice(0, 40),
        };
      });

      return { ok: true };
    },
    [state]
  );

  const updateTripStatus = useCallback((tripId: string, status: TripStatus) => {
    setState((prev) => {
      const trip = prev.trips.find((t) => t.id === tripId);
      if (!trip) return prev;
      const shouldRelease = status === 'Completed' || status === 'Cancelled (Demo)';

      const nextTrips = prev.trips.map((t) =>
        t.id === tripId
          ? {
              ...t,
              status,
              ...(shouldRelease ? { fleetUnitId: null, driverId: null } : {}),
            }
          : t
      );

      const mappedBookingStatus: BookingStatus =
        status === 'Completed'
          ? 'Completed (Demo)'
          : status === 'Cancelled (Demo)'
          ? 'Cancelled (Demo)'
          : status === 'Ongoing'
          ? 'Assigned'
          : 'Confirmed (Demo)';

      const nextBookings = prev.bookings.map((b) =>
        b.id === trip.bookingId
          ? {
              ...b,
              bookingStatus: mappedBookingStatus,
              ...(shouldRelease ? { assignedFleetUnitId: null, assignedDriverId: null } : {}),
            }
          : b
      );

      return {
        ...prev,
        trips: nextTrips,
        bookings: nextBookings,
        activities: [
          {
            id: `act-${Date.now()}`,
            timestamp: new Date().toISOString(),
            title: `Trip ${trip.id} → ${status}`,
            detail: shouldRelease
              ? `Vehicle & driver commitment released for dates ${trip.startDate}–${trip.endDate}.`
              : `Trip status updated.`,
            type: 'dispatch' as const,
          },
          ...prev.activities,
        ].slice(0, 40),
      };
    });
  }, []);

  const markTripSheetGenerated = useCallback((tripId: string) => {
    setState((prev) => ({
      ...prev,
      trips: prev.trips.map((t) => (t.id === tripId ? { ...t, tripSheetGenerated: true } : t)),
      activities: [
        {
          id: `act-${Date.now()}`,
          timestamp: new Date().toISOString(),
          title: `Driver Trip Sheet Prepared — ${tripId}`,
          detail: `Printable dispatch sheet generated in browser.`,
          type: 'document' as const,
        },
        ...prev.activities,
      ].slice(0, 40),
    }));
  }, []);

  const updateFleetUnit = useCallback(
    (unitId: string, patch: Partial<Pick<FleetUnit, 'label' | 'status' | 'notes'>>) => {
      setState((prev) => ({
        ...prev,
        fleetUnits: prev.fleetUnits.map((u) => (u.id === unitId ? { ...u, ...patch } : u)),
        activities: [
          {
            id: `act-${Date.now()}`,
            timestamp: new Date().toISOString(),
            title: `Fleet Unit Updated`,
            detail: patch.status ? `Status updated to ${patch.status}.` : `Unit details saved.`,
            type: 'fleet' as const,
          },
          ...prev.activities,
        ].slice(0, 40),
      }));
    },
    []
  );

  const addSampleFleetUnit = useCallback(
    (categoryId: VehicleCategoryId, label: string, notes?: string): FleetUnit => {
      const count = state.fleetUnits.filter((u) => u.categoryId === categoryId).length + 1;
      const prefix = categoryId === 'innova-crysta' ? 'IC' : 'TR';
      const unitCode = `${prefix}-DEMO-${String(count).padStart(2, '0')}`;
      const created: FleetUnit = {
        id: `unit-${Date.now()}`,
        unitCode,
        categoryId,
        label:
          label.trim() ||
          `${categoryId === 'innova-crysta' ? 'Innova Crysta' : '17-Seater Traveller'} — Unit ${count}`,
        seats: BUSINESS_CONFIG.pricing.vehicles[categoryId].seats,
        status: 'Available',
        notes: notes?.trim() || 'Sample local fleet addition (Demo)',
      };
      setState((prev) => ({
        ...prev,
        fleetUnits: [created, ...prev.fleetUnits],
        activities: [
          {
            id: `act-${Date.now()}`,
            timestamp: new Date().toISOString(),
            title: `Sample Fleet Unit Added — ${unitCode}`,
            detail: `${created.label} added to operational fleet.`,
            type: 'fleet' as const,
          },
          ...prev.activities,
        ].slice(0, 40),
      }));
      return created;
    },
    [state]
  );

  const updateDriver = useCallback(
    (driverId: string, patch: Partial<Pick<DriverProfile, 'availability' | 'notes'>>) => {
      setState((prev) => ({
        ...prev,
        drivers: prev.drivers.map((d) => (d.id === driverId ? { ...d, ...patch } : d)),
      }));
    },
    []
  );

  const resetDemoData = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY_V3);
      window.localStorage.removeItem(STORAGE_KEY_V2);
      window.localStorage.removeItem(STORAGE_KEY_V1);
    } catch {
      // Ignore
    }
    setMigratedNotice(null);
    setState(createFreshSeedState(state.adminEnteredDemo));
  }, [state.adminEnteredDemo]);

  return (
    <AppContext.Provider
      value={{
        bookings: state.bookings,
        departures: state.departures,
        quotes: state.quotes,
        fleetUnits: state.fleetUnits,
        drivers: state.drivers,
        trips: state.trips,
        activities: state.activities,
        vehicleCategories: VEHICLE_CATEGORIES,
        sharedSeatDraft: state.sharedSeatDraft,
        privateHireDraft: state.privateHireDraft,
        packageDraft: state.packageDraft,
        latestCompletedBookingId: state.latestCompletedBookingId,
        adminEnteredDemo: state.adminEnteredDemo,
        migratedNotice,
        dismissMigratedNotice,
        setAdminEnteredDemo,
        updateSharedSeatDraft,
        updatePrivateHireDraft,
        updatePackageDraft,
        submitSharedSeatBooking,
        addDeparture,
        updateDeparture,
        cancelDeparture,
        assignDepartureResources,
        submitPrivateQuoteRequest,
        updateQuote,
        acceptQuoteDemo,
        submitPackageRequest,
        updateBookingStatus,
        updateBookingDetails,
        assignTripResources,
        updateTripStatus,
        markTripSheetGenerated,
        updateFleetUnit,
        addSampleFleetUnit,
        updateDriver,
        getCategoryUnitCounts,
        getDepartureAvailability,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
