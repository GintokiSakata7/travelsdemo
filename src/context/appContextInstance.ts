import { createContext } from 'react';
import type { VehicleCategoryId } from '../config/business';
import type {
  ActivityEvent,
  BookingRecord,
  BookingStatus,
  DepartureStatus,
  DriverProfile,
  FleetAvailabilityStatus,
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
  VehicleCategory,
} from '../types';

export interface AppContextValue {
  bookings: BookingRecord[];
  departures: ScheduledDeparture[];
  quotes: QuoteRecord[];
  fleetUnits: FleetUnit[];
  drivers: DriverProfile[];
  trips: TripRecord[];
  activities: ActivityEvent[];
  vehicleCategories: VehicleCategory[];
  sharedSeatDraft: SharedSeatDraft;
  privateHireDraft: PrivateHireDraft;
  packageDraft: PackageDraft;
  latestCompletedBookingId: string | null;
  adminEnteredDemo: boolean;
  migratedNotice: string | null;

  dismissMigratedNotice: () => void;
  setAdminEnteredDemo: (entered: boolean) => void;
  updateSharedSeatDraft: (patch: Partial<SharedSeatDraft>) => void;
  updatePrivateHireDraft: (patch: Partial<PrivateHireDraft>) => void;
  updatePackageDraft: (patch: Partial<PackageDraft>) => void;

  // Shared-seat actions
  submitSharedSeatBooking: (
    override?: Partial<SharedSeatDraft>
  ) => { ok: boolean; booking?: BookingRecord; error?: string };
  addDeparture: (
    input: Omit<ScheduledDeparture, 'id' | 'isIllustrativeDemo'>
  ) => ScheduledDeparture;
  updateDeparture: (
    departureId: string,
    patch: Partial<Omit<ScheduledDeparture, 'id' | 'isIllustrativeDemo'>>
  ) => void;
  cancelDeparture: (departureId: string) => void;
  assignDepartureResources: (
    departureId: string,
    fleetUnitId: string | null,
    driverId: string | null
  ) => { ok: boolean; error?: string };

  // Private hire & quote workflow actions
  submitPrivateQuoteRequest: (
    override?: Partial<PrivateHireDraft>
  ) => { ok: boolean; booking: BookingRecord; quote: QuoteRecord };
  updateQuote: (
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
  ) => void;
  acceptQuoteDemo: (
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
  ) => { ok: boolean; booking?: BookingRecord; error?: string };

  // Package actions
  submitPackageRequest: (
    override?: Partial<PackageDraft>
  ) => { ok: boolean; booking?: BookingRecord; quote?: QuoteRecord; error?: string };

  // Booking & dispatch actions
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  updateBookingDetails: (bookingId: string, patch: Partial<BookingRecord>) => void;
  assignTripResources: (
    tripId: string,
    fleetUnitId: string | null,
    driverId: string | null
  ) => { ok: boolean; error?: string };
  updateTripStatus: (tripId: string, status: TripStatus) => void;
  markTripSheetGenerated: (tripId: string) => void;

  // Fleet & driver management
  updateFleetUnit: (
    unitId: string,
    patch: Partial<Pick<FleetUnit, 'label' | 'status' | 'notes'>>
  ) => void;
  addSampleFleetUnit: (categoryId: VehicleCategoryId, label: string, notes?: string) => FleetUnit;
  updateDriver: (
    driverId: string,
    patch: Partial<Pick<DriverProfile, 'availability' | 'notes'>>
  ) => void;
  getCategoryUnitCounts: (categoryId: VehicleCategoryId) => {
    total: number;
    operational: number;
    maintenance: number;
  };
  getDepartureAvailability: (departureId: string) => {
    capacity: number;
    reservedSeats: number;
    availableSeats: number;
  };
  resetDemoData: () => void;
}

export const AppContext = createContext<AppContextValue | undefined>(undefined);

export type { DepartureStatus, FleetAvailabilityStatus };
