import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { BUSINESS_CONFIG, type VehicleCategoryId } from '../config/business';
import {
  INITIAL_ACTIVITIES,
  INITIAL_BOOKINGS,
  INITIAL_DRIVERS,
  INITIAL_FLEET_UNITS,
  INITIAL_TRIPS,
} from '../data/mockData';
import { VEHICLE_CATEGORIES } from '../data/vehicles';
import type {
  ActivityEvent,
  BookingDraft,
  BookingRecord,
  BookingStatus,
  DriverProfile,
  FleetAvailabilityStatus,
  FleetUnit,
  TripRecord,
  TripStatus,
  VehicleCategory,
} from '../types';
import { calculateIndicativeFare } from '../utils/fareCalculator';
import { getTodayIsoDate } from '../utils/formatters';

const STORAGE_KEY = 'suranna_travels_demo_state_v1';

interface PersistedState {
  bookings: BookingRecord[];
  fleetUnits: FleetUnit[];
  drivers: DriverProfile[];
  trips: TripRecord[];
  activities: ActivityEvent[];
  categoryRateOverrides: Record<VehicleCategoryId, number>;
  bookingDraft: BookingDraft;
  latestCompletedBookingId: string | null;
  adminEnteredDemo: boolean;
}

const DEFAULT_DRAFT: BookingDraft = {
  pickup: 'Hyderabad',
  destination: 'Tirupati',
  journeyType: 'Round Trip',
  travelDate: getTodayIsoDate(2),
  pickupTime: '06:00',
  passengers: 5,
  vehicleCategoryId: 'innova-crysta',
  distanceKm: 1120,
  useIllustrativeQuote: false,
  customerName: '',
  customerPhone: '',
  customerEmail: '',
  specialInstructions: '',
};

const DEFAULT_RATE_OVERRIDES: Record<VehicleCategoryId, number> = {
  'innova-crysta': BUSINESS_CONFIG.pricing.vehicles['innova-crysta'].ratePerKm,
  'traveller-17': BUSINESS_CONFIG.pricing.vehicles['traveller-17'].ratePerKm,
};

function getInitialPersistedState(): PersistedState {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        if (
          Array.isArray(parsed.bookings) &&
          Array.isArray(parsed.fleetUnits) &&
          Array.isArray(parsed.drivers) &&
          Array.isArray(parsed.trips)
        ) {
          return {
            bookings: parsed.bookings,
            fleetUnits: parsed.fleetUnits,
            drivers: parsed.drivers,
            trips: parsed.trips,
            activities: Array.isArray(parsed.activities) ? parsed.activities : INITIAL_ACTIVITIES,
            categoryRateOverrides: parsed.categoryRateOverrides || DEFAULT_RATE_OVERRIDES,
            bookingDraft: { ...DEFAULT_DRAFT, ...(parsed.bookingDraft || {}) },
            latestCompletedBookingId: parsed.latestCompletedBookingId ?? null,
            adminEnteredDemo: Boolean(parsed.adminEnteredDemo),
          };
        }
      }
    } catch {
      // Fallback to clean seed state if storage is unreadable
    }
  }
  return {
    bookings: INITIAL_BOOKINGS,
    fleetUnits: INITIAL_FLEET_UNITS,
    drivers: INITIAL_DRIVERS,
    trips: INITIAL_TRIPS,
    activities: INITIAL_ACTIVITIES,
    categoryRateOverrides: DEFAULT_RATE_OVERRIDES,
    bookingDraft: DEFAULT_DRAFT,
    latestCompletedBookingId: 'bkg-101',
    adminEnteredDemo: false,
  };
}

interface AppContextValue {
  bookings: BookingRecord[];
  fleetUnits: FleetUnit[];
  drivers: DriverProfile[];
  trips: TripRecord[];
  activities: ActivityEvent[];
  vehicleCategories: VehicleCategory[];
  bookingDraft: BookingDraft;
  latestCompletedBookingId: string | null;
  adminEnteredDemo: boolean;
  setAdminEnteredDemo: (entered: boolean) => void;
  updateBookingDraft: (patch: Partial<BookingDraft>) => void;
  resetBookingDraft: () => void;
  submitDemoBooking: (draftOverride?: Partial<BookingDraft>) => BookingRecord;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  updateBookingDetails: (bookingId: string, patch: Partial<BookingRecord>) => void;
  assignTripResources: (
    tripId: string,
    fleetUnitId: string | null,
    driverId: string | null
  ) => { ok: boolean; error?: string };
  updateTripStatus: (tripId: string, status: TripStatus) => void;
  markTripSheetGenerated: (tripId: string) => void;
  updateFleetUnit: (
    unitId: string,
    patch: Partial<Pick<FleetUnit, 'label' | 'ratePerKm' | 'availability' | 'notes'>>
  ) => void;
  updateCategoryRate: (categoryId: VehicleCategoryId, newRatePerKm: number) => void;
  addSampleFleetUnit: (categoryId: VehicleCategoryId, label: string, notes?: string) => FleetUnit;
  updateDriver: (
    driverId: string,
    patch: Partial<Pick<DriverProfile, 'availability' | 'notes' | 'assignedFleetUnitId'>>
  ) => void;
  getCategoryAvailabilityStats: (categoryId: VehicleCategoryId) => {
    total: number;
    available: number;
    onTrip: number;
    unavailable: number;
  };
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => getInitialPersistedState());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  const vehicleCategories = useMemo<VehicleCategory[]>(() => {
    return VEHICLE_CATEGORIES.map((cat) => ({
      ...cat,
      ratePerKm: state.categoryRateOverrides[cat.id] ?? cat.ratePerKm,
    }));
  }, [state.categoryRateOverrides]);

  const getCategoryAvailabilityStats = useCallback(
    (categoryId: VehicleCategoryId) => {
      const units = state.fleetUnits.filter((u) => u.categoryId === categoryId);
      return {
        total: units.length,
        available: units.filter((u) => u.availability === 'Available').length,
        onTrip: units.filter((u) => u.availability === 'On Trip').length,
        unavailable: units.filter((u) => u.availability === 'Unavailable').length,
      };
    },
    [state.fleetUnits]
  );

  const setAdminEnteredDemo = useCallback((entered: boolean) => {
    setState((prev) => ({ ...prev, adminEnteredDemo: entered }));
  }, []);

  const updateBookingDraft = useCallback((patch: Partial<BookingDraft>) => {
    setState((prev) => ({
      ...prev,
      bookingDraft: { ...prev.bookingDraft, ...patch },
    }));
  }, []);

  const resetBookingDraft = useCallback(() => {
    setState((prev) => ({ ...prev, bookingDraft: DEFAULT_DRAFT }));
  }, []);

  const submitDemoBooking = useCallback((draftOverride?: Partial<BookingDraft>): BookingRecord => {
    let createdBooking!: BookingRecord;

    setState((prev) => {
      const mergedDraft: BookingDraft = { ...prev.bookingDraft, ...(draftOverride || {}) };
      const categoryRate =
        prev.categoryRateOverrides[mergedDraft.vehicleCategoryId] ??
        BUSINESS_CONFIG.pricing.vehicles[mergedDraft.vehicleCategoryId].ratePerKm;

      const calc = calculateIndicativeFare({
        pickup: mergedDraft.pickup,
        destination: mergedDraft.destination,
        journeyType: mergedDraft.journeyType,
        vehicleCategoryId: mergedDraft.vehicleCategoryId,
        distanceKm: mergedDraft.distanceKm,
        useIllustrativeQuote: mergedDraft.useIllustrativeQuote,
      });

      const effectiveTotal = mergedDraft.useIllustrativeQuote
        ? calc.estimatedBaseFare
        : calc.distanceKm * categoryRate;
      const advance = Math.min(BUSINESS_CONFIG.booking.defaultAdvanceAmount, effectiveTotal);

      const numSuffix = 26108 + prev.bookings.length;
      const bookingId = `bkg-${Date.now()}`;
      const reference = `SRN-${numSuffix}`;
      const tripId = `TRIP-${300 + prev.trips.length}`;

      // Reserve an available unit in the requested category so customer bookings adjust fleet availability live
      const availableUnit = prev.fleetUnits.find(
        (u) => u.categoryId === mergedDraft.vehicleCategoryId && u.availability === 'Available'
      );

      const newBooking: BookingRecord = {
        id: bookingId,
        reference,
        createdAt: new Date().toISOString(),
        isLiveDemoSubmission: true,
        customerName: mergedDraft.customerName.trim() || 'Guest Traveller (Demo)',
        customerPhone: mergedDraft.customerPhone.trim() || '+91 90000 00000',
        customerEmail: mergedDraft.customerEmail.trim() || undefined,
        specialInstructions: mergedDraft.specialInstructions.trim() || undefined,
        pickup: mergedDraft.pickup.trim() || 'Hyderabad',
        destination: mergedDraft.destination.trim() || 'Tirupati',
        journeyType: mergedDraft.journeyType,
        travelDate: mergedDraft.travelDate || getTodayIsoDate(1),
        pickupTime: mergedDraft.pickupTime || '06:00',
        passengers: Math.max(1, mergedDraft.passengers || 1),
        vehicleCategoryId: mergedDraft.vehicleCategoryId,
        packageId: mergedDraft.packageId,
        distanceKm: calc.distanceKm,
        ratePerKm: mergedDraft.useIllustrativeQuote ? calc.ratePerKm : categoryRate,
        estimatedFare: effectiveTotal,
        isIllustrativeExampleQuote: calc.isIllustrativeExampleQuote,
        advanceAmount: advance,
        remainingEstimate: Math.max(0, effectiveTotal - advance),
        bookingStatus: availableUnit ? 'Confirmed (Demo)' : 'Pending Confirmation',
        paymentStatus: 'Advance Simulated',
        assignedFleetUnitId: availableUnit ? availableUnit.id : null,
        assignedDriverId: null,
        tripId,
      };

      createdBooking = newBooking;

      const newTrip: TripRecord = {
        id: tripId,
        bookingId,
        bookingReference: reference,
        customerName: newBooking.customerName,
        customerPhone: newBooking.customerPhone,
        routeLabel: `${newBooking.pickup} → ${newBooking.destination}`,
        pickup: newBooking.pickup,
        destination: newBooking.destination,
        travelDate: newBooking.travelDate,
        pickupTime: newBooking.pickupTime,
        passengers: newBooking.passengers,
        vehicleCategoryId: newBooking.vehicleCategoryId,
        fleetUnitId: availableUnit ? availableUnit.id : null,
        driverId: null,
        status: 'Upcoming',
        tripSheetGenerated: false,
      };

      const nextFleetUnits = availableUnit
        ? prev.fleetUnits.map((u) =>
            u.id === availableUnit.id
              ? {
                  ...u,
                  availability: 'On Trip' as FleetAvailabilityStatus,
                  assignedTripId: tripId,
                }
              : u
          )
        : prev.fleetUnits;

      const newActivities: ActivityEvent[] = [
        {
          id: `act-${Date.now()}-1`,
          timestamp: new Date().toISOString(),
          title: `New Customer Demo Booking — ${reference}`,
          detail: `${newBooking.customerName} booked ${newBooking.pickup} → ${newBooking.destination} (${
            availableUnit ? `${availableUnit.unitCode} reserved` : 'awaiting unit allocation'
          }).`,
          type: 'booking',
        },
        {
          id: `act-${Date.now()}-2`,
          timestamp: new Date().toISOString(),
          title: `Demo Advance Simulated — ${reference}`,
          detail: `₹${advance.toLocaleString('en-IN')} simulated UPI advance logged.`,
          type: 'payment',
        },
      ];

      return {
        ...prev,
        bookings: [newBooking, ...prev.bookings],
        trips: [newTrip, ...prev.trips],
        fleetUnits: nextFleetUnits,
        activities: [...newActivities, ...prev.activities].slice(0, 30),
        latestCompletedBookingId: bookingId,
        bookingDraft: mergedDraft,
      };
    });

    return createdBooking;
  }, []);

  const updateBookingStatus = useCallback((bookingId: string, status: BookingStatus) => {
    setState((prev) => {
      const target = prev.bookings.find((b) => b.id === bookingId);
      if (!target) return prev;

      const shouldReleaseResources =
        status === 'Cancelled (Demo)' || status === 'Completed (Demo)';

      const nextTripStatus: TripStatus | undefined =
        status === 'Cancelled (Demo)'
          ? 'Cancelled (Demo)'
          : status === 'Completed (Demo)'
          ? 'Completed'
          : status === 'Assigned'
          ? 'Ongoing'
          : status === 'Confirmed (Demo)' || status === 'Pending Confirmation'
          ? 'Upcoming'
          : undefined;

      const nextBookings = prev.bookings.map((b) => {
        if (b.id !== bookingId) return b;
        return {
          ...b,
          bookingStatus: status,
          paymentStatus:
            status === 'Cancelled (Demo)' && b.paymentStatus === 'Advance Simulated'
              ? 'Refunded (Demo)'
              : b.paymentStatus,
          ...(shouldReleaseResources ? { assignedFleetUnitId: null, assignedDriverId: null } : {}),
        };
      });

      const nextTrips = prev.trips.map((t) => {
        if (t.bookingId !== bookingId) return t;
        return {
          ...t,
          status: nextTripStatus ?? t.status,
          ...(shouldReleaseResources ? { fleetUnitId: null, driverId: null } : {}),
        };
      });

      const nextFleetUnits = shouldReleaseResources
        ? prev.fleetUnits.map((u) =>
            u.id === target.assignedFleetUnitId || u.assignedTripId === target.tripId
              ? { ...u, availability: 'Available' as FleetAvailabilityStatus, assignedTripId: null }
              : u
          )
        : prev.fleetUnits;

      const nextDrivers = shouldReleaseResources
        ? prev.drivers.map((d) =>
            d.id === target.assignedDriverId || d.currentTripId === target.tripId
              ? { ...d, availability: 'Available' as const, currentTripId: null, assignedFleetUnitId: null }
              : d
          )
        : prev.drivers;

      const act: ActivityEvent = {
        id: `act-${Date.now()}`,
        timestamp: new Date().toISOString(),
        title: `Booking ${target.reference} → ${status}`,
        detail: shouldReleaseResources
          ? `Status updated and assigned fleet/driver resources released back to available pool.`
          : `Booking status updated in demo operations dashboard.`,
        type: 'booking',
      };

      return {
        ...prev,
        bookings: nextBookings,
        trips: nextTrips,
        fleetUnits: nextFleetUnits,
        drivers: nextDrivers,
        activities: [act, ...prev.activities].slice(0, 30),
      };
    });
  }, []);

  const updateBookingDetails = useCallback(
    (bookingId: string, patch: Partial<BookingRecord>) => {
      setState((prev) => {
        const nextBookings = prev.bookings.map((b) => (b.id === bookingId ? { ...b, ...patch } : b));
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
                    travelDate: updated.travelDate,
                    pickupTime: updated.pickupTime,
                    passengers: updated.passengers,
                    vehicleCategoryId: updated.vehicleCategoryId,
                  }
                : t
            )
          : prev.trips;

        return {
          ...prev,
          bookings: nextBookings,
          trips: nextTrips,
        };
      });
    },
    []
  );

  const assignTripResources = useCallback(
    (
      tripId: string,
      fleetUnitId: string | null,
      driverId: string | null
    ): { ok: boolean; error?: string } => {
      let result: { ok: boolean; error?: string } = { ok: true };

      setState((prev) => {
        const trip = prev.trips.find((t) => t.id === tripId);
        if (!trip) {
          result = { ok: false, error: 'Trip record not found.' };
          return prev;
        }

        // Conflict guard: prevent assigning a vehicle already active on a conflicting trip
        if (fleetUnitId) {
          const conflictingTrip = prev.trips.find(
            (other) =>
              other.id !== tripId &&
              other.fleetUnitId === fleetUnitId &&
              (other.status === 'Upcoming' || other.status === 'Ongoing')
          );
          if (conflictingTrip) {
            result = {
              ok: false,
              error: `Selected vehicle is already assigned to active trip ${conflictingTrip.id} (${conflictingTrip.bookingReference}).`,
            };
            return prev;
          }
          const unitObj = prev.fleetUnits.find((u) => u.id === fleetUnitId);
          if (unitObj && unitObj.availability === 'Unavailable') {
            result = {
              ok: false,
              error: `${unitObj.label} is currently marked Unavailable.`,
            };
            return prev;
          }
        }

        if (driverId) {
          const conflictingDriverTrip = prev.trips.find(
            (other) =>
              other.id !== tripId &&
              other.driverId === driverId &&
              (other.status === 'Upcoming' || other.status === 'Ongoing')
          );
          if (conflictingDriverTrip) {
            result = {
              ok: false,
              error: `Selected driver is already assigned to active trip ${conflictingDriverTrip.id}.`,
            };
            return prev;
          }
        }

        const nextFleetUnits = prev.fleetUnits.map((u) => {
          if (u.assignedTripId === tripId && u.id !== fleetUnitId) {
            return { ...u, availability: 'Available' as FleetAvailabilityStatus, assignedTripId: null };
          }
          if (u.id === fleetUnitId) {
            return { ...u, availability: 'On Trip' as FleetAvailabilityStatus, assignedTripId: tripId };
          }
          return u;
        });

        const nextDrivers = prev.drivers.map((d) => {
          if (d.currentTripId === tripId && d.id !== driverId) {
            return {
              ...d,
              availability: 'Available' as const,
              currentTripId: null,
              assignedFleetUnitId: null,
            };
          }
          if (d.id === driverId) {
            return {
              ...d,
              availability: 'On Trip' as const,
              currentTripId: tripId,
              assignedFleetUnitId: fleetUnitId,
            };
          }
          return d;
        });

        const isFullyAssigned = Boolean(fleetUnitId || driverId);
        const nextTrips = prev.trips.map((t) =>
          t.id === tripId
            ? {
                ...t,
                fleetUnitId,
                driverId,
                status:
                  t.status === 'Upcoming' && fleetUnitId && driverId ? ('Ongoing' as TripStatus) : t.status,
              }
            : t
        );

        const nextBookings = prev.bookings.map((b) => {
          if (b.id !== trip.bookingId) return b;
          return {
            ...b,
            assignedFleetUnitId: fleetUnitId,
            assignedDriverId: driverId,
            bookingStatus: isFullyAssigned ? 'Assigned' : b.bookingStatus,
          };
        });

        const unitName = nextFleetUnits.find((u) => u.id === fleetUnitId)?.unitCode || 'Unassigned';
        const driverName = nextDrivers.find((d) => d.id === driverId)?.name || 'Unassigned';

        const act: ActivityEvent = {
          id: `act-${Date.now()}`,
          timestamp: new Date().toISOString(),
          title: `Dispatch Updated — ${trip.bookingReference}`,
          detail: `Assigned ${unitName} & Driver ${driverName} to ${trip.routeLabel}.`,
          type: 'dispatch',
        };

        return {
          ...prev,
          fleetUnits: nextFleetUnits,
          drivers: nextDrivers,
          trips: nextTrips,
          bookings: nextBookings,
          activities: [act, ...prev.activities].slice(0, 30),
        };
      });

      return result;
    },
    []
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

      const nextBookings = prev.bookings.map((b) => {
        if (b.id !== trip.bookingId) return b;
        return {
          ...b,
          bookingStatus: mappedBookingStatus,
          ...(shouldRelease ? { assignedFleetUnitId: null, assignedDriverId: null } : {}),
        };
      });

      const nextFleetUnits = shouldRelease
        ? prev.fleetUnits.map((u) =>
            u.assignedTripId === tripId
              ? { ...u, availability: 'Available' as FleetAvailabilityStatus, assignedTripId: null }
              : u
          )
        : prev.fleetUnits;

      const nextDrivers = shouldRelease
        ? prev.drivers.map((d) =>
            d.currentTripId === tripId
              ? { ...d, availability: 'Available' as const, currentTripId: null, assignedFleetUnitId: null }
              : d
          )
        : prev.drivers;

      const act: ActivityEvent = {
        id: `act-${Date.now()}`,
        timestamp: new Date().toISOString(),
        title: `Trip ${trip.id} Marked ${status}`,
        detail: shouldRelease
          ? `Assigned vehicle and driver returned to available roster.`
          : `Trip lifecycle status updated in dispatch view.`,
        type: 'dispatch',
      };

      return {
        ...prev,
        trips: nextTrips,
        bookings: nextBookings,
        fleetUnits: nextFleetUnits,
        drivers: nextDrivers,
        activities: [act, ...prev.activities].slice(0, 30),
      };
    });
  }, []);

  const markTripSheetGenerated = useCallback((tripId: string) => {
    setState((prev) => {
      const trip = prev.trips.find((t) => t.id === tripId);
      if (!trip) return prev;
      return {
        ...prev,
        trips: prev.trips.map((t) => (t.id === tripId ? { ...t, tripSheetGenerated: true } : t)),
        activities: [
          {
            id: `act-${Date.now()}`,
            timestamp: new Date().toISOString(),
            title: `Driver Trip Sheet Generated — ${trip.id}`,
            detail: `Prepared printable dispatch sheet for ${trip.routeLabel}.`,
            type: 'document' as const,
          },
          ...prev.activities,
        ].slice(0, 30),
      };
    });
  }, []);

  const updateFleetUnit = useCallback(
    (
      unitId: string,
      patch: Partial<Pick<FleetUnit, 'label' | 'ratePerKm' | 'availability' | 'notes'>>
    ) => {
      setState((prev) => {
        const unit = prev.fleetUnits.find((u) => u.id === unitId);
        if (!unit) return prev;
        const nextUnits = prev.fleetUnits.map((u) =>
          u.id === unitId
            ? {
                ...u,
                ...patch,
                assignedTripId:
                  patch.availability && patch.availability !== 'On Trip' ? null : u.assignedTripId,
              }
            : u
        );

        const act: ActivityEvent = {
          id: `act-${Date.now()}`,
          timestamp: new Date().toISOString(),
          title: `Fleet Unit Updated — ${unit.unitCode}`,
          detail: patch.availability
            ? `Availability set to ${patch.availability}.`
            : `Demo fleet specifications updated.`,
          type: 'fleet',
        };

        return {
          ...prev,
          fleetUnits: nextUnits,
          activities: [act, ...prev.activities].slice(0, 30),
        };
      });
    },
    []
  );

  const updateCategoryRate = useCallback((categoryId: VehicleCategoryId, newRatePerKm: number) => {
    const cleanRate = Math.max(10, Math.min(200, Math.round(newRatePerKm)));
    setState((prev) => ({
      ...prev,
      categoryRateOverrides: {
        ...prev.categoryRateOverrides,
        [categoryId]: cleanRate,
      },
      fleetUnits: prev.fleetUnits.map((u) =>
        u.categoryId === categoryId ? { ...u, ratePerKm: cleanRate } : u
      ),
      activities: [
        {
          id: `act-${Date.now()}`,
          timestamp: new Date().toISOString(),
          title: `Category Rate Updated — ${categoryId}`,
          detail: `Configured demo rate changed to ₹${cleanRate}/km across customer & admin views.`,
          type: 'fleet' as const,
        },
        ...prev.activities,
      ].slice(0, 30),
    }));
  }, []);

  const addSampleFleetUnit = useCallback(
    (categoryId: VehicleCategoryId, label: string, notes?: string): FleetUnit => {
      let createdUnit!: FleetUnit;
      setState((prev) => {
        const countInCategory = prev.fleetUnits.filter((u) => u.categoryId === categoryId).length + 1;
        const prefix = categoryId === 'innova-crysta' ? 'IC' : 'TR';
        const unitCode = `${prefix}-DEMO-${String(countInCategory).padStart(2, '0')}`;
        const seats = BUSINESS_CONFIG.pricing.vehicles[categoryId].seats;
        const ratePerKm =
          prev.categoryRateOverrides[categoryId] ??
          BUSINESS_CONFIG.pricing.vehicles[categoryId].ratePerKm;

        createdUnit = {
          id: `unit-${Date.now()}`,
          unitCode,
          categoryId,
          label: label.trim() || `${categoryId === 'innova-crysta' ? 'Innova Crysta' : '17-Seater Traveller'} — Unit ${countInCategory}`,
          seats,
          ratePerKm,
          availability: 'Available',
          assignedTripId: null,
          notes: notes?.trim() || 'Sample local fleet addition (Demo)',
        };

        return {
          ...prev,
          fleetUnits: [createdUnit, ...prev.fleetUnits],
          activities: [
            {
              id: `act-${Date.now()}`,
              timestamp: new Date().toISOString(),
              title: `Sample Fleet Unit Added — ${unitCode}`,
              detail: `${createdUnit.label} added locally to Available fleet.`,
              type: 'fleet' as const,
            },
            ...prev.activities,
          ].slice(0, 30),
        };
      });
      return createdUnit;
    },
    []
  );

  const updateDriver = useCallback(
    (
      driverId: string,
      patch: Partial<Pick<DriverProfile, 'availability' | 'notes' | 'assignedFleetUnitId'>>
    ) => {
      setState((prev) => ({
        ...prev,
        drivers: prev.drivers.map((d) =>
          d.id === driverId
            ? {
                ...d,
                ...patch,
                currentTripId:
                  patch.availability && patch.availability !== 'On Trip' ? null : d.currentTripId,
              }
            : d
        ),
      }));
    },
    []
  );

  const resetDemoData = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setState({
      bookings: INITIAL_BOOKINGS,
      fleetUnits: INITIAL_FLEET_UNITS,
      drivers: INITIAL_DRIVERS,
      trips: INITIAL_TRIPS,
      activities: INITIAL_ACTIVITIES,
      categoryRateOverrides: DEFAULT_RATE_OVERRIDES,
      bookingDraft: DEFAULT_DRAFT,
      latestCompletedBookingId: 'bkg-101',
      adminEnteredDemo: state.adminEnteredDemo,
    });
  }, [state.adminEnteredDemo]);

  return (
    <AppContext.Provider
      value={{
        bookings: state.bookings,
        fleetUnits: state.fleetUnits,
        drivers: state.drivers,
        trips: state.trips,
        activities: state.activities,
        vehicleCategories,
        bookingDraft: state.bookingDraft,
        latestCompletedBookingId: state.latestCompletedBookingId,
        adminEnteredDemo: state.adminEnteredDemo,
        setAdminEnteredDemo,
        updateBookingDraft,
        resetBookingDraft,
        submitDemoBooking,
        updateBookingStatus,
        updateBookingDetails,
        assignTripResources,
        updateTripStatus,
        markTripSheetGenerated,
        updateFleetUnit,
        updateCategoryRate,
        addSampleFleetUnit,
        updateDriver,
        getCategoryAvailabilityStats,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useAppState(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppState must be used inside AppProvider');
  }
  return ctx;
}
