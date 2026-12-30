import type { JourneyType, VehicleCategoryId } from '../config/business';

export interface VehicleImage {
  src: string;
  alt: string;
  caption: string;
  objectPosition?: string;
}

export interface VehicleCategory {
  id: VehicleCategoryId;
  name: string;
  shortName: string;
  tagline: string;
  seats: number;
  ratePerKm: number;
  airConditioned: boolean;
  seatStyle: string;
  luggageNote: string;
  bestFor: string[];
  amenities: string[];
  description: string;
  heroImage: string;
  gallery: VehicleImage[];
}

export type FleetAvailabilityStatus = 'Available' | 'On Trip' | 'Unavailable';

export interface FleetUnit {
  id: string;
  unitCode: string; // Demo identifier without invented real registration numbers
  categoryId: VehicleCategoryId;
  label: string;
  seats: number;
  ratePerKm: number;
  availability: FleetAvailabilityStatus;
  assignedTripId: string | null;
  notes: string;
}

export interface DestinationHighlight {
  id: string;
  name: string;
  region: string;
  tagline: string;
  overview: string;
  image: string;
  imageAlt: string;
}

export interface TourPackage {
  id: 'tirupati-sabarimala' | 'goa-araku';
  title: string;
  subtitle: string;
  destinations: string[];
  startingPrice: number;
  priceBasisNote: string;
  recommendedVehicleId: VehicleCategoryId;
  shortOverview: string;
  editorialOverview: string;
  heroImage: string;
  gallery: {
    src: string;
    alt: string;
    caption: string;
  }[];
  highlights: string[];
  disclaimer: string;
}

export type BookingStatus =
  | 'Pending Confirmation'
  | 'Confirmed (Demo)'
  | 'Assigned'
  | 'Completed (Demo)'
  | 'Cancelled (Demo)';

export type PaymentDemoStatus =
  | 'Advance Simulated'
  | 'Pending Advance'
  | 'Refunded (Demo)';

export type TripStatus =
  | 'Upcoming'
  | 'Ongoing'
  | 'Completed'
  | 'Cancelled (Demo)';

export interface BookingRecord {
  id: string;
  reference: string;
  createdAt: string;
  isLiveDemoSubmission?: boolean;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  specialInstructions?: string;
  pickup: string;
  destination: string;
  journeyType: JourneyType;
  travelDate: string;
  pickupTime: string;
  passengers: number;
  vehicleCategoryId: VehicleCategoryId;
  packageId?: string;
  distanceKm: number;
  ratePerKm: number;
  estimatedFare: number;
  isIllustrativeExampleQuote?: boolean;
  advanceAmount: number;
  remainingEstimate: number;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentDemoStatus;
  assignedFleetUnitId: string | null;
  assignedDriverId: string | null;
  tripId: string | null;
}

export interface DriverProfile {
  id: string;
  name: string;
  demoLabel: string;
  contactPlaceholder: string;
  preferredCategoryId: VehicleCategoryId;
  assignedFleetUnitId: string | null;
  availability: 'Available' | 'On Trip' | 'Off Duty';
  currentTripId: string | null;
  languages: string[];
  notes: string;
}

export interface TripRecord {
  id: string;
  bookingId: string;
  bookingReference: string;
  customerName: string;
  customerPhone: string;
  routeLabel: string;
  pickup: string;
  destination: string;
  travelDate: string;
  pickupTime: string;
  passengers: number;
  vehicleCategoryId: VehicleCategoryId;
  fleetUnitId: string | null;
  driverId: string | null;
  status: TripStatus;
  tripSheetGenerated: boolean;
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  title: string;
  detail: string;
  type: 'booking' | 'payment' | 'dispatch' | 'fleet' | 'document';
}

export interface BookingDraft {
  pickup: string;
  destination: string;
  journeyType: JourneyType;
  travelDate: string;
  pickupTime: string;
  passengers: number;
  vehicleCategoryId: VehicleCategoryId;
  packageId?: string;
  distanceKm: number;
  useIllustrativeQuote?: boolean;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  specialInstructions: string;
}
